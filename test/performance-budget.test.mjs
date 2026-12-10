import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";

const distUrl = new URL("../dist/", import.meta.url);

async function readDist(path) {
  return readFile(new URL(path, distUrl));
}

function extractAssetNames(html, expression) {
  return [...html.matchAll(expression)]
    .map((match) => match[1])
    .map((path) => path.split("/assets/").at(-1))
    .filter(Boolean);
}

test("critical homepage assets stay within the compressed transfer budget", async () => {
  const html = (await readDist("index.html")).toString("utf8");
  const names = new Set([
    ...extractAssetNames(html, /<script\b[^>]*src="([^"]+\.js)"/g),
    ...extractAssetNames(html, /<link\b[^>]*rel="modulepreload"[^>]*href="([^"]+\.js)"/g),
    ...extractAssetNames(html, /<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+\.css)"/g)
  ]);

  assert.ok(names.size >= 2, "homepage entry, vendor and stylesheet assets are present");
  let compressedBytes = 0;
  for (const name of names) {
    const bytes = await readDist("assets/" + name);
    compressedBytes += gzipSync(bytes).byteLength;
  }

  assert.ok(
    compressedBytes <= 140 * 1024,
    "initial HTML-linked JavaScript and CSS should stay at or below 140 KiB gzip; received "
      + (compressedBytes / 1024).toFixed(1) + " KiB"
  );

  const eagerNames = [...names].join(" ");
  assert.doesNotMatch(eagerNames, /three-engine|WorkbenchCodeEditor|gsap-vendor|supabase-vendor|ProjectWorkbench/i);
});

test("the homepage keeps heavyweight visual engines lazy and loads the Earth after first paint", async () => {
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../src/style.css", import.meta.url), "utf8");

  assert.ok(app.includes('const HeroScene = lazy(() => import("./HeroScene.jsx"))'));
  assert.match(app, /requestIdleCallback\(activate, \{ timeout: 1100 \}\)/);
  assert.match(app, /}, 700\);/);
  assert.ok(!app.includes('import("gsap")'));
  assert.ok(!app.includes('import("gsap/Observer")'));
  assert.match(styles, /@keyframes talqerin-ticker-scroll/);
});

test("large globe imagery is optional and the initial procedural texture is smaller", async () => {
  const hero = await readFile(new URL("../src/HeroScene.jsx", import.meta.url), "utf8");
  const app = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");

  assert.match(hero, /canvas\.width = 1024;\s*canvas\.height = 512;/);
  assert.ok(!hero.includes("highResolutionTextureTimer"));
  assert.ok(!hero.includes("highResolutionTextureIdle"));
  assert.ok(hero.includes("loadHistoricalEarthTexture();"));
  assert.match(app, /rootMargin: "650px 0px"/);
});
