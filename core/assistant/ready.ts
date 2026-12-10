import type { AssistantAction } from "./action";

// Decides in code whether a proposed action is complete enough to confirm.
// The prompt asks the model to follow these rules, but a model can still break them.
// This check does not trust the model, so a bad answer can never be confirmed.
// It returns the reason when the action is not ready, or null when it is ready.
export function notReadyReason(action: AssistantAction): string | null {
  if (action.action === "unknown") {
    return action.clarification ?? "The assistant could not tell what to do.";
  }
  if (action.clientName === null) {
    return "Say which client this is for.";
  }
  if ((action.action === "book" || action.action === "reschedule") && action.newDate === null) {
    return "Say which day the session should be on.";
  }
  if (action.clarification !== null) {
    return action.clarification;
  }
  return null;
}
