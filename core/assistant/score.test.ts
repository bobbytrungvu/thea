import { describe, expect, it } from "vitest";
import type { AssistantAction } from "./action";
import { scoreCase } from "./score";

const answer: AssistantAction = {
  action: "reschedule",
  clientName: "Sam",
  currentDate: "2027-01-14",
  newDate: "2027-01-15",
  newTime: "15:00",
  timeOfDay: null,
  clarification: null,
};

describe("scoreCase", () => {
  it("passes when every expected field matches", () => {
    expect(scoreCase({ action: "reschedule", clientName: "Sam", newTime: "15:00" }, answer)).toEqual([]);
  });

  it("ignores fields the case does not mention", () => {
    expect(scoreCase({ action: "reschedule" }, answer)).toEqual([]);
  });

  it("ignores capital letters in names", () => {
    expect(scoreCase({ clientName: "sam" }, answer)).toEqual([]);
  });

  it("reports a wrong value", () => {
    const problems = scoreCase({ newDate: "2027-01-16" }, answer);
    expect(problems).toEqual(['newDate: expected "2027-01-16", got "2027-01-15"']);
  });

  it("checks that an expected null really is null", () => {
    const problems = scoreCase({ timeOfDay: "morning" }, answer);
    expect(problems).toHaveLength(1);
    expect(scoreCase({ timeOfDay: null }, answer)).toEqual([]);
  });

  it("checks whether a question was asked", () => {
    expect(scoreCase({ needsClarification: true }, answer)).toHaveLength(1);
    const asked = { ...answer, clarification: "Which client?" };
    expect(scoreCase({ needsClarification: true }, asked)).toEqual([]);
    expect(scoreCase({ needsClarification: false }, asked)).toHaveLength(1);
  });
});
