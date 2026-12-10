import test from "node:test";
import assert from "node:assert/strict";
import { equirectangularTextureOffsetForCenterLongitude } from "../src/lib/earthProjection.js";

const wrapped = (value) => ((value % 1) + 1) % 1;

test("zero longitude aligns the equatorial prime meridian", () => {
  assert.equal(equirectangularTextureOffsetForCenterLongitude(0), 0.25);
});

test("Tashkent longitude aligns the source raster to the front-facing globe meridian", () => {
  const longitude = 69.28;
  const offset = equirectangularTextureOffsetForCenterLongitude(longitude);
  const sphereU = 0.25 - longitude / 360;
  const sampledRasterU = wrapped(sphereU + offset);
  const expectedRasterU = 0.5 + longitude / 360;

  assert.ok(Math.abs(sampledRasterU - expectedRasterU) < 1e-12);
  assert.ok(Math.abs(offset - 0.6348888888888888) < 1e-12);
});

test("opposite longitudes remain correctly aligned across the texture seam", () => {
  for (const longitude of [-179.9, -90, 0, 69.28, 90, 179.9]) {
    const sphereU = 0.25 - longitude / 360;
    const offset = equirectangularTextureOffsetForCenterLongitude(longitude);
    const actual = wrapped(sphereU + offset);
    const expected = wrapped(0.5 + longitude / 360);
    assert.ok(Math.abs(actual - expected) < 1e-12, `longitude ${longitude} did not align`);
  }
});

test("longitude outside the geographic range is rejected", () => {
  for (const value of [NaN, Infinity, -180.01, 180.01, "69.28"]) {
    assert.throws(() => equirectangularTextureOffsetForCenterLongitude(value), RangeError);
  }
});


test("Google Maps route links use the selected globe coordinate", async () => {
  const { buildGoogleMapsDirectionsUrl } = await import("../src/lib/googleMaps.js");
  const url = new URL(buildGoogleMapsDirectionsUrl(41.3111, 69.2797));
  assert.equal(url.origin, "https://www.google.com");
  assert.equal(url.pathname, "/maps/dir/");
  assert.equal(url.searchParams.get("api"), "1");
  assert.equal(url.searchParams.get("destination"), "41.3111,69.2797");
  assert.equal(url.searchParams.get("travelmode"), "driving");
});

test("Google Maps route links reject invalid globe coordinates", async () => {
  const { buildGoogleMapsDirectionsUrl } = await import("../src/lib/googleMaps.js");
  for (const [latitude, longitude] of [[91, 0], [0, 181], [NaN, 0], [0, Infinity]]) {
    assert.throws(() => buildGoogleMapsDirectionsUrl(latitude, longitude), RangeError);
  }
});
