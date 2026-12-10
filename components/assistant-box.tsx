"use client";

import { useState, type SubmitEvent } from "react";
import type { AssistantAction } from "@/core/assistant/action";
import { describeAction } from "@/core/assistant/describe";
import { MAX_MESSAGE_LENGTH } from "@/core/assistant/limits";
import { notReadyReason } from "@/core/assistant/ready";
import { DEMO_PASSWORD_HEADER } from "@/lib/demo-header";

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; action: AssistantAction }
  | { status: "error"; message: string };

// A text box where the therapist types a request in plain English.
// The assistant answers with a proposed change. Nothing is saved yet.
export function AssistantBox() {
  const [message, setMessage] = useState("");
  // Kept only in memory. Reloading the page asks for it again.
  const [password, setPassword] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (message.trim() === "") {
      return;
    }
    setState({ status: "loading" });

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json", [DEMO_PASSWORD_HEADER]: password },
        body: JSON.stringify({ message }),
      });
      const data = (await response.json()) as { action?: AssistantAction; error?: string };
      if (!response.ok || !data.action) {
        setState({ status: "error", message: data.error ?? "Something went wrong." });
        return;
      }
      setState({ status: "done", action: data.action });
    } catch {
      setState({ status: "error", message: "Could not reach the server." });
    }
  }

  return (
    <section style={{ marginTop: "2rem", maxWidth: "36rem" }}>
      <h2>Ask Thea</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Demo password"
          autoComplete="off"
          style={{ width: "100%", padding: "0.5rem", marginBottom: "0.5rem" }}
        />
        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Move Sam's Thursday session to Friday at 3pm"
          maxLength={MAX_MESSAGE_LENGTH}
          style={{ width: "100%", padding: "0.5rem" }}
        />
        <button type="submit" disabled={state.status === "loading"} style={{ marginTop: "0.5rem" }}>
          {state.status === "loading" ? "Thinking..." : "Ask"}
        </button>
      </form>

      {state.status === "error" && <p role="alert">{state.message}</p>}

      {state.status === "done" && (
        <div style={{ marginTop: "1rem", padding: "1rem", border: "1px solid #888" }}>
          <p>
            Result: <strong>{describeAction(state.action)}</strong>
          </p>
          {(() => {
            // The code decides if the action can be confirmed. It does not trust the model.
            const reason = notReadyReason(state.action);
            if (reason !== null) {
              return state.action.action === "unknown" ? null : <p>Before confirming: {reason}</p>;
            }
            // return (
            //   <button disabled title="Booking is not connected yet. This is a preview only.">
            //     Confirm (preview only)
            //   </button>
            // );
          })()}
          <details open style={{ marginTop: "0.5rem" }}>
            <summary>What the model returned</summary>
            <pre>{JSON.stringify(state.action, null, 2)}</pre>
          </details>
        </div>
      )}
    </section>
  );
}
