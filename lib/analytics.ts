"use client";

import { isSupabaseConfigured } from "./config";
import { getSupabase } from "./supabase/client";
import { uid } from "./utils";

export type EventName =
  | "landing_view"
  | "signup"
  | "login"
  | "trip_created"
  | "wrapped_generated"
  | "story_download"
  | "share_click"
  | "public_view"
  | "invite_sent"
  | "referral_signup"
  | "demo_view"
  // Discovery & engagement (migration 0003)
  | "onboarding_completed"
  | "recap_completed"
  | "recommendation_impression"
  | "recommendation_click"
  | "destination_view"
  | "explore_interaction"
  | "campaign_view"
  | "campaign_share"
  | "return_visit"
  | "place_marked_visited"
  | "wishlist_add"
  | "insights_view";

export interface LocalEvent {
  name: EventName;
  user_id: string | null;
  anon_id: string;
  props: Record<string, unknown>;
  created_at: string;
}

const ANON = "tw_anon_id";
const LOCAL_EVENTS = "tw_local_events";
const CONSENT = "tw_analytics_consent";
const QUEUE = "tw_analytics_queue";
const LAST_VISIT = "tw_last_visit";

export type Consent = "granted" | "denied" | null;

/* ───────── Consent ───────── */

const consentListeners = new Set<(c: Consent) => void>();

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(CONSENT);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(c: Exclude<Consent, null>) {
  try {
    localStorage.setItem(CONSENT, c);
  } catch {
    /* ignore */
  }
  const queued = readQueue();
  try {
    sessionStorage.removeItem(QUEUE);
  } catch {
    /* ignore */
  }
  if (c === "granted") for (const q of queued) void send(q.name, q.props, q.path);
  consentListeners.forEach((l) => l(c));
}

export function onConsentChange(cb: (c: Consent) => void) {
  consentListeners.add(cb);
  return () => {
    consentListeners.delete(cb);
  };
}

function readQueue(): { name: EventName; props: Record<string, unknown>; path: string }[] {
  try {
    return JSON.parse(sessionStorage.getItem(QUEUE) || "[]");
  } catch {
    return [];
  }
}

/* ───────── Sending ───────── */

function anonId(): string {
  try {
    let id = localStorage.getItem(ANON);
    if (!id) {
      id = uid();
      localStorage.setItem(ANON, id);
    }
    return id;
  } catch {
    return "anon";
  }
}

async function send(name: EventName, props: Record<string, unknown>, path: string) {
  try {
    const anon_id = anonId();
    if (isSupabaseConfigured) {
      const sb = getSupabase();
      const { data } = await sb.auth.getSession();
      await sb.from("events").insert({ name, props, path, anon_id, user_id: data.session?.user.id ?? null });
    } else {
      const sessionUser = localStorage.getItem("tw_local_session");
      const events = readLocalEvents();
      events.push({
        name,
        props,
        anon_id,
        user_id: sessionUser ? JSON.parse(sessionUser) : null,
        created_at: new Date().toISOString(),
      });
      localStorage.setItem(LOCAL_EVENTS, JSON.stringify(events.slice(-4000)));
    }
  } catch {
    /* analytics must never break the product */
  }
}

/**
 * Fire-and-forget product analytics. Never throws, never blocks the UI.
 * Respects consent: nothing is sent until the visitor opts in (events wait in this tab's session and
 * are discarded if they decline). Props must never contain personal data — ids and slugs only.
 */
export function track(name: EventName, props: Record<string, unknown> = {}): void {
  if (typeof window === "undefined") return;
  const consent = getConsent();
  if (consent === "denied") return;
  const path = window.location.pathname;
  if (consent === null) {
    try {
      const q = readQueue();
      q.push({ name, props, path });
      sessionStorage.setItem(QUEUE, JSON.stringify(q.slice(-60)));
    } catch {
      /* ignore */
    }
    return;
  }
  void send(name, props, path);
}

/** Track at most once per browser session (e.g. landing page views). */
export function trackOnce(name: EventName, key: string, props: Record<string, unknown> = {}) {
  try {
    const k = `tw_once_${name}_${key}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
  } catch {
    /* ignore */
  }
  track(name, props);
}

/** Records a return visit when someone comes back more than 6 hours after their previous visit. */
export function trackReturnVisit() {
  try {
    if (sessionStorage.getItem("tw_visit_marked")) return;
    sessionStorage.setItem("tw_visit_marked", "1");
    const last = Number(localStorage.getItem(LAST_VISIT) || 0);
    localStorage.setItem(LAST_VISIT, String(Date.now()));
    if (last && Date.now() - last > 6 * 3_600_000) {
      track("return_visit", { days_since: Math.floor((Date.now() - last) / 86_400_000) });
    }
  } catch {
    /* ignore */
  }
}

export function readLocalEvents(): LocalEvent[] {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_EVENTS) || "[]");
  } catch {
    return [];
  }
}
