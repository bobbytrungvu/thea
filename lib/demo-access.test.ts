import { afterEach, describe, expect, it, vi } from "vitest";
import { isDemoAccessAllowed } from "./demo-access";

describe("isDemoAccessAllowed", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("allows the right password", () => {
    vi.stubEnv("DEMO_PASSWORD", "blue-heron");
    expect(isDemoAccessAllowed("blue-heron")).toBe(true);
  });

  it("refuses a wrong password", () => {
    vi.stubEnv("DEMO_PASSWORD", "blue-heron");
    expect(isDemoAccessAllowed("blue-hero")).toBe(false);
    expect(isDemoAccessAllowed("")).toBe(false);
  });

  it("refuses a missing password", () => {
    vi.stubEnv("DEMO_PASSWORD", "blue-heron");
    expect(isDemoAccessAllowed(null)).toBe(false);
  });

  it("allows everything locally when no password is set", () => {
    vi.stubEnv("DEMO_PASSWORD", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(isDemoAccessAllowed(null)).toBe(true);
  });

  it("refuses everything in production when no password is set", () => {
    vi.stubEnv("DEMO_PASSWORD", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(isDemoAccessAllowed("anything")).toBe(false);
  });
});
