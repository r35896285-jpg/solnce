import * as THREE from 'three';
import type { CelestialBody, ScaleMode } from '@/types/body';
import { BODY_BY_ID } from '@/data/bodies';
import { positionAu, AU_KM } from './orbit';
import { toScene, visualRadius, SCI_UNITS_PER_AU } from './scales';
export function bodyPosition(body: CelestialBody, mode: ScaleMode, days: number, out = new THREE.Vector3()): THREE.Vector3 {
  if (!body.orbit) return out.set(0,0,0);
  positionAu(body.orbit,days,out);
  if (body.type !== 'moon') return toScene(out,mode,out);
  const parent = BODY_BY_ID[body.parentId!];
  const physical = body.orbit.semiMajorAxisAu * AU_KM / parent.equatorialRadiusKm;
  const distance = mode === 'scientific' ? body.orbit.semiMajorAxisAu * SCI_UNITS_PER_AU : visualRadius(parent,mode) * (2.8 + Math.log1p(physical)*1.65);
  out.multiplyScalar(distance/body.orbit.semiMajorAxisAu);
  return out.add(bodyPosition(parent,mode,days));
}
