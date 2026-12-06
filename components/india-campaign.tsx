"use client";

import { motion } from "framer-motion";
import { ArrowRight, BarChart3, Compass, Info, Megaphone, Repeat, Share2, ShieldCheck, Sparkles, Users } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { SiteFooter } from "@/components/brand";
import { DestinationCard } from "@/components/explore/destination-card";
import { DestinationImage, PhotoCredit } from "@/components/explore/destination-image";
import { NextAdventure } from "@/components/explore/next-adventure";
import { SiteNav } from "@/components/site-nav";
import { ScaledFrame } from "@/components/story/formats";
import { AnimateCtx } from "@/components/story/primitives";
import { MapSlide, NumbersSlide, PersonalitySlide } from "@/components/story/slides";
import { buttonVariants } from "@/components/ui/button";
import { trackOnce } from "@/lib/analytics";
import { CAMPAIGNS } from "@/lib/tourism/campaigns";
import { DESTINATIONS } from "@/lib/tourism/destinations";
import { EMPTY_FILTERS, syntheticInsights } from "@/lib/tourism/insights";
import { MONTH_SHORT } from "@/lib/tourism/meta";
import { cn, fmtNumber } from "@/lib/utils";
import { computeWrapped } from "@/lib/wrapped/compute";
import { sampleTrips } from "@/lib/wrapped/sample";

const MOSAIC = ["sohra-cherrapunji", "hampi", "spiti-valley", "varanasi", "kutch", "swaraj-dweep"];
const GEMS = ["ziro", "orchha", "gandikota", "loktak-lake", "lonar", "chettinad"];

export function IndiaCampaign() {
  const demo = React.useMemo(() => computeWrapped(sampleTrips(2026), 2026, "Aanya"), []);
  const illus = React.useMemo(() => syntheticInsights(EMPTY_FILTERS), []);
  const gems = GEMS.map((s) => DESTINATIONS.find((d) => d.slug === s)!).filter(Boolean);

  React.useEffect(() => trackOnce("campaign_view", "india-travel-wrapped", { campaign: "india-travel-wrapped" }), []);

  const peak = [...illus.months].sort((a, b) => b.trips - a.trips)[0];
  const f = illus.funnel;
  const conv = f[0]?.users ? Math.round((f[f.length - 1].users / f[0].users) * 100) : 0;

  return (
    <div className="overflow-x-hidden bg-cream-100">
      {/* ── Hero ── */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-cream-50">
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-2 opacity-55">
          {MOSAIC.map((s, i) => (
            <div key={s} className="relative">
              <DestinationImage slug={s} alt="" sizes="33vw" priority={i < 3} />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/85 via-navy-950/70 to-navy-950" />
        <SiteNav tone="dark" />
        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-14 text-center sm:pb-28 sm:pt-24">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-sun-400">
            <Sparkles className="size-3.5" /> A campaign concept
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mx-auto mt-6 max-w-5xl font-display text-6xl font-extrabold leading-[0.9] sm:text-8xl lg:text-[120px]">
            India Travel <span className="font-serif font-normal italic text-sun-400">Wrapped</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mx-auto mt-6 max-w-2xl font-serif text-3xl italic text-cream-100/90 sm:text-4xl">
            How India Travels. Where India Goes Next.
          </motion.p>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mx-auto mt-5 max-w-2xl text-lg text-cream-200/80">
            A nationwide recap moment that turns millions of personal journeys into shareable stories — and turns every story into a reason to discover somewhere new in India.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className={buttonVariants({ size: "lg" })}>Create my Travel Wrapped <ArrowRight /></Link>
            <a href="#for-organisations" className={buttonVariants({ size: "lg", variant: "glass" })}>For tourism organisations</a>
          </motion.div>
          <p className="mx-auto mt-8 max-w-xl text-xs text-cream-200/50">
            A demonstration by Travel Wrapped, an independent platform. Not an official Government of India campaign; no partnership or endorsement by the Ministry of Tourism or any state tourism board is implied.
          </p>
        </div>
      </section>

      {/* ── Three things ── */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunset-600">The idea in three parts</p>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              { n: "01", icon: Sparkles, t: "Personal storytelling", b: "Travellers turn their year into a Spotify Wrapped-style story — real stats, their India map and a travel personality. Built only from what they choose to enter." },
              { n: "02", icon: Compass, t: "Discovery of the lesser-known", b: "Every recap ends with “Your next adventure awaits”: Indian destinations they haven't visited, matched to how they travel — with a deliberate lift for hidden gems." },
              { n: "03", icon: BarChart3, t: "Measurable campaigns", b: "Themed campaigns and featured destinations, with consent-based, aggregated insight into interest, seasonality and engagement — not guesswork." },
            ].map((x, i) => (
              <motion.div key={x.n} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="rounded-[28px] bg-white p-7 ring-1 ring-navy-900/8">
                <div className="flex items-center justify-between">
                  <x.icon className="size-7 text-sunset-500" />
                  <span className="font-display text-4xl font-extrabold text-navy-900/10">{x.n}</span>
                </div>
                <h2 className="mt-6 font-display text-2xl font-extrabold">{x.t}</h2>
                <p className="mt-2 text-ink/75">{x.b}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Personal recap examples ── */}
      <section className="bg-navy-900 py-16 text-cream-100 sm:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunset-400">Personal travel recaps</p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-tight sm:text-5xl">Every journey tells a story.</h2>
            <p className="mt-4 max-w-md text-cream-200/75">A sample recap built from 8 example trips. Each slide is designed to be screenshotted, posted and talked about — the share is what brings the next traveller in.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/demo" className={buttonVariants({ variant: "light" })}>Open the sample Wrapped <ArrowRight /></Link>
              <Link href="/demo/journey" className={buttonVariants({ variant: "glass" })}>Watch a sample journey</Link>
            </div>
          </div>
          <div className="flex justify-center gap-3 sm:gap-4">
            {[NumbersSlide, MapSlide, PersonalitySlide].map((C, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className={cn("w-[31%] max-w-[200px] overflow-hidden rounded-[18px] shadow-2xl ring-1 ring-white/10", ["-rotate-3", "translate-y-4", "rotate-3"][i])}>
                <AnimateCtx.Provider value={false}>
                  <ScaledFrame w={360} h={640}>
                    <C s={demo} />
                  </ScaledFrame>
                </AnimateCtx.Provider>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Discovery experience ── */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric-600">Destination discovery</p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-tight sm:text-5xl">Every story inspires a new journey.</h2>
            <p className="mt-3 text-muted">This is what the sample traveller sees at the end of their recap: places they haven&apos;t been, with the reasons spelled out.</p>
          </div>
          <NextAdventure cities={demo.cities} personality={demo.personality} topCategory={demo.topCategory} source="india_campaign" usePrefs={false} limit={3} title="Your Next Adventure Awaits." intro="Recommendations for the sample traveller — Goa, Rajasthan and the Himalayas already explored." />
        </div>
      </section>

      {/* ── Hidden gems ── */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-jungle-600">Lesser-known India</p>
              <h2 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">Spread the journeys around.</h2>
              <p className="mt-2 max-w-xl text-muted">Recommendations give hidden gems a measured boost — so interest flows beyond the busiest destinations.</p>
            </div>
            <Link href="/explore?gems=1#browse" className="text-sm font-semibold text-electric-600 hover:underline">All hidden gems →</Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {gems.map((d) => <DestinationCard key={d.slug} d={d} source="india_campaign_gems" size="sm" />)}
          </div>
        </div>
      </section>

      {/* ── Illustrative highlights ── */}
      <section className="bg-navy-950 py-16 text-cream-100 sm:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sun-400">India travel highlights — what a campaign could reveal</p>
          <h2 className="mt-2 max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">How India travels, seen through shared stories.</h2>
          <p className="mt-4 inline-flex max-w-3xl items-start gap-2 rounded-2xl border border-amber-300/40 bg-amber-300/10 px-4 py-3 text-sm text-amber-100">
            <Info className="mt-0.5 size-4 shrink-0" />
            Illustrative only — every figure in this section comes from a synthetic simulation of {fmtNumber(illus.participants)} fictional participants. These are not real travellers and not Indian tourism statistics.
          </p>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { k: illus.states[0]?.name ?? "—", l: "Most explored state", s: "in the demo dataset" },
              { k: peak ? MONTH_SHORT[peak.month - 1] : "—", l: "Peak travel month", s: "by trip start date" },
              { k: illus.emerging[0]?.name ?? "—", l: "Fastest-rising wishlist destination", s: "second half vs first half" },
              { k: `${conv}%`, l: "Recap → explored a destination", s: "interest, not bookings" },
            ].map((x) => (
              <div key={x.l} className="rounded-[24px] bg-white/[0.05] p-6 ring-1 ring-white/10">
                <p className="font-display text-3xl font-extrabold leading-tight">{x.k}</p>
                <p className="mt-2 font-semibold">{x.l}</p>
                <p className="text-xs text-cream-200/55">{x.s} · illustrative</p>
              </div>
            ))}
          </div>
          <Link href="/insights" className={buttonVariants({ variant: "light", className: "mt-8" })}>Open the Tourism Insights prototype <ArrowRight /></Link>
        </div>
      </section>

      {/* ── The loop ── */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunset-600">How it encourages domestic tourism</p>
          <h2 className="mt-2 max-w-3xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">A loop, not a one-off ad.</h2>
          <ol className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { icon: Sparkles, t: "Recap", b: "A traveller builds their year in travel." },
              { icon: Share2, t: "Share", b: "Story cards spread on WhatsApp and Instagram." },
              { icon: Users, t: "Join", b: "Friends create their own — and compare maps." },
              { icon: Compass, t: "Discover", b: "Each recap ends with places they haven't been." },
              { icon: Repeat, t: "Explore", b: "They plan, travel, and next year's story is bigger." },
            ].map((x, i) => (
              <li key={x.t} className="relative rounded-[24px] bg-white p-5 ring-1 ring-navy-900/8">
                <span className="text-xs font-bold text-muted">Step {i + 1}</span>
                <x.icon className="mt-3 size-6 text-electric-600" />
                <p className="mt-3 font-display text-xl font-extrabold">{x.t}</p>
                <p className="mt-1 text-sm text-ink/75">{x.b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── For organisations ── */}
      <section id="for-organisations" className="scroll-mt-6 bg-cream-200/70 py-16 sm:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-electric-600">For tourism organisations</p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-tight sm:text-5xl">Run destination campaigns people actually share.</h2>
            <p className="mt-4 text-ink/75">
              Ministries, state tourism boards, destination managers and travel partners could use the platform to promote a region, a theme or a season — and measure what happens.
            </p>
            <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-navy-900/8">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-jungle-600" />
              <p className="text-sm text-ink/80">Privacy by design: insights use only data travellers opt in to share, aggregated with small groups suppressed. No personal data is ever exposed to partners.</p>
            </div>
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { icon: Megaphone, t: "Themed campaigns", b: "Curated journeys like Discover Northeast India, with banners, featured destinations and shareable progress.", href: "/campaigns" },
              { icon: Compass, t: "Featured destinations", b: "Editorial destination pages linking to official tourism resources.", href: "/explore" },
              { icon: BarChart3, t: "Measurable engagement", b: "Recap completion, recommendation CTR, destination exploration and campaign shares.", href: "/insights" },
              { icon: Users, t: "Interest signals", b: "Which destinations people save, when they like to travel, which experiences they want.", href: "/insights" },
            ].map((x) => (
              <li key={x.t}>
                <Link href={x.href} className="flex h-full flex-col rounded-[24px] bg-white p-5 ring-1 ring-navy-900/8 transition hover:ring-navy-900/25">
                  <x.icon className="size-6 text-sunset-500" />
                  <p className="mt-3 font-display text-lg font-bold">{x.t}</p>
                  <p className="mt-1 text-sm text-ink/75">{x.b}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="mx-auto mt-12 max-w-6xl px-5">
          <p className="font-display text-xl font-bold">Example campaigns</p>
          <div className="no-scrollbar -mx-5 mt-4 flex gap-4 overflow-x-auto px-5 pb-2">
            {CAMPAIGNS.map((c) => (
              <Link key={c.slug} href={`/campaigns/${c.slug}`} className="group relative isolate block h-56 w-72 shrink-0 overflow-hidden rounded-[24px] text-white">
                <DestinationImage slug={c.hero} alt="" sizes="288px" className="transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute inset-x-4 bottom-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">Demo</p>
                  <p className="font-display text-xl font-extrabold leading-tight">{c.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-sunset-500 py-16 text-center sm:py-20">
        <div className="mx-auto max-w-3xl px-5">
          <p className="font-display text-4xl font-extrabold leading-tight text-navy-950 sm:text-6xl">Every journey tells a story.</p>
          <p className="mt-2 font-serif text-2xl italic text-cream-50 sm:text-3xl">Every story inspires a new journey.</p>
          <Link href="/signup" className={buttonVariants({ size: "lg", variant: "dark", className: "mt-8" })}>Create my Travel Wrapped <ArrowRight /></Link>
        </div>
      </section>
      <div className="bg-navy-950 px-5 py-4 text-cream-200/50">
        <p className="mx-auto max-w-6xl text-[11px] font-semibold">Hero photographs</p>
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-x-6 sm:grid-cols-2">
          {MOSAIC.map((s) => <PhotoCredit key={s} slug={s} />)}
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
