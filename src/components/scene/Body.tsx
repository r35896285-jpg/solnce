import {RingParticles} from './RingParticles';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { CelestialBody } from '@/types/body';
import { bodyPosition } from '@/lib/bodyPosition';
import { visualRadius } from '@/lib/scales';
import { simClock } from '@/lib/simClock';
import { getBodyVisualSpec } from '@/lib/bodyVisuals';
import { useSimStore } from '@/store/useSimStore';
const DEG = Math.PI / 180;
const LOW = new THREE.SphereGeometry(1, 32, 24);
const MED = new THREE.SphereGeometry(1, 64, 48);
const HIGH = new THREE.SphereGeometry(1, 128, 96);
const IRREGULAR = new THREE.IcosahedronGeometry(1, 4);
const verts = IRREGULAR.attributes.position;
for (let i=0;i<verts.count;i++) { const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i); const r=1+.075*Math.sin(x*12+y*7)*Math.cos(z*9)+.04*Math.sin(y*25); verts.setXYZ(i,x*r,y*r*.77,z*r*.88); }
IRREGULAR.computeVertexNormals();
const ROCKS = new Set(['mercury','mars','moon','pluto','io','europa','ganymede','callisto','enceladus','triton','phobos','deimos']);
const AIR: Record<string,string>={earth:'#4f91ff',venus:'#e7ca8a',mars:'#d5a384',jupiter:'#b9b1a2',saturn:'#f1d4a4',uranus:'#76d7e4',neptune:'#518cff',titan:'#d69e50',sun:'#ff9a35'};
function useMap(name:string|null, color=true) {
 const [texture,setTexture]=useState<THREE.Texture|null>(null);
 useEffect(()=>{
  setTexture(null);
  if(!name)return;
  let alive=true; const t=new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}textures/${name}`,()=>{if(alive)setTexture(t);},undefined,()=>{if(alive)setTexture(null);});
  t.colorSpace=color?THREE.SRGBColorSpace:THREE.NoColorSpace; t.anisotropy=8;
  return ()=>{alive=false;t.dispose();};
 },[name,color]);
 return name?texture:null;
}
function Atmosphere({color,star=false}:{color:string;star?:boolean}) {
 const uniforms=useMemo(()=>({tint:{value:new THREE.Color(color)},strength:{value:star ? .7 : .42}}),[color,star]);
 return <mesh geometry={MED} scale={star?1.12:1.045} raycast={()=>null}>
  <shaderMaterial transparent depthWrite={false} side={THREE.BackSide} blending={THREE.AdditiveBlending} uniforms={uniforms}
   vertexShader={`#include <common>
#include <logdepthbuf_pars_vertex>
varying vec3 n; varying vec3 v;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;
#include <logdepthbuf_vertex>
}`}
   fragmentShader={`#include <common>
#include <logdepthbuf_pars_fragment>
uniform vec3 tint;uniform float strength;varying vec3 n;varying vec3 v;
void main(){
#include <logdepthbuf_fragment>
float rim=pow(1.-abs(dot(normalize(n),normalize(v))),2.4);gl_FragColor=vec4(tint,rim*strength);
}`} />
 </mesh>;
}
function Rings({body,radius}:{body:CelestialBody;radius:number}) {
 const rings=body.rings!;
 const high=useSimStore(s=>s.quality==='high');
 const visuals=useMemo(()=>high&&body.id==='saturn'?getBodyVisualSpec(body):null,[body,high]);
 const {geometry,texture}=useMemo(()=>{
  const g=new THREE.RingGeometry(rings.innerRadii,rings.outerRadii,256,1);
  const pos=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<pos.count;i++){const r=Math.hypot(pos.getX(i),pos.getY(i));uv.setXY(i,(r-rings.innerRadii)/(rings.outerRadii-rings.innerRadii),.5);}
  const data=new Uint8Array(1024*4);
  for(let i=0;i<1024;i++){const r=rings.innerRadii+(rings.outerRadii-rings.innerRadii)*i/1023;const band=.5+.22*Math.sin(i*.13)+.15*Math.sin(i*.77);const gap=body.id==='saturn'&&r>1.94&&r<2.02;const alpha=gap ? .025 : body.id==='saturn' ? .42+band*.38 : .11+band*.18;data.set([Math.round(175+65*band),Math.round(155+63*band),Math.round(127+65*band),Math.round(alpha*255)],i*4);}
  const t=new THREE.DataTexture(data,1024,1);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return {geometry:g,texture:t};
 },[rings,body.id]);
 useEffect(()=>()=>{geometry.dispose();texture.dispose();},[geometry,texture]);
 return <mesh rotation={[-Math.PI/2,0,0]} scale={radius} geometry={geometry} raycast={()=>null}><meshStandardMaterial map={visuals?.ringMap??texture} alphaMap={visuals?.ringAlphaMap} transparent side={THREE.DoubleSide} depthWrite={false} roughness={1}/></mesh>;
}
function BodyLabel({ body, selected }: { body: CelestialBody; selected: boolean }) {
 const select=useSimStore(s=>s.select);
 return <Html center pointerEvents="none" zIndexRange={[20,0]}><button type="button" onClick={()=>select(body.id)} aria-label={body.nameRu} className={`planet-label ${selected?'active':''}`}><span>{body.nameRu}</span></button></Html>;
}
export function Body({body}:{body:CelestialBody}) {
 const mode=useSimStore(s=>s.scaleMode), labels=useSimStore(s=>s.showLabels), selectedId=useSimStore(s=>s.selectedId), quality=useSimStore(s=>s.quality), select=useSimStore(s=>s.select);
 const selected=selectedId===body.id;
 const group=useRef<THREE.Group>(null),spin=useRef<THREE.Group>(null),mesh=useRef<THREE.Mesh>(null),cloudRef=useRef<THREE.Mesh>(null);
 const tmp=useMemo(()=>new THREE.Vector3(),[]);
 const radius=visualRadius(body,mode), star=body.type==='star', irregular=body.type==='asteroid'||(body.type==='moon'&&body.meanRadiusKm<150);
 const visibleMoon=body.type!=='moon'||selected||!selectedId||selectedId===body.parentId||body.parentId===selectedId;
 const originalTexture=body.type!=='moon'||ROCKS.has(body.id)||body.id==='titan';
 const scientific=useMap(visibleMoon&&quality==='high'&&selected?`../science/${body.id}.jpg`:null);
 const texture=useMap(visibleMoon?(originalTexture?`${body.id}.jpg`:`moon.jpg`):null);
 const bump=useMap(visibleMoon&&ROCKS.has(body.id)&&quality==='high'?`${body.id}_bump.jpg`:null,false);
 const visuals=useMemo(()=>visibleMoon&&quality==='high'&&body.type==='planet'?getBodyVisualSpec(body):null,[body,visibleMoon,quality]);
 const cloud=useMap(body.id==='earth'?'clouds.png':null);
 useFrame(({camera},dt)=>{
  if(group.current){bodyPosition(body,mode,simClock.days,tmp);group.current.position.copy(tmp);}
  if(spin.current)spin.current.rotation.y=((simClock.spinDays*24/body.rotationPeriodHours)*2*Math.PI)%(2*Math.PI);
  if(cloudRef.current&&useSimStore.getState().playing)cloudRef.current.rotation.y+=dt*.025;
  if(mesh.current){const d=camera.position.distanceTo(tmp)/radius;mesh.current.geometry=irregular?IRREGULAR:quality==='low'||d>80?LOW:d>12?MED:HIGH;}
 });
 if(!visibleMoon)return null;
 return <group ref={group}>
  <group rotation={[0,0,body.axialTiltDeg*DEG]}>
   <group scale={[radius,radius*(1-body.flattening),radius]}>
    <group ref={spin}>
     <mesh ref={mesh} geometry={irregular?IRREGULAR:MED} onClick={e=>{e.stopPropagation();select(body.id);}} onPointerOver={()=>document.body.style.cursor='pointer'} onPointerOut={()=>document.body.style.cursor=''}>
      {star?<meshBasicMaterial map={scientific??texture} color={scientific||texture?'white':body.placeholderColor} toneMapped={false}/>:<meshStandardMaterial map={scientific??(body.id==='earth'?texture??visuals?.map:visuals?.map??texture)} bumpMap={scientific?undefined:body.id==='earth'?bump:visuals?.bumpMap??bump} bumpScale={visuals?.material.bumpScale??.018} color={scientific||visuals?.map||texture?'white':body.placeholderColor} roughnessMap={body.id==='earth'?undefined:visuals?.roughnessMap} roughness={visuals?.material.roughness??(body.id==='earth'?.7:.92)} metalness={visuals?.material.metalness??0} emissiveMap={body.id==='earth'?undefined:visuals?.emissiveMap} emissive={body.id!=='earth'&&visuals?.emissiveMap?'#ffffff':'#000000'} emissiveIntensity={visuals?.material.emissiveIntensity??0}/>}
     </mesh>
     {body.id==='earth'&&(visuals?.cloudsMap||cloud)&&<mesh ref={cloudRef} geometry={MED} scale={1.012} raycast={()=>null}><meshStandardMaterial map={visuals?.cloudsMap??cloud} transparent opacity={.78} depthWrite={false} roughness={1}/></mesh>}
    </group>
    {AIR[body.id]&&quality==='high'&&<Atmosphere color={visuals?.atmosphere?.color??AIR[body.id]} star={star}/>}
   </group>
   {body.rings&&<><Rings body={body} radius={radius}/><RingParticles body={body} radius={radius}/></>}
  </group>
  {labels&&!selected&&((!selectedId&&body.type!=='moon')||body.type==='moon'&&selectedId===body.parentId&&body.meanRadiusKm>=150)&&<group position={[0,radius*1.15,0]}><BodyLabel body={body} selected={selected}/></group>}
 </group>;
}
