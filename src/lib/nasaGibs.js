export const GIBS_NRT_LAYER = "MODIS_Terra_CorrectedReflectance_TrueColor";
export const GIBS_WMS_ENDPOINT = "https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi";

export function buildGibsNrtWmsUrl(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new RangeError("NASA GIBS date must use YYYY-MM-DD.");
  }

  const parsed = new Date(date + "T00:00:00.000Z");
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new RangeError("NASA GIBS date is not a valid calendar date.");
  }

  const url = new URL(GIBS_WMS_ENDPOINT);
  const parameters = {
    service: "WMS",
    version: "1.1.1",
    request: "GetMap",
    layers: GIBS_NRT_LAYER,
    styles: "",
    srs: "EPSG:4326",
    bbox: "-180,-90,180,90",
    width: "2048",
    height: "1024",
    format: "image/jpeg",
    transparent: "false",
    time: date
  };

  for (const [key, value] of Object.entries(parameters)) {
    url.searchParams.set(key, value);
  }
  return url.toString();
}

export function getRecentGibsDates(referenceDate = new Date(), offsets = [2, 3, 4, 5, 6]) {
  if (!(referenceDate instanceof Date) || Number.isNaN(referenceDate.getTime())) {
    throw new RangeError("A valid reference date is required.");
  }
  if (!Array.isArray(offsets) || offsets.length === 0 ||
      offsets.some((days) => !Number.isInteger(days) || days < 0 || days > 30)) {
    throw new RangeError("Fallback offsets must be whole days between 0 and 30.");
  }

  return offsets.map((days) => {
    const date = new Date(referenceDate.getTime());
    date.setUTCDate(date.getUTCDate() - days);
    return date.toISOString().slice(0, 10);
  });
}
