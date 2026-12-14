import { useEffect,useState } from 'react';
import { physicalPosition } from '@/lib/physicalPosition';
import { AU_KM,dateFromDays,jdFromDate,J2000_JD } from '@/lib/orbit';
import { simClock } from '@/lib/simClock';
import { BODY_BY_ID } from '@/data/bodies';
import { useSimStore } from '@/store/useSimStore';
import type { CelestialBody } from '@/types/body';
const fmt=(n:number,d=0)=>n.toLocaleString('ru-RU',{maximumFractionDigits:d});
export function LiveData({body}:{body:CelestialBody}){
 const [days,setDays]=useState(simClock.days),[date,setDate]=useState('');
 const [observer,setObserver]=useState('earth');
 const [weight,setWeight]=useState('70');
 const playing=useSimStore(s=>s.playing),speed=useSimStore(s=>s.speedIndex),setPlaying=useSimStore(s=>s.setPlaying);
 useEffect(()=>{const t=setInterval(()=>setDays(simClock.days),250);return()=>clearInterval(t);},[]);
 const p=physicalPosition(body,days),other=physicalPosition(BODY_BY_ID[observer],days),dist=p.distanceTo(other)*AU_KM;
 const rel=body.type==='moon'&&body.parentId?p.clone().sub(physicalPosition(BODY_BY_ID[body.parentId],days)):p;
 const later=physicalPosition(body,days+.0001);const before=physicalPosition(body,days-.0001);
 const velocity=later.distanceTo(before)*AU_KM/17.28;
 const gravity=GRAVITY[body.id];
 return <div className="fact-list"><article><small>{playing?(speed===0?'ТЕКУЩИЙ ХОД ВРЕМЕНИ':'УСКОРЕННАЯ СИМУЛЯЦИЯ'):'ПАУЗА'}</small><p>{dateFromDays(days).toLocaleString('ru-RU',{timeZone:'UTC'})} UTC</p><p>Расчёт по приближённым орбитам, не телеметрия NASA. Фазы орбит спутников и новых малых тел условны; не используйте для навигации или прогнозов сближений.</p></article><div className="bento">{[['До Солнца',fmt(p.length()*AU_KM)+' км'],['Скорость относительно Солнца',fmt(velocity,3)+' км/с'],['До центра орбиты',fmt(rel.length()*AU_KM)+' км'],['Расстояние до наблюдателя',fmt(dist)+' км'],['Время распространения света',fmt(dist/299792.458,2)+' с']].map(([k,v])=><article key={k}><small>{k}</small><strong>{v}</strong></article>)}</div><article><small>НАБЛЮДАТЕЛЬ</small><select value={observer} onChange={e=>setObserver(e.target.value)}><option value="earth">Земля</option><option value="sun">Солнце</option><option value="mars">Марс</option><option value="jupiter">Юпитер</option></select></article><article><small>ПУТЕШЕСТВИЕ ВО ВРЕМЕНИ (UTC)</small><input type="datetime-local" value={date} min="1900-01-01T00:00" max="2050-12-31T23:59" onChange={e=>setDate(e.target.value)}/><button className="outline-btn" disabled={!date} onClick={()=>{const d=new Date(date+'Z');if(!Number.isFinite(d.getTime())||d.getUTCFullYear()<1900||d.getUTCFullYear()>2050)return;simClock.days=jdFromDate(d)-J2000_JD;simClock.spinDays=simClock.days;setPlaying(false);setDays(simClock.days);}}>Перейти к дате</button></article>{gravity!==undefined&&<article><small>ЛАБОРАТОРИЯ ГРАВИТАЦИИ</small><label>Масса тела (кг) <input type="number" min="0" max="10000" value={weight} onChange={e=>setWeight(e.target.value)}/></label><p>Вес: {fmt(Math.max(0,Number(weight)||0)*gravity,2)} Н. Эквивалент показания земных весов: {fmt(Math.max(0,Number(weight)||0)*gravity/9.80665,2)} кг. Масса остаётся неизменной.</p></article>}<article><small>НАУЧНЫЕ ДАННЫЕ</small><p><a href="https://ssd.jpl.nasa.gov/horizons/" target="_blank" rel="noreferrer">JPL Horizons — точные эфемериды</a></p><p><a href="https://science.nasa.gov/solar-system/" target="_blank" rel="noreferrer">NASA — исследования Солнечной системы</a></p></article></div>;
}
const GRAVITY:Record<string,number>={sun:274,mercury:3.7,venus:8.87,earth:9.81,mars:3.71,jupiter:24.79,saturn:10.44,uranus:8.69,neptune:11.15,pluto:.62,moon:1.62,io:1.796,europa:1.315,ganymede:1.428,callisto:1.235,titan:1.352,enceladus:.113,triton:.779,ceres:.27,vesta:.25};
