import * as THREE from 'three';
import { BODY_BY_ID } from '@/data/bodies';
import type { CelestialBody } from '@/types/body';
import { positionAu } from './orbit';
export function physicalPosition(b:CelestialBody, days:number):THREE.Vector3 {
 const p=b.orbit?positionAu(b.orbit,days):new THREE.Vector3();
 if(b.type==='moon'&&b.parentId)return p.add(physicalPosition(BODY_BY_ID[b.parentId],days));
 return p;
}
