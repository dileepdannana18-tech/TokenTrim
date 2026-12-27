import { useState } from "react";
import { Copy, Link2, Mail, Check } from "lucide-react";
import type { Workload } from "../lib/workload";
import { bands, reportEmailDraft, type Intent } from "../lib/share";

export default function Share({
  rows,
  saved,
}: {
  rows: Workload[];
  saved: number;
}) {
  const [form, open] = useState(false);
  const [emailStatus, setEmailStatus] = useState<
    "checking" | "on" | "off" | "unknown"
  >("checking");
  async function checkDelivery() {
    setEmailStatus("checking");
    try {
      const response = await fetch("/api/status", {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) throw Error();
      const info = await response.json();
      setEmailStatus(
        info.emailConfigured === true
          ? "on"
          : info.emailConfigured === false
            ? "off"
            : "unknown",
      );
    } catch {
      setEmailStatus("unknown");
    }
  }
  const [pending, busy] = useState(false);
  const [url, link] = useState("");
  const [message, status] = useState("");
  const [copied, copy] = useState(false);
  const intent: Intent = saved > 1000 ? "call" : saved < 50 ? "alert" : "save";
  const action = {
    save: "Save with email",
    call: "Request a Meterline call",
    alert: "Notify me when prices drop",
  }[intent];
  async function create(data?: FormData) {
    busy(true);
    status("");
    copy(false);
    try {
      const contact = data
        ? {
            email: data.get("email"),
            company: data.get("company") || undefined,
            role: data.get("role") || undefined,
            spend: data.get("spend") || undefined,
            consent: data.has("consent"),
            intent,
          }
        : undefined;
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows, contact }),
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) {
        status(
          response.status === 429
            ? "Too many requests. Try again in a minute."
            : response.status === 400
              ? "Check the workload and email fields."
              : "Sharing is unavailable. Your calculator still works.",
        );
        return;
      }
      const result = await response.json();
      if (!/^\/report\/[a-f0-9-]{36}$/.test(result.path)) throw Error();
      link(new URL(result.path, window.location.origin).href);
      status(
        result.contactSaved
          ? result.delivery === "accepted"
            ? "Report saved. Your email was accepted for delivery. Check your inbox or copy the link below."
            : result.delivery === "unconfirmed"
              ? "Report saved. Check your inbox and spam folder. If the email hasn’t arrived, use the link below."
              : "Contact saved. No email was sent. Copy your link below."
          : "Report saved. Anyone with this link can view the snapshot.",
      );
      open(false);
    } catch {
      status("Could not confirm the save. Please check your connection.");
    } finally {
      busy(false);
    }
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      copy(true);
    } catch {
      status("Select and copy the report link below.");
    }
  }
  return (
    <div className={"shareBox " + (intent === "call" ? "priority" : "")}>
      <h3>{url ? "Your shareable report" : "Save or share this estimate"}</h3>
      <p>
        Anyone with the link can see your models, tasks, monthly request counts
        and savings. Contact details and your original description stay off the
        report.
      </p>
      {!url && (
        <div className="shareActions">
          <button
            className="makeLink"
            disabled={pending}
            onClick={() => create()}
          >
            <Link2 />
            Create public link
          </button>
          <button
            disabled={pending}
            aria-expanded={form}
            onClick={() => {
              if (!form) void checkDelivery();
              open(!form);
              status("");
            }}
          >
            <Mail />
            {form ? "Close form" : action}
          </button>
        </div>
      )}
      {form && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void create(new FormData(e.currentTarget));
          }}
        >
          <p>
            {intent === "call"
              ? "Meterline is a fictional company. This demo records interest only and does not book a call."
              : intent === "alert"
                ? "This records your interest in future price alerts. Alerts are not active yet."
                : "You can save your contact details with this report."}
          </p>
          <p role="status">
            {emailStatus === "on"
              ? "We’ll request one email with your public report link."
              : emailStatus === "off"
                ? "Email delivery is off. You can create a link without providing contact details."
                : emailStatus === "checking"
                  ? "Checking email availability…"
                  : "Email availability is unknown. Copy your link after saving."}
          </p>
          <div className="fields">
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </label>
            <label>
              Company (optional)
              <input
                name="company"
                maxLength={100}
                autoComplete="organization"
              />
            </label>
            <label>
              Role (optional)
              <input
                name="role"
                maxLength={80}
                autoComplete="organization-title"
              />
            </label>
            <label>
              Monthly API spend (optional)
              <select name="spend">
                <option value="">Prefer not to say</option>
                {bands.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="consent">
            <input required type="checkbox" name="consent" />I agree to store
            these contact details privately for this request and create a public
            report link.{" "}
            {emailStatus !== "off" && "Send me a copy by email if available."}
          </label>
          <button className="makeLink" disabled={pending}>
            Save details and create link
          </button>
        </form>
      )}
      <div role="status">{pending ? "Saving report…" : message}</div>
      {url && (
        <div className="linkResult">
          <input
            aria-label="Public report link"
            readOnly
            value={url}
            onFocus={(e) => e.target.select()}
          />
          <button onClick={copyLink}>
            {copied ? <Check /> : <Copy />}
            {copied ? "Copied" : "Copy link"}
          </button>
          <a href={url} target="_blank" rel="noreferrer">
            Open report ↗
          </a>
          <a href={reportEmailDraft(url)}>
            <Mail /> Open email draft
          </a>
        </div>
      )}
    </div>
  );
}
