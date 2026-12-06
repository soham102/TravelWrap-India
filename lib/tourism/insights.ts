import { TRAVEL_CATEGORIES, type TravelCategory } from "../types";
import { DESTINATIONS } from "./destinations";
import { STATE_REGION } from "./meta";
import { EXPERIENCES, type Experience, type TourismDestination } from "./types";

/** Aggregates shown on the Tourism Insights dashboard — identical shape for synthetic and platform data. */
export interface InsightsData {
  source: "synthetic" | "platform";
  /** Distinct participants behind the numbers (consenting users for platform data). */
  participants: number;
  trips: number;
  recaps: number;
  minK: number;
  states: { name: string; users: number; visits: number }[];
  destinations: { name: string; state: string | null; users: number; visits: number }[];
  categories: { name: string; trips: number; users: number }[];
  months: { month: number; trips: number }[];
  interests: { name: string; users: number }[];
  /** Destinations people saved to wishlists. `growth` = % change vs the previous equal period (synthetic only). */
  emerging: { name: string; users: number; growth: number | null }[];
  recClicks: { name: string; clicks: number }[];
  recImpressions: number;
  recClickTotal: number;
  campaignViews: { name: string; views: number }[];
  funnel: { stage: string; users: number }[];
}

export interface InsightsFilters {
  state: string | null;
  destination: string | null;
  category: TravelCategory | null;
  from: string | null; // YYYY-MM-DD
  to: string | null;
}

export const EMPTY_FILTERS: InsightsFilters = { state: null, destination: null, category: null, from: null, to: null };

/* ───────── Synthetic demo data (clearly labelled; never presented as real) ───────── */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted<T>(items: T[], weight: (t: T) => number, r: () => number): T {
  const total = items.reduce((s, x) => s + weight(x), 0);
  let x = r() * total;
  for (const it of items) {
    x -= weight(it);
    if (x <= 0) return it;
  }
  return items[items.length - 1];
}

const EXP_CATEGORY: Record<Experience, TravelCategory[]> = {
  nature: ["Leisure", "Road Trip"],
  heritage: ["Leisure", "Road Trip"],
  beach: ["Leisure", "Backpacking"],
  spiritual: ["Spiritual"],
  adventure: ["Adventure", "Backpacking"],
  rural: ["Backpacking", "Road Trip"],
  wildlife: ["Leisure", "Adventure"],
};

interface SynTrip {
  user: number;
  date: string;
  month: number;
  dest: TourismDestination;
  category: TravelCategory;
}
interface SynUser {
  id: number;
  interests: Experience[];
  wishlist: { slug: string; date: string }[];
  recap: boolean;
  completed: boolean;
  sawRecs: boolean;
  clicked: string[];
  explored: boolean;
  campaigns: string[];
}

const SYN_USERS = 2400;
const SYN_START = Date.UTC(2025, 0, 1);
const SYN_END = Date.UTC(2026, 10, 30);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

let SYN_CACHE: { trips: SynTrip[]; users: SynUser[] } | null = null;

function syntheticPopulation() {
  if (SYN_CACHE) return SYN_CACHE;
  const r = rng(20261206);
  const users: SynUser[] = [];
  const trips: SynTrip[] = [];
  const campaigns = ["discover-northeast-india", "explore-incredible-maharashtra", "heritage-trails-of-india", "beyond-the-popular-destinations", "explore-indias-hidden-gems"];
  for (let u = 0; u < SYN_USERS; u++) {
    const interests = EXPERIENCES.filter(() => r() < 0.28);
    if (!interests.length) interests.push(EXPERIENCES[Math.floor(r() * EXPERIENCES.length)]);
    const nTrips = 1 + Math.floor(r() * r() * 5);
    for (let i = 0; i < nTrips; i++) {
      const dest = pickWeighted(
        DESTINATIONS,
        (d) => (d.popular ? 3.2 : d.hiddenGem ? 0.9 : 1.6) * (d.experiences.some((e) => interests.includes(e)) ? 2.2 : 1),
        r,
      );
      // Season-aware date: favour the destination's good months
      let t = SYN_START + r() * (SYN_END - SYN_START);
      for (let k = 0; k < 4 && !dest.bestMonths.includes(new Date(t).getUTCMonth() + 1); k++) t = SYN_START + r() * (SYN_END - SYN_START);
      const cats = EXP_CATEGORY[dest.experiences[0]];
      trips.push({ user: u, date: iso(t), month: new Date(t).getUTCMonth() + 1, dest, category: r() < 0.1 ? "Business" : cats[Math.floor(r() * cats.length)] });
    }
    const recap = r() < 0.82;
    const completed = recap && r() < 0.71;
    const sawRecs = recap && r() < 0.9;
    const clicked: string[] = [];
    if (sawRecs && r() < 0.34) {
      const n = 1 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        // Hidden gems pick up more interest in the later part of the window (synthetic narrative for the demo)
        clicked.push(pickWeighted(DESTINATIONS, (d) => (d.hiddenGem ? 1.8 : 1) * (d.experiences.some((e) => interests.includes(e)) ? 2 : 0.6), r).slug);
      }
    }
    const wishlist: SynUser["wishlist"] = [];
    if (r() < 0.45) {
      const n = 1 + Math.floor(r() * 4);
      for (let i = 0; i < n; i++) {
        const late = r() < 0.55;
        const d = pickWeighted(DESTINATIONS, (x) => (x.hiddenGem ? (late ? 2.6 : 1) : late ? 0.8 : 1.4) * (x.experiences.some((e) => interests.includes(e)) ? 2 : 0.7), r);
        const t = late ? SYN_END - r() * 0.3 * (SYN_END - SYN_START) : SYN_START + r() * 0.7 * (SYN_END - SYN_START);
        wishlist.push({ slug: d.slug, date: iso(t) });
      }
    }
    users.push({
      id: u,
      interests,
      wishlist,
      recap,
      completed,
      sawRecs,
      clicked,
      explored: clicked.length > 0 ? r() < 0.86 : r() < 0.12,
      campaigns: campaigns.filter(() => r() < 0.16),
    });
  }
  SYN_CACHE = { trips, users };
  return SYN_CACHE;
}

const topN = <T>(arr: T[], key: (t: T) => number, n: number) => [...arr].sort((a, b) => key(b) - key(a)).slice(0, n);

export function syntheticInsights(f: InsightsFilters): InsightsData {
  const { trips, users } = syntheticPopulation();
  const from = f.from ?? iso(SYN_START);
  const to = f.to ?? iso(SYN_END);
  const t = trips.filter(
    (x) =>
      x.date >= from &&
      x.date <= to &&
      (!f.state || x.dest.state === f.state) &&
      (!f.destination || x.dest.slug === f.destination) &&
      (!f.category || x.category === f.category),
  );
  const userSet = new Set(t.map((x) => x.user));
  const us = users.filter((u) => userSet.has(u.id));

  const agg = <K extends string>(keyOf: (x: SynTrip) => K) => {
    const m = new Map<K, { users: Set<number>; visits: number }>();
    for (const x of t) {
      const k = keyOf(x);
      const v = m.get(k) ?? { users: new Set(), visits: 0 };
      v.users.add(x.user);
      v.visits++;
      m.set(k, v);
    }
    return m;
  };

  const states = [...agg((x) => x.dest.state)].map(([name, v]) => ({ name, users: v.users.size, visits: v.visits }));
  const dests = [...agg((x) => x.dest.slug)].map(([slug, v]) => {
    const d = DESTINATIONS.find((x) => x.slug === slug)!;
    return { name: d.name, state: d.state, users: v.users.size, visits: v.visits };
  });
  const cats = [...agg((x) => x.category)].map(([name, v]) => ({ name, trips: v.visits, users: v.users.size }));
  const months = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, trips: t.filter((x) => x.month === i + 1).length }));
  const interests = EXPERIENCES.map((e) => ({ name: e, users: us.filter((u) => u.interests.includes(e)).length }));

  // Emerging interest: wishlist saves in the second half of the window vs the first half
  const mid = iso((new Date(from).getTime() + new Date(to).getTime()) / 2);
  const saves = new Map<string, { early: number; late: number; users: Set<number> }>();
  for (const u of us)
    for (const w of u.wishlist) {
      if (w.date < from || w.date > to) continue;
      const v = saves.get(w.slug) ?? { early: 0, late: 0, users: new Set() };
      if (w.date < mid) v.early++;
      else v.late++;
      v.users.add(u.id);
      saves.set(w.slug, v);
    }
  const emerging = topN(
    [...saves].filter(([, v]) => v.users.size >= 5).map(([slug, v]) => ({
      name: DESTINATIONS.find((d) => d.slug === slug)!.name,
      users: v.users.size,
      growth: v.early ? Math.round(((v.late - v.early) / v.early) * 100) : null,
    })),
    (x) => x.growth ?? -Infinity,
    8,
  );

  const clicks = new Map<string, number>();
  for (const u of us) for (const c of u.clicked) clicks.set(c, (clicks.get(c) ?? 0) + 1);
  const recClickTotal = [...clicks.values()].reduce((a, b) => a + b, 0);
  const sawRecs = us.filter((u) => u.sawRecs).length;
  const campaignViews = new Map<string, number>();
  for (const u of us) for (const c of u.campaigns) campaignViews.set(c, (campaignViews.get(c) ?? 0) + 1 + (u.id % 3));

  return {
    source: "synthetic",
    participants: us.length,
    trips: t.length,
    recaps: us.filter((u) => u.recap).length,
    minK: 5,
    states: topN(states, (x) => x.users, 12),
    destinations: topN(dests, (x) => x.users, 12),
    categories: topN(cats, (x) => x.trips, 8),
    months,
    interests: topN(interests, (x) => x.users, 7),
    emerging,
    recClicks: topN([...clicks].map(([slug, n]) => ({ name: DESTINATIONS.find((d) => d.slug === slug)!.name, clicks: n })), (x) => x.clicks, 10),
    recImpressions: sawRecs * 3,
    recClickTotal,
    campaignViews: topN([...campaignViews].map(([name, views]) => ({ name, views })), (x) => x.views, 5),
    funnel: [
      { stage: "Generated a recap", users: us.filter((u) => u.recap).length },
      { stage: "Completed the story", users: us.filter((u) => u.completed).length },
      { stage: "Saw recommendations", users: sawRecs },
      { stage: "Clicked a recommendation", users: us.filter((u) => u.clicked.length).length },
      { stage: "Explored a destination page", users: us.filter((u) => u.explored && u.sawRecs).length },
    ],
  };
}

/** Normalise the `tourism_insights` SQL result into the dashboard shape. */
export function fromPlatform(raw: Record<string, unknown>): InsightsData {
  const arr = <T>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);
  const n = (v: unknown) => Number(v ?? 0) || 0;
  const destName = (slug: string) => DESTINATIONS.find((d) => d.slug === slug)?.name ?? slug;
  return {
    source: "platform",
    participants: n(raw.participants),
    trips: n(raw.trips),
    recaps: n(raw.recaps),
    minK: n(raw.min_k) || 5,
    states: arr<{ name: string; users: number; visits: number }>(raw.states).map((x) => ({ ...x, users: n(x.users), visits: n(x.visits) })),
    destinations: arr<{ name: string; state: string | null; users: number; visits: number }>(raw.destinations).map((x) => ({ ...x, users: n(x.users), visits: n(x.visits) })),
    categories: arr<{ name: string; trips: number; users: number }>(raw.categories).map((x) => ({ ...x, trips: n(x.trips), users: n(x.users) })),
    months: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, trips: n(arr<{ month: number; trips: number }>(raw.months).find((m) => n(m.month) === i + 1)?.trips) })),
    interests: arr<{ name: string; users: number }>(raw.interests).map((x) => ({ ...x, users: n(x.users) })),
    emerging: arr<{ name: string; users: number }>(raw.wishlist).map((x) => ({ name: destName(x.name), users: n(x.users), growth: null })),
    recClicks: arr<{ name: string; clicks: number }>(raw.rec_clicks).map((x) => ({ name: destName(x.name), clicks: n(x.clicks) })),
    recImpressions: n(raw.rec_impressions),
    recClickTotal: n(raw.rec_click_total),
    campaignViews: arr<{ name: string; views: number }>(raw.campaign_views).map((x) => ({ ...x, views: n(x.views) })),
    funnel: arr<{ stage: string; users: number }>(raw.funnel).map((x) => ({ ...x, users: n(x.users) })),
  };
}

export const INSIGHT_STATES = Array.from(new Set(DESTINATIONS.map((d) => d.state))).sort();
export const INSIGHT_CATEGORIES = TRAVEL_CATEGORIES;
export const regionOfState = (s: string) => STATE_REGION[s] ?? null;
export const SYNTHETIC_N = SYN_USERS;
export const SYNTHETIC_RANGE = { from: iso(SYN_START), to: iso(SYN_END) };
