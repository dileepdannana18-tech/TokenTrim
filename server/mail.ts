import { reserveSQL, type Database } from "./intake.ts";
export type MailSettings = {
  GOOGLE_REPORT_RELAY?: string;
  RESEND_API_KEY?: string;
  BREVO_API_KEY?: string;
  REPORT_FROM?: string;
  REPORT_ORIGIN?: string;
};
export function mailConfigured(settings: MailSettings) {
  const { RESEND_API_KEY, BREVO_API_KEY, REPORT_FROM, REPORT_ORIGIN } =
    settings;
  if (settings.GOOGLE_REPORT_RELAY?.trim()) {
    return !RESEND_API_KEY?.trim() && !BREVO_API_KEY?.trim() &&
      /^[A-Za-z0-9_-]{30,180}:[a-f0-9]{64}$/.test(settings.GOOGLE_REPORT_RELAY);
  }
  if (
    !!RESEND_API_KEY?.trim() === !!BREVO_API_KEY?.trim() ||
    !REPORT_FROM?.trim() ||
    !REPORT_ORIGIN
  )
    return false;
  if (BREVO_API_KEY?.trim() && !/^[^@\s<>]+@[^@\s<>]+$/.test(REPORT_FROM))
    return false;
  try {
    const url = new URL(REPORT_ORIGIN);
    return url.protocol === "https:" && url.origin === REPORT_ORIGIN;
  } catch {
    return false;
  }
}

export async function sendReport(
  db: Database,
  settings: MailSettings,
  email: string,
  id: string,
  send: typeof fetch = fetch,
) {
  const {
    RESEND_API_KEY: key,
    REPORT_FROM: from,
    REPORT_ORIGIN: origin,
  } = settings;
  if (!mailConfigured(settings)) return "disabled";
  try {
    const day = Math.floor(Date.now() / 86400000);
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(day + ":" + email.toLowerCase()),
    );
    const recipient = Array.from(new Uint8Array(digest), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
    const reserve = (bucket: string, max: number) =>
      db
        .prepare(reserveSQL)
        .bind("mail:" + day + ":" + bucket, (day + 1) * 86400, max)
        .first();
    if (!(await reserve(recipient, 2)) || !(await reserve("total", 25)))
      return "limited";
    if (settings.GOOGLE_REPORT_RELAY?.trim()) {
      if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email))
        return "unconfirmed";
      const [deployment, token] = settings.GOOGLE_REPORT_RELAY.split(":");
      const signal = AbortSignal.timeout(11000);
      const reply = await send("https://script.google.com/macros/s/" + deployment + "/exec", {
        method: "POST", redirect: "manual", signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, email, id }),
      });
      if (reply.status !== 302 && reply.status !== 303) return "unconfirmed";
      const location = new URL(reply.headers.get("Location") || "");
      if (location.origin !== "https://script.googleusercontent.com" ||
          location.pathname !== "/macros/echo" || location.username || location.password)
        return "unconfirmed";
      const receipt = await send(location.href, {method: "GET", redirect: "error", signal});
      return receipt.ok && (await receipt.json() as {ok?: boolean}).ok === true
        ? "accepted" : "unconfirmed";
    }
    const brevoKey = settings.BREVO_API_KEY?.trim();
    const subject = "Your TokenTrim cost report";
    const text = [
      "Here is the report requested on TokenTrim.",
      origin + "/report/" + id,
      "Anyone with this link can see the models, request counts and estimated savings. Share it only with people you trust.",
      "If you did not request this report, you can ignore this message.",
    ].join("\n\n");
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (brevoKey) headers["api-key"] = brevoKey;
    else {
      headers.Authorization = "Bearer " + key?.trim();
      headers["Idempotency-Key"] = "report/" + id;
    }
    const response = await send(
      brevoKey
        ? "https://api.brevo.com/v3/smtp/email"
        : "https://api.resend.com/emails",
      {
        method: "POST",
        redirect: "error",
        headers,
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify(
          brevoKey
            ? {
                sender: { name: "TokenTrim", email: from },
                to: [{ email }],
                subject,
                textContent: text,
              }
            : { from, to: [email], subject, text },
        ),
      },
    );
    if (!response.ok) return "unconfirmed";
    const result = (await response.json()) as {
      id?: string;
      messageId?: string;
    };
    const receipt = brevoKey ? result.messageId : result.id;
    return typeof receipt === "string" && receipt.trim()
      ? "accepted"
      : "unconfirmed";
  } catch {
    return "unconfirmed";
  }
}
