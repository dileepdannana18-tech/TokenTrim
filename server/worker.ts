import { mailConfigured, type MailSettings } from "./mail.ts";
import { reports, type ReportDB } from "./reports.ts";
import { cloud, handle, type AI } from "./intake.ts";
type Bindings = MailSettings & {
  DB?: ReportDB;
  AI?: AI;
  ASSETS?: { fetch: (request: Request) => Promise<Response> };
};
const worker = {
  async fetch(request: Request, env: Bindings) {
    const path = new URL(request.url).pathname;
    if (path === "/api/reports" || path.startsWith("/report/"))
      return reports(
        request,
        env.DB,
        request.headers.get("CF-Connecting-IP") ?? undefined,
        env,
      );
    if (path === "/api/intake") {
      return handle(request, {
        db: env.DB,
        ip: request.headers.get("CF-Connecting-IP") ?? undefined,
        infer: env.AI ? cloud(env.AI) : undefined,
      });
    }
    if (path === "/api/status")
      return Response.json(
        {
          mode: env.AI && env.DB ? "cloud" : "manual",
          emailConfigured: !!env.DB && mailConfigured(env),
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    return (
      env.ASSETS?.fetch(request) ?? new Response("Not found", { status: 404 })
    );
  },
};
export default worker;
