import test from "node:test";
import assert from "node:assert/strict";
import {
  buildGibsNrtWmsUrl,
  getRecentGibsDates,
  GIBS_NRT_LAYER,
  GIBS_WMS_ENDPOINT
} from "../src/lib/nasaGibs.js";

test("builds a NASA GIBS WMS true-colour daily request", () => {
  const url = new URL(buildGibsNrtWmsUrl("2026-12-01"));
  assert.equal(url.origin + url.pathname, GIBS_WMS_ENDPOINT);
  assert.equal(url.searchParams.get("service"), "WMS");
  assert.equal(url.searchParams.get("version"), "1.1.1");
  assert.equal(url.searchParams.get("request"), "GetMap");
  assert.equal(url.searchParams.get("layers"), GIBS_NRT_LAYER);
  assert.equal(url.searchParams.get("srs"), "EPSG:4326");
  assert.equal(url.searchParams.get("bbox"), "-180,-90,180,90");
  assert.equal(url.searchParams.get("time"), "2026-12-01");
  assert.equal(url.searchParams.get("format"), "image/jpeg");
  assert.equal(url.searchParams.get("width"), "2048");
  assert.equal(url.searchParams.get("height"), "1024");
});

test("chooses recent UTC dates with older fallback days in order", () => {
  assert.deepEqual(
    getRecentGibsDates(new Date("2026-12-03T00:15:00.000Z"), [2, 3, 4]),
    ["2026-12-01", "2026-11-30", "2026-11-29"]
  );
});

test("recent-date selection crosses month and year boundaries safely", () => {
  assert.deepEqual(
    getRecentGibsDates(new Date("2027-01-02T02:00:00.000Z"), [2, 3]),
    ["2026-12-31", "2026-12-30"]
  );
});

test("invalid WMS dates and fallback offsets are rejected", () => {
  for (const value of ["2026-2-01", "2026-02-30", "not-a-date", null]) {
    assert.throws(() => buildGibsNrtWmsUrl(value), RangeError);
  }
  assert.throws(() => getRecentGibsDates("2026-12-03"), RangeError);
  assert.throws(() => getRecentGibsDates(new Date("invalid")), RangeError);
  assert.throws(() => getRecentGibsDates(new Date(), []), RangeError);
  assert.throws(() => getRecentGibsDates(new Date(), [1.5]), RangeError);
});
