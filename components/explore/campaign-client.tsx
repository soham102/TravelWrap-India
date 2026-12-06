"use client";

import { Link2, Share2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { WhatsAppIcon } from "@/components/story/share-panel";
import { useAuth } from "@/components/providers";
import { track, trackOnce } from "@/lib/analytics";
import { useTrips } from "@/lib/hooks";
import { copyText, linkedinUrl, nativeShare, whatsappUrl, xUrl } from "@/lib/share";
import { citiesFromTrips, visitedDestinationSlugs } from "@/lib/tourism/recommend";
import { usePreferences } from "@/lib/tourism/use-preferences";

export function CampaignViewTracker({ slug }: { slug: string }) {
  React.useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    trackOnce("campaign_view", slug, { campaign: slug, ref: ref ?? "direct" });
  }, [slug]);
  return null;
}

/** Signed-in progress through a campaign's featured destinations — from the user's own data only. */
export function CampaignProgress({ slugs, title }: { slugs: string[]; title: string }) {
  const { user } = useAuth();
  const { trips, loading } = useTrips();
  const { prefs } = usePreferences();
  const visited = React.useMemo(() => visitedDestinationSlugs(citiesFromTrips(trips), prefs.visitedPlaces), [trips, prefs.visitedPlaces]);
  if (!user)
    return (
      <div className="rounded-[24px] bg-white/10 p-5 backdrop-blur">
        <p className="font-semibold">Track your progress on this journey</p>
        <p className="mt-1 text-sm text-white/75">Sign in to see which of these destinations you&apos;ve already explored.</p>
        <Link href="/signup" className="mt-3 inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy-900">Create my Travel Wrapped</Link>
      </div>
    );
  if (loading) return null;
  const done = slugs.filter((s) => visited.has(s)).length;
  return (
    <div className="rounded-[24px] bg-white/10 p-5 backdrop-blur">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">Your progress</p>
      <p className="mt-1 font-display text-3xl font-extrabold">{done} <span className="text-lg font-semibold text-white/70">of {slugs.length} explored</span></p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
        <div className="h-full rounded-full bg-sun-400" style={{ width: `${(done / slugs.length) * 100}%` }} />
      </div>
      <p className="mt-2 text-xs text-white/70">{done === slugs.length ? `You've completed ${title}. Legendary.` : "Mark places as visited from any destination page."}</p>
    </div>
  );
}

export function CampaignShare({ slug, title, hashtag }: { slug: string; title: string; hashtag: string }) {
  const url = () => `${window.location.origin}/campaigns/${slug}?ref=share`;
  const text = `${title} — find your next Indian destination on Travel Wrapped ${hashtag}`;
  const log = (channel: string) => track("campaign_share", { campaign: slug, channel });
  const btn = "inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition";
  return (
    <div className="flex flex-wrap gap-2">
      <button
        className={`${btn} bg-navy-900 text-cream-50 hover:bg-navy-800`}
        onClick={async () => {
          log("native");
          if (!(await nativeShare({ title, text, url: url() })) && (await copyText(url()))) toast.success("Link copied");
        }}
      >
        <Share2 className="size-4" /> Share campaign
      </button>
      <button className={`${btn} bg-[#25D366] text-white`} onClick={() => { log("whatsapp"); window.open(whatsappUrl(text, url()), "_blank", "noopener"); }}>
        <WhatsAppIcon /> WhatsApp
      </button>
      <button className={`${btn} bg-white text-ink ring-1 ring-navy-900/10`} onClick={() => { log("x"); window.open(xUrl(text, url()), "_blank", "noopener"); }}>
        X
      </button>
      <button className={`${btn} bg-white text-ink ring-1 ring-navy-900/10`} onClick={() => { log("linkedin"); window.open(linkedinUrl(url()), "_blank", "noopener"); }}>
        LinkedIn
      </button>
      <button className={`${btn} bg-white text-ink ring-1 ring-navy-900/10`} onClick={async () => { log("copy"); if (await copyText(url())) toast.success("Link copied"); }}>
        <Link2 className="size-4" /> Copy link
      </button>
    </div>
  );
}
