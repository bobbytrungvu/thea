# 3. Better Auth for sign-in and the Google connection

Status: accepted, November 2026

## Summary

Therapists sign in with Google through Better Auth, an open-source library that runs inside the app. Users, sessions and Google tokens live in our own Postgres database in London, so Thea controls the refresh token and the connection state.

## Context

Thea needs two things from Google. Sign-in identifies the therapist. Offline calendar access lets background jobs read busy times and create events when the therapist is not online, which needs a long-lived refresh token. The booking design depends on handling that token well: encrypting it, spotting when Google rejects it and moving the connection to `needs_reconnect`.

## Decision

Use Better Auth with its Google provider. Keep sign-in and the calendar connection as separate steps:

- **Sign in** asks only for basic scopes (identity and email).
- **Connect calendar** asks for the calendar scopes with offline access.

Refresh tokens are encrypted at rest. The key lives in an environment variable, never in the database or in git. During step 3 we check whether Better Auth's own storage covers this, or whether Thea encrypts the token itself.

Better Auth's tables are added through our normal dbmate SQL migrations (see decision 1).

## Why

- **Data stays in one place.** Therapist and client data stay in our London database. There is no extra service holding personal data, which keeps the privacy page and data processing agreements simpler.
- **We own the hard part.** The refresh token, its encryption and the `connected` / `needs_reconnect` states are central to the booking design. A hosted service would hide them behind its own API.
- **No per-user cost.** It is a library, not a service.
- **Separate steps limit damage.** Basic sign-in scopes do not expire in Google's testing mode. If the calendar token is revoked, the therapist stays signed in and only needs to reconnect the calendar.

## Trade-offs

- More setup than a hosted service. We build or style the sign-in pages ourselves.
- We own security updates. Release notes must be read before each upgrade, because some patch releases have shipped breaking changes.
- Its schema must be kept in step with our SQL migrations by hand.

## Alternatives considered

- **Clerk.** A hosted service with ready-made sign-in pages and a generous free tier. Rejected because accounts and Google tokens would live outside our database, and the app would ask Clerk for tokens rather than manage them.
- **Auth.js (NextAuth).** Long the default for Next.js. Rejected because it is now in maintenance mode, with security fixes only.
