import { assistantActionSchema, type AssistantAction } from "./action";

export type ParseResult =
  | { ok: true; action: AssistantAction }
  | { ok: false; error: string };

// Finds the JSON in a model reply.
// Models sometimes wrap JSON in a code fence or add a sentence before it.
function extractJson(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const text = (fenced ? fenced[1] : raw).trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) {
    return text;
  }
  return text.slice(start, end + 1);
}

// Turns raw model text into a checked action.
// Bad output returns an error. It never reaches the rest of the app.
export function parseModelOutput(raw: string): ParseResult {
  let value: unknown;
  try {
    value = JSON.parse(extractJson(raw));
  } catch {
    return { ok: false, error: "The reply was not valid JSON." };
  }

  const result = assistantActionSchema.safeParse(value);
  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    return { ok: false, error: `The reply did not match the expected shape. ${problems}` };
  }
  return { ok: true, action: result.data };
}
