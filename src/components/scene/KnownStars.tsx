import {useRef} from 'react';
import * as THREE from 'three';
import {useFrame} from '@react-three/fiber';
import {useInspection} from '@/store/inspect';
// Celestial directions from approximate equatorial J2000 coordinates. Display only, not a physical interstellar distance scale.
export const STARS=[
 {distanceLy:8.6,name:'Сириус',ra:101.287,dec:-16.716,color:'#e0ebff',facts:['Расстояние около 8,6 светового года.','Двойная система: Сириус A — звезда главной последовательности, Сириус B — белый карлик.','Самая яркая звезда ночного неба по видимой величине.']},
 {distanceLy:25,name:'Вега',ra:279.234,dec:38.784,color:'#dce8ff',facts:['Около 25 световых лет от Солнца.','Горячая звезда спектрального класса A в созвездии Лиры.','Быстро вращается и имеет околозвёздный пылевой диск.']},
 {distanceLy:447,name:'Полярная звезда',ra:37.955,dec:89.264,color:'#fff1cd',facts:['Расположена близко к северному полюсу мира.','Главный компонент — переменная звезда класса цефеид.','Полярная звезда представляет собой кратную звёздную систему.']},
 {distanceLy:550,name:'Бетельгейзе',ra:88.793,dec:7.407,color:'#ff9967',facts:['Красный сверхгигант в созвездии Ориона.','Размер и яркость меняются; расстояние и радиус имеют существенную неопределённость.','В будущем завершит эволюцию взрывом сверхновой; точная дата неизвестна.']},
 {distanceLy:860,name:'Ригель',ra:78.634,dec:-8.202,color:'#b8d7ff',facts:['Голубой сверхгигант в Орионе.','Гораздо горячее и ярче Солнца.','Является частью кратной звёздной системы.']},
 {distanceLy:36.7,name:'Арктур',ra:213.915,dec:19.182,color:'#ffbc76',facts:['Оранжевый гигант в созвездии Волопаса.','Расстояние около 37 световых лет.','Одна из ярчайших звёзд земного неба.']},
 {distanceLy:4.246,name:'Проксима Центавра',ra:217.429,dec:-62.679,color:'#ff7960',facts:['Ближайшая к Солнцу известная звезда, около 4,24 светового года.','Красный карлик с мощными вспышками.','В её системе обнаружена экзопланета Проксима b.']},
 {distanceLy:310,name:'Канопус',ra:95.988,dec:-52.696,color:'#fff0d5',facts:['Яркая звезда южного неба в созвездии Киля.','Один из ориентиров для космической навигации.','Эволюционировавшая массивная звезда.']}
];
export function KnownStars(){const group=useRef<THREE.Group>(null);useFrame(({camera})=>group.current?.position.copy(camera.position));return <group ref={group}>{STARS.map(s=>{const a=s.ra*Math.PI/180,d=s.dec*Math.PI/180;const x=Math.cos(d)*Math.cos(a),y=Math.cos(d)*Math.sin(a),z=Math.sin(d);const tilt=23.439*Math.PI/180;const pos:[number,number,number]=[x*90000,(z*Math.cos(tilt)-y*Math.sin(tilt))*90000,-(y*Math.cos(tilt)+z*Math.sin(tilt))*90000];return <mesh key={s.name} position={pos} onClick={e=>{e.stopPropagation();useInspection.getState().show({title:s.name,type:'ЗВЕЗДА / ВНЕ СОЛНЕЧНОЙ СИСТЕМЫ',facts:[...s.facts,'Направление приблизительно соответствует координатам J2000. Расстояние в сцене условно.'],source:'https://simbad.cds.unistra.fr/simbad/'});}}><sphereGeometry args={[210,12,8]}/><meshBasicMaterial color={s.color} toneMapped={false}/></mesh>})}</group>}
