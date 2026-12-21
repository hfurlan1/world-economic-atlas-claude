#!/usr/bin/env node
/**
 * Copies the flag images the atlas needs from the flag-icons package
 * (MIT license, 4:3 SVGs) into public/flags/, one file per flagCode in the
 * entity registry. Only ~240 of the package's flags are copied.
 *
 * Runs automatically before `npm run dev` and `npm run build`; the copies
 * are not committed (see .gitignore).
 */
import { copyFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = path.join(ROOT, "node_modules/flag-icons/flags/4x3");
const targetDir = path.join(ROOT, "public/flags");

const registry = JSON.parse(await readFile(path.join(ROOT, "src/data/entities/entities.json"), "utf8"));
const codes = [...new Set(Object.values(registry.entities).map((e) => e.flagCode).filter(Boolean))];

await mkdir(targetDir, { recursive: true });
await Promise.all(codes.map((code) => copyFile(path.join(sourceDir, `${code}.svg`), path.join(targetDir, `${code}.svg`))));
console.log(`✓ ${codes.length} flags copied to public/flags/`);
