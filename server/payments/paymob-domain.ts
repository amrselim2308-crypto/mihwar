export type PaymobCallback = {
  id?: unknown;
  currency?: unknown;
  amount_cents?: unknown;
  paid_amount_cents?: unknown;
  captured_amount?: unknown;
  integration_id?: unknown;
  success?: unknown;
  pending?: unknown;
  error_occured?: unknown;
  is_voided?: unknown;
  is_refunded?: unknown;
  is_standalone_payment?: unknown;
  is_capture?: unknown;
  order?: { id?: unknown };
};

export function splitMinorAmount(totalMinor: number, commissionBps = 3000) {
  if (!Number.isSafeInteger(totalMinor) || totalMinor < 0) throw new Error("Invalid minor amount");
  if (!Number.isSafeInteger(commissionBps) || commissionBps < 0 || commissionBps > 10000) {
    throw new Error("Invalid commission basis points");
  }
  const platform = Math.round(totalMinor * commissionBps / 10000);
  return { platformMinor: platform, teacherMinor: totalMinor - platform };
}

export function capturedPaymentMatchesAttempt(input: {
  callback: PaymobCallback;
  attemptAmountMinor: number;
  attemptCurrency: string;
  configuredIntegrationIds: Set<number>;
}) {
  const callback = input.callback;
  const amount = Number(callback.amount_cents);
  const capturedAmount = callback.paid_amount_cents ?? callback.captured_amount ?? callback.amount_cents;
  const integrationId = Number(callback.integration_id);
  const amountMatches = Number.isSafeInteger(amount) &&
    amount === input.attemptAmountMinor &&
    (capturedAmount === null || capturedAmount === undefined || Number(capturedAmount) === input.attemptAmountMinor);
  const providerStateMatches =
    callback.success === true &&
    callback.pending === false &&
    callback.error_occured !== true &&
    callback.is_voided !== true &&
    callback.is_refunded !== true &&
    (callback.is_standalone_payment === true || callback.is_capture === true);
  return {
    valid: callback.currency === input.attemptCurrency &&
      amountMatches &&
      input.configuredIntegrationIds.has(integrationId),
    providerStateMatches,
  };
}
