import {useState} from 'react';
import {RESEARCH} from '@/data/research';
export function ResearchPanel({id}:{id:string}){
 const [answer,setAnswer]=useState<string|null>(null);
 const r=RESEARCH[id];if(!r)return null;
 const options=[r.answer,...r.distractors].sort((a,b)=>a.localeCompare(b,'ru'));
 return <div className="fact-list">{[['Внутреннее строение',r.structure],['Поверхность и атмосфера',r.surface],['Научное значение',r.science],['История исследований',r.discovery]].map(([title,description])=><article key={title}><small>{title.toUpperCase()}</small><p>{description}</p></article>)}<article><small>ПРОВЕРЬ СЕБЯ</small><p>{r.question}</p><div className="study-answers">{options.map(o=><button className="outline-btn" key={o} onClick={()=>setAnswer(o)} aria-pressed={answer===o}>{o}</button>)}</div>{answer&&<p role="status">{answer===r.answer?'Верно.':'Неверно. Правильный ответ: '+r.answer}</p>}</article></div>;
}
