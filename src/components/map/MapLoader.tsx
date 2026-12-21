"use client";

import dynamic from "next/dynamic";
import { MapStatusOverlay } from "./MapStatusOverlay";

/**
 * MapLibre needs the browser (window, WebGL), so the map is loaded only on
 * the client. The server-rendered page shows the loading overlay instead.
 */
export const WorldMapLoader = dynamic(() => import("./WorldMap"), {
  ssr: false,
  loading: () => <MapStatusOverlay status="loading" />,
});
