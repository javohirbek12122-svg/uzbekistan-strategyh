# TALQERIN Earth Observatory data sources

## Historical geographic basemap

- NASA Blue Marble: Next Generation, January 2004 global base map
- Raster: 5,400 × 2,700 JPEG, 8 km/pixel
- Official information: https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/
- The raster is a historical true-colour composite, not a live satellite feed.

## Near-real-time satellite layer

The optional satellite mode requests the MODIS Terra Corrected Reflectance True Color daily visualization through NASA Global Imagery Browse Services (GIBS).

- Layer identifier: `MODIS_Terra_CorrectedReflectance_TrueColor`
- Service: `https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi`
- Protocol: OGC WMS 1.1.1, geographic EPSG:4326, global equirectangular image
- Time: the client tries recent UTC daily dates in sequence. It begins two days before the current UTC date to avoid requesting an incomplete same-day image, then checks older dates if the selected date is unavailable.
- This is a daily corrected-reflectance composite, not live video. Clouds, orbital coverage, processing delay and data gaps can affect what is visible.
- NASA GIBS documentation: https://nasa-gibs.github.io/gibs-api-docs/access-basics/
- Layer catalogue and latency notes: https://nasa-gibs.github.io/gibs-api-docs/available-visualizations/
- NASA Worldview: https://worldview.earthdata.nasa.gov/

Required acknowledgement:
> We acknowledge the use of imagery provided by services from NASA's Global Imagery Browse Services (GIBS), part of NASA's Earth Science Data and Information System (ESDIS).

If the daily service is unavailable or blocked by a network/CORS policy, the scene returns to the NASA Blue Marble historical layer or the local procedural fallback. No live-data status is claimed unless the GIBS image loaded successfully and its exact UTC date is displayed.

## O‘zbekiston facts panel

The navigation flag panel uses a small curated set of dated or source-linked facts. Each fact shows its source and a related TALQERIN section. Statistical values are displayed with their reference date so older observations are not mistaken for current live data.

Sources include:
- Government portal: https://gov.uz/en/pages/symbols
- UN Permanent Mission: https://www.un.int/uzbekistan/uzbekistan/country-facts
- National Statistics Committee: https://stat.uz/img/news/demografiya-press-reliz-en_p24116.pdf
- UNESCO World Heritage Convention: https://whc.unesco.org/en/statesparties/UZ/


## Click-to-country routing

The existing Three.js sphere raycast resolves clicked coordinates against Natural Earth 110m country polygons. The simplified 177-country GeoJSON is fetched on the first globe interaction, not during initial page load, then cached same-origin. The same click opens Google Maps directions to the exact selected coordinate in a new tab; the existing Earth HUD includes a fallback route link. A small point/ring highlights the selection on the globe. No extra controls are placed beside the Earth.
