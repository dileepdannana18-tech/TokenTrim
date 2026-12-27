import { sendReport } from "../server/mail.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "../server/worker.ts";
import { example } from "../lib/workload.ts";
const contact = {
  email: "private@example.org",
  company: "SecretInc",
  role: "Founder",
  intent: "save",
  consent: true,
};
const rows = [{ ...example, extra: "SecretInc" }];
function setup() {
  const sql = new DatabaseSync(":memory:");
  for (const name of ["0000_intake", "0001_reports"])
    sql.exec(readFileSync("drizzle/" + name + ".sql", "utf8"));
  const DB = {
    prepare(q) {
      const stmt = sql.prepare(q);
      return {
        bind: (...v) => ({
          first: () => stmt.get(...v),
          run: () => stmt.run(...v),
        }),
      };
    },
    batch(stmts) {
      sql.exec("BEGIN");
      try {
        stmts.forEach((s) => s.run());
        sql.exec("COMMIT");
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    },
  };
  const get = (path, options = {}) =>
    worker.fetch(new Request("https://example.org" + path, options), { DB });
  const save = (data = { rows }, headers = {}) =>
    get("/api/reports", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "cf-connecting-ip": "192.0.2.1",
        ...headers,
      },
      body: JSON.stringify(data),
    });
  return { sql, get, save, DB };
}
test("consent stores contacts separately and public responses omit private data", async () => {
  const { sql, get, save } = setup();
  const res = await save({ rows, contact });
  assert.equal(res.status, 201);
  const reply = await res.json();
  assert.equal(reply.contactSaved, true);
  assert.equal(
    sql.prepare("select email from leads").get().email,
    contact.email,
  );
  const html = await (await get(reply.path + "?company=SecretInc")).text();
  assert.doesNotMatch(
    JSON.stringify(reply) +
      html +
      sql.prepare("select snapshot from reports").get().snapshot,
    /SecretInc|private@|Founder/,
  );
  for (const value of [
    "$260.00",
    "GPT-6.2 Sol",
    "og:image",
    "twitter:card",
    reply.path + "/card.png",
  ])
    assert.ok(html.includes(value), value);
});
test("anonymous links remain independent after changes to volume", async () => {
  const { get, save, sql } = setup();
  const a = await (await save()).json();
  const b = await (
    await save({ rows: [{ ...example, requests: 80000 }] })
  ).json();
  assert.notEqual(a.path, b.path);
  assert.match(await (await get(a.path)).text(), /260\.00/);
  assert.match(await (await get(b.path)).text(), /520\.00/);
  assert.equal(sql.prepare("select count(*) n from leads").get().n, 0);
});
test("invalid consent, email, length, provider and forged totals fail validation", async () => {
  const { save } = setup();
  for (const data of [
    { rows, saved: 5 },
    { rows: [{ ...example, provider: "Fake" }] },
    ...[{ consent: false }, { email: "invalid" }, { role: "a".repeat(81) }].map(
      (x) => ({ rows, contact: { ...contact, ...x } }),
    ),
    { rows: [{ ...example, extra: "a".repeat(24000) }] },
  ])
    assert.equal((await save(data)).status, 400);
});
test("origin, content type, method and unknown link checks", async () => {
  const { get, save } = setup();
  assert.equal(
    (await save({ rows }, { origin: "https://other.example" })).status,
    403,
  );
  assert.equal(
    (await save({ rows }, { "content-type": "text/plain" })).status,
    415,
  );
  assert.equal((await get("/api/reports")).status, 405);
  assert.equal((await get("/report/" + crypto.randomUUID())).status, 404);
});
test("contact failure rolls back the public snapshot", async () => {
  const { sql, save } = setup();
  sql.exec(
    "CREATE TRIGGER fail BEFORE INSERT ON leads BEGIN SELECT RAISE(ABORT,'test'); END;",
  );
  assert.equal((await save({ rows, contact })).status, 503);
  assert.equal(sql.prepare("select count(*) n from reports").get().n, 0);
});
test("per IP limits separate contact and report requests", async (t) => {
  t.mock.method(Date, "now", () => 180000);
  const { save } = setup();
  for (let i = 0; i < 3; i++)
    assert.equal((await save({ rows, contact })).status, 201);
  assert.equal((await save({ rows, contact })).status, 429);
  for (let i = 0; i < 6; i++) assert.equal((await save()).status, 201);
  assert.equal((await save()).status, 429);
  assert.equal(
    (await save({ rows }, { "cf-connecting-ip": "192.0.2.2" })).status,
    201,
  );
});
test("PNG cards vary by savings and support HEAD", async () => {
  const { get, save } = setup();
  async function png(requests) {
    const { path } = await (
      await save({ rows: [{ ...example, requests }] })
    ).json();
    const url = path + "/card.png";
    const head = await get(url, { method: "HEAD" });
    assert.equal(head.headers.get("content-type"), "image/png");
    assert.equal(head.body, null);
    const b = Buffer.from(await (await get(url)).arrayBuffer());
    assert.equal(b.toString("ascii", 1, 4), "PNG");
    assert.equal(b.readUInt32BE(16), 1200);
    assert.equal(b.readUInt32BE(20), 630);
    return b;
  }
  assert.notDeepEqual(await png(40000), await png(80000));
});
const settings = {
  RESEND_API_KEY: "stub",
  REPORT_FROM: "team@example.org",
  REPORT_ORIGIN: "https://example.org",
};
test("email uses the configured origin and limits each recipient across case variants", async () => {
  const { DB } = setup();
  let calls = 0;
  const id = crypto.randomUUID();
  const send = async (url, init) => {
    calls++;
    assert.equal(url, "https://api.resend.com/emails");
    assert.equal(init.headers["Idempotency-Key"], "report/" + id);
    assert.ok(
      JSON.parse(init.body).text.includes("https://example.org/report/" + id),
    );
    return Response.json({ id: "accepted" });
  };
  for (const address of ["a@example.org", "A@example.org"])
    assert.equal(await sendReport(DB, settings, address, id, send), "accepted");
  assert.equal(
    await sendReport(DB, settings, "a@example.org", id, send),
    "limited",
  );
  assert.equal(calls, 2);
});
test("missing configuration skips delivery and provider errors leave a usable report", async () => {
  const { DB, save, get } = setup();
  const reply = await (await save({ rows, contact })).json();
  assert.equal(reply.delivery, "disabled");
  assert.equal(
    await sendReport(
      DB,
      settings,
      contact.email,
      reply.path.split("/").pop(),
      async () => {
        throw Error();
      },
    ),
    "unconfirmed",
  );
  assert.equal((await get(reply.path)).status, 200);
});
test("global email budget includes failed provider attempts", async () => {
  const { DB } = setup();
  let calls = 0;
  for (let i = 0; i < 26; i++) {
    const state = await sendReport(
      DB,
      settings,
      i + "@example.org",
      crypto.randomUUID(),
      async () => {
        calls++;
        return new Response(null, { status: 500 });
      },
    );
    assert.equal(state, i === 25 ? "limited" : "unconfirmed");
  }
  assert.equal(calls, 25);
});

test("public status exposes only configuration flags, never mail credentials", async () => {
  const { DB } = setup();
  for (const [env, expected] of [
    [{ DB }, false],
    [settings, false],
    [{ DB, ...settings }, true],
    [{ DB, ...settings, REPORT_FROM: " " }, false],
  ]) {
    const res = await worker.fetch(
      new Request("https://example.org/api/status"),
      env,
    );
    assert.equal(res.headers.get("cache-control"), "no-store");
    assert.deepEqual(await res.json(), {
      mode: "manual",
      emailConfigured: expected,
    });
  }
});

test("unusable email origins never trigger a provider request", async () => {
  const { DB } = setup();
  let attempts = 0;
  for (const origin of [
    "https://example.org/path",
    "http://example.org",
    "bad URL",
    "https://example.org?x=1",
  ]) {
    assert.equal(
      await sendReport(
        DB,
        { ...settings, REPORT_ORIGIN: origin },
        contact.email,
        crypto.randomUUID(),
        async () => {
          attempts++;
        },
      ),
      "disabled",
    );
  }
  assert.equal(attempts, 0);
});

test("shared reports flag unmet quality targets above the totals only when applicable", async () => {
  const { save, get } = setup();
  for (const strict of [false, true]) {
    const { path } = await (
      await save({
        rows: [
          strict
            ? {
                ...example,
                quality: "Must stay frontier",
                task: "Classification / extraction",
              }
            : example,
        ],
      })
    ).json();
    const html = await (await get(path)).text();
    assert.equal(
      html.split("<hr>")[0].includes("Quality check required"),
      strict,
    );
  }
});

test("manual email draft has no recipient and includes only the report URL and a visibility warning", async () => {
  const { reportEmailDraft } = await import("../lib/share.ts");
  const { save } = setup();
  const { path, delivery } = await (await save({ rows, contact })).json();
  assert.equal(delivery, "disabled");
  const url = "https://example.org" + path;
  const draft = new URL(reportEmailDraft(url));
  assert.equal(draft.protocol, "mailto:");
  assert.equal(draft.pathname, "");
  assert.deepEqual([...draft.searchParams.keys()], ["subject", "body"]);
  const body = draft.searchParams.get("body");
  assert.ok(body.includes(url));
  assert.match(body, /Anyone with this link/);
  assert.doesNotMatch(body, /private@|SecretInc|Founder/);
});

const brevo = {
  REPORT_ORIGIN: settings.REPORT_ORIGIN,
  REPORT_FROM: settings.REPORT_FROM,
  BREVO_API_KEY: "fake-test-key",
};
test("Brevo sends only the selected report link and returns the provider receipt", async () => {
  const { DB } = setup();
  const id = crypto.randomUUID();
  let sent;
  const status = await sendReport(
    DB,
    brevo,
    contact.email,
    id,
    async (url, init) => {
      sent = { url, init };
      return Response.json(
        { messageId: "<test@example.org>" },
        { status: 201 },
      );
    },
  );
  assert.equal(status, "accepted");
  assert.equal(sent.url, "https://api.brevo.com/v3/smtp/email");
  assert.equal(sent.init.headers["api-key"], brevo.BREVO_API_KEY);
  assert.equal(sent.init.headers.Authorization, undefined);
  assert.equal(sent.init.redirect, "error");
  const data = JSON.parse(sent.init.body);
  assert.deepEqual(data.to, [{ email: contact.email }]);
  assert.equal(data.sender.email, settings.REPORT_FROM);
  assert.ok(
    data.textContent.includes(settings.REPORT_ORIGIN + "/report/" + id),
  );
  assert.doesNotMatch(data.textContent, /SecretInc|Founder|private@/);
});
test("ambiguous credentials disable delivery and failed Brevo requests do not retry", async () => {
  const { DB } = setup();
  let count = 0;
  const run = (config) =>
    sendReport(DB, config, contact.email, crypto.randomUUID(), async () => {
      count++;
      return Response.json({ id: "wrong-provider" });
    });
  assert.equal(await run({ ...settings, ...brevo }), "disabled");
  assert.equal(await run({ ...brevo, REPORT_FROM: "bad" }), "disabled");
  assert.equal(count, 0);
  assert.equal(await run(brevo), "unconfirmed");
  assert.equal(count, 1);
});

test("Google relay sends only the requested report and never forwards the secret", async () => {
  const relay = { GOOGLE_REPORT_RELAY: "x".repeat(50) + ":" + "a".repeat(64) };
  const id = crypto.randomUUID();
  const email = "recipient@example.org";
  const run = (config, send, address = email) =>
    sendReport(setup().DB, config, address, id, send);
  const calls = [];
  const response = await run(relay, async (url, init) => {
    calls.push({url, init});
    return calls.length === 1
      ? Response.redirect("https://script.googleusercontent.com/macros/echo?test",302)
      : Response.json({ok:true});
  });
  assert.equal(response, "accepted");
  assert.deepEqual(JSON.parse(calls[0].init.body), {token:"a".repeat(64),email,id});
  assert.equal(calls[0].init.redirect, "manual");
  assert.equal(calls[1].init.method, "GET");
  assert.equal(calls[1].init.body, undefined);
  assert.equal(calls[1].init.headers, undefined);
  assert.equal(await run({...settings,...relay}), "disabled");
  assert.equal(await run({GOOGLE_REPORT_RELAY:"bad"}), "disabled");
  let count = 0;
  const bad = async () => {count++;return Response.redirect("https://example.org/macros/echo",302)};
  assert.equal(await run(relay,bad), "unconfirmed");
  assert.equal(await run(relay,bad,"one@example.org,two@example.org"), "unconfirmed");
  assert.equal(count,1);
});

test("direct relay receipts require explicit acceptance and never retry the send", async () => {
  const relay = { GOOGLE_REPORT_RELAY: "x".repeat(50) + ":" + "a".repeat(64) };
  for (const [reply, expected] of [
    [Response.json({ok:true}), "accepted"],
    [Response.json({ok:false}), "unconfirmed"],
    [Response.json({ok:"true"}), "unconfirmed"],
    [new Response("<html>Login</html>"), "unconfirmed"],
    [new Response(null, {status: 503}), "unconfirmed"],
    [Response.redirect("https://script.googleusercontent.com/other",302), "unconfirmed"],
    [Response.redirect("https://script.googleusercontent.com/macros/echo",307), "unconfirmed"],
  ]) {
    let calls = 0;
    assert.equal(await sendReport(setup().DB, relay, "r@example.org", crypto.randomUUID(),
      async () => { calls++; return reply; }), expected);
    assert.equal(calls, 1);
  }
});

test("relay receipt redirects are bounded and always use credential-free GETs", async () => {
  const relay = { GOOGLE_REPORT_RELAY: "x".repeat(50) + ":" + "a".repeat(64) };
  for (const stop of [2, 10]) {
    const requests = [];
    const result = await sendReport(setup().DB, relay, "r@example.org", crypto.randomUUID(),
      async (_, init) => {
        requests.push(init);
        return requests.length > stop ? Response.json({ok:true})
          : Response.redirect("https://script.googleusercontent.com/macros/echo?test",303);
      });
    assert.equal(result, stop === 2 ? "accepted" : "unconfirmed");
    assert.equal(requests.length, Math.min(stop+1,4));
    for (const request of requests.slice(1)) {
      assert.equal(request.method, "GET");
      assert.equal(request.body, undefined);
      assert.equal(request.headers, undefined);
    }
  }
});
