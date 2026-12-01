import { describe, expect, it } from "vitest";
import { capturedPaymentMatchesAttempt, splitMinorAmount } from "./payments/paymob-domain";

describe("Paymob payment domain", () => {
  it("splits minor units with the teacher receiving the remainder", () => {
    expect(splitMinorAmount(10001)).toEqual({ platformMinor: 3000, teacherMinor: 7001 });
  });

  it("rejects invalid currency or amount callbacks", () => {
    expect(capturedPaymentMatchesAttempt({
      callback: { currency: "AED", amount_cents: 999, integration_id: 12, success: true, pending: false, is_capture: true },
      attemptAmountMinor: 1000,
      attemptCurrency: "EGP",
      configuredIntegrationIds: new Set([12]),
    }).valid).toBe(false);
  });

  it("accepts a valid captured callback", () => {
    expect(capturedPaymentMatchesAttempt({
      callback: { currency: "EGP", amount_cents: 1000, integration_id: 12, success: true, pending: false, is_capture: true },
      attemptAmountMinor: 1000,
      attemptCurrency: "EGP",
      configuredIntegrationIds: new Set([12]),
    }).valid).toBe(true);
  });
});
