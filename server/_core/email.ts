type TransactionalEmail = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

function emailConfiguration() {
  const apiUrl = process.env.EMAIL_API_URL?.trim();
  const apiKey = process.env.EMAIL_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  const publicAppUrl = process.env.PUBLIC_APP_URL?.trim();
  if (!apiUrl || !apiKey || !from || !publicAppUrl) return null;
  const api = new URL(apiUrl);
  const app = new URL(publicAppUrl);
  if (api.protocol !== "https:" || app.protocol !== "https:") {
    throw new Error("EMAIL_API_URL and PUBLIC_APP_URL must use HTTPS");
  }
  return { apiUrl: api.toString(), apiKey, from, publicAppUrl: app.origin };
}

export function isEmailDeliveryConfigured() {
  return emailConfiguration() !== null;
}

export async function sendTransactionalEmail(email: TransactionalEmail) {
  const config = emailConfiguration();
  if (!config) throw new Error("Email delivery is not configured");
  const response = await fetch(config.apiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.from,
      to: [email.to],
      subject: email.subject,
      text: email.text,
      html: email.html,
    }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`Email provider returned HTTP ${response.status}`);
}

export function getPublicAppUrl(path: string) {
  const config = emailConfiguration();
  if (!config) throw new Error("Email delivery is not configured");
  return new URL(path, `${config.publicAppUrl}/`).toString();
}
