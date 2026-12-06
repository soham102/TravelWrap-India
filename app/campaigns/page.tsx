import { ArrowRight, Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/brand";
import { DestinationImage } from "@/components/explore/destination-image";
import { SiteNav } from "@/components/site-nav";
import { CAMPAIGN_DISCLAIMER, CAMPAIGNS } from "@/lib/tourism/campaigns";

export const metadata: Metadata = {
  title: "Destination campaigns",
  description: "Demonstration destination campaigns — themed journeys that inspire travellers to discover more of India.",
};

export default function CampaignsPage() {
  const [lead, ...rest] = CAMPAIGNS;
  return (
    <div className="min-h-screen bg-cream-100">
      <SiteNav />
      <main className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunset-600">Destination campaigns</p>
        <h1 className="mt-2 max-w-3xl font-display text-5xl font-extrabold leading-[0.95] sm:text-6xl">
          Themed journeys that move people <span className="font-serif font-normal italic">somewhere new.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Each campaign bundles destinations, travel inspiration and shareable progress — the format a tourism organisation could use to promote a region, a theme or a season.
        </p>
        <p className="mt-4 flex max-w-2xl items-start gap-2 rounded-2xl bg-sun-400/20 px-4 py-3 text-sm text-ink/85">
          <Info className="mt-0.5 size-4 shrink-0" /> {CAMPAIGN_DISCLAIMER}
        </p>

        <Link href={`/campaigns/${lead.slug}`} className="group relative isolate mt-10 block min-h-[420px] overflow-hidden rounded-[32px] text-white">
          <DestinationImage slug={lead.hero} alt="" priority sizes="(min-width:1152px) 1152px, 100vw" className="transition duration-700 group-hover:scale-[1.03]" />
          <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/30 to-transparent" />
          <div className="absolute inset-x-6 bottom-6 max-w-2xl sm:inset-x-10 sm:bottom-10">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/75">Featured · Demo campaign</p>
            <p className="mt-2 font-display text-4xl font-extrabold leading-tight sm:text-6xl">{lead.title}</p>
            <p className="mt-2 font-serif text-2xl italic text-white/90">{lead.kicker}</p>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-navy-900">
              Open campaign <ArrowRight className="size-4 transition group-hover:translate-x-1" />
            </span>
          </div>
        </Link>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          {rest.map((c) => (
            <Link key={c.slug} href={`/campaigns/${c.slug}`} className="group relative isolate block min-h-[300px] overflow-hidden rounded-[28px] text-white">
              <DestinationImage slug={c.hero} alt="" sizes="(min-width:768px) 50vw, 100vw" className="transition duration-700 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute inset-x-6 bottom-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">{c.destinations.length} destinations · Demo</p>
                <p className="mt-1 font-display text-3xl font-extrabold leading-tight">{c.title}</p>
                <p className="mt-1 text-sm text-white/80">{c.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
