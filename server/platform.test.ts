import { afterEach, describe, expect, it, vi } from "vitest";
import { publicPlatformConfig, publicPlatformScript } from "./_core/publicConfig";
import { getSessionCookieOptions } from "./_core/cookies";
import { sdk } from "./_core/sdk";
import { invokeLLM, listLLMModels } from "./_core/llm";

const fakeRequest = (secure = false) => ({
  secure,
  get: (name: string) => name.toLowerCase() === "x-forwarded-proto" && secure ? "https" : undefined,
}) as never;

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe("self-hosted platform configuration", () => {
  it("exposes only the referrer-restricted Google Maps browser key", () => {
    const env = { GOOGLE_MAPS_BROWSER_KEY: "public-browser-test", AI_API_KEY: "server-only-test", SESSION_SECRET: "signing-only-test", DATABASE_URL: "db-only-test" };
    expect(publicPlatformConfig(env)).toMatchObject({ apiUrl: "https://maps.googleapis.com", apiBrowserKey: "public-browser-test", projectId: "", oauthPortalUrl: "" });
    const script = publicPlatformScript(env);
    for (const value of [env.AI_API_KEY, env.SESSION_SECRET, env.DATABASE_URL]) expect(script).not.toContain(value);
    expect(script).toContain("__MIHWAR_CONFIG__");
  });
  it("does not guess an AI provider when its configuration is absent", async () => {
    vi.stubEnv("AI_API_BASE_URL", ""); vi.stubEnv("AI_API_KEY", "");
    const request = vi.fn(); vi.stubGlobal("fetch", request);
    await expect(listLLMModels()).rejects.toThrow("AI_API_KEY");
    expect(request).not.toHaveBeenCalled();
  });
  it("does not retry non-retryable AI provider responses", async () => {
    vi.stubEnv("AI_API_BASE_URL", "https://example.ai/v1");
    vi.stubEnv("AI_API_KEY", "test-only-key");
    const request = vi.fn(async () => new Response("unauthorized", { status: 401, statusText: "Unauthorized" }));
    vi.stubGlobal("fetch", request);

    await expect(invokeLLM({ messages: [{ role: "user", content: "hello" }] })).rejects.toThrow("401 Unauthorized");
    expect(request).toHaveBeenCalledTimes(1);
  });
  it.each([
    ["https://api.openai.com/v1", "https://api.openai.com/v1/chat/completions"],
    ["https://generativelanguage.googleapis.com/v1beta/openai/", "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"],
    ["https://example.ai", "https://example.ai/v1/chat/completions"],
  ])("builds the compatible chat endpoint for %s", async (baseUrl, expectedUrl) => {
    vi.stubEnv("AI_API_BASE_URL", baseUrl);
    vi.stubEnv("AI_API_KEY", "test-only-key");
    vi.stubEnv("AI_MODEL", "test-model");
    const request = vi.fn(async (_input: string | URL | Request) => new Response(JSON.stringify({
      id: "test", created: 1, model: "test-model",
      choices: [{ index: 0, message: { role: "assistant", content: "ok" }, finish_reason: "stop" }],
    }), { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", request);
    await invokeLLM({ messages: [{ role: "user", content: "hello" }] });
    expect(request).toHaveBeenCalledTimes(1);
    expect(String(request.mock.calls[0]?.[0])).toBe(expectedUrl);
  });
  it("uses a same-site cookie and enables Secure only behind HTTPS", () => {
    expect(getSessionCookieOptions(fakeRequest(false))).toMatchObject({ secure: false, httpOnly: true, sameSite: "lax" });
    expect(getSessionCookieOptions(fakeRequest(true))).toMatchObject({ secure: true, httpOnly: true, sameSite: "lax" });
  });
  it("binds signed sessions to the self-hosted application id", async () => {
    vi.stubEnv("MIHWAR_APP_ID", "mihwar-test");
    vi.stubEnv("SESSION_SECRET", "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");
    const token = await sdk.signSession({ openId: "user-test", appId: "mihwar-test", name: "", sessionId: "test-session", sessionEpoch: 0 });
    expect(await sdk.verifySession(token)).toMatchObject({ openId: "user-test" });
    vi.stubEnv("MIHWAR_APP_ID", "different-project");
    expect(await sdk.verifySession(token)).toBeNull();
  });
});

