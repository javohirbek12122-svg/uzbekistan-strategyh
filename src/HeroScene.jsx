import { useEffect, useRef, useState } from "react";
import * as THREE from "three/webgpu";
import { generateFibonacciShell } from "./engine/fibonacci";
import { generateParticleField } from "./engine/particleField";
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

const EARTH_CITIES = [
  { name: "Toshkent", lat: 41.31, lon: 69.28 },
  { name: "Samarqand", lat: 39.65, lon: 66.97 },
  { name: "Buxoro", lat: 39.77, lon: 64.42 },
  { name: "Xiva", lat: 41.38, lon: 60.36 },
  { name: "Nukus", lat: 42.46, lon: 59.61 }
];

function formatCoordinate(value, positive, negative) {
  return Math.abs(value).toFixed(2) + "° " + (value >= 0 ? positive : negative);
}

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
  const [layerVisibility, setLayerVisibility] = useState({
    clouds: true, graticule: true, cities: true, atmosphere: true, orbits: true
  });
  const layerVisibilityRef = useRef(layerVisibility);
  layerVisibilityRef.current = layerVisibility;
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
  const [focusedCity, setFocusedCity] = useState("Toshkent");
  const countryLookupRef = useRef(0);
  const earthObjectsRef = useRef(null);
  const sceneActionsRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const onSatelliteStatus = (event) => setSatelliteMeta(event.detail);
    const onEarthCoordinate = (event) => {
      const coordinates = event.detail;
      const lookupId = ++countryLookupRef.current;
      setSelectedPoint({ ...coordinates, source: "GLOBUSDAN TANLANDI", countryName: "Davlat aniqlanmoqda…" });
      setFocusedCity("");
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

  useEffect(() => {
    const objects = earthObjectsRef.current;
    if (!objects) return;
    objects.clouds.visible = layerVisibility.clouds && !objects.satelliteActive();
    objects.graticule.visible = layerVisibility.graticule;
    objects.cities.visible = layerVisibility.cities;
    objects.atmosphere.visible = layerVisibility.atmosphere;
    objects.orbits.forEach((ring) => { ring.visible = layerVisibility.orbits; });
  }, [layerVisibility]);

  const toggleLayer = (key) => {
    setLayerVisibility((current) => ({ ...current, [key]: !current[key] }));
  };
  const toggleAutoRotate = () => {
    autoRotateRef.current = !autoRotateRef.current;
    setAutoRotate(autoRotateRef.current);
  };
  const toggleSatelliteMode = () => {
    const next = !satelliteMode;
    setSatelliteMode(next);
    sceneActionsRef.current?.setSatelliteMode?.(next);
  };
  const focusCity = (city) => {
    setFocusedCity(city.name);
    countryLookupRef.current += 1;
    setSelectedPoint({ lat: city.lat, lon: city.lon, source: city.name, countryName: "O‘zbekiston", countryCode: "UZ" });
    autoRotateRef.current = false;
    setAutoRotate(false);
    sceneActionsRef.current?.focusCity?.(city);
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
    let particleUpgradeTimer = 0;
    let particleUpgradeIdle = 0;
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
      particleCount: lowPower ? 96 : 320,
      sphereSegments: lowPower ? 48 : 72,
      ringSegments: lowPower ? 64 : 112,
      mathParticleCount: lowPower ? 48 : 112,
      maxFps: lowPower ? 20 : 30
    };
    host.dataset.graphicsProfile = lowPower ? "low-power" : "standard";
    host.dataset.renderMaxFps = String(graphicsProfile.maxFps);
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
    camera.position.set(0, 0, 4.8);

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
      cloudLayer.visible = layerVisibilityRef.current.clouds;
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
        cloudLayer.visible = layerVisibilityRef.current.clouds;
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
        cloudLayer.visible = layerVisibilityRef.current.clouds;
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

    const ringSpecs = [
      { radius: 1.47, tube: 0.008, color: 0xb9eaff, opacity: 0.72, rotation: [0.85, 0.2, 0.25] },
      { radius: 1.65, tube: 0.005, color: 0xe7f1d2, opacity: 0.25, rotation: [1.18, -0.48, 0.78] },
      { radius: 1.82, tube: 0.004, color: 0xb9eaff, opacity: 0.22, rotation: [0.22, 1.15, -0.38] }
    ];

    const rings = ringSpecs.map((spec) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(spec.radius, spec.tube, 5, graphicsProfile.ringSegments),
        new THREE.MeshBasicMaterial({
          color: spec.color,
          transparent: true,
          opacity: spec.opacity,
          blending: THREE.AdditiveBlending
        })
      );
      ring.rotation.set(...spec.rotation);
      core.add(ring);
      return ring;
    });

    earthObjectsRef.current = {
      clouds: cloudLayer,
      graticule: wireSphere,
      cities: earthMarkers,
      atmosphere,
      orbits: rings,
      satelliteActive: () => satelliteActive
    };
    const initialVisibility = layerVisibilityRef.current;
    cloudLayer.visible = initialVisibility.clouds;
    wireSphere.visible = initialVisibility.graticule;
    earthMarkers.visible = initialVisibility.cities;
    atmosphere.visible = initialVisibility.atmosphere;
    rings.forEach((ring) => { ring.visible = initialVisibility.orbits; });

    const particleCount = graphicsProfile.particleCount;
    const particleSeed = 0x54414c51;
    const particleRadius = 2.8;
    // Paint a deterministic TypeScript baseline immediately; the worker then
    // upgrades it with the identical Rust/WASM kernel when available.
    const particlePositions = generateFibonacciShell(
      particleCount,
      particleSeed,
      particleRadius
    );
    const referenceParticlePositions = particlePositions.slice();

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(particlePositions, 3)
    );
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xa4e6ff,
      size: 0.012,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // A second, lighter mathematical flow field sits behind the central form.
    // The pointer repulsion is bounded and damped, so particles return smoothly.
    const mathField = new THREE.Group();
    mathField.position.z = -1.05;
    scene.add(mathField);

    const mathParticleCount = graphicsProfile.mathParticleCount;
    const mathGoldenAngle = Math.PI * (3 - Math.sqrt(5));
    const mathBasePositions = new Float32Array(mathParticleCount * 3);
    const mathPositions = new Float32Array(mathParticleCount * 3);

    for (let index = 0; index < mathParticleCount; index += 1) {
      const angle = index * mathGoldenAngle;
      const radius = 0.22 + Math.sqrt((index + 0.5) / mathParticleCount) * 2.05;
      const offset = index * 3;
      mathBasePositions[offset] = Math.cos(angle) * radius;
      mathBasePositions[offset + 1] = Math.sin(angle) * radius * 0.72;
      mathBasePositions[offset + 2] = Math.sin(angle * 1.7) * 0.12;
      mathPositions.set(mathBasePositions.subarray(offset, offset + 3), offset);
    }

    const mathGeometry = new THREE.BufferGeometry();
    mathGeometry.setAttribute("position", new THREE.BufferAttribute(mathPositions, 3));
    const mathMaterial = new THREE.PointsMaterial({
      color: 0x89d5f4,
      size: lowPower ? 0.012 : 0.015,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const mathPoints = new THREE.Points(mathGeometry, mathMaterial);
    mathPoints.renderOrder = 1;
    mathField.add(mathPoints);
    host.dataset.mathField = "active";
    host.dataset.mathParticles = String(mathParticleCount);

    // Lissajous, rose-curve and spirograph paths provide readable mathematical
    // structure without introducing a large shader or simulation dependency.
    const equationLines = new THREE.Group();
    equationLines.position.z = -0.92;
    scene.add(equationLines);

    function createEquationLine(sample, tint, opacity) {
      const samples = lowPower ? 72 : 120;
      const positions = new Float32Array(samples * 3);
      for (let index = 0; index < samples; index += 1) {
        const t = (index / (samples - 1)) * Math.PI * 2;
        const [x, y] = sample(t);
        const offset = index * 3;
        positions[offset] = x;
        positions[offset + 1] = y;
        positions[offset + 2] = Math.sin(t * 2.0) * 0.018;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const material = new THREE.LineBasicMaterial({
        color: tint,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      return new THREE.Line(geometry, material);
    }

    equationLines.add(createEquationLine(
      (t) => [1.72 * Math.sin(3 * t), 1.12 * Math.sin(2 * t + 0.42)],
      0xb9eaff,
      0.16
    ));
    equationLines.add(createEquationLine(
      (t) => {
        const radius = 1.34 * Math.cos(2.5 * t);
        return [radius * Math.cos(2 * t), radius * Math.sin(2 * t)];
      },
      0xb0e6f7,
      0.11
    ));
    equationLines.add(createEquationLine(
      (t) => [
        0.94 * Math.sin(5 * t) + 0.27 * Math.sin(7 * t),
        0.94 * Math.cos(5 * t) - 0.27 * Math.cos(7 * t)
      ],
      0x69bfe9,
      0.14
    ));
    equationLines.renderOrder = 0;

    // TALQERIN's own Studio / Lab / Products identity is displayed as a floating 3D card.
    // The original vector artwork is a texture on a beveled physical card, not a flat DOM overlay.
    const posterGroup = new THREE.Group();
    // Keep the card inside the viewport on narrow and wide hero canvases.
    const posterBaseX = isMobile ? 0.70 : 0.80;
    posterGroup.position.set(posterBaseX, -0.43, 1.18);
    posterGroup.rotation.set(0.045, -0.16, -0.04);
    posterGroup.scale.setScalar(isMobile ? 0.82 : 1);
    scene.add(posterGroup);

    const posterFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.67, 0.84, 0.042),
      new THREE.MeshPhysicalMaterial({
        color: 0x102b43,
        metalness: 0.76,
        roughness: 0.24,
        clearcoat: 0.72,
        clearcoatRoughness: 0.2
      })
    );
    posterGroup.add(posterFrame);

    const posterFaceMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide
    });
    const posterFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.642, 0.803),
      posterFaceMaterial
    );
    posterFace.position.z = 0.022;
    posterGroup.add(posterFace);

    const posterBorder = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.682, 0.852, 0.05)),
      new THREE.LineBasicMaterial({
        color: 0xb9eaff,
        transparent: true,
        opacity: 0.58
      })
    );
    posterGroup.add(posterBorder);

    let posterTexture = null;
    const posterTextureLoader = new THREE.TextureLoader();
    posterTextureLoader.load(
      `${import.meta.env.BASE_URL}talqerin-studio-card.svg`,
      (texture) => {
        if (disposed) {
          texture.dispose();
          return;
        }
        posterTexture = texture;
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = Math.min(renderer?.capabilities?.getMaxAnisotropy?.() ?? 4, 8);
        posterFaceMaterial.map = texture;
        posterFaceMaterial.needsUpdate = true;
        host.dataset.posterStatus = "loaded";
      },
      undefined,
      (error) => {
        host.dataset.posterStatus = "css-fallback";
        host.classList.add("poster-texture-fallback");
        console.warn("The TALQERIN studio card texture could not be loaded; using its image fallback.", error);
      }
    );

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

    function updateMathematicalField(elapsed, motionScale) {
      const positionAttribute = mathGeometry.attributes.position;
      const targetDistance = camera.position.z - mathField.position.z;
      const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * targetDistance;
      const halfWidth = halfHeight * camera.aspect;
      const pointerX = smoothPointer.x * halfWidth;
      const pointerY = smoothPointer.y * halfHeight;
      const repulsionRadius = isMobile ? 0.48 : 0.68;

      for (let index = 0; index < mathParticleCount; index += 1) {
        const offset = index * 3;
        const phase = index * mathGoldenAngle;
        const baseX = mathBasePositions[offset];
        const baseY = mathBasePositions[offset + 1];
        const waveX = Math.sin(elapsed * 0.36 + phase) * 0.042 * motionScale;
        const waveY = Math.cos(elapsed * 0.29 + phase * 0.73) * 0.038 * motionScale;
        const dx = baseX + waveX - pointerX;
        const dy = baseY + waveY - pointerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const influence = Math.max(0, 1 - distance / repulsionRadius);
        const force = influence * influence * (isMobile ? 0.25 : 0.38);
        const inverseDistance = distance > 0.0001 ? 1 / distance : 0;

        const targetX = baseX + waveX + dx * inverseDistance * force;
        const targetY = baseY + waveY + dy * inverseDistance * force;
        const targetZ = mathBasePositions[offset + 2]
          + Math.sin(elapsed * 0.48 + phase) * 0.026 * motionScale
          + force * 0.08;

        mathPositions[offset] += (targetX - mathPositions[offset]) * 0.14;
        mathPositions[offset + 1] += (targetY - mathPositions[offset + 1]) * 0.14;
        mathPositions[offset + 2] += (targetZ - mathPositions[offset + 2]) * 0.14;
      }

      positionAttribute.needsUpdate = true;
    }

    async function upgradeParticleDistribution() {
      host.dataset.computeStatus = "running";
      try {
        const result = await generateParticleField(
          particleCount,
          particleSeed,
          particleRadius
        );
        if (disposed) return;

        let maxParityError = 0;
        for (let index = 0; index < referenceParticlePositions.length; index += 1) {
          maxParityError = Math.max(
            maxParityError,
            Math.abs(referenceParticlePositions[index] - result.positions[index])
          );
        }
        if (maxParityError > 1e-4) {
          throw new Error("Rust/WASM and TypeScript particle fields exceeded the parity tolerance.");
        }

        particlePositions.set(result.positions);
        particleGeometry.attributes.position.needsUpdate = true;
        host.dataset.computeStatus = "ready";
        host.dataset.computeBackend = result.backend;
        host.dataset.computePoints = String(result.count);
        host.dataset.computeMs = result.computeMs.toFixed(3);
        host.dataset.computeRoundTripMs = result.roundTripMs.toFixed(3);
        host.dataset.computeParityError = maxParityError.toExponential(3);
      } catch (error) {
        host.dataset.computeStatus = "fallback";
        host.dataset.computeBackend = "typescript-main";
        console.warn("TALQERIN compute engine used its deterministic fallback.", error);
      }
    }

    function useCssFallback(error) {
      console.warn("TALQERIN GPU rendering stopped; switching to the CSS artwork.", error);
      stopLoop();
      host.classList.add("scene-webgl-unavailable");
      host.dataset.renderer = "css";
      host.dataset.posterStatus = host.dataset.posterStatus || "css-fallback";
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
      rings[0].rotation.z += 0.00045 * autoMotion;
      rings[1].rotation.y -= 0.00032 * autoMotion;
      rings[2].rotation.x += 0.00025 * autoMotion;
      particles.rotation.y = elapsed * 0.012 * autoMotion;
      particles.rotation.x = Math.sin(elapsed * 0.11) * 0.07 * autoMotion;

      updateMathematicalField(elapsed, motionScale);
      equationLines.rotation.z = elapsed * 0.018 * motionScale;
      equationLines.rotation.x = Math.sin(elapsed * 0.16) * 0.035 * motionScale;
      posterGroup.position.x = posterBaseX + smoothPointer.x * 0.035;
      posterGroup.position.y = -0.43 + Math.sin(elapsed * 0.72) * 0.026 * autoMotion
        + smoothPointer.y * 0.025;
      posterGroup.rotation.y = -0.16 + Math.sin(elapsed * 0.34) * 0.024 * autoMotion
        - smoothPointer.x * 0.018;
      posterGroup.rotation.z = -0.04 + Math.cos(elapsed * 0.27) * 0.012 * autoMotion;

      if (!renderSafely()) return;
      if (!reducedMotion) rafId = requestAnimationFrame(renderFrame);
    };

    function renderOnce() {
      if (disposed || !renderer) return;
      smoothPointer.copy(pointer);
      shaderMaterial.userData.pointerUniform.value.copy(pointer);
      core.rotation.y = initialEarthLongitude + smoothPointer.x * 0.13 + dragOffsetY;
      core.rotation.x = initialEarthLatitude - smoothPointer.y * 0.08 + dragOffsetX;
      updateMathematicalField(clock.getElapsedTime(), 0);
      renderSafely();
    }

    const focusCityInScene = (city) => {
      dragOffsetY = THREE.MathUtils.degToRad(city.lon - 69.28);
      dragOffsetX = THREE.MathUtils.degToRad(city.lat - 41.31);
      setSelectionMarker(city.lat, city.lon);
      pointer.set(0, 0);
      renderOnce();
    };
    sceneActionsRef.current = {
      setSatelliteMode: setSatelliteLayer,
      focusCity: focusCityInScene,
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
      if (event.target.closest?.(".earth-observatory-panel")) return;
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
          host.dataset.posterStatus = "css-fallback";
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

    // Keep worker/WASM initialization out of the first interactive window.
    // Constrained devices keep the deterministic TypeScript baseline and do no extra work.
    if (lowPower) {
      host.dataset.computeStatus = "ready";
      host.dataset.computeBackend = "typescript-baseline";
      host.dataset.computePoints = String(particleCount);
      host.dataset.computeMs = "0.000";
      host.dataset.computeRoundTripMs = "0.000";
    } else {
      const upgradeWhenIdle = () => {
        if (disposed) return;
        void upgradeParticleDistribution();
      };
      particleUpgradeTimer = window.setTimeout(() => {
        if ("requestIdleCallback" in window) {
          particleUpgradeIdle = window.requestIdleCallback(upgradeWhenIdle, { timeout: 3200 });
        } else {
          upgradeWhenIdle();
        }
      }, 1100);
    }
    init();

    return () => {
      disposed = true;
      window.clearTimeout(particleUpgradeTimer);
      if (particleUpgradeIdle) window.cancelIdleCallback?.(particleUpgradeIdle);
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

      posterTexture?.dispose();
      fallbackEarthTexture?.dispose();
      nasaEarthTexture?.dispose();
      gibsEarthTexture?.dispose();
      earthObjectsRef.current = null;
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

  const selectedCoordinate = formatCoordinate(selectedPoint.lat, "N", "S")
    + " / " + formatCoordinate(selectedPoint.lon, "E", "W");
  const satelliteStatusText = satelliteMeta.status === "ready"
    ? "DAILY COMPOSITE / " + satelliteMeta.date + " UTC"
    : satelliteMeta.status === "loading"
      ? "NASA GIBS / SO‘ROV BAJARILMOQDA"
      : satelliteMeta.status === "loading-historical"
        ? "NASA BLUE MARBLE / YUKLANMOQDA"
        : satelliteMeta.status === "unavailable"
        ? "NASA GIBS / MAVJUD EMAS"
        : satelliteMeta.status === "fallback"
          ? "PROCEDURAL / TEZKOR REJIM"
          : "HISTORICAL / JAN 2004";

  return (
    <div className="hero-scene" ref={hostRef} aria-label="NASA Earth Observatory: xarita qatlamlari, shaharlar va koordinatalarni interaktiv o‘rganish." role="group">
      <span className="earth-css-fallback" aria-hidden="true" />
      <div className="earth-hud" aria-hidden="true">
        <div className="earth-hud-top">
          <span className="earth-hud-mark"><i />PLANETARY DATA / 001</span>
          <span className="earth-hud-source">CONNECTING TO BLUE MARBLE</span>
        </div>
        <div className="earth-hud-bottom">
          <div><span>ORIGIN / TASHKENT</span><strong>41.31° N <i>·</i> 69.28° E</strong></div>
          <div><span>REFERENCE / EARTH</span><strong>RADIUS 6,371 KM</strong></div>
        </div>
        <span className="earth-hud-drag">DRAG TO ROTATE <b>↗</b></span>
      </div>
      <div className="earth-observatory-panel" aria-label="Earth Observatory boshqaruv paneli" onPointerDown={(event) => event.stopPropagation()} onPointerUp={(event) => event.stopPropagation()}>
        <div className="earth-panel-head">
          <span className="earth-panel-kicker"><i />EARTH OBSERVATORY / 001</span>
          <span className="earth-panel-live">{satelliteMeta.status === "ready" || satelliteMeta.status === "historical" ? "DATA READY" : satelliteMeta.status === "loading" || satelliteMeta.status === "loading-historical" ? "CONNECTING" : "LAYER CONTROL"}</span>
        </div>
        <div className="earth-panel-primary">
          <button className="earth-panel-mode" type="button" aria-label="NASA MODIS kunlik tasviri" aria-pressed={satelliteMode} onClick={toggleSatelliteMode}>
            <span className="earth-panel-mode-dot" />
            <span><strong>{satelliteMode ? "MODIS TRUE COLOR" : "BLUE MARBLE"}</strong><small>{satelliteStatusText}</small></span>
            <b>{satelliteMode ? "NRT" : "2004"}</b>
          </button>
          <button className="earth-rotate-toggle" type="button" aria-label="Avtomatik aylanish" aria-pressed={autoRotate} onClick={toggleAutoRotate}>
            <span>{autoRotate ? "Ⅱ" : "↻"}</span>{autoRotate ? "PAUSE" : "ROTATE"}
          </button>
        </div>
        <div className="earth-panel-group">
          <span className="earth-panel-label">LAYERS / QATLAMLAR</span>
          <div className="earth-layer-chips">
            <button type="button" aria-label="Bulutlar qatlami" aria-pressed={layerVisibility.clouds} onClick={() => toggleLayer("clouds")}>CLOUDS</button>
            <button type="button" aria-label="Koordinata to‘ri" aria-pressed={layerVisibility.graticule} onClick={() => toggleLayer("graticule")}>GRID</button>
            <button type="button" aria-label="Shahar markerlari" aria-pressed={layerVisibility.cities} onClick={() => toggleLayer("cities")}>CITIES</button>
            <button type="button" aria-label="Atmosfera qatlami" aria-pressed={layerVisibility.atmosphere} onClick={() => toggleLayer("atmosphere")}>ATMOS</button>
            <button type="button" aria-label="Orbital yo‘llar" aria-pressed={layerVisibility.orbits} onClick={() => toggleLayer("orbits")}>ORBIT</button>
          </div>
        </div>
        <div className="earth-panel-group">
          <span className="earth-panel-label">FOCUS / O‘ZBEKISTON</span>
          <div className="earth-city-list">
            {EARTH_CITIES.map((city) => (
              <button key={city.name} type="button" aria-label={city.name + "ni globus markaziga olish"} aria-pressed={focusedCity === city.name} onClick={() => focusCity(city)}>{city.name}</button>
            ))}
          </div>
        </div>
        <div className="earth-panel-coordinate">
          <span><i />{selectedPoint.source}</span>
          <strong>{selectedCoordinate}</strong>
          <small className="earth-panel-country">{selectedPoint.countryName || "Davlatni tanlash uchun globusni bosing"}</small>
          <a className="earth-map-link" href={buildGoogleMapsDirectionsUrl(selectedPoint.lat, selectedPoint.lon)} target="_blank" rel="noopener noreferrer">ROUTE IN GOOGLE MAPS ↗</a>
        </div>
        <div className="earth-panel-attribution">
          <span>{satelliteMeta.status === "ready" ? "NASA GIBS / DAILY MODIS" : satelliteMeta.status === "historical" || satelliteMeta.status === "loading-historical" ? "NASA EARTH OBSERVATORY / BLUE MARBLE" : "LOCAL PROCEDURAL EARTH / FAST MODE"}</span>
          <a href="https://worldview.earthdata.nasa.gov/" target="_blank" rel="noopener noreferrer">SOURCE ↗</a>
        </div>
      </div>
      <span className="hero-poster-fallback" aria-hidden="true">
        <img
          src={`${import.meta.env.BASE_URL}talqerin-studio-card.svg`}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </span>
      <span className="hero-math-fallback" aria-hidden="true">
        <i>∑</i><i>∫</i><i>∂t</i><i>φ(x,y)</i><i>∇</i><i>πr²</i>
      </span>
      <div className="hero-equation-field" aria-hidden="true">
        <span className="equation-node equation-a">φ(n) = n · 137.5°</span>
        <span className="equation-node equation-b">∇ × F = 0</span>
        <span className="equation-node equation-c">r = √(x² + y²)</span>
        <span className="equation-node equation-d">e<sup>iπ</sup> + 1 = 0</span>
        <span className="equation-node equation-e">O(n log n)</span>
        <span className="equation-node equation-f">θ(t) = ωt + φ</span>
        <span className="equation-node equation-g">Σ xᵢ · wᵢ</span>
        <span className="equation-node equation-h">∂u / ∂t = α∇²u</span>
        <span className="equation-node equation-i">41.31° N / 69.28° E</span>
      </div>
    </div>
  );
}
