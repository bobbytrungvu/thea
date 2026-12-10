// Talks to any OpenAI-compatible chat endpoint, such as Gemini, Ollama or Azure.
// Settings come from the environment, so changing provider needs no code change:
//   LLM_BASE_URL, LLM_API_KEY, LLM_MODEL and (optional) LLM_MODEL_FALLBACK.

export class LlmError extends Error {
  // True when trying again might work, for example when the server is busy.
  retryable: boolean;

  constructor(message: string, retryable: boolean) {
    super(message);
    this.name = "LlmError";
    this.retryable = retryable;
  }
}

// Waits between tries on the same model. Two waits means three tries in total.
const DEFAULT_RETRY_DELAYS_MS = [1000, 2000];
// A busy server (503) or a rate limit (429) is worth another try.
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);
const REQUEST_TIMEOUT_MS = 30_000;

type Settings = {
  baseUrl: string;
  apiKey: string;
  models: string[];
};

function readSettings(): Settings {
  const baseUrl = process.env.LLM_BASE_URL;
  const apiKey = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL;
  if (!baseUrl || !apiKey || !model) {
    throw new LlmError(
      "LLM settings are missing. Set LLM_BASE_URL, LLM_API_KEY and LLM_MODEL.",
      false,
    );
  }
  const fallback = process.env.LLM_MODEL_FALLBACK;
  const models = fallback && fallback !== model ? [model, fallback] : [model];
  return { baseUrl: baseUrl.replace(/\/+$/, ""), apiKey, models };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// One request to one model. Throws an LlmError if anything goes wrong.
async function callOnce(
  settings: Settings,
  model: string,
  system: string,
  user: string,
): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${settings.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${settings.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new LlmError("Could not reach the model server.", true);
  }

  if (!response.ok) {
    throw new LlmError(
      `The model server returned status ${response.status}.`,
      RETRYABLE_STATUS.has(response.status),
    );
  }

  const data = (await response.json().catch(() => null)) as {
    choices?: { message?: { content?: unknown } }[];
  } | null;
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || content.trim() === "") {
    throw new LlmError("The model returned an empty reply.", true);
  }
  return content;
}

export type ChatResult = {
  text: string;
  // The model that gave the answer. It may be the fallback.
  model: string;
};

export type ChatOptions = {
  // Waits between tries. Tests pass zeros so they run fast.
  retryDelaysMs?: number[];
};

// Sends one system message and one user message. Returns the reply text.
// A busy model is tried again with growing waits (1s, then 2s).
// If it keeps failing, the fallback model gets the same treatment.
// An error that cannot be fixed by waiting, such as a wrong key, stops at once.
export async function chat(
  system: string,
  user: string,
  options: ChatOptions = {},
): Promise<ChatResult> {
  const settings = readSettings();
  const delays = options.retryDelaysMs ?? DEFAULT_RETRY_DELAYS_MS;
  let lastError: LlmError | null = null;

  for (const model of settings.models) {
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        const text = await callOnce(settings, model, system, user);
        return { text, model };
      } catch (error) {
        if (!(error instanceof LlmError) || !error.retryable) {
          throw error;
        }
        lastError = error;
        const wait = delays[attempt];
        if (wait !== undefined) {
          await sleep(wait);
        }
      }
    }
  }

  throw lastError ?? new LlmError("No model is configured.", false);
}
