"use client";

import { useEffect } from "react";
import { saveFlightSearch } from "@/lib/flight-searches";
import {
  clearPendingFlightSearch,
  readPendingFlightSearch,
} from "@/lib/pending-flight-search";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

/** Saves a pending landing search to Supabase after Google auth. */
export default function PersistPendingSearch() {
  useEffect(() => {
    let cancelled = false;

    async function persist() {
      const pending = readPendingFlightSearch();
      if (!pending) return;

      try {
        const supabase = createSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user || cancelled) return;

        await saveFlightSearch(supabase, user.id, pending);
        if (!cancelled) clearPendingFlightSearch();
      } catch {
        // Keep pending search so a refresh can retry.
      }
    }

    void persist();
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
