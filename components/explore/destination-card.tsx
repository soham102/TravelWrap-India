"use client";

import { Bookmark, BookmarkCheck, CalendarDays, Check, Clock, Sparkles, Wallet } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { track } from "@/lib/analytics";
import { BUDGET_META, durationLabel, EXPERIENCE_META } from "@/lib/tourism/meta";
import type { Recommendation } from "@/lib/tourism/recommend";
import type { TourismDestination } from "@/lib/tourism/types";
import { usePreferences } from "@/lib/tourism/use-preferences";
import { cn } from "@/lib/utils";
import { DestinationImage } from "./destination-image";

/** Editorial destination card — photo-led, with the essentials underneath. */
export function DestinationCard({
  d,
  rec,
  size = "md",
  source,
  className,
  priority,
}: {
  d: TourismDestination;
  rec?: Recommendation;
  size?: "sm" | "md" | "lg";
  /** Analytics label for where the card was shown. */
  source?: string;
  className?: string;
  priority?: boolean;
}) {
  const href = `/explore/${d.slug}${rec ? "?from=recommendation" : ""}`;
  const exp = rec?.matchExperience ?? d.experiences[0];
  const onClick = () => {
    if (rec) track("recommendation_click", { slug: d.slug, source: source ?? "unknown" });
    else if (source) track("explore_interaction", { action: "open_destination", slug: d.slug, source });
  };

  return (
    <article className={cn("group relative flex flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_1px_0_rgba(28,15,56,0.05)] ring-1 ring-navy-900/8 transition hover:-translate-y-0.5 hover:shadow-xl", className)}>
      <Link href={href} onClick={onClick} className="relative block overflow-hidden" aria-label={`${d.name}, ${d.state}`}>
        <div className={cn("relative w-full", size === "lg" ? "aspect-[4/3]" : size === "sm" ? "aspect-[5/4]" : "aspect-[4/3]")}>
          <DestinationImage slug={d.slug} alt={`${d.name}, ${d.state}`} priority={priority} sizes={size === "lg" ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"} className="transition duration-700 group-hover:scale-[1.04]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0" />
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur" style={{ color: EXPERIENCE_META[exp].color }}>
            {EXPERIENCE_META[exp].short}
          </span>
          {d.hiddenGem && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-navy-950/70 px-2.5 py-1 text-[11px] font-bold text-sun-400 backdrop-blur">
              <Sparkles className="size-3" /> Hidden gem
            </span>
          )}
          <div className="absolute inset-x-4 bottom-3 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">{d.state}</p>
            <h3 className={cn("font-display font-extrabold leading-tight", size === "lg" ? "text-3xl" : "text-xl")}>{d.name}</h3>
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {rec ? (
          <ul className="space-y-1.5">
            {rec.reasons.map((r) => (
              <li key={r} className="flex gap-2 text-sm text-ink">
                <Check className="mt-0.5 size-4 shrink-0 text-jungle-600" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="font-serif text-lg italic leading-snug text-ink/80">{d.tagline}</p>
        )}
        {size !== "sm" && <p className="mt-2 line-clamp-2 text-sm text-muted">{d.summary}</p>}
        <dl className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-xs text-muted">
          <div className="flex items-center gap-1" title="Suggested duration">
            <Clock className="size-3.5" /> <dt className="sr-only">Duration</dt>
            <dd>{durationLabel(d.days)}</dd>
          </div>
          <div className="flex items-center gap-1" title={`Indicative budget: ${BUDGET_META[d.budget].range}`}>
            <Wallet className="size-3.5" /> <dt className="sr-only">Indicative budget</dt>
            <dd>{BUDGET_META[d.budget].label} <span className="text-muted/70">(indicative)</span></dd>
          </div>
          <div className="flex items-center gap-1" title="Generally favourable season">
            <CalendarDays className="size-3.5" /> <dt className="sr-only">Best season</dt>
            <dd>{d.season.split(";")[0]}</dd>
          </div>
        </dl>
      </div>
      <SaveButton slug={d.slug} className={cn("absolute right-3", d.hiddenGem ? "top-12" : "top-3")} />
    </article>
  );
}

function SaveButton({ slug, className }: { slug: string; className?: string }) {
  const { prefs, signedIn, toggleWishlist } = usePreferences();
  if (!signedIn) return null;
  const saved = prefs.wishlist.includes(slug);
  return (
    <button
      type="button"
      onClick={() => void toggleWishlist(slug).catch(() => {})}
      aria-pressed={saved}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={cn(
        "grid size-9 place-items-center rounded-full bg-white/90 text-navy-900 shadow backdrop-blur transition hover:scale-105",
        className,
      )}
    >
      {saved ? <BookmarkCheck className="size-4 text-sunset-600" /> : <Bookmark className="size-4" />}
    </button>
  );
}
