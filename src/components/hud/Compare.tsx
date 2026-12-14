import { useEffect, useState } from 'react';
import { BODIES, BODY_BY_ID } from '@/data/bodies';
import { horizonsPosition } from '@/lib/horizons';
import { STARS } from '@/components/scene/KnownStars';
import { physicalPosition } from '@/lib/physicalPosition';
import { simClock } from '@/lib/simClock';
import { AU_KM,dateFromDays } from '@/lib/orbit';
import * as THREE from 'three';
import { ARTICLES } from '@/data/encyclopedia';
const fmt=(x:number)=>x.toLocaleString('ru-RU',{maximumFractionDigits:2});
const LY_KM=9.4607304725808e12;
const stars=STARS.map((s,i)=>({...s,id:`star-${i}`}));
const options=[...BODIES.map(b=>({id:b.id,name:b.nameRu})),...stars.map(s=>({id:s.id,name:s.name}))];
function pos(id:string,days:number){const star=stars.find(s=>s.id===id);if(!star)return physicalPosition(BODY_BY_ID[id],days);const a=star.ra*Math.PI/180,d=star.dec*Math.PI/180,t=23.439*Math.PI/180,r=star.distanceLy*LY_KM/AU_KM;const x=Math.cos(d)*Math.cos(a),y=Math.cos(d)*Math.sin(a),z=Math.sin(d);return new THREE.Vector3(x,z*Math.cos(t)-y*Math.sin(t),-(y*Math.cos(t)+z*Math.sin(t))).multiplyScalar(r);}
export function Compare({initial,onClose}:{initial:string|null;onClose:()=>void}){
 const [a,setA]=useState(initial||'earth'),[b,setB]=useState(initial==='mars'?'earth':'mars');
 const [days,setDays]=useState(simClock.days);
 useEffect(()=>{const t=setInterval(()=>setDays(simClock.days),250);return()=>clearInterval(t)},[]);
 const first=BODY_BY_ID[a],second=BODY_BY_ID[b],max=Math.max(first?.meanRadiusKm||1,second?.meanRadiusKm||1);
 const distance=pos(a,days).distanceTo(pos(b,days))*AU_KM;
 const name=(id:string)=>options.find(x=>x.id===id)?.name||id;
 const stellar=!first||!second;
 const [precise,setPrecise]=useState<{a:string;b:string;days:number;km:number}|null>(null),[status,setStatus]=useState('');
 useEffect(()=>{setPrecise(null);setStatus('');},[a,b]);
 async function exact(){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),25000);const at=simClock.days;setStatus('Запрос JPL Horizons…');try{const p=await horizonsPosition(a,at,controller.signal);const q=await horizonsPosition(b,at,controller.signal);setPrecise({a,b,days:at,km:p.distanceTo(q)});setStatus('Получено из JPL Horizons');}catch{setStatus('Нет доступных эфемерид. Локальный расчёт сохранён.');}finally{clearTimeout(timer);}}
 useEffect(()=>{const listener=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose();};window.addEventListener('keydown',listener);return()=>window.removeEventListener('keydown',listener);},[onClose]);
 const rows=first&&second?[['Диаметр, км',fmt(first.meanRadiusKm*2),fmt(second.meanRadiusKm*2)],['Масса, кг',ARTICLES[a]?.mass||'—',ARTICLES[b]?.mass||'—'],['Гравитация, м/с²',ARTICLES[a]?.gravity??'—',ARTICLES[b]?.gravity??'—'],['Вращение, ч',first.type==='moon'?'Условно':fmt(first.rotationPeriodHours),second.type==='moon'?'Условно':fmt(second.rotationPeriodHours)],['Период орбиты, сут',first.orbit?fmt(first.orbit.periodDays):'—',second.orbit?fmt(second.orbit.periodDays):'—'],['Температура',ARTICLES[a]?.temperature||'—',ARTICLES[b]?.temperature||'—']]:[['Расстояние до Солнца, св. лет',fmt(pos(a,days).length()*AU_KM/LY_KM),fmt(pos(b,days).length()*AU_KM/LY_KM)]];
 return <div className="compare-overlay" role="dialog" aria-modal="true" aria-label="Сравнение объектов"><section className="compare-panel"><div className="compare-header"><div><div className="eyebrow">ЛАБОРАТОРИЯ / МАСШТАБЫ</div><h2>Сравнение объектов</h2></div><button className="outline-btn" onClick={onClose}>Закрыть</button></div><div className="compare-selects">{[[a,setA],[b,setB]].map(([id,set],i)=><select key={i} aria-label={`Объект ${i+1}`} value={id as string} onChange={e=>(set as (v:string)=>void)(e.target.value)}>{options.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select>)}</div><div className="fact-list"><article><small>РАССТОЯНИЕ МЕЖДУ ЦЕНТРАМИ</small><p style={{fontSize:24}}>{fmt(distance)} км</p><p>{fmt(distance/AU_KM)} а.е. · {distance/LY_KM<0.01?(distance/LY_KM).toExponential(3):fmt(distance/LY_KM)} св. лет</p><p>Время распространения света: {stellar?fmt(distance/LY_KM)+" лет":fmt(distance/299792.458)+" с"}</p><p>{dateFromDays(days).toLocaleString("ru-RU",{timeZone:"UTC"})} UTC</p><p className="disclaimer">{stellar?"Оценка по расстояниям и направлениям звёзд J2000; собственное движение не учитывается. Особенно неопределённы расстояния до сверхгигантов.":"Приближённый расчёт по орбитам, не расстояние между моделями на экране."}</p>{!stellar&&<><button className="outline-btn" disabled={status==='Запрос JPL Horizons…'} onClick={exact}>Уточнить через NASA JPL</button><p>{status}</p>{precise&&precise.a===a&&precise.b===b&&<p>JPL: {fmt(precise.km)} км · {dateFromDays(precise.days).toISOString()} (снимок на выбранный момент)</p>}</>}</article></div>{first&&second&&<><div className="compare-globes">{[first,second].map((x,i)=><div key={i}><div className="compare-globe" style={{width:`${x.meanRadiusKm/max*100}%`,aspectRatio:'1',backgroundColor:x.placeholderColor,backgroundImage:`url(${import.meta.env.BASE_URL}textures/${x.type==='moon'?'moon':x.id}.jpg)`}}/><b>{x.nameRu}</b></div>)}</div><p className="disclaimer">Диаметры показаны в одинаковом относительном масштабе; очень малые тела могут быть почти незаметны. Это двумерная схема, не 3D-сцена.</p></>}<table className="comparison-table"><thead><tr><th>Показатель</th><th>{name(a)}</th><th>{name(b)}</th></tr></thead><tbody>{rows.map(([label,v1,v2])=><tr key={label}><th>{label}</th><td>{v1}</td><td>{v2}</td></tr>)}</tbody></table></section></div>;
}
