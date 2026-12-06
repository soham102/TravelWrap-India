"use client";

import { geoMercator, geoPath } from "d3-geo";
import { ArrowRight, CheckCircle2, Circle, ExternalLink, MapPin, X } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { DestinationImage } from "@/components/explore/destination-image";
import { StatTile } from "@/components/ui/misc";
import { track } from "@/lib/analytics";
import { INDIA_GEO, resolveState, STATE_NAMES } from "@/lib/geo/india";
import { DESTINATIONS } from "@/lib/tourism/destinations";
import { EXPERIENCE_META, officialLinks, REGION_BLURB, STATE_REGION } from "@/lib/tourism/meta";
import { cityMatchesDestination, STATE_MARK, type VisitedCity } from "@/lib/tourism/recommend";
import { REGIONS } from "@/lib/tourism/types";
import { usePreferences } from "@/lib/tourism/use-preferences";
import { cn, plural } from "@/lib/utils";

const W = 520;
const H = 580;

/** All-time India exploration tracker. Only user-supplied data: logged trips + places marked visited. */
export function IndiaTracker({ cities }: { cities: VisitedCity[] }) {
  const { prefs, signedIn, toggleVisited } = usePreferences();
  const [selected, setSelected] = React.useState<string | null>(null);
  const [hover, setHover] = React.useState<string | null>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);

  const india = React.useMemo(() => cities.filter((c) => !c.country || c.country.toLowerCase() === "india"), [cities]);

  const { tripStates, tripPlacesByState } = React.useMemo(() => {
    const states = new Set<string>();
    const byState = new Map<string, string[]>();
    for (const c of india) {
      const s = resolveState({ state: c.state, country: "India", latitude: c.lat, longitude: c.lng });
      if (!s) continue;
      states.add(s);
      byState.set(s, [...(byState.get(s) ?? []), c.city]);
    }
    return { tripStates: states, tripPlacesByState: byState };
  }, [india]);

  /** slug → how we know it's visited */
  const visitedVia = React.useMemo(() => {
    const m = new Map<string, "trip" | "marked">();
    for (const d of DESTINATIONS) if (india.some((c) => cityMatchesDestination(c, d))) m.set(d.slug, "trip");
    for (const s of prefs.visitedPlaces) if (!s.startsWith(STATE_MARK) && !m.has(s)) m.set(s, "marked");
    return m;
  }, [india, prefs.visitedPlaces]);

  const visitedStates = React.useMemo(() => {
    const s = new Set(tripStates);
    for (const p of prefs.visitedPlaces) if (p.startsWith(STATE_MARK)) s.add(p.slice(STATE_MARK.length));
    for (const slug of visitedVia.keys()) {
      const d = DESTINATIONS.find((x) => x.slug === slug);
      if (d) s.add(d.state);
    }
    return s;
  }, [tripStates, visitedVia, prefs.visitedPlaces]);

  const regions = new Set([...visitedStates].map((s) => STATE_REGION[s]).filter(Boolean));
  const markedOnly = [...visitedVia.entries()].filter(([, v]) => v === "marked").length;
  const destinationsExplored = new Set(india.map((c) => c.city.toLowerCase())).size + markedOnly;
  const remaining = STATE_NAMES.filter((s) => !visitedStates.has(s));

  const { paths, project } = React.useMemo(() => {
    const projection = geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], INDIA_GEO);
    const gen = geoPath(projection);
    return {
      paths: INDIA_GEO.features.map((f) => ({ name: f.properties.ST_NM, d: gen(f) ?? "", c: gen.centroid(f) })),
      project: (lng: number, lat: number) => projection([lng, lat]) ?? [0, 0],
    };
  }, []);

  const select = (s: string) => {
    setSelected(s);
    track("explore_interaction", { action: "tracker_state", state: s, visited: visitedStates.has(s) });
    if (window.matchMedia("(max-width: 1023px)").matches) requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const stateDests = selected ? DESTINATIONS.filter((d) => d.state === selected) : [];

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="States & UTs visited" value={visitedStates.size} accent="sunset" sub={`of ${STATE_NAMES.length}`} />
        <StatTile label="Still to explore" value={remaining.length} accent="electric" sub={`${Math.round((visitedStates.size / STATE_NAMES.length) * 100)}% of India explored`} />
        <StatTile label="Indian destinations" value={destinationsExplored} accent="jungle" sub={markedOnly ? `incl. ${markedOnly} marked without a trip` : "from your trips"} />
        <StatTile label="Regions explored" value={`${regions.size}/7`} accent="navy" sub={regions.size ? [...regions].join(" · ") : "Start anywhere"} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* Map */}
        <div className="relative overflow-hidden rounded-[28px] bg-navy-950 p-3 sm:p-5">
          <div className="absolute left-5 top-4 z-10 flex flex-wrap gap-3 text-[11px] font-semibold text-cream-200/80">
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-sunset-500" /> Visited</span>
            <span className="flex items-center gap-1.5"><span className="size-3 rounded bg-navy-700 ring-1 ring-navy-500" /> Not yet</span>
            <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-sun-400" /> Curated destination</span>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto mt-6 w-full max-w-[560px] touch-manipulation" role="group" aria-label="Interactive map of India's states and union territories">
            {paths.map((p) => {
              const v = visitedStates.has(p.name);
              const sel = selected === p.name;
              return (
                <path
                  key={p.name}
                  d={p.d}
                  role="button"
                  tabIndex={0}
                  aria-label={`${p.name}: ${v ? "visited" : "not visited yet"}`}
                  aria-pressed={sel}
                  onClick={() => select(p.name)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      select(p.name);
                    }
                  }}
                  onMouseEnter={() => setHover(p.name)}
                  onMouseLeave={() => setHover(null)}
                  className="cursor-pointer outline-none transition-[fill] duration-300 focus-visible:stroke-sun-400"
                  fill={v ? (sel ? "#ff5c85" : "#ff3366") : sel ? "#4b2d85" : hover === p.name ? "#3a1f6e" : "#2a1650"}
                  stroke={sel ? "#ffcc00" : v ? "#ff9ab3" : "#4b2d85"}
                  strokeWidth={sel ? 2 : 0.7}
                  strokeLinejoin="round"
                />
              );
            })}
            {DESTINATIONS.map((d) => {
              const [x, y] = project(d.lng, d.lat);
              const v = visitedVia.has(d.slug);
              return <circle key={d.slug} cx={x} cy={y} r={v ? 3.6 : 2.6} fill={v ? "#a3e4e1" : "#ffcc00"} stroke="#1c0f38" strokeWidth={1} pointerEvents="none" opacity={selected && d.state !== selected ? 0.35 : 1} />;
            })}
            {(hover || selected) && (() => {
              const name = hover ?? selected!;
              const p = paths.find((x) => x.name === name);
              if (!p) return null;
              const [cx, cy] = p.c;
              const w = name.length * 6.6 + 18;
              return (
                <g pointerEvents="none">
                  <rect x={Math.min(W - w - 4, Math.max(4, cx - w / 2))} y={cy - 32} width={w} height={22} rx={11} fill="#faf7f3" />
                  <text x={Math.min(W - w / 2 - 4, Math.max(4 + w / 2, cx))} y={cy - 17} textAnchor="middle" fontSize={12} fontWeight={700} fill="#1c0f38" style={{ fontFamily: "var(--font-sans)" }}>{name}</text>
                </g>
              );
            })()}
          </svg>
          <p className="mt-1 text-center text-xs text-cream-200/50">Tap a state to see destinations there. Boundaries: Survey-of-India-aligned DataMeet data.</p>
        </div>

        {/* Panel */}
        <div ref={panelRef} className="scroll-mt-20">
          {selected ? (
            <div className="rounded-[28px] bg-white p-5 ring-1 ring-navy-900/8">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">{STATE_REGION[selected]} India</p>
                  <h3 className="font-display text-2xl font-extrabold">{selected}</h3>
                  <p className={cn("mt-1 inline-flex items-center gap-1.5 text-sm font-semibold", visitedStates.has(selected) ? "text-jungle-600" : "text-muted")}>
                    {visitedStates.has(selected) ? <CheckCircle2 className="size-4" /> : <Circle className="size-4" />}
                    {visitedStates.has(selected) ? "Visited" : "Not explored yet"}
                  </p>
                </div>
                <button onClick={() => setSelected(null)} className="rounded-full p-1.5 text-muted hover:bg-navy-900/5" aria-label="Close state panel"><X className="size-5" /></button>
              </div>

              {signedIn && !tripStates.has(selected) && (
                <button
                  onClick={() => void toggleVisited(`${STATE_MARK}${selected}`).catch(() => {})}
                  aria-pressed={prefs.visitedPlaces.includes(`${STATE_MARK}${selected}`)}
                  className={cn(
                    "mt-3 rounded-full px-4 py-2 text-sm font-semibold transition",
                    prefs.visitedPlaces.includes(`${STATE_MARK}${selected}`) ? "bg-jungle-500 text-white" : "bg-cream-100 text-ink hover:bg-cream-200",
                  )}
                >
                  {prefs.visitedPlaces.includes(`${STATE_MARK}${selected}`) ? `✓ I've been to ${selected}` : `I've been to ${selected}`}
                </button>
              )}

              {tripPlacesByState.get(selected)?.length ? (
                <p className="mt-3 text-sm text-ink/80">From your trips: <span className="font-semibold">{Array.from(new Set(tripPlacesByState.get(selected))).join(", ")}</span></p>
              ) : null}

              {stateDests.length > 0 ? (
                <ul className="mt-4 space-y-2.5">
                  {stateDests.map((d) => {
                    const via = visitedVia.get(d.slug);
                    return (
                      <li key={d.slug} className="flex items-center gap-3 rounded-2xl bg-cream-100 p-2 pr-3">
                        <Link href={`/explore/${d.slug}`} className="relative size-16 shrink-0 overflow-hidden rounded-xl" aria-label={`Open ${d.name}`}>
                          <DestinationImage slug={d.slug} alt="" sizes="64px" />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link href={`/explore/${d.slug}`} className="block truncate font-semibold hover:underline">{d.name}</Link>
                          <p className="truncate text-xs text-muted">{d.experiences.slice(0, 2).map((e) => EXPERIENCE_META[e].short).join(" · ")}{d.hiddenGem ? " · Hidden gem" : ""}</p>
                        </div>
                        {via === "trip" ? (
                          <span className="shrink-0 rounded-full bg-jungle-500/12 px-2.5 py-1 text-[11px] font-bold text-jungle-600" title="Matched from a trip you logged">From a trip</span>
                        ) : signedIn ? (
                          <button
                            onClick={() => void toggleVisited(d.slug).catch(() => {})}
                            aria-pressed={via === "marked"}
                            className={cn(
                              "shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition",
                              via === "marked" ? "bg-jungle-500 text-white" : "bg-white text-ink ring-1 ring-navy-900/15 hover:ring-navy-900/30",
                            )}
                          >
                            {via === "marked" ? "Visited ✓" : "Mark visited"}
                          </button>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 rounded-2xl bg-cream-100 p-4 text-sm text-muted">We haven&apos;t curated destinations for {selected} yet. The official resources below are a great place to start.</p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {stateDests.length > 0 && (
                  <Link href={`/explore?state=${encodeURIComponent(selected)}#browse`} className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-4 py-2 text-sm font-semibold text-cream-50">
                    Explore {selected} <ArrowRight className="size-4" />
                  </Link>
                )}
                {officialLinks(selected).slice(0, 1).map((l) => (
                  <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-4 py-2 text-sm font-semibold hover:bg-cream-200">
                    {l.label} <ExternalLink className="size-3.5" />
                  </a>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted">Marking a place as visited only updates your tracker — it doesn&apos;t create a trip or change your yearly Wrapped.</p>
            </div>
          ) : (
            <div className="rounded-[28px] bg-white p-5 ring-1 ring-navy-900/8">
              <p className="flex items-center gap-2 font-display text-lg font-bold"><MapPin className="size-5 text-sunset-500" /> Regions</p>
              <ul className="mt-3 space-y-2">
                {REGIONS.map((r) => {
                  const all = STATE_NAMES.filter((s) => STATE_REGION[s] === r);
                  const done = all.filter((s) => visitedStates.has(s)).length;
                  return (
                    <li key={r}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-semibold">{r === "Islands" ? "Islands" : `${r} India`}</span>
                        <span className="tabular-nums text-muted">{done}/{all.length}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-navy-900/8" title={REGION_BLURB[r]}>
                        <div className="h-full rounded-full bg-gradient-to-r from-sunset-500 to-electric-500" style={{ width: `${(done / all.length) * 100}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-5 font-display text-lg font-bold">States you haven&apos;t visited ({remaining.length})</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {remaining.map((s) => (
                  <button key={s} onClick={() => select(s)} className="rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold hover:bg-cream-200">
                    {s}
                  </button>
                ))}
                {remaining.length === 0 && <p className="text-sm text-jungle-600">You&apos;ve been everywhere. Legendary.</p>}
              </div>
              {visitedStates.size === 0 && (
                <p className="mt-4 rounded-2xl bg-sun-400/15 p-3 text-sm">
                  Your map is blank. <Link href="/trips/new" className="font-semibold underline">Add a trip</Link> or tap a state to mark places you&apos;ve been.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">
        {plural(visitedStates.size, "state")} counted from {plural(tripStates.size, "state")} in your trips{markedOnly ? ` plus ${plural(markedOnly, "place")} you marked` : ""}. Nothing is inferred from your location.
      </p>
    </div>
  );
}
