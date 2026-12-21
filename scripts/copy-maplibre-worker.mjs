#!/usr/bin/env node
/**
 * MapLibre GL 6 runs its data processing in a Web Worker loaded from a
 * separate file. Next.js does not bundle that file, so we copy it into
 * public/ and point MapLibre at it (see src/lib/map/maplibreSetup.ts).
 *
 * Runs automatically before `npm run dev` and `npm run build`.
 */
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(ROOT, "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs");
const targetDir = path.join(ROOT, "public/vendor");

await mkdir(targetDir, { recursive: true });
await copyFile(source, path.join(targetDir, "maplibre-gl-worker.mjs"));
console.log("✓ MapLibre worker copied to public/vendor/");
