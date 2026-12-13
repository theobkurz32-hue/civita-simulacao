import {personas, INITIAL_PROJECTS} from '../personas.js';

// A saved v2 universe, deliberately independent of the current engine factory.
export function legacyV2World(){
 const actors=Object.fromEntries(personas.map(p=>[p.id,{
  id:p.id,room:p.room,x:.4,y:.5,mood:63,energy:81,stress:18,social:60,money:2300,
  action:'Revisando o projeto legado',thoughts:'Uma lembrança da versão anterior.',
  memories:[],relations:Object.fromEntries(personas.filter(q=>q.id!==p.id).map(q=>[q.id,0])),
  traits:{...p.traits},lastSpoken:0,lastMoved:0,task:null,
 }]));
 actors.dante.relations.helena=41;
 actors.helena.relations.dante=27;
 actors.dante.memories.push({text:'Helena revisou o plano comigo.',at:'Dia 3 · 10:20',event:14,importance:4});
 return {
  version:2,createdAt:'2026-11-14T00:00:00.000Z',savedAt:'2026-11-14T12:00:00.000Z',sequence:14,
  time:{day:3,hour:10,minute:20,speed:2,paused:false},actors,
  events:[{id:14,type:'speech',text:'Vamos revisar o plano.',at:'Dia 3 · 10:20',timestamp:1794657600000,actors:['helena','dante'],speaker:'helena',target:'dante',origin:'local'}],
  objects:[{id:'legacy-object',room:'garden',label:'Banco do jardim',x:.4,y:.5,createdAt:'Dia 2 · 11:00'}],
  projects:structuredClone(INITIAL_PROJECTS),company:{cash:184000,reputation:69,productivity:61,cohesion:73},
  world:{weather:'Nublado',lighting:'Dia',temperature:22,news:'O plano antigo continua importante.',rules:['Respeitar os acordos assumidos.']},
  stats:{commands:12,interactions:9,days:3},
 };
}

export function installMemoryStorage(){
 const data=new Map();
 globalThis.localStorage={
  getItem:key=>data.get(key)??null,
  setItem:(key,value)=>data.set(String(key),String(value)),
  removeItem:key=>data.delete(String(key)),
  clear:()=>data.clear(),
 };
 return data;
}
