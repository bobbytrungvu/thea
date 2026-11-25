# Thea MVP: scope and booking design

Status: draft for step 1 of the build plan.

## Scope

One job only. A solo therapist shares a link and clients book a time that cannot clash with the therapist's Google Calendar.

Google Calendar is the single source of truth for busy time. Thea adds its own bookings on top.

### In

- Therapist account and Google Calendar connection
- Availability settings: time zone, working hours, session length and minimum notice
- Public booking page
- Booking engine that prevents double booking
- Confirmation and reminder emails with no reason or clinical detail
- Cancel by the therapist and by the client
- Production basics: rate limits, monitoring, backups and a privacy page

### Out

- Payments
- Clinical notes
- Video
- SMS
- Intake forms
- Several clinicians
- A mobile app
- Any AI assistant

## Booking design

### Principle

Booking comes first. Save the booking as confirmed, then create the Google event after. A Google outage must never lose a booking.

### Clients and bookings tables

Two tables for the MVP. Draft columns are below.

**`clients`**

- `id`
- `therapist_id`
- `name`
- `email`
- `created_at`

Each client belongs to one therapist. The table is unique on `therapist_id` and lower-case `email`. A booking links to its client with both IDs. The database can then never link a booking to another therapist's client.

Email matching is not verified, which is fine for the MVP. Clients cannot see their records, and the confirmation email goes to the real owner of the address. A later booking does not overwrite the client's name. Only the therapist can change it.

**`bookings`**

- `id` (primary key)
- `therapist_id`
- `client_id`
- `starts_at` and `ends_at` (UTC)
- `status` (`confirmed` or `cancelled`)
- `cancelled_at` and `cancelled_by` (`therapist` or `client`)
- `idempotency_key` (unique)
- `google_event_id` (chosen by Thea before the Google call, unique)
- `google_synced_at` (empty until the event exists)
- `created_at`

The database enforces the key rule. An exclusion constraint on `therapist_id` and the time range rejects overlapping rows where `status` is `confirmed`. This needs the `btree_gist` extension in Postgres. The code does not have to win the race. The database decides.

The idempotency key stops a double click or a browser retry from making two bookings. The booking page makes one key for each booking attempt. If the same key arrives again, Thea returns the first booking. Without the key, the overlap rule would reject the second request and the client would see their own slot as taken.

Google accepts an event ID chosen by the caller. Thea picks the ID first and stores it. If Thea calls Google twice with the same ID, Google answers with a conflict. Thea treats that as success.

Two statuses are enough. Whether a session is in the past comes from `ends_at`. Add `no_show` when client management starts.

### Booking flow

1. Thea gives client a list of available slots from the therapist's availability
2. Client picks a slot on the public page.
3. Thea checks Google free/busy for that slot.
4. Thea finds the client by therapist and email, or creates one.
5. Thea saves the booking as `confirmed` with its idempotency key and event ID. Steps 4 and 5 run in one transaction. If the database rejects the booking, the slot is gone and the client sees a clear message.
6. Thea tries once to create the Google event.
7. On success, Thea sets `google_synced_at`. On failure, it leaves the field empty and moves on.
8. Thea sends the confirmation email.

The client never waits on retries.

### Retry job

A scheduled job finds confirmed bookings with no `google_synced_at`. It creates the event with the stored event ID. A conflict from Google counts as success. A failure waits and tries again later. The job also finds cancelled bookings that still have `google_synced_at` and deletes the event. A missing event counts as success. The job skips any therapist whose connection is `needs_reconnect`.

Sometimes the job can try to create the same Google event twice. This can happen in three ways.

- One run is still working when the next run starts.
- Two servers each run their own copy of the job.
- A run crashes after Google creates the event but before Thea saves `google_synced_at`. The next run tries again.

The stored event ID stops a duplicate. On the second try, Google says the event already exists. Thea treats that as success.

Retries never stop. They use backoff, so the gap between tries grows. Thea alerts the developer, not the therapist, in two cases.

- A booking is still not synced 1 hour after it was made. Thea logs an error to monitoring.
- A session starts within 24 hours and its event is still missing. Thea sends an urgent alert.

Retries do not stop after a fixed count. If they did, the event would never be created without manual work.

### Reconnect handling

The Google connection has two states, `connected` and `needs_reconnect`.

If Google rejects the refresh token, Thea sets `needs_reconnect`. Retries for that therapist stop. Thea emails the therapist once. When the therapist reconnects, the state returns to `connected` and the retry job catches up.

While the state is `needs_reconnect`, the booking page pauses. It says online booking is not available right now and shows the therapist's contact email. Free/busy cannot be checked, so no new booking is safe. Existing bookings stay valid.

Two other options were rejected. Slots from Thea's own data only can clash with events added in Google. Cached free/busy is too complex for the MVP.

### Tests

These are the failure tests that mark step 5 as done. The list is a draft.

- Two clients book the same slot at the same time. One wins and one is rejected.
- The same idempotency key is sent twice. One booking exists.
- The same email books twice with one therapist. One client record exists.
- The same email books with two therapists. Each therapist has their own client record.
- A booking is saved with another therapist's client. The database rejects it.
- Google is down at booking time. The booking is saved and the retry job creates the event later.
- Google returns a conflict on retry. The booking is marked synced.
- A booking is cancelled. The Google event is deleted, or the retry job deletes it later.
- The refresh token is revoked. The state becomes `needs_reconnect`, retries stop and one email goes out.
- The therapist reconnects. Pending events are created.
- The retry job runs twice. No duplicate events appear.
- The therapist is in `needs_reconnect`. The booking page shows the paused message and accepts no booking.
- A booking stays unsynced for 1 hour. One error is logged. Retries continue.
- A session starts within 24 hours with no event. One urgent alert goes out.

## Done when

Someone can read this in ten minutes and explain the booking flow.
