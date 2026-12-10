import { describe, expect, it } from "vitest";
import type { AssistantAction } from "./action";
import { notReadyReason } from "./ready";

const reschedule: AssistantAction = {
  action: "reschedule",
  clientName: "Sam",
  currentDate: "2027-01-14",
  newDate: "2027-01-15",
  newTime: "15:00",
  timeOfDay: null,
  clarification: null,
};

describe("notReadyReason", () => {
  it("is ready when every needed field is there", () => {
    expect(notReadyReason(reschedule)).toBeNull();
  });

  it("is not ready for an unknown action", () => {
    expect(notReadyReason({ ...reschedule, action: "unknown", clarification: "Which client?" })).toBe(
      "Which client?",
    );
  });

  // These two match the failures from the v1 test run.
  it("is not ready for a cancel with no client", () => {
    expect(notReadyReason({ ...reschedule, action: "cancel", clientName: null })).not.toBeNull();
  });

  it("is not ready for a reschedule with no client", () => {
    expect(notReadyReason({ ...reschedule, clientName: null })).not.toBeNull();
  });

  it("is not ready for a booking with no day", () => {
    expect(notReadyReason({ ...reschedule, action: "book", newDate: null })).not.toBeNull();
  });

  it("allows a cancel with no new date", () => {
    expect(notReadyReason({ ...reschedule, action: "cancel", newDate: null, newTime: null })).toBeNull();
  });

  it("is not ready when the model asked a question", () => {
    expect(notReadyReason({ ...reschedule, clarification: "Which Thursday?" })).toBe("Which Thursday?");
  });
});
