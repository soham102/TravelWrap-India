import { resolveState } from "../geo/india";
import type { TravelCategory, Trip } from "../types";
import { haversineKm } from "../utils";
import { DESTINATIONS } from "./destinations";
import { EXPERIENCE_META, STATE_REGION } from "./meta";
import type { BudgetTier, Experience, Region, TourismDestination, UserPreferences } from "./types";

/** A place the user has been, from their own trips (or a shared recap snapshot). */
export interface VisitedCity {
  city: string;
  state: string | null;
  country: string;
  lat: number | null;
  lng: number | null;
  tags: string[];
}

export interface TravelProfile {
  cities: VisitedCity[];
  visitedStates: Set<string>;
  visitedSlugs: Set<string>;
  experiences: Experience[];
  categories: TravelCategory[];
  budget: BudgetTier | null;
  personality: { key: string; title: string } | null;
  topCategory: TravelCategory | null;
}

export interface Recommendation {
  destination: TourismDestination;
  score: number;
  reasons: string[];
  /** The single strongest match category, for display. */
  matchExperience: Experience;
}

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Prefix for a state-level "I have been here" marker stored in visitedPlaces. */
export const STATE_MARK = "state:";

/* ───────── Building the profile ───────── */

export function citiesFromTrips(trips: Trip[]): VisitedCity[] {
  const seen = new Map<string, VisitedCity>();
  for (const t of trips)
    for (const d of t.destinations) {
      const k = `${norm(d.city)}|${norm(d.country)}`;
      if (!seen.has(k))
        seen.set(k, { city: d.city, state: resolveState(d) ?? d.state, country: d.country, lat: d.latitude, lng: d.longitude, tags: d.tags });
    }
  return [...seen.values()];
}

/** Does a user-entered city correspond to a curated destination? (name/alias or within 20 km) */
export function cityMatchesDestination(c: VisitedCity, d: TourismDestination): boolean {
  if (c.country && norm(c.country) !== "india") return false;
  const n = norm(c.city);
  if (n === norm(d.name) || d.aliases.includes(n)) return true;
  if (c.lat != null && c.lng != null) return haversineKm([c.lat, c.lng], [d.lat, d.lng]) <= 20;
  return false;
}

/** Curated destinations the user has been to: matched from trips, plus places they marked themselves. */
export function visitedDestinationSlugs(cities: VisitedCity[], marked: string[] = []): Set<string> {
  const out = new Set(marked);
  for (const d of DESTINATIONS) if (cities.some((c) => cityMatchesDestination(c, d))) out.add(d.slug);
  return out;
}

export function buildProfile(input: {
  cities: VisitedCity[];
  prefs?: Partial<UserPreferences> | null;
  personality?: { key: string; title: string } | null;
  topCategory?: TravelCategory | null;
}): TravelProfile {
  const marked = input.prefs?.visitedPlaces ?? [];
  const visitedSlugs = visitedDestinationSlugs(input.cities, marked);
  const visitedStates = new Set<string>();
  for (const c of input.cities) {
    if (c.country && norm(c.country) !== "india") continue;
    const s = resolveState({ state: c.state, country: c.country || "India", latitude: c.lat, longitude: c.lng });
    if (s) visitedStates.add(s);
  }
  for (const slug of marked) {
    if (slug.startsWith(STATE_MARK)) {
      visitedStates.add(slug.slice(STATE_MARK.length));
      continue;
    }
    const d = DESTINATIONS.find((x) => x.slug === slug);
    if (d) visitedStates.add(d.state);
  }
  return {
    cities: input.cities,
    visitedStates,
    visitedSlugs,
    experiences: input.prefs?.experiences ?? [],
    categories: (input.prefs?.categories ?? []) as TravelCategory[],
    budget: input.prefs?.budget ?? null,
    personality: input.personality ?? null,
    topCategory: input.topCategory ?? null,
  };
}

/* ───────── Scoring ───────── */

const PERSONALITY_AFFINITY: Record<string, Experience[]> = {
  mountain: ["nature", "adventure"],
  beach: ["beach"],
  spiritual: ["spiritual"],
  cultural: ["heritage"],
  adventure: ["adventure", "nature"],
  roadtrip: ["nature", "rural"],
  solo: ["adventure", "rural"],
  weekend: ["nature", "heritage"],
  city: ["heritage", "rural"],
};

const CATEGORY_AFFINITY: Partial<Record<TravelCategory, Experience[]>> = {
  Adventure: ["adventure"],
  Spiritual: ["spiritual"],
  Leisure: ["beach", "nature"],
  Backpacking: ["rural", "adventure"],
  "Road Trip": ["nature", "heritage"],
  Business: ["heritage"],
};

const TAG_AFFINITY: Record<string, Experience> = {
  mountain: "nature",
  "hill-station": "nature",
  nature: "nature",
  beach: "beach",
  island: "beach",
  heritage: "heritage",
  spiritual: "spiritual",
  desert: "heritage",
};

const BUDGET_RANK: Record<BudgetTier, number> = { budget: 0, mid: 1, premium: 2 };

export const regionOf = (state: string): Region | null => STATE_REGION[state] ?? null;

function listNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function isInSeasonSoon(d: TourismDestination, from = new Date(), monthsAhead = 3): boolean {
  const m = from.getMonth() + 1;
  for (let i = 0; i <= monthsAhead; i++) if (d.bestMonths.includes(((m - 1 + i) % 12) + 1)) return true;
  return false;
}

export function scoreDestination(d: TourismDestination, p: TravelProfile, now = new Date()): Recommendation {
  const affinity = new Map<Experience, number>();
  const add = (e: Experience, w: number) => affinity.set(e, (affinity.get(e) ?? 0) + w);
  for (const e of p.experiences) add(e, 3);
  for (const e of PERSONALITY_AFFINITY[p.personality?.key ?? ""] ?? []) add(e, 1.6);
  for (const e of CATEGORY_AFFINITY[p.topCategory ?? "Leisure"] ?? []) if (p.topCategory) add(e, 1);
  for (const c of p.categories) for (const e of CATEGORY_AFFINITY[c] ?? []) add(e, 1.5);
  const tagHits = new Map<Experience, string[]>();
  for (const c of p.cities)
    for (const t of c.tags) {
      const e = TAG_AFFINITY[t];
      if (!e) continue;
      add(e, 0.35);
      const list = tagHits.get(e) ?? [];
      if (!list.includes(c.city)) list.push(c.city);
      tagHits.set(e, list);
    }

  let score = 0;
  let best: Experience = d.experiences[0];
  let bestW = -1;
  d.experiences.forEach((e, i) => {
    const w = (affinity.get(e) ?? 0) * (i === 0 ? 1 : 0.6);
    score += w;
    if (w > bestW) {
      bestW = w;
      best = e;
    }
  });

  const reasons: string[] = [];
  const region = regionOf(d.state);
  const newState = !p.visitedStates.has(d.state);
  const regionVisited = [...p.visitedStates].some((s) => regionOf(s) === region);

  if (p.experiences.includes(best)) reasons.push(`You told us you love ${EXPERIENCE_META[best].label.toLowerCase()}`);
  const hits = tagHits.get(best);
  if (hits?.length) reasons.push(`Because you explored ${listNames(hits.slice(0, 2))}`);
  if (p.personality && (PERSONALITY_AFFINITY[p.personality.key] ?? []).includes(best))
    reasons.push(`A natural next stop for ${p.personality.title}`);

  if (newState) {
    score += 1.2;
    if (region && !regionVisited && p.visitedStates.size > 0) {
      score += 0.8;
      reasons.push(`Your first trip to ${region === "Islands" ? "India's islands" : `the ${region}`} would start here`);
    } else reasons.push(`A new state for you — you haven't logged ${d.state} yet`);
  }
  if (d.hiddenGem) {
    score += 0.6;
    if (reasons.length < 3) reasons.push("A lesser-known gem beyond the usual circuit");
  }
  if (p.budget) {
    const diff = BUDGET_RANK[d.budget] - BUDGET_RANK[p.budget];
    if (diff === 0) {
      score += 0.8;
      if (reasons.length < 3) reasons.push("Fits the budget you chose");
    } else if (diff > 0) score -= 0.9 * diff;
    else score += 0.3;
  }
  if (isInSeasonSoon(d, now)) {
    score += 0.4;
    if (reasons.length < 2) reasons.push(`Good season coming up: ${d.season}`);
  }
  if (p.personality?.key === "weekend" && d.days[0] <= 3) score += 0.6;
  if (reasons.length === 0) reasons.push(EXPERIENCE_META[best].blurb);

  return { destination: d, score, reasons: reasons.slice(0, 3), matchExperience: best };
}

/** Ranked, diversified recommendations that exclude anywhere the user has already been. */
export function recommend(
  p: TravelProfile,
  opts: { limit?: number; experience?: Experience; now?: Date; maxPerState?: number } = {},
): Recommendation[] {
  const { limit = 6, experience, now = new Date(), maxPerState = 1 } = opts;
  const pool = DESTINATIONS.filter((d) => !p.visitedSlugs.has(d.slug) && (!experience || d.experiences.includes(experience)));
  const scored = pool
    .map((d) => scoreDestination(d, p, now))
    .sort((a, b) => b.score - a.score || a.destination.name.localeCompare(b.destination.name));

  const out: Recommendation[] = [];
  const perState = new Map<string, number>();
  const perExp = new Map<Experience, number>();
  for (const r of scored) {
    if (out.length >= limit) break;
    const s = perState.get(r.destination.state) ?? 0;
    const e = perExp.get(r.matchExperience) ?? 0;
    if (s >= maxPerState || (!experience && e >= Math.max(2, Math.ceil(limit / 3)))) continue;
    out.push(r);
    perState.set(r.destination.state, s + 1);
    perExp.set(r.matchExperience, e + 1);
  }
  // Top up if diversity rules left gaps
  for (const r of scored) {
    if (out.length >= limit) break;
    if (!out.includes(r)) out.push(r);
  }
  return out;
}
