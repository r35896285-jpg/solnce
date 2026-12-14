import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

/** Детерминированный ГПСЧ, чтобы звёздное поле было одинаковым при каждом запуске. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Процедурное звёздное поле (не реальный каталог). Следует за камерой, поэтому не зависит от масштаба. */
export function Starfield({ count = 6000, radius = 100_000 }: { count?: number; radius?: number }) {
  const group = useRef<THREE.Group>(null);

  const geometry = useMemo(() => {
    const rand = mulberry32(20260101);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const tint = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1;
      const phi = rand() * 2 * Math.PI;
      const s = Math.sqrt(1 - u * u);
      pos.set([radius * s * Math.cos(phi), radius * u, radius * s * Math.sin(phi)], i * 3);
      const brightness = 0.25 + Math.pow(rand(), 3) * 0.75;
      tint.setHSL(rand() < 0.5 ? 0.6 : 0.09, 0.35 * rand(), 0.55 + 0.45 * rand());
      col.set([tint.r * brightness, tint.g * brightness, tint.b * brightness], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, [count, radius]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ camera }) => group.current?.position.copy(camera.position));

  return (
    <group ref={group}>
      {/* Непрозрачный материал + низкий renderOrder: звёзды рисуются первыми и не перекрывают тела. */}
      <points geometry={geometry} frustumCulled={false} renderOrder={-1000} raycast={()=>{}} >
        <pointsMaterial
          size={1.6}
          sizeAttenuation={false}
          vertexColors
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  );
}
