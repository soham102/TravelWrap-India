import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/brand";
import { SiteNav } from "@/components/site-nav";
import { DESTINATIONS, photoFor } from "@/lib/tourism/destinations";

export const metadata: Metadata = { title: "Photo credits" };

export default function CreditsPage() {
  return (
    <div className="min-h-screen bg-cream-100">
      <SiteNav />
      <main className="mx-auto max-w-4xl px-5 py-12">
        <h1 className="font-display text-4xl font-extrabold">Photo credits</h1>
        <p className="mt-2 text-muted">
          Destination photographs come from Wikimedia Commons and are used under their respective free licences. They were resized for the web; no other changes were made.
        </p>
        <ul className="mt-8 divide-y divide-navy-900/8 rounded-3xl bg-white px-5 ring-1 ring-navy-900/8">
          {DESTINATIONS.map((d) => {
            const p = photoFor(d.slug);
            if (!p) return null;
            return (
              <li key={d.slug} className="flex flex-col gap-1 py-3 text-sm sm:flex-row sm:items-baseline sm:gap-4">
                <Link href={`/explore/${d.slug}`} className="w-56 shrink-0 font-semibold hover:underline">{d.name}</Link>
                <span className="min-w-0 text-muted">
                  <a href={p.source} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted">{p.author}</a> ·{" "}
                  {p.licenseUrl ? <a href={p.licenseUrl} target="_blank" rel="noopener noreferrer license" className="underline decoration-dotted">{p.license}</a> : p.license}
                </span>
              </li>
            );
          })}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
