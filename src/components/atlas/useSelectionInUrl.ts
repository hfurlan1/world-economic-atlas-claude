"use client";

import { useEffect, useRef, useState } from "react";
import { getEntity } from "@/lib/data/atlasData";

/** Query parameter that holds the selected entity, e.g. `/?country=CHL`. */
export const SELECTION_PARAM = "country";

/**
 * The selected entity, kept in sync with the address bar (`/?country=CHL`).
 *
 * This makes a selection shareable as a link, and lets the full profile's
 * "Back to map" link and the browser's Back button return to the map with the
 * same country still selected. The URL is read after the first render, so
 * the server-rendered page and the first browser render match.
 */
export function useSelectionInUrl() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const firstRun = useRef(true);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get(SELECTION_PARAM);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL is only available in the browser, after hydration
    if (id && getEntity(id)) setSelectedId(id);
  }, []);

  useEffect(() => {
    // The first run sees the initial null selection, before the URL has been read: leave the URL alone.
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const url = new URL(window.location.href);
    if (selectedId) url.searchParams.set(SELECTION_PARAM, selectedId);
    else url.searchParams.delete(SELECTION_PARAM);
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [selectedId]);

  return [selectedId, setSelectedId] as const;
}
