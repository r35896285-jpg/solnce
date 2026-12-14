import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { CelestialBody } from '@/types/body';
import { orbitSampleAu } from '@/lib/orbit';
import { toScene } from '@/lib/scales';
import { useSimStore } from '@/store/useSimStore';

export function OrbitLine({ body }: { body: CelestialBody }) {
  const scaleMode = useSimStore((s) => s.scaleMode);
  const selected = useSimStore((s) => s.selectedId === body.id);

  const geometry = useMemo(() => {
    if (!body.orbit) return null;
    const pts = orbitSampleAu(body.orbit, 360).map((p) => toScene(p, scaleMode));
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [body, scaleMode]);

  useEffect(() => () => geometry?.dispose(), [geometry]);

  if (!geometry) return null;
  return (
    <lineLoop geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial
        color={selected ? '#8065FF' : '#629BFF'}
        transparent
        opacity={selected ? 0.85 : 0.28}
        depthWrite={false}
      />
    </lineLoop>
  );
}
