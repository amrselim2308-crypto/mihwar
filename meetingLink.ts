/**
 * Validation for external live-class meeting links (Zoom, Google Meet, Teams, ...).
 * Teachers paste a link on a confirmed booking; learners open it from their portal.
 * Only https links on a known meeting host are accepted, so the platform never
 * shows an arbitrary (possibly malicious) URL as a "join class" button.
 */
export const MEETING_LINK_MAX_LENGTH = 500;

/** Exact hosts or parent domains (a leading dot-less entry also matches its subdomains). */
const ALLOWED_MEETING_HOSTS = [
  "zoom.us",
  "zoom.com",
  "meet.google.com",
  "teams.microsoft.com",
  "teams.live.com",
  "whereby.com",
  "meet.jit.si",
  "webex.com",
  "skype.com",
] as const;

export type MeetingLinkResult =
  | { ok: true; url: string }
  | { ok: false; reason: "empty" | "too_long" | "invalid" | "not_https" | "host_not_allowed" };

function hostIsAllowed(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return ALLOWED_MEETING_HOSTS.some(allowed => host === allowed || host.endsWith(`.${allowed}`));
}

export function parseMeetingLink(raw: string | null | undefined): MeetingLinkResult {
  const value = (raw ?? "").trim();
  if (!value) return { ok: false, reason: "empty" };
  if (value.length > MEETING_LINK_MAX_LENGTH) return { ok: false, reason: "too_long" };
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (url.protocol !== "https:") return { ok: false, reason: "not_https" };
  // Reject embedded credentials such as https://zoom.us@evil.example
  if (url.username || url.password) return { ok: false, reason: "invalid" };
  if (!hostIsAllowed(url.hostname)) return { ok: false, reason: "host_not_allowed" };
  return { ok: true, url: url.toString() };
}

export const MEETING_LINK_ERROR_MESSAGES: Record<Exclude<MeetingLinkResult, { ok: true }>["reason"], string> = {
  empty: "Meeting link is required",
  too_long: "Meeting link is too long",
  invalid: "Meeting link is not a valid URL",
  not_https: "Meeting link must start with https://",
  host_not_allowed: "Use a Zoom, Google Meet, Microsoft Teams, Webex, Whereby or Jitsi link",
};
