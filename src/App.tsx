import {ObjectInspector} from '@/components/hud/ObjectInspector';
import { useState, useEffect } from 'react';
import { SceneCanvas } from '@/components/scene/SceneCanvas';
import { TimePanel } from '@/components/hud/TimePanel';
import { ViewPanel } from '@/components/hud/ViewPanel';
import { Encyclopedia } from '@/components/hud/Encyclopedia';
import { Compare } from '@/components/hud/Compare';
import { BODIES, BODY_BY_ID } from '@/data/bodies';
import { useSimStore } from '@/store/useSimStore';
export default function App(){
 const id=useSimStore(s=>s.selectedId),ready=useSimStore(s=>s.focusReady),select=useSimStore(s=>s.select),quality=useSimStore(s=>s.quality),setQuality=useSimStore(s=>s.setQuality);
 const [query,setQuery]=useState(''),[settings,setSettings]=useState(false),[comparison,setComparison]=useState(false),[filter,setFilter]=useState('all');
 const autoRotate=useSimStore(s=>s.autoRotate),toggleAutoRotate=useSimStore(s=>s.toggleAutoRotate);
 useEffect(()=>{const handler=(e:KeyboardEvent)=>{if(e.key==='Escape'){setComparison(false);setSettings(false);select(null);}};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler);},[select]);
 const results=BODIES.filter(b=>(filter==='all'||b.type===filter)&&(b.nameRu.toLowerCase().includes(query.toLowerCase())||b.nameEn.toLowerCase().includes(query.toLowerCase())));
 return <main className={`app ${id&&ready?'focused':''}`}>
  <div className="scene-area"><SceneCanvas/><ObjectInspector/><header className="brand"><div className="brand-symbol">◉</div><div><h1>Solaris<span>.</span></h1><p>АТЛАС СОЛНЕЧНОЙ СИСТЕМЫ</p></div></header>
  <div className="scene-tools"><button className="outline-btn compare-btn" onClick={()=>setComparison(true)}>Сравнить</button><button className="outline-btn" onClick={()=>setSettings(!settings)} aria-expanded={settings}>Настройки</button>{settings&&<div className="settings-box"><ViewPanel/><label>Графика <select value={quality} onChange={e=>setQuality(e.target.value as 'low'|'high')}><option value="high">Высокая</option><option value="low">Низкая</option></select></label></div>}</div>
  {id&&<div className="back-btn-group"><button className="outline-btn" onClick={()=>select(null)}>← Солнечная система</button>{ready&&<button className="outline-btn" onClick={toggleAutoRotate}>{autoRotate?'Остановить облёт':'Автооблёт'}</button>}</div>}
  <div className="scene-caption"><span className="status-dot"/>{id?(ready?'РЕЖИМ ИССЛЕДОВАНИЯ':'ПРИБЛИЖЕНИЕ / '+BODY_BY_ID[id].nameRu):'ОБЗОР СИСТЕМЫ'}<p>{id?'Перетаскивание — осмотр · Колесо — масштаб':'Выберите объект на сцене или в каталоге · модели иллюстративные'}</p></div>
  <div className="time-wrap"><TimePanel/></div>
  </div>
  {id&&ready&&<Encyclopedia key={id}/>}
  <nav className="catalog" aria-label="Каталог объектов"><div className="catalog-head"><div><span className="eyebrow">НАВИГАЦИЯ</span><b>Объекты системы</b></div><div className="catalog-filters"><select aria-label="Категория" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Все объекты</option><option value="star">Звёзды</option><option value="planet">Планеты</option><option value="moon">Спутники</option><option value="dwarf-planet">Карликовые</option><option value="asteroid">Астероиды</option></select><input aria-label="Поиск объекта" placeholder="Поиск объекта..." value={query} onChange={e=>setQuery(e.target.value)}/></div></div><div className="catalog-items">{results.map(b=><button key={b.id} className={id===b.id?'selected':''} onClick={()=>select(b.id)}><span className="preview" style={{backgroundColor:b.placeholderColor,backgroundImage:`url(${import.meta.env.BASE_URL}textures/${b.type==='moon'?'moon':b.id}.jpg)`}}/><span>{b.nameRu}<small>{b.type==='moon'?'Спутник':b.type==='star'?'Звезда':b.type==='dwarf-planet'?'Карликовая':b.type==='asteroid'?'Астероид':'Планета'}</small></span></button>)}{!results.length&&<p>Объекты не найдены</p>}</div></nav>
 {comparison&&<Compare initial={id} onClose={()=>setComparison(false)}/>}
 </main>;
}
