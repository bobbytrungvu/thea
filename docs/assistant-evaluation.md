# Assistant evaluation

How well the LLM assistant turns a therapist's message into the correct action, and how this was measured. For the design and the reasons behind it, see [decision record 0004](decisions/0004-llm-assistant-with-checked-output.md).

## Results

| Prompt | Model | Passed | Failed calls | Run | Result file |
|---|---|---|---|---|---|
| v1 | gemini-3.5-flash-lite | 18 / 20 (90%) | 0 | 10 Dec 2026 | [v1 result](../evals/assistant/results/v1-2026-12-10T07-11-01-048Z.json) |
| v2 | gemini-3.5-flash-lite | 20 / 20 (100%) | 0 | 10 Dec 2026 | [v2 result](../evals/assistant/results/v2-2026-12-10T07-31-02-236Z.json) |

Each version was run once. The app uses v2.

## What failed in v1 and what changed

Both v1 failures were requests that did not name one client.

| Message | v1 answer | Expected |
|---|---|---|
| "Cancel everything on Thursday" | A cancel with no client and no question | Ask which client |
| "Move my session" | A reschedule with no client | Ask which client |

The first one is the dangerous case. If confirmed, it could be read as "cancel every session on Thursday".

Two fixes:

1. **Prompt v2** ([v2.ts](../core/assistant/prompts/v2.ts)) adds a rule: each request is for exactly one named client. Otherwise the model uses "unknown" and asks a question. It also writes down the date rules, such as what "next Tuesday" means.
2. **A check in code** ([ready.ts](../core/assistant/ready.ts)) only allows Confirm when there is a client and, for a booking or a move, a date. This does not depend on the model. If a later model makes the same mistake, the therapist still cannot confirm it.

The prompt reduces mistakes. The code makes the dangerous ones harmless.

## Method

- **Test set.** [20 made-up messages](../evals/assistant/cases.json), each with the expected answer. All client names are invented. No real data was sent to the model.
- **What it covers.** Bookings, moves and cancellations, relative dates ("tomorrow", "next Tuesday", "back a week", "in two weeks"), messages with no date, a vague request, an off-topic question, a request for "everything" and a prompt injection.
- **Fixed date.** Every run uses Monday 11 January 2027 as "today", so the expected dates never change.
- **Scoring.** [score.ts](../core/assistant/score.ts) checks only the fields each case lists. Names match without regard to capital letters. A case passes only when every listed field matches. A failed or malformed model reply counts as a miss.
- **Running it.** `npm run eval:assistant` runs every prompt version. `npm run eval:assistant -- v2` runs one. Each run saves a result file in `evals/assistant/results/`.

## Limits

- **The set is small.** 20 cases cannot show every kind of message. A 100% score means v2 handles these cases, not that it never fails.
- **v2 was written after seeing the v1 failures.** The same cases measured the fix, so the score may be too optimistic. The next step is a separate hold-out set of new messages that is never used to tune the prompt.
- **One run per version.** Model answers vary a little between runs. Repeated runs would give a firmer comparison.
- **One model.** Only `gemini-3.5-flash-lite` was tested. The fallback model (`gemini-2.5-flash-lite`) has not been scored.
- **One turn only.** Each case is a single message. Follow-up answers to the assistant's questions are not supported or tested yet.

## Next steps

- Add a hold-out test set and report it separately.
- Run each version several times and report the spread.
- Score the fallback model.
- Add multi-turn cases once the assistant supports follow-up answers.
