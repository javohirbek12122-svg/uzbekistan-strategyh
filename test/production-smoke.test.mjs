import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";

const distUrl = new URL("../dist/", import.meta.url);

async function readDist(path) {
  return readFile(new URL(path, distUrl), "utf8");
}

test("production HTML contains a valid NOVA entry point", async () => {
  const html = await readDist("index.html");
  assert.match(html, /<html lang="uz"/);
  assert.match(html, /NOVA/);
  assert.match(html, /name="viewport"/);
  assert.match(html, /manifest\.webmanifest/);

  const scriptMatch = html.match(/src="([^"]+\.js)"/);
  assert.ok(scriptMatch, "Vite JavaScript entry bundle is referenced");
  const assetPath = new URL(scriptMatch[1], "https://nova.invalid").pathname;
  const assetName = assetPath.split("/assets/").at(-1);
  assert.ok(assetName && !assetName.includes(".."), "entry bundle path is safe");
  await access(new URL(`assets/${assetName}`, distUrl));
});

test("PWA manifest and icon are emitted", async () => {
  const manifest = JSON.parse(await readDist("manifest.webmanifest"));
  assert.equal(manifest.name, "NOVA — Interactive Digital Studio");
  assert.equal(manifest.display, "standalone");
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0);
  await access(new URL("icon.svg", distUrl));
  await access(new URL("sw.js", distUrl));
});

test("production CSS and JavaScript assets are present", async () => {
  const assets = await readdir(new URL("assets/", distUrl));
  assert.ok(assets.some((file) => file.endsWith(".js")), "JavaScript bundle exists");
  assert.ok(assets.some((file) => file.endsWith(".css")), "CSS bundle exists");
});

test("NOVA source and first-party bundles do not contain privileged Supabase credentials", async () => {
  const source = await readFile(new URL("../src/lib/supabase.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /service_role|sb_secret_/i);

  const assets = await readdir(new URL("assets/", distUrl));
  const appBundles = assets.filter((file) =>
    /^(index|HeroScene|supabase)-/.test(file) && file.endsWith(".js")
  );
  assert.ok(appBundles.length > 0, "first-party application bundles exist");

  const bundles = await Promise.all(
    appBundles.map((file) => readDist(`assets/${file}`))
  );
  assert.doesNotMatch(bundles.join("\n"), /service_role|sb_secret_/i);
});

test("offline worker ignores non-GET and cross-origin requests", async () => {
  const worker = await readDist("sw.js");
  assert.match(worker, /request\.method !== "GET"/);
  assert.match(worker, /requestUrl\.origin !== self\.location\.origin/);
});
