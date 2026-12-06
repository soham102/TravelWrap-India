import { AlertTriangle, ArrowLeft, CalendarDays, Clock, ExternalLink, Info, MapPin, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/brand";
import { DestinationActions } from "@/components/explore/destination-actions";
import { DestinationCard } from "@/components/explore/destination-card";
import { DestinationImage, PhotoCredit } from "@/components/explore/destination-image";
import { IndiaMapSvg } from "@/components/map/india-map-svg";
import { SiteNav } from "@/components/site-nav";
import { DESTINATIONS, getDestination, photoFor } from "@/lib/tourism/destinations";
import {
  BUDGET_DISCLAIMER,
  BUDGET_META,
  durationLabel,
  EXPERIENCE_META,
  MONTH_SHORT,
  officialLinks,
  SEASON_DISCLAIMER,
  STATE_REGION,
} from "@/lib/tourism/meta";
import { cn } from "@/lib/utils";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return DESTINATIONS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const d = getDestination(slug);
  if (!d) return { title: "Destination not found" };
  const photo = photoFor(slug);
  return {
    title: `${d.name}, ${d.state} — Explore India`,
    description: d.summary,
    openGraph: { title: `${d.name} · ${d.tagline}`, description: d.summary, images: photo ? [{ url: photo.src, width: photo.width, height: photo.height }] : undefined },
  };
}

export default async function DestinationPage({ params }: Params) {
  const { slug } = await params;
  const d = getDestination(slug);
  if (!d) notFound();

  const region = STATE_REGION[d.state];
  const sameState = DESTINATIONS.filter((x) => x.state === d.state && x.slug !== d.slug).slice(0, 3);
  const similar = DESTINATIONS.filter((x) => x.slug !== d.slug && x.state !== d.state && x.experiences[0] === d.experiences[0]).slice(0, 3);
  const links = officialLinks(d.state);

  return (
    <div className="min-h-screen bg-cream-100">
      {/* ── Hero ── */}
      <section className="relative isolate min-h-[78svh] overflow-hidden bg-navy-950 text-cream-50">
        <DestinationImage slug={d.slug} alt={`${d.name}, ${d.state}`} priority sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/80" />
        <SiteNav tone="dark" className="absolute inset-x-0 top-0" />
        <div className="relative mx-auto flex min-h-[78svh] max-w-6xl flex-col justify-end px-5 pb-10 pt-28 sm:pb-14">
          <Link href="/explore" className="mb-6 inline-flex w-fit items-center gap-1.5 rounded-full bg-black/30 px-3 py-1.5 text-xs font-semibold backdrop-blur hover:bg-black/40">
            <ArrowLeft className="size-3.5" /> Explore India
          </Link>
          <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-cream-100/85">
            <MapPin className="size-3.5" /> {d.state} · {region} India
            {d.hiddenGem && <span className="rounded-full bg-sun-400 px-2 py-0.5 tracking-wider text-navy-950">Hidden gem</span>}
          </p>
          <h1 className="mt-3 max-w-4xl font-display text-5xl font-extrabold leading-[0.92] sm:text-7xl lg:text-8xl">{d.name}</h1>
          <p className="mt-4 max-w-2xl font-serif text-2xl italic text-cream-100/90 sm:text-3xl">{d.tagline}</p>
          <div className="mt-7">
            <DestinationActions slug={d.slug} name={d.name} />
          </div>
          <PhotoCredit slug={d.slug} className="mt-6 text-cream-100/60" />
        </div>
      </section>

      {/* ── Quick facts ── */}
      <section aria-label="Quick facts" className="border-b border-navy-900/8 bg-white">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 divide-navy-900/8 px-5 md:grid-cols-4 md:divide-x">
          <Fact icon={<Clock />} label="Suggested duration" value={durationLabel(d.days)} />
          <Fact icon={<CalendarDays />} label="Generally best" value={d.season} />
          <Fact icon={<Wallet />} label="Indicative budget" value={`${BUDGET_META[d.budget].label} · ${BUDGET_META[d.budget].range.replace(" per person / day", "/day pp")}`} />
          <Fact
            icon={<span className="size-3 rounded-full" style={{ background: EXPERIENCE_META[d.experiences[0]].color }} />}
            label="Experience"
            value={d.experiences.map((e) => EXPERIENCE_META[e].short).join(" · ")}
          />
        </dl>
      </section>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-14 lg:grid-cols-[1.55fr_1fr] lg:py-20">
        <div className="min-w-0">
          {/* Overview */}
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunset-600">Overview</p>
          <p className="mt-4 font-serif text-[26px] leading-[1.3] text-ink sm:text-[30px]">{d.summary}</p>
          <p className="mt-5 text-lg leading-relaxed text-ink/80">{d.overview}</p>

          {/* Things to experience */}
          <h2 className="mt-14 font-display text-3xl font-extrabold">Things to experience</h2>
          <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {d.highlights.map((h, i) => (
              <li key={h} className="flex gap-4 rounded-3xl bg-white p-5 ring-1 ring-navy-900/8">
                <span className="font-display text-3xl font-extrabold leading-none text-sunset-500/80">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[15px] font-medium leading-snug">{h}</span>
              </li>
            ))}
          </ol>

          {/* Itinerary */}
          <h2 className="mt-14 font-display text-3xl font-extrabold">A suggested itinerary</h2>
          <p className="mt-1 text-sm text-muted">One way to spend {durationLabel(d.days)} — adapt it to your pace.</p>
          <ol className="relative mt-6 space-y-6 border-l-2 border-dashed border-navy-900/15 pl-7">
            {d.itinerary.map((day) => (
              <li key={day.title} className="relative">
                <span className="absolute -left-[37px] top-1 grid size-5 place-items-center rounded-full bg-navy-900 ring-4 ring-cream-100">
                  <span className="size-1.5 rounded-full bg-sun-400" />
                </span>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-electric-600">{day.title}</p>
                <p className="mt-1 text-[15px] leading-relaxed">{day.detail}</p>
              </li>
            ))}
          </ol>

          {/* Best time */}
          <h2 className="mt-14 font-display text-3xl font-extrabold">Best time to visit</h2>
          <div className="mt-5 grid grid-cols-6 gap-1.5 sm:grid-cols-12" role="list" aria-label="Months generally favourable to visit">
            {MONTH_SHORT.map((m, i) => {
              const good = d.bestMonths.includes(i + 1);
              return (
                <div
                  role="listitem"
                  key={m}
                  aria-label={`${m}: ${good ? "generally favourable" : "less ideal"}`}
                  className={cn("rounded-xl py-2.5 text-center text-xs font-bold", good ? "bg-jungle-500 text-white" : "bg-navy-900/6 text-muted")}
                >
                  {m}
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-sm text-ink/80">{d.seasonNote}</p>
          <p className="mt-1 flex items-start gap-1.5 text-xs text-muted"><Info className="mt-0.5 size-3.5 shrink-0" /> {SEASON_DISCLAIMER}</p>
        </div>

        {/* ── Sidebar ── */}
        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-[28px] bg-navy-950 p-5 text-cream-100">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunset-400">Where it is</p>
            <p className="mt-1 font-display text-xl font-bold">{d.state}</p>
            <p className="text-sm text-cream-200/70">{region} India · {d.lat.toFixed(2)}°N, {d.lng.toFixed(2)}°E</p>
            <IndiaMapSvg
              width={320}
              height={360}
              theme="night"
              visitedStates={[d.state]}
              points={[{ lat: d.lat, lng: d.lng, label: d.name }]}
              labels={1}
              markerSize={1.6}
              className="mx-auto mt-3 w-full max-w-[280px]"
            />
          </div>

          <div className="rounded-[28px] bg-white p-5 ring-1 ring-navy-900/8">
            <p className="font-display text-lg font-bold">Indicative budget</p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight">{BUDGET_META[d.budget].symbol} <span className="text-base font-semibold">{BUDGET_META[d.budget].label}</span></p>
            <p className="text-sm text-ink/80">{BUDGET_META[d.budget].range}</p>
            <p className="mt-2 text-xs text-muted">{BUDGET_DISCLAIMER}</p>
          </div>

          {d.permit && (
            <div className="flex gap-3 rounded-[28px] bg-sun-400/20 p-5 ring-1 ring-sun-400/50">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold">Before you go</p>
                <p className="mt-1 text-sm text-ink/80">{d.permit}</p>
              </div>
            </div>
          )}

          <div className="rounded-[28px] bg-white p-5 ring-1 ring-navy-900/8">
            <p className="font-display text-lg font-bold">Official tourism resources</p>
            <ul className="mt-3 space-y-2">
              {links.map((l) => (
                <li key={l.url}>
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-2xl bg-cream-100 px-4 py-3 text-sm font-semibold transition hover:bg-cream-200">
                    {l.label} <ExternalLink className="size-4 shrink-0 text-muted" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">External government websites. Always confirm timings, permits, fees and advisories there before travelling. Travel Wrapped is independent and not affiliated with these organisations.</p>
          </div>
        </aside>
      </main>

      {(sameState.length > 0 || similar.length > 0) && (
        <section className="border-t border-navy-900/8 bg-cream-200/60 py-16">
          <div className="mx-auto max-w-6xl px-5">
            {sameState.length > 0 && (
              <>
                <h2 className="font-display text-3xl font-extrabold">More in {d.state}</h2>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {sameState.map((x) => <DestinationCard key={x.slug} d={x} size="sm" source="same_state" />)}
                </div>
              </>
            )}
            {similar.length > 0 && (
              <>
                <h2 className={cn("font-display text-3xl font-extrabold", sameState.length > 0 && "mt-14")}>If you like {EXPERIENCE_META[d.experiences[0]].label.toLowerCase()}</h2>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {similar.map((x) => <DestinationCard key={x.slug} d={x} size="sm" source="similar" />)}
                </div>
              </>
            )}
          </div>
        </section>
      )}
      <SiteFooter />
    </div>
  );
}

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="py-5 md:px-5 first:md:pl-0">
      <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-muted [&_svg]:size-3.5">{icon} {label}</dt>
      <dd className="mt-1 text-[15px] font-semibold leading-snug">{value}</dd>
    </div>
  );
}
