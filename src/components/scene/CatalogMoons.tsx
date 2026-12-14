import {catalogFetch} from '@/lib/catalogFetch';
import {useEffect,useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {BODY_BY_ID,BODIES} from '@/data/bodies';
import {useSimStore} from '@/store/useSimStore';
import {useInspection} from '@/store/inspect';
import {bodyPosition} from '@/lib/bodyPosition';
import {visualRadius} from '@/lib/scales';
import {simClock} from '@/lib/simClock';
import {AU_KM} from '@/lib/orbit';
type Row={name:string;code:string;a:number;e:number;inc:number;period:number;phase:number;frame:string;epoch:number;omega:number;node:number};
const D=Math.PI/180;
const cache=new Map<string,Row[]>();
export function CatalogMoons(){
 const id=useSimStore(s=>s.selectedId),mode=useSimStore(s=>s.scaleMode);const parent=id?BODY_BY_ID[id]:undefined;
 const [rows,setRows]=useState<Row[]>([]);const group=useRef<THREE.Group>(null),ref=useRef<THREE.InstancedMesh>(null);const dummy=useMemo(()=>new THREE.Object3D(),[]);
 useEffect(()=>{setRows([]);if(!parent||!['jupiter','saturn','uranus','neptune','pluto'].includes(parent.id))return;const saved=cache.get(parent.id);if(saved){setRows(saved);return;}const c=new AbortController();catalogFetch('moons.html','/catalog-jpl/sats/elem/',c.signal).then(r=>{if(!r.ok)throw Error();return r.text();}).then(html=>{if(c.signal.aborted)return;const doc=new DOMParser().parseFromString(html,'text/html');const existing=new Set(BODIES.filter(b=>b.parentId===parent.id).map(b=>b.id));const found=new Map<string,Row>();for(const row of Array.from(doc.querySelectorAll('tr'))){const v=Array.from(row.querySelectorAll('td')).map(x=>x.textContent?.trim()||'');if(v.length<13||v[1].toLowerCase()!==parent.id||existing.has(v[2].toLowerCase()))continue;const a=Number(v[7]),e=Number(v[8]),inc=Number(v[11]),period=Number(v[13]);if(!(a>0&&period>0&&e>=0&&e<1&&Number.isFinite(inc)))continue;found.set(v[3],{name:v[2],code:v[3],a,e,inc,period,phase:Number(v[10])||0,frame:v[5],epoch:(Date.parse(v[6].split('.')[0]+'T00:00:00Z')/86400000+2440587.5-2451545)+(Number('0.'+(v[6].split('.')[1]||'0'))),omega:Number(v[9])||0,node:Number(v[12])||0});}const data=Array.from(found.values());cache.set(parent.id,data);setRows(data);}).catch(()=>{});return()=>c.abort();},[parent]);
 useFrame(()=>{if(!parent||!group.current||!ref.current)return;bodyPosition(parent,mode,simClock.days,group.current.position);const r=visualRadius(parent,mode);rows.forEach((p,i)=>{const a=mode==='scientific'?p.a/AU_KM*1000:r*(2.8+Math.log1p(p.a/parent.equatorialRadiusKm)*1.65);const m=((simClock.days-(Number.isFinite(p.epoch)?p.epoch:0))/p.period*2*Math.PI+p.phase*D)%(2*Math.PI);let e=m;for(let k=0;k<5;k++)e-=(e-p.e*Math.sin(e)-m)/(1-p.e*Math.cos(e));const x=a*(Math.cos(e)-p.e),z=a*Math.sqrt(1-p.e*p.e)*Math.sin(e);dummy.position.set(x,0,z).applyAxisAngle(new THREE.Vector3(0,1,0),-p.omega*D).applyAxisAngle(new THREE.Vector3(1,0,0),p.inc*D).applyAxisAngle(new THREE.Vector3(0,1,0),-p.node*D);dummy.scale.setScalar(r*.035);dummy.updateMatrix();ref.current?.setMatrixAt(i,dummy.matrix);});ref.current.instanceMatrix.needsUpdate=true;});
 if(!parent||!rows.length)return null;
 return <group ref={group}><instancedMesh key={parent.id+rows.length} ref={ref} args={[undefined,undefined,rows.length]} frustumCulled={false} onClick={e=>{e.stopPropagation();const p=rows[e.instanceId??-1];if(!p)return;useInspection.getState().show({title:p.name,type:'ЕСТЕСТВЕННЫЙ СПУТНИК / JPL',facts:[`Код JPL: ${p.code}`,`Родитель: ${parent.nameRu}`,`Большая полуось: ${p.a.toLocaleString('ru-RU')} км`,`Период: ${p.period} суток`,`Эксцентриситет: ${p.e}`,`Наклонение: ${p.inc}° (${p.frame})`,'Показан маркер, не модель поверхности. Орбита и фаза схематичны; система отсчёта упрощена.'],source:'https://ssd.jpl.nasa.gov/sats/elem/'});}}><icosahedronGeometry args={[1,1]}/><meshStandardMaterial color="#c2c5d0" roughness={1}/></instancedMesh></group>
}
