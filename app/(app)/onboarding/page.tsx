"use client";

import { ArrowLeft, ArrowRight, Check, Lock, Plus, Search, ShieldCheck, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { DestinationImage } from "@/components/explore/destination-image";
import { useAuth } from "@/components/providers";
import { DestinationSearch } from "@/components/trips/destination-search";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/misc";
import { track } from "@/lib/analytics";
import { STATE_NAMES } from "@/lib/geo/india";
import { DESTINATIONS } from "@/lib/tourism/destinations";
import { BUDGET_META, EXPERIENCE_META, STATE_REGION } from "@/lib/tourism/meta";
import { STATE_MARK } from "@/lib/tourism/recommend";
import { BUDGETS, EXPERIENCES, type BudgetTier, type Experience } from "@/lib/tourism/types";
import { usePreferences } from "@/lib/tourism/use-preferences";
import { TRAVEL_CATEGORIES, TRIP_TYPES, type DestinationInput, type TravelCategory, type TripInput, type TripType } from "@/lib/types";
import { cn, errorMessage, firstName, fmtRange } from "@/lib/utils";

const STEPS = ["Where you've been", "Dated trips", "What you love", "Budget & privacy"] as const;
const EXP_COVER: Record<Experience, string> = {
  nature: "valley-of-flowers",
  heritage: "hampi",
  beach: "swaraj-dweep",
  spiritual: "varanasi",
  adventure: "bir-billing",
  rural: "majuli",
  wildlife: "kaziranga",
};

export default function OnboardingPage() {
  const router = useRouter();
  const { store, profile } = useAuth();
  const { prefs, loading, save } = usePreferences();
  const [step, setStep] = React.useState(0);
  const [places, setPlaces] = React.useState<Set<string>>(new Set());
  const [experiences, setExperiences] = React.useState<Experience[]>([]);
  const [categories, setCategories] = React.useState<TravelCategory[]>([]);
  const [budget, setBudget] = React.useState<BudgetTier | null>(null);
  const [consent, setConsent] = React.useState(false);
  const [tripsAdded, setTripsAdded] = React.useState<{ name: string; range: string }[]>([]);
  const [finishing, setFinishing] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const hydrated = React.useRef(false);

  React.useEffect(() => {
    if (loading || hydrated.current) return;
    hydrated.current = true;
    setEditing(new URLSearchParams(window.location.search).has("edit"));
    setPlaces(new Set(prefs.visitedPlaces));
    setExperiences(prefs.experiences);
    setCategories(prefs.categories as TravelCategory[]);
    setBudget(prefs.budget);
    setConsent(prefs.insightsConsent);
  }, [loading, prefs]);

  if (loading) return <PageLoader label="Getting things ready…" />;

  const toggle = (k: string) =>
    setPlaces((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  const finish = async () => {
    setFinishing(true);
    try {
      await save({
        visitedPlaces: [...places],
        experiences,
        categories,
        budget,
        insightsConsent: consent,
        onboardedAt: prefs.onboardedAt ?? new Date().toISOString(),
      });
      track("onboarding_completed", {
        edit: editing,
        places: places.size,
        trips: tripsAdded.length,
        experiences: experiences.length,
        categories: categories.length,
        budget: budget ?? "skipped",
        insights_consent: consent,
      });
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : editing ? "/dashboard" : "/dashboard?welcome=1");
    } catch {
      setFinishing(false);
    }
  };

  const last = step === STEPS.length - 1;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-sunset-600">{editing ? "Your travel preferences" : `Welcome, ${firstName(profile?.full_name)}`}</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">
          {editing ? "Tune your recommendations" : "Let's map your travel story."}
        </h1>
        <p className="mt-1.5 text-muted">Two minutes, every question optional. No accounts to connect — we only use what you tell us.</p>
      </div>

      {/* Progress */}
      <ol className="mb-6 grid grid-cols-4 gap-2" aria-label="Onboarding progress">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button
              onClick={() => setStep(i)}
              className="group block w-full text-left"
              aria-current={i === step ? "step" : undefined}
            >
              <span className={cn("block h-1.5 rounded-full transition", i <= step ? "bg-sunset-500" : "bg-navy-900/10")} />
              <span className={cn("mt-1.5 hidden text-xs font-semibold sm:block", i === step ? "text-ink" : "text-muted")}>{i + 1}. {s}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="rounded-[32px] bg-white p-5 ring-1 ring-navy-900/8 sm:p-8">
        {step === 0 && <PlacesStep places={places} toggle={toggle} />}
        {step === 1 && (
          <QuickTripStep
            added={tripsAdded}
            onAdded={(t) => setTripsAdded((a) => [...a, t])}
            save={async (input) => {
              await store.saveTrip(input);
              track("trip_created", { destinations: input.destinations.length, category: input.travel_category, source: "onboarding" });
            }}
          />
        )}
        {step === 2 && (
          <div>
            <h2 className="font-display text-2xl font-extrabold">What kind of travel do you love?</h2>
            <p className="mt-1 text-sm text-muted">Pick any. This shapes the destinations we suggest.</p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {EXPERIENCES.map((e) => {
                const on = experiences.includes(e);
                return (
                  <button
                    key={e}
                    onClick={() => setExperiences((x) => (on ? x.filter((y) => y !== e) : [...x, e]))}
                    aria-pressed={on}
                    className={cn("group relative isolate aspect-[4/5] overflow-hidden rounded-2xl text-left text-white ring-offset-2 transition", on ? "ring-4 ring-sunset-500" : "ring-0")}
                  >
                    <DestinationImage slug={EXP_COVER[e]} alt="" sizes="(min-width:640px) 25vw, 50vw" className="transition duration-500 group-hover:scale-105" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/75 to-black/0" />
                    {on && <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-sunset-500"><Check className="size-4" /></span>}
                    <span className="absolute inset-x-3 bottom-3">
                      <span className="block font-display text-lg font-extrabold leading-tight">{EXPERIENCE_META[e].label}</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-white/80">{EXPERIENCE_META[e].blurb}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <h3 className="mt-8 font-display text-lg font-bold">Your usual travel style</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {TRAVEL_CATEGORIES.map((c) => {
                const on = categories.includes(c);
                return (
                  <button
                    key={c}
                    aria-pressed={on}
                    onClick={() => setCategories((x) => (on ? x.filter((y) => y !== c) : [...x, c]))}
                    className={cn("rounded-full border-2 px-4 py-2 text-sm font-semibold transition", on ? "border-navy-900 bg-navy-900 text-cream-50" : "border-navy-900/10 hover:border-navy-900/25")}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {step === 3 && (
          <div>
            <h2 className="font-display text-2xl font-extrabold">Budget preference <span className="text-base font-semibold text-muted">(optional)</span></h2>
            <p className="mt-1 text-sm text-muted">Per person per day, excluding getting there. Broad, indicative bands — never a quote.</p>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-4">
              {BUDGETS.map((b) => (
                <button
                  key={b}
                  aria-pressed={budget === b}
                  onClick={() => setBudget(budget === b ? null : b)}
                  className={cn("rounded-2xl border-2 p-4 text-left transition", budget === b ? "border-navy-900 bg-navy-900 text-cream-50" : "border-navy-900/10 hover:border-navy-900/25")}
                >
                  <span className="block text-lg font-extrabold">{BUDGET_META[b].symbol} {BUDGET_META[b].label}</span>
                  <span className={cn("mt-0.5 block text-xs", budget === b ? "text-cream-200/80" : "text-muted")}>{BUDGET_META[b].range}</span>
                </button>
              ))}
              <button
                aria-pressed={budget === null}
                onClick={() => setBudget(null)}
                className={cn("rounded-2xl border-2 border-dashed p-4 text-left text-sm font-semibold transition", budget === null ? "border-navy-900/40 bg-cream-100" : "border-navy-900/10")}
              >
                Prefer not to say
              </button>
            </div>

            <div className="mt-8 rounded-3xl bg-cream-100 p-5">
              <p className="flex items-center gap-2 font-display text-lg font-bold"><Lock className="size-5 text-electric-600" /> How your information is used</p>
              <ul className="mt-3 space-y-2 text-sm text-ink/85">
                <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-jungle-600" /> Your trips, places and preferences build your recap, your India tracker and your recommendations.</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-jungle-600" /> They&apos;re private to you. Public recap links are opt-in and never include photos or notes.</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-jungle-600" /> We never access your location, email, photos library or booking accounts.</li>
                <li className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-jungle-600" /> You can change these answers or delete your trips at any time.</li>
              </ul>
              <label className="mt-5 flex cursor-pointer gap-3 rounded-2xl bg-white p-4 ring-1 ring-navy-900/10">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-4 shrink-0 accent-jungle-500" />
                <span>
                  <span className="flex items-center gap-1.5 font-semibold"><ShieldCheck className="size-4 text-jungle-600" /> Contribute to anonymised Tourism Insights</span>
                  <span className="mt-1 block text-sm text-muted">
                    Optional. Include the states, destinations and travel months from your trips in aggregated statistics that help tourism organisations understand
                    travel interest. Only totals are shown, groups smaller than 5 people are hidden, and your name, email, notes and photos are never included.
                    Off by default — you can turn it off any time.
                  </span>
                </span>
              </label>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-navy-900/8 pt-5">
          <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
            <ArrowLeft /> Back
          </Button>
          <div className="flex items-center gap-2">
            {!last && (
              <button onClick={() => setStep((s) => s + 1)} className="rounded-full px-4 py-2 text-sm font-semibold text-muted hover:text-ink">
                Skip
              </button>
            )}
            {last ? (
              <Button onClick={finish} loading={finishing}>
                {editing ? "Save preferences" : "See my recommendations"} <ArrowRight />
              </Button>
            ) : (
              <Button variant="dark" onClick={() => setStep((s) => s + 1)}>
                Continue <ArrowRight />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PlacesStep({ places, toggle }: { places: Set<string>; toggle: (k: string) => void }) {
  const [q, setQ] = React.useState("");
  const norm = q.trim().toLowerCase();
  const matches = DESTINATIONS.filter((d) => !norm || d.name.toLowerCase().includes(norm) || d.state.toLowerCase().includes(norm) || d.aliases.some((a) => a.includes(norm)));
  const statesPicked = [...places].filter((p) => p.startsWith(STATE_MARK)).length;
  const placesPicked = places.size - statesPicked;
  const grouped = new Map<string, string[]>();
  for (const s of STATE_NAMES) {
    const r = STATE_REGION[s] ?? "Other";
    grouped.set(r, [...(grouped.get(r) ?? []), s]);
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-extrabold">Where in India have you been?</h2>
      <p className="mt-1 text-sm text-muted">Tap the states and places you remember — no dates needed. These light up your India tracker and keep them out of your recommendations.</p>

      <h3 className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-muted">States & union territories {statesPicked > 0 && <span className="text-sunset-600">· {statesPicked} selected</span>}</h3>
      <div className="mt-3 space-y-3">
        {[...grouped.entries()].map(([region, states]) => (
          <div key={region} className="flex flex-col gap-1.5 sm:flex-row sm:items-start">
            <span className="w-24 shrink-0 pt-1.5 text-xs font-semibold text-muted">{region}</span>
            <div className="flex flex-wrap gap-1.5">
              {states.map((s) => {
                const on = places.has(`${STATE_MARK}${s}`);
                return (
                  <button
                    key={s}
                    aria-pressed={on}
                    onClick={() => toggle(`${STATE_MARK}${s}`)}
                    className={cn("rounded-full border px-3 py-1.5 text-sm font-semibold transition", on ? "border-sunset-500 bg-sunset-500 text-white" : "border-navy-900/12 hover:border-navy-900/30")}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <h3 className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-muted">Destinations {placesPicked > 0 && <span className="text-sunset-600">· {placesPicked} selected</span>}</h3>
      <label className="relative mt-3 block">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search places or states — e.g. Hampi, Kerala"
          className="h-12 w-full rounded-full border-2 border-navy-900/10 bg-cream-50 pl-11 pr-4 text-[15px] outline-none focus:border-electric-400"
          aria-label="Search destinations"
        />
      </label>
      <div className="mt-3 grid max-h-[340px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        {matches.map((d) => {
          const on = places.has(d.slug);
          return (
            <button
              key={d.slug}
              aria-pressed={on}
              onClick={() => toggle(d.slug)}
              className={cn("flex items-center gap-3 rounded-2xl border-2 p-2 text-left transition", on ? "border-sunset-500 bg-sunset-500/8" : "border-transparent bg-cream-100 hover:border-navy-900/15")}
            >
              <span className="relative size-12 shrink-0 overflow-hidden rounded-xl">
                <DestinationImage slug={d.slug} alt="" sizes="48px" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{d.name}</span>
                <span className="block truncate text-xs text-muted">{d.state}</span>
              </span>
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", on ? "bg-sunset-500 text-white" : "ring-1 ring-navy-900/20")}>
                {on && <Check className="size-3.5" />}
              </span>
            </button>
          );
        })}
        {matches.length === 0 && <p className="col-span-full p-3 text-sm text-muted">Not in our curated list — add it as a dated trip on the next step instead.</p>}
      </div>
    </div>
  );
}

function QuickTripStep({
  added,
  onAdded,
  save,
}: {
  added: { name: string; range: string }[];
  onAdded: (t: { name: string; range: string }) => void;
  save: (input: TripInput) => Promise<void>;
}) {
  const [dests, setDests] = React.useState<DestinationInput[]>([]);
  const [start, setStart] = React.useState("");
  const [end, setEnd] = React.useState("");
  const [type, setType] = React.useState<TripType>("Friends");
  const [category, setCategory] = React.useState<TravelCategory>("Leisure");
  const [busy, setBusy] = React.useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const valid = dests.length > 0 && start && end && end >= start;

  const submit = async () => {
    if (!valid) return;
    setBusy(true);
    const name = `Trip to ${dests[0].city}${dests.length > 1 ? ` & ${dests.length - 1} more` : ""}`;
    try {
      await save({ trip_name: name, start_date: start, end_date: end, trip_type: type, travel_category: category, notes: null, memorable_experience: null, distance_km: null, destinations: dests });
      onAdded({ name, range: fmtRange(start, end) });
      toast.success(`${name} added`);
      setDests([]);
      setStart("");
      setEnd("");
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h2 className="font-display text-2xl font-extrabold">Add trips with dates <span className="text-base font-semibold text-muted">(optional)</span></h2>
      <p className="mt-1 text-sm text-muted">Trips with dates power your yearly Travel Wrapped. Add one or two now — you can add more, with photos and notes, any time.</p>

      {added.length > 0 && (
        <ul className="mt-4 space-y-2">
          {added.map((t, i) => (
            <li key={i} className="flex items-center gap-2 rounded-2xl bg-jungle-500/10 px-4 py-2.5 text-sm font-semibold text-jungle-600">
              <Check className="size-4" /> {t.name} <span className="font-normal text-muted">· {t.range}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 space-y-4 rounded-3xl bg-cream-100 p-4 sm:p-5">
        <div>
          <p className="mb-1.5 text-sm font-semibold">Where did you go?</p>
          <DestinationSearch existing={dests} onSelect={(d) => setDests((x) => [...x, d])} />
          {dests.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {dests.map((d, i) => (
                <span key={`${d.city}-${i}`} className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-sm font-semibold ring-1 ring-navy-900/10">
                  {d.city}
                  <button onClick={() => setDests((x) => x.filter((_, j) => j !== i))} aria-label={`Remove ${d.city}`} className="text-muted hover:text-ink"><Trash2 className="size-3.5" /></button>
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold">
            From
            <input type="date" value={start} max={today} onChange={(e) => { setStart(e.target.value); if (!end || end < e.target.value) setEnd(e.target.value); }} className="mt-1.5 h-11 w-full rounded-xl border-2 border-navy-900/10 bg-white px-3" />
          </label>
          <label className="text-sm font-semibold">
            To
            <input type="date" value={end} min={start || undefined} onChange={(e) => setEnd(e.target.value)} className="mt-1.5 h-11 w-full rounded-xl border-2 border-navy-900/10 bg-white px-3" />
          </label>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="flex-1 text-sm font-semibold">
            Who with
            <select value={type} onChange={(e) => setType(e.target.value as TripType)} className="mt-1.5 h-11 w-full rounded-xl border-2 border-navy-900/10 bg-white px-3">
              {TRIP_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="flex-1 text-sm font-semibold">
            Kind of trip
            <select value={category} onChange={(e) => setCategory(e.target.value as TravelCategory)} className="mt-1.5 h-11 w-full rounded-xl border-2 border-navy-900/10 bg-white px-3">
              {TRAVEL_CATEGORIES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
        </div>
        <Button onClick={submit} disabled={!valid} loading={busy} variant="electric">
          <Plus /> Add this trip
        </Button>
      </div>
    </div>
  );
}
