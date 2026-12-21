"use client";

import { useSyncExternalStore } from "react";
import { LAYOUT_BREAKPOINTS, type LayoutMode } from "@/config/layout";

const COMPACT_QUERY = `(min-width: ${LAYOUT_BREAKPOINTS.compact}px)`;
const WIDE_QUERY = `(min-width: ${LAYOUT_BREAKPOINTS.wide}px)`;

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(COMPACT_QUERY), window.matchMedia(WIDE_QUERY)];
  for (const query of queries) query.addEventListener("change", onChange);
  return () => {
    for (const query of queries) query.removeEventListener("change", onChange);
  };
}

function getSnapshot(): LayoutMode {
  if (window.matchMedia(WIDE_QUERY).matches) return "wide";
  if (window.matchMedia(COMPACT_QUERY).matches) return "compact";
  return "phone";
}

/**
 * The map page's layout mode for the current viewport width (src/config/layout.ts),
 * updated live when the window is resized or a tablet is rotated. The server
 * renders the "wide" layout; the browser switches after hydration.
 */
export function useLayoutMode(): LayoutMode {
  return useSyncExternalStore(subscribe, getSnapshot, () => "wide");
}
