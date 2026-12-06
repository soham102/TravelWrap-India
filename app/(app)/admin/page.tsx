"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/app-shell";
import { useAuth } from "@/components/providers";
import { Card, EmptyState, PageLoader, StatTile } from "@/components/ui/misc";
import { readLocalEvents } from "@/lib/analytics";
import { computeProductMetrics, type ProductMetrics, type Rate } from "@/lib/product-metrics";

interface Metrics {
  users: number;
  trips: number;
  usersWithWrapped: number;
  engaged: number;
  invitations: number;
  accepted: number;
  referred: number;
  events: Record<string, number>;
  daily: ({ date: string } & Record<string, number | string>)[];
  product?: ProductMetrics;
}

const LABELS: Record<string, string> = {
  landing_view: "Landing views",
  signup: "Signups",
  login: "Logins",
  onboarding_completed: "Onboarding completed",
  trip_created: "Trips created",
  wrapped_generated: "Wrapped generated",
  recap_completed: "Recaps completed",
  story_download: "Downloads",
  share_click: "Share clicks",
  public_view: "Public views",
  demo_view: "Demo views",
  recommendation_impression: "Rec. impressions",
  recommendation_click: "Rec. clicks",
  destination_view: "Destination views",
  explore_interaction: "Explore interactions",
  place_marked_visited: "Places marked visited",
  wishlist_add: "Wishlist adds",
  campaign_view: "Campaign views",
  campaign_share: "Campaign shares",
  return_visit: "Return visits",
  invite_sent: "Invite batches",
  referral_signup: "Referral signups",
  insights_view: "Insights views",
};

const BAR = "#257de0";

function localMetrics(): Metrics {
  const ev = readLocalEvents();
  const events: Record<string, number> = {};
  for (const k of Object.keys(LABELS)) events[k] = 0;
  for (const e of ev) events[e.name] = (events[e.name] ?? 0) + 1;
  const users = new Set(ev.filter((e) => e.name === "signup").map((e) => e.user_id ?? e.anon_id)).size;
  const usersWithWrapped = new Set(ev.filter((e) => e.name === "wrapped_generated").map((e) => e.user_id)).size;
  const engaged = new Set(ev.filter((e) => ["story_download", "share_click"].includes(e.name)).map((e) => e.user_id)).size;
  const days: Metrics["daily"] = [];
  for (let i = 13; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10);
    const row: Metrics["daily"][number] = { date };
    for (const e of ev) if (e.created_at.slice(0, 10) === date) row[e.name] = ((row[e.name] as number) ?? 0) + 1;
    days.push(row);
  }
  const invitations = ev.filter((e) => e.name === "invite_sent").reduce((s, e) => s + Number(e.props.count ?? 1), 0);
  const product = computeProductMetrics(ev.map((e) => ({ name: e.name, actor: e.user_id ?? e.anon_id ?? "" })));
  return { users, trips: events.trip_created, usersWithWrapped, engaged, invitations, accepted: 0, referred: 0, events, daily: days, product };
}

const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "—");
const ratePct = (r: Rate) => (r.value == null ? "—" : `${(r.value * 100).toFixed(r.value < 0.1 ? 1 : 0)}%`);

export default function AdminPage() {
  const { store } = useAuth();
  const [m, setM] = React.useState<Metrics | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [showTable, setShowTable] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      if (store.mode === "local") return setM(localMetrics());
      const token = await store.getAccessToken();
      const res = await fetch("/api/admin/metrics", { headers: { authorization: `Bearer ${token}` } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) setError(json.error ?? "Could not load metrics");
      else setM(json);
    })();
  }, [store]);

  if (error) return <EmptyState title="Analytics unavailable" body={error} />;
  if (!m) return <PageLoader label="Loading metrics…" />;

  const totals = Object.entries(LABELS).map(([k, label]) => ({ label, value: m.events[k] ?? 0 }));
  const daily = m.daily.map((d) => ({ date: d.date.slice(5), signups: Number(d.signup ?? 0), recaps: Number(d.wrapped_generated ?? 0) }));
  const p = m.product;
  const funnelMax = Math.max(1, ...(p?.funnel.map((f) => f.actors) ?? [1]));

  return (
    <div>
      <PageHeader
        eyebrow={store.mode === "local" ? "Local mode · this browser only" : "All users"}
        title="Product analytics"
        subtitle="Real counts from tracked events, only from people who allowed analytics. Nothing is estimated."
      />

      {p && (
        <>
          <Card className="mb-5 bg-navy-900 text-cream-50 ring-0">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sun-400">Key metric</p>
            <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
              <p className="font-display text-6xl font-extrabold tabular-nums">{ratePct(p.key)}</p>
              <div className="max-w-md pb-2">
                <p className="font-display text-lg font-bold">{p.key.label}</p>
                <p className="text-sm text-cream-50/70">
                  {p.key.numerator} of {p.key.denominator} recap viewers. {p.key.definition}.
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-cream-50/60">A recommendation click shows interest. It is not a booking or a confirmed visit.</p>
          </Card>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {p.primary.map((r) => (
              <div key={r.label} className="rounded-3xl bg-white p-4 ring-1 ring-navy-900/8" title={r.definition}>
                <p className="text-xs font-semibold text-muted">{r.label}</p>
                <p className="mt-1 font-display text-3xl font-extrabold tabular-nums">{ratePct(r)}</p>
                <p className="mt-1 text-xs text-muted">
                  {r.numerator} / {r.denominator} · {r.definition}
                </p>
              </div>
            ))}
          </div>

          <Card className="mt-5">
            <p className="font-display text-lg font-bold">Recap → exploration funnel</p>
            <p className="mb-4 text-xs text-muted">Distinct people at each stage, all time</p>
            <ol className="space-y-2.5">
              {p.funnel.map((f, i) => (
                <li key={f.stage} className="grid grid-cols-[minmax(0,11rem)_1fr_auto] items-center gap-3 text-sm">
                  <span className="truncate">{f.stage}</span>
                  <span className="h-3 overflow-hidden rounded-full bg-navy-900/5">
                    <span
                      className="block h-full rounded-full"
                      style={{ width: `${(f.actors / funnelMax) * 100}%`, background: ["#84b9f3", "#519ced", "#257de0", "#1b64be", "#0f4a96"][i] }}
                    />
                  </span>
                  <span className="tabular-nums text-ink/80">
                    {f.actors}
                    {i > 0 && <span className="ml-1 text-xs text-muted">({pct(f.actors, p.funnel[0].actors)})</span>}
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </>
      )}

      <p className="mt-8 mb-3 font-display text-xl font-bold">Growth</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatTile label="Real users" value={m.users} accent="navy" sub={`${m.trips} trips created`} />
        <StatTile label="Generated a Wrapped" value={pct(m.usersWithWrapped, m.users)} accent="electric" sub={`${m.usersWithWrapped} users`} />
        <StatTile label="Downloaded or shared" value={pct(m.engaged, m.users)} accent="sunset" sub={`${m.engaged} users`} />
        <StatTile label="Invitations sent" value={m.invitations} accent="jungle" sub={`${m.accepted} accepted`} />
        <StatTile label="Referral signups" value={m.referred} accent="navy" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-lg font-bold">Event totals</p>
              <p className="mb-3 text-xs text-muted">All time</p>
            </div>
            <button type="button" onClick={() => setShowTable((v) => !v)} className="rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-navy-900/15 hover:bg-navy-900/5">
              {showTable ? "Show chart" : "Show table"}
            </button>
          </div>
          {showTable ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted"><th className="py-1.5">Event</th><th className="py-1.5 text-right">Count</th></tr>
              </thead>
              <tbody>
                {totals.map((f) => (
                  <tr key={f.label} className="border-t border-navy-900/8"><td className="py-1.5">{f.label}</td><td className="py-1.5 text-right tabular-nums">{f.value}</td></tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ height: totals.length * 24 + 40 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={totals} layout="vertical" margin={{ left: 8, right: 16 }}>
                  <CartesianGrid horizontal={false} stroke="#0b102614" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "#636162" }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="label" width={140} interval={0} tick={{ fontSize: 11, fill: "#2a2929" }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: "#0b10260a" }} contentStyle={{ borderRadius: 12, border: "1px solid #0b102614" }} />
                  <Bar dataKey="value" name="Count" fill={BAR} radius={[0, 4, 4, 0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
        <Card>
          <p className="font-display text-lg font-bold">Recaps generated per day</p>
          <p className="mb-3 text-xs text-muted">Last 14 days · {daily.reduce((s, d) => s + d.signups, 0)} signups in the same period</p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily} margin={{ right: 8 }}>
                <CartesianGrid vertical={false} stroke="#0b102614" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#636162" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#636162" }} axisLine={false} tickLine={false} width={28} />
                <Tooltip cursor={{ fill: "#0b10260a" }} contentStyle={{ borderRadius: 12, border: "1px solid #0b102614" }} />
                <Bar dataKey="recaps" name="Recaps generated" fill={BAR} radius={[4, 4, 0, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
