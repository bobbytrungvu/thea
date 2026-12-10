import { z } from "zod";
import { isRealDate } from "./dates";

// What the assistant ask Thea to do.
// The model fills in this shape, it does not change the booking itself.
// A Zod schema checks the shape when the program runs.
// TypeScript types disappear at run time, so they cannot check model output.

const isoDate = z.string().refine(isRealDate, "Use a real date as YYYY-MM-DD");
const clockTime = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time as HH:MM");

// A field the message does not mention is null.
// If the model leaves a field out, it counts as null.
export const assistantActionSchema = z.object({
  action: z.enum(["book", "reschedule", "cancel", "unknown"]),
  // The client's name as the therapist wrote it.
  clientName: z.string().trim().min(1).nullable().default(null),
  // The date of the session that already exists (reschedule and cancel).
  currentDate: isoDate.nullable().default(null),
  // The date the session should happen on (book and reschedule).
  newDate: isoDate.nullable().default(null),
  // An exact start time, such as 15:00.
  newTime: clockTime.nullable().default(null),
  // A rough time, used when the message gives no exact time.
  timeOfDay: z.enum(["morning", "afternoon", "evening"]).nullable().default(null),
  // A question for the therapist when something is missing or unclear.
  clarification: z.string().trim().min(1).nullable().default(null),
});

export type AssistantAction = z.infer<typeof assistantActionSchema>;
