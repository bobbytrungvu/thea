import { buildPromptV1 } from "./v1";
import { buildPromptV2 } from "./v2";
import type { PromptContext } from "./types";

export type { PromptContext } from "./types";

// Every prompt version, by name. Add a new version here to compare it with the old ones.
export const promptVersions = {
  v1: buildPromptV1,
  v2: buildPromptV2,
} as const;

export type PromptVersion = keyof typeof promptVersions;

// The version the app uses. Change it only after the new version scores at least as well.
export const defaultPromptVersion: PromptVersion = "v2";

export function buildPrompt(version: PromptVersion, context: PromptContext): string {
  return promptVersions[version](context);
}
