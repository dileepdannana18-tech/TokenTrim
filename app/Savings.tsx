import Invoice from "./Invoice";
import Share from "./Share";
import { levers, report } from "../lib/engine";
import { catalog, tierNames } from "../lib/catalog";
import { priceScenarios, sources, type Workload } from "../lib/workload";
const usd = (n: number) =>
  n > 0 && n < 0.01
    ? "< $0.01"
    : n.toLocaleString("en-US", { style: "currency", currency: "USD" });
export default function Savings({ rows }: { rows: Workload[] }) {
  const r = report(rows);
  const scenarios = priceScenarios(rows);
  const needsReview = r.lines.some((line) => line.belowFloor);
  return (
    <section className="savings" id="savings">
      <div className="bar">
        <h2>Where you could save</h2>
        <a href="#usage">Edit usage ↑</a>
      </div>
      <div className="highlights">
        {[
          ["Current / month", r.current],
          ["Optimised / month", r.net],
          ["Monthly savings", r.saved],
          ["Annual savings", r.annual],
        ].map(([name, n]) => (
          <div key={name}>
            {name}
            <strong>{usd(Number(n))}</strong>
          </div>
        ))}
      </div>
      {needsReview && (
        <p className="flag">
          Quality check required. At least one workload remains below your
          requested tier. Review its alternatives before relying on these
          savings.
        </p>
      )}
      {r.saved < 50 && (
        <p className="flag">
          {r.saved === 0 && !needsReview
            ? "Your setup is already efficient at these rates."
            : "Potential savings are under $50 a month. Check whether a migration is worth your time."}
        </p>
      )}
      <div className="compare">
        <div>
          <span>Current spend</span>
          <strong>{usd(r.current)}</strong>
        </div>
        <div className="track">
          <div style={{ width: "100%" }} />
        </div>
        <div>
          <span>After changes</span>
          <strong>{usd(r.net)}</strong>
        </div>
        <div className="track optimised">
          <div
            style={{ width: (r.current ? (100 * r.net) / r.current : 0) + "%" }}
          />
        </div>
        <p>
          {(r.current ? (100 * r.saved) / r.current : 0).toFixed(1)}% lower
          estimated monthly spend across {rows.length} workload
          {rows.length === 1 ? "" : "s"}.
        </p>
      </div>
      {(scenarios.offPeak !== null || scenarios.afterPromotion !== null) && (
        <div className="flag">
          <h3>What could change your monthly bill?</h3>
          {scenarios.offPeak !== null && (
            <p>
              If all DeepSeek traffic ran off-peak, your total list cost would
              be <strong>{usd(scenarios.offPeak)} per month</strong>
            </p>
          )}
          {scenarios.afterPromotion !== null && (
            <p>
              With Gemini 3.8 Flash at its announced 1 January 2027 rates, your
              total list cost would be{" "}
              <strong>{usd(scenarios.afterPromotion)} per month</strong>
            </p>
          )}
          <p>
            Each comparison changes one rate assumption and keeps other
            workloads at current prices. These amounts are excluded from the
            savings above.
          </p>
        </div>
      )}
      <Invoice
        key={"invoice-" + JSON.stringify(rows)}
        current={r.current}
        net={r.net}
      />
      <Share key={JSON.stringify(rows)} rows={rows} saved={r.saved} />
      <div className="breakdown">
        <div>
          <h3>Monthly savings by change</h3>
          {levers.map((label, i) => (
            <div className="lever" key={label}>
              {label}
              <div>
                <div
                  style={{
                    width:
                      (r.saved ? (100 * r.contributions[i]) / r.saved : 0) +
                      "%",
                  }}
                />
              </div>
              <span>{usd(r.contributions[i])}</span>
            </div>
          ))}
        </div>
        <div className="offer">
          <h3>Optional Meterline commitment</h3>
          <p>
            {r.saved > 1000
              ? "Your estimate exceeds $1,000 in monthly savings. Discuss capacity needs with Meterline before committing. "
              : ""}
            An assumed 20% discount on the remaining bill would save another{" "}
            <b>{usd(r.extra)}</b> per month.
          </p>
          <p>
            With commitment <strong>{usd(r.afterCommitment)} / month</strong>
          </p>
        </div>
      </div>
      <h3>Workload comparison</h3>
      {r.lines.map((l, i) => {
        const w = rows[i],
          t = l.target,
          keep = w.model === t.model;
        return (
          <details key={i} open={i === 0}>
            <summary>
              {i + 1}. {w.task} · {w.model} →{" "}
              {l.routed
                ? "Route " + t.requests.toLocaleString("en-US") + " to "
                : keep
                  ? "Keep "
                  : ""}
              {t.model}{" "}
              <span>
                {usd(l.current.list)} → {usd(l.net)} / mo
              </span>
            </summary>
            <p>
              {l.belowFloor
                ? "Your current model falls below the requested quality tier. No qualifying switch lowers your estimate. The figures keep your existing model."
                : l.routed
                  ? "Only the assumed easy requests move to the basic model. Keep the rest on the current model."
                  : keep
                    ? "No qualifying change reduces the estimate further at an equal or lower list cost."
                    : "This is the lowest estimated qualifying option that also keeps list cost at or below current spend."}{" "}
              Monthly savings of <b>{usd(l.saved)}</b>.
            </p>
            <p>
              {w.quality} ·{" "}
              {l.parts
                .map(
                  (p) =>
                    p.model +
                    " (" +
                    p.delayed.toLocaleString("en-US") +
                    " batched)",
                )
                .join(" + ")}
            </p>
            {l.route && !l.routed && (
              <p>
                Routing alternative ·{" "}
                {l.route.easy.requests.toLocaleString("en-US")} easy requests to{" "}
                {l.route.easy.model}, rest unchanged for {usd(l.route.net)} /
                month including applicable discounts.
              </p>
            )}
            {l.parts.map((p) => (
              <p key={p.model} className="fine">
                {p.model} ·{" "}
                {p.batchAvailable
                  ? "Batch saving " + usd(p.batch)
                  : "No verified batch discount"}{" "}
                ·{" "}
                {!p.cacheAvailable
                  ? "Cache estimate unavailable"
                  : (w.input * w.prefix) / 100 < p.minimum
                    ? "Prefix below " + p.minimum + " tokens"
                    : "Cache saving " + usd(p.cache)}
              </p>
            ))}
            <div className="options">
              {l.options.map((o) => (
                <div key={o.model}>
                  <span>
                    {tierNames[o.tier]} · {o.provider}
                  </span>
                  <h4>{o.model}</h4>
                  <strong>{usd(o.net)} / mo</strong>
                  <p>{catalog[o.model].reason}</p>
                  <div className="links">
                    <a
                      href={catalog[o.model].source}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Evidence ↗
                    </a>
                    <a
                      href={sources[o.provider]}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Rates ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </details>
        );
      })}
      <details>
        <summary>What should I check before switching?</summary>
        <p>
          <strong>Compare quality.</strong> Run both models on the same examples,
          including rare errors. Decide which mistakes would rule out a switch
          before comparing costs.
        </p>
        <p>
          <strong>Plan for growth.</strong> For 20% more requests at the same
          mix, your current setup would cost about {usd(r.current * 1.2)} per
          month at the same rates. Edit usage if new customers use different
          models or longer prompts.
        </p>
        <p>
          <strong>Check deadlines.</strong> Separate live requests from documents
          that can wait. Try batching only the latter. Check repeated prefixes
          for caching and measure response times on live traffic.
        </p>
      </details>
      <details>
        <summary>How the estimate works</summary>
        <p>
          Compare keeping the model, switching all traffic, or routing up to 20%
          of requests judged easy. Routing assumes a reliable rule already
          exists. Frontier workloads never route down. Candidate prices include
          eligible batch and cache reductions.
        </p>
        <p>
          Batch gets half price on eligible requests at supported providers. On
          remaining traffic, assume groups of five identical prefixes with one
          cold request per group. Unverified discounts count as zero. The
          optional commitment is shown separately.
        </p>
        <p>
          Quality tiers are estimates based on model documentation and
          benchmarks. Test a sample before switching. Check context limits,
          access and billable reasoning tokens. DeepSeek uses peak rates. Gemini
          3.8 Flash pricing is promotional through December 2026. Annual savings
          assume constant rates and usage.
        </p>
      </details>
    </section>
  );
}
