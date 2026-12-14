import * as THREE from 'three';
import type { CelestialBody, ScaleMode } from '@/types/body';
import { AU_KM } from './orbit';

/** Научный масштаб: 1 а.е. = 1000 единиц сцены, радиусы — истинные. */
export const SCI_UNITS_PER_AU = 1000;

/** Обзорный масштаб: расстояния сжаты степенной функцией, радиусы планет условно увеличены. */
const OVERVIEW_DIST = (rAu: number) => 12 * Math.pow(rAu, 0.55);
const OVERVIEW_SUN_RADIUS = 3.2;
const OVERVIEW_PLANET_RADIUS = (rKm: number) => 0.5 * Math.pow(rKm / 6371, 0.45);

/** Переводит гелиоцентрический вектор (а.е.) в координаты сцены, сохраняя направление. */
export function toScene(posAu: THREE.Vector3, mode: ScaleMode, out = new THREE.Vector3()) {
  const r = posAu.length();
  if (r === 0) return out.set(0, 0, 0);
  const k = mode === 'scientific' ? SCI_UNITS_PER_AU : OVERVIEW_DIST(r) / r;
  return out.copy(posAu).multiplyScalar(k);
}

/** Экваториальный радиус тела в единицах сцены. */
export function visualRadius(body: CelestialBody, mode: ScaleMode): number {
  if (mode === 'scientific') return (body.equatorialRadiusKm / AU_KM) * SCI_UNITS_PER_AU;
  if (body.type === 'moon') return Math.min(0.22, 0.20 * Math.pow(body.equatorialRadiusKm / 1737.4, .45));
  return body.type === 'star'
    ? OVERVIEW_SUN_RADIUS
    : OVERVIEW_PLANET_RADIUS(body.equatorialRadiusKm);
}

export const DEFAULT_CAMERA: Record<ScaleMode, { position: [number, number, number]; target: [number, number, number] }> = {
  overview: { position: [0, 62, 133], target: [0, 0, 0] },
  scientific: { position: [0, 24000, 58000], target: [0, 0, 0] },
};
