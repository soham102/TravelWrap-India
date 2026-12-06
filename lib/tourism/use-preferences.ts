"use client";

import * as React from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers";
import { track } from "../analytics";
import { errorMessage } from "../utils";
import { EMPTY_PREFERENCES, type UserPreferences } from "./types";

/** One shared copy per signed-in user, so every component sees the same preferences instantly. */
let cache: { userId: string; prefs: UserPreferences } | null = null;
const listeners = new Set<(p: UserPreferences) => void>();

export function usePreferences() {
  const { store, user } = useAuth();
  const [prefs, setPrefs] = React.useState<UserPreferences>(() => (cache && user && cache.userId === user.id ? cache.prefs : EMPTY_PREFERENCES));
  const [loading, setLoading] = React.useState(!(cache && user && cache.userId === user.id));

  React.useEffect(() => {
    const l = (p: UserPreferences) => setPrefs(p);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);

  React.useEffect(() => {
    if (!user) {
      setPrefs(EMPTY_PREFERENCES);
      setLoading(false);
      return;
    }
    if (cache?.userId === user.id) {
      setPrefs(cache.prefs);
      setLoading(false);
      return;
    }
    let alive = true;
    store.getPreferences().then(
      (p) => {
        cache = { userId: user.id, prefs: p };
        if (alive) {
          setPrefs(p);
          setLoading(false);
        }
      },
      () => alive && setLoading(false),
    );
    return () => {
      alive = false;
    };
  }, [store, user]);

  const save = React.useCallback(
    async (patch: Partial<UserPreferences>) => {
      if (!user) throw new Error("Sign in to save your travel preferences");
      const prev = cache?.userId === user.id ? cache.prefs : prefs;
      const next = { ...prev, ...patch };
      cache = { userId: user.id, prefs: next };
      listeners.forEach((l) => l(next));
      try {
        const saved = await store.savePreferences(next);
        cache = { userId: user.id, prefs: saved };
        listeners.forEach((l) => l(saved));
        return saved;
      } catch (e) {
        cache = { userId: user.id, prefs: prev };
        listeners.forEach((l) => l(prev));
        toast.error(errorMessage(e));
        throw e;
      }
    },
    [store, user, prefs],
  );

  const toggleVisited = React.useCallback(
    (slug: string) => {
      const has = prefs.visitedPlaces.includes(slug);
      if (!has) track("place_marked_visited", { slug });
      return save({ visitedPlaces: has ? prefs.visitedPlaces.filter((s) => s !== slug) : [...prefs.visitedPlaces, slug] });
    },
    [prefs.visitedPlaces, save],
  );

  const toggleWishlist = React.useCallback(
    (slug: string) => {
      const has = prefs.wishlist.includes(slug);
      if (!has) track("wishlist_add", { slug });
      return save({ wishlist: has ? prefs.wishlist.filter((s) => s !== slug) : [...prefs.wishlist, slug] });
    },
    [prefs.wishlist, save],
  );

  return { prefs, loading, signedIn: Boolean(user), save, toggleVisited, toggleWishlist };
}
