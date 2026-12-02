import * as THREE from "three/webgpu";

const CONTINENTS = [
  {
    tint: ["#6f9a56", "#9a9a61", "#c0ae79"],
    points: [[.045,.18],[.075,.135],[.115,.10],[.16,.115],[.205,.14],[.235,.17],[.268,.205],[.274,.24],[.248,.27],[.232,.302],[.237,.333],[.215,.354],[.208,.389],[.186,.41],[.176,.442],[.15,.45],[.131,.418],[.12,.373],[.092,.344],[.078,.304],[.063,.275],[.053,.23]]
  },
  {
    tint: ["#a1a07e", "#b8af8a", "#e1d6ae"],
    points: [[.302,.082],[.327,.044],[.37,.034],[.407,.075],[.414,.129],[.389,.181],[.362,.213],[.329,.196],[.31,.157]]
  },
  {
    tint: ["#557e4c", "#7d9a5b", "#a8a06c"],
    points: [[.265,.435],[.29,.421],[.317,.441],[.338,.48],[.348,.531],[.337,.592],[.324,.653],[.314,.724],[.295,.815],[.279,.887],[.265,.838],[.253,.772],[.243,.702],[.23,.636],[.22,.571],[.226,.511],[.245,.467]]
  },
  {
    tint: ["#678b55", "#9aa06c", "#c6b88d"],
    points: [[.414,.245],[.432,.194],[.464,.168],[.503,.155],[.536,.164],[.562,.145],[.601,.139],[.631,.118],[.671,.125],[.711,.143],[.748,.144],[.781,.157],[.817,.173],[.856,.199],[.883,.221],[.915,.252],[.943,.279],[.952,.319],[.928,.35],[.901,.36],[.868,.342],[.85,.372],[.819,.387],[.787,.37],[.765,.399],[.734,.408],[.71,.393],[.69,.41],[.669,.39],[.648,.377],[.626,.386],[.604,.365],[.578,.363],[.554,.385],[.528,.369],[.505,.379],[.483,.356],[.464,.34],[.443,.316],[.426,.293]]
  },
  {
    tint: ["#b7a36f", "#c7a875", "#e0cc9a"],
    points: [[.475,.392],[.501,.375],[.54,.382],[.567,.397],[.594,.421],[.609,.462],[.593,.514],[.583,.559],[.561,.611],[.544,.664],[.523,.731],[.505,.771],[.484,.715],[.467,.664],[.455,.608],[.443,.556],[.443,.502],[.457,.452]]
  },
  {
    tint: ["#9b995d", "#b0a36c", "#d2c291"],
    points: [[.616,.385],[.643,.387],[.663,.405],[.675,.439],[.671,.469],[.659,.51],[.647,.54],[.632,.512],[.623,.474],[.608,.443]]
  },
  {
    tint: ["#a18a57", "#bca36d", "#d5c394"],
    points: [[.583,.388],[.611,.38],[.632,.397],[.627,.427],[.605,.444],[.588,.435],[.573,.414]]
  },
  {
    tint: ["#72905b", "#93a06b", "#b6b27e"],
    points: [[.692,.391],[.714,.377],[.739,.394],[.753,.418],[.744,.445],[.727,.46],[.711,.438]]
  },
  {
    tint: ["#6d9457", "#8aa16b", "#b5b487"],
    points: [[.772,.383],[.798,.378],[.824,.395],[.843,.427],[.83,.454],[.805,.452],[.785,.424]]
  },
  {
    tint: ["#7e9a60", "#a2a56f", "#c2b68a"],
    points: [[.815,.467],[.838,.453],[.862,.472],[.876,.501],[.861,.528],[.843,.522],[.828,.498]]
  },
  {
    tint: ["#a2a16f", "#c2b37d", "#d8c99d"],
    points: [[.789,.559],[.823,.539],[.86,.552],[.882,.58],[.873,.611],[.847,.632],[.817,.617],[.795,.589]]
  },
  {
    tint: ["#668b57", "#8fa36b", "#b2b58b"],
    points: [[.91,.574],[.928,.566],[.944,.592],[.939,.622],[.921,.638],[.908,.613]]
  },
  {
    tint: ["#a2a17a", "#c5c8ac", "#e3e6d8"],
    points: [[.0,.914],[.08,.925],[.17,.917],[.25,.925],[.34,.914],[.43,.923],[.52,.918],[.62,.926],[.72,.918],[.82,.927],[.91,.914],[1,.923],[1,1],[0,1]]
  }
];

const CITIES = [
  [-74,40],[ -118,34],[-99,19],[-46,-23],[-58,-34],[-3,52],[2,49],[31,30],[55,25],
  [77,28],[72,19],[121,31],[116,40],[139,36],[127,37],[103,1],[151,-34],[3,6],[37,56],[28,-26]
];

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function traceLand(context, points, width, height) {
  context.beginPath();
  points.forEach(([x, y], index) => {
    const px = x * width;
    const py = y * height;
    if (index === 0) context.moveTo(px, py);
    else context.lineTo(px, py);
  });
  context.closePath();
}

function drawContour(context, width, height, seed, opacity) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  context.save();
  context.globalAlpha = opacity;
  context.strokeStyle = "#dbe4b3";
  context.lineWidth = Math.max(0.65, width / 2600);
  for (let index = 0; index < 22; index += 1) {
    const baseY = (index + 1) / 23 * height;
    context.beginPath();
    for (let step = 0; step <= 100; step += 1) {
      const x = step / 100 * width;
      const wave = Math.sin(x / width * Math.PI * (2.6 + index % 4) + seed * golden) * height * 0.009;
      const wave2 = Math.cos(x / width * Math.PI * (5.4 + index % 3) + seed * 0.2) * height * 0.004;
      const y = baseY + wave + wave2;
      if (step === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  }
  context.restore();
}

function makeSurface(width, height) {
  const canvas = makeCanvas(width, height);
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Canvas 2D context is unavailable.");

  const ocean = context.createLinearGradient(0, 0, 0, height);
  ocean.addColorStop(0, "#122d48");
  ocean.addColorStop(0.18, "#0c4366");
  ocean.addColorStop(0.48, "#07527a");
  ocean.addColorStop(0.72, "#0a4165");
  ocean.addColorStop(1, "#142b48");
  context.fillStyle = ocean;
  context.fillRect(0, 0, width, height);

  const oceanGlow = context.createRadialGradient(width * 0.48, height * 0.48, width * 0.04, width * 0.48, height * 0.48, width * 0.55);
  oceanGlow.addColorStop(0, "rgba(62, 153, 183, .23)");
  oceanGlow.addColorStop(1, "rgba(1, 18, 39, .05)");
  context.fillStyle = oceanGlow;
  context.fillRect(0, 0, width, height);

  context.save();
  context.globalAlpha = 0.11;
  context.strokeStyle = "#8fd3e4";
  context.lineWidth = 0.7;
  for (let index = 0; index <= 12; index += 1) {
    const y = index / 12 * height;
    context.beginPath();
    context.moveTo(0, y);
    context.bezierCurveTo(width * .31, y + 8, width * .62, y - 9, width, y + 2);
    context.stroke();
  }
  context.restore();

  CONTINENTS.forEach((land, index) => {
    traceLand(context, land.points, width, height);
    const gradient = context.createLinearGradient(0, height * .1, 0, height * .92);
    gradient.addColorStop(0, land.tint[2]);
    gradient.addColorStop(.32, land.tint[0]);
    gradient.addColorStop(.72, land.tint[1]);
    gradient.addColorStop(1, land.tint[2]);
    context.save();
    context.shadowColor = "rgba(96, 190, 149, .45)";
    context.shadowBlur = width * .002;
    context.fillStyle = gradient;
    context.fill();
    context.shadowBlur = 0;
    context.globalAlpha = .18;
    context.strokeStyle = "#f1e9c1";
    context.lineWidth = Math.max(1, width / 1500);
    context.stroke();
    context.clip();
    drawContour(context, width, height, index + 3, .24);
    context.globalAlpha = .14;
    for (let band = 0; band < 10; band += 1) {
      const y = height * (.16 + band * .071);
      context.beginPath();
      context.ellipse(width * (.14 + (index * .061) % .72), y, width * .08, height * .018, (index - band) * .08, 0, Math.PI * 2);
      context.strokeStyle = "#233b26";
      context.lineWidth = Math.max(1, width / 1000);
      context.stroke();
    }
    context.restore();
  });

  // Subtle polar ice caps and high-altitude snow detail.
  const ice = context.createLinearGradient(0, 0, 0, height * .17);
  ice.addColorStop(0, "rgba(226, 239, 229, .96)");
  ice.addColorStop(1, "rgba(226, 239, 229, 0)");
  context.fillStyle = ice;
  context.fillRect(0, 0, width, height * .17);
  const southIce = context.createLinearGradient(0, height * .82, 0, height);
  southIce.addColorStop(0, "rgba(220, 232, 224, 0)");
  southIce.addColorStop(1, "rgba(238, 244, 235, .98)");
  context.fillStyle = southIce;
  context.fillRect(0, height * .82, width, height * .18);

  // City-light clusters are part of the map, not interactive markers.
  context.save();
  for (const [longitude, latitude] of CITIES) {
    const x = (longitude + 180) / 360 * width;
    const y = (90 - latitude) / 180 * height;
    const glow = context.createRadialGradient(x, y, 0, x, y, width * .014);
    glow.addColorStop(0, "rgba(255, 220, 130, .62)");
    glow.addColorStop(1, "rgba(255, 190, 90, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(x, y, width * .014, 0, Math.PI * 2);
    context.fill();
    for (let point = 0; point < 8; point += 1) {
      const a = point * 2.399;
      const r = width * (.0015 + (point % 3) * .0008);
      context.fillStyle = "rgba(255, 229, 158, .68)";
      context.beginPath();
      context.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.max(.6, width * .00045), 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();

  context.save();
  context.strokeStyle = "rgba(160, 219, 224, .11)";
  context.lineWidth = Math.max(0.6, width / 2600);
  for (let longitude = 0; longitude <= 360; longitude += 30) {
    const x = longitude / 360 * width;
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let latitude = 0; latitude <= 180; latitude += 30) {
    const y = latitude / 180 * height;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
  context.restore();

  return canvas;
}

function makeHeightMap(width, height) {
  const canvas = makeCanvas(width, height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D context is unavailable.");
  context.fillStyle = "#171b25";
  context.fillRect(0, 0, width, height);
  CONTINENTS.forEach((land, index) => {
    traceLand(context, land.points, width, height);
    context.fillStyle = ["#aab5a0", "#c6c7af", "#8eae85", "#b8aa89"][index % 4];
    context.fill();
  });
  return canvas;
}

function makeClouds(width, height, lowPower) {
  const canvas = makeCanvas(width, height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D context is unavailable.");
  let seed = 71421;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  context.save();
  context.globalCompositeOperation = "screen";
  const bands = lowPower ? 90 : 180;
  for (let index = 0; index < bands; index += 1) {
    const x = random() * width;
    const y = height * (.12 + random() * .75);
    const length = width * (.006 + random() * .026);
    const thickness = height * (.0015 + random() * .005);
    context.fillStyle = "rgba(226, 242, 245, " + (.05 + random() * .14).toFixed(3) + ")";
    context.beginPath();
    context.ellipse(x, y, length, thickness, (random() - .5) * .28, 0, Math.PI * 2);
    context.fill();
  }
  for (let index = 0; index < 28; index += 1) {
    const x = random() * width;
    const y = height * (.18 + random() * .65);
    context.strokeStyle = "rgba(233, 245, 246, .17)";
    context.lineWidth = height * (.004 + random() * .01);
    context.beginPath();
    context.moveTo(x - width * .035, y + height * .012);
    context.bezierCurveTo(x - width * .01, y - height * .035, x + width * .02, y + height * .025, x + width * .06, y - height * .01);
    context.stroke();
  }
  context.restore();
  return canvas;
}

export function createEarthTextures(lowPower = false) {
  const width = lowPower ? 1024 : 2048;
  const height = width / 2;
  const surface = new THREE.CanvasTexture(makeSurface(width, height));
  const heightMap = new THREE.CanvasTexture(makeHeightMap(width, height));
  const clouds = new THREE.CanvasTexture(makeClouds(width, height, lowPower));
  surface.colorSpace = THREE.SRGBColorSpace;
  clouds.colorSpace = THREE.SRGBColorSpace;
  surface.anisotropy = 8;
  clouds.anisotropy = 4;
  surface.needsUpdate = true;
  heightMap.needsUpdate = true;
  clouds.needsUpdate = true;
  return { surface, heightMap, clouds };
}
