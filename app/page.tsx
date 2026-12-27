"use client";
import Intake from "./Intake";
import Savings from "./Savings";
import { useState, useEffect, useRef } from "react";
import {
  Plus,
  Trash2,
  Copy,
  Check,
  ArrowUpRight,
  RotateCcw,
  Layers,
  BookOpen,
  ChevronRight,
} from "lucide-react";
import {
  cost,
  draft,
  example,
  providers,
  quality,
  rates,
  sources,
  tasks,
  type Workload,
  type Provider,
} from "../lib/workload";

const money = (n: number) =>
  n > 0 && n < 0.01
    ? "< $0.01"
    : n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const key = "tokentrim:v1";
function Stack() {
  return (
    <svg className="stack" viewBox="0 0 180 170" aria-hidden="true">
      {["#9674db", "#bea4ff", "#ff864d"].map((c, i) => (
        <g
          key={c}
          transform={"translate(0 " + (72 - i * 30) + ")"}
          stroke="#24193d"
          strokeWidth="2"
        >
          <path
            fill={c}
            d="M14 42v15q0 5 7 8l61 28q8 4 16 0l61-28q7-3 7-8V42Z"
          />
          <path fill="#24193d" opacity=".22" d="M90 80v15l74-34V44Z" />
          <path
            fill={c}
            d="M21 34 82 6q8-4 16 0l61 28q14 7 0 14L98 76q-8 4-16 0L21 48q-14-7 0-14Z"
          />
        </g>
      ))}
      <path
        d="m56 53 36-16 12 6-36 16zm20 10 36-16 12 6-36 16z"
        fill="#261a3d"
      />
    </svg>
  );
}
export default function Home() {
  const [rows, setRows] = useState<Workload[]>([example]);
  const [reviewing, setReviewing] = useState(false);
  const [active, select] = useState(0);
  const [status, save] = useState("Example workload");
  const [ready, setReady] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          setRows(draft.parse(JSON.parse(raw)));
          save("Restored from this browser");
        }
      } catch {
        save("Draft unavailable • showing example");
      }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  function update(next: Workload[], index = active) {
    setRows(next);
    select(index);
    if (!draft.safeParse(next).success) {
      save("Check highlighted fields • edits unsaved");
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(next));
      save("Saved in this browser");
    } catch {
      save("Browser storage unavailable");
    }
  }
  const w = rows[active];
  function edit(p: Partial<Workload>) {
    update(rows.map((r, i) => (i === active ? { ...r, ...p } : r)));
  }
  function add(copy: boolean) {
    update(
      [
        ...rows,
        copy
          ? { ...w }
          : {
              ...example,
              requests: 1000,
              input: 500,
              output: 100,
              prefix: 0,
              batch: 0,
            },
      ],
      rows.length,
    );
  }
  const valid = draft.safeParse(rows).success;
  const amounts = reviewing || !valid ? [] : rows.map(cost);
  const sum = amounts.reduce((s, a) => s + a.total, 0);
  const input = amounts.reduce((s, a) => s + a.input, 0);
  const [ip, op] = rates[w.provider][w.model];
  function number(k: "requests" | "input" | "output", label: string) {
    const max = k === "requests" ? 1e9 : 100000,
      min = k === "output" ? 0 : 1;
    const bad = !Number.isInteger(w[k]) || w[k] < min || w[k] > max;
    return (
      <label>
        {label}
        <input
          required
          type="number"
          min={min}
          max={max}
          value={Number.isNaN(w[k]) ? "" : w[k]}
          aria-invalid={bad}
          onChange={(e) => edit({ [k]: e.target.valueAsNumber })}
        />
        {bad && (
          <small>
            Enter a whole number from {min} to {max.toLocaleString("en-US")}.
          </small>
        )}
      </label>
    );
  }
  return (
    <>
      <header>
        <nav>
          <strong>
            <span className="logo">
              <Layers size={23} />
            </span>
            TokenTrim
          </strong>
          <button onClick={() => dialog.current?.showModal()}>
            <BookOpen size={17} /> Pricing guide
          </button>
        </nav>
      </header>
      <main id="usage">
        <div className="intro">
          <span className="eyebrow">LLM COST CALCULATOR</span>
          <h1>
            What does your AI <em>cost?</em>
          </h1>
          <p>Enter your monthly usage to see where every dollar goes.</p>
        </div>
        <Intake
          ready={ready}
          reviewing={reviewing}
          onReview={setReviewing}
          apply={(lines) => update(lines, 0)}
        />
        {!reviewing && (
          <>
            <div className="grid">
              <section>
                <div className="bar">
                  <h2>Workloads</h2>
                  <button
                    disabled={!ready || rows.length >= 50}
                    onClick={() => add(false)}
                  >
                    <Plus /> Add workload
                  </button>
                </div>
                <div className="tabs">
                  {rows.map((r, i) => (
                    <button
                      key={i}
                      aria-pressed={active === i}
                      onClick={() => select(i)}
                    >
                      {String(i + 1).padStart(2, "0")} · {r.task}
                      {!draft.safeParse([r]).success ? " ⚠" : ""}
                    </button>
                  ))}
                </div>
                <fieldset disabled={!ready}>
                  <div className="fields">
                    <label>
                      Provider
                      <select
                        value={w.provider}
                        onChange={(e) => {
                          const provider = e.target.value as Provider;
                          edit({
                            provider,
                            model: Object.keys(rates[provider])[0],
                          });
                        }}
                      >
                        {providers.map((p) => (
                          <option key={p}>{p}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Model
                      <select
                        value={w.model}
                        onChange={(e) => edit({ model: e.target.value })}
                      >
                        {Object.keys(rates[w.provider]).map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="fields three">
                    {number("requests", "Requests / month")}
                    {number("input", "Input tokens / request")}
                    {number("output", "Output tokens / request")}
                  </div>
                  <div className="fields">
                    {(["task", "quality"] as const).map((k) => (
                      <label key={k}>
                        {k === "task" ? "Task type" : "Quality requirement"}
                        <select
                          value={w[k]}
                          onChange={(e) => edit({ [k]: e.target.value })}
                        >
                          {(k === "task" ? tasks : quality).map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                  <div className="fields">
                    {(["prefix", "batch"] as const).map((k) => (
                      <label key={k}>
                        {k === "prefix"
                          ? "Repeated input prefix"
                          : "Can wait 24 hours"}
                        <b>{w[k]}%</b>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={w[k]}
                          onChange={(e) => edit({ [k]: +e.target.value })}
                        />
                      </label>
                    ))}
                  </div>
                  <div className="actions">
                    <button
                      disabled={rows.length >= 50}
                      onClick={() => add(true)}
                    >
                      <Copy />
                      Duplicate
                    </button>
                    <button
                      disabled={rows.length === 1}
                      onClick={() =>
                        update(
                          rows.filter((_, i) => i !== active),
                          Math.max(0, active - 1),
                        )
                      }
                    >
                      <Trash2 />
                      Remove
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("Replace all workloads with the example?"))
                          update([example], 0);
                      }}
                    >
                      <RotateCcw />
                      Reset
                    </button>
                  </div>
                </fieldset>
              </section>
              <aside>
                <article>
                  <Stack />
                  <div className="eyebrow">MONTHLY ESTIMATE</div>
                  <div className="price" aria-live="polite">
                    {valid ? money(sum) : "—"}
                  </div>
                  <div>
                    {valid
                      ? money(sum * 12) + " / year"
                      : "Check workload values"}
                  </div>
                  <div className="meter">
                    <div
                      style={{
                        width: (valid && sum ? (100 * input) / sum : 0) + "%",
                      }}
                    />
                  </div>
                  {["Input tokens", "Output tokens"].map((s, i) => (
                    <div className="row" key={s}>
                      <span>
                        <i />
                        {s}
                      </span>
                      {valid ? money(i ? sum - input : input) : "—"}
                    </div>
                  ))}
                  <hr />
                  {rows.map((r, i) => (
                    <button className="row" key={i} onClick={() => select(i)}>
                      <span>
                        {i + 1}. {r.model}
                      </span>
                      {valid ? money(amounts[i].total) : "—"}
                      <ChevronRight />
                    </button>
                  ))}
                </article>
                <div className="note">
                  {valid && (
                    <a className="jump" href="#savings">
                      View savings ↓
                    </a>
                  )}
                  <h3>About this estimate</h3>
                  <p>
                    Standard text rates in USD before discounts. Repeated input
                    and batch eligibility affect your savings below.
                  </p>
                  <a
                    href={sources[w.provider]}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {w.provider} pricing <ArrowUpRight />
                  </a>
                  <p>
                    ${ip} input · ${op} output per 1M tokens
                  </p>
                  {rows.some((r) => r.provider === "DeepSeek") && (
                    <p>DeepSeek uses peak rates.</p>
                  )}
                  {rows.some((r) => r.model === "Gemini 3.8 Flash") && (
                    <p>
                      Flash rates apply through 31 December 2026. Annual totals
                      assume unchanged prices.
                    </p>
                  )}
                </div>
              </aside>
            </div>
            {valid && <Savings rows={rows} />}
            <footer role="status">
              <Check />
              {status}
            </footer>
          </>
        )}
      </main>
      <dialog ref={dialog}>
        <div className="bar">
          <h2>Pricing guide</h2>
          <button onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <p>
          Multiply monthly requests by average tokens per request, then apply
          the input and output rates separately per million tokens. Include
          billed reasoning tokens in output.
        </p>
        <p>
          Standard text only, up to 100,000 input tokens per request. Excludes
          tools, storage, taxes and free allowances. DeepSeek uses peak prices.
          This estimates spend and does not check model context limits.
        </p>
        <p>
          Standard text rates checked 27 December 2026. Annual figures use 12
          identical months.
        </p>
        {providers.map((p) => (
          <a key={p} href={sources[p]} target="_blank" rel="noreferrer">
            {p}
            <ArrowUpRight />
          </a>
        ))}
      </dialog>
    </>
  );
}
