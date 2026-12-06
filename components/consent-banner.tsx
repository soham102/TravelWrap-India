"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { getConsent, setConsent, trackReturnVisit } from "@/lib/analytics";

/** First-visit choice for anonymous, first-party product analytics. Nothing is sent before a "yes". */
export function ConsentBanner() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    setOpen(getConsent() === null);
    trackReturnVisit();
  }, []);

  const choose = (c: "granted" | "denied") => {
    setConsent(c);
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="region"
          aria-label="Analytics consent"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          className="fixed inset-x-3 bottom-24 z-[60] mx-auto max-w-xl rounded-3xl border border-white/10 bg-navy-950/95 p-4 text-cream-100 shadow-2xl backdrop-blur lg:bottom-5 sm:p-5"
        >
          <div className="flex gap-3">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-jungle-400" />
            <div className="min-w-0">
              <p className="text-sm font-semibold">Help us improve Travel Wrapped?</p>
              <p className="mt-1 text-xs leading-relaxed text-cream-200/70">
                We&apos;d like to count anonymous product events — like which features and destinations get opened — to make the product better.
                No ads, no selling data, and your trips are never part of it. Sharing trips with aggregated Tourism Insights is a separate opt-in.{" "}
                <Link href="/privacy" className="underline">Privacy</Link>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => choose("granted")} className="rounded-full bg-cream-100 px-4 py-2 text-xs font-bold text-navy-900 hover:bg-white">
                  Allow anonymous analytics
                </button>
                <button onClick={() => choose("denied")} className="rounded-full border border-white/20 px-4 py-2 text-xs font-bold text-cream-100 hover:bg-white/10">
                  No thanks
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
