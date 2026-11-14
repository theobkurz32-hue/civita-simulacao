import {personas,ROOMS} from './personas.js';
import * as engine from './engine.js';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(n);
const configKey='civita-backend-endpoint';
let backend=(localStorage.getItem(configKey)||'').replace(/\/$/,'');
let accessToken=sessionStorage.getItem('civita-access-token')||'';
let filter='all',feed='all',query='',selectedId='helena',toastTimeout,renderNum=0,autoAiAt=0,requestPending=false;
const labelTrait={reasoning:'Raciocínio',stability:'Estabilidade emocional',sociability:'Sociabilidade',empathy:'Empatia',assertiveness:'Assertividade',curiosity:'Curiosidade'};
const labelState={mood:'Humor',energy:'Energia',stress:'Tensão'};
const moodClass=a=>a.stress>65||a.mood<32?'mood-tense':a.mood>65?'mood-good':'mood-neutral';
const nameOf=id=>engine.personaById[id]?.name||id;
function toast(message){const e=$('#toast');e.textContent=message;e.classList.add('show');clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>e.classList.remove('show'),3000);}
function avatar(p,cls='avatar'){
 return `<div class="${cls}" style="--skin:${p.look.skin};--hair:${p.look.hair};--shirt:${p.look.shirt}">${cls==='portrait'?'<span class="portrait-head"></span><span class="portrait-body"></span>':'<span class="face"></span><span class="torso"></span>'}</div>`;
}
function roomHTML(room){return `<div class="room ${esc(room.tone)}" style="left:${room.x}%;top:${room.y}%;width:${room.w}%;height:${room.h}%" data-room="${room.id}"><span class="room-name">${esc(room.name)} <span class="room-sub">${esc(room.subtitle)}</span></span>${room.furniture.map(f=>`<span class="furniture f-${esc(f)}"></span>`).join('')}</div>`;}
function initMap(){ $('#room-grid').innerHTML=ROOMS.map(roomHTML).join(''); $('#entity-layer').addEventListener('click',evt=>{const el=evt.target.closest('.character');if(el){selectedId=el.dataset.id;renderRoster();renderInspector();renderCharacters();}});}
function renderCharacters(){
 const layer=$('#entity-layer');
 for(const p of personas){const a=engine.world.actors[p.id],r=engine.roomById[a.room];if(!r)continue;
  const x=r.x+r.w*a.x,y=r.y+r.h*a.y;
  let el=layer.querySelector(`[data-id="${p.id}"]`);
  if(!el){el=document.createElement('button');el.type='button';el.className='character';el.dataset.id=p.id;el.title=`${p.name} — ${p.archetype}`;
   el.style.setProperty('--skin',p.look.skin);el.style.setProperty('--hair',p.look.hair);el.style.setProperty('--shirt',p.look.shirt);
   el.innerHTML=`<span class="sprite-head"></span><span class="sprite-body"></span><span class="sprite-name">${esc(p.name.split(' ')[0])}</span>`;layer.append(el);}
  el.style.left=`${x}%`;el.style.top=`${y}%`;el.classList.toggle('selected',p.id===selectedId);
  const bubble=el.querySelector('.speech-bubble');if(bubble)bubble.remove();
  if(a.lastSpoken&&Date.now()-a.lastSpoken<4400){const latest=[...engine.world.events].reverse().find(e=>e.speaker===p.id);if(latest){const bubbleEl=document.createElement('span');bubbleEl.className='speech-bubble';bubbleEl.textContent=latest.text.slice(0,85);el.append(bubbleEl);}}
 }
 // Render world-created objects. Text is escaped because it can originate in commands.
 layer.querySelectorAll('.custom-object').forEach(el=>el.remove());
 engine.world.objects.slice(-80).forEach(obj=>{const r=engine.roomById[obj.room];if(!r)return;const el=document.createElement('div');el.className='custom-object';el.style.left=`${r.x+r.w*obj.x}%`;el.style.top=`${r.y+r.h*obj.y}%`;el.textContent=`✦ ${obj.label}`;el.title=obj.label;layer.append(el);});
 $('#house-map').classList.toggle('night',engine.world.world.lighting==='Noite');
 $('#world-notice').textContent=engine.world.world.news;
}
function renderRoster(){
 const roster=$('#roster'),priorScroll=roster.scrollTop;
 roster.innerHTML=personas.filter(p=>(filter==='all'||p.gender===filter)&&(!query||`${p.name} ${p.archetype} ${p.role}`.toLowerCase().includes(query))).map(p=>{
  const a=engine.world.actors[p.id];return `<button class="person-row ${selectedId===p.id?'selected':''}" data-id="${p.id}">${avatar(p)}<span class="person-info"><span class="person-name">${esc(p.name)} <span class="mood-dot ${moodClass(a)}"></span></span><span class="person-subtitle">${esc(p.archetype)} · ${esc(p.role)}</span></span><span class="side-arrow">›</span></button>`;
 }).join('')||'<p class="no-results">Nenhum personagem encontrado.</p>';
 roster.scrollTop=priorScroll;
}
function topRelations(id){const a=engine.world.actors[id];return Object.entries(a.relations||{}).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])).slice(0,4);}
function traitHTML(key,value){return `<div class="trait-row"><span>${labelTrait[key]}</span><b id="val-${key}">${Math.round(value)}</b></div><div class="trait-edit"><input aria-label="${labelTrait[key]}" data-trait="${key}" type="range" min="0" max="100" value="${Math.round(value)}" /></div>`;}
function renderInspector(){
 if($('#inspector-content').contains(document.activeElement)&&['TEXTAREA','INPUT'].includes(document.activeElement.tagName))return;
 const p=engine.personaById[selectedId],a=engine.world.actors[selectedId];if(!p||!a)return;
 const memories=[...a.memories].reverse().slice(0,5);
 $('#inspector-content').innerHTML=`<div class="profile-hero">${avatar(p,'portrait')}<h2>${esc(p.name)}</h2><p>${p.age} anos · ${esc(p.role)}</p><span class="profile-badge">${esc(p.archetype)}</span></div>
 <div class="stat-cards"><div class="stat-card"><strong>${Math.round(a.mood)}%</strong><span>Humor</span></div><div class="stat-card"><strong>${Math.round(a.energy)}%</strong><span>Energia</span></div><div class="stat-card"><strong>${Math.round(a.stress)}%</strong><span>Tensão</span></div></div>
 <div class="inspect-section"><h3>Agora</h3><p class="inspect-text"><strong>${esc(a.action)}</strong><br />${esc(engine.roomById[a.room]?.name||a.room)} · ${esc(p.occupation)}</p><p class="inspect-text">${esc(p.voice)}</p></div>
 <form id="chat-form" class="chat-panel"><label for="chat-input">Conversar diretamente com ${esc(p.name.split(' ')[0])}</label><textarea id="chat-input" placeholder="O que queres dizer a ${esc(p.name.split(' ')[0])}?" maxlength="500" required></textarea><button type="submit" id="chat-submit">ENVIAR MENSAGEM ↗</button></form>
 <div class="selected-actions"><button data-action="meet">Provocar conversa</button><button data-action="happy">Elevar humor</button><button data-action="move">Mover ao jardim</button></div>
 <div class="inspect-section"><h3>Características editáveis</h3>${Object.entries(a.traits).map(([k,v])=>traitHTML(k,v)).join('')}</div>
 <div class="inspect-section"><h3>História e profundidade</h3><p class="inspect-text">${esc(p.biography)}</p><p class="inspect-text"><strong>Objetivo:</strong> ${esc(p.aspiration)}</p><p class="inspect-text"><strong>Medo:</strong> ${esc(p.fear)}</p><p class="inspect-text"><strong>Contradição:</strong> ${esc(p.contradiction)}</p><p class="inspect-text"><strong>Segredo (visível apenas a ti):</strong> ${esc(p.secret)}</p></div>
 <div class="inspect-section"><h3>Relações mais fortes</h3>${topRelations(selectedId).map(([id,v])=>`<div class="relation-row"><span class="tiny-dot ${v<0?'negative':''}"></span><span>${esc(nameOf(id))}</span><b>${v>0?'+':''}${Math.round(v)}</b></div>`).join('')}</div>
 <div class="inspect-section"><h3>Memórias recentes</h3>${memories.length?memories.map(m=>`<div class="memory-entry">${esc(m.text)}<small>${esc(m.at)}</small></div>`).join(''):'<p class="inspect-text">As primeiras experiências ainda estão sendo construídas.</p>'}</div>`;
}
function renderTimeline(){
 const items=[...engine.world.events].reverse().filter(e=>feed==='all'||(feed==='speech'&&e.type==='speech')||(feed==='god'&&e.type==='god')).slice(0,27);
 const list=$('#timeline');list.innerHTML=items.map(e=>{
 const kind={speech:'◉',god:'✦',system:'⌁',user:'↗',action:'◇'}[e.type]||'•';
 const title=e.speaker?nameOf(e.speaker):e.type==='god'?'Intervenção do administrador':e.type==='system'?'Sistema do mundo':e.type==='user'?'Tua mensagem':'Acontecimento';
 return `<div class="event"><div class="event-icon ${esc(e.type)}">${kind}</div><div class="event-text"><div class="event-head">${esc(title)}</div><div class="event-message">${esc(e.text)}</div></div><div class="event-time">${esc(e.at).split('·').pop()?.trim()||''}</div></div>`;
 }).join('')||'<p class="no-results">Nenhum evento nesta categoria.</p>';
}
function renderHeader(){
 $('#datetime').textContent=engine.hhmm();
 $('#speed-btn').textContent=engine.world.time.speed+'×';
 $('#pause-btn').textContent=engine.world.time.paused?'▶':'Ⅱ';
 $('#pause-btn').title=engine.world.time.paused?'Retomar mundo':'Pausar mundo';
 $('#runtime-label').textContent=backend?'IA CONFIGURADA + MODO LOCAL':'MOTOR LOCAL ATIVO';
 $('#weather').textContent=({'Chuva':'☂','Nublado':'☁','Neblina':'◌','Ensolarado':'☀'})[engine.world.world.weather]+' '+engine.world.world.weather;
 $('#cash').textContent=money(engine.world.company.cash);
 $('#productivity').textContent=Math.round(engine.world.company.productivity)+'%';
 $('#productivity-meter').style.width=engine.world.company.productivity+'%';
 $('#command-counter').textContent=engine.world.stats.commands+' INTERVENÇÕES';
}
function render(){renderNum++;renderHeader();renderRoster();renderCharacters();renderTimeline();renderInspector();}
async function api(route,payload){
 if(!backend)throw Error('Nenhum servidor de IA configurado.');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
 try{const res=await fetch(`${backend}/api/${route}`,{method:'POST',headers:{'Content-Type':'application/json',...(accessToken?{'Authorization':`Bearer ${accessToken}`}:{})},body:JSON.stringify(payload),signal:controller.signal});
 if(!res.ok)throw Error('Servidor indisponível ('+res.status+')');
 return await res.json();}finally{clearTimeout(timer);}
}
function aiContext(actorId,targetId=null,userMessage=null){
 const a=engine.world.actors[actorId],p=engine.personaById[actorId];
 return {persona:{...p,traits:a.traits},state:{room:engine.roomById[a.room]?.name,mood:Math.round(a.mood),stress:Math.round(a.stress),energy:Math.round(a.energy),action:a.action},
   relationships:topRelations(actorId).map(([id,val])=>({name:nameOf(id),value:Math.round(val)})),
   memories:a.memories.slice(-15),world:{time:engine.hhmm(),weather:engine.world.world.weather,news:engine.world.world.news,rules:engine.world.world.rules.slice(-10)},
   target:targetId?nameOf(targetId):null,userMessage};
}
async function personalChat(id,message){
 if(requestPending)return;
 requestPending=true;
 const btn=$('#chat-submit');if(btn){btn.disabled=true;btn.textContent='PENSANDO...';}
 try{
  let aiText=null;
  if(backend){const result=await api('dialogue',aiContext(id,null,message));if(!result.speech)throw Error('Resposta sem fala');aiText=result.speech;}
  engine.userChat(id,message,aiText);
  render();toast(backend?'Mensagem recebida pela IA.':'Interação registrada no motor local.');
 }catch(err){engine.userChat(id,message);render();toast('IA indisponível; resposta local utilizada. '+err.message);}finally{requestPending=false;}
}
async function automaticAiInteraction(events){
 if(!backend||requestPending||Date.now()-autoAiAt<50000||!events.some(e=>e.type==='speech'&&e.target))return;
 autoAiAt=Date.now();
 const event=[...events].reverse().find(e=>e.type==='speech'&&e.target);if(!event)return;
 try{
   const result=await api('dialogue',aiContext(event.target,event.speaker,'Responde naturalmente à última conversa no ambiente.'));
   if(result.speech){engine.speak(event.target,result.speech,{target:event.speaker,origin:'ai',moodDelta:0});engine.save();render();}
 }catch(err){console.warn('Conversa IA temporariamente indisponível',err);}
}
function openModal(title,html){$('#modal-title').textContent=title;$('#modal-content').innerHTML=html;$('#modal').classList.remove('hidden');}
function closeModal(){$('#modal').classList.add('hidden');}
function openSettings(){
 openModal('Configurações do universo',`<h3>Servidor de inteligência artificial</h3><p>O protótipo funciona sem servidor, usando regras e falas locais. Para gerar diálogos abertos com um modelo de IA, executa o backend incluído no projeto e informa o endereço HTTPS aqui.</p><label for="backend-url">URL do backend (não inclui /api)</label><input id="backend-url" type="url" placeholder="https://meu-servidor.onrender.com" value="${esc(backend)}"/><label for="backend-token">Token de acesso privado (obrigatório no servidor)</label><input id="backend-token" type="password" placeholder="Token configurado no servidor" value="${esc(accessToken)}" autocomplete="off"/><button id="save-backend">Salvar conexão</button><hr/><h3>Persistência do universo</h3><p>Este modo salva automaticamente personagens, relações, objetos, projetos e histórico neste navegador. Ao recarregar, o universo é restaurado. Sem backend persistente e agendador, o tempo não avança enquanto o site fica fechado.</p><h3>Segurança</h3><p>Não insiras chaves de API na página pública. A chave deve existir somente no servidor, como variável de ambiente. A modalidade de IA é opcional e pode gerar custos.</p><h3>Identidade do mundo</h3><p>Os personagens atuam dentro da ficção como habitantes de sua própria realidade. Isso é uma interpretação narrativa, não consciência artificial demonstrada.</p>`);
 $('#save-backend').addEventListener('click',()=>{
  const value=$('#backend-url').value.trim().replace(/\/$/,'');
  if(value&&!/^https:\/\//.test(value)&&!/^http:\/\/localhost(:\d+)?$/.test(value)){toast('Usa uma URL HTTPS ou localhost.');return;}
  backend=value;accessToken=$('#backend-token').value.trim();sessionStorage.setItem('civita-access-token',accessToken);localStorage.setItem(configKey,backend);closeModal();renderHeader();toast(backend?'Servidor configurado.':'Modo local ativado.');
 });
}
function openCompany(){
 openModal('A empresa CÍVITA',`<p>Além da convivência, cada habitante ocupa uma função dentro da organização. Projetos podem ser criados pela barra de comandos e persistem no universo.</p><h3>Indicadores</h3><p>Caixa: <strong>${money(engine.world.company.cash)}</strong> · Produtividade: <strong>${Math.round(engine.world.company.productivity)}%</strong> · Coesão: <strong>${Math.round(engine.world.company.cohesion)}%</strong></p><h3>Projetos em andamento</h3>${engine.world.projects.map(project=>`<div class="project-row"><h4>${esc(project.name)}</h4><p>Responsável: ${esc(nameOf(project.lead))} · Verba: ${money(project.budget)} · Avanço: ${Math.round(project.progress)}%</p><div class="project-progress"><div style="width:${Math.min(project.progress,100)}%"></div></div></div>`).join('')}<h3>Estrutura de trabalho</h3><p>${personas.map(p=>`${esc(p.name)} — ${esc(p.role)}`).join('<br/>')}</p><p>Usa, por exemplo, <code>Crie projeto expansão internacional</code>.</p>`);
}
function download(text,name,type){const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function initEvents(){
 $('#roster').addEventListener('click',evt=>{const e=evt.target.closest('.person-row');if(!e)return;selectedId=e.dataset.id;renderRoster();renderInspector();renderCharacters();if(innerWidth<680)$('#inspector-content').scrollIntoView({behavior:'smooth',block:'start'});});
 $('#search-people').addEventListener('input',evt=>{query=evt.target.value.toLowerCase();renderRoster();});
 $$('.filter').forEach(e=>e.addEventListener('click',()=>{$$('.filter').forEach(x=>x.classList.remove('active'));e.classList.add('active');filter=e.dataset.filter;renderRoster();}));
 $$('.feed-filter').forEach(e=>e.addEventListener('click',()=>{$$('.feed-filter').forEach(x=>x.classList.remove('active'));e.classList.add('active');feed=e.dataset.feed;renderTimeline();}));
 $('#command-form').addEventListener('submit',async evt=>{
  evt.preventDefault();const input=$('#command-input'),raw=input.value.trim();if(!raw)return;
  input.value='';const send=$('#send-command');send.disabled=true;
  try{
    let result;
    if(backend){
      const interpreted=await api('interpret',{text:raw,characters:personas.map(p=>({id:p.id,name:p.name})),rooms:ROOMS.map(r=>({id:r.id,name:r.name}))});
      result=engine.applyIntent(interpreted,raw,selectedId);
    }else result=engine.command(raw,selectedId);
    render();toast(result.message);
  }catch(err){const fallback=engine.command(raw,selectedId);render();toast('Interpretação local: '+fallback.message);}
  finally{send.disabled=false;}
 });
 $('#suggestions').addEventListener('click',evt=>{const b=evt.target.closest('[data-command]');if(!b)return;const input=$('#command-input');input.value=b.dataset.command;input.focus();});
 $('#pause-btn').addEventListener('click',()=>{engine.world.time.paused=!engine.world.time.paused;engine.save();renderHeader();toast(engine.world.time.paused?'Universo pausado.':'Universo retomado.');});
 $('#speed-btn').addEventListener('click',()=>{engine.world.time.speed=({1:2,2:4,4:8,8:16,16:1})[engine.world.time.speed]||1;engine.save();renderHeader();});
 $('#export-btn').addEventListener('click',()=>{download(engine.exportWorld(),`civita-universo-dia-${engine.world.time.day}.json`,'application/json');toast('Universo exportado com histórico e memórias.');});
 $('#import-btn').addEventListener('click',()=>$('#import-file').click());
 $('#import-file').addEventListener('change',async evt=>{const file=evt.target.files?.[0];if(!file)return;try{engine.importWorld(await file.text());render();toast('Universo importado e restaurado.');}catch(err){toast('Falha: '+err.message);}evt.target.value='';});
 $('#settings-btn').addEventListener('click',openSettings);
 $('#company-btn').addEventListener('click',openCompany);
 $('#close-modal').addEventListener('click',closeModal);
 $('#modal').addEventListener('click',evt=>{if(evt.target.id==='modal')closeModal();});
 document.addEventListener('keydown',evt=>{if(evt.key==='Escape')closeModal();});
 $('#inspector-content').addEventListener('submit',evt=>{if(evt.target.id!=='chat-form')return;evt.preventDefault();const msg=$('#chat-input')?.value.trim();if(msg)personalChat(selectedId,msg);});
 $('#inspector-content').addEventListener('input',evt=>{const trait=evt.target.dataset.trait;if(trait){engine.alterActor(selectedId,{[trait]:Number(evt.target.value)},false);const e=$('#val-'+trait);if(e)e.textContent=evt.target.value;}});
 $('#inspector-content').addEventListener('click',evt=>{const kind=evt.target.dataset.action;if(!kind)return;
 if(kind==='happy'){engine.alterActor(selectedId,{mood:95,stress:7});}
 if(kind==='move'){engine.setRoom(selectedId,'garden');}
 if(kind==='meet'){const others=personas.filter(p=>p.id!==selectedId),b=others[Math.floor(Math.random()*others.length)];engine.converse(selectedId,b.id);}
 render();});
}
engine.startWorld();initMap();initEvents();render();
setInterval(()=>{const events=engine.tick();render();if(events.length)automaticAiInteraction(events);},4800);
// Save when tab is about to leave. Browsers may not run an unload handler on mobile.
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')engine.save();});
