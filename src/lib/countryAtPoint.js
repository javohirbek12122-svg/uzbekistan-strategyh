let countryCollectionPromise = null;

export function pointInRing(longitude, latitude, ring) {
  if (!Array.isArray(ring) || ring.length < 3) return false;
  let inside = false;
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
    const [currentLon, currentLat] = ring[index];
    const [previousLon, previousLat] = ring[previous];
    if (![currentLon, currentLat, previousLon, previousLat].every(Number.isFinite)) continue;
    const cross = (longitude - currentLon) * (previousLat - currentLat)
      - (latitude - currentLat) * (previousLon - currentLon);
    if (Math.abs(cross) < 1e-7
      && longitude >= Math.min(currentLon, previousLon) - 1e-7
      && longitude <= Math.max(currentLon, previousLon) + 1e-7
      && latitude >= Math.min(currentLat, previousLat) - 1e-7
      && latitude <= Math.max(currentLat, previousLat) + 1e-7) return true;
    if ((currentLat > latitude) !== (previousLat > latitude)) {
      const crossingLongitude = ((previousLon - currentLon) * (latitude - currentLat))
        / (previousLat - currentLat) + currentLon;
      if (longitude < crossingLongitude) inside = !inside;
    }
  }
  return inside;
}

function pointInPolygon(longitude, latitude, rings) {
  if (!rings?.length || !pointInRing(longitude, latitude, rings[0])) return false;
  return !rings.slice(1).some((hole) => pointInRing(longitude, latitude, hole));
}

export function findCountryAtCoordinate(collection, latitude, longitude) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
    || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;
  for (const feature of collection?.features || []) {
    const geometry = feature?.geometry;
    if (!geometry) continue;
    const polygons = geometry.type === "Polygon"
      ? [geometry.coordinates]
      : geometry.type === "MultiPolygon"
        ? geometry.coordinates
        : [];
    if (polygons.some((polygon) => pointInPolygon(longitude, latitude, polygon))) {
      return {
        name: feature.properties?.name || "Unknown country",
        iso2: feature.properties?.iso2 || null
      };
    }
  }
  return null;
}

export async function preloadCountryBoundaries(baseUrl = "/") {
  if (!countryCollectionPromise) {
    const url = new URL("geodata/world-countries-110m.json", new URL(baseUrl, window.location.origin));
    countryCollectionPromise = fetch(url, { cache: "force-cache", headers: { Accept: "application/json" } })
      .then((response) => {
        if (!response.ok) throw new Error("Country boundaries could not be loaded.");
        return response.json();
      })
      .then((data) => {
        if (!Array.isArray(data?.features) || data.features.length < 150) {
          throw new Error("Country boundary data is incomplete.");
        }
        return data;
      })
      .catch((error) => {
        countryCollectionPromise = null;
        throw error;
      });
  }
  return countryCollectionPromise;
}

export async function findCountryAtPoint(latitude, longitude, baseUrl = "/") {
  const collection = await preloadCountryBoundaries(baseUrl);
  return findCountryAtCoordinate(collection, latitude, longitude);
}
