# 4. LLM assistant that proposes actions and never changes bookings

Status: accepted, December 2026

## Summary

A therapist can type a request such as "move Sam's Thursday session to Friday at 3pm". A language model turns the text into a small, checked action. Thea shows the action and waits for a confirm. The model never writes to the calendar or the database.

## Context

Thea's key rule, no double booking, is enforced by the database. A model can misread a message, so it must not be able to break that rule. The model provider may also change. Free plans have small limits, and servers are sometimes busy.

## Decision

- The model only fills in a fixed shape: book, reschedule, cancel or unknown, with a client name, dates and times.
- A Zod schema checks every reply when the program runs. A bad reply is rejected and never reaches the rest of the app.
- The existing booking flow does the real work after the therapist confirms.
- The model client uses plain `fetch` against any OpenAI-compatible address. The provider, key and models are set with `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` and `LLM_MODEL_FALLBACK`.
- A busy model is tried again with growing waits. If it keeps failing, a fallback model is used.
- Prompts live in versioned files. A test set of made-up messages scores each version, so changes are measured and not guessed.

## Why

- Checking the output keeps a wrong model answer from becoming a wrong booking.
- Keeping the model away from side effects means the safety rules in the database stay the only authority.
- A neutral client means the same code works with Gemini, Ollama or Azure. This was needed in practice, because the first two providers tried (an Azure student subscription and GitHub Models) were not usable.
- Retry and fallback handle 503 "high demand" errors, which happened on the first test call.
- A scored test set shows whether a prompt change helps. It also shows which kinds of message fail.

## Trade-offs

- A small model is cheaper and faster, but it makes more mistakes than a large one. The test set shows how many.
- Free plans may use prompts to improve the provider's products. The test cases use made-up names only. Real client data must not be sent to a free plan.
- The model reads relative dates such as "next Tuesday". Different people mean different days. The prompt has to state one rule, and the test set checks it.
- Plain `fetch` means no provider library handles details for us. The client is about 100 lines and easy to read.

## Alternatives considered

- **The model calls booking functions directly (tool calling).** Rejected for now. It lets the model act without a confirm, and a wrong call would change a real booking.
- **A provider SDK such as the OpenAI package.** Fine, but it adds a dependency and hides the HTTP shape. Plain `fetch` was enough.
- **Provider-specific structured output.** Not every model supports it. Checking with Zod ourselves works with every model.
