"use client";

import { useEffect, useRef, useState } from "react";
import { Map as MapLibreMap, type MapGeoJSONFeature, type MapMouseEvent } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { getAllEntities } from "@/lib/data/atlasData";
import { getBoundary } from "@/lib/geo/boundaryIndex";
import { MAX_ZOOM, WORLD_BOUNDS, minZoomFor, entityFrame, worldViewOptions, type MapInsets, type MapSize } from "@/lib/map/camera";
import { setEntityState } from "@/lib/map/featureState";
import { configureMapLibre } from "@/lib/map/maplibreSetup";
import { INTERACTIVE_LAYERS, LAYER_IDS, buildMapStyle } from "@/lib/map/mapStyle";
import { MapAttribution } from "./MapAttribution";
import { MapControls } from "./MapControls";
import { MapStatusOverlay } from "./MapStatusOverlay";

export type MapHover = { id: string; x: number; y: number };

type WorldMapProps = {
  selectedId: string | null;
  /** Entities faded out (outside the active filters or the highlighted archetype). */
  dimmedIds: ReadonlySet<string>;
  /** Width covered by floating panels, so the camera frames entities in the visible part. */
  insets: MapInsets;
  onSelect: (id: string | null) => void;
  onHover: (hover: MapHover | null) => void;
};

type LoadStatus = "loading" | "ready" | "error";

declare global {
  interface Window {
    /** Exposed in development only, for automated interaction tests. */
    __atlasMap?: MapLibreMap;
  }
}

/** The point feature whose screen position is nearest to the cursor. */
function closestToPoint(map: MapLibreMap, features: MapGeoJSONFeature[], event: MapMouseEvent): MapGeoJSONFeature {
  const distance = (feature: MapGeoJSONFeature) => {
    if (feature.geometry.type !== "Point") return Infinity;
    const [lng, lat] = feature.geometry.coordinates;
    return map.project([lng, lat]).dist(event.point);
  };
  return features.reduce((best, feature) => (distance(feature) < distance(best) ? feature : best));
}

function supportsWebGL(): boolean {
  const canvas = document.createElement("canvas");
  return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
}

/**
 * The interactive world map. Owns the MapLibre instance and translates map
 * events (hover, click) into simple callbacks for the rest of the app.
 */
const sizeOf = (element: HTMLElement): MapSize => ({ width: element.clientWidth, height: element.clientHeight });

export default function WorldMap({ selectedId, dimmedIds, insets, onSelect, onHover }: WorldMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [status, setStatus] = useState<LoadStatus>(() => (supportsWebGL() ? "loading" : "error"));
  // The map instance that has finished its first render. Kept per instance, not as a flag:
  // when Next.js hides this page and shows it again (React <Activity>), the map is removed
  // and re-created while the rest of the state survives, and a stale "ready" flag would let
  // the effects below touch a map whose style has not loaded yet.
  const [readyMap, setReadyMap] = useState<MapLibreMap | null>(null);

  // Keep the latest callbacks and insets in refs so the map is created only once
  // and the camera does not move again when only the panels change.
  const onSelectRef = useRef(onSelect);
  const onHoverRef = useRef(onHover);
  const insetsRef = useRef(insets);
  useEffect(() => {
    onSelectRef.current = onSelect;
    onHoverRef.current = onHover;
    insetsRef.current = insets;
  });

  // 1. Create the map once, and attach event handlers.
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !supportsWebGL()) return;

    configureMapLibre();
    let map: MapLibreMap;
    try {
      map = new MapLibreMap({
        container,
        style: buildMapStyle(),
        bounds: WORLD_BOUNDS,
        fitBoundsOptions: { padding: worldViewOptions(sizeOf(container), insetsRef.current).padding },
        minZoom: minZoomFor(container.clientWidth),
        maxZoom: MAX_ZOOM,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        // Attribution is rendered by <MapAttribution>, styled like the rest of the interface.
        attributionControl: false,
      });
    } catch (error) {
      console.error("Map could not be created:", error);
      // Deferred so that state is not updated synchronously inside the effect.
      queueMicrotask(() => setStatus("error"));
      return;
    }
    map.touchZoomRotate.disableRotation();
    mapRef.current = map;
    if (process.env.NODE_ENV === "development") window.__atlasMap = map;

    let hoveredId: string | null = null;
    const clearHover = () => {
      if (hoveredId) setEntityState(map, hoveredId, { hover: false });
      hoveredId = null;
      map.getCanvas().style.cursor = "";
      onHoverRef.current(null);
    };

    const entityAt = (event: MapMouseEvent) => {
      const layers = INTERACTIVE_LAYERS.filter((id) => map.getLayer(id));
      const candidates = map
        .queryRenderedFeatures(event.point, { layers })
        // Minor areas (uninhabited, buffer zones…) are drawn but not selectable.
        .filter((candidate) => candidate.properties?.minor !== true);
      // Overlapping markers (e.g. Hong Kong and Macau at world zoom): take the closest one.
      const markers = candidates.filter((candidate) => candidate.layer.id === LAYER_IDS.markers);
      const feature = markers.length > 0 ? closestToPoint(map, markers, event) : candidates[0];
      const id = feature?.properties?.id;
      return feature && typeof id === "string" ? { id } : null;
    };

    map.on("mousemove", (event) => {
      const entity = entityAt(event);
      if (!entity) return clearHover();
      if (entity.id !== hoveredId) {
        if (hoveredId) setEntityState(map, hoveredId, { hover: false });
        hoveredId = entity.id;
        setEntityState(map, hoveredId, { hover: true });
        map.getCanvas().style.cursor = "pointer";
      }
      onHoverRef.current({ ...entity, x: event.point.x, y: event.point.y });
    });
    map.on("mouseout", clearHover);
    // The entity under the cursor changes when the camera moves.
    map.on("movestart", clearHover);
    map.on("click", (event) => onSelectRef.current(entityAt(event)?.id ?? null));

    // Any error before the first complete render means the map cannot be shown.
    let isReady = false;
    map.once("idle", () => {
      isReady = true;
      setStatus((current) => (current === "error" ? current : "ready"));
      setReadyMap(map);
    });
    map.on("error", (event) => {
      console.error("Map error:", event.error);
      if (!isReady) setStatus("error");
    });

    // Keep the canvas sized to its container (e.g. when a side panel opens).
    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      if (window.__atlasMap === map) delete window.__atlasMap;
    };
  }, []);

  // 2. Reflect the selected entity: highlight it and move the camera to it.
  useEffect(() => {
    const map = readyMap;
    if (!map || map !== mapRef.current || !selectedId) return;
    setEntityState(map, selectedId, { selected: true });
    const entry = getBoundary(selectedId);
    if (entry) {
      const { bounds, options } = entityFrame(entry, sizeOf(map.getContainer()), insetsRef.current);
      map.fitBounds(bounds, options);
    }
    return () => {
      if (mapRef.current) setEntityState(mapRef.current, selectedId, { selected: false });
    };
  }, [selectedId, readyMap]);

  // 3. Fade out entities outside the active filters / highlighted archetype.
  useEffect(() => {
    const map = readyMap;
    if (!map || map !== mapRef.current) return;
    for (const entity of getAllEntities()) {
      setEntityState(map, entity.id, { dimmed: dimmedIds.has(entity.id) });
    }
  }, [dimmedIds, readyMap]);

  // 4. Escape clears the selection.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onSelectRef.current(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const resetView = () => {
    onSelectRef.current(null);
    const map = mapRef.current;
    map?.fitBounds(WORLD_BOUNDS, worldViewOptions(sizeOf(map.getContainer()), insetsRef.current));
  };

  return (
    <div className="absolute inset-0">
      {/* MapLibre forces `position: relative` on this element, so it is sized with h-full/w-full. */}
      <div ref={containerRef} className="h-full w-full" aria-label="Interactive world map" role="region" />
      {status === "ready" && (
        // Kept clear of the country panel (or the phone's bottom sheet), so the controls are never hidden behind it.
        <div className="pointer-events-none absolute inset-0" style={{ right: insets.right, bottom: insets.bottom }}>
          <MapControls
            onZoomIn={() => mapRef.current?.zoomIn()}
            onZoomOut={() => mapRef.current?.zoomOut()}
            onReset={resetView}
          />
          <MapAttribution />
        </div>
      )}
      {status !== "ready" && <MapStatusOverlay status={status} />}
    </div>
  );
}
