import {useEffect,useMemo,useRef} from 'react';
import * as THREE from 'three';
import {useFrame} from '@react-three/fiber';
import {useSimStore} from '@/store/useSimStore';
import {useInspection} from '@/store/inspect';
import {simClock} from '@/lib/simClock';
import type {CelestialBody} from '@/types/body';
export function RingParticles({body,radius}:{body:CelestialBody;radius:number}){
 const quality=useSimStore(s=>s.quality),selected=useSimStore(s=>s.selectedId),ref=useRef<THREE.InstancedMesh>(null);const count=quality==='high'?8000:1600;const ring=body.rings!;
 const samples=useMemo(()=>{let seed=1729;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);return Array.from({length:count},()=>{let r=ring.innerRadii+(ring.outerRadii-ring.innerRadii)*rand();if(body.id==='saturn'&&r>1.94&&r<2.02)r-=.1;return {r,a:rand()*6.283,h:(rand()-.5)*.009,size:.0015+Math.pow(rand(),5)*.008,rot:rand()*6.283};});},[count,ring,body.id]);
 const dummy=useMemo(()=>new THREE.Object3D(),[]);
 useEffect(()=>{const mesh=ref.current;if(!mesh)return; samples.forEach((p,i)=>{dummy.position.set(Math.cos(p.a)*p.r,p.h,Math.sin(p.a)*p.r);dummy.rotation.set(p.rot,p.a,p.rot*.3);dummy.scale.set(p.size,p.size*.65,p.size*.85);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();},[samples,dummy,selected]);
 useFrame(()=>{if(ref.current)ref.current.rotation.y=simClock.spinDays*.9;});
 if(selected!==body.id)return null;
 return <instancedMesh key={count} ref={ref} args={[undefined,undefined,count]} scale={radius} onClick={e=>{e.stopPropagation();useInspection.getState().show({title:'Частица кольца '+body.nameRu,type:'КОЛЬЦА / СИМУЛЯЦИЯ',facts:[body.id==='saturn'?'Кольца Сатурна состоят преимущественно из водяного льда, с примесью каменистого вещества и пыли.':'Кольца содержат пыль и малые частицы; состав и размеры зависят от планеты.','Частицы движутся по орбитам под действием гравитации. Спутники формируют щели и волны.','Эта частица — иллюстративный экземпляр, не отдельно наблюдаемое тело. Размеры и количество увеличены для наглядности.'],source:'https://science.nasa.gov/solar-system/'});}}><icosahedronGeometry args={[1,0]}/><meshStandardMaterial color={body.id==='saturn'?'#c7c0ad':'#81776b'} roughness={.95}/></instancedMesh>
}
