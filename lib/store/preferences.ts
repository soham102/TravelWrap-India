"use client";

import { TRAVEL_CATEGORIES } from "../types";
import { BUDGETS, EMPTY_PREFERENCES, EXPERIENCES, type UserPreferences } from "../tourism/types";

const key = (userId: string) => `tw_prefs_${userId}`;

/** Defensive parse: unknown values from storage or the database never reach the UI. */
export function sanitizePreferences(raw: Partial<UserPreferences> | null | undefined): UserPreferences {
  const r = raw ?? {};
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 500) : []);
  return {
    experiences: strings(r.experiences).filter((e): e is UserPreferences["experiences"][number] => (EXPERIENCES as readonly string[]).includes(e)),
    categories: strings(r.categories).filter((c) => (TRAVEL_CATEGORIES as readonly string[]).includes(c)),
    budget: r.budget && (BUDGETS as readonly string[]).includes(r.budget) ? r.budget : null,
    visitedPlaces: Array.from(new Set(strings(r.visitedPlaces))),
    wishlist: Array.from(new Set(strings(r.wishlist))),
    insightsConsent: r.insightsConsent === true,
    onboardedAt: typeof r.onboardedAt === "string" ? r.onboardedAt : null,
  };
}

export function readLocalPreferences(userId: string): UserPreferences {
  try {
    const raw = localStorage.getItem(key(userId));
    return raw ? sanitizePreferences(JSON.parse(raw)) : { ...EMPTY_PREFERENCES };
  } catch {
    return { ...EMPTY_PREFERENCES };
  }
}

export function writeLocalPreferences(userId: string, p: UserPreferences) {
  try {
    localStorage.setItem(key(userId), JSON.stringify(p));
  } catch {
    /* storage full / unavailable — preferences are non-critical */
  }
}
