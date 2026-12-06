"use client";

import { SlidersHorizontal, X } from "lucide-react";
import * as React from "react";
import { EmptyState } from "@/components/ui/misc";
import { track } from "@/lib/analytics";
import { DESTINATIONS } from "@/lib/tourism/destinations";
import { BUDGET_META, EXPERIENCE_META, MONTH_SHORT, REGION_BLURB, STATE_REGION } from "@/lib/tourism/meta";
import { BUDGETS, EXPERIENCES, REGIONS, type BudgetTier, type Experience, type Region } from "@/lib/tourism/types";
import { cn } from "@/lib/utils";
import { DestinationCard } from "./destination-card";

interface Filters {
  experience: Experience | null;
  budget: BudgetTier | null;
  month: number | null;
  region: Region | null;
  state: string | null;
  gems: boolean;
}

const EMPTY: Filters = { experience: null, budget: null, month: null, region: null, state: null, gems: false };
const STATES = Array.from(new Set(DESTINATIONS.map((d) => d.state))).sort();

function readUrl(): Filters {
  const q = new URLSearchParams(window.location.search);
  const exp = q.get("experience");
  const budget = q.get("budget");
  const month = Number(q.get("month"));
  const region = q.get("region");
  const state = q.get("state");
  return {
    experience: (EXPERIENCES as readonly string[]).includes(exp ?? "") ? (exp as Experience) : null,
    budget: (BUDGETS as readonly string[]).includes(budget ?? "") ? (budget as BudgetTier) : null,
    month: month >= 1 && month <= 12 ? month : null,
    region: (REGIONS as readonly string[]).includes(region ?? "") ? (region as Region) : null,
    state: state && STATES.includes(state) ? state : null,
    gems: q.get("gems") === "1",
  };
}

/** Filterable "browse everything" grid. Filters live in the URL so views are linkable from the map and campaigns. */
export function ExploreBrowser() {
  const [f, setF] = React.useState<Filters>(EMPTY);
  const ref = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const initial = readUrl();
    setF(initial);
    if (window.location.hash === "#browse" || Object.values(initial).some(Boolean)) ref.current?.scrollIntoView({ block: "start" });
    const onPop = () => setF(readUrl());
    window.addEventListener("popstate", onPop);
    window.addEventListener("tw:explore-filter", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("tw:explore-filter", onPop);
    };
  }, []);

  const update = (patch: Partial<Filters>) => {
    const next = { ...f, ...patch };
    if (patch.region !== undefined && patch.region !== f.region) next.state = null;
    setF(next);
    const q = new URLSearchParams();
    if (next.experience) q.set("experience", next.experience);
    if (next.budget) q.set("budget", next.budget);
    if (next.month) q.set("month", String(next.month));
    if (next.region) q.set("region", next.region);
    if (next.state) q.set("state", next.state);
    if (next.gems) q.set("gems", "1");
    window.history.replaceState(null, "", `${window.location.pathname}${q.size ? `?${q}` : ""}#browse`);
    track("explore_interaction", { action: "filter", ...Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, v ?? "any"])) });
  };

  const results = DESTINATIONS.filter(
    (d) =>
      (!f.experience || d.experiences.includes(f.experience)) &&
      (!f.budget || d.budget === f.budget) &&
      (!f.month || d.bestMonths.includes(f.month)) &&
      (!f.region || STATE_REGION[d.state] === f.region) &&
      (!f.state || d.state === f.state) &&
      (!f.gems || d.hiddenGem),
  );
  const active = Object.values(f).some(Boolean);
  const states = f.region ? STATES.filter((s) => STATE_REGION[s] === f.region) : STATES;

  return (
    <section id="browse" ref={ref} className="scroll-mt-4 bg-cream-100 py-16 sm:py-24" aria-labelledby="browse-title">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunset-600">Browse all</p>
            <h2 id="browse-title" className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">Find your kind of India</h2>
          </div>
          {active && (
            <button onClick={() => update(EMPTY)} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-muted hover:bg-navy-900/5 hover:text-ink">
              <X className="size-4" /> Clear filters
            </button>
          )}
        </div>

        <div className="mt-8 space-y-4 rounded-[28px] bg-white p-4 ring-1 ring-navy-900/8 sm:p-6">
          <FilterRow label="Experience">
            {EXPERIENCES.map((e) => (
              <Chip key={e} on={f.experience === e} onClick={() => update({ experience: f.experience === e ? null : e })} dot={EXPERIENCE_META[e].color}>
                {EXPERIENCE_META[e].label}
              </Chip>
            ))}
          </FilterRow>
          <FilterRow label="Budget">
            {BUDGETS.map((b) => (
              <Chip key={b} on={f.budget === b} onClick={() => update({ budget: f.budget === b ? null : b })} title={BUDGET_META[b].range}>
                {BUDGET_META[b].symbol} {BUDGET_META[b].label}
              </Chip>
            ))}
            <span className="self-center text-xs text-muted">Indicative bands only</span>
          </FilterRow>
          <FilterRow label="Travel month">
            {MONTH_SHORT.map((m, i) => (
              <Chip key={m} on={f.month === i + 1} onClick={() => update({ month: f.month === i + 1 ? null : i + 1 })}>
                {m}
              </Chip>
            ))}
          </FilterRow>
          <FilterRow label="Region">
            {REGIONS.map((r) => (
              <Chip key={r} on={f.region === r} onClick={() => update({ region: f.region === r ? null : r })} title={REGION_BLURB[r]}>
                {r}
              </Chip>
            ))}
          </FilterRow>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex items-center gap-3 text-sm font-semibold">
              <span className="w-28 shrink-0 text-xs font-bold uppercase tracking-[0.14em] text-muted">State / UT</span>
              <select
                value={f.state ?? ""}
                onChange={(e) => update({ state: e.target.value || null })}
                className="h-10 min-w-0 flex-1 rounded-full border-2 border-navy-900/10 bg-white px-4 text-sm font-semibold sm:w-72 sm:flex-none"
              >
                <option value="">All states & UTs</option>
                {states.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold sm:ml-4">
              <input type="checkbox" checked={f.gems} onChange={(e) => update({ gems: e.target.checked })} className="size-4 accent-sunset-500" />
              Hidden gems only
            </label>
          </div>
        </div>

        <p className="mt-6 flex items-center gap-2 text-sm text-muted" aria-live="polite">
          <SlidersHorizontal className="size-4" /> {results.length} {results.length === 1 ? "destination" : "destinations"}
          {f.month ? ` generally good in ${MONTH_SHORT[f.month - 1]}` : ""}
        </p>

        {results.length === 0 ? (
          <EmptyState className="mt-6" title="Nothing matches all of those yet" body="Try removing a filter — our catalogue is curated, not exhaustive." />
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((d) => (
              <DestinationCard key={d.slug} d={d} source="browse" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start" role="group" aria-label={label}>
      <span className="w-28 shrink-0 pt-2 text-xs font-bold uppercase tracking-[0.14em] text-muted">{label}</span>
      <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible">{children}</div>
    </div>
  );
}

function Chip({ on, onClick, children, dot, title }: { on: boolean; onClick: () => void; children: React.ReactNode; dot?: string; title?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      title={title}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition",
        on ? "border-navy-900 bg-navy-900 text-cream-50" : "border-navy-900/12 bg-cream-50 text-ink hover:border-navy-900/30",
      )}
    >
      {dot && <span className="size-2 rounded-full" style={{ background: dot }} />}
      {children}
    </button>
  );
}
