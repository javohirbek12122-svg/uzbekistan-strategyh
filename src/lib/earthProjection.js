/**
 * Returns the repeat-wrapped texture offset that aligns a geographic longitude
 * with the +Z-facing centre of Three.js SphereGeometry.
 *
 * SphereGeometry's +Z meridian has u=0.25. Its longitude direction runs
 * opposite the conventional equirectangular raster, so the offset is:
 * (0.5 + longitude/360) - (0.25 - longitude/360).
 */
export function equirectangularTextureOffsetForCenterLongitude(longitudeDegrees) {
  if (!Number.isFinite(longitudeDegrees) || longitudeDegrees < -180 || longitudeDegrees > 180) {
    throw new RangeError("Longitude must be a finite number between -180 and 180 degrees.");
  }

  const sphereU = 0.25 - longitudeDegrees / 360;
  const rasterU = 0.5 + longitudeDegrees / 360;
  return rasterU - sphereU;
}
