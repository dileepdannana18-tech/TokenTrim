import { cloud, handle, type Database, type AI } from "./intake.ts";
type Bindings = {
  DB?: Database;
  AI?: AI;
  ASSETS?: { fetch: (request: Request) => Promise<Response> };
};
const worker = {
  async fetch(request: Request, env: Bindings) {
    const path = new URL(request.url).pathname;
    if (path === "/api/intake") {
      return handle(request, {
        db: env.DB,
        ip: request.headers.get("CF-Connecting-IP") ?? undefined,
        infer: env.AI ? cloud(env.AI) : undefined,
      });
    }
    if (path === "/api/status")
      return Response.json(
        { mode: env.AI && env.DB ? "cloud" : "manual" },
        { headers: { "Cache-Control": "no-store" } },
      );
    return (
      env.ASSETS?.fetch(request) ?? new Response("Not found", { status: 404 })
    );
  },
};
export default worker;
