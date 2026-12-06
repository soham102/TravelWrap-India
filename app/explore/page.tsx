import { ArrowRight, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/brand";
import { DestinationCard } from "@/components/explore/destination-card";
import { DestinationImage, PhotoCredit } from "@/components/explore/destination-image";
import { ExploreBrowser } from "@/components/explore/explore-browser";
import { ExploreForYou, FilterLink } from "@/components/explore/explore-extras";
import { SiteNav } from "@/components/site-nav";
import { CAMPAIGNS } from "@/lib/tourism/campaigns";
import { DESTINATIONS } from "@/lib/tourism/destinations";
import { EXPERIENCE_META, REGION_BLURB, STATE_REGION } from "@/lib/tourism/meta";
import { EXPERIENCES, REGIONS, type Experience, type TourismDestination } from "@/lib/tourism/types";

export const metadata: Metadata = {
  title: "Explore India — destinations by state, experience, budget and season",
  description: "An editorial guide to India's destinations — hidden gems, heritage trails, mountains, coasts and spiritual journeys.",
};

const HERO = "valley-of-flowers";
const EXPERIENCE_COVER: Record<Experience, string> = {
  nature: "munsiyari",
  heritage: "hampi",
  beach: "swaraj-dweep",
  spiritual: "varanasi",
  adventure: "zanskar",
  rural: "ziro",
  wildlife: "kanha",
};
const REGION_COVER: Record<string, string> = {
  North: "leh",
  Northeast: "sohra-cherrapunji",
  East: "konark",
  Central: "mandu",
  West: "kutch",
  South: "munnar",
  Islands: "swaraj-dweep",
};

const by = (pred: (d: TourismDestination) => boolean, n = 8) => DESTINATIONS.filter(pred).slice(0, n);

export default function ExplorePage() {
  const states = new Set(DESTINATIONS.map((d) => d.state));
  const gems = DESTINATIONS.filter((d) => d.hiddenGem).length;
  const rails: { title: string; kicker: string; query: string; items: TourismDestination[] }[] = [
    { title: "Hidden gems of India", kicker: "Beyond the usual circuit", query: "gems=1", items: by((d) => !!d.hiddenGem) },
    { title: "Popular destinations", kicker: "Classics, for good reason", query: "", items: by((d) => !!d.popular) },
    { title: "Heritage destinations", kicker: "Stories in stone", query: "experience=heritage", items: by((d) => d.experiences[0] === "heritage") },
    { title: "Nature & wildlife", kicker: "Valleys, forests and national parks", query: "experience=wildlife", items: by((d) => d.experiences[0] === "nature" || d.experiences[0] === "wildlife") },
    { title: "Spiritual destinations", kicker: "Ghats, monasteries and shrines", query: "experience=spiritual", items: by((d) => d.experiences.includes("spiritual")) },
    { title: "Adventure destinations", kicker: "For the restless", query: "experience=adventure", items: by((d) => d.experiences.includes("adventure")) },
  ];

  return (
    <div className="min-h-screen bg-cream-100">
      {/* ── Hero ── */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-cream-50">
        <DestinationImage slug={HERO} alt="Wildflower meadows in the Valley of Flowers, Uttarakhand" priority sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/25 to-cream-100/0" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/70 to-transparent" />
        <SiteNav tone="dark" />
        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-16 sm:pb-24 sm:pt-28">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-sun-400">Explore India</p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl font-extrabold leading-[0.92] sm:text-7xl lg:text-[96px]">
            Thirty-six states. <span className="font-serif font-normal italic">A lifetime of next trips.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-cream-100/85">
            An editorial guide to where India could take you — by experience, by season, by budget and by state. Start with what you love; end up somewhere you never expected.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#browse" className="rounded-full bg-cream-50 px-6 py-3.5 font-semibold text-navy-900 hover:bg-white">Browse destinations</a>
            <FilterLink query="gems=1" className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3.5 font-semibold backdrop-blur hover:bg-white/20">
              <Sparkles className="size-4" /> Hidden gems
            </FilterLink>
          </div>
          <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-3 text-sm">
            {[
              [DESTINATIONS.length, "curated destinations"],
              [states.size, "states & UTs covered"],
              [gems, "hidden gems"],
            ].map(([n, l]) => (
              <div key={l as string}>
                <dt className="sr-only">{l}</dt>
                <dd><span className="font-display text-3xl font-extrabold">{n}</span> <span className="text-cream-100/70">{l}</span></dd>
              </div>
            ))}
          </dl>
          <PhotoCredit slug={HERO} className="mt-10 text-cream-100/55" />
        </div>
      </section>

      <ExploreForYou />

      {/* ── Explore by experience ── */}
      <section className="py-16 sm:py-24" aria-labelledby="by-exp">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunset-600">Explore by experience</p>
          <h2 id="by-exp" className="mt-2 max-w-2xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">What kind of trip is calling you?</h2>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {EXPERIENCES.map((e, i) => (
              <FilterLink
                key={e}
                query={`experience=${e}`}
                label={`${EXPERIENCE_META[e].label}: ${DESTINATIONS.filter((d) => d.experiences.includes(e)).length} destinations`}
                className={`group relative isolate block overflow-hidden rounded-[26px] text-white ${i === 0 ? "col-span-2 row-span-2 min-h-[320px] lg:min-h-[420px]" : "min-h-[180px] lg:min-h-[200px]"}`}
              >
                <DestinationImage slug={EXPERIENCE_COVER[e]} alt="" sizes={i === 0 ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"} className="transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute inset-x-4 bottom-4">
                  <p className={`font-display font-extrabold leading-tight ${i === 0 ? "text-4xl" : "text-xl"}`}>{EXPERIENCE_META[e].label}</p>
                  <p className="mt-1 text-sm text-white/80">{i === 0 ? EXPERIENCE_META[e].blurb + " " : ""}{DESTINATIONS.filter((d) => d.experiences.includes(e)).length} destinations</p>
                </div>
              </FilterLink>
            ))}
          </div>
        </div>
      </section>

      {/* ── Curated rails ── */}
      {rails.map((r, i) => (
        <section key={r.title} className={i % 2 === 0 ? "bg-white py-14" : "bg-cream-100 py-14"} aria-labelledby={`rail-${i}`}>
          <div className="mx-auto max-w-6xl px-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">{r.kicker}</p>
                <h2 id={`rail-${i}`} className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">{r.title}</h2>
              </div>
              {r.query && (
                <FilterLink query={r.query} className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-electric-600 hover:underline sm:inline-flex">
                  See all <ArrowRight className="size-4" />
                </FilterLink>
              )}
            </div>
            <div className="no-scrollbar -mx-5 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4">
              {r.items.map((d) => (
                <DestinationCard key={d.slug} d={d} size="sm" source={`rail_${r.query || "popular"}`} className="w-[78vw] max-w-[300px] shrink-0 snap-start" />
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* ── Explore by region & state ── */}
      <section className="bg-navy-950 py-16 text-cream-100 sm:py-24" aria-labelledby="by-region">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sun-400">Explore by state</p>
          <h2 id="by-region" className="mt-2 max-w-2xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">Seven regions, one country.</h2>
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {REGIONS.map((reg) => {
              const regStates = [...states].filter((s) => STATE_REGION[s] === reg).sort();
              return (
                <div key={reg} className="overflow-hidden rounded-[26px] bg-white/[0.04] ring-1 ring-white/10">
                  <FilterLink query={`region=${reg}`} className="group relative isolate block h-40">
                    <DestinationImage slug={REGION_COVER[reg]} alt="" sizes="(min-width:1024px) 33vw, 100vw" className="opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100" />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-transparent" />
                    <p className="absolute bottom-3 left-4 font-display text-2xl font-extrabold">{reg === "Islands" ? "The Islands" : `${reg} India`}</p>
                  </FilterLink>
                  <div className="p-4">
                    <p className="text-sm text-cream-200/70">{REGION_BLURB[reg]}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {regStates.map((s) => (
                        <FilterLink key={s} query={`state=${encodeURIComponent(s)}`} className="rounded-full bg-white/8 px-3 py-1 text-xs font-semibold text-cream-100 hover:bg-white/15">
                          {s} <span className="text-cream-200/50">{DESTINATIONS.filter((d) => d.state === s).length}</span>
                        </FilterLink>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <Link href="/map" className="mt-10 inline-flex items-center gap-2 rounded-full bg-cream-100 px-6 py-3 font-semibold text-navy-900 hover:bg-white">
            Track the states you&apos;ve explored <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* ── Campaigns teaser ── */}
      <section className="bg-cream-200/60 py-16" aria-labelledby="campaigns-teaser">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex items-end justify-between gap-4">
            <h2 id="campaigns-teaser" className="font-display text-3xl font-extrabold sm:text-4xl">Themed journeys</h2>
            <Link href="/campaigns" className="text-sm font-semibold text-electric-600 hover:underline">All campaigns</Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {CAMPAIGNS.slice(0, 3).map((c) => (
              <Link key={c.slug} href={`/campaigns/${c.slug}`} className="group relative isolate block min-h-56 overflow-hidden rounded-[26px] text-white">
                <DestinationImage slug={c.hero} alt="" sizes="(min-width:768px) 33vw, 100vw" className="transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-x-5 bottom-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">Demo campaign</p>
                  <p className="mt-1 font-display text-2xl font-extrabold leading-tight">{c.title}</p>
                  <p className="text-sm text-white/80">{c.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ExploreBrowser />
      <SiteFooter />
    </div>
  );
}
