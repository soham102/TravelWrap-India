/**
 * Primary product metrics, computed from raw events. Shared by the admin API (Supabase) and local mode.
 * An "actor" is the signed-in user id when present, otherwise the anonymous device id.
 * Recommendation clicks and destination views are interest signals — never bookings or visits.
 */
export interface MetricEvent {
  name: string;
  actor: string;
  props?: Record<string, unknown> | null;
}

export interface Rate {
  label: string;
  value: number | null; // 0..1
  numerator: number;
  denominator: number;
  definition: string;
}

export interface ProductMetrics {
  actors: number;
  primary: Rate[];
  key: Rate;
  funnel: { stage: string; actors: number }[];
}

const RECAP_SEEN = ["wrapped_generated", "recap_completed", "public_view", "demo_view"];

export function computeProductMetrics(events: MetricEvent[]): ProductMetrics {
  const by = new Map<string, Set<string>>();
  const count = new Map<string, number>();
  const all = new Set<string>();
  for (const e of events) {
    if (!e.actor) continue;
    all.add(e.actor);
    count.set(e.name, (count.get(e.name) ?? 0) + 1);
    let s = by.get(e.name);
    if (!s) by.set(e.name, (s = new Set()));
    s.add(e.actor);
  }
  const set = (...names: string[]) => {
    const out = new Set<string>();
    for (const n of names) for (const a of by.get(n) ?? []) out.add(a);
    return out;
  };
  const inter = (a: Set<string>, b: Set<string>) => [...a].filter((x) => b.has(x)).length;
  const rate = (label: string, num: number, den: number, definition: string): Rate => ({ label, numerator: num, denominator: den, value: den ? num / den : null, definition });

  const generated = set("wrapped_generated");
  const seenRecap = set(...RECAP_SEEN);
  const completed = set("recap_completed");
  const shared = set("share_click", "story_download", "campaign_share");
  const recClickers = set("recommendation_click");
  const explorers = set("destination_view");
  const visitors = set("landing_view", "signup", "login", "trip_created", "wrapped_generated", "demo_view", "public_view", "destination_view", "explore_interaction", "campaign_view");
  const returning = set("return_visit");
  const recapViewers = seenRecap.size ? seenRecap : generated;

  return {
    actors: all.size,
    primary: [
      rate("Recap generation rate", inter(generated, set("signup", "trip_created", "wrapped_generated")), set("signup", "trip_created", "wrapped_generated").size, "People who generated a recap ÷ people who signed up or added a trip"),
      rate("Recap completion rate", inter(completed, recapViewers), recapViewers.size, "People who reached the last story slide ÷ people who opened a recap"),
      rate("Recap sharing rate", inter(shared, recapViewers), recapViewers.size, "People who shared or downloaded ÷ people who opened a recap"),
      rate("Recommendation CTR", count.get("recommendation_click") ?? 0, count.get("recommendation_impression") ?? 0, "Recommendation clicks ÷ recommendation impressions (blocks seen)"),
      rate("Destination exploration rate", explorers.size, visitors.size || all.size, "People who opened a destination page ÷ all active people"),
      rate("Repeat engagement rate", returning.size, all.size, "People who came back 6+ hours after a previous visit ÷ all active people"),
    ],
    key: rate(
      "Recap → explored a recommended destination",
      inter(recapViewers, recClickers),
      recapViewers.size,
      "People who viewed a recap and then opened at least one recommended Indian destination ÷ people who viewed a recap",
    ),
    funnel: [
      { stage: "Viewed a recap", actors: recapViewers.size },
      { stage: "Completed the story", actors: inter(completed, recapViewers) },
      { stage: "Saw recommendations", actors: inter(set("recommendation_impression"), recapViewers) },
      { stage: "Clicked a recommendation", actors: inter(recClickers, recapViewers) },
      { stage: "Explored a destination page", actors: inter(explorers, inter2(recClickers, recapViewers)) },
    ],
  };
}

function inter2(a: Set<string>, b: Set<string>): Set<string> {
  return new Set([...a].filter((x) => b.has(x)));
}
