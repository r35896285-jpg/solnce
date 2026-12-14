import {CatalogMoons} from './CatalogMoons';
import {EarthObjects} from './EarthObjects';
import { BODIES } from '@/data/bodies';
import { useSimStore } from '@/store/useSimStore';
import { Body } from './Body';
import { OrbitLine } from './OrbitLine';
import { AsteroidBelt } from './AsteroidBelt';

export function SolarSystem() {
  const showOrbits = useSimStore((s) => s.showOrbits);
  return (
    <>
      <ambientLight intensity={0.12} />
      {/* Солнце — единственный источник света; decay=0, чтобы освещённость не падала в обзорном масштабе. */}
      <pointLight position={[0, 0, 0]} intensity={3.3} decay={0} color="#fff1dc" />
      <AsteroidBelt /><EarthObjects/><CatalogMoons/>
      {BODIES.map((b) => (
        <Body key={b.id} body={b} />
      ))}
      {showOrbits && BODIES.filter((b) => b.orbit && b.type!=='moon').map((b) => <OrbitLine key={b.id} body={b} />)}
    </>
  );
}
