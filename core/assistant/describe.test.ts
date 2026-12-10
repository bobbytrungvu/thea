import { describe, expect, it } from "vitest";
import type { AssistantAction } from "./action";
import { describeAction } from "./describe";

const empty: AssistantAction = {
  action: "unknown",
  clientName: null,
  currentDate: null,
  newDate: null,
  newTime: null,
  timeOfDay: null,
  clarification: null,
};

describe("describeAction", () => {
  it("describes a booking with an exact time", () => {
    const action = { ...empty, action: "book" as const, clientName: "Ravi", newDate: "2027-01-19", newTime: "14:00" };
    expect(describeAction(action)).toBe("Book Ravi for Tuesday 2027-01-19 at 14:00.");
  });

  it("describes a reschedule with a rough time", () => {
    const action = {
      ...empty,
      action: "reschedule" as const,
      clientName: "Priya",
      currentDate: "2027-01-12",
      newDate: "2027-01-18",
      timeOfDay: "morning" as const,
    };
    expect(describeAction(action)).toBe(
      "Move Priya's session on Tuesday 2027-01-12 to Monday 2027-01-18 in the morning.",
    );
  });

  it("describes a cancel with no date", () => {
    const action = { ...empty, action: "cancel" as const, clientName: "Ben" };
    expect(describeAction(action)).toBe("Cancel Ben's session.");
  });

  it("shows the question for an unknown action", () => {
    const action = { ...empty, clarification: "Which client?" };
    expect(describeAction(action)).toBe("Which client?");
  });

  it("has a fallback when there is no question", () => {
    expect(describeAction(empty)).toBe("I could not tell what to do with that message.");
  });
});
