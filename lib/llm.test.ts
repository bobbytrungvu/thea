import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chat, LlmError } from "./llm";

// A fake reply in the shape the chat endpoint uses.
function okReply(text: string) {
  return new Response(JSON.stringify({ choices: [{ message: { content: text } }] }), {
    status: 200,
  });
}

function failReply(status: number) {
  return new Response("{}", { status });
}

// Reads which model a request asked for.
function modelOf(call: unknown[]): string {
  const init = call[1] as { body: string };
  return JSON.parse(init.body).model;
}

describe("chat", () => {
  beforeEach(() => {
    vi.stubEnv("LLM_BASE_URL", "https://example.test/v1/");
    vi.stubEnv("LLM_API_KEY", "test-key");
    vi.stubEnv("LLM_MODEL", "main-model");
    vi.stubEnv("LLM_MODEL_FALLBACK", "backup-model");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("returns the reply text", async () => {
    const fetchMock = vi.fn().mockResolvedValue(okReply("hello"));
    vi.stubGlobal("fetch", fetchMock);

    const result = await chat("system", "user", { retryDelaysMs: [0, 0] });

    expect(result).toEqual({ text: "hello", model: "main-model" });
    // The trailing slash in the base URL must not double up.
    expect(fetchMock.mock.calls[0][0]).toBe("https://example.test/v1/chat/completions");
  });

  it("tries again when the server is busy", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(failReply(503))
      .mockResolvedValueOnce(okReply("second try"));
    vi.stubGlobal("fetch", fetchMock);

    const result = await chat("system", "user", { retryDelaysMs: [0, 0] });

    expect(result.text).toBe("second try");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("uses the fallback model after the main model keeps failing", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(failReply(503))
      .mockResolvedValueOnce(failReply(503))
      .mockResolvedValueOnce(failReply(503))
      .mockResolvedValueOnce(okReply("from backup"));
    vi.stubGlobal("fetch", fetchMock);

    const result = await chat("system", "user", { retryDelaysMs: [0, 0] });

    expect(result).toEqual({ text: "from backup", model: "backup-model" });
    expect(modelOf(fetchMock.mock.calls[0])).toBe("main-model");
    expect(modelOf(fetchMock.mock.calls[3])).toBe("backup-model");
  });

  it("gives up when every model keeps failing", async () => {
    const fetchMock = vi.fn().mockResolvedValue(failReply(503));
    vi.stubGlobal("fetch", fetchMock);

    await expect(chat("system", "user", { retryDelaysMs: [0, 0] })).rejects.toBeInstanceOf(LlmError);
    // Three tries on each of the two models.
    expect(fetchMock).toHaveBeenCalledTimes(6);
  });

  it("stops at once on an error that waiting cannot fix", async () => {
    const fetchMock = vi.fn().mockResolvedValue(failReply(401));
    vi.stubGlobal("fetch", fetchMock);

    await expect(chat("system", "user", { retryDelaysMs: [0, 0] })).rejects.toThrow("status 401");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("explains which settings are missing", async () => {
    vi.stubEnv("LLM_API_KEY", "");
    await expect(chat("system", "user")).rejects.toThrow("LLM_API_KEY");
  });
});
