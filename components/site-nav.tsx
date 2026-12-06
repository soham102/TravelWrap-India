"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { Logo } from "@/components/brand";
import { useAuth } from "@/components/providers";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const PUBLIC_NAV = [
  { href: "/explore", label: "Explore India" },
  { href: "/campaigns", label: "Campaigns" },
  { href: "/india", label: "India Travel Wrapped" },
  { href: "/demo", label: "Sample Wrapped" },
];

/** Header for the public discovery surfaces. `tone="dark"` sits over photography / dark heroes. */
export function SiteNav({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const dark = tone === "dark";
  React.useEffect(() => setOpen(false), [pathname]);

  return (
    <header className={cn("relative z-40", dark ? "text-cream-100" : "border-b border-navy-900/8 bg-cream-100/90 text-ink backdrop-blur", className)}>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
        <Logo light={dark} />
        <nav className="hidden flex-1 items-center gap-1 lg:flex" aria-label="Discover">
          {PUBLIC_NAV.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm font-semibold transition",
                  dark
                    ? active ? "bg-white/15 text-white" : "text-cream-100/75 hover:text-white"
                    : active ? "bg-navy-900 text-cream-100" : "text-ink/70 hover:bg-navy-900/5 hover:text-ink",
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <Link href="/dashboard" className={buttonVariants({ size: "sm", variant: dark ? "light" : "dark" })}>My Travel Wrapped</Link>
          ) : (
            <>
              <Link href="/login" className={cn("hidden rounded-full px-4 py-2 text-sm font-semibold sm:block", dark ? "text-cream-100" : "text-ink")}>Log in</Link>
              <Link href="/signup" className={buttonVariants({ size: "sm" })}>Create yours</Link>
            </>
          )}
          <button
            onClick={() => setOpen((o) => !o)}
            className={cn("grid size-10 place-items-center rounded-full lg:hidden", dark ? "hover:bg-white/10" : "hover:bg-navy-900/5")}
            aria-expanded={open}
            aria-controls="site-nav-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="site-nav-menu" className="absolute inset-x-3 top-16 rounded-3xl bg-navy-950 p-3 text-cream-100 shadow-2xl lg:hidden" aria-label="Discover">
          {PUBLIC_NAV.map((n) => (
            <Link key={n.href} href={n.href} className="block rounded-2xl px-4 py-3 text-base font-semibold hover:bg-white/10">
              {n.label}
            </Link>
          ))}
          {!user && (
            <Link href="/login" className="block rounded-2xl px-4 py-3 text-base font-semibold hover:bg-white/10">Log in</Link>
          )}
        </nav>
      )}
    </header>
  );
}
