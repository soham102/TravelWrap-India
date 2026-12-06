/** Shared types for the destination-discovery layer (Explore India, recommendations, campaigns). */

export const EXPERIENCES = ["nature", "heritage", "beach", "spiritual", "adventure", "rural", "wildlife"] as const;
export type Experience = (typeof EXPERIENCES)[number];

export const BUDGETS = ["budget", "mid", "premium"] as const;
export type BudgetTier = (typeof BUDGETS)[number];

export const REGIONS = ["North", "Northeast", "East", "Central", "West", "South", "Islands"] as const;
export type Region = (typeof REGIONS)[number];

export interface ItineraryDay {
  title: string;
  detail: string;
}

export interface PhotoCredit {
  /** Served path under /public, e.g. /destinations/hampi.jpg */
  src: string;
  width: number;
  height: number;
  author: string;
  license: string;
  licenseUrl: string | null;
  /** Wikimedia Commons file page */
  source: string;
}

export interface TourismDestination {
  slug: string;
  name: string;
  /** Canonical state/UT name — matches lib/geo/india-states.json (ST_NM). */
  state: string;
  lat: number;
  lng: number;
  /** First entry is the primary experience. */
  experiences: Experience[];
  hiddenGem?: boolean;
  popular?: boolean;
  budget: BudgetTier;
  /** Suggested trip length in days [min, max]. */
  days: [number, number];
  /** Generally favourable months (1–12). Indicative only. */
  bestMonths: number[];
  season: string;
  seasonNote: string;
  tagline: string;
  summary: string;
  overview: string;
  highlights: string[];
  itinerary: ItineraryDay[];
  /** Permit / entry formalities worth checking (stated only where well established). */
  permit?: string;
  /** Lower-case names in user trip data that count as this destination. */
  aliases: string[];
  /** Wikipedia article used to source the Commons photograph. */
  wiki: string;
}

export interface UserPreferences {
  experiences: Experience[];
  /** Preferred travel categories (same vocabulary as trips: Adventure, Leisure, …). */
  categories: string[];
  budget: BudgetTier | null;
  /**
   * Places the user marked as visited without logging a trip: curated destination slugs, or
   * `state:<State name>` when they only remember the state.
   */
  visitedPlaces: string[];
  /** Places the user saved for later. */
  wishlist: string[];
  /** Opt-in: include this user's travel data, anonymised and aggregated, in Tourism Insights. */
  insightsConsent: boolean;
  onboardedAt: string | null;
}

export const EMPTY_PREFERENCES: UserPreferences = {
  experiences: [],
  categories: [],
  budget: null,
  visitedPlaces: [],
  wishlist: [],
  insightsConsent: false,
  onboardedAt: null,
};
