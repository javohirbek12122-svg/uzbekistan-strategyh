import test from "node:test";
import assert from "node:assert/strict";
import { findCountryAtCoordinate, pointInRing } from "../src/lib/countryAtPoint.js";
import { buildGoogleMapsDirectionsUrl } from "../src/lib/googleMaps.js";

const fixture = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "Test Republic", iso2: "TR" },
      geometry: { type: "Polygon", coordinates: [
        [[0,0],[10,0],[10,10],[0,10],[0,0]],
        [[4,4],[6,4],[6,6],[4,6],[4,4]]
      ]}
    },
    {
      type: "Feature",
      properties: { name: "Island State", iso2: "IS" },
      geometry: { type: "MultiPolygon", coordinates: [
        [[[20,0],[22,0],[22,2],[20,2],[20,0]]],
        [[[24,0],[26,0],[26,2],[24,2],[24,0]]]
      ]}
    }
  ]
};

test("country hit-testing selects a containing polygon", () => {
  assert.deepEqual(findCountryAtCoordinate(fixture, 2, 2), { name: "Test Republic", iso2: "TR" });
});
test("country hit-testing excludes polygon holes", () => {
  assert.equal(findCountryAtCoordinate(fixture, 5, 5), null);
});
test("country hit-testing handles MultiPolygon islands", () => {
  assert.deepEqual(findCountryAtCoordinate(fixture, 1, 25), { name: "Island State", iso2: "IS" });
  assert.equal(findCountryAtCoordinate(fixture, 1, 23), null);
});
test("country lookup rejects invalid coordinates", () => {
  assert.equal(findCountryAtCoordinate(fixture, 91, 0), null);
  assert.equal(findCountryAtCoordinate(fixture, 0, 181), null);
});
test("point-in-ring treats an edge click as a country hit", () => {
  assert.equal(pointInRing(5, 0, fixture.features[0].geometry.coordinates[0]), true);
});
test("Google Maps directions URL points to the selected globe coordinate", () => {
  const url = new URL(buildGoogleMapsDirectionsUrl(41.3111, 69.2797));
  assert.equal(url.origin, "https://www.google.com");
  assert.equal(url.pathname, "/maps/dir/");
  assert.equal(url.searchParams.get("api"), "1");
  assert.equal(url.searchParams.get("destination"), "41.3111,69.2797");
  assert.equal(url.searchParams.get("travelmode"), "driving");
  assert.throws(() => buildGoogleMapsDirectionsUrl(91, 0), RangeError);
});
