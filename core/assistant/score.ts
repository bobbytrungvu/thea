import type { AssistantAction } from "./action";

// What a test case expects. Only the fields written here are checked.
export type Expected = Partial<Omit<AssistantAction, "clarification">> & {
  // True when the assistant should ask the therapist a question.
  needsClarification?: boolean;
};

const CHECKED_FIELDS = [
  "action",
  "clientName",
  "currentDate",
  "newDate",
  "newTime",
  "timeOfDay",
] as const;

// Names and words match without regard to capital letters or spaces at the ends.
function sameValue(a: string | null, b: string | null): boolean {
  if (a === null || b === null) {
    return a === b;
  }
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

// Compares one model answer with what the test case expects.
// Returns a list of problems. An empty list means the case passed.
export function scoreCase(expected: Expected, actual: AssistantAction): string[] {
  const problems: string[] = [];

  for (const field of CHECKED_FIELDS) {
    if (!(field in expected)) {
      continue;
    }
    const want = expected[field] ?? null;
    const got = actual[field];
    if (!sameValue(want, got)) {
      problems.push(`${field}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);
    }
  }

  if (expected.needsClarification !== undefined) {
    const asked = actual.clarification !== null && actual.clarification.trim() !== "";
    if (asked !== expected.needsClarification) {
      problems.push(
        expected.needsClarification
          ? "clarification: expected a question, got none"
          : "clarification: expected no question, got one",
      );
    }
  }

  return problems;
}
