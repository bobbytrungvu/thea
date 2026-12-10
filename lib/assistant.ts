import type { AssistantAction } from "../core/assistant/action";
import { todayIn } from "../core/assistant/dates";
import { parseModelOutput } from "../core/assistant/parse-output";
import {
  buildPrompt,
  defaultPromptVersion,
  type PromptVersion,
} from "../core/assistant/prompts";
import { chat, LlmError } from "./llm";

export const DEFAULT_TIMEZONE = "Europe/London";

export type InterpretOptions = {
  // Today's date as YYYY-MM-DD. Tests set it so dates never change.
  today?: string;
  timezone?: string;
  promptVersion?: PromptVersion;
  retryDelaysMs?: number[];
};

export type InterpretResult =
  | { ok: true; action: AssistantAction; model: string; promptVersion: PromptVersion }
  // "unavailable": the model server failed. "bad_output": the model answered in a wrong shape.
  | { ok: false; reason: "unavailable" | "bad_output"; error: string; raw?: string };

// Turns a therapist's message into a checked action.
// This function only reads the message. It never changes a booking.
export async function interpretRequest(
  message: string,
  options: InterpretOptions = {},
): Promise<InterpretResult> {
  const timezone = options.timezone ?? DEFAULT_TIMEZONE;
  const today = options.today ?? todayIn(timezone);
  const promptVersion = options.promptVersion ?? defaultPromptVersion;
  const system = buildPrompt(promptVersion, { today, timezone });

  try {
    const reply = await chat(system, message.trim(), {
      retryDelaysMs: options.retryDelaysMs,
    });
    const parsed = parseModelOutput(reply.text);
    if (!parsed.ok) {
      return { ok: false, reason: "bad_output", error: parsed.error, raw: reply.text };
    }
    return { ok: true, action: parsed.action, model: reply.model, promptVersion };
  } catch (error) {
    if (error instanceof LlmError) {
      return { ok: false, reason: "unavailable", error: error.message };
    }
    throw error;
  }
}
