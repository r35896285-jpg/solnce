import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three/examples/jsm/controls/OrbitControls.js';
import { DEFAULT_CAMERA, visualRadius } from '@/lib/scales';
import { BODY_BY_ID } from '@/data/bodies';
import { bodyPosition } from '@/lib/bodyPosition';
import { simClock } from '@/lib/simClock';
import { useSimStore } from '@/store/useSimStore';
export function CameraRig() {
 const camera=useThree(s=>s.camera) as THREE.PerspectiveCamera;
 const controls=useThree(s=>s.controls) as OrbitControlsImpl|null;
 const mode=useSimStore(s=>s.scaleMode), id=useSimStore(s=>s.selectedId);
 const ready=useSimStore(s=>s.setFocusReady);
 const flight=useRef({elapsed:3,duration:2.2,start:new THREE.Vector3(),target:new THREE.Vector3(),direction:new THREE.Vector3(),previous:new THREE.Vector3()});
 useEffect(()=>{
  if(!controls)return;
  const f=flight.current; f.elapsed=0; f.start.copy(camera.position); f.target.copy(controls.target);
  f.direction.copy(camera.position).sub(controls.target).normalize(); if(f.direction.lengthSq()<.01)f.direction.set(0,.4,1).normalize();
  controls.enabled=false; ready(false);
  camera.near=mode==='scientific' ? .000001 : .001;camera.updateProjectionMatrix();
  return ()=>{controls.enabled=true;};
 },[camera,controls,id,mode,ready]);
 useFrame((_,dt)=>{
  if(!controls)return;
  const f=flight.current, body=id?BODY_BY_ID[id]:undefined;
  const center=body?bodyPosition(body,mode,simClock.days):new THREE.Vector3(...DEFAULT_CAMERA[mode].target);
  const r=body?visualRadius(body,mode):0;
  if(f.elapsed<f.duration){
   f.elapsed=Math.min(f.elapsed+dt,f.duration); const t=f.elapsed/f.duration; const ease=t*t*(3-2*t);
   const dest=body?center.clone().addScaledVector(f.direction,r*(body.rings?8:4.7)):new THREE.Vector3(...DEFAULT_CAMERA[mode].position);
   camera.position.copy(f.start).lerp(dest,ease); controls.target.copy(f.target).lerp(center,ease);
   if(body){const offset=camera.position.clone().sub(center); if(offset.length()<r*1.25)camera.position.copy(center).addScaledVector(offset.lengthSq()?offset.normalize():f.direction,r*1.25);}
   camera.lookAt(controls.target); f.previous.copy(center);
   if(t===1){camera.near=body?Math.max(r*.002,.00000001):.001;camera.updateProjectionMatrix();controls.minDistance=body?r*(body.rings?2.4:1.12):.005; controls.maxDistance=body?r*35:400000;controls.enablePan=!body; controls.enabled=true;controls.update(); ready(Boolean(body));}
  }else if(body){const delta=center.clone().sub(f.previous); camera.position.add(delta);controls.target.copy(center); f.previous.copy(center);controls.update();}
 });
 return null;
}
