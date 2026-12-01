import { afterEach, describe, expect, it, vi } from "vitest";
import { isEmailDeliveryConfigured, sendTransactionalEmail } from "./email";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("transactional email integration boundary", () => {
  it("does not claim configuration when required provider settings are absent", async () => {
    vi.stubEnv("EMAIL_API_URL", "");
    vi.stubEnv("EMAIL_API_KEY", "");
    vi.stubEnv("EMAIL_FROM", "");
    vi.stubEnv("PUBLIC_APP_URL", "");

    expect(isEmailDeliveryConfigured()).toBe(false);
    await expect(sendTransactionalEmail({
      to: "test@example.invalid",
      subject: "test",
      text: "test",
      html: "<p>test</p>",
    })).rejects.toThrow("Email delivery is not configured");
  });

  it("requires HTTPS for provider and application URLs", () => {
    vi.stubEnv("EMAIL_API_URL", "http://mail.example.test/send");
    vi.stubEnv("EMAIL_API_KEY", "not-a-real-key");
    vi.stubEnv("EMAIL_FROM", "test@example.invalid");
    vi.stubEnv("PUBLIC_APP_URL", "https://mihwar.example.test");
    expect(() => isEmailDeliveryConfigured()).toThrow("must use HTTPS");
  });

  it("sends only through the configured provider and surfaces rejected responses", async () => {
    vi.stubEnv("EMAIL_API_URL", "https://mail.example.test/send");
    vi.stubEnv("EMAIL_API_KEY", "not-a-real-key");
    vi.stubEnv("EMAIL_FROM", "test@example.invalid");
    vi.stubEnv("PUBLIC_APP_URL", "https://mihwar.example.test");
    const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 202 }));
    vi.stubGlobal("fetch", fetch);

    await sendTransactionalEmail({
      to: "recipient@example.invalid",
      subject: "test",
      text: "test",
      html: "<p>test</p>",
    });

    expect(fetch).toHaveBeenCalledOnce();
    expect(fetch.mock.calls[0][0]).toBe("https://mail.example.test/send");
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer not-a-real-key");
    fetch.mockResolvedValue(new Response(null, { status: 503 }));
    await expect(sendTransactionalEmail({
      to: "recipient@example.invalid",
      subject: "test",
      text: "test",
      html: "<p>test</p>",
    })).rejects.toThrow("HTTP 503");
  });
});
