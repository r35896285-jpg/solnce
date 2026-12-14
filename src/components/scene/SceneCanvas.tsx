import {useState} from 'react';
import {CatalogStars} from './CatalogStars';
import {KnownStars} from './KnownStars';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { DEFAULT_CAMERA } from '@/lib/scales';
import { useSimStore } from '@/store/useSimStore';
import { CameraRig } from './CameraRig';
import { SimClock } from './SimClock';
import { SolarSystem } from './SolarSystem';
import { Starfield } from './Starfield';

export function SceneCanvas() {
  const [catalogLoaded,setCatalogLoaded]=useState(false);
  const quality = useSimStore((s) => s.quality);
  const rotate = useSimStore(s=>s.autoRotate);
  const ready = useSimStore(s=>s.focusReady);
  return (
    <Canvas
      camera={{ fov: 45, near: 0.001, far: 500_000, position: DEFAULT_CAMERA.overview.position }}
      gl={{ antialias: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' }}
      dpr={quality === "high" ? [1, 1.75] : 1}

    >
      <color attach="background" args={['#03050C']} />
      <SimClock />
      {!catalogLoaded&&<Starfield />}<CatalogStars onLoaded={setCatalogLoaded}/><KnownStars/>
      <SolarSystem />
      <OrbitControls
        makeDefault
        autoRotate={rotate && ready}
        autoRotateSpeed={0.6}
        enableDamping
        dampingFactor={0.08}
        zoomToCursor={false}
        minDistance={0.005}
        maxDistance={400_000}
      />
      <CameraRig />
    </Canvas>
  );
}
