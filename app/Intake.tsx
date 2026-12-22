import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  keys,
  maxLength,
  normalize,
  resultSchema,
  type Review,
  type Field,
} from "../lib/intake";
import {
  draft,
  providers,
  rates,
  tasks,
  quality,
  type Provider,
  type Workload,
} from "../lib/workload";
const labels: Record<Field, string> = {
  provider: "Provider",
  model: "Model",
  requests: "Requests / month",
  input: "Input tokens / request",
  output: "Output tokens / request",
  prefix: "Repeated input %",
  batch: "Can wait 24 hours %",
  task: "Task",
  quality: "Quality",
};
const errors: Record<string, string> = {
  rate: "Too many attempts. Try again in a minute.",
  budget: "Today’s AI allowance is used up. It resets at midnight UTC.",
  timeout: "AI took too long to respond.",
  input: "Enter between 5 and 1,200 characters.",
  disabled: "AI is offline here.",
  invalid:
    "AI could not return a valid workload. Check the model name and request counts.",
};
const sample =
  "We use GPT-6.2 Sol for 40k support chats a month, plus 200k ticket classifications a month.";
const fixture = () =>
  normalize({
    lines: [
      {
        provider: "OpenAI",
        model: "GPT-6.2 Sol",
        requests: 40000,
        task: "Chat",
      },
      { requests: 200000, task: "Classification / extraction" },
    ],
  }).lines;
type Mode = "manual" | "local" | "cloud";
export default function Intake({
  ready,
  reviewing,
  onReview,
  apply,
}: {
  ready: boolean;
  reviewing: boolean;
  onReview: (b: boolean) => void;
  apply: (rows: Workload[]) => void;
}) {
  const [mode, setMode] = useState<Mode>("manual");
  const [description, describe] = useState("");
  const [items, setItems] = useState<Review>([]);
  const [error, warn] = useState("");
  const [busy, setBusy] = useState(false);
  const [demo, isDemo] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/status", { signal: controller.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data.mode === "cloud" || data.mode === "local") setMode(data.mode);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  function begin(lines: Review, sampleMode = false) {
    setItems(lines);
    isDemo(sampleMode);
    warn("");
    onReview(true);
  }
  async function extract() {
    warn("");
    setBusy(true);
    const signal = AbortSignal.timeout(mode === "local" ? 40000 : 16000);
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        signal,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const json = await response.json();
      if (!response.ok) {
        warn(errors[json.error] ?? "AI is temporarily unavailable.");
        return;
      }
      begin(resultSchema.parse(json).lines);
    } catch {
      warn(
        signal.aborted
          ? errors.timeout
          : "AI is unavailable or returned invalid data.",
      );
    } finally {
      setBusy(false);
    }
  }
  function change(i: number, k: Field, value: string) {
    setItems(
      items.map((item, j) => {
        if (i !== j) return item;
        const workload = { ...item.workload };
        const inferred = item.inferred.filter((f) => f !== k);
        if (k === "provider") {
          workload.provider = value as Provider;
          workload.model = Object.keys(rates[workload.provider])[0];
          if (!inferred.includes("model")) inferred.push("model");
        } else
          Object.assign(workload, {
            [k]:
              typeof workload[k] === "number"
                ? value === ""
                  ? NaN
                  : Number(value)
                : value,
          });
        return { workload, inferred };
      }),
    );
  }
  const checked = draft.safeParse(items.map((x) => x.workload));
  return (
    <section className="intake">
      <h2>
        <Sparkles size={20} />{" "}
        {reviewing ? "Review your workloads" : "Describe your workload"}
      </h2>
      {reviewing ? (
        <>
          <p>
            {demo ? "Example only. " : ""}Check each line. Fields marked
            “Estimated” use defaults. Confirming replaces the current workloads.
          </p>
          <blockquote>{demo ? sample : description}</blockquote>
          {items.map(({ workload: w, inferred }, i) => (
            <fieldset key={i} className="review">
              <legend>Workload {i + 1}</legend>
              {keys.map((k) => {
                const choices =
                  k === "provider"
                    ? providers
                    : k === "model"
                      ? Object.keys(rates[w.provider])
                      : k === "task"
                        ? tasks
                        : k === "quality"
                          ? quality
                          : null;
                const limit =
                  k === "requests"
                    ? 1e9
                    : k === "prefix" || k === "batch"
                      ? 100
                      : 100000;
                const min = k === "requests" || k === "input" ? 1 : 0;
                const bad =
                  !choices &&
                  (!Number.isInteger(w[k]) ||
                    Number(w[k]) < min ||
                    Number(w[k]) > limit);
                return (
                  <label key={k}>
                    {labels[k]} {inferred.includes(k) && <span>Estimated</span>}
                    {choices ? (
                      <select
                        value={w[k]}
                        onChange={(e) => change(i, k, e.target.value)}
                      >
                        {choices.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="number"
                        min={min}
                        max={limit}
                        aria-invalid={bad}
                        value={isNaN(Number(w[k])) ? "" : w[k]}
                        onChange={(e) => change(i, k, e.target.value)}
                      />
                    )}
                    {bad && (
                      <small>
                        Whole number from {min} to {limit}
                      </small>
                    )}
                  </label>
                );
              })}
            </fieldset>
          ))}
          <div className="intakeActions">
            <button
              className="primary"
              disabled={!checked.success}
              onClick={() => {
                if (checked.success) {
                  apply(checked.data);
                  onReview(false);
                  setItems([]);
                  describe("");
                }
              }}
            >
              Confirm and calculate
            </button>
            <button
              onClick={() => {
                onReview(false);
                setItems([]);
              }}
            >
              Cancel and return to manual entry
            </button>
          </div>
        </>
      ) : (
        <>
          {mode !== "manual" ? (
            <>
              <p>
                {mode === "cloud"
                  ? "Cloudflare Workers AI will process this description."
                  : "Your local Ollama model will process this description."}{" "}
                Leave out secrets and personal data.
              </p>
              <textarea
                aria-label="Workload description"
                maxLength={maxLength}
                disabled={busy}
                placeholder={sample}
                value={description}
                onChange={(e) => describe(e.target.value)}
              />
              <div className="intakeActions">
                <button
                  disabled={!ready || busy || description.trim().length < 5}
                  className="primary"
                  onClick={extract}
                >
                  {busy ? "Reading usage…" : "Extract workloads"}
                </button>
                <button disabled={busy} onClick={() => describe(sample)}>
                  Fill example
                </button>
                <span>
                  {description.length} / {maxLength}
                </span>
              </div>
            </>
          ) : (
            <div className="intakeActions">
              <p>
                AI is offline here. Use the manual form below or preview the
                review step.
              </p>
              <button disabled={!ready} onClick={() => begin(fixture(), true)}>
                Review an example →
              </button>
            </div>
          )}
          {error && (
            <p role="alert">
              {error} Use the manual form below. Your previous inputs are
              unchanged.
            </p>
          )}
        </>
      )}
    </section>
  );
}
