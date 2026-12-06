import type { Metadata } from "next";
import { SiteFooter } from "@/components/brand";
import { SiteNav } from "@/components/site-nav";

export const metadata: Metadata = { title: "Privacy & data use" };

const SECTIONS: { h: string; p: string[] }[] = [
  {
    h: "What we use",
    p: [
      "Only what you enter: trips, destinations, dates, optional photos and notes, the places you mark as visited, your stated travel preferences and an optional budget band.",
      "We never connect to or read your location history, Google Maps Timeline, email, photo library or booking accounts.",
    ],
  },
  {
    h: "What it's used for",
    p: [
      "Building your Travel Wrapped recap, your India exploration tracker and your destination recommendations.",
      "Your trips and photos are private to you. Public recap links are opt-in, can be revoked, and never include photos or notes.",
    ],
  },
  {
    h: "Product analytics (optional)",
    p: [
      "If you allow it, we count anonymous product events — for example that a recap was completed or a recommended destination was opened — to improve the product. Events carry identifiers like a destination name, never your trip details.",
      "Nothing is sent until you say yes. You can change your choice by clearing this site's data in your browser.",
    ],
  },
  {
    h: "Tourism Insights (separate opt-in)",
    p: [
      "You can choose to include your trips in anonymised, aggregated Tourism Insights. It is off by default and you can turn it off at any time in your preferences.",
      "Only totals are produced — such as how many participants visited a state — and any group with fewer than 5 people is hidden. Names, emails, notes, photos and exact itineraries are never included.",
      "Insights describe Travel Wrapped participants only. They are not representative of all travellers or of national tourism statistics.",
    ],
  },
  {
    h: "Recommendations and destination information",
    p: [
      "Suggestions are for inspiration. Budgets are broad indicative bands and seasons are general guidance. Always check official tourism sources, permits and current advisories before you travel.",
      "Clicking a recommendation is treated as interest — never as a booking or a confirmed visit.",
    ],
  },
  {
    h: "Independence",
    p: [
      "Travel Wrapped is an independent platform. It is not affiliated with, operated by or endorsed by the Ministry of Tourism, Government of India, or any state tourism board. Campaigns shown on this site are demonstrations.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-cream-100">
      <SiteNav />
      <main className="mx-auto max-w-3xl px-5 py-12">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunset-600">Privacy & data use</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">Your journeys stay yours.</h1>
        <div className="mt-10 space-y-8">
          {SECTIONS.map((s) => (
            <section key={s.h}>
              <h2 className="font-display text-2xl font-bold">{s.h}</h2>
              {s.p.map((x) => (
                <p key={x} className="mt-2 leading-relaxed text-ink/80">{x}</p>
              ))}
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
