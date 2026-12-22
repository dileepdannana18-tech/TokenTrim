import { cost, rates, quality, line, type Workload } from "./workload.ts";
import { models, policy, tier, type Model } from "./catalog.ts";

export const levers = ["Model change", "Routing", "Batch", "Caching"] as const;
export const commitment = 0.2;
export const easyPercent = 20;
export const requiredTier = {
  "Must stay frontier": 3,
  "Good enough is fine": 2,
  "Cheapest that works": 1,
} satisfies Record<(typeof quality)[number], number>;

// Cache only interactive traffic. Budget one cold write per group of five requests.
export function quote(w: Workload, model: Model, requests = w.requests) {
  const target = {
    ...w,
    provider: model.provider,
    model: model.model,
    requests,
  };
  const list = cost(target).total;
  const rule = policy(model);
  const delayed = rule.batch ? Math.floor((requests * w.batch) / 100) : 0;
  const batch = list * (delayed / requests) * 0.5;
  const interactive = requests - delayed;
  const prefix = Math.floor((w.input * w.prefix) / 100);
  const writes = Math.ceil(interactive / 5);
  const hits = interactive - writes;
  const input = rates[model.provider][model.model][0];
  const saving =
    rule.read === null || prefix < rule.minimum
      ? 0
      : (prefix *
          (hits * (input - rule.read) -
            writes * (rule.writePremium ? 0.25 * input : 0))) /
        1e6;
  const cache = Math.max(0, saving);
  return {
    provider: model.provider,
    model: model.model,
    requests,
    list,
    batch,
    cache,
    net: list - batch - cache,
    tier: tier(model.model, w.task),
    delayed,
    minimum: rule.minimum,
    cacheAvailable: rule.read !== null,
    batchAvailable: rule.batch,
  };
}
export function optimise(input: Workload) {
  const w = line.parse(input);
  const current = quote(w, w);
  const floor = requiredTier[w.quality];
  const eligible = models
    .map((m) => quote(w, m))
    .filter((q) => q.tier >= floor)
    .sort(
      (a, b) =>
        a.net - b.net || b.tier - a.tier || a.model.localeCompare(b.model),
    );
  const options = eligible.slice(0, 3);
  // Keep the incumbent on ties. Never recommend a more expensive migration.
  const full =
    eligible.find((q) => q.list <= current.list && q.net < current.net) ??
    current;
  const easy = Math.floor((w.requests * easyPercent) / 100);
  const hard = quote(w, w, w.requests - easy);
  const routes =
    easy && floor !== 3 && current.tier >= floor
      ? models
          .filter((m) => m.model !== w.model && tier(m.model, w.task) === 1)
          .map((m) => quote(w, m, easy))
          .filter((q) => q.list < (current.list * easy) / w.requests)
          .sort((a, b) => a.net - b.net)
      : [];
  const split = routes[0];
  const route = split ? { easy: split, hard, net: hard.net + split.net } : null;
  const routed = route && route.net < full.net ? route : null;
  const parts = routed ? [routed.hard, routed.easy] : [full];
  const target = routed ? routed.easy : full;
  const net = routed ? routed.net : full.net;
  const batch = parts.reduce((n, p) => n + p.batch, 0);
  const cache = parts.reduce((n, p) => n + p.cache, 0);
  const change = current.list - parts.reduce((n, p) => n + p.list, 0);
  const contributions = [
    routed ? 0 : change,
    routed ? change : 0,
    batch,
    cache,
  ];
  const saved = current.list - net;
  return {
    current,
    options,
    route,
    routed,
    target,
    net,
    contributions,
    saved,
    afterCommitment: net * (1 - commitment),
    belowFloor: !routed && full.tier < floor,
    parts,
  };
}
export function report(rows: Workload[]) {
  const lines = rows.map(optimise);
  const current = lines.reduce((s, l) => s + l.current.list, 0);
  const net = lines.reduce((s, l) => s + l.net, 0);
  const saved = current - net;
  return {
    lines,
    current,
    net,
    saved,
    annual: saved * 12,
    extra: net * commitment,
    afterCommitment: net * (1 - commitment),
    contributions: levers.map((_, i) =>
      lines.reduce((s, l) => s + l.contributions[i], 0),
    ),
  };
}
