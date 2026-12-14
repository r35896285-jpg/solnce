import {J2000_JD} from './orbit';
import {Vector3} from 'three';
const ids:Record<string,string>={sun:'10',mercury:'199',venus:'299',earth:'399',mars:'499',jupiter:'599',saturn:'699',uranus:'799',neptune:'899',pluto:'999',moon:'301',phobos:'401',deimos:'402',io:'501',europa:'502',ganymede:'503',callisto:'504',titan:'606',enceladus:'602',triton:'801',charon:'901',ceres:'1;',vesta:'4;',eros:'433;'};
export async function horizonsPosition(id:string,days:number,signal:AbortSignal){
 const code=ids[id];if(!code)throw new Error('Нет идентификатора Horizons');
 const q=new URLSearchParams({format:'text',COMMAND:`'${code}'`,CENTER:"'500@10'",EPHEM_TYPE:'VECTORS',MAKE_EPHEM:'YES',OBJ_DATA:'NO',TLIST:String(J2000_JD+days),TLIST_TYPE:'JD',TIME_TYPE:'UT',REF_PLANE:'ECLIPTIC',OUT_UNITS:'KM-S',VEC_TABLE:'1',CSV_FORMAT:'YES',VEC_CORR:'NONE'});
 const response=await fetch('/catalog-jpl/api/horizons.api?'+q,{signal});if(!response.ok)throw Error('Horizons недоступен');const raw=await response.text();const data=raw.split('$$SOE')[1]?.split('$$EOE')[0]?.trim().split('\n')[0]?.split(',');if(!data)throw Error('Нет эфемерид');const v=data.slice(2,5).map(Number);if(v.length!==3||!v.every(Number.isFinite))throw Error('Некорректные данные');return new Vector3(v[0],v[2],-v[1]);
}
