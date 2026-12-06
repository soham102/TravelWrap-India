"use client";

import { ArrowRight, Compass, Settings2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { buttonVariants } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { EXPERIENCE_META } from "@/lib/tourism/meta";
import { buildProfile, recommend, type VisitedCity } from "@/lib/tourism/recommend";
import type { Experience } from "@/lib/tourism/types";
import { usePreferences } from "@/lib/tourism/use-preferences";
import type { TravelCategory } from "@/lib/types";
import { cn } from "@/lib/utils";
import { DestinationCard } from "./destination-card";

// The current date is only read in the browser, so static prerenders stay deterministic.
let clientNow: Date | null = null;
const noopSubscribe = () => () => {};
const getNow = () => (clientNow ??= new Date());
const getServerNow = () => null;

/**
 * "Your Next Adventure Awaits" — personalised Indian destinations based on where the traveller has
 * been (their own trips only), their stated preferences and their travel personality. Never
 * recommends somewhere they've already been.
 */
export function NextAdventure({
  cities,
  personality,
  topCategory,
  source,
  tone = "light",
  limit = 6,
  title = "Your Next Adventure Awaits.",
  intro,
  usePrefs = true,
  className,
}: {
  cities: VisitedCity[];
  personality?: { key: string; title: string } | null;
  topCategory?: TravelCategory | null;
  /** Analytics label: where this block is rendered. */
  source: string;
  tone?: "light" | "dark";
  limit?: number;
  title?: string;
  intro?: string;
  /** Use the signed-in viewer's saved preferences (off for other people's public recaps). */
  usePrefs?: boolean;
  className?: string;
}) {
  const { prefs, signedIn, loading } = usePreferences();
  const [tab, setTab] = React.useState<Experience | "all">("all");
  const ref = React.useRef<HTMLElement>(null);
  const dark = tone === "dark";

  const profile = React.useMemo(
    () => buildProfile({ cities, prefs: usePrefs ? prefs : null, personality, topCategory }),
    [cities, prefs, usePrefs, personality, topCategory],
  );
  const now = React.useSyncExternalStore(noopSubscribe, getNow, getServerNow);
  const recs = React.useMemo(() => (now ? recommend(profile, { limit, now, experience: tab === "all" ? undefined : tab }) : []), [profile, limit, tab, now]);

  // Impression: once per block per page view, when it actually scrolls into view.
  const slugs = recs.map((r) => r.destination.slug).join(",");
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !slugs || (usePrefs && loading)) return;
    let fired = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !fired) {
          fired = true;
          track("recommendation_impression", { source, tab, slugs: slugs.split(","), count: slugs.split(",").length });
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [slugs, source, tab, loading, usePrefs]);

  const tabs: (Experience | "all")[] = ["all", "nature", "heritage", "beach", "spiritual", "adventure", "rural", "wildlife"];

  return (
    <section ref={ref} aria-labelledby={`na-${source}`} className={cn("relative", className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className={cn("inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em]", dark ? "text-sun-400" : "text-sunset-600")}>
            <Compass className="size-3.5" /> Discover your next destination
          </p>
          <h2 id={`na-${source}`} className={cn("mt-2 font-display text-4xl font-extrabold leading-tight sm:text-5xl", dark && "text-cream-50")}>
            {title}
          </h2>
          <p className={cn("mt-2 max-w-2xl", dark ? "text-cream-200/75" : "text-muted")}>
            {intro ??
              (profile.visitedStates.size
                ? `You've explored ${profile.visitedStates.size} of India's 36 states and UTs. Here's where your story could go next — none of these are places you've already been.`
                : "Tell us a little about how you like to travel and we'll suggest where India could take you next.")}
          </p>
        </div>
        {usePrefs && signedIn && (
          <Link href="/onboarding?edit=1" className={cn("inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold hover:underline", dark ? "text-cream-100" : "text-electric-600")}>
            <Settings2 className="size-4" /> {prefs.experiences.length ? "Edit preferences" : "Personalise these"}
          </Link>
        )}
      </div>

      <div className="no-scrollbar -mx-4 mt-6 flex gap-1.5 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Filter recommendations by experience">
        {tabs.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => {
              setTab(t);
              track("explore_interaction", { action: "rec_tab", tab: t, source });
            }}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition",
              tab === t
                ? dark ? "bg-cream-100 text-navy-900" : "bg-navy-900 text-cream-50"
                : dark ? "bg-white/8 text-cream-100/80 hover:bg-white/15" : "bg-white text-ink ring-1 ring-navy-900/10 hover:ring-navy-900/25",
            )}
          >
            {t === "all" ? "Top picks for you" : EXPERIENCE_META[t].short}
          </button>
        ))}
      </div>

      {!now ? (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
          {Array.from({ length: Math.min(limit, 3) }, (_, i) => (
            <div key={i} className={cn("aspect-[4/5] animate-pulse rounded-3xl", dark ? "bg-white/5" : "bg-navy-900/5")} />
          ))}
        </div>
      ) : recs.length === 0 ? (
        <p className={cn("mt-6 rounded-3xl p-6 text-sm", dark ? "bg-white/5 text-cream-200/80" : "bg-white text-muted")}>
          You&apos;ve been to every destination we have in this category — impressive. Try another tab, or browse all of Explore India.
        </p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {recs.map((r, i) => (
            <DestinationCard key={r.destination.slug} d={r.destination} rec={r} source={source} priority={i < 3 && source === "wrapped"} />
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link href="/explore" onClick={() => track("explore_interaction", { action: "open_explore", source })} className={buttonVariants({ variant: dark ? "light" : "dark" })}>
          Explore all of India <ArrowRight />
        </Link>
        <p className={cn("text-xs", dark ? "text-cream-200/55" : "text-muted")}>
          Suggestions are for inspiration only. Budgets and seasons are indicative — check official sources before you travel.
        </p>
      </div>
    </section>
  );
}
