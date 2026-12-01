import type { Request, Response, NextFunction } from "express";

type OriginRequest = Pick<Request, "protocol" | "get">;

function parseOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function isTrustedRequestOrigin(req: OriginRequest): boolean {
  const originHeader = req.get("origin");
  const refererHeader = req.get("referer");
  let candidate: string | null = null;
  if (originHeader !== undefined) {
    try {
      const originUrl = new URL(originHeader);
      if (originUrl.pathname === "/" && !originUrl.search && !originUrl.hash && !originUrl.username && !originUrl.password) {
        candidate = parseOrigin(originHeader);
      }
    } catch {
      return false;
    }
  } else {
    candidate = refererHeader ? parseOrigin(refererHeader) : null;
  }
  if (!candidate) return false;

  const requestHost = req.get("host");
  if (!requestHost) return false;
  const requestOrigin = parseOrigin(`${req.protocol}://${requestHost}`);
  if (candidate === requestOrigin) return true;

  const trustedOrigins = (process.env.MIHWAR_TRUSTED_ORIGINS ?? "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean);
  if (trustedOrigins.some(value => parseOrigin(value) === candidate)) return true;

  const configuredDomain = process.env.MIHWAR_DOMAIN?.trim().toLowerCase();
  if (!configuredDomain) return false;
  try {
    const candidateUrl = new URL(candidate);
    const requestUrl = requestOrigin ? new URL(requestOrigin) : null;
    if (configuredDomain.includes("://")) return candidate === new URL(configuredDomain).origin;
    return Boolean(
      requestUrl &&
      candidateUrl.host.toLowerCase() === configuredDomain &&
      candidateUrl.protocol === requestUrl.protocol,
    );
  } catch {
    return false;
  }
}

export function requireCsrf(req: Request, res: Response, next: NextFunction) {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method.toUpperCase())) {
    next();
    return;
  }
  if (req.path === "/api/payments/paymob/webhook") {
    next();
    return;
  }
  if (isTrustedRequestOrigin(req)) {
    next();
    return;
  }
  res.status(403).json({ error: "غير مسموح بهذا المصدر." });
}
