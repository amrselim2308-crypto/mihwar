const secretKeys = [
  ["PAYMOB_SECRET_KEY", "Secret Key"],
  ["PAYMOB_PUBLIC_KEY", "Public Key"],
  ["PAYMOB_HMAC_SECRET", "HMAC Secret"],
];
const integrationId = process.env.PAYMOB_INTEGRATION_ID || process.env.PAYMOB_PAYMENT_METHODS || "";
const missing = secretKeys.filter(([key]) => !process.env[key]).map(([, label]) => label);

if (!integrationId) missing.push("Integration ID");

const errors = [];
if (missing.length) {
  errors.push(`Missing GitHub Paymob configuration: ${missing.join(", ")}`);
}
if (integrationId && !/^\d+(,\d+)*$/.test(integrationId.replace(/\s+/g, ""))) {
  errors.push("Integration ID must contain one or more numeric comma-separated IDs");
}

const baseUrl = (process.env.PAYMOB_BASE_URL || "https://accept.paymob.com").replace(/\/+$/, "");
const checkoutBaseUrl = process.env.PAYMOB_CHECKOUT_BASE_URL || "https://eg.checkout.paymob.com/";
const currency = process.env.PAYMOB_CURRENCY || "EGP";
const notificationUrl = process.env.PAYMOB_NOTIFICATION_URL || "";
const redirectionUrl = process.env.PAYMOB_REDIRECTION_URL || "";

if (currency !== "EGP") errors.push("This deployment preflight requires EGP for the Egypt Paymob account");
if (baseUrl !== "https://accept.paymob.com") errors.push("PAYMOB_BASE_URL must be https://accept.paymob.com for Egypt");
if (!/^https:\/\/eg\.checkout\.paymob\.com\/?$/.test(checkoutBaseUrl)) {
  errors.push("PAYMOB_CHECKOUT_BASE_URL must be the Egypt Paymob checkout origin");
}
if (notificationUrl && !notificationUrl.startsWith("https://")) {
  errors.push("PAYMOB_NOTIFICATION_URL must use public HTTPS");
}
if (redirectionUrl && !redirectionUrl.startsWith("https://")) {
  errors.push("PAYMOB_REDIRECTION_URL must use public HTTPS");
}

console.log("Paymob configuration preflight");
if (errors.length) {
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("- Secret names are mapped.");
  console.log("- Integration ID format is valid.");
  console.log("- Egypt API and checkout origins are valid.");
  console.log("- No live Paymob request or financial transaction was executed.");
  console.log("- Sandbox callback verification remains required.");
}
