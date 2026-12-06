"use client";

import { Bookmark, BookmarkCheck, CheckCircle2, Circle, Share2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { track, trackOnce } from "@/lib/analytics";
import { copyText, nativeShare } from "@/lib/share";
import { usePreferences } from "@/lib/tourism/use-preferences";
import { cn } from "@/lib/utils";

/** Visited / wishlist / share controls on a destination page, plus the view event. */
export function DestinationActions({ slug, name, tone = "dark" }: { slug: string; name: string; tone?: "dark" | "light" }) {
  const { prefs, signedIn, toggleVisited, toggleWishlist } = usePreferences();
  const visited = prefs.visitedPlaces.includes(slug);
  const saved = prefs.wishlist.includes(slug);

  React.useEffect(() => {
    const from = new URLSearchParams(window.location.search).get("from");
    trackOnce("destination_view", slug, { slug, from: from ?? "direct" });
  }, [slug]);

  const share = async () => {
    const url = `${window.location.origin}/explore/${slug}`;
    const text = `${name} — discovered on Travel Wrapped`;
    track("share_click", { channel: "destination", slug });
    if (await nativeShare({ title: name, text, url })) return;
    if (await copyText(url)) toast.success("Link copied");
  };

  const glass = tone === "dark";
  if (!signedIn)
    return (
      <div className="flex flex-wrap gap-2">
        <Link href={`/signup?next=/explore/${slug}`} className={buttonVariants({ size: "md" })}>
          <Bookmark /> Save to my wishlist
        </Link>
        <Button variant={glass ? "glass" : "outline"} onClick={share}>
          <Share2 /> Share
        </Button>
      </div>
    );

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant={saved ? "light" : "primary"} onClick={() => void toggleWishlist(slug).then(() => toast.success(saved ? "Removed from wishlist" : "Saved to your wishlist"), () => {})} aria-pressed={saved}>
        {saved ? <BookmarkCheck /> : <Bookmark />} {saved ? "On my wishlist" : "Save to wishlist"}
      </Button>
      <Button
        variant={glass ? "glass" : "outline"}
        onClick={() => void toggleVisited(slug).then(() => toast.success(visited ? "Unmarked" : `${name} added to your India tracker`), () => {})}
        aria-pressed={visited}
        className={cn(visited && "ring-2 ring-jungle-400")}
      >
        {visited ? <CheckCircle2 className="text-jungle-400" /> : <Circle />} {visited ? "I've been here" : "Mark as visited"}
      </Button>
      <Button variant={glass ? "glass" : "outline"} size="icon" onClick={share} aria-label="Share this destination">
        <Share2 />
      </Button>
    </div>
  );
}
