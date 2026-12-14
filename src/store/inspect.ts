import {create} from 'zustand';
export interface Inspection {title:string;type:string;facts:string[];source?:string}
export const useInspection=create<{item:Inspection|null;show:(item:Inspection|null)=>void}>(set=>({item:null,show:item=>set({item})}));
