import { describe, expect, it } from "vitest";
import { parseMeetingLink } from "../shared/meetingLink";

describe("parseMeetingLink", () => {
  it("accepts well-known https meeting hosts", () => {
    for (const link of [
      "https://us02web.zoom.us/j/123456789?pwd=abc",
      "https://meet.google.com/abc-defg-hij",
      "https://teams.microsoft.com/l/meetup-join/xyz",
      "https://meet.jit.si/MihwarLesson42",
    ]) {
      expect(parseMeetingLink(link).ok).toBe(true);
    }
  });

  it("rejects empty, non-https and malformed input", () => {
    expect(parseMeetingLink("")).toEqual({ ok: false, reason: "empty" });
    expect(parseMeetingLink("   ")).toEqual({ ok: false, reason: "empty" });
    expect(parseMeetingLink("http://zoom.us/j/1")).toEqual({ ok: false, reason: "not_https" });
    expect(parseMeetingLink("javascript:alert(1)")).toEqual({ ok: false, reason: "not_https" });
    expect(parseMeetingLink("not a url")).toEqual({ ok: false, reason: "invalid" });
  });

  it("rejects unknown hosts and look-alike domains", () => {
    expect(parseMeetingLink("https://evil.example/zoom.us")).toEqual({ ok: false, reason: "host_not_allowed" });
    expect(parseMeetingLink("https://zoom.us.evil.example/j/1")).toEqual({ ok: false, reason: "host_not_allowed" });
    expect(parseMeetingLink("https://notzoom.us/j/1")).toEqual({ ok: false, reason: "host_not_allowed" });
  });

  it("rejects embedded credentials and over-long links", () => {
    expect(parseMeetingLink("https://zoom.us@evil.example/j/1").ok).toBe(false);
    expect(parseMeetingLink(`https://zoom.us/j/${"1".repeat(600)}`)).toEqual({ ok: false, reason: "too_long" });
  });
});
