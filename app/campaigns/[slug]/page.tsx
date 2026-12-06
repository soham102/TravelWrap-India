import { ArrowLeft, ArrowRight, Info, Lightbulb } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/brand";
import { CampaignProgress, CampaignShare, CampaignViewTracker } from "@/components/explore/campaign-client";
import { DestinationCard } from "@/components/explore/destination-card";
import { DestinationImage, PhotoCredit } from "@/components/explore/destination-image";
import { IndiaMapSvg } from "@/components/map/india-map-svg";
import { SiteNav } from "@/components/site-nav";
import { CAMPAIGN_DISCLAIMER, CAMPAIGNS, getCampaign } from "@/lib/tourism/campaigns";
import { getDestination, photoFor } from "@/lib/tourism/destinations";
import type { TourismDestination } from "@/lib/tourism/types";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return CAMPAIGNS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const c = getCampaign(slug);
  if (!c) return { title: "Campaign not found" };
  const photo = photoFor(c.hero);
  return {
    title: `${c.title} — demo campaign`,
    description: c.description,
    openGraph: { title: c.title, description: c.tagline, images: photo ? [{ url: photo.src }] : undefined },
  };
}

export default async function CampaignPage({ params }: Params) {
  const { slug } = await params;
  const c = getCampaign(slug);
  if (!c) notFound();
  const dests = c.destinations.map(getDestination).filter((d): d is TourismDestination => Boolean(d));
  const states = Array.from(new Set(dests.map((d) => d.state)));
  const others = CAMPAIGNS.filter((x) => x.slug !== c.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-cream-100">
      <CampaignViewTracker slug={c.slug} />
      {/* Banner */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        <DestinationImage slug={c.hero} alt="" priority sizes="100vw" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(115deg, ${c.accent}ee 0%, ${c.accent}99 35%, rgba(0,0,0,.25) 70%, rgba(0,0,0,.55) 100%)` }} />
        <SiteNav tone="dark" />
        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-end gap-10 px-5 pb-14 pt-10 sm:pb-20 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <Link href="/campaigns" className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1.5 text-xs font-semibold backdrop-blur hover:bg-black/35">
              <ArrowLeft className="size-3.5" /> All campaigns
            </Link>
            <p className="mt-8 inline-block rounded-full border border-white/30 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em]">Demonstration campaign</p>
            <h1 className="mt-4 font-display text-5xl font-extrabold leading-[0.92] sm:text-7xl">{c.title}</h1>
            <p className="mt-4 max-w-xl font-serif text-2xl italic text-white/90 sm:text-3xl">{c.kicker}</p>
            <p className="mt-4 max-w-xl text-white/85">{c.description}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#destinations" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-navy-900 hover:bg-cream-50">
                Explore the destinations <ArrowRight className="size-4" />
              </a>
              <span className="self-center text-sm font-bold text-white/80">{c.hashtag}</span>
            </div>
          </div>
          <CampaignProgress slugs={c.destinations} title={c.title} />
        </div>
        <PhotoCredit slug={c.hero} className="relative mx-auto max-w-6xl px-5 pb-4 text-white/55" />
      </section>

      {/* Story + map */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-16 lg:grid-cols-[1.3fr_1fr] lg:py-20">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: c.accent }}>The journey</p>
          <p className="mt-3 font-serif text-3xl leading-snug">{c.tagline}</p>
          {c.story.map((p) => (
            <p key={p} className="mt-4 text-lg leading-relaxed text-ink/80">{p}</p>
          ))}
          <div className="mt-8">
            <CampaignShare slug={c.slug} title={c.title} hashtag={c.hashtag} />
          </div>
        </div>
        <div className="rounded-[28px] bg-navy-950 p-5 text-cream-100">
          <p className="font-display text-lg font-bold">{dests.length} destinations · {states.length} {states.length === 1 ? "state" : "states"}</p>
          <IndiaMapSvg
            width={340}
            height={380}
            theme="night"
            visitedStates={states}
            points={dests.map((d, i) => ({ lat: d.lat, lng: d.lng, label: d.name, group: i }))}
            labels={6}
            interactive
            className="mx-auto mt-2 w-full max-w-[320px]"
          />
        </div>
      </section>

      {/* Featured destinations */}
      <section id="destinations" className="scroll-mt-6 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-display text-4xl font-extrabold">Featured destinations</h2>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dests.map((d, i) => (
              <DestinationCard key={d.slug} d={d} source={`campaign_${c.slug}`} priority={i < 3} />
            ))}
          </div>
        </div>
      </section>

      {/* Inspiration */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="flex items-center gap-2 font-display text-3xl font-extrabold"><Lightbulb className="size-7" style={{ color: c.accent }} /> Travel inspiration</h2>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {c.inspiration.map((t) => (
            <div key={t.title} className="rounded-[24px] bg-white p-6 ring-1 ring-navy-900/8">
              <p className="font-display text-xl font-bold">{t.title}</p>
              <p className="mt-2 text-sm text-ink/80">{t.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 flex items-start gap-2 text-sm text-muted"><Info className="mt-0.5 size-4 shrink-0" /> {CAMPAIGN_DISCLAIMER}</p>
      </section>

      <section className="bg-cream-200/60 py-14">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="font-display text-2xl font-extrabold">More campaigns</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {others.map((o) => (
              <Link key={o.slug} href={`/campaigns/${o.slug}`} className="group relative isolate block min-h-48 overflow-hidden rounded-[24px] text-white">
                <DestinationImage slug={o.hero} alt="" sizes="(min-width:768px) 33vw, 100vw" className="transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <p className="absolute inset-x-5 bottom-4 font-display text-xl font-extrabold">{o.title}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
