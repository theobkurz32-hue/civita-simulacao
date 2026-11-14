import {personas, ROOMS, INITIAL_PROJECTS} from './personas.js';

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
 return {version:2,createdAt:new Date().toISOString(),savedAt:null,sequence:0,time,actors,events:[],objects:[],projects:structuredClone(INITIAL_PROJECTS),company:{cash:200000,reputation:66,productivity:57,cohesion:72},world:{weather:'Ensolarado',lighting:'Dia',temperature:23,news:'Uma nova comunidade começa a conviver.',rules:['A vida continua após cada intervenção.','Nenhum personagem morre ou é apagado automaticamente.']},stats:{commands:0,interactions:0,days:1}};
}

export function startWorld(){
 try{
   const raw=localStorage.getItem(KEY);
   if(raw){
     const saved=JSON.parse(raw);
     if(saved.version===2&&saved.actors&&saved.events&&saved.time){
       world=saved;
       for(const p of personas){
         if(!world.actors[p.id])world.actors[p.id]=newWorld().actors[p.id];
         world.actors[p.id].traits={...p.traits,...world.actors[p.id].traits};
       }
       return {restored:true};
     }
   }
 }catch(err){console.warn('Não foi possível restaurar o mundo',err);}
 world=newWorld();
 narrate('system','A casa CÍVITA abre suas portas. Vinte pessoas começam um experimento de convivência e trabalho.');
 save();return {restored:false};
}
export function save(){
 world.savedAt=new Date().toISOString();
 try{localStorage.setItem(KEY,JSON.stringify(world));return true;}catch(err){console.warn('Limite de armazenamento local',err);return false;}
}
export function hhmm(){const t=world.time;return `Dia ${t.day} · ${String(t.hour).padStart(2,'0')}:${String(t.minute).padStart(2,'0')}`;}
export function narrate(type,text,ids=[],more={}){
 const event={id:++world.sequence,type,text,at:hhmm(),timestamp:Date.now(),actors:ids,...more};
 world.events.push(event);if(world.events.length>500)world.events.splice(0,world.events.length-500);
 ids.forEach(id=>{
   const a=world.actors[id];if(!a)return;
   a.memories.push({text,at:event.at,event:event.id,importance:more.importance??1});
   if(a.memories.length>90){
     a.memories.sort((x,y)=>y.importance-x.importance||y.event-x.event);
     a.memories=a.memories.slice(0,70).sort((x,y)=>x.event-y.event);
   }
 });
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
export function speak(id,text,{target=null,origin='local',moodDelta=0}={}){
 const a=world.actors[id],p=personaById[id];if(!a||!text)return;
 a.mood=clamp(a.mood+moodDelta,0,100);
 a.lastSpoken=Date.now();a.action=target?'Conversando':'Expressando uma opinião';
 return narrate('speech',text,[id,...(target?[target]:[])],{speaker:id,target,origin,importance:target?2:1});
}
export function converse(aId,bId,topic){
 if(!world.actors[aId]||!world.actors[bId]||aId===bId)return;
 const a=world.actors[aId],b=world.actors[bId];
 if(a.room!==b.room)setRoom(bId,a.room,false);
 const relation=a.relations[bId]??0;
 const mode=relation<-15?'negative':relation>28?'positive':'neutral';
 const before=world.events.length;
 const opener=topic?`Sobre ${topic}: ${pick(personaById[aId].speech[mode])}`:pick(personaById[aId].speech[mode]);
 speak(aId,opener,{target:bId});
 speak(bId,pick(personaById[bId].speech[mode]),{target:aId});
 changeRelation(aId,bId,mode==='negative'?-3:mode==='positive'?2:Math.random()>.5?1:-1);
 world.stats.interactions++;
 save();return world.events.slice(before);
}
function withinRoom(aId){return personas.filter(p=>p.id!==aId&&world.actors[p.id].room===world.actors[aId].room).map(p=>p.id);}
export function advanceTime(minutes){
 const t=world.time,total=(t.hour*60+t.minute+minutes),days=Math.floor(total/1440),min=((total%1440)+1440)%1440;
 t.day+=days;t.hour=Math.floor(min/60);t.minute=Math.floor(min%60);world.stats.days=Math.max(world.stats.days,t.day);
 world.world.lighting=(t.hour>=6&&t.hour<19)?'Dia':'Noite';
}
let tCount=0;
export function tick(){
 if(!world||world.time.paused)return [];
 tCount++;
 const eventCount=world.events.length;
 advanceTime(4*world.time.speed);
 // Needs are bounded and only affect behavior, never life or death.
 for(const id of Object.keys(world.actors)){
   const a=world.actors[id],p=personaById[id];
   const drift=rand(-1.2,1.2)*(1+(100-a.traits.stability)/115);
   a.mood=clamp(a.mood+drift+(a.stress>75?-.5:.2),4,96);
   a.energy=clamp(a.energy-0.14*world.time.speed,12,100);
   a.stress=clamp(a.stress+rand(-.5,.5),0,92);
   if(a.energy<25){a.action='Descansando';a.energy=clamp(a.energy+rand(.2,1.3),12,100);}
   if(Math.random()<.045){
     const next=pick(ROOMS).id;
     setRoom(id,next,false);
     a.action=pick(['Explorando a casa','Refletindo sozinho','Procurando companhia','Trabalhando em uma ideia','Fazendo uma pausa']);
   }else if(Math.random()<.15){a.x=clamp(a.x+rand(-.09,.09),.17,.82);a.y=clamp(a.y+rand(-.10,.10),.22,.77);}
 }
 if(tCount%2===0&&Math.random()<.77){
   const candidates=personas.filter(p=>withinRoom(p.id).length);
   if(candidates.length){const a=pick(candidates).id,b=pick(withinRoom(a));converse(a,b);}
 }
 if(tCount%7===0){
   const p=pick(personas),a=world.actors[p.id];
   if(Math.random()<.45){speak(p.id,pick(p.speech[a.stress>65?'negative':a.mood>75?'positive':'neutral']));}
 }
 if(tCount%16===0){
   const p=pick(world.projects);p.progress=clamp(p.progress+rand(-.1,.9),0,100);
   world.company.productivity=clamp(world.company.productivity+rand(-1,2),0,100);
 }
 save();return world.events.slice(eventCount);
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
   world.time.paused=true;action='Tempo pausado';announce('O tempo da casa foi pausado.');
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
 const actor=world.actors[id],p=personaById[id];if(!actor)return;
 narrate('user',`Tu, para ${p.name}: “${message.slice(0,500)}”`,[id],{importance:4});
 const emotional=actor.mood<36?'negative':actor.mood>74?'positive':'neutral';
 const answer=aiText||pick(p.speech[emotional]);
 speak(id,answer,{origin:aiText?'ai':'local'});actor.mood=clamp(actor.mood+1,0,100);
 save();return answer;
}
export function exportWorld(){save();return JSON.stringify(world,null,2);}
export function importWorld(json){
 const parsed=JSON.parse(json);
 if(parsed.version!==2||!parsed.time||!parsed.actors||!parsed.events||!parsed.world)throw Error('Arquivo não é um universo CÍVITA compatível.');
 for(const p of personas){if(!parsed.actors[p.id])throw Error('Arquivo incompleto: falta '+p.name);}
 world=parsed;save();return world;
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
  case 'pause':world.time.paused=true;record('O tempo do universo foi pausado.');break;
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
