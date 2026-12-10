import type { AssistantAction } from "./action";
import { weekdayName } from "./dates";

// "Tuesday 2027-01-19 at 14:00" or "Friday 2027-01-15 in the morning".
function when(date: string | null, time: string | null, timeOfDay: string | null): string {
  const parts: string[] = [];
  if (date) {
    parts.push(`${weekdayName(date)} ${date}`);
  }
  if (time) {
    parts.push(`at ${time}`);
  } else if (timeOfDay) {
    parts.push(`in the ${timeOfDay}`);
  }
  return parts.length > 0 ? parts.join(" ") : "(no time given)";
}

// One plain sentence that says what the assistant understood.
// The page shows it above the Confirm button.
export function describeAction(action: AssistantAction): string {
  const who = action.clientName ?? "(no client given)";
  const existing = action.currentDate
    ? ` on ${weekdayName(action.currentDate)} ${action.currentDate}`
    : "";
  const target = when(action.newDate, action.newTime, action.timeOfDay);

  switch (action.action) {
    case "book":
      return `Book ${who} for ${target}.`;
    case "reschedule":
      return `Move ${who}'s session${existing} to ${target}.`;
    case "cancel":
      return `Cancel ${who}'s session${existing}.`;
    case "unknown":
      return action.clarification ?? "I could not tell what to do with that message.";
  }
}
