"use client";

import { AlertTriangle, ArrowLeft, Database, FlaskConical, Info, Lock, RotateCcw, ShieldCheck, Table2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Logo } from "@/components/brand";
import { useAuth } from "@/components/providers";
import { Spinner } from "@/components/ui/misc";
import { trackOnce } from "@/lib/analytics";
import { DESTINATIONS } from "@/lib/tourism/destinations";
import {
  EMPTY_FILTERS,
  INSIGHT_CATEGORIES,
  INSIGHT_STATES,
  SYNTHETIC_N,
  SYNTHETIC_RANGE,
  syntheticInsights,
  type InsightsData,
  type InsightsFilters,
} from "@/lib/tourism/insights";
import { CAMPAIGNS } from "@/lib/tourism/campaigns";
import { EXPERIENCE_META, MONTH_SHORT } from "@/lib/tourism/meta";
import type { Experience } from "@/lib/tourism/types";
import type { TravelCategory } from "@/lib/types";
import { cn, fmtNumber } from "@/lib/utils";

/* Chart tokens — validated single hue (slot 1) + ordinal ramp for the funnel. Text never wears series colour. */
const BAR = "#257de0";
const FUNNEL = ["#84b9f3", "#519ced", "#257de0", "#1b64be", "#0f4a96"];
const GRID = "#0b10260f";
const AXIS = { fontSize: 11, fill: "#636162" };
const LABEL = { fontSize: 11, fill: "#2a2929" };
const TIP = { borderRadius: 12, border: "1px solid #0b102614", boxShadow: "0 8px 24px rgba(0,0,0,.08)", fontSize: 12 };

type Source = "synthetic" | "platform";

export function InsightsDashboard() {
  const { store, user } = useAuth();
  const [source, setSource] = React.useState<Source>("synthetic");
  const [f, setF] = React.useState<InsightsFilters>(EMPTY_FILTERS);
  const [platform, setPlatform] = React.useState<{ data?: InsightsData; error?: string; loading: boolean }>({ loading: false });

  React.useEffect(() => trackOnce("insights_view", "insights", {}), []);

  const synthetic = React.useMemo(() => (source === "synthetic" ? syntheticInsights(f) : null), [source, f]);

  React.useEffect(() => {
    if (source !== "platform") return;
    let alive = true;
    setPlatform((p) => ({ ...p, loading: true, error: undefined }));
    void (async () => {
      if (store.mode === "local") {
        if (alive) setPlatform({ loading: false, error: "Platform data needs Supabase. In local mode, data stays in each visitor's browser and can't be aggregated." });
        return;
      }
      const token = await store.getAccessToken();
      const q = new URLSearchParams();
      for (const [k, v] of Object.entries(f)) if (v) q.set(k, v);
      const res = await fetch(`/api/insights?${q}`, { headers: token ? { authorization: `Bearer ${token}` } : {} }).catch(() => null);
      const json = res ? await res.json().catch(() => ({})) : { error: "Network error" };
      if (!alive) return;
      if (!res?.ok) setPlatform({ loading: false, error: json.error ?? "Could not load platform data" });
      else setPlatform({ loading: false, data: json as InsightsData });
    })();
    return () => {
      alive = false;
    };
  }, [source, f, store, user]);

  const data = source === "synthetic" ? synthetic : platform.data ?? null;
  const destOptions = DESTINATIONS.filter((d) => !f.state || d.state === f.state);
  const filtersOn = Object.values(f).some(Boolean);

  return (
    <div className="min-h-screen bg-[#f4f3f8] text-ink">
      {/* Header */}
      <header className="bg-navy-950 text-cream-100">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-5 py-4">
          <Logo light />
          <span className="hidden h-6 w-px bg-white/15 sm:block" />
          <p className="font-display text-lg font-bold">Tourism Insights</p>
          <span className="rounded-full bg-sun-400 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-navy-950">Prototype</span>
          <Link href="/india" className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-cream-200/80 hover:text-white">
            <ArrowLeft className="size-4" /> India Travel Wrapped
          </Link>
        </div>
        <div className="mx-auto max-w-7xl px-5 pb-8 pt-4">
          <h1 className="max-w-3xl font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            Understanding travel interest from voluntarily shared, anonymised data.
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-cream-200/70">
            A demonstration of how a tourism organisation could read aggregated platform signals — where participants travel, when, and which destinations they&apos;re curious about next.
            Not representative of national tourism statistics.
          </p>
          <div className="mt-6 inline-flex rounded-full bg-white/8 p-1" role="tablist" aria-label="Data source">
            {(
              [
                ["synthetic", "Synthetic demo data", FlaskConical],
                ["platform", "Platform data (admins)", Database],
              ] as const
            ).map(([k, l, Icon]) => (
              <button
                key={k}
                role="tab"
                aria-selected={source === k}
                onClick={() => setSource(k)}
                className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition", source === k ? "bg-cream-100 text-navy-900" : "text-cream-100/75 hover:text-white")}
              >
                <Icon className="size-4" /> {l}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Source banner — always visible */}
      <div className={cn("border-b", source === "synthetic" ? "border-amber-300 bg-amber-100" : "border-jungle-300 bg-jungle-300/30")}>
        <div className="mx-auto flex max-w-7xl items-start gap-2 px-5 py-3 text-sm">
          {source === "synthetic" ? (
            <>
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" />
              <p>
                <strong>Synthetic demo data.</strong> Generated by a fixed simulation of {fmtNumber(SYNTHETIC_N)} fictional participants ({SYNTHETIC_RANGE.from} to {SYNTHETIC_RANGE.to}) to illustrate the dashboard.
                These are <strong>not</strong> real travellers and <strong>not</strong> Indian tourism statistics.
              </p>
            </>
          ) : (
            <>
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-jungle-600" />
              <p>
                <strong>Platform data.</strong> Aggregated only from Travel Wrapped users who opted in to Tourism Insights
                {data ? <> — <strong>n = {fmtNumber(data.participants)}</strong> consenting participants</> : null}. Self-selected sample; not representative of all travellers. Groups under {data?.minK ?? 5} people are hidden.
              </p>
            </>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-5 py-6">
        {/* Filters — one row */}
        <div className="flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4 ring-1 ring-navy-900/8">
          <Select label="State" value={f.state ?? ""} onChange={(v) => setF({ ...f, state: v || null, destination: null })} options={INSIGHT_STATES.map((s) => [s, s])} all="All states" />
          <Select label="Destination" value={f.destination ?? ""} onChange={(v) => setF({ ...f, destination: v || null })} options={destOptions.map((d) => [d.slug, d.name])} all="All destinations" />
          <Select label="Travel category" value={f.category ?? ""} onChange={(v) => setF({ ...f, category: (v || null) as TravelCategory | null })} options={INSIGHT_CATEGORIES.map((c) => [c, c])} all="All categories" />
          <label className="text-xs font-semibold text-muted">
            From
            <input type="date" value={f.from ?? ""} onChange={(e) => setF({ ...f, from: e.target.value || null })} className="mt-1 block h-10 rounded-xl border border-navy-900/12 bg-white px-3 text-sm font-medium text-ink" />
          </label>
          <label className="text-xs font-semibold text-muted">
            To
            <input type="date" value={f.to ?? ""} min={f.from ?? undefined} onChange={(e) => setF({ ...f, to: e.target.value || null })} className="mt-1 block h-10 rounded-xl border border-navy-900/12 bg-white px-3 text-sm font-medium text-ink" />
          </label>
          {filtersOn && (
            <button onClick={() => setF(EMPTY_FILTERS)} className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-muted hover:bg-navy-900/5 hover:text-ink">
              <RotateCcw className="size-4" /> Reset
            </button>
          )}
        </div>

        {source === "platform" && platform.loading && (
          <div className="flex items-center justify-center gap-3 py-24 text-muted"><Spinner /> Loading aggregated platform data…</div>
        )}
        {source === "platform" && !platform.loading && platform.error && (
          <div className="mt-6 flex flex-col items-center rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-navy-900/8">
            <Lock className="size-8 text-muted" />
            <p className="mt-4 font-display text-xl font-bold">Platform data unavailable</p>
            <p className="mt-2 max-w-md text-sm text-muted">{platform.error}</p>
            {!user && <Link href="/login?next=/insights" className="mt-5 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-cream-50">Admin sign in</Link>}
            <button onClick={() => setSource("synthetic")} className="mt-3 text-sm font-semibold text-electric-600 hover:underline">View synthetic demo instead</button>
          </div>
        )}

        {data && !(source === "platform" && (platform.loading || platform.error)) && <Dashboard data={data} />}
      </main>
    </div>
  );
}

function Dashboard({ data }: { data: InsightsData }) {
  const ctr = data.recImpressions ? (data.recClickTotal / data.recImpressions) * 100 : null;
  const f0 = data.funnel[0]?.users ?? 0;
  const explored = data.funnel[data.funnel.length - 1]?.users ?? 0;
  const recapToExplore = f0 ? (explored / f0) * 100 : null;
  const monthData = data.months.map((m) => ({ name: MONTH_SHORT[m.month - 1], value: m.trips }));
  const campaignName = (slug: string) => CAMPAIGNS.find((c) => c.slug === slug)?.title ?? slug;
  const synthetic = data.source === "synthetic";

  return (
    <>
      <p className="mt-6 text-xs text-muted">
        Source: {synthetic ? "synthetic simulation (demo)" : "Travel Wrapped platform, consenting users"} · Sample size n = {fmtNumber(data.participants)} participants · {fmtNumber(data.trips)} trips in view
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Kpi label="Participating users" value={fmtNumber(data.participants)} sub={synthetic ? "fictional, in current filters" : "opted in to insights"} />
        <Kpi label="Travel recaps generated" value={fmtNumber(data.recaps)} />
        <Kpi label="Trips represented" value={fmtNumber(data.trips)} />
        <Kpi label="Recommendation CTR" value={ctr == null ? "—" : `${ctr.toFixed(1)}%`} sub={`${fmtNumber(data.recClickTotal)} clicks / ${fmtNumber(data.recImpressions)} impressions`} />
        <Kpi label="Recap → explored a destination" value={recapToExplore == null ? "—" : `${recapToExplore.toFixed(0)}%`} sub="Interest signal — not bookings or visits" highlight />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Most explored states" sub="Distinct participants with a trip in the state" rows={data.states.map((s) => ({ name: s.name, value: s.users }))} unit="participants" />
        <ChartCard title="Most explored destinations" sub="Distinct participants per destination" rows={data.destinations.map((d) => ({ name: d.name, value: d.users }))} unit="participants" />
        <ChartCard title="Travel season preferences" sub="Trips by start month" rows={monthData} unit="trips" vertical />
        <ChartCard title="Popular travel categories" sub="Trips by category" rows={data.categories.map((c) => ({ name: c.name, value: c.trips }))} unit="trips" />
        <ChartCard
          title="From recap to discovery"
          sub="People reaching each stage. Clicks show interest, not confirmed travel."
          rows={data.funnel.map((s) => ({ name: s.stage, value: s.users }))}
          unit="people"
          colors={FUNNEL}
          pctOfFirst
        />
        <ChartCard
          title="Emerging destination interest"
          sub={synthetic ? "Change in wishlist saves, second half vs first half of the period" : "Destinations most saved to wishlists"}
          rows={data.emerging.map((e) => ({ name: e.name, value: synthetic ? e.growth ?? 0 : e.users }))}
          unit={synthetic ? "% change" : "people"}
        />
        <ChartCard title="Destination recommendation clicks" sub="Clicks on personalised recommendations" rows={data.recClicks.map((r) => ({ name: r.name, value: r.clicks }))} unit="clicks" />
        <ChartCard title="Experiences participants want" sub="Stated travel interests" rows={data.interests.map((i) => ({ name: EXPERIENCE_META[i.name as Experience]?.label ?? i.name, value: i.users }))} unit="participants" />
        <ChartCard title="Campaign engagement" sub="Campaign page views (demo campaigns)" rows={data.campaignViews.map((c) => ({ name: campaignName(c.name), value: c.views }))} unit="views" />
        <Methodology data={data} />
      </div>
    </>
  );
}

function Kpi({ label, value, sub, highlight }: { label: string; value: string; sub?: string; highlight?: boolean }) {
  return (
    <div className={cn("rounded-2xl p-4 ring-1", highlight ? "bg-navy-950 text-cream-100 ring-navy-950" : "bg-white ring-navy-900/8")}>
      <p className={cn("text-xs font-semibold", highlight ? "text-cream-200/75" : "text-muted")}>{label}</p>
      <p className="mt-1 font-display text-3xl font-extrabold tabular-nums">{value}</p>
      {sub && <p className={cn("mt-0.5 text-[11px]", highlight ? "text-cream-200/60" : "text-muted")}>{sub}</p>}
    </div>
  );
}

function ChartCard({
  title,
  sub,
  rows,
  unit,
  vertical,
  colors,
  pctOfFirst,
}: {
  title: string;
  sub: string;
  rows: { name: string; value: number }[];
  unit: string;
  vertical?: boolean;
  colors?: string[];
  pctOfFirst?: boolean;
}) {
  const [table, setTable] = React.useState(false);
  const first = rows[0]?.value || 0;
  const empty = rows.length === 0 || rows.every((r) => r.value === 0);
  const height = vertical ? 260 : Math.max(180, rows.length * 30 + 30);
  const fmt = (v: number) => (unit === "% change" ? `${v > 0 ? "+" : ""}${v}%` : fmtNumber(v));

  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-navy-900/8" aria-label={title}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold">{title}</h2>
          <p className="text-xs text-muted">{sub}</p>
        </div>
        {!empty && (
          <button onClick={() => setTable((t) => !t)} aria-pressed={table} className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-navy-900/5 hover:text-ink">
            <Table2 className="size-3.5" /> {table ? "Chart" : "Table"}
          </button>
        )}
      </div>
      {empty ? (
        <p className="mt-4 rounded-xl bg-[#f4f3f8] p-4 text-sm text-muted">No groups large enough to show for these filters (groups under 5 people are hidden to protect privacy).</p>
      ) : table ? (
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-muted"><th className="py-1 font-semibold">Item</th><th className="py-1 text-right font-semibold">{unit}</th>{pctOfFirst && <th className="py-1 text-right font-semibold">% of first</th>}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-navy-900/6"><td className="py-1.5">{r.name}</td><td className="py-1.5 text-right tabular-nums">{fmt(r.value)}</td>{pctOfFirst && <td className="py-1.5 text-right tabular-nums">{first ? Math.round((r.value / first) * 100) : 0}%</td>}</tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="mt-3" style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            {vertical ? (
              <BarChart data={rows} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={GRID} />
                <XAxis dataKey="name" tick={AXIS} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} width={36} />
                <Tooltip cursor={{ fill: "#0b10260a" }} contentStyle={TIP} formatter={(v) => [fmt(Number(v)), unit]} />
                <Bar dataKey="value" fill={BAR} radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            ) : (
              <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 48, left: 0, bottom: 0 }} barCategoryGap={8}>
                <CartesianGrid horizontal={false} stroke={GRID} />
                <XAxis type="number" allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={150} tick={LABEL} axisLine={false} tickLine={false} interval={0} />
                <Tooltip
                  cursor={{ fill: "#0b10260a" }}
                  contentStyle={TIP}
                  formatter={(v) => [pctOfFirst && first ? `${fmt(Number(v))} (${Math.round((Number(v) / first) * 100)}%)` : fmt(Number(v)), unit]}
                />
                <Bar
                  dataKey="value"
                  fill={BAR}
                  radius={[0, 4, 4, 0]}
                  barSize={14}
                  label={{ position: "right", fontSize: 11, fill: "#636162", formatter: (v: unknown) => (pctOfFirst && first ? `${Math.round((Number(v) / first) * 100)}%` : fmt(Number(v))) }}
                >
                  {colors && rows.map((r, i) => <Cell key={r.name} fill={colors[i % colors.length]} />)}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

function Methodology({ data }: { data: InsightsData }) {
  const synthetic = data.source === "synthetic";
  return (
    <section className="rounded-2xl bg-navy-950 p-5 text-cream-100" aria-label="Methodology and privacy">
      <h2 className="flex items-center gap-2 font-display text-base font-bold"><Info className="size-4" /> Methodology & privacy</h2>
      <ul className="mt-3 space-y-2 text-sm text-cream-200/80">
        <li><strong className="text-cream-100">Source:</strong> {synthetic ? "a seeded simulation of fictional participants, built only to demonstrate the dashboard." : "trips and preferences from users who explicitly opted in, plus anonymous product events from visitors who allowed analytics."}</li>
        <li><strong className="text-cream-100">Sample:</strong> n = {fmtNumber(data.participants)}. Self-selected platform users — never representative of national tourism data.</li>
        <li><strong className="text-cream-100">Privacy:</strong> aggregate counts only; any group under {data.minK} people is suppressed. No names, emails, notes, photos or exact itineraries are exposed.</li>
        <li><strong className="text-cream-100">Interpretation:</strong> recommendation clicks and destination views indicate interest — not bookings or confirmed visits.</li>
        <li><strong className="text-cream-100">Separation:</strong> this dashboard is separate from the traveller experience; platform data is restricted to authorised admins.</li>
      </ul>
    </section>
  );
}

function Select({ label, value, onChange, options, all }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][]; all: string }) {
  return (
    <label className="min-w-0 text-xs font-semibold text-muted">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 block h-10 w-44 max-w-full rounded-xl border border-navy-900/12 bg-white px-3 text-sm font-medium text-ink">
        <option value="">{all}</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </label>
  );
}
