import { sendReport, type MailSettings } from "./mail.ts";
import { z } from "zod";
import { draft, type Workload } from "../lib/workload.ts";
import { report, levers } from "../lib/engine.ts";
import { bands, intents } from "../lib/share.ts";
import { reserveSQL, type Database } from "./intake.ts";
import { card } from "./card.ts";

type Statement = ReturnType<ReturnType<Database["prepare"]>["bind"]>;
export type ReportDB = Database & {
  batch?: (statements: Statement[]) => Promise<unknown>;
};
const contact = z.strictObject({
  email: z.string().trim().max(254).email(),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(80).optional(),
  spend: z.enum(bands).optional(),
  intent: z.enum(intents),
  consent: z.literal(true),
});
const requestData = z.strictObject({
  rows: draft,
  contact: contact.optional(),
});
const money = (amount: number) =>
  amount.toLocaleString("en-US", { style: "currency", currency: "USD" });
const error = (status: number) =>
  Response.json(
    { error: status },
    { status, headers: { "Cache-Control": "no-store" } },
  );
const escape = (v: string) =>
  v
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function snapshot(rows: Workload[]) {
  const r = report(rows);
  return {
    current: r.current,
    net: r.net,
    saved: r.saved,
    annual: r.annual,
    contributions: r.contributions,
    lines: r.lines.map((l, i) => ({
      model: rows[i].model,
      provider: rows[i].provider,
      requests: rows[i].requests,
      task: rows[i].task,
      target: l.target.model,
      routed: l.routed?.easy.requests ?? 0,
      current: l.current.list,
      net: l.net,
      saved: l.saved,
      belowFloor: l.belowFloor,
    })),
  };
}
type Snapshot = ReturnType<typeof snapshot>;
async function readBody(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) throw Error();
  let size = 0,
    body = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 24000) {
      void reader.cancel();
      throw Error();
    }
    body += decoder.decode(value, { stream: true });
  }
  return requestData.parse(JSON.parse(body + decoder.decode()));
}
async function allow(db: Database, ip: string, lead: boolean) {
  const now = Math.floor(Date.now() / 1000),
    minute = Math.floor(now / 60);
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(minute + ":" + ip),
  );
  const tag = Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  await db
    .prepare("DELETE FROM intake_quota WHERE expires <= ?")
    .bind(now)
    .run();
  const reserve = (kind: string, max: number) =>
    db
      .prepare(reserveSQL)
      .bind(kind + ":" + tag, (minute + 1) * 60, max)
      .first();
  if (!(await reserve("report", 10))) return false;
  return !lead || Boolean(await reserve("lead", 3));
}
async function create(
  req: Request,
  db: ReportDB,
  ip: string,
  mail: MailSettings,
) {
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin) return error(403);
  if (
    req.headers.get("content-type")?.split(";")[0].trim() !== "application/json"
  )
    return error(415);
  let data;
  try {
    data = await readBody(req);
  } catch {
    return error(400);
  }
  const lead = data.contact;
  if (!(await allow(db, ip, !!lead))) return error(429);
  const id = crypto.randomUUID(),
    now = Date.now();
  const values = snapshot(data.rows);
  const insert = db
    .prepare("INSERT INTO reports (id,snapshot,created_at) VALUES (?,?,?)")
    .bind(id, JSON.stringify(values), now);
  if (lead) {
    if (!db.batch) return error(503);
    const details = db
      .prepare(
        "INSERT INTO leads (report_id,email,company,role,spend,intent,created_at) VALUES (?,?,?,?,?,?,?)",
      )
      .bind(
        id,
        lead.email,
        lead.company || null,
        lead.role || null,
        lead.spend || null,
        lead.intent,
        now,
      );
    await db.batch([insert, details]);
  } else await insert.run();
  return Response.json(
    {
      path: "/report/" + id,
      contactSaved: !!lead,
      delivery: lead ? await sendReport(db, mail, lead.email, id) : undefined,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } },
  );
}
function html(s: Snapshot, url: string, date: string) {
  const title = money(s.saved) + " estimated monthly savings | TokenTrim";
  const description =
    "Compare " +
    money(s.current) +
    " in monthly API costs with an estimated " +
    money(s.net) +
    " after optimisation.";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${title}</title><meta name="robots" content="noindex,nofollow"><meta name="description" content="${description}">
 <meta property="og:title" content="${title}"><meta property="og:type" content="website"><meta property="og:description" content="${description}"><meta property="og:url" content="${url}">
 <meta property="og:image" content="${url}/card.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${title}">
 <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${url}/card.png">
 <style>*{box-sizing:border-box}body{font:16px/1.5 Arial;color:#281d40;background:#f8f8f4;margin:0}main{width:min(94%,940px);margin:32px auto}header,section,article{padding:clamp(18px,4vw,36px);border-radius:22px;background:white;margin:16px 0}header{background:#281d40;color:white}h1{font-size:clamp(32px,6vw,66px);line-height:1.1;margin:24px 0 10px;letter-spacing:-.04em;overflow-wrap:anywhere}h2,h3,p{margin:8px 0}header b{color:#ff905e}a{color:#6034aa;font-weight:bold}nav,div{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between}strong{display:block;font-size:21px}article{padding:18px 0;border-top:1px solid #ddd;border-radius:0}small{color:#625b6a}span{flex:1 1 210px;min-width:0;overflow-wrap:anywhere}aside b{overflow-wrap:anywhere;text-align:right}header strong{font-variant-numeric:tabular-nums}hr{border:0;border-top:1px solid #655881;margin:24px 0}aside{display:flex;justify-content:space-between;gap:10px;margin:8px 0}footer{padding:14px 0}</style></head>
 <body><main><nav><strong>TokenTrim</strong><a href="/">Calculate your own costs →</a></nav>
 <header><b>SHARED REPORT · ${date}</b><h1>${money(s.saved)}</h1>Estimated monthly savings${s.lines.some((l) => l.belowFloor) ? "<p><b>Quality check required.</b> At least one workload remains below the requested tier. Review the workload details before relying on these savings.</p>" : ""}<hr><div>
 <span>Current / month<strong>${money(s.current)}</strong></span><span>Optimised / month<strong>${money(s.net)}</strong></span><span>Annual savings<strong>${money(s.annual)}</strong></span></div></header>
 <section><h2>Where the savings come from</h2>${levers.map((name, i) => `<aside>${name}<b>${money(s.contributions[i])}</b></aside>`).join("")}</section>
 <section><h2>Workloads</h2>${s.lines
   .map(
     (
       l,
     ) => `<article><small>${escape(l.provider)} · ${escape(l.task)} · ${l.requests.toLocaleString("en-US")} requests / month</small>
 <h3>${escape(l.model)} → ${l.routed ? "Route " + l.routed.toLocaleString("en-US") + " to " : l.model === l.target ? "Keep " : ""}${escape(l.target)}</h3>
 <p>${money(l.current)} → ${money(l.net)} per month · Save ${money(l.saved)}</p>${l.belowFloor ? "<p>Current model is below the requested tier. Check quality before relying on this estimate.</p>" : ""}</article>`,
   )
   .join("")}
 <small>USD estimates at the time of creation. Annual savings assume 12 identical months. Optional capacity discounts are excluded. Verify model quality and prices before switching.</small></section><footer>Anyone with this link can view this snapshot. <a href="/">Start a new comparison</a></footer></main></body></html>`;
}
export async function reports(
  req: Request,
  db?: ReportDB,
  ip?: string,
  mail: MailSettings = {},
) {
  if (!db) return error(503);
  const url = new URL(req.url);
  try {
    if (url.pathname === "/api/reports" && req.method !== "POST")
      return error(405);
    if (url.pathname === "/api/reports")
      return ip ? await create(req, db, ip, mail) : error(503);
    if (!["GET", "HEAD"].includes(req.method)) return error(405);
    const match = /^\/report\/([0-9a-f-]{36})(\/card\.png)?$/.exec(
      url.pathname,
    );
    if (!match || !z.uuid().safeParse(match[1]).success) return error(404);
    const row = (await db
      .prepare("SELECT snapshot, created_at FROM reports WHERE id=?")
      .bind(match[1])
      .first()) as { snapshot: string; created_at: number } | null;
    if (!row) return error(404);
    const s: Snapshot = JSON.parse(row.snapshot);
    const png = !!match[2];
    const output =
      req.method === "HEAD"
        ? null
        : png
          ? await card(s.saved, s.current)
          : html(
              s,
              escape(url.origin + "/report/" + match[1]),
              new Date(row.created_at).toISOString().slice(0, 10),
            );
    return new Response(output, {
      headers: {
        "Content-Type": png ? "image/png" : "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
      },
    });
  } catch {
    return error(503);
  }
}
