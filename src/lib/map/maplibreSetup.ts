import { getVersion, setWorkerUrl } from "maplibre-gl";

let configured = false;

/**
 * One-time MapLibre configuration, called before the first map is created.
 * The worker file is copied to public/vendor by scripts/copy-maplibre-worker.mjs;
 * the version query string prevents browsers from using a stale cached copy.
 */
export function configureMapLibre(): void {
  if (configured) return;
  setWorkerUrl(`/vendor/maplibre-gl-worker.mjs?v=${getVersion()}`);
  configured = true;
}
