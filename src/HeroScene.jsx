import { useEffect, useRef, useState } from "react";
import * as THREE from "three/webgpu";
import { equirectangularTextureOffsetForCenterLongitude } from "./lib/earthProjection";
import { findCountryAtPoint, preloadCountryBoundaries } from "./lib/countryAtPoint.js";
import { buildGoogleMapsDirectionsUrl } from "./lib/googleMaps.js";
import { buildGibsNrtWmsUrl, getRecentGibsDates } from "./lib/nasaGibs.js";
import {
  abs,
  color,
  float,
  length,
  mix,
  normalLocal,
  positionLocal,
  sin,
  uniform,
  uv,
  vec2
} from "three/tsl";



const EARTH_TEXTURE_URL = "https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/january/world.200401.3x5400x2700.jpg";
const EARTH_TEXTURE_OFFSET_X = equirectangularTextureOffsetForCenterLongitude(69.28);


function createCloudTexture(size = 512) {
  const width = size;
  const height = Math.max(64, Math.floor(size / 2));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Cloud texture canvas is unavailable.");

  const image = context.createImageData(width, height);
  const smooth = (value) => value * value * (3 - 2 * value);
  const hash = (x, y, seed) => {
    const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return value - Math.floor(value);
  };
  const noise = (u, v, columns, rows, seed) => {
    const x = u * columns;
    const y = v * rows;
    const x0 = Math.floor(x);
    const x1 = (x0 + 1) % columns;
    const y0 = Math.max(0, Math.min(rows, Math.floor(y)));
    const y1 = Math.min(rows, y0 + 1);
    const fx = smooth(x - x0);
    const fy = smooth(y - y0);
    const top = THREE.MathUtils.lerp(hash(x0, y0, seed), hash(x1, y0, seed), fx);
    const bottom = THREE.MathUtils.lerp(hash(x0, y1, seed), hash(x1, y1, seed), fx);
    return THREE.MathUtils.lerp(top, bottom, fy);
  };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const u = x / width;
      const v = y / (height - 1);
      const density =
        noise(u, v, 8, 4, 3) * 0.46 +
        noise(u, v, 18, 9, 11) * 0.29 +
        noise(u, v, 40, 20, 23) * 0.18 +
        noise(u, v, 84, 42, 41) * 0.07;
      const coverage = THREE.MathUtils.smoothstep(density, 0.54, 0.72);
      const alpha = Math.round(coverage * 158);
      const offset = (y * width + x) * 4;
      image.data[offset] = 238;
      image.data[offset + 1] = 246;
      image.data[offset + 2] = 255;
      image.data[offset + 3] = alpha;
    }
  }

  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.offset.x = 0.25;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function createFallbackEarthTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Earth texture canvas is unavailable.");

  const width = canvas.width;
  const height = canvas.height;
  const project = (longitude, latitude) => [
    ((longitude + 180) / 360) * width,
    ((90 - latitude) / 180) * height
  ];

  const ocean = context.createLinearGradient(0, 0, 0, height);
  ocean.addColorStop(0, "#0b3040");
  ocean.addColorStop(0.48, "#146078");
  ocean.addColorStop(1, "#092d3c");
  context.fillStyle = ocean;
  context.fillRect(0, 0, width, height);

  const landmasses = [
    { color: "#789d72", points: [[-168,69],[-151,72],[-137,60],[-128,52],[-124,42],[-117,32],[-108,28],[-105,22],[-98,19],[-91,18],[-86,22],[-82,25],[-80,31],[-75,36],[-68,45],[-59,49],[-62,55],[-77,59],[-91,63],[-105,69],[-124,73],[-145,72]] },
    { color: "#779b70", points: [[-81,12],[-74,9],[-69,3],[-62,-4],[-59,-13],[-53,-20],[-50,-29],[-54,-39],[-62,-51],[-69,-55],[-75,-44],[-78,-29],[-80,-15]] },
    { color: "#91aa7c", points: [[-53,82],[-42,78],[-38,70],[-43,61],[-52,59],[-60,65],[-58,73]] },
    { color: "#86a878", points: [[-10,36],[-9,44],[-5,50],[2,55],[8,58],[16,56],[24,60],[31,70],[43,72],[54,68],[64,70],[76,67],[88,72],[103,71],[117,67],[132,61],[148,59],[163,62],[176,57],[170,48],[158,45],[148,40],[140,35],[130,31],[122,23],[118,17],[110,11],[105,5],[99,7],[94,14],[88,20],[80,23],[74,19],[68,25],[60,27],[53,32],[45,35],[38,40],[30,39],[24,34],[17,37],[10,36],[4,42],[-2,43]] },
    { color: "#789a6e", points: [[-18,35],[-6,37],[9,36],[21,33],[32,30],[39,18],[48,11],[43,1],[40,-10],[34,-20],[28,-30],[18,-35],[11,-34],[5,-27],[-1,-17],[-7,-6],[-13,6],[-17,19]] },
    { color: "#91aa7a", points: [[35,31],[45,30],[57,23],[55,15],[48,12],[41,15],[36,21]] },
    { color: "#87a777", points: [[68,25],[78,29],[88,26],[91,19],[86,8],[80,6],[75,11],[71,18]] },
    { color: "#77966d", points: [[96,21],[104,21],[110,15],[117,8],[121,1],[116,-5],[108,-4],[103,3],[98,9]] },
    { color: "#789c72", points: [[128,31],[136,35],[142,40],[145,44],[140,42],[135,37]] },
    { color: "#86a778", points: [[112,-11],[123,-10],[135,-12],[145,-17],[153,-26],[151,-37],[143,-39],[132,-36],[121,-32],[114,-22]] },
    { color: "#7d9d73", points: [[-8,59],[-5,55],[-3,50],[1,51],[0,56]] },
    { color: "#78996f", points: [[-180,-72],[-150,-75],[-120,-73],[-90,-75],[-60,-72],[-30,-74],[0,-72],[30,-75],[60,-73],[90,-75],[120,-72],[150,-75],[180,-72],[180,-90],[-180,-90]] }
  ];

  for (const land of landmasses) {
    context.beginPath();
    land.points.forEach(([longitude, latitude], index) => {
      const [x, y] = project(longitude, latitude);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    const landGradient = context.createLinearGradient(0, 60, 0, height - 62);
    landGradient.addColorStop(0, "#a7bd83");
    landGradient.addColorStop(0.45, land.color);
    landGradient.addColorStop(1, "#536f58");
    context.fillStyle = landGradient;
    context.fill();
    context.strokeStyle = "rgba(205, 226, 176, 0.55)";
    context.lineWidth = 2;
    context.stroke();
  }

  context.save();
  context.globalAlpha = 0.22;
  context.strokeStyle = "#a9d9dc";
  context.lineWidth = 1.2;
  for (let latitude = -75; latitude <= 75; latitude += 15) {
    const [, y] = project(0, latitude);
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
  for (let longitude = -180; longitude <= 180; longitude += 20) {
    const [x] = project(longitude, 0);
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  context.restore();

  const clouds = [
    [0.22,0.23,0.13,0.025], [0.42,0.57,0.16,0.018],
    [0.68,0.32,0.18,0.022], [0.83,0.71,0.12,0.018]
  ];
  context.save();
  context.globalCompositeOperation = "screen";
  clouds.forEach(([x, y, rx, ry]) => {
    const gradient = context.createRadialGradient(x * width, y * height, 0, x * width, y * height, rx * width);
    gradient.addColorStop(0, "rgba(220,245,240,0.13)");
    gradient.addColorStop(1, "rgba(220,245,240,0)");
    context.fillStyle = gradient;
    context.fillRect((x - rx) * width, (y - rx) * height, rx * 2 * width, rx * 2 * height);
  });
  context.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.offset.x = EARTH_TEXTURE_OFFSET_X;
  texture.anisotropy = 2;
  texture.needsUpdate = true;
  return texture;
}

function createEarthGraticule(radius) {
  const group = new THREE.Group();
  const material = new THREE.LineBasicMaterial({
    color: 0xb9e8eb,
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const segments = 160;

  for (let latitude = -75; latitude <= 75; latitude += 15) {
    const angle = THREE.MathUtils.degToRad(latitude);
    const points = [];
    for (let index = 0; index < segments; index += 1) {
      const longitude = (index / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(
        -radius * Math.cos(angle) * Math.sin(longitude),
        radius * Math.sin(angle),
        radius * Math.cos(angle) * Math.cos(longitude)
      ));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    group.add(new THREE.LineLoop(geometry, material));
  }

  for (let longitude = -180; longitude < 180; longitude += 20) {
    const angle = THREE.MathUtils.degToRad(longitude);
    const points = [];
    for (let index = 0; index <= 80; index += 1) {
      const latitude = -Math.PI / 2 + (index / 80) * Math.PI;
      points.push(new THREE.Vector3(
        -radius * Math.cos(latitude) * Math.sin(angle),
        radius * Math.sin(latitude),
        radius * Math.cos(latitude) * Math.cos(angle)
      ));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    group.add(new THREE.Line(geometry, material));
  }

  return group;
}

function createEarthMarkers() {
  const group = new THREE.Group();
  const locations = [
    { lat: 41.31, lon: 69.28, primary: true },
    { lat: 39.65, lon: 66.97, local: true },
    { lat: 39.77, lon: 64.42, local: true },
    { lat: 41.38, lon: 60.36, local: true },
    { lat: 42.46, lon: 59.61, local: true },
    { lat: 51.51, lon: -0.12 },
    { lat: 40.71, lon: -74.01 },
    { lat: 35.68, lon: 139.69 },
    { lat: -33.87, lon: 151.21 }
  ];
  const dotMaterial = new THREE.MeshBasicMaterial({ color: 0xbdeeff });
  const primaryMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const haloMaterial = new THREE.MeshBasicMaterial({
    color: 0x9ee5ff,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending
  });

  locations.forEach((location) => {
    const latitude = THREE.MathUtils.degToRad(location.lat);
    const longitude = THREE.MathUtils.degToRad(location.lon);
    const normal = new THREE.Vector3(
      -Math.cos(latitude) * Math.sin(longitude),
      Math.sin(latitude),
      Math.cos(latitude) * Math.cos(longitude)
    ).normalize();

    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(location.primary ? 0.025 : location.local ? 0.018 : 0.016, 12, 12),
      location.primary ? primaryMaterial : dotMaterial
    );
    dot.position.copy(normal.clone().multiplyScalar(1.145));
    group.add(dot);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(location.primary ? 0.052 : location.local ? 0.039 : 0.034, 0.0025, 5, 32),
      haloMaterial
    );
    halo.position.copy(normal.clone().multiplyScalar(1.15));
    halo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    group.add(halo);
  });

  return group;
}

function createNodeMaterial(pointerUniform) {
  const timeUniform = uniform(0);
  const uvNode = uv();

  const broadWave = sin(
    positionLocal.y.mul(4.2).add(timeUniform.mul(0.72))
  ).mul(0.026);
  const crossWave = sin(
    positionLocal.x.mul(6.3).sub(timeUniform.mul(0.46))
  ).mul(0.018);
  const radialWave = sin(
    length(positionLocal.xy).mul(11.0).sub(timeUniform.mul(0.58))
  ).mul(0.014);

  const pointerField = normalLocal.x.mul(pointerUniform.x)
    .add(normalLocal.y.mul(pointerUniform.y))
    .mul(0.052);

  const material = new THREE.MeshStandardNodeMaterial({
    metalness: 0.58,
    roughness: 0.24
  });

  material.positionNode = positionLocal.add(
    normalLocal.mul(broadWave.add(crossWave).add(radialWave).add(pointerField))
  );

  const latitude = sin(
    uvNode.y.mul(54.0).add(timeUniform.mul(0.22)).add(uvNode.x.mul(8.0))
  );
  const longitude = sin(uvNode.x.mul(42.0).sub(timeUniform.mul(0.16)));
  const contour = float(1.0).sub(abs(latitude.mul(longitude))).clamp(0.0, 1.0).pow(18.0);

  const flow = sin(
    uvNode.x.mul(8.0).add(
      sin(uvNode.y.mul(7.0).add(timeUniform.mul(0.07))).mul(1.5)
    )
  ).mul(0.5).add(0.5);

  const pointerDistance = length(
    uvNode.sub(vec2(0.5, 0.5).add(pointerUniform.mul(0.24)))
  );
  const pointerGlow = float(1.0).sub(pointerDistance.mul(4.8)).clamp(0.0, 1.0).pow(2.0);

  const deep = color(0x062b3c);
  const forest = color(0x0e6275);
  const acid = color(0x65d9f5);
  const pearl = color(0xe6f5f5);

  material.colorNode = mix(deep, forest, flow)
    .add(acid.mul(contour.mul(0.34)))
    .add(acid.mul(pointerGlow.mul(0.12)));

  material.emissiveNode = acid.mul(
    contour.mul(0.16).add(pointerGlow.mul(0.12))
  ).add(pearl.mul(flow.mul(0.025)));

  material.userData.timeUniform = timeUniform;
  material.userData.pointerUniform = pointerUniform;
  return material;
}

function createLegacyMaterial(legacy, earthTexture) {
  return new legacy.MeshStandardMaterial({
    map: earthTexture,
    color: 0xffffff,
    metalness: 0.18,
    roughness: 0.76,
    emissive: 0x071b25,
    emissiveIntensity: 0.12
  });
}

export default function HeroScene() {
  const hostRef = useRef(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const [satelliteMode, setSatelliteMode] = useState(false);
  const [satelliteMeta, setSatelliteMeta] = useState({
    status: "loading-historical", date: "2004-01", message: "NASA BLUE MARBLE / LOADING"
  });
  const [selectedPoint, setSelectedPoint] = useState({
    lat: 41.31, lon: 69.28, source: "Toshkent", countryName: "O‘zbekiston", countryCode: "UZ"
  });
  const countryLookupRef = useRef(0);
  const sceneActionsRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const onSatelliteStatus = (event) => setSatelliteMeta(event.detail);
    const onEarthCoordinate = (event) => {
      const coordinates = event.detail;
      const lookupId = ++countryLookupRef.current;
      setSelectedPoint({ ...coordinates, source: "GLOBUSDAN TANLANDI", countryName: "Davlat aniqlanmoqda…" });
      findCountryAtPoint(coordinates.lat, coordinates.lon, import.meta.env.BASE_URL)
        .then((country) => {
          if (lookupId !== countryLookupRef.current) return;
          setSelectedPoint((current) => ({
            ...current,
            countryName: country ? country.name : "Davlat chegarasi aniqlanmadi",
            countryCode: country?.iso2 || null
          }));
        })
        .catch(() => {
          if (lookupId !== countryLookupRef.current) return;
          setSelectedPoint((current) => ({ ...current, countryName: "Davlat ma’lumoti yuklanmadi" }));
        });
    };
    host.addEventListener("talqerin:earth-satellite-status", onSatelliteStatus);
    host.addEventListener("talqerin:earth-coordinate", onEarthCoordinate);
    return () => {
      host.removeEventListener("talqerin:earth-satellite-status", onSatelliteStatus);
      host.removeEventListener("talqerin:earth-coordinate", onEarthCoordinate);
    };
  }, []);

  const toggleAutoRotate = () => {
    autoRotateRef.current = !autoRotateRef.current;
    setAutoRotate(autoRotateRef.current);
  };
  const toggleSatelliteMode = () => {
    const next = !satelliteMode;
    setSatelliteMode(next);
    sceneActionsRef.current?.setSatelliteMode?.(next);
  };
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    let legacyThree = null;
    let rafId = 0;
    let lastFrameTime = 0;
    let resizeObserver;
    let intersectionObserver;
    let disposed = false;
    let inView = true;
    let highResolutionTextureLoading = false;
    let pageVisible = !document.hidden;
    let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isMobile = window.matchMedia("(max-width: 700px)").matches;
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const deviceMemory = Number(navigator.deviceMemory || 0);
    const coreCount = Number(navigator.hardwareConcurrency || 0);
    const lowPower = isMobile || reducedMotion ||
      connection?.saveData === true ||
      ["slow-2g", "2g", "3g"].includes(connection?.effectiveType) ||
      (deviceMemory > 0 && deviceMemory <= 4) ||
      (coreCount > 0 && coreCount <= 4);

    // Prefer a stable frame rate over maximum detail on constrained hardware.
    const graphicsProfile = {
      pixelRatioCap: lowPower ? (isMobile ? 0.88 : 0.92) : 1.15,
      sphereSegments: lowPower ? 48 : 72,
      maxFps: lowPower ? 20 : 30
    };
    host.dataset.graphicsProfile = lowPower ? "low-power" : "standard";
    host.dataset.renderMaxFps = String(graphicsProfile.maxFps);
    host.dataset.globeScene = "minimal-earth";
    const pixelRatio = () => Math.min(
      window.devicePixelRatio || 1,
      graphicsProfile.pixelRatioCap
    );

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(host.clientWidth, 1) / Math.max(host.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0, 4.42);

    const core = new THREE.Group();
    scene.add(core);

    const pointerUniform = uniform(new THREE.Vector2(0, 0));
    const shaderMaterial = createNodeMaterial(pointerUniform);
    shaderMaterial.transparent = true;
    shaderMaterial.opacity = 0.105;
    shaderMaterial.side = THREE.BackSide;
    shaderMaterial.depthWrite = false;

    let fallbackEarthTexture = createFallbackEarthTexture();
    let activeEarthTexture = fallbackEarthTexture;
    let nasaEarthTexture = null;
    let gibsEarthTexture = null;
    let satelliteRequestId = 0;
    let satelliteActive = false;
    const earthMaterial = new THREE.MeshStandardMaterial({
      map: activeEarthTexture,
      metalness: 0.025,
      roughness: 0.88,
      emissive: 0x030a11,
      emissiveIntensity: 0.08
    });
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(
        1.12,
        graphicsProfile.sphereSegments,
        graphicsProfile.sphereSegments
      ),
      earthMaterial
    );
    core.add(sphere);

    const cloudTexture = createCloudTexture(lowPower ? 128 : 256);
    const cloudMaterial = new THREE.MeshStandardMaterial({
      map: cloudTexture,
      color: 0xffffff,
      transparent: true,
      opacity: 0.42,
      roughness: 1,
      metalness: 0,
      depthWrite: false
    });
    const cloudLayer = new THREE.Mesh(
      new THREE.SphereGeometry(1.136, graphicsProfile.sphereSegments, graphicsProfile.sphereSegments),
      cloudMaterial
    );
    cloudLayer.renderOrder = 2;
    core.add(cloudLayer);

    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.165, 64, 64),
      shaderMaterial
    );
    core.add(atmosphere);

    const wireSphere = createEarthGraticule(1.124);
    core.add(wireSphere);
    const earthMarkers = createEarthMarkers();
    core.add(earthMarkers);

    // A single lightweight selection marker highlights the chosen globe point.
    const selectedMarker = new THREE.Group();
    const selectedMarkerDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.027, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xe4f8ff, toneMapped: false })
    );
    const selectedMarkerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.057, 0.0045, 6, 22),
      new THREE.MeshBasicMaterial({ color: 0x90ddff, transparent: true, opacity: 0.95, toneMapped: false })
    );
    selectedMarker.add(selectedMarkerDot, selectedMarkerRing);
    selectedMarker.visible = false;
    core.add(selectedMarker);

    const setSelectionMarker = (latitude, longitude) => {
      const lat = THREE.MathUtils.degToRad(latitude);
      const lon = THREE.MathUtils.degToRad(longitude);
      const direction = new THREE.Vector3(
        -Math.sin(lon) * Math.cos(lat),
        Math.sin(lat),
        Math.cos(lon) * Math.cos(lat)
      ).normalize();
      selectedMarker.position.copy(direction.clone().multiplyScalar(1.142));
      selectedMarker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), direction);
      selectedMarker.visible = true;
    };

    const raycaster = new THREE.Raycaster();
    const raycastPoint = new THREE.Vector2();
    const earthTextureLoader = new THREE.TextureLoader();
    earthTextureLoader.setCrossOrigin("anonymous");

    const applyEarthTexture = (texture) => {
      if (!texture || disposed) return;
      activeEarthTexture = texture;
      sphere.material.map = texture;
      sphere.material.needsUpdate = true;
    };
    const emitSatelliteStatus = (detail) => {
      host.dataset.earthSatelliteStatus = detail.status;
      host.dispatchEvent(new CustomEvent("talqerin:earth-satellite-status", { detail }));
    };
    const restoreHistoricalTexture = () => {
      satelliteActive = false;
      satelliteRequestId += 1;
      cloudLayer.visible = !satelliteActive;
      if (gibsEarthTexture) {
        gibsEarthTexture.dispose();
        gibsEarthTexture = null;
      }
      if (nasaEarthTexture) {
        applyEarthTexture(nasaEarthTexture);
        emitSatelliteStatus({
          status: "historical",
          date: "2004-01",
          message: "NASA BLUE MARBLE / JAN 2004"
        });
      } else {
        applyEarthTexture(fallbackEarthTexture);
        emitSatelliteStatus({
          status: "fallback",
          date: null,
          message: "PROCEDURAL EARTH / FAST MODE"
        });
        // The initial Blue Marble request is already running; avoid duplicate downloads.
        loadHistoricalEarthTexture();
      }
    };
    const loadGibsDate = (dates, dateIndex, requestId) => {
      if (disposed || requestId !== satelliteRequestId || !satelliteActive) return;
      const date = dates[dateIndex];
      let resolved = false;
      const onFailure = (error) => {
        if (resolved || disposed || requestId !== satelliteRequestId || !satelliteActive) return;
        resolved = true;
        if (dateIndex + 1 < dates.length) {
          loadGibsDate(dates, dateIndex + 1, requestId);
          return;
        }
        satelliteActive = false;
        cloudLayer.visible = !satelliteActive;
        applyEarthTexture(nasaEarthTexture || fallbackEarthTexture);
        emitSatelliteStatus({
          status: nasaEarthTexture ? "unavailable" : "fallback",
          date: null,
          message: nasaEarthTexture ? "GIBS UNAVAILABLE · BLUE MARBLE ACTIVE" : "GIBS UNAVAILABLE · PROCEDURAL EARTH ACTIVE"
        });
        if (error) console.warn("NASA GIBS daily imagery unavailable; historical Earth texture remains active.", error);
      };

      try {
        earthTextureLoader.load(
          buildGibsNrtWmsUrl(date),
          (texture) => {
            if (resolved || disposed || requestId !== satelliteRequestId || !satelliteActive) {
              texture.dispose();
              return;
            }
            resolved = true;
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.wrapS = THREE.RepeatWrapping;
            texture.offset.x = EARTH_TEXTURE_OFFSET_X;
            texture.anisotropy = Math.min(renderer?.capabilities?.getMaxAnisotropy?.() ?? 4, 8);
            texture.needsUpdate = true;
            if (gibsEarthTexture) gibsEarthTexture.dispose();
            gibsEarthTexture = texture;
            applyEarthTexture(texture);
            emitSatelliteStatus({
              status: "ready",
              date,
              message: "NASA MODIS TERRA / " + date + " UTC"
            });
          },
          undefined,
          onFailure
        );
      } catch (error) {
        onFailure(error);
      }
    };
    const setSatelliteLayer = (enabled) => {
      if (!enabled) {
        restoreHistoricalTexture();
        return;
      }
      satelliteActive = true;
      cloudLayer.visible = false;
      satelliteRequestId += 1;
      const requestId = satelliteRequestId;
      emitSatelliteStatus({
        status: "loading",
        date: null,
        message: "REQUESTING NASA GIBS DAILY IMAGE…"
      });
      let dates;
      try {
        dates = getRecentGibsDates(new Date(), [2, 3, 4, 5, 6]);
      } catch (error) {
        satelliteActive = false;
        cloudLayer.visible = !satelliteActive;
        emitSatelliteStatus({ status: "unavailable", date: null, message: "DATE SERVICE UNAVAILABLE" });
        console.warn("NASA GIBS date selection failed.", error);
        return;
      }
      loadGibsDate(dates, 0, requestId);
    };

    host.dataset.earthTextureStatus = "loading-high-resolution";
    const initialSourceLabel = host.querySelector(".earth-hud-source");
    if (initialSourceLabel) initialSourceLabel.textContent = "NASA BLUE MARBLE / LOADING";

    const loadHistoricalEarthTexture = () => {
      if (disposed || nasaEarthTexture || highResolutionTextureLoading || satelliteActive) return;
      highResolutionTextureLoading = true;
      host.dataset.earthTextureStatus = "loading-high-resolution";
      emitSatelliteStatus({
        status: "loading-historical",
        date: "2004-01",
        message: "NASA BLUE MARBLE / LOADING"
      });

      earthTextureLoader.load(
        EARTH_TEXTURE_URL,
        (sourceTexture) => {
          void (async () => {
            let texture = sourceTexture;
            try {
              const image = sourceTexture.image;
              const sourceWidth = image?.naturalWidth || image?.width || 0;
              const sourceHeight = image?.naturalHeight || image?.height || 0;
              const deviceTextureLimit = renderer?.capabilities?.maxTextureSize || 4096;
              const maxDimension = Math.min(lowPower ? 3072 : 4096, deviceTextureLimit);
              const scale = Math.min(1, maxDimension / Math.max(sourceWidth, sourceHeight, 1));

              // Preserve NASA surface detail while avoiding an oversized GPU texture.
              if (scale < 1) {
                const resizeWidth = Math.max(1, Math.round(sourceWidth * scale));
                const resizeHeight = Math.max(1, Math.round(sourceHeight * scale));
                let resizedImage = null;
                if (typeof createImageBitmap === "function") {
                  try {
                    resizedImage = await createImageBitmap(image, {
                      resizeWidth,
                      resizeHeight,
                      resizeQuality: "high"
                    });
                  } catch (resizeError) {
                    console.warn("Off-thread NASA texture resize was unavailable; using a canvas resize.", resizeError);
                  }
                }
                if (!resizedImage) {
                  const canvas = document.createElement("canvas");
                  canvas.width = resizeWidth;
                  canvas.height = resizeHeight;
                  const context = canvas.getContext("2d", { alpha: false });
                  if (!context) throw new Error("A 2D canvas is required to prepare the NASA Earth raster.");
                  context.drawImage(image, 0, 0, resizeWidth, resizeHeight);
                  resizedImage = canvas;
                }
                if (disposed) {
                  resizedImage.close?.();
                  sourceTexture.dispose();
                  return;
                }
                texture = new THREE.Texture(resizedImage);
                sourceTexture.dispose();
                texture.needsUpdate = true;
              }

              if (disposed) {
                texture.image?.close?.();
                texture.dispose();
                return;
              }

              texture.colorSpace = THREE.SRGBColorSpace;
              texture.wrapS = THREE.RepeatWrapping;
              texture.offset.x = EARTH_TEXTURE_OFFSET_X;
              texture.anisotropy = Math.min(renderer?.capabilities?.getMaxAnisotropy?.() ?? 2, 4);
              texture.needsUpdate = true;
              nasaEarthTexture = texture;
              if (!satelliteActive) {
                applyEarthTexture(texture);
                const sourceLabel = host.querySelector(".earth-hud-source");
                if (sourceLabel) sourceLabel.textContent = "NASA BLUE MARBLE / JAN 2004";
                emitSatelliteStatus({
                  status: "historical",
                  date: "2004-01",
                  message: "NASA BLUE MARBLE / JAN 2004"
                });
              }
              fallbackEarthTexture?.dispose();
              fallbackEarthTexture = null;
              host.dataset.earthTextureStatus = "nasa-blue-marble";
              host.dataset.earthTextureDimensions = String(texture.image.width) + "x" + String(texture.image.height);
            } catch (error) {
              if (texture !== sourceTexture) {
                texture.image?.close?.();
                texture.dispose();
              }
              sourceTexture.dispose();
              if (disposed) return;
              host.dataset.earthTextureStatus = "procedural-fallback";
              if (!nasaEarthTexture && !satelliteActive) {
                const sourceLabel = host.querySelector(".earth-hud-source");
                if (sourceLabel) sourceLabel.textContent = "PROCEDURAL / FAST MODE";
                emitSatelliteStatus({
                  status: "fallback",
                  date: null,
                  message: "NASA TEXTURE UNAVAILABLE / PROCEDURAL EARTH ACTIVE"
                });
              }
              console.warn("NASA Blue Marble could not be prepared; using the local Earth fallback.", error);
              highResolutionTextureLoading = false;
              return;
            }
            highResolutionTextureLoading = false;
          })();
        },
        undefined,
        (error) => {
          highResolutionTextureLoading = false;
          if (disposed) return;
          host.dataset.earthTextureStatus = "procedural-fallback";
          if (!nasaEarthTexture && !satelliteActive) {
            const sourceLabel = host.querySelector(".earth-hud-source");
            if (sourceLabel) sourceLabel.textContent = "PROCEDURAL / FAST MODE";
            emitSatelliteStatus({
              status: "fallback",
              date: null,
              message: "NASA TEXTURE UNAVAILABLE / PROCEDURAL EARTH ACTIVE"
            });
          }
          console.warn("NASA Blue Marble could not be loaded; using the local Earth fallback.", error);
        }
      );
    };

    scene.add(new THREE.HemisphereLight(0xb8d8f5, 0x101c22, 0.48));
    const sunlight = new THREE.DirectionalLight(0xffe8ce, 2.35);
    sunlight.position.set(-4.8, 2.3, 5.8);
    scene.add(sunlight);
    const rimLight = new THREE.PointLight(0x3b9ed8, 4.5, 9, 2);
    rimLight.position.set(-2.7, -1.8, 1.4);
    scene.add(rimLight);
    const instrumentLight = new THREE.PointLight(0xc8ecff, 5.5, 7, 2);
    instrumentLight.position.set(2.5, 2.1, 3.0);
    scene.add(instrumentLight);

    const pointer = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    const clock = new THREE.Clock();
    const initialEarthLatitude = THREE.MathUtils.degToRad(41.31);
    const initialEarthLongitude = THREE.MathUtils.degToRad(69.28);
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let dragStart = null;
    core.rotation.set(initialEarthLatitude, initialEarthLongitude, 0);

    const canAnimate = () => !disposed && inView && pageVisible;

    function useCssFallback(error) {
      console.warn("TALQERIN GPU rendering stopped; switching to the CSS artwork.", error);
      stopLoop();
      host.classList.add("scene-webgl-unavailable");
      host.dataset.renderer = "css";
      renderer?.domElement?.remove();
      renderer?.dispose();
      renderer = null;
    }

    function renderSafely() {
      if (disposed || !renderer) return false;
      try {
        renderer.render(scene, camera);
        return true;
      } catch (error) {
        useCssFallback(error);
        return false;
      }
    }

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height || !renderer) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(pixelRatio());
      renderer.setSize(width, height, false);
      if (reducedMotion) renderOnce();
    };

    const renderFrame = (timestamp = 0) => {
      if (!canAnimate() || !renderer) return;

      const frameInterval = 1000 / graphicsProfile.maxFps;
      if (lastFrameTime && timestamp - lastFrameTime < frameInterval) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      lastFrameTime = timestamp;

      const elapsed = clock.getElapsedTime();
      const motionScale = reducedMotion ? 0 : 1;
      const autoMotion = autoRotateRef.current ? motionScale : 0;

      smoothPointer.lerp(pointer, 0.045);
      shaderMaterial.userData.pointerUniform.value.copy(smoothPointer);
      shaderMaterial.userData.timeUniform.value = elapsed * motionScale;

      core.rotation.y = initialEarthLongitude + elapsed * 0.055 * autoMotion
        + smoothPointer.x * 0.13 + dragOffsetY;
      core.rotation.x = initialEarthLatitude + Math.sin(elapsed * 0.16) * 0.045 * autoMotion
        - smoothPointer.y * 0.08 + dragOffsetX;
      if (selectedMarker.visible && !reducedMotion) selectedMarker.scale.setScalar(1 + Math.sin(elapsed * 3.1) * 0.1);
      cloudLayer.rotation.y = -elapsed * 0.018 * autoMotion;
      if (!renderSafely()) return;
      if (!reducedMotion) rafId = requestAnimationFrame(renderFrame);
    };

    function renderOnce() {
      if (disposed || !renderer) return;
      smoothPointer.copy(pointer);
      shaderMaterial.userData.pointerUniform.value.copy(pointer);
      core.rotation.y = initialEarthLongitude + smoothPointer.x * 0.13 + dragOffsetY;
      core.rotation.x = initialEarthLatitude - smoothPointer.y * 0.08 + dragOffsetX;
      renderSafely();
    }

    sceneActionsRef.current = {
      setSatelliteMode: setSatelliteLayer,
      renderOnce
    };

    function startLoop() {
      if (!canAnimate() || reducedMotion || rafId) return;
      clock.start();
      lastFrameTime = 0;
      rafId = requestAnimationFrame((timestamp) => {
        rafId = 0;
        renderFrame(timestamp);
      });
    }

    function stopLoop() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    const onContextLost = (event) => {
      event.preventDefault();
      useCssFallback(new Error("WebGL context was lost"));
    };

    const onPointerDown = (event) => {
      if (event.target.closest?.(".earth-control-dock")) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (event.target.closest?.(".hero-canvas")) {
        void preloadCountryBoundaries(import.meta.env.BASE_URL).catch(() => undefined);
      }
      const rect = host.getBoundingClientRect();
      dragStart = {
        pointerId: event.pointerId,
        clientX: event.clientX,
        clientY: event.clientY,
        width: Math.max(rect.width, 1),
        height: Math.max(rect.height, 1),
        offsetX: dragOffsetX,
        offsetY: dragOffsetY,
        startedOnCanvas: Boolean(event.target.closest?.(".hero-canvas")),
        moved: false
      };
      host.setPointerCapture?.(event.pointerId);
      host.classList.add("is-dragging");
    };

    const onPointerMove = (event) => {
      const rect = host.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      pointer.y = -((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      host.style.setProperty("--pointer-x", pointer.x.toFixed(3));
      host.style.setProperty("--pointer-y", pointer.y.toFixed(3));
      if (dragStart?.pointerId === event.pointerId) {
        const pixelDistance = Math.hypot(event.clientX - dragStart.clientX, event.clientY - dragStart.clientY);
        dragStart.moved = pixelDistance > 5;
        const dx = (event.clientX - dragStart.clientX) / dragStart.width;
        const dy = (event.clientY - dragStart.clientY) / dragStart.height;
        dragOffsetY = dragStart.offsetY + dx * Math.PI * 1.6;
        dragOffsetX = THREE.MathUtils.clamp(dragStart.offsetX + dy * Math.PI, -1.05, 1.05);
      }
      if (reducedMotion && canAnimate()) renderOnce();
    };

    const onPointerUp = (event) => {
      if (dragStart?.pointerId !== event.pointerId) return;
      const interaction = dragStart;
      if (interaction.startedOnCanvas && !interaction.moved) {
        const rect = host.getBoundingClientRect();
        raycastPoint.x = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        raycastPoint.y = -(((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
        raycaster.setFromCamera(raycastPoint, camera);
        core.updateMatrixWorld(true);
        const hit = raycaster.intersectObject(sphere, false)[0];
        if (hit) {
          const local = sphere.worldToLocal(hit.point.clone());
          const latitude = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(local.y / 1.12, -1, 1)));
          const longitude = THREE.MathUtils.radToDeg(Math.atan2(-local.x, local.z));
          const lat = Number(latitude.toFixed(4));
          const lon = Number(longitude.toFixed(4));
          setSelectionMarker(lat, lon);
          host.dispatchEvent(new CustomEvent("talqerin:earth-coordinate", {
            detail: { lat, lon }
          }));
          // The globe click itself opens directions; no adjacent map button is added.
          window.open(buildGoogleMapsDirectionsUrl(lat, lon), "_blank", "noopener,noreferrer");
        }
      }
      dragStart = null;
      host.classList.remove("is-dragging");
      if (host.hasPointerCapture?.(event.pointerId)) host.releasePointerCapture(event.pointerId);
      if (reducedMotion && canAnimate()) renderOnce();
    };

    const onPointerLeave = () => {
      if (dragStart) return;
      pointer.set(0, 0);
      if (reducedMotion && canAnimate()) renderOnce();
    };

    const onVisibilityChange = () => {
      pageVisible = !document.hidden;
      if (canAnimate() && !reducedMotion) startLoop();
      else stopLoop();
    };

    const onMotionPreferenceChange = (event) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stopLoop();
        renderOnce();
      } else if (canAnimate()) {
        startLoop();
      }
    };

    const setupObservers = () => {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      intersectionObserver = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (canAnimate() && !reducedMotion) startLoop();
        else {
          stopLoop();
          if (inView && reducedMotion) renderOnce();
        }
      }, { rootMargin: "120px 0px", threshold: 0.01 });
      intersectionObserver.observe(host);
    };

    const init = async () => {
      try {
        renderer = new THREE.WebGPURenderer({
          alpha: true,
          antialias: false,
          powerPreference: lowPower ? "low-power" : "high-performance",
          stencil: false,
          depth: true
        });
        renderer.setPixelRatio(pixelRatio());
        renderer.setSize(host.clientWidth || 640, host.clientHeight || 480, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;

        // WebGPURenderer chooses WebGPU where available and can use WebGL 2 as its backend fallback.
        await renderer.init();
      } catch (error) {
        console.warn("WebGPU renderer could not initialize; switching to the standard WebGL fallback.", error);
        renderer?.dispose();
        renderer = null;

        try {
          legacyThree = await import("three");
          renderer = new legacyThree.WebGLRenderer({
            alpha: true,
            antialias: false,
            powerPreference: lowPower ? "low-power" : "high-performance",
            stencil: false
          });
          sphere.material.dispose();
          sphere.material = createLegacyMaterial(legacyThree, activeEarthTexture);
          atmosphere.material.dispose();
          atmosphere.material = new legacyThree.MeshBasicMaterial({
            color: 0x43c7e8,
            transparent: true,
            opacity: 0.10,
            side: legacyThree.BackSide,
            blending: legacyThree.AdditiveBlending,
            depthWrite: false
          });
          renderer.setPixelRatio(pixelRatio());
          renderer.setSize(host.clientWidth || 640, host.clientHeight || 480, false);
          renderer.outputColorSpace = legacyThree.SRGBColorSpace;
          renderer.toneMapping = legacyThree.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.08;
        } catch (fallbackError) {
          console.warn("No supported GPU renderer was found; using the CSS fallback.", fallbackError);
          host.classList.add("scene-webgl-unavailable");
          host.dataset.renderer = "css";
          return;
        }
      }

      if (disposed) {
        renderer?.dispose();
        return;
      }

      renderer.domElement.setAttribute("aria-hidden", "true");
      renderer.domElement.className = "hero-canvas";
      host.dataset.renderer = renderer.isWebGPURenderer ? "three-universal" : "legacy-webgl2";
      renderer.domElement.addEventListener("webglcontextlost", onContextLost, false);
      host.appendChild(renderer.domElement);

      host.addEventListener("pointerdown", onPointerDown);
      host.addEventListener("pointermove", onPointerMove, { passive: true });
      host.addEventListener("pointerup", onPointerUp);
      host.addEventListener("pointercancel", onPointerUp);
      host.addEventListener("lostpointercapture", onPointerUp);
      host.addEventListener("pointerleave", onPointerLeave, { passive: true });
      document.addEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.addEventListener?.("change", onMotionPreferenceChange);

      setupObservers();
      renderOnce();
      if (!reducedMotion) startLoop();

      // Blue Marble is the default surface; daily MODIS imagery remains an optional overlay.
      loadHistoricalEarthTexture();

    };

    init();    init();

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerup", onPointerUp);
      host.removeEventListener("pointercancel", onPointerUp);
      host.removeEventListener("lostpointercapture", onPointerUp);
      host.removeEventListener("pointerleave", onPointerLeave);
      renderer?.domElement?.removeEventListener("webglcontextlost", onContextLost, false);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotionQuery.removeEventListener?.("change", onMotionPreferenceChange);

      fallbackEarthTexture?.dispose();
      nasaEarthTexture?.dispose();
      gibsEarthTexture?.dispose();
      sceneActionsRef.current = null;
      cloudTexture.dispose();
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });

      renderer?.dispose();
      renderer?.domElement?.remove();
    };
  }, []);

  const satelliteStatusLabel = satelliteMeta.status === "ready"
    ? "NASA MODIS / " + satelliteMeta.date
    : satelliteMeta.status === "loading"
      ? "NASA MODIS / YUKLANMOQDA"
      : satelliteMeta.status === "loading-historical"
        ? "NASA BLUE MARBLE / YUKLANMOQDA"
        : satelliteMeta.status === "unavailable"
          ? "NASA MODIS / MAVJUD EMAS"
          : satelliteMeta.status === "fallback"
            ? "ZAXIRA TASVIR"
            : "NASA BLUE MARBLE / 2004";

  return (
    <div className="hero-scene" ref={hostRef} aria-label="NASA Blue Marble asosidagi interaktiv Yer globusi. Globusni aylantiring, nuqtani tanlang va Google Maps yo‘nalishini oching." role="group">
      <span className="earth-css-fallback" aria-hidden="true" />
      <div className="earth-control-dock" aria-label="Yer globusi boshqaruvlari" onPointerDown={(event) => event.stopPropagation()} onPointerUp={(event) => event.stopPropagation()}>
        <div className="earth-dock-location" aria-live="polite">
          <span className="earth-dock-status" aria-hidden="true" />
          <div className="earth-dock-copy">
            <strong>{selectedPoint.countryName || "Globusdan nuqta tanlang"}</strong>
            <span>{selectedCoordinate}</span>
            <small>{satelliteStatusLabel}</small>
          </div>
        </div>
        <div className="earth-dock-actions">
          <button className="earth-dock-mode" type="button" aria-label="NASA MODIS kunlik tasviri" aria-pressed={satelliteMode} onClick={toggleSatelliteMode}>
            {satelliteMode ? "NASA LIVE" : "BLUE MARBLE"}
          </button>
          <button className="earth-rotate-toggle" type="button" aria-label="Avtomatik aylanish" aria-pressed={autoRotate} onClick={toggleAutoRotate}>
            <span>{autoRotate ? "Ⅱ" : "↻"}</span>
          </button>
          <a className="earth-map-link" href={buildGoogleMapsDirectionsUrl(selectedPoint.lat, selectedPoint.lon)} target="_blank" rel="noopener noreferrer" aria-label="Tanlangan koordinatani Google Maps’da ochish">MAPS ↗</a>
        </div>
      </div>
    </div>
  );
}
