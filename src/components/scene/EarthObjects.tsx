import {parseCSV,loadSatcat} from '@/lib/earthCatalog';
import {useEffect,useMemo,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {useSimStore} from '@/store/useSimStore';
import {useInspection} from '@/store/inspect';
import {BODY_BY_ID} from '@/data/bodies';
import {bodyPosition} from '@/lib/bodyPosition';
import {visualRadius} from '@/lib/scales';
import {simClock} from '@/lib/simClock';
import {dateFromDays} from '@/lib/orbit';
type GP={OBJECT_NAME:string;NORAD_CAT_ID:number;EPOCH:string;MEAN_MOTION:number;ECCENTRICITY:number;INCLINATION:number;RA_OF_ASC_NODE:number;ARG_OF_PERICENTER:number;MEAN_ANOMALY:number;OBJECT_TYPE?:string};
const D=Math.PI/180;
let gpCache:GP[]|undefined, gpTime=0, gpPending:Promise<GP[]>|undefined, gpFailed=0;
function loadGP(){if(gpCache&&Date.now()-gpTime<7200000)return Promise.resolve(gpCache);if(gpPending)return gpPending;if(Date.now()-gpFailed<900000)return Promise.reject(Error('Пауза после ошибки CelesTrak'));gpPending=(async()=>{const result=new Map<number,GP>();for(const g of ['active','fengyun-1c-debris','cosmos-2251-debris','iridium-33-debris']){const r=await fetch('/catalog-earth/NORAD/elements/gp.php?GROUP='+g+'&FORMAT=csv');if(!r.ok)throw Error(`CelesTrak HTTP ${r.status}`);for(const row of parseCSV(await r.text())){const p={OBJECT_NAME:row.OBJECT_NAME,NORAD_CAT_ID:Number(row.NORAD_CAT_ID),EPOCH:row.EPOCH,MEAN_MOTION:Number(row.MEAN_MOTION),ECCENTRICITY:Number(row.ECCENTRICITY),INCLINATION:Number(row.INCLINATION),RA_OF_ASC_NODE:Number(row.RA_OF_ASC_NODE),ARG_OF_PERICENTER:Number(row.ARG_OF_PERICENTER),MEAN_ANOMALY:Number(row.MEAN_ANOMALY),OBJECT_TYPE:g.includes('debris')?'DEBRIS':'PAYLOAD'};if(p.EPOCH&&Number.isFinite(p.NORAD_CAT_ID)&&p.MEAN_MOTION>0&&p.ECCENTRICITY>=0&&p.ECCENTRICITY<1&&[p.INCLINATION,p.RA_OF_ASC_NODE,p.ARG_OF_PERICENTER,p.MEAN_ANOMALY].every(Number.isFinite))result.set(p.NORAD_CAT_ID,p);}}const catalog=await loadSatcat().catch(()=>[]);const types=new Map(catalog.map(r=>[Number(r.NORAD_CAT_ID),r.OBJECT_TYPE]));gpCache=Array.from(result.values()).map(p=>({...p,OBJECT_TYPE:types.get(p.NORAD_CAT_ID)==='DEB'?'DEBRIS':types.get(p.NORAD_CAT_ID)||p.OBJECT_TYPE}));gpTime=Date.now();return gpCache;})().catch(e=>{gpFailed=Date.now();throw e;}).finally(()=>{gpPending=undefined;});return gpPending;}

// Approximate two-body display from GP elements, not SGP4 and not a collision predictor.
export function EarthObjects(){
 const id=useSimStore(s=>s.selectedId),mode=useSimStore(s=>s.scaleMode),quality=useSimStore(s=>s.quality);
 const [items,setItems]=useState<GP[]>([]),[status,setStatus]=useState('');const group=useRef<THREE.Group>(null),ref=useRef<THREE.InstancedMesh>(null);
 const dummy=useMemo(()=>new THREE.Object3D(),[]);const shown=useMemo(()=>quality==='high'?items:items.slice(0,500),[items,quality]);
 useEffect(()=>{if(id!=='earth')return;let active=true;setStatus('Загрузка CelesTrak');loadGP().then(v=>{if(active){setItems(v);setStatus(`Орбитальные записи: ${v.length}. Полный SATCAT доступен в энциклопедии Земли.`);}}).catch(e=>{if(active)setStatus(String(e));});return()=>{active=false;};},[id]);
 useEffect(()=>{if(id==='earth'&&status&&status!=='Загрузка CelesTrak')useInspection.getState().show({title:'Искусственные спутники Земли',type:'ОРБИТАЛЬНЫЙ КАТАЛОГ',facts:[status,'Нажмите на видимый спутник или фрагмент. GP-элементы используются для приближённой двухтельной визуализации. Не SGP4; координаты и размеры условны.'],source:'https://celestrak.org/NORAD/elements/'});},[status,id]);
 useFrame(()=>{if(!group.current||!ref.current)return;bodyPosition(BODY_BY_ID.earth,mode,simClock.days,group.current.position);const r=visualRadius(BODY_BY_ID.earth,mode);const now=dateFromDays(simClock.days).getTime();shown.forEach((p,i)=>{const n=p.MEAN_MOTION*2*Math.PI/86400,a=Math.cbrt(398600.4418/(n*n));const m=(p.MEAN_ANOMALY*D+n*(now-Date.parse(p.EPOCH.endsWith('Z')?p.EPOCH:p.EPOCH+'Z'))/1000)%(2*Math.PI);let e=m;for(let k=0;k<5;k++)e-=(e-p.ECCENTRICITY*Math.sin(e)-m)/(1-p.ECCENTRICITY*Math.cos(e));const x=a*(Math.cos(e)-p.ECCENTRICITY),y=a*Math.sqrt(1-p.ECCENTRICITY**2)*Math.sin(e);const v=new THREE.Vector3(x,0,y).applyAxisAngle(new THREE.Vector3(0,1,0),p.ARG_OF_PERICENTER*D).applyAxisAngle(new THREE.Vector3(1,0,0),p.INCLINATION*D).applyAxisAngle(new THREE.Vector3(0,1,0),p.RA_OF_ASC_NODE*D);dummy.position.copy(v.multiplyScalar(r/6378.137));dummy.scale.setScalar(r*.025);dummy.updateMatrix();ref.current?.setMatrixAt(i,dummy.matrix);});ref.current.instanceMatrix.needsUpdate=true;});
 if(id!=='earth'||!shown.length)return null;
 return <group ref={group}><instancedMesh key={shown.length} ref={ref} args={[undefined,undefined,shown.length]} frustumCulled={false} onClick={e=>{e.stopPropagation();const p=shown[e.instanceId??-1];if(!p)return;useInspection.getState().show({title:p.OBJECT_NAME,type:p.OBJECT_TYPE==='DEBRIS'?'КОСМИЧЕСКИЙ МУСОР':'ИСКУССТВЕННЫЙ СПУТНИК',facts:[`NORAD: ${p.NORAD_CAT_ID}`,`Эпоха элементов: ${p.EPOCH}`,`Наклонение: ${p.INCLINATION}°`,`Период: ${(1440/p.MEAN_MOTION).toFixed(2)} мин`,`Эксцентриситет: ${p.ECCENTRICITY}`, 'Положение приблизительное, размеры увеличены.'],source:'https://celestrak.org/NORAD/elements/'});}}><boxGeometry args={[1,.5,1.8]}/><meshBasicMaterial color="#9fc9ff"/></instancedMesh></group>
}
