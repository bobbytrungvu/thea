import { describe, expect, it } from "vitest";
import { parseModelOutput } from "./parse-output";

const valid = {
  action: "reschedule",
  clientName: "Sam",
  currentDate: "2027-01-14",
  newDate: "2027-01-15",
  newTime: "15:00",
  timeOfDay: null,
  clarification: null,
};

describe("parseModelOutput", () => {
  it("accepts plain JSON", () => {
    const result = parseModelOutput(JSON.stringify(valid));
    expect(result).toEqual({ ok: true, action: valid });
  });

  it("accepts JSON inside a code fence", () => {
    const raw = "```json\n" + JSON.stringify(valid) + "\n```";
    expect(parseModelOutput(raw).ok).toBe(true);
  });

  it("accepts JSON with a sentence before it", () => {
    const raw = "Here is the result: " + JSON.stringify(valid);
    expect(parseModelOutput(raw).ok).toBe(true);
  });

  it("treats a missing field as null", () => {
    const result = parseModelOutput('{"action": "cancel", "clientName": "Tom"}');
    expect(result).toEqual({
      ok: true,
      action: {
        action: "cancel",
        clientName: "Tom",
        currentDate: null,
        newDate: null,
        newTime: null,
        timeOfDay: null,
        clarification: null,
      },
    });
  });

  it("rejects text that is not JSON", () => {
    const result = parseModelOutput("Sorry, I cannot help with that.");
    expect(result.ok).toBe(false);
  });

  it("rejects an action that is not allowed", () => {
    const result = parseModelOutput(JSON.stringify({ ...valid, action: "delete_everything" }));
    expect(result.ok).toBe(false);
  });

  it("rejects a date that does not exist", () => {
    const result = parseModelOutput(JSON.stringify({ ...valid, newDate: "2027-02-30" }));
    expect(result.ok).toBe(false);
  });

  it("rejects a time in the wrong format", () => {
    const result = parseModelOutput(JSON.stringify({ ...valid, newTime: "3pm" }));
    expect(result.ok).toBe(false);
  });
});
