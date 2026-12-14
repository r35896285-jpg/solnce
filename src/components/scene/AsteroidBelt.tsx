import {useInspection} from '@/store/inspect';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useSimStore } from '@/store/useSimStore';
import { simClock } from '@/lib/simClock';
import { toScene } from '@/lib/scales';
// A visual population of the main belt, not an asteroid catalogue.
export function AsteroidBelt(){
 const mode=useSimStore(s=>s.scaleMode),quality=useSimStore(s=>s.quality),selected=useSimStore(s=>s.selectedId);
 const count=quality==='high'?900:300, ref=useRef<THREE.InstancedMesh>(null), group=useRef<THREE.Group>(null);
 const samples=useMemo(()=>{let seed=941;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};return Array.from({length:count},()=>({r:2.15+random()*1.13,a:random()*Math.PI*2,h:(random()-.5)*.23,size:.015+Math.pow(random(),3)*.045,spin:random()*6.28}));},[count]);
 useEffect(()=>{if(!ref.current)return;const dummy=new THREE.Object3D();samples.forEach((p,i)=>{dummy.position.copy(toScene(new THREE.Vector3(Math.cos(p.a)*p.r,p.h,Math.sin(p.a)*p.r),mode));dummy.rotation.set(p.spin,p.a,p.spin*.7);dummy.scale.setScalar(mode==='scientific'?p.size*.008:p.size);dummy.updateMatrix();ref.current?.setMatrixAt(i,dummy.matrix);});ref.current.instanceMatrix.needsUpdate=true;},[samples,mode,selected]);
 useFrame(()=>{if(group.current)group.current.rotation.y=-(simClock.days%1700)/1700*2*Math.PI;});
 if(selected)return null;
 return <group ref={group}><instancedMesh key={count} ref={ref} args={[undefined,undefined,count]} frustumCulled={false} onClick={e=>{e.stopPropagation();useInspection.getState().show({title:"Частица главного пояса",type:"АСТЕРОИД / СИМУЛЯЦИЯ",facts:["Главный пояс расположен между Марсом и Юпитером. Астероиды имеют разнообразный каменный и металлический состав.","Это условная частица пояса, не идентифицированный астероид. Для реальных тел выберите Весту, Эрос или Цереру в каталоге."],source:"https://ssd.jpl.nasa.gov/sb/"});}}><icosahedronGeometry args={[1,0]}/><meshStandardMaterial color="#827e76" roughness={1}/></instancedMesh></group>;
}
