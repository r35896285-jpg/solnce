import * as THREE from 'three';
import type { CelestialBody } from '@/types/body';

interface AtmosphereSpec {
  color: string;
  opacity: number;
  scale: number;
}

export interface BodyVisualSpec {
  map?: THREE.Texture;
  bumpMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
  emissiveMap?: THREE.Texture;
  ringMap?: THREE.Texture;
  ringAlphaMap?: THREE.Texture;
  cloudsMap?: THREE.Texture;
  atmosphere?: AtmosphereSpec;
  material: {
    color?: string;
    emissive?: string;
    emissiveIntensity?: number;
    roughness: number;
    metalness: number;
    bumpScale?: number;
  };
  glow?: {
    color: string;
    opacity: number;
    scale: number;
  };
}

const textureCache = new Map<string, BodyVisualSpec>();

function hash(seed: number, x: number, y: number) {
  let h = seed ^ (x * 374761393) ^ (y * 668265263);
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function valueNoise(seed: number, x: number, y: number) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const sx = x - x0;
  const sy = y - y0;
  const n00 = hash(seed, x0, y0);
  const n10 = hash(seed, x1, y0);
  const n01 = hash(seed, x0, y1);
  const n11 = hash(seed, x1, y1);
  const ix0 = THREE.MathUtils.lerp(n00, n10, sx);
  const ix1 = THREE.MathUtils.lerp(n01, n11, sx);
  return THREE.MathUtils.lerp(ix0, ix1, sy);
}

function fractalNoise(seed: number, x: number, y: number, octaves = 5) {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += valueNoise(seed + i * 101, x * frequency, y * frequency) * amplitude;
    norm += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return value / norm;
}

function makeDataTexture(width: number, height: number, painter: (data: Uint8ClampedArray) => void, colorSpace?: THREE.ColorSpace) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  const image = ctx.createImageData(width, height);
  painter(image.data);
  ctx.putImageData(image, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  if (colorSpace) tex.colorSpace = colorSpace;
  return tex;
}

function lerpColor(a: string, b: string, t: number) {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return ca.lerp(cb, t);
}

function fillTexture(
  width: number,
  height: number,
  fill: (u: number, v: number) => { r: number; g: number; b: number; a?: number },
) {
  return makeDataTexture(width, height, (data) => {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const c = fill(x / width, y / height);
        data[idx] = c.r;
        data[idx + 1] = c.g;
        data[idx + 2] = c.b;
        data[idx + 3] = c.a ?? 255;
      }
    }
  }, THREE.SRGBColorSpace);
}

function fillGrayTexture(width: number, height: number, fill: (u: number, v: number) => number) {
  return makeDataTexture(width, height, (data) => {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const g = THREE.MathUtils.clamp(Math.round(fill(x / width, y / height) * 255), 0, 255);
        data[idx] = g;
        data[idx + 1] = g;
        data[idx + 2] = g;
        data[idx + 3] = 255;
      }
    }
  });
}

function craterField(seed: number, u: number, v: number, count = 28) {
  let effect = 0;
  for (let i = 0; i < count; i++) {
    const cx = hash(seed + i * 7, i, 11);
    const cy = hash(seed + i * 13, 3, i);
    const r = 0.015 + hash(seed + i * 19, i, 99) * 0.06;
    const dx = Math.min(Math.abs(u - cx), 1 - Math.abs(u - cx));
    const dy = v - cy;
    const d = Math.sqrt(dx * dx + dy * dy);
    const rim = smoothstep(r * 0.65, r, d) * (1 - smoothstep(r, r * 1.35, d));
    const bowl = 1 - smoothstep(0, r, d);
    effect += rim * 0.45 - bowl * 0.25;
  }
  return effect;
}

function makeMercuryMap() {
  return fillTexture(1024, 512, (u, v) => {
    const lat = Math.abs(v - 0.5) * 2;
    const noise = fractalNoise(11, u * 8, v * 8, 6);
    const crater = craterField(57, u, v, 36);
    const base = 0.42 + noise * 0.3 + crater * 0.35 - lat * 0.08;
    const c = lerpColor('#4e4844', '#b7afa5', THREE.MathUtils.clamp(base, 0, 1));
    return { r: c.r * 255, g: c.g * 255, b: c.b * 255 };
  });
}

function makeMercuryBump() {
  return fillGrayTexture(1024, 512, (u, v) => THREE.MathUtils.clamp(0.45 + fractalNoise(23, u * 10, v * 10, 5) * 0.2 + craterField(57, u, v, 36), 0, 1));
}

function makeVenusMap() {
  return fillTexture(1024, 512, (u, v) => {
    const bands = Math.sin((v * 18 + u * 2.5) * Math.PI) * 0.08;
    const swirls = fractalNoise(99, u * 7 + bands * 3, v * 11, 6);
    const c = lerpColor('#a97a47', '#efe0a9', THREE.MathUtils.clamp(0.2 + swirls * 0.95, 0, 1));
    return { r: c.r * 255, g: c.g * 255, b: c.b * 255 };
  });
}

function earthLandMask(u: number, v: number) {
  const lat = (v - 0.5) * Math.PI;
  const lon = (u - 0.5) * Math.PI * 2;
  const n1 = fractalNoise(301, u * 2.8 + 7, v * 2.8 + 3, 5);
  const n2 = fractalNoise(411, u * 6.2 - 3, v * 6.2 + 9, 4);
  const belts = Math.sin(lon * 1.8) * 0.08 + Math.cos(lat * 2.7) * 0.1;
  return n1 * 0.75 + n2 * 0.25 + belts - 0.47;
}

function makeEarthMap() {
  return fillTexture(1024, 512, (u, v) => {
    const land = earthLandMask(u, v);
    const lat = Math.abs(v - 0.5) * 2;
    const noise = fractalNoise(313, u * 14, v * 14, 4);
    const ice = smoothstep(0.74, 0.94, lat + noise * 0.08);
    let color = new THREE.Color('#0a2d5f');
    if (land > 0) {
      const elevation = THREE.MathUtils.clamp(land * 1.8 + noise * 0.25, 0, 1);
      color = lerpColor('#345f2a', '#a99468', elevation);
      if (elevation > 0.72) color = lerpColor('#7e755e', '#b8b0a3', (elevation - 0.72) / 0.28);
    } else {
      const ocean = THREE.MathUtils.clamp(0.25 + noise * 0.35 - land * 0.45, 0, 1);
      color = lerpColor('#0a2145', '#2d7cbe', ocean);
    }
    if (ice > 0.02) color.lerp(new THREE.Color('#f4fbff'), ice * 0.88);
    return { r: color.r * 255, g: color.g * 255, b: color.b * 255 };
  });
}

function makeEarthBump() {
  return fillGrayTexture(1024, 512, (u, v) => {
    const land = earthLandMask(u, v);
    const noise = fractalNoise(333, u * 12, v * 12, 5);
    const lat = Math.abs(v - 0.5) * 2;
    const ice = smoothstep(0.78, 0.95, lat + noise * 0.06) * 0.18;
    return THREE.MathUtils.clamp(0.32 + Math.max(0, land) * 0.45 + noise * 0.15 + ice, 0, 1);
  });
}

function makeEarthRoughness() {
  return fillGrayTexture(1024, 512, (u, v) => {
    const land = earthLandMask(u, v);
    const noise = fractalNoise(335, u * 9, v * 9, 4);
    return land > 0 ? THREE.MathUtils.clamp(0.72 + noise * 0.12, 0.4, 1) : THREE.MathUtils.clamp(0.1 + noise * 0.06, 0.04, 0.3);
  });
}

function makeCloudMap() {
  return fillTexture(1024, 512, (u, v) => {
    const n = fractalNoise(777, u * 11.5, v * 7.5, 6);
    const bands = Math.sin((u * 5.5 + v * 18) * Math.PI) * 0.07;
    const cloud = smoothstep(0.54, 0.74, n + bands);
    const alpha = Math.round(cloud * 255);
    return { r: 255, g: 255, b: 255, a: alpha };
  });
}

function makeEarthNightLights() {
  return fillTexture(1024, 512, (u, v) => {
    const land = earthLandMask(u, v);
    const urban = fractalNoise(909, u * 24, v * 24, 5);
    const cluster = fractalNoise(911, u * 7, v * 7, 3);
    const light = land > 0.04 ? smoothstep(0.62, 0.83, urban * 0.75 + cluster * 0.25) * smoothstep(0.04, 0.14, land) : 0;
    const warm = lerpColor('#301000', '#ffb347', light);
    return { r: warm.r * 255 * light, g: warm.g * 255 * light, b: warm.b * 255 * light };
  });
}

function makeMarsMap() {
  return fillTexture(1024, 512, (u, v) => {
    const lat = Math.abs(v - 0.5) * 2;
    const noise = fractalNoise(441, u * 7.5, v * 7.5, 5);
    const high = fractalNoise(442, u * 18, v * 10, 4);
    let color = lerpColor('#70311f', '#cc7551', THREE.MathUtils.clamp(noise * 1.15, 0, 1));
    if (high > 0.78) color = lerpColor('#99624b', '#d8a889', (high - 0.78) / 0.22);
    const caps = smoothstep(0.83, 0.96, lat + noise * 0.04);
    if (caps > 0.02) color.lerp(new THREE.Color('#f2eee7'), caps * 0.95);
    return { r: color.r * 255, g: color.g * 255, b: color.b * 255 };
  });
}

function makeMarsBump() {
  return fillGrayTexture(1024, 512, (u, v) => THREE.MathUtils.clamp(0.4 + fractalNoise(443, u * 14, v * 14, 5) * 0.38, 0, 1));
}

function gasBands(colorA: string, colorB: string, seed: number, contrast = 1) {
  return fillTexture(1024, 512, (u, v) => {
    const y = v - 0.5;
    const wave = Math.sin(y * 38 * Math.PI + fractalNoise(seed, u * 5, v * 3, 3) * 5) * 0.12;
    const turbulence = fractalNoise(seed + 1, u * 18, v * 9, 5) * 0.28;
    const t = THREE.MathUtils.clamp((0.5 + y * contrast + wave + turbulence), 0, 1);
    const c = lerpColor(colorA, colorB, t);
    return { r: c.r * 255, g: c.g * 255, b: c.b * 255 };
  });
}

function addGreatRedSpot(base: THREE.Texture) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return base;
  ctx.drawImage(base.image, 0, 0);
  ctx.fillStyle = 'rgba(195, 95, 54, 0.8)';
  ctx.beginPath();
  ctx.ellipse(730, 290, 80, 45, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(249, 189, 137, 0.35)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(730, 290, 88, 52, -0.2, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function makeRingMaps() {
  const alpha = fillTexture(1024, 32, (u) => {
    const radial = Math.sin(u * 85) * 0.12 + Math.sin(u * 230) * 0.06;
    const gap = Math.abs(u - 0.52) < 0.035 ? 0.16 : 1;
    const density = THREE.MathUtils.clamp(0.28 + fractalNoise(601, u * 30, 0.5, 4) * 0.82 + radial, 0, 1) * gap;
    const a = Math.round(density * 255);
    return { r: a, g: a, b: a };
  });
  const color = fillTexture(1024, 32, (u) => {
    const dust = fractalNoise(602, u * 35, 0.4, 4);
    const c = lerpColor('#8e8268', '#d7ccb5', 0.25 + dust * 0.75);
    return { r: c.r * 255, g: c.g * 255, b: c.b * 255 };
  });
  alpha.colorSpace = THREE.NoColorSpace;
  color.wrapS = alpha.wrapS = THREE.ClampToEdgeWrapping;
  return { color, alpha };
}

export function getBodyVisualSpec(body: CelestialBody): BodyVisualSpec {
  const cached = textureCache.get(body.id);
  if (cached) return cached;

  let spec: BodyVisualSpec;
  switch (body.id) {
    case 'sun':
      spec = {
        material: { color: '#ffbc55', emissive: '#ffb347', emissiveIntensity: 2.8, roughness: 1, metalness: 0 },
        glow: { color: '#ffb347', opacity: 0.32, scale: 1.22 },
      };
      break;
    case 'mercury':
      spec = {
        map: makeMercuryMap(),
        bumpMap: makeMercuryBump(),
        material: { roughness: 0.92, metalness: 0.02, bumpScale: 0.055 },
      };
      break;
    case 'venus':
      spec = {
        map: makeVenusMap(),
        material: { roughness: 1, metalness: 0, emissive: '#6e4a28', emissiveIntensity: 0.08 },
        atmosphere: { color: '#efd8aa', opacity: 0.18, scale: 1.03 },
        glow: { color: '#f7ddb4', opacity: 0.14, scale: 1.12 },
      };
      break;
    case 'earth':
      spec = {
        map: makeEarthMap(),
        bumpMap: makeEarthBump(),
        roughnessMap: makeEarthRoughness(),
        emissiveMap: makeEarthNightLights(),
        cloudsMap: makeCloudMap(),
        material: { roughness: 0.78, metalness: 0, emissive: '#ffb347', emissiveIntensity: 0.65, bumpScale: 0.05 },
        atmosphere: { color: '#79bdfb', opacity: 0.22, scale: 1.025 },
        glow: { color: '#6db8ff', opacity: 0.16, scale: 1.14 },
      };
      break;
    case 'mars':
      spec = {
        map: makeMarsMap(),
        bumpMap: makeMarsBump(),
        material: { roughness: 0.88, metalness: 0, bumpScale: 0.05 },
        atmosphere: { color: '#e7a07d', opacity: 0.08, scale: 1.018 },
      };
      break;
    case 'jupiter': {
      const base = gasBands('#9f7d5a', '#f2d3b0', 501, 1.2);
      spec = {
        map: addGreatRedSpot(base),
        material: { roughness: 0.97, metalness: 0, emissive: '#2b1608', emissiveIntensity: 0.03 },
        atmosphere: { color: '#cfaa8b', opacity: 0.14, scale: 1.02 },
      };
      break;
    }
    case 'saturn': {
      const rings = makeRingMaps();
      spec = {
        map: gasBands('#a38f69', '#e2d4b0', 551, 0.8),
        material: { roughness: 0.98, metalness: 0, emissive: '#281e0d', emissiveIntensity: 0.02 },
        atmosphere: { color: '#d8c79e', opacity: 0.12, scale: 1.02 },
        ringMap: rings.color,
        ringAlphaMap: rings.alpha,
      };
      break;
    }
    case 'uranus':
      spec = {
        map: gasBands('#8dd8d8', '#c5f4ef', 581, 0.16),
        material: { roughness: 0.98, metalness: 0, emissive: '#133335', emissiveIntensity: 0.03 },
        atmosphere: { color: '#a3eceb', opacity: 0.16, scale: 1.025 },
      };
      break;
    case 'neptune':
      spec = {
        map: gasBands('#1f4da6', '#5d8ff0', 591, 0.35),
        material: { roughness: 0.98, metalness: 0, emissive: '#0d1e5f', emissiveIntensity: 0.04 },
        atmosphere: { color: '#72a1ff', opacity: 0.18, scale: 1.028 },
      };
      break;
    default:
      spec = { material: { color: body.placeholderColor, roughness: 0.9, metalness: 0 } };
  }

  textureCache.set(body.id, spec);
  return spec;
}
