#!/usr/bin/env node
/**
 * Downloads one attributed Wikimedia Commons photograph per Explore India destination, resizes it with
 * sharp, and records author + licence in lib/tourism/photo-credits.json.
 *
 *   node scripts/fetch-destination-photos.mjs          # fetch missing photos
 *   node scripts/fetch-destination-photos.mjs --force  # refetch everything
 *
 * Images are self-hosted (public/destinations) so pages don't depend on hotlinking. Every image is shown
 * with its credit, as the Commons licences (CC BY / CC BY-SA / public domain) require.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "lib/tourism/destinations.ts");
const OUT_DIR = path.join(ROOT, "public/destinations");
const CREDITS = path.join(ROOT, "lib/tourism/photo-credits.json");
const UA = "TravelWrappedContentScript/1.0 (destination photo attribution)";
const force = process.argv.includes("--force");

/** Explicit Commons files for destinations whose article lead image isn't a good travel photo. */
const OVERRIDES = JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/photo-overrides.json"), "utf8"));

const src = fs.readFileSync(SRC, "utf8");
const entries = [...src.matchAll(/\n {4}slug: "([^"]+)"[\s\S]*?wiki: "([^"]+)"/g)].map((m) => ({ slug: m[1], wiki: m[2] }));
fs.mkdirSync(OUT_DIR, { recursive: true });
const credits = fs.existsSync(CREDITS) ? JSON.parse(fs.readFileSync(CREDITS, "utf8")) : {};

const get = async (url) => {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.ok) return r;
    await new Promise((res) => setTimeout(res, 5000 * (i + 1)));
  }
  throw new Error(`GET ${url} failed`);
};
const strip = (html = "") => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

async function commonsFile(wiki) {
  const r = await get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wiki.replace(/ /g, "_"))}`);
  const j = await r.json();
  const u = j.originalimage?.source;
  if (!u) throw new Error(`no lead image for ${wiki}`);
  const m = decodeURIComponent(new URL(u).pathname).match(/\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/]+)/);
  if (!m) throw new Error(`cannot parse ${u}`);
  return m[1];
}

for (const { slug, wiki } of entries) {
  const file = path.join(OUT_DIR, `${slug}.jpg`);
  if (!force && credits[slug] && fs.existsSync(file) && !OVERRIDES[slug]?.refetch) continue;
  try {
    const name = OVERRIDES[slug]?.file ?? (await commonsFile(wiki));
    const api =
      "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=2000&titles=" +
      encodeURIComponent(`File:${name}`);
    const info = Object.values((await (await get(api)).json()).query.pages)[0].imageinfo[0];
    const meta = info.extmetadata ?? {};
    const buf = Buffer.from(await (await get(info.thumburl ?? info.url)).arrayBuffer());
    const out = await sharp(buf).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 74, mozjpeg: true }).toBuffer({ resolveWithObject: true });
    fs.writeFileSync(file, out.data);
    credits[slug] = {
      src: `/destinations/${slug}.jpg`,
      width: out.info.width,
      height: out.info.height,
      author: strip(meta.Artist?.value) || "Unknown author",
      license: strip(meta.LicenseShortName?.value) || "See source",
      licenseUrl: meta.LicenseUrl?.value ?? null,
      source: info.descriptionurl,
    };
    console.log(`✓ ${slug} ← ${name} (${Math.round(out.data.length / 1024)} KB, ${credits[slug].license})`);
  } catch (e) {
    console.warn(`✗ ${slug}: ${e.message}`);
  }
  fs.writeFileSync(CREDITS, JSON.stringify(credits, null, 2) + "\n");
  await new Promise((r) => setTimeout(r, 2500));
}
console.log(`${Object.keys(credits).length}/${entries.length} destinations have photos.`);
