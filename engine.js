import {personas, ROOMS, INITIAL_PROJECTS} from './personas.js';
import {PREMISE, BACKSTORY, INITIAL_CIRCLES, STORY_ARCS} from './social-data.js';
import {localTurn, classifyTopic} from './social-dialogue.js';

export const KEY='civita-simulation-v2';
export const personaById=Object.fromEntries(personas.map(p=>[p.id,p]));
export const roomById=Object.fromEntries(ROOMS.map(r=>[r.id,r]));
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const rand=(a,b)=>a+Math.random()*(b-a);
export let world;

export function newWorld(){
 const actors={};
 personas.forEach((p,index)=>{
   const relations={};
   personas.forEach(q=>{
     if(p.id===q.id)return;
     relations[q.id]=clamp((p.affinities.includes(q.id)?34:0)+(p.frictions.includes(q.id)?-25:0)+Math.round(rand(-9,9)),-100,100);
   });
   actors[p.id]={id:p.id,room:p.room,x:rand(.18,.83),y:rand(.24,.8),mood:Math.round(rand(48,78)),energy:Math.round(rand(65,96)),stress:Math.round(rand(5,33)),social:Math.round(rand(42,88)),money:Math.round(rand(1200,9000)),
     action:index%3===0?'Planejando atividades':index%3===1?'Observando o ambiente':'Conversando informalmente',
     thoughts:'',memories:[],relations,traits:{...p.traits},lastSpoken:0,lastMoved:0, task:null};
 });
 const time={day:1,hour:8,minute:30,speed:1,paused:false};
 const result={version:3,createdAt:new Date().toISOString(),savedAt:null,sequence:0,time,actors,events:[],objects:[],projects:structuredClone(INITIAL_PROJECTS),company:{cash:200000,reputation:66,productivity:57,cohesion:72},world:{weather:'Ensolarado',lighting:'Dia',temperature:23,news:'Uma nova comunidade começa a conviver.',rules:['A vida continua após cada intervenção.','Nenhum personagem morre ou é apagado automaticamente.']},stats:{commands:0,interactions:0,days:1}};
 return initializeSocial(result);
}

export function startWorld(){
 try{
   const raw=globalThis.localStorage?.getItem(KEY);
   if(raw){world=validateWorld(JSON.parse(raw));runtimeEpoch=uid();pendingTurns.clear();return {restored:true,migrated:world.migratedFrom===2};}
 }catch(err){console.warn('Não foi possível restaurar o mundo',err);}
 world=newWorld();runtimeEpoch=uid();pendingTurns.clear();
 narrate('system','A casa CÍVITA abre suas portas. Vinte pessoas começam um experimento de convivência e trabalho.');
 save();return {restored:false};
}
export function save(){
 world.savedAt=new Date().toISOString();
 try{globalThis.localStorage?.setItem(KEY,JSON.stringify(world));return true;}catch(err){console.warn('Limite de armazenamento local',err);return false;}
}
export function hhmm(){const t=world.time;return `Dia ${t.day} · ${String(t.hour).padStart(2,'0')}:${String(t.minute).padStart(2,'0')}`;}
export function narrate(type,text,ids=[],more={}){
 ids=validIds(ids);
 const audience=validIds(more.knownBy||ids).filter(id=>id!=='user');
 const event={id:++world.sequence,type,text,at:hhmm(),timestamp:Date.now(),actors:ids,...more,knownBy:audience};
 world.events.push(event);if(world.events.length>500)world.events.splice(0,world.events.length-500);
 ids.forEach(id=>{
   const a=world.actors[id];if(!a)return;
   a.memories.push({text,at:event.at,event:event.id,importance:more.importance??1});
   if(a.memories.length>90){
     a.memories.sort((x,y)=>y.importance-x.importance||y.event-x.event);
     a.memories=a.memories.slice(0,70).sort((x,y)=>x.event-y.event);
   }
 });
 if(world.facts&&!['speech','user'].includes(type)){
   const observers=audience.length?audience:(['system','god'].includes(type)?personas.map(p=>p.id):[]);
   if(observers.length)createFact(text,{knownBy:observers,source:{type:'witness',label:'Acontecimento presenciado',eventId:event.id},private:more.privacy==='private'});
 }
 return event;
}
export function changeRelation(a,b,delta){
 if(!a||!b||a===b||!world.actors[a]||!world.actors[b])return;
 world.actors[a].relations[b]=clamp((world.actors[a].relations[b]??0)+delta,-100,100);
 // Friendship is not required to be reciprocal: the second effect is usually weaker.
 world.actors[b].relations[a]=clamp((world.actors[b].relations[a]??0)+Math.round(delta*.55),-100,100);
}
export function setRoom(id,roomId,announce=true){
 const a=world.actors[id],r=roomById[roomId];if(!a||!r)return false;
 a.room=roomId;a.x=rand(.18,.80);a.y=rand(.26,.76);a.lastMoved=Date.now();a.action=`Indo para ${r.name.toLowerCase()}`;
 if(announce)narrate('action',`${personaById[id].name} foi para ${r.name.toLowerCase()}.`,[id]);
 save();return true;
}
export function alterActor(id,changes,announce=true){
 const a=world.actors[id];if(!a)return;
 for(const [key,v] of Object.entries(changes)){
   if(['mood','energy','stress','social'].includes(key))a[key]=clamp(Number(v),0,100);
   else if(key==='money')a.money=Number(v);
   else if(key in a.traits)a.traits[key]=clamp(Number(v),0,100);
   else if(key==='action')a.action=String(v).slice(0,200);
 }
 if(announce)narrate('god',`Uma intervenção alterou o estado de ${personaById[id].name}.`,[id],{importance:3});
 save();
}
export function speak(id,text,{target=null,origin='local',moodDelta=0,conversationId=null,recipients=null,replyTo=null}={}){
 const a=world.actors[id],p=personaById[id];if(!a||!text)return;
 a.mood=clamp(a.mood+moodDelta,0,100);a.lastSpoken=Date.now();a.action=target?'Conversando':'Expressando uma opinião';
 const addressed=validIds(recipients||[target]).filter(v=>v!==id);
 return narrate('speech',String(text).slice(0,1200),[id,...addressed.filter(v=>v!=='user')],{speaker:id,target:addressed[0]||null,recipients:addressed,origin,conversationId,replyTo,importance:addressed.length?2:1,knownBy:[id,...addressed.filter(v=>v!=='user')]});
}
export function converse(aId,bId,topic){
 if(!world.actors[aId]||!world.actors[bId]||aId===bId)return [];
 const before=world.sequence;
 const c=createConversation([aId,bId],{topic:topic||chooseTopic(aId,bId),reason:'Um dos participantes quis conversar sobre uma questão da convivência.'});
 if(c?.status==='active')advanceConversation(c.id);
 save();return world.events.filter(e=>e.id>before);
}
function withinRoom(aId){return personas.filter(p=>p.id!==aId&&world.actors[p.id].room===world.actors[aId].room).map(p=>p.id);}
export function advanceTime(minutes){
 const t=world.time,total=(t.hour*60+t.minute+minutes),days=Math.floor(total/1440),min=((total%1440)+1440)%1440;
 t.day+=days;t.hour=Math.floor(min/60);t.minute=Math.floor(min%60);world.stats.days=Math.max(world.stats.days,t.day);
 world.world.lighting=(t.hour>=6&&t.hour<19)?'Dia':'Noite';
 if(world.commitments)processDeadlines();
}
let tCount=0;
export function tick(){
 if(!world||world.time.paused)return [];
 tCount++;
 const eventCount=world.sequence;
 advanceTime(4*world.time.speed);
 // Needs are bounded and only affect behavior, never life or death.
 for(const id of Object.keys(world.actors)){
   const a=world.actors[id],p=personaById[id];
   const drift=rand(-1.2,1.2)*(1+(100-a.traits.stability)/115);
   a.mood=clamp(a.mood+drift+(a.stress>75?-.5:.2),4,96);
   a.energy=clamp(a.energy-0.14*world.time.speed,12,100);
   a.stress=clamp(a.stress+rand(-.5,.5),0,92);
   if(a.energy<25){a.action='Descansando';a.energy=clamp(a.energy+rand(.2,1.3),12,100);}
   if(Math.random()<.045&&!hasActiveConversation(id)&&!a.task?.type){
     const next=pick(ROOMS).id;
     setRoom(id,next,false);
     a.action=pick(['Explorando a casa','Refletindo sozinho','Procurando companhia','Trabalhando em uma ideia','Fazendo uma pausa']);
   }else if(Math.random()<.15){a.x=clamp(a.x+rand(-.09,.09),.17,.82);a.y=clamp(a.y+rand(-.10,.10),.22,.77);}
 }
 processSocialTick(4*world.time.speed);
 if(tCount%2===0&&Math.random()<.77&&world.conversations.filter(c=>c.status!=='closed'&&c.privacy!=='direct').length<3){
   const candidates=personas.filter(p=>withinRoom(p.id).some(id=>!hasActiveConversation(id))&&!hasActiveConversation(p.id));
   if(candidates.length){const a=pick(candidates).id,b=choosePartner(a,withinRoom(a).filter(id=>!hasActiveConversation(id)));converse(a,b);}
 }
 if(tCount%7===0){
   const p=pick(personas),a=world.actors[p.id];
   if(Math.random()<.45&&!hasActiveConversation(p.id)){a.thoughts=a.stress>65?'Preciso de uma pausa antes da próxima conversa.':'Quero entender o que mudou nas nossas relações hoje.';}
 }
 if(tCount%16===0){
   const p=pick(world.projects);p.progress=clamp(p.progress+rand(-.1,.9),0,100);
   world.company.productivity=clamp(world.company.productivity+rand(-1,2),0,100);
 }
 save();return world.events.filter(e=>e.id>eventCount);
}
const canonical=s=>String(s??'').toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[“”"']/g,'').trim();
export const findPerson=(input)=>{
 const text=canonical(input);
 return personas.find(p=>text.includes(canonical(p.name)))||personas.find(p=>text.includes(canonical(p.name.split(' ')[0])))||personas.find(p=>text.includes(canonical(p.id)));
};
export const findRoom=(input)=>{
 const t=canonical(input);
 const aliases={living:['sala','estar','living'],kitchen:['cozinha','kitchen'],office:['escritorio','reuniao','diretoria','office'],bedA:['quarto norte','dormitorio norte','quarto 1'],bedB:['quarto sul','dormitorio sul','quarto 2'],studio:['estudio','atelier','ateliê','oficina'],garden:['jardim','gramado','garden'],terrace:['terraco','varanda','terraço']};
 return ROOMS.find(r=>canonical(r.name)===t)||ROOMS.find(r=>aliases[r.id].some(w=>t.includes(canonical(w))));
};
export function command(raw,selectedId=null){
 const str=String(raw||'').trim().slice(0,600);if(!str)return{success:false,message:'Escreve um comando.'};
 const s=canonical(str),who=findPerson(s),people=personas.filter(p=>s.includes(canonical(p.name.split(' ')[0]))),room=findRoom(s);
 world.stats.commands++;
 let action='Evento personalizado';
 const announce=(msg,ids=[],more={})=>narrate('god',msg,ids,{importance:4,...more});
 if(/^(pausa|pause|congele|parar tempo)/.test(s)){
   world.time.paused=true;invalidatePendingTurns();action='Tempo pausado';announce('O tempo da casa foi pausado.');
 }else if(/^(retome|continuar|despaus|resume)/.test(s)){
   world.time.paused=false;action='Tempo retomado';announce('O tempo da casa voltou a correr.');
 }else if(/(aceler|velocidade)/.test(s)){
   const match=s.match(/(\d+)\s*x|x\s*(\d+)/),speed=clamp(Number(match?.[1]||match?.[2]||2),1,16);
   world.time.speed=speed;action=`Velocidade ${speed}×`;announce(`A velocidade do universo foi ajustada para ${speed}×.`);
 }else if(/(avance|passar|passa|adiantar)/.test(s)&&/(hora|minuto|dia)/.test(s)){
   const n=Number(s.match(/\d+/)?.[0]||1),mult=/dia/.test(s)?1440:/hora/.test(s)?60:1;
   const mins=clamp(n*mult,1,1440*90);advanceTime(mins);action='Tempo avançado';announce(`O tempo avançou ${mins} minutos. ${hhmm()}.`);
 }else if(/(todos|todo mundo|todas as pessoas)/.test(s)&&room){
   personas.forEach(p=>setRoom(p.id,room.id,false));action='Movimentação coletiva';announce(`Todos foram direcionados para ${room.name.toLowerCase()}.`,personas.map(p=>p.id));
 }else if(who&&room&&/(leve|mande|envie|coloque|va para|ir para|mova|entre)/.test(s)){
   setRoom(who.id,room.id,false);action='Deslocamento';announce(`${who.name} foi direcionado(a) para ${room.name.toLowerCase()}.`,[who.id]);
 }else if((/(converse|conversar|dialog|discuta|discutir|encontre|reun)/.test(s))&&people.length>=2){
   const a=people[0],b=people[1];converse(a.id,b.id);action='Diálogo provocado';announce(`Uma conversa entre ${a.name} e ${b.name} foi provocada.`,[a.id,b.id]);
 }else if(/(festa|comemor|musica|show|jantar coletivo|reuniao geral)/.test(s)){
   const target=room||roomById[/(jantar)/.test(s)?'kitchen':/(reuniao)/.test(s)?'office':'living'];
   personas.filter(p=>Math.random()<.65).forEach(p=>{setRoom(p.id,target.id,false);alterActor(p.id,{mood:clamp(world.actors[p.id].mood+8,0,100)},false);});
   world.world.news=`Um acontecimento reúne parte da casa em ${target.name.toLowerCase()}.`;
   action='Evento coletivo';announce(`Uma atividade coletiva começou em ${target.name.toLowerCase()}: ${str}.`,personas.filter(p=>world.actors[p.id].room===target.id).map(p=>p.id));
 }else if(who&&/(humor|feliz|triste|irritad|calm|ansios|alegr|energia|estress|cansad)/.test(s)){
   const a=world.actors[who.id];let changes={};
   if(/energia|cansad/.test(s))changes.energy=/cansad/.test(s)?18:96;
   else if(/estress|ansios|irritad/.test(s))changes={mood:25,stress:83};
   else if(/triste/.test(s))changes={mood:19,stress:55};
   else if(/calm/.test(s))changes={mood:75,stress:8};
   else changes.mood=94;
   alterActor(who.id,changes,false);action='Estado emocional';announce(`${who.name} percebe uma mudança interna e tenta compreendê-la.`,[who.id]);
 }else if(people.length>=2&&/(amizade|gostar|confian|brigu|rival|apaixon|afinidade)/.test(s)){
   const delta=/(brigu|rival|nao gost|odei)/.test(s)?-42:35;
   changeRelation(people[0].id,people[1].id,delta);action='Relação modificada';announce(`A relação entre ${people[0].name} e ${people[1].name} mudou inesperadamente.`,[people[0].id,people[1].id]);
 }else if(/(chuv|chov|tempestade|sol|ensolarad|nevoeiro|nublado|noite|escuro|dia claro)/.test(s)){
   if(/chuv|chov|tempestade/.test(s))world.world.weather='Chuva';
   else if(/nevoeiro/.test(s))world.world.weather='Neblina';
   else if(/nublado/.test(s))world.world.weather='Nublado';
   else if(/sol|ensolarad/.test(s))world.world.weather='Ensolarado';
   if(/noite|escuro/.test(s)){world.time.hour=21;world.world.lighting='Noite';}
   if(/dia claro/.test(s)){world.time.hour=10;world.world.lighting='Dia';}
   action='Clima e iluminação';announce(`As condições do ambiente mudaram: ${world.world.weather}, ${world.world.lighting.toLowerCase()}.`);
 }else if(/(adicione|crie|apareca|surja|construa|coloque)/.test(s)&&room){
   const objectLabel=str.replace(/^(adicione|crie|faça aparecer|surja|construa|coloque)\s*/i,'').slice(0,80);
   world.objects.push({id:`obj-${world.sequence+1}`,room:room.id,label:objectLabel,x:rand(.2,.78),y:rand(.26,.76),createdAt:hhmm()});
   action='Objeto criado';announce(`Uma alteração material apareceu em ${room.name.toLowerCase()}: ${objectLabel}.`);
 }else if(/(crie|abra|inicie|novo)\s+(um\s+)?projeto/.test(s)){
   const name=str.replace(/^.*?projeto\s*/i,'').trim()||`Novo projeto ${world.projects.length+1}`;
   world.projects.push({id:`p-${Date.now()}`,name,lead:who?.id||selectedId||'helena',progress:0,budget:0});
   action='Projeto criado';announce(`Um novo projeto começou: ${name}.`);
 }else if(who&&/(ordene|obrigue|fa[cç]a|deve|trabalhe|estude|descanse|cozinhe|escreva)/.test(s)){
   world.actors[who.id].action=str.slice(0,110);action='Ordem individual';announce(`${who.name} recebeu uma orientação extraordinária: “${str}”.`,[who.id]);
 }else if((/regra|leis|proib|permit|sempre|nunca/.test(s))){
   world.world.rules.push(str);action='Regra do mundo';announce(`Uma nova regra foi instituída: “${str}”.`,personas.map(p=>p.id));
 }else{
   world.world.news=str;action='Acontecimento provocado';
   const touched=people.length?people.map(p=>p.id):personas.filter(()=>Math.random()<.22).map(p=>p.id);
   announce(`O mundo foi alterado por um acontecimento: “${str}”.`,touched);
   touched.forEach(id=>{world.actors[id].stress=clamp(world.actors[id].stress+rand(-4,11),0,100);world.actors[id].action='Tentando compreender o acontecimento';});
 }
 save();return {success:true,message:action,command:str};
}
export function userChat(id,message,aiText=null){
 const ticket=beginUserChat(id,message);return ticket?answerUserChat(ticket,aiText):false;
}
export function exportWorld(){save();return JSON.stringify(world,null,2);}
export function importWorld(json){
 if(typeof json!=='string'||json.length>6000000)throw Error('Arquivo excessivamente grande ou inválido.');
 const candidate=validateWorld(JSON.parse(json));
 world=candidate;runtimeEpoch=uid();pendingTurns.clear();save();return world;
}

// Safe interpreter bridge: AI is allowed to propose structured game operations,
// never arbitrary JavaScript, SQL, network requests, or changes to host software.
export function applyIntent(intent,original,selectedId=null){
 const raw=String(original||'').slice(0,600);
 const action=String(intent?.action||'event');
 const who=personaById[intent.agentId]?intent.agentId:selectedId;
 const other=personaById[intent.targetId]?intent.targetId:null;
 const room=roomById[intent.roomId]?intent.roomId:'living';
 const amount=clamp(Number(intent.amount||0),-1000000,1000000);
 const txt=String(intent.details||raw).slice(0,250);
 const record=(message,ids=[])=>narrate('god',message,ids,{importance:4});
 world.stats.commands++;
 switch(action){
  case 'move': if(who){setRoom(who,room,false);record(`${nameOfId(who)} foi direcionado(a) para ${roomById[room].name}.`,[who]);} break;
  case 'move_all': personas.forEach(p=>setRoom(p.id,room,false));record(`Todos foram direcionados para ${roomById[room].name}.`,personas.map(p=>p.id));break;
  case 'dialogue': if(who&&other&&who!==other){converse(who,other,txt);record(`Uma conversa foi provocada entre ${nameOfId(who)} e ${nameOfId(other)}.`,[who,other]);}break;
  case 'mood': if(who){alterActor(who,{mood:clamp(Math.round(amount||60),0,100)},false);record(`O humor de ${nameOfId(who)} mudou.`,[who]);}break;
  case 'energy': if(who){alterActor(who,{energy:clamp(Math.round(amount||60),0,100)},false);record(`A energia de ${nameOfId(who)} mudou.`,[who]);}break;
  case 'stress': if(who){alterActor(who,{stress:clamp(Math.round(amount||60),0,100)},false);record(`A tensão de ${nameOfId(who)} mudou.`,[who]);}break;
  case 'relation': if(who&&other&&who!==other){changeRelation(who,other,clamp(Math.round(amount),-70,70));record(`Uma alteração na relação entre ${nameOfId(who)} e ${nameOfId(other)} foi percebida.`,[who,other]);}break;
  case 'trait':{
   const trait=String(intent.trait||'');
   if(who&&trait in world.actors[who].traits){alterActor(who,{[trait]:clamp(Math.round(amount),0,100)},false);record(`Uma característica de ${nameOfId(who)} foi alterada.`,[who]);}
   else record(`O mundo recebeu uma instrução de transformação: ${raw}.`,who?[who]:[]);
   break;
  }
  case 'object':world.objects.push({id:`obj-${world.sequence+1}`,room,label:txt,x:rand(.15,.82),y:rand(.23,.78),createdAt:hhmm()});record(`Um novo objeto foi materializado em ${roomById[room].name}: ${txt}.`);break;
  case 'time':advanceTime(clamp(Math.round(Math.abs(amount)||60),1,1440*90));record(`O tempo do universo foi alterado. ${hhmm()}.`);break;
  case 'pause':world.time.paused=true;invalidatePendingTurns();record('O tempo do universo foi pausado.');break;
  case 'resume':world.time.paused=false;record('O tempo do universo foi retomado.');break;
  case 'project':world.projects.push({id:`project-${Date.now()}`,name:txt,lead:who||'helena',progress:0,budget:0});record(`O projeto ${txt} foi iniciado.`);break;
  case 'money':if(who){world.actors[who].money+=amount;record(`Os recursos de ${nameOfId(who)} sofreram uma alteração.`,[who]);}else{world.company.cash+=amount;record('O caixa da empresa foi alterado.');}break;
  case 'rule':world.world.rules.push(txt);record(`Uma nova regra do mundo foi estabelecida: ${txt}.`,personas.map(p=>p.id));break;
  case 'weather':world.world.weather=/(chuva|rain)/i.test(txt)?'Chuva':/(nublado|cloud)/i.test(txt)?'Nublado':/(neblina|fog)/i.test(txt)?'Neblina':'Ensolarado';record(`O clima mudou: ${world.world.weather}.`);break;
  case 'action':if(who){world.actors[who].action=txt;record(`${nameOfId(who)} recebeu uma nova tarefa: ${txt}.`,[who]);}break;
  default:{const affected=who?[who]:personas.filter(()=>Math.random()<.32).map(p=>p.id);world.world.news=txt;record(`Um acontecimento foi incorporado à realidade: ${txt}.`,affected);affected.forEach(id=>world.actors[id].action='Avaliando as consequências do acontecimento');}
 }
 save();return{success:true,message:`Comando interpretado: ${action}`};
}
function nameOfId(id){return personaById[id]?.name||id;}

// Social state uses simulation minutes. Wall-clock time never invents off-screen activity.
const uid=()=>globalThis.crypto?.randomUUID?.()||`${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
let runtimeEpoch=uid();
const pendingTurns=new Map();
const validId=id=>id==='user'||Object.hasOwn(personaById,id);
const validIds=ids=>[...new Set((Array.isArray(ids)?ids:[]).filter(validId))];
const short=(value,max=600)=>String(value??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').trim().slice(0,max);
const absoluteTime=state=>(state.time.day-1)*1440+state.time.hour*60+state.time.minute;
export const simulationMinute=()=>absoluteTime(world);
const socialId=prefix=>`${prefix}-${++world.socialSequence}`;
function initializeSocial(state){
 state.version=3;state.id=typeof state.id==='string'?state.id:uid();state.socialSequence=Number.isSafeInteger(state.socialSequence)?state.socialSequence:0;
 state.conversations??=[];state.groups??=[];state.facts??=[];state.commitments??=[];
 state.story??={premise:PREMISE,backstory:BACKSTORY.map(b=>({id:b.id,text:b.text,at:'Antes da chegada',participants:b.participants==='all'?personas.map(p=>p.id):[...b.participants]})),arcs:structuredClone(STORY_ARCS)};
 state.story.archive??=[];state.story.developments??=[];
 for(const p of personas){const a=state.actors[p.id];a.memorySummary??='';a.knowledge??=[];a.socialHistory??=[];a.trust??={};a.routine??={completed:0,missed:0,lastTask:null};}
 if(!state.facts.some(f=>f.id==='canon-arrival')){
  for(const b of state.story.backstory){const knownBy=b.participants||personas.map(p=>p.id);state.facts.push({id:`canon-${b.id}`,text:b.text,knownBy:[...knownBy],source:{type:'backstory',label:'História compartilhada',eventId:`backstory-${b.id}`},sources:knownBy.map(id=>({recipientId:id,from:null,type:'witness',at:0})),private:false,ownerId:null,rumor:false,createdAt:0});}
  for(const p of personas)state.facts.push({id:`personal-${p.id}`,text:p.secret,knownBy:[p.id],source:{type:'personal',label:'Conhecimento íntimo do próprio personagem',actorId:p.id},sources:[{recipientId:p.id,from:p.id,type:'personal',at:0}],private:true,ownerId:p.id,rumor:false,createdAt:0});
 }
 if(!state.groups.length)state.groups=INITIAL_CIRCLES.map(g=>({...structuredClone(g),createdAt:0,evidence:[`backstory-${g.backstoryId}`],history:[{text:g.reason,at:'Antes da chegada',eventId:`backstory-${g.backstoryId}`}],invitations:[]}));
 return state;
}
function chooseTopic(aId,bId){
 const a=world.actors[aId],shared=world.groups.find(g=>g.members.includes(aId)&&g.members.includes(bId));
 const pending=world.commitments.find(c=>c.status==='pending'&&(c.owner===aId||c.beneficiary===aId));
 if(pending)return `o compromisso de ${pending.text.toLowerCase()}`;
 if((a.relations[bId]??0)<-15)return 'como discordamos sem perder o respeito';
 if(shared)return shared.goal;
 return a.room==='office'||a.room==='studio'?'o próximo passo do piloto':'a rotina da casa';
}
function choosePartner(id,candidates){
 if(!candidates.length)return null;
 const groups=world.groups.filter(g=>g.members.includes(id));
 const weighted=candidates.map(other=>({id:other,score:Math.random()*30+(world.actors[id].relations[other]??0)/8+groups.filter(g=>g.members.includes(other)).length*10}));
 return weighted.sort((a,b)=>b.score-a.score)[0].id;
}
function hasActiveConversation(id){return world.conversations.some(c=>c.status==='active'&&c.privacy!=='direct'&&c.participants.includes(id));}
function conversationReady(c){return c.privacy==='direct'||c.participants.every(id=>world.actors[id]?.room===c.roomId);}
function nextSpeaker(c){
 const last=c.messages.at(-1);if(c.privacy==='direct')return last?.speaker==='user'?c.participants.find(id=>id!=='user'):'user';
 if(!last)return c.participants[0];
 const index=c.participants.indexOf(last.speaker);return c.participants[(index+1)%c.participants.length];
}
const visibleMessages=(c,id)=>c.messages.filter(m=>m.speaker===id||m.recipients.includes(id)||c.privacy==='public');
function turnFor(c){const speakerId=nextSpeaker(c),last=visibleMessages(c,speakerId).at(-1);const recipients=c.privacy==='direct'?[speakerId==='user'?c.participants.find(id=>id!=='user'):'user']:c.participants.filter(id=>id!==speakerId);return {speakerId,recipients,replyTo:last?.id||null,conversationId:c.id,revision:c.revision};}
export function createConversation(participants,options={}){
 const ids=validIds(participants);const privacy=['public','private','direct'].includes(options.privacy)?options.privacy:'public';
 if(ids.length<2||ids.length>8||(!ids.includes('user')&&privacy==='direct')||(ids.includes('user')&&(privacy!=='direct'||ids.length!==2)))return false;
 const group=options.groupId?world.groups.find(g=>g.id===options.groupId):null;if(options.groupId&&(!group||ids.some(id=>!group.members.includes(id))))return false;
 const people=ids.filter(id=>id!=='user'),roomId=roomById[options.roomId]?options.roomId:world.actors[people[0]].room;
 const duplicate=world.conversations.find(c=>c.status!=='closed'&&c.privacy===privacy&&c.participants.length===ids.length&&ids.every(id=>c.participants.includes(id))&&(!options.topic||c.topic===short(options.topic,180)));
 if(duplicate)return duplicate;
 if(world.conversations.filter(c=>c.status!=='closed'&&c.privacy!=='direct').length>=25&&privacy!=='direct')return false;
 const c={id:socialId('conversation'),topic:short(options.topic||chooseTopic(people[0],people[1]||people[0]),180),reason:short(options.reason||'Os participantes decidiram conversar.',300),participants:ids,roomId,privacy,groupId:group?.id||null,status:'waiting',messages:[],revision:0,summary:'',createdAt:simulationMinute(),lastTurnAt:simulationMinute()-5,maxTurns:privacy==='direct'?80:6+(ids.length>2?2:0),meetingAt:simulationMinute()+8};
 c.status=conversationReady(c)&&(privacy==='direct'||!people.some(hasActiveConversation))?'active':'waiting';world.conversations.push(c);
 if(privacy!=='direct'){
  world.stats.interactions++;
  const e=narrate('meeting',c.status==='active'?`${people.map(nameOfId).join(' e ')} iniciaram uma conversa sobre ${c.topic}.`:`${people.map(nameOfId).join(' e ')} combinaram encontrar-se em ${roomById[roomId].name.toLowerCase()} para conversar.`,people,{conversationId:c.id,knownBy:people,importance:2});
  c.meetingEventId=e.id;
  if(c.status==='waiting')people.forEach(id=>{if(world.actors[id].room!==roomId)world.actors[id].task={type:'meeting',conversationId:c.id,roomId,dueAt:c.meetingAt};});
 }
 trimSocial();save();return c;
}
function appendMessage(c,speaker,text,{origin='local',recipients,replyTo,intent='respond',allowInterruption=false}={}){
 const turn=turnFor(c);recipients=recipients||turn.recipients;
 if((speaker!==turn.speakerId&&!allowInterruption)||!c.participants.includes(speaker)||!short(text)||c.status!=='active'||!conversationReady(c))return false;
 const message={id:socialId('message'),speaker,recipients:[...recipients],text:short(text,1200),at:hhmm(),minute:simulationMinute(),replyTo:replyTo??visibleMessages(c,speaker).at(-1)?.id??null,origin,intent,...(allowInterruption&&speaker!==turn.speakerId?{interruption:true}:{})};
 c.messages.push(message);c.revision++;c.lastTurnAt=simulationMinute();
 const heard=c.privacy==='public'?personas.filter(p=>world.actors[p.id].room===c.roomId).map(p=>p.id):[speaker,...recipients].filter(id=>id!=='user');
 if(speaker==='user')narrate('user',message.text,heard,{speaker:'user',target:recipients[0],recipients,conversationId:c.id,messageId:message.id,replyTo:message.replyTo,knownBy:heard,privacy:c.privacy,importance:3});
 else{
  const a=world.actors[speaker];a.lastSpoken=Date.now();a.action=`Conversando sobre ${c.topic}`;
  narrate('speech',message.text,heard,{speaker,target:recipients[0]||null,recipients,conversationId:c.id,messageId:message.id,replyTo:message.replyTo,origin,privacy:c.privacy,knownBy:heard,importance:2});
  for(const target of recipients.filter(id=>id!=='user')){const delta=world.actors[speaker].stress>75?-.3:.4;changeRelation(speaker,target,delta);}
 }
 if(c.messages.length>80){const removed=c.messages.splice(0,20);c.summary=short(`${c.summary} ${removed.map(m=>`${nameOfId(m.speaker)}: ${m.text}`).join(' ')}`,1800);}
 if(c.privacy!=='direct'&&c.messages.length>=c.maxTurns)closeConversation(c);
 save();return message;
}
export function advanceConversation(id){
 const c=world.conversations.find(c=>c.id===id);if(!c||world.time.paused||c.status!=='active'||!conversationReady(c)||pendingTurns.has(id))return null;
 const turn=turnFor(c);if(turn.speakerId==='user')return null;
 const context=getActorContext(turn.speakerId,id);
 const result=localTurn({persona:personaById[turn.speakerId],actor:world.actors[turn.speakerId],conversation:{...c,messages:context.conversation.messages},context,turnIndex:c.messages.length});
 const message=appendMessage(c,turn.speakerId,result.text,{intent:result.intent});
 if(message&&result.intent==='commit'&&!world.commitments.some(x=>x.conversationId===id))createCommitment({owner:turn.speakerId,beneficiary:turn.recipients[0],text:`Preparar uma proposta sobre ${c.topic}`,dueInMinutes:120,conversationId:id});
 return message;
}
function closeConversation(c){
 c.status='closed';c.closedAt=simulationMinute();pendingTurns.delete(c.id);
 const recent=c.messages.slice(-4).map(m=>`${nameOfId(m.speaker)}: ${m.text}`).join(' ');c.summary=short(`Conversa sobre ${c.topic}. ${recent}`,1600);
 const people=c.participants.filter(id=>id!=='user');const e=narrate('conversation',`O encontro sobre ${c.topic} terminou. ${world.commitments.some(x=>x.conversationId===c.id)?'Houve um compromisso registrado.':'Os participantes poderão retomar o assunto.'}`,people,{conversationId:c.id,knownBy:people,importance:3});
 for(const id of people){const a=world.actors[id];a.socialHistory.push({conversationId:c.id,with:people.filter(p=>p!==id),topic:c.topic,at:simulationMinute(),eventId:e.id});a.socialHistory=a.socialHistory.slice(-35);refreshMemorySummary(id);}
 createFact(`Houve uma conversa sobre ${c.topic} entre ${people.map(nameOfId).join(' e ')}.`,{knownBy:people,source:{type:'witness',label:'Conversa presenciada',conversationId:c.id,eventId:e.id},private:c.privacy!=='public'});
 maybeCreateCircle(c,e.id);
}
export function getUserConversation(id){
 if(!world.actors[id])return false;
 return world.conversations.find(c=>c.privacy==='direct'&&c.status==='active'&&c.participants.includes(id))||createConversation(['user',id],{privacy:'direct',topic:'Conversa com você',roomId:world.actors[id].room,reason:'Conversa reservada iniciada pelo observador.'});
}
export function beginUserChat(id,message){
 if(!world.actors[id]||!short(message)||world.time.paused)return false;
 const c=getUserConversation(id);pendingTurns.delete(c.id);
 const m=appendMessage(c,'user',short(message,600),{recipients:[id],allowInterruption:true});if(!m)return false;
 return reserveTicket(c,{messageId:m.id});
}
export function resumePendingUserChat(id){
 if(!world.actors[id]||world.time.paused)return false;
 const c=world.conversations.find(c=>c.privacy==='direct'&&c.status==='active'&&c.participants.includes(id));
 if(!c||c.messages.at(-1)?.speaker!=='user'||pendingTurns.has(c.id))return false;
 const ticket=reserveTicket(c,{messageId:c.messages.at(-1).id});return ticket?answerUserChat(ticket):false;
}
function reserveTicket(c,extra={}){
 const turn=turnFor(c);if(turn.speakerId==='user'||pendingTurns.has(c.id))return null;
 const ticket={conversationId:c.id,revision:c.revision,worldId:world.id,epoch:runtimeEpoch,nonce:uid(),speakerId:turn.speakerId,recipients:turn.recipients,replyTo:turn.replyTo,...extra};
 pendingTurns.set(c.id,{...ticket,expiresAt:Date.now()+25000});return ticket;
}
function validTicket(ticket){
 const c=world?.conversations.find(c=>c.id===ticket?.conversationId),pending=pendingTurns.get(ticket?.conversationId);
 if(world?.time.paused){if(c)pendingTurns.delete(c.id);return null;}
 if(!c||!pending||world.time.paused||c.status!=='active'||!conversationReady(c)||ticket.worldId!==world.id||ticket.epoch!==runtimeEpoch||c.revision!==ticket.revision||pending.nonce!==ticket.nonce||pending.expiresAt<Date.now())return null;
 const turn=turnFor(c);return turn.speakerId===ticket.speakerId?c:null;
}
export function answerUserChat(ticket,aiText=null){
 const c=validTicket(ticket);if(!c||c.privacy!=='direct')return false;
 let text=aiText;
 if(!text){const context=getActorContext(ticket.speakerId,c.id);text=localTurn({persona:personaById[ticket.speakerId],actor:world.actors[ticket.speakerId],conversation:{...c,messages:context.conversation.messages},context,turnIndex:c.messages.length}).text;}
 if(aiText&&!safeAiSpeech(ticket.speakerId,aiText,ticket.recipients)){pendingTurns.delete(c.id);return false;}
 const message=appendMessage(c,ticket.speakerId,text,{origin:aiText?'ai':'local'});pendingTurns.delete(c.id);return message?.text||false;
}
export function createAiTicket(id){
 const c=world.conversations.find(c=>c.id===id);if(!c||world.time.paused||c.status!=='active'||!conversationReady(c))return null;
 const ticket=reserveTicket(c);if(ticket)ticket.context=getActorContext(ticket.speakerId,id);return ticket;
}
export function cancelAiTicket(ticket){const pending=pendingTurns.get(ticket?.conversationId);if(pending?.nonce!==ticket?.nonce)return false;pendingTurns.delete(ticket.conversationId);return true;}
export function invalidatePendingTurns(){pendingTurns.clear();runtimeEpoch=uid();}
function safeAiSpeech(id,text,recipients=[]){
 if(typeof text!=='string'||!text.trim()||text.length>1200)return false;
 const canonicalText=canonical(text);
 return !world.facts.some(f=>f.private&&(!f.knownBy.includes(id)||recipients.some(recipient=>!f.knownBy.includes(recipient)))&&canonicalText.includes(canonical(f.text).slice(0,45)));
}
export function applyAiTurn(ticket,result){
 const c=validTicket(ticket);if(!c)return false;
 const reject=()=>{pendingTurns.delete(c.id);return false;};
 if(!safeAiSpeech(ticket.speakerId,result?.speech,ticket.recipients))return reject();
 if(result.speakerId&&result.speakerId!==ticket.speakerId)return reject();
 if(result.replyTo!==undefined&&result.replyTo!==ticket.replyTo)return reject();
 if(result.recipients&&(!Array.isArray(result.recipients)||result.recipients.length!==ticket.recipients.length||result.recipients.some(id=>!ticket.recipients.includes(id))))return reject();
 if(result.evidenceIds&&(!Array.isArray(result.evidenceIds)||result.evidenceIds.some(id=>!world.facts.some(f=>f.id===id&&f.knownBy.includes(ticket.speakerId)&&(!f.private||ticket.recipients.every(recipient=>f.knownBy.includes(recipient)))))))return reject();
 const message=appendMessage(c,ticket.speakerId,result.speech,{origin:'ai'});pendingTurns.delete(c.id);return message||false;
}
export function getActorContext(id,conversationId=null){
 const p=personaById[id],a=world.actors[id];if(!p||!a)return null;
 const c=world.conversations.find(c=>c.id===conversationId&&c.participants.includes(id));
 // Biography belongs to this speaker. Other actors contribute only names and public roles.
 const persona={id:p.id,name:p.name,biography:p.biography,voice:p.voice,aspiration:p.aspiration,values:[...p.values],traits:{...a.traits},contradiction:p.contradiction};
 const permitted=f=>!f.private||c&&turnFor(c).recipients.every(recipient=>f.knownBy.includes(recipient));
 const knowledge=f=>({id:f.id,text:f.text,source:{...f.source},knownBy:[...f.knownBy],rumor:f.rumor,ownerId:f.ownerId,private:f.private});
 const allowedKnowledge=world.facts.filter(f=>f.knownBy.includes(id)&&permitted(f)).slice(-45).map(knowledge);
 const privateKnowledge=world.facts.filter(f=>f.private&&f.knownBy.includes(id)&&!permitted(f)).map(f=>({...knowledge(f),disclosure:'Do not disclose: recipients do not know this.'}));
 const recipients=c?turnFor(c).recipients:[];
 const commitments=world.commitments.filter(v=>(v.owner===id||v.beneficiary===id)&&recipients.every(recipient=>recipient===v.owner||recipient===v.beneficiary)).slice(-10).map(v=>({...v}));
 const remembered=a.socialHistory.filter(h=>recipients.every(recipient=>recipient===id||h.with.includes(recipient))).slice(-5).map(h=>`${h.topic}: conversou com ${h.with.map(nameOfId).join(', ')}.`).join(' ');
 const memorySummary=short(`${commitments.map(v=>`${v.text}: ${v.status}.`).join(' ')} ${remembered}`,1600);
 return {persona,state:{room:a.room,mood:a.mood,stress:a.stress,energy:a.energy,action:a.action},time:{...world.time},premise:world.story.premise,conversation:c?{id:c.id,topic:c.topic,revision:c.revision,privacy:c.privacy,roomId:c.roomId,participants:c.participants.map(v=>({id:v,name:v==='user'?'Você':nameOfId(v)})),messages:visibleMessages(c,id).slice(-14).map(m=>({...m,recipients:[...m.recipients]}))}:null,turn:c?turnFor(c):null,allowedKnowledge,privateKnowledge,relationships:Object.entries(a.relations).filter(([other])=>c?.participants.includes(other)).map(([other,affinity])=>({id:other,name:nameOfId(other),affinity,trust:a.trust[other]??50})),groups:world.groups.filter(g=>g.members.includes(id)).map(g=>({id:g.id,name:g.name,goal:g.goal,members:[...g.members]})),commitments,memorySummary};
}
export function createFact(text,{knownBy=[],source=null,ownerId=null,private:isPrivate=false,rumor=false}={}){
 const value=short(text,700),ids=validIds(knownBy).filter(id=>id!=='user');if(!value||!ids.length||ownerId&&!personaById[ownerId])return false;
 const origin=typeof source==='string'?{type:rumor?'rumor':'witness',label:short(source,160)}:{type:short(source?.type||'witness',40),label:short(source?.label||'Acontecimento presenciado',160),...(source?.actorId&&personaById[source.actorId]?{actorId:source.actorId}:{}),...(source?.eventId?{eventId:source.eventId}:{}),...(source?.conversationId?{conversationId:short(source.conversationId,100)}:{})};
 const fact={id:socialId('fact'),text:value,knownBy:ids,source:origin,sources:ids.map(id=>({recipientId:id,from:origin.actorId||null,type:rumor?'rumor':'witness',at:simulationMinute(),conversationId:origin.conversationId||null})),ownerId:ownerId||null,private:!!isPrivate,rumor:!!rumor,createdAt:simulationMinute()};
 world.facts.push(fact);ids.forEach(id=>world.actors[id].knowledge.push(fact.id));trimSocial();save();return fact;
}
export function shareFact(factId,senderId,recipientIds,{conversationId=null}={}){
 const f=world.facts.find(f=>f.id===factId),ids=validIds(recipientIds).filter(id=>id!=='user'&&id!==senderId);
 if(!f||!f.knownBy.includes(senderId)||!ids.length||f.private&&f.ownerId&&f.ownerId!==senderId)return false;
 let c=conversationId?world.conversations.find(c=>c.id===conversationId):world.conversations.find(c=>c.status==='active'&&c.privacy!=='direct'&&c.participants.includes(senderId)&&ids.every(id=>c.participants.includes(id))&&(!f.private||c.privacy==='private'));
 if(conversationId&&(!c||!c.participants.includes(senderId)||ids.some(id=>!c.participants.includes(id))||c.status!=='active'||!conversationReady(c)))return false;
 if(!c&&ids.some(id=>world.actors[id].room!==world.actors[senderId].room))return false;
 if(!c){
  if([senderId,...ids].some(hasActiveConversation))return false;
  c=createConversation([senderId,...ids],{privacy:'private',topic:'Uma informação compartilhada',roomId:world.actors[senderId].room,reason:'O portador da informação decidiu compartilhá-la com pessoas específicas.'});
  if(!c||c.status!=='active')return false;
 }
 conversationId=c.id;
 const addressed=[...ids];
 if(c&&c.privacy==='public')ids.push(...personas.filter(p=>p.id!==senderId&&world.actors[p.id].room===c.roomId).map(p=>p.id));
 for(const id of [...new Set(ids)])if(!f.knownBy.includes(id)){f.knownBy.push(id);f.sources.push({recipientId:id,from:senderId,type:'reported',at:simulationMinute(),conversationId});world.actors[id].knowledge.push(f.id);}
 // An explicitly disclosed secret becomes known to those recipients, not public to the world.
 if(f.private)f.disclosedTo=[...new Set([...(f.disclosedTo||[]),...ids])];
 if(c){pendingTurns.delete(c.id);appendMessage(c,senderId,`${f.rumor?'Ouvi um relato que ainda não confirmei':'Quero compartilhar uma informação com vocês'}: ${f.text}`,{recipients:addressed,intent:'disclose',allowInterruption:true});}
 const e=narrate('knowledge',`${nameOfId(senderId)} compartilhou uma informação com ${[...new Set(ids)].map(nameOfId).join(', ')}.`,[senderId,...new Set(ids)],{conversationId,knownBy:[senderId,...new Set(ids)],importance:3,factId});
 f.lastSharedEvent=e.id;save();return true;
}
export function createCommitment({owner,beneficiary,text,dueInMinutes=90,conversationId=null}){
 if(!personaById[owner]||!(personaById[beneficiary]||beneficiary==='user')||owner===beneficiary||!short(text))return false;
 if(world.commitments.filter(c=>c.status==='pending').length>=40)return false;
 const c=conversationId?world.conversations.find(c=>c.id===conversationId):null;if(conversationId&&(!c||!c.participants.includes(owner)||!c.participants.includes(beneficiary)))return false;
 const minutes=Number(dueInMinutes);if(!Number.isFinite(minutes)||minutes<=0||minutes>1440*30)return false;
 const commitment={id:socialId('commitment'),text:short(text,300),owner,beneficiary,dueAt:simulationMinute()+minutes,status:'pending',conversationId,createdAt:simulationMinute(),roomId:c?.roomId||world.actors[owner].room,workMinutes:0};
 world.commitments.push(commitment);world.actors[owner].task={type:'commitment',commitmentId:commitment.id,roomId:commitment.roomId};world.actors[owner].routine.lastTask=commitment.text;
 const e=narrate('commitment',`${nameOfId(owner)} assumiu um compromisso com ${beneficiary==='user'?'você':nameOfId(beneficiary)}: ${commitment.text}.`,[owner,...(beneficiary==='user'?[]:[beneficiary])],{conversationId,commitmentId:commitment.id,importance:4});
 commitment.eventId=e.id;recordDevelopment('commitment',e.text,e.id,[owner,beneficiary]);save();return commitment;
}
function adjustTrust(owner,beneficiary,delta){if(!world.actors[beneficiary])return;const a=world.actors[beneficiary];a.trust[owner]=clamp((a.trust[owner]??50)+delta,0,100);changeRelation(beneficiary,owner,delta/3);}
export function fulfillCommitment(id){
 const c=world.commitments.find(c=>c.id===id);if(!c||c.status!=='pending')return false;
 if(simulationMinute()>c.dueAt){breachCommitment(c);save();return false;}
 c.status='fulfilled';c.resolvedAt=simulationMinute();adjustTrust(c.owner,c.beneficiary,6);const a=world.actors[c.owner];a.routine.completed++;a.routine.lastTask=c.text;if(a.task?.commitmentId===id)a.task=null;a.action='Concluiu uma tarefa combinada';
 const e=narrate('commitment',`${nameOfId(c.owner)} cumpriu o combinado: ${c.text}.`,[c.owner,...(c.beneficiary==='user'?[]:[c.beneficiary])],{commitmentId:id,importance:4});recordDevelopment('fulfilled',e.text,e.id,[c.owner,c.beneficiary]);refreshMemorySummary(c.owner);if(world.actors[c.beneficiary])refreshMemorySummary(c.beneficiary);save();return true;
}
function breachCommitment(c){c.status='breached';c.resolvedAt=simulationMinute();adjustTrust(c.owner,c.beneficiary,-9);const a=world.actors[c.owner];a.routine.missed++;a.routine.lastTask=c.text;if(a.task?.commitmentId===c.id)a.task=null;a.stress=clamp(a.stress+4,0,100);const e=narrate('commitment',`${nameOfId(c.owner)} não entregou no prazo o compromisso: ${c.text}. A confiança precisará ser reconstruída.`,[c.owner,...(c.beneficiary==='user'?[]:[c.beneficiary])],{importance:4,commitmentId:c.id});recordDevelopment('breached',e.text,e.id,[c.owner,c.beneficiary]);refreshMemorySummary(c.owner);if(world.actors[c.beneficiary])refreshMemorySummary(c.beneficiary);}
function recordDevelopment(type,text,eventId,participants){world.story.developments.push({type,text,at:hhmm(),minute:simulationMinute(),eventId,participants:validIds(participants)});world.story.developments=world.story.developments.slice(-80);}
function processDeadlines(){for(const c of world.commitments)if(c.status==='pending'&&simulationMinute()>c.dueAt)breachCommitment(c);}
function evidenceBetween(a,b){
 const conversations=world.conversations.filter(c=>c.privacy!=='direct'&&c.messages.length>=2&&c.participants.includes(a)&&c.participants.includes(b)).map(c=>c.meetingEventId||c.id);
 const history=world.story.backstory.filter(e=>e.id!=='arrival'&&e.participants?.includes(a)&&e.participants?.includes(b)).map(e=>`backstory-${e.id}`);
 return [...new Set([...conversations,...history])];
}
export function createGroup(name,members,{goal='Construir algo em conjunto.',type='afinidade',reason='',roomId='living'}={}){
 const ids=validIds(members).filter(id=>id!=='user');if(!short(name)||ids.length<2||ids.length>12||!roomById[roomId]||world.groups.length>=60)return false;
 const evidence=[];for(const id of ids.slice(1)){const contact=ids.filter(other=>other!==id).flatMap(other=>evidenceBetween(id,other));if(!contact.length)return false;evidence.push(...contact);}
 if(world.groups.some(g=>canonical(g.name)===canonical(name)))return false;
 const recordedReason=short(reason||`O grupo nasceu das conversas entre ${ids.map(nameOfId).join(', ')}.`,400);
 const e=narrate('group',`${ids.map(nameOfId).join(', ')} formaram ${short(name,80)}. ${recordedReason}`,ids,{importance:4});
 const group={id:socialId('group'),name:short(name,80),type:short(type,30),members:ids,goal:short(goal,300),reason:recordedReason,roomId,createdAt:simulationMinute(),evidence:[...new Set(evidence)],history:[{text:recordedReason,at:hhmm(),eventId:e.id}],invitations:[]};world.groups.push(group);save();return group;
}
export function joinGroup(groupId,id){
 const g=world.groups.find(g=>g.id===groupId);if(!g||!personaById[id]||g.members.includes(id)||g.members.length>=12)return false;
 const sponsor=g.members.find(other=>evidenceBetween(other,id).length&&(world.actors[id].relations[other]??0)>-35);if(!sponsor)return false;
 g.members.push(id);for(const invitation of g.invitations||[])if(invitation.actorId===id&&invitation.status==='pending')invitation.status='accepted';const e=narrate('group',`${nameOfId(id)} entrou em ${g.name} depois de conversar com ${nameOfId(sponsor)}.`,[id,...g.members],{importance:3});g.history.push({text:`${nameOfId(id)} entrou por aproximação com ${nameOfId(sponsor)}.`,at:hhmm(),eventId:e.id});g.history=g.history.slice(-40);g.evidence=[...new Set([...g.evidence,...evidenceBetween(id,sponsor)])].slice(-50);save();return true;
}
export function inviteToGroup(groupId,inviterId,id){
 const g=world.groups.find(g=>g.id===groupId);if(!g||!g.members.includes(inviterId)||!personaById[id]||g.members.includes(id)||!evidenceBetween(inviterId,id).length)return false;
 g.invitations??=[];if(g.invitations.some(v=>v.actorId===id&&v.status==='pending'))return false;
 const e=narrate('group',`${nameOfId(inviterId)} convidou ${nameOfId(id)} a conhecer ${g.name}; a decisão permanece aberta.`,[inviterId,id],{importance:2});
 const invitation={id:socialId('invitation'),actorId:id,inviterId,status:'pending',at:simulationMinute(),eventId:e.id};g.invitations.push(invitation);g.invitations=g.invitations.slice(-30);g.history.push({text:`Convite a ${nameOfId(id)}, por ${nameOfId(inviterId)}.`,at:hhmm(),eventId:e.id});g.history=g.history.slice(-40);save();return invitation;
}
export function leaveGroup(groupId,id){
 const g=world.groups.find(g=>g.id===groupId);if(!g||!g.members.includes(id))return false;
 g.members=g.members.filter(member=>member!==id);const e=narrate('group',`${nameOfId(id)} se afastou de ${g.name}; a história compartilhada permanece.`,[id,...g.members],{importance:3});g.history.push({text:`${nameOfId(id)} saiu do grupo.`,at:hhmm(),eventId:e.id});g.history=g.history.slice(-40);save();return true;
}
function maybeCreateCircle(c,eventId){
 if(c.participants.length<2||c.participants.includes('user'))return;
 const pair=c.participants.slice(0,2);const exchanges=world.conversations.filter(v=>v.status==='closed'&&pair.every(id=>v.participants.includes(id))).length;
 if(exchanges>=3&&!world.groups.some(g=>pair.every(id=>g.members.includes(id)))&&pair.every(id=>(world.actors[id].relations[pair.find(v=>v!==id)]??0)>10))createGroup(`Ponto de encontro de ${pair.map(id=>nameOfId(id).split(' ')[0]).join(' e ')}`,pair,{goal:`Continuar a colaboração sobre ${c.topic}`,roomId:c.roomId,reason:'Três conversas sustentaram uma aproximação; os participantes decidiram manter contato.'});
 if(exchanges>=2)for(const id of pair){const other=pair.find(p=>p!==id),group=world.groups.find(g=>g.members.includes(id)&&!g.members.includes(other));if(group&&(world.actors[id].relations[other]??0)>20)inviteToGroup(group.id,id,other);}
}
function processSocialTick(minutes){
 for(const [id,pending]of pendingTurns)if(pending.expiresAt<Date.now())pendingTurns.delete(id);
 for(const c of world.conversations){
  if(c.privacy==='direct'){if(c.status==='active'&&c.messages.at(-1)?.speaker==='user'&&!pendingTurns.has(c.id))resumePendingUserChat(c.participants.find(id=>id!=='user'));continue;}
  if(c.status==='closed')continue;
  if(c.status==='waiting'&&simulationMinute()>=c.meetingAt){
   if(c.participants.some(id=>hasActiveConversation(id)))continue;
   c.participants.forEach(id=>{const a=world.actors[id];if(a.task?.conversationId===c.id){setRoom(id,c.roomId,false);a.task=null;}});
   if(conversationReady(c)){c.status='active';c.revision++;narrate('meeting',`O encontro sobre ${c.topic} começou em ${roomById[c.roomId].name.toLowerCase()}.`,c.participants,{conversationId:c.id,importance:2});}
   else if(simulationMinute()-c.createdAt>180){c.status='closed';c.summary='O encontro não aconteceu porque os participantes não chegaram ao local.';narrate('meeting','Um encontro foi desmarcado porque os participantes não conseguiram se reunir.',c.participants,{conversationId:c.id,importance:2});}
  }
  if(c.status==='active'&&!conversationReady(c)){c.status='closed';c.summary='A conversa foi interrompida por uma mudança de ambiente.';pendingTurns.delete(c.id);continue;}
  if(c.status==='active'&&simulationMinute()-c.lastTurnAt>=4&&!pendingTurns.has(c.id))advanceConversation(c.id);
 }
 const working=new Set();
 for(const commitment of world.commitments.filter(v=>v.status==='pending').sort((a,b)=>a.dueAt-b.dueAt)){
  const a=world.actors[commitment.owner];if(working.has(a.id)||hasActiveConversation(a.id)||a.energy<25||a.task?.type==='meeting')continue;
  working.add(a.id);
  if(a.room!==commitment.roomId){if(simulationMinute()-commitment.createdAt>=8)setRoom(a.id,commitment.roomId,false);continue;}
  a.action=`Trabalhando no combinado: ${commitment.text}`;commitment.workMinutes+=minutes;
  if(commitment.workMinutes>=24)fulfillCommitment(commitment.id);
 }
 if(tCount%12===0){
  for(const group of world.groups){
   for(const invitation of group.invitations||[])if(invitation.status==='pending'&&simulationMinute()-invitation.at>=30){const relation=world.actors[invitation.actorId].relations[invitation.inviterId]??0;if(relation>15)joinGroup(group.id,invitation.actorId);else if(relation<-15){invitation.status='declined';const e=narrate('group',`${nameOfId(invitation.actorId)} recusou por enquanto o convite de ${group.name}.`,[invitation.actorId,invitation.inviterId],{importance:2});group.history.push({text:`${nameOfId(invitation.actorId)} preferiu não entrar neste momento.`,at:hhmm(),eventId:e.id});}}
   if(group.members.length<2||world.conversations.some(c=>c.groupId===group.id&&c.status!=='closed'))continue;
   const members=group.members.filter(id=>world.actors[id].energy>30&&!hasActiveConversation(id)).slice(0,4);
   if(members.length>=2&&Math.random()<.4)createConversation(members,{groupId:group.id,topic:group.goal,roomId:group.roomId,reason:`Reencontro do grupo ${group.name}.`});
  }
 }
 trimSocial();
}
function trimSocial(){
 const closed=world.conversations.filter(c=>c.status==='closed');if(closed.length>65){const old=closed.slice(0,closed.length-65);world.story.archive??=[];for(const c of old)world.story.archive.push({id:c.id,topic:c.topic,participants:[...c.participants],privacy:c.privacy,roomId:c.roomId,summary:c.summary,at:c.closedAt||c.createdAt,evidenceIds:world.facts.filter(f=>f.source.conversationId===c.id).map(f=>f.id)});world.story.archive=world.story.archive.slice(-300);const remove=new Set(old.map(c=>c.id));world.conversations=world.conversations.filter(c=>!remove.has(c.id));}
 if(world.facts.length>320){const protectedFacts=world.facts.filter(f=>f.id.startsWith('canon-')||f.id.startsWith('personal-'));world.facts=[...protectedFacts,...world.facts.filter(f=>!protectedFacts.includes(f)).slice(-270)];}
 if(world.commitments.length>150){const pending=world.commitments.filter(c=>c.status==='pending');world.commitments=[...world.commitments.filter(c=>c.status!=='pending').slice(-100),...pending];}
 for(const a of Object.values(world.actors)){a.knowledge=world.facts.filter(f=>f.knownBy.includes(a.id)).map(f=>f.id);a.memories=a.memories.slice(-90);}
}
function refreshMemorySummary(id){
 const a=world.actors[id],recent=a.socialHistory.slice(-7).map(h=>`${h.topic}: conversou com ${h.with.map(nameOfId).join(', ')}.`).join(' ');
 const obligations=world.commitments.filter(c=>c.owner===id||c.beneficiary===id).slice(-5).map(c=>`${c.text}: ${c.status==='pending'?'a cumprir':c.status==='fulfilled'?'cumprido':'prazo perdido'}.`).join(' ');
 a.memorySummary=short(`${obligations} ${recent}`,1600);
}

function validateWorld(input){
 const fail=message=>{throw Error(`Arquivo CÍVITA inválido: ${message}.`);};
 if(!input||typeof input!=='object'||![2,3].includes(input.version))fail('versão incompatível');
 let entries=0;
 const inspect=(value,depth=0)=>{
  if(depth>16||++entries>110000)fail('estrutura excessivamente grande');
  if(typeof value==='number'&&!Number.isFinite(value))fail('número não finito');
  if(typeof value==='string'&&value.length>16000)fail('texto excessivamente longo');
  if(Array.isArray(value)){if(value.length>5000)fail('lista excessivamente grande');value.forEach(v=>inspect(v,depth+1));}
  else if(value&&typeof value==='object')for(const [key,v]of Object.entries(value)){if(['__proto__','prototype','constructor'].includes(key))fail('chave não permitida');inspect(v,depth+1);}
 };
 inspect(input);
 const obj=(v,label)=>{if(!v||typeof v!=='object'||Array.isArray(v))fail(label);return v;};
 const arr=(v,label,max=1000)=>{if(!Array.isArray(v)||v.length>max)fail(label);return v;};
 const num=(v,label,min=-1e12,max=1e12)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)fail(label);};
 const str=(v,label,max=16000)=>{if(typeof v!=='string'||v.length>max)fail(label);};
 const ids=(v,label,user=false)=>{arr(v,label,30);if(new Set(v).size!==v.length||v.some(id=>!(personaById[id]||user&&id==='user')))fail(label);};
 obj(input.time,'relógio ausente');num(input.time.day,'dia',1,1000000);num(input.time.hour,'hora',0,23);num(input.time.minute,'minuto',0,59);num(input.time.speed,'velocidade',1,16);if(typeof input.time.paused!=='boolean')fail('pausa');
 if(['day','hour','minute','speed'].some(key=>!Number.isInteger(input.time[key])))fail('relógio precisa usar inteiros');
 obj(input.actors,'personagens ausentes');
 for(const p of personas){
  const a=obj(input.actors[p.id],`falta ${p.name}`);if(a.id!==p.id||!roomById[a.room])fail(`identidade ou ambiente de ${p.name}`);
  for(const key of ['mood','energy','stress','social'])num(a[key],`${p.name}: ${key}`,0,100);
  for(const key of ['x','y'])num(a[key],`${p.name}: posição`,0,1);
  num(a.money,`${p.name}: dinheiro`);obj(a.traits,'traços');for(const key of Object.keys(p.traits))num(a.traits[key],'traço',0,100);
  obj(a.relations,'relações');for(const [id,value]of Object.entries(a.relations)){if(!personaById[id]||id===p.id)fail('relação desconhecida');num(value,'afinidade',-100,100);}
  for(const m of arr(a.memories,'memórias',200)){obj(m,'memória');str(m.text,'texto de memória');str(m.at,'data de memória',100);}
  if(a.task!==null&&a.task!==undefined){obj(a.task,'tarefa');if(a.task.roomId&&!roomById[a.task.roomId])fail('ambiente da tarefa');}
  if(a.trust){obj(a.trust,'confiança');for(const [id,value]of Object.entries(a.trust)){if(!personaById[id])fail('confiança desconhecida');num(value,'confiança',0,100);}}
  if(input.version===3){
   str(a.memorySummary,'resumo de memória',2000);arr(a.knowledge,'conhecimento pessoal',400).forEach(v=>str(v,'referência de conhecimento',120));
   for(const h of arr(a.socialHistory,'histórico pessoal',50)){str(h.topic,'assunto lembrado',200);ids(h.with,'pessoas lembradas');}
   obj(a.routine,'rotina');num(a.routine.completed,'tarefas cumpridas',0);num(a.routine.missed,'tarefas perdidas',0);
  }
 }
 num(input.sequence,'sequência',0,1e12);
 const eventIds=new Set();for(const e of arr(input.events,'acontecimentos',1000)){obj(e,'acontecimento');num(e.id,'id de acontecimento',0,1e12);if(eventIds.has(e.id))fail('acontecimento duplicado');eventIds.add(e.id);str(e.type,'tipo',60);str(e.text,'texto');if(e.actors)ids(e.actors,'participantes do acontecimento',true);}
 obj(input.world,'ambiente');str(input.world.weather,'clima',80);arr(input.world.rules,'regras',1000).forEach(v=>str(v,'regra',1500));
 obj(input.company,'empresa');for(const key of ['cash','reputation','productivity','cohesion'])num(input.company[key],`empresa ${key}`);
 obj(input.stats,'estatísticas');for(const key of ['commands','interactions','days'])num(input.stats[key],`estatística ${key}`,0);
 for(const item of arr(input.objects,'objetos',2000)){obj(item,'objeto');if(!roomById[item.room])fail('ambiente do objeto');str(item.label,'objeto',1000);num(item.x,'posição objeto',0,1);num(item.y,'posição objeto',0,1);}
 for(const p of arr(input.projects,'projetos',1000)){obj(p,'projeto');str(p.name,'nome do projeto',1000);num(p.progress,'progresso',0,100);if(!personaById[p.lead])fail('responsável pelo projeto');}
 if(input.version===3){
  str(input.id,'identidade do mundo',120);num(input.socialSequence,'sequência social',0,1e12);
  const conversationIds=new Set();
  for(const c of arr(input.conversations,'conversas',120)){
   obj(c,'conversa');str(c.id,'id de conversa',120);if(conversationIds.has(c.id))fail('conversa duplicada');conversationIds.add(c.id);
   ids(c.participants,'participantes da conversa',true);if(c.participants.length<2||c.participants.length>8||!roomById[c.roomId]||!['public','private','direct'].includes(c.privacy)||!['waiting','active','closed'].includes(c.status))fail('conversa inconsistente');
   if(c.participants.includes('user')&&(c.privacy!=='direct'||c.participants.length!==2)||c.privacy==='direct'&&!c.participants.includes('user'))fail('conversa direta inconsistente');
   str(c.topic,'assunto',180);str(c.reason,'motivo',400);str(c.summary,'resumo',2500);num(c.revision,'revisão',0,1e12);num(c.maxTurns,'limite de turnos',2,80);
   for(const field of ['createdAt','lastTurnAt','meetingAt'])num(c[field],`tempo da conversa ${field}`,-100,1e12);
   const messageIds=new Set();for(const [index,m]of arr(c.messages,'falas',100).entries()){str(m.id,'id de fala',120);if(messageIds.has(m.id)||!c.participants.includes(m.speaker))fail('autor de fala');ids(m.recipients,'destinatários',true);if(!m.recipients.length||m.recipients.some(id=>id===m.speaker||!c.participants.includes(id)))fail('destinatários da fala');str(m.text,'fala',1200);if(m.replyTo!==null&&(typeof m.replyTo!=='string'||index>0&&!messageIds.has(m.replyTo)))fail('referência de resposta');if(m.replyTo===m.id)fail('resposta circular');messageIds.add(m.id);}
  }
  const factIds=new Set();for(const f of arr(input.facts,'conhecimento',400)){str(f.id,'id de conhecimento',120);if(factIds.has(f.id))fail('conhecimento duplicado');factIds.add(f.id);str(f.text,'conteúdo do conhecimento',1000);ids(f.knownBy,'quem sabe');if(!f.knownBy.length||f.ownerId&&!personaById[f.ownerId])fail('origem do conhecimento');obj(f.source,'fonte');for(const source of arr(f.sources,'cadeia de fontes',1000)){if(!personaById[source.recipientId]||source.from&&!personaById[source.from])fail('transmissão de conhecimento');}}
  const groupIds=new Set();for(const g of arr(input.groups,'grupos',80)){str(g.id,'id de grupo',120);if(groupIds.has(g.id))fail('grupo duplicado');groupIds.add(g.id);str(g.name,'nome do grupo',100);str(g.goal,'objetivo',500);ids(g.members,'membros');if(g.members.length>12||!roomById[g.roomId])fail('grupo inconsistente');arr(g.history,'história do grupo',60).forEach(h=>str(h.text,'história',1000));arr(g.evidence,'evidências do grupo',100);for(const invitation of arr(g.invitations||[],'convites',40)){if(!personaById[invitation.actorId]||!personaById[invitation.inviterId]||!['pending','accepted','declined'].includes(invitation.status))fail('convite');num(invitation.at,'data convite',0);}}
  const commitmentIds=new Set();for(const c of arr(input.commitments,'compromissos',300)){str(c.id,'id compromisso',120);if(commitmentIds.has(c.id))fail('compromisso duplicado');commitmentIds.add(c.id);str(c.text,'compromisso',400);if(!personaById[c.owner]||!(personaById[c.beneficiary]||c.beneficiary==='user')||c.owner===c.beneficiary||!['pending','fulfilled','breached'].includes(c.status))fail('compromisso inconsistente');num(c.dueAt,'prazo',0,1e12);num(c.createdAt,'início compromisso',0,1e12);num(c.workMinutes,'trabalho realizado',0,1e6);if(!roomById[c.roomId])fail('ambiente do compromisso');}
  obj(input.story,'história');str(input.story.premise,'premissa',3000);arr(input.story.backstory,'passado',80).forEach(e=>{str(e.text,'passado',2000);ids(e.participants,'participantes do passado');});
  arr(input.story.arcs,'arcos',40).forEach(arc=>{str(arc.id,'arco id',100);str(arc.title,'arco título',200);str(arc.question,'arco questão',500);});
  for(const archived of arr(input.story.archive||[],'arquivo histórico',300)){str(archived.id,'registro histórico id',120);str(archived.topic,'assunto histórico',200);str(archived.summary,'resumo histórico',2500);ids(archived.participants,'participantes históricos',true);}
  for(const development of arr(input.story.developments||[],'desdobramentos',80)){str(development.text,'desdobramento',1000);ids(development.participants,'participantes do desdobramento',true);}
 }
 const candidate=structuredClone(input),legacy=candidate.version===2;if(legacy)candidate.migratedFrom=2;
 initializeSocial(candidate);
 if(legacy){
  for(const event of candidate.events.slice(-230)){
   const knownBy=validIds(event.knownBy||event.actors).filter(id=>id!=='user');if(!knownBy.length)continue;
   const isReserved=['user','speech'].includes(event.type);
   const fact={id:`legacy-fact-${event.id}`,text:short(event.speaker?`${nameOfId(event.speaker)} disse: ${event.text}`:event.text,700),knownBy,source:{type:'legacy',label:`Memória preservada: ${event.at||'registro anterior'}`,eventId:event.id},sources:knownBy.map(id=>({recipientId:id,from:event.speaker&&personaById[event.speaker]?event.speaker:null,type:'witness',at:absoluteTime(candidate)})),ownerId:null,private:isReserved,rumor:false,createdAt:absoluteTime(candidate)};
   candidate.facts.push(fact);
   if(['speech','user','conversation'].includes(event.type))candidate.story.archive.push({id:`legacy-${event.id}`,topic:'Registro anterior à atualização',participants:knownBy,privacy:'private',roomId:candidate.actors[knownBy[0]].room,historicalRoomUnknown:true,summary:fact.text,at:absoluteTime(candidate),historicalAt:event.at,evidenceIds:[fact.id]});
  }
  candidate.story.archive=candidate.story.archive.slice(-200);
  for(const a of Object.values(candidate.actors)){a.knowledge=candidate.facts.filter(f=>f.knownBy.includes(a.id)).map(f=>f.id);a.memorySummary=`Preserva ${a.memories.length} memórias da história anterior; as informações continuam vinculadas a quem as presenciou.`;}
 }
 return candidate;
}
