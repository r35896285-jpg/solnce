import * as THREE from 'three';
import type { OrbitElements } from '@/types/body';

const DEG = Math.PI / 180;
export const AU_KM = 149_597_870.7;
/** Юлианская дата эпохи J2000.0. */
export const J2000_JD = 2451545.0;

export const jdFromDate = (d: Date) => d.getTime() / 86_400_000 + 2_440_587.5;
export const dateFromDays = (daysSinceJ2000: number) =>
  new Date((daysSinceJ2000 + J2000_JD - 2_440_587.5) * 86_400_000);

/** Решение уравнения Кеплера E - e·sinE = M методом Ньютона. */
export function solveKepler(M: number, e: number): number {
  let m = M % (2 * Math.PI);
  if (m > Math.PI) m -= 2 * Math.PI;
  if (m < -Math.PI) m += 2 * Math.PI;
  let E = e < 0.8 ? m : Math.PI;
  for (let i = 0; i < 12; i++) {
    const d = (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E));
    E -= d;
    if (Math.abs(d) < 1e-10) break;
  }
  return E;
}

/** Точка орбиты в эклиптической системе (а.е.) по эксцентрической аномалии E. Z — к северному полюсу эклиптики. */
function eclipticFromE(o: OrbitElements, E: number, out: THREE.Vector3): THREE.Vector3 {
  const e = o.eccentricity;
  const xp = o.semiMajorAxisAu * (Math.cos(E) - e);
  const yp = o.semiMajorAxisAu * Math.sqrt(1 - e * e) * Math.sin(E);

  const I = o.inclinationDeg * DEG;
  const node = o.longitudeAscNodeDeg * DEG;
  const w = (o.longitudePerihelionDeg - o.longitudeAscNodeDeg) * DEG;
  const cw = Math.cos(w), sw = Math.sin(w);
  const cn = Math.cos(node), sn = Math.sin(node);
  const ci = Math.cos(I), si = Math.sin(I);

  const x = (cw * cn - sw * sn * ci) * xp + (-sw * cn - cw * sn * ci) * yp;
  const y = (cw * sn + sw * cn * ci) * xp + (-sw * sn + cw * cn * ci) * yp;
  const z = sw * si * xp + cw * si * yp;
  // Эклиптика (x, y, z↑) → Three.js (x, y↑, z): Y — север эклиптики.
  return out.set(x, z, -y);
}

/** Гелиоцентрическая позиция (а.е., оси Three.js) на момент t (сут от J2000). */
export function positionAu(o: OrbitElements, daysSinceJ2000: number, out = new THREE.Vector3()) {
  const meanMotion = 360 / o.periodDays; // град/сут
  const M = (o.meanLongitudeDeg - o.longitudePerihelionDeg + meanMotion * daysSinceJ2000) * DEG;
  return eclipticFromE(o, solveKepler(M, o.eccentricity), out);
}

/** Замкнутая выборка точек орбиты (а.е., оси Three.js). */
export function orbitSampleAu(o: OrbitElements, segments = 256): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    pts.push(eclipticFromE(o, (i / segments) * 2 * Math.PI, new THREE.Vector3()));
  }
  return pts;
}
