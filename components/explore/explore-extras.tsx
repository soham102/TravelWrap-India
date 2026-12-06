"use client";

import Link from "next/link";
import * as React from "react";
import { useAuth } from "@/components/providers";
import { track } from "@/lib/analytics";
import { useTrips } from "@/lib/hooks";
import { citiesFromTrips } from "@/lib/tourism/recommend";
import { computeWrapped } from "@/lib/wrapped/compute";
import { NextAdventure } from "./next-adventure";

/**
 * Link that applies an Explore filter in place (same page) — falls back to a normal navigation
 * without JavaScript or from other pages.
 */
export function FilterLink({ query, className, children, label }: { query: string; className?: string; children: React.ReactNode; label?: string }) {
  const href = `/explore?${query}#browse`;
  return (
    <a
      href={href}
      aria-label={label}
      className={className}
      onClick={(e) => {
        if (window.location.pathname !== "/explore" || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        window.history.pushState(null, "", href);
        window.dispatchEvent(new Event("tw:explore-filter"));
        document.getElementById("browse")?.scrollIntoView({ behavior: "smooth", block: "start" });
        track("explore_interaction", { action: "shortcut", query });
      }}
    >
      {children}
    </a>
  );
}

/** Personalised rail on Explore India for signed-in travellers. */
export function ExploreForYou() {
  const { user, profile, loading: authLoading } = useAuth();
  const { trips, loading } = useTrips();
  const cities = React.useMemo(() => citiesFromTrips(trips), [trips]);
  const latestYear = trips.length ? Math.max(...trips.map((t) => Number(t.start_date.slice(0, 4)))) : 0;
  const stats = React.useMemo(() => (trips.length ? computeWrapped(trips, latestYear, profile?.full_name ?? null) : null), [trips, latestYear, profile?.full_name]);

  if (authLoading) return null;
  if (!user)
    return (
      <section className="bg-navy-950 py-14 text-cream-100">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sun-400">Personalised for you</p>
            <p className="mt-2 font-display text-3xl font-extrabold">Where should you go next?</p>
            <p className="mt-1 max-w-xl text-cream-200/70">Add the places you&apos;ve been and we&apos;ll suggest Indian destinations you haven&apos;t explored yet — matched to how you like to travel.</p>
          </div>
          <Link href="/signup?next=/explore" className="shrink-0 rounded-full bg-sunset-500 px-6 py-3 font-semibold text-white hover:bg-sunset-600">
            Get my recommendations
          </Link>
        </div>
      </section>
    );
  if (loading) return null;
  return (
    <section className="bg-navy-950 py-16 text-cream-100 sm:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <NextAdventure
          cities={cities}
          personality={stats?.personality ?? null}
          topCategory={stats?.topCategory ?? null}
          source="explore_for_you"
          tone="dark"
          limit={3}
          title="Picked for you"
        />
      </div>
    </section>
  );
}
