import {personas,ROOMS} from './personas.js';
import * as engine from './engine.js';
import {avatarMarkup} from './appearance.js';
import {createSocialUI} from './social-ui.js';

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
function avatar(p,cls='avatar'){return avatarMarkup(p,cls,engine.world.actors[p.id]);}
function roomHTML(room){return `<div class="room ${esc(room.tone)}" style="left:${room.x}%;top:${room.y}%;width:${room.w}%;height:${room.h}%" data-room="${room.id}"><span class="room-name">${esc(room.name)} <span class="room-sub">${esc(room.subtitle)}</span></span>${room.furniture.map(f=>`<span class="furniture f-${esc(f)}"></span>`).join('')}</div>`;}
function initMap(){ $('#room-grid').innerHTML=ROOMS.map(roomHTML).join(''); $('#entity-layer').addEventListener('click',evt=>{const el=evt.target.closest('.character');if(el){selectedId=el.dataset.id;renderRoster();renderInspector();renderCharacters();}});}
function renderCharacters(){
 const layer=$('#entity-layer');
 for(const p of personas){
  const a=engine.world.actors[p.id],r=engine.roomById[a.room];if(!r)continue;
  const mapHeight=$('#house-map').clientHeight||490,inset=68/mapHeight*100;
  const x=r.x+r.w*a.x,y=r.y+inset+Math.max(1,r.h-inset-4)*a.y;
  let el=layer.querySelector(`[data-id="${p.id}"]`);
  if(!el){el=document.createElement('button');el.type='button';el.className='character';el.dataset.id=p.id;layer.append(el);}
  const c=engine.world.conversations?.find(c=>c.status==='active'&&c.privacy!=='direct'&&c.participants.includes(p.id));
  const last=c?.messages.at(-1),partner=c?.participants.find(id=>id!==p.id&&engine.world.actors[id]);
  const partnerActor=engine.world.actors[partner],partnerRoom=engine.roomById[partnerActor?.room];
  const facing=partnerActor&&partnerRoom&&(partnerRoom.x+partnerRoom.w*partnerActor.x)<x?'left':'right';
  const speaking=Date.now()-a.lastSpoken<4400,listening=Boolean(c&&last&&last.speaker!==p.id);
  const walking=Boolean(a.travel||a.destination||(a.task?.type==='meeting'&&a.room!==a.task.roomId)||a.meetingId||(/Indo|Caminhando|deslocamento/i.test(a.action)&&Date.now()-a.lastMoved<5000));
  const signature=[Math.round(a.mood/15),Math.round(a.stress/20),Math.round(a.energy/20),facing].join(':');
  if(el.dataset.signature!==signature){el.innerHTML=avatarMarkup(p,'sprite',{...a,facing});el.dataset.signature=signature;}
  el.style.left=`${x}%`;el.style.top=`${y}%`;el.style.zIndex=String(Math.floor(y)+5);
  el.classList.toggle('selected',p.id===selectedId);el.classList.toggle('is-speaking',speaking);el.classList.toggle('is-listening',listening);el.classList.toggle('is-walking',walking);
  el.setAttribute('aria-label',`${p.name}, ${r.name}. ${a.action}`);el.title=`${p.name} · ${a.action}`;
  el.dataset.mood=a.stress>65?'tense':a.mood>65?'happy':'neutral';
  const previous=el.querySelector('.speech-bubble');if(previous)previous.remove();
  if(speaking){const latest=[...engine.world.events].reverse().find(e=>e.speaker===p.id);if(latest){const bubble=document.createElement('span');bubble.className='speech-bubble';bubble.textContent=latest.text.slice(0,85);el.append(bubble);}}
 }
 layer.querySelectorAll('.custom-object').forEach(el=>el.remove());
 engine.world.objects.slice(-80).forEach(obj=>{const r=engine.roomById[obj.room];if(!r)return;const el=document.createElement('div');el.className='custom-object';el.style.left=`${r.x+r.w*obj.x}%`;el.style.top=`${r.y+r.h*obj.y}%`;el.textContent=`✦ ${obj.label}`;el.title=obj.label;layer.append(el);});
 $('#house-map').classList.toggle('night',engine.world.world.lighting==='Noite');$('#world-notice').textContent=engine.world.world.news;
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
 const previousScroll=$('#inspector-content').scrollTop;
 const openSections=[...$('#inspector-content').querySelectorAll('details[open]')].map(el=>el.dataset.section);
 $('#inspector-content').innerHTML=`<div class="profile-hero">${avatar(p,'portrait')}<h2>${esc(p.name)}</h2><p>${p.age} anos · ${esc(p.role)}</p><span class="profile-badge">${esc(p.archetype)}</span></div>
 <div class="stat-cards"><div class="stat-card"><strong>${Math.round(a.mood)}%</strong><span>Humor</span></div><div class="stat-card"><strong>${Math.round(a.energy)}%</strong><span>Energia</span></div><div class="stat-card"><strong>${Math.round(a.stress)}%</strong><span>Tensão</span></div></div>
 <div class="inspect-section"><h3>Agora</h3><p class="inspect-text"><strong>${esc(a.action)}</strong><br />${esc(engine.roomById[a.room]?.name||a.room)} · ${esc(p.occupation)}</p><p class="inspect-text">${esc(p.voice)}</p></div>
 <button id="open-direct-chat" class="open-direct-chat" data-direct="${p.id}"><span>Conversar com ${esc(p.name.split(' ')[0])}</span><span>↗</span></button>
 <div class="inspect-section person-circles"><h3>Círculos de convivência</h3>${(engine.world.groups||[]).filter(g=>g.members.includes(p.id)).map(g=>`<button class="circle-tag" data-show-groups>${esc(g.name)}</button>`).join('')||'<p class="inspect-text">Afinidades ainda estão se formando.</p>'}</div>
 <div class="selected-actions"><button data-action="meet">Provocar conversa</button><button data-action="happy">Elevar humor</button><button data-action="move">Mover ao jardim</button></div>
 <details class="inspect-section" data-section="traits"><summary>Características editáveis</summary>${Object.entries(a.traits).map(([k,v])=>traitHTML(k,v)).join('')}</details>
 <details class="inspect-section" data-section="biography"><summary>História e profundidade</summary><p class="inspect-text">${esc(p.biography)}</p><p class="inspect-text"><strong>Objetivo:</strong> ${esc(p.aspiration)}</p><p class="inspect-text"><strong>Medo:</strong> ${esc(p.fear)}</p><p class="inspect-text"><strong>Contradição:</strong> ${esc(p.contradiction)}</p><p class="inspect-text"><strong>Segredo (visível apenas a ti):</strong> ${esc(p.secret)}</p></details>
 <div class="inspect-section"><h3>Relações mais fortes</h3>${topRelations(selectedId).map(([id,v])=>`<div class="relation-row"><span class="tiny-dot ${v<0?'negative':''}"></span><span>${esc(nameOf(id))}</span><b>${v>0?'+':''}${Math.round(v)}</b></div>`).join('')}</div>
 <details class="inspect-section" data-section="knowledge"><summary>O que ${esc(p.name.split(' ')[0])} sabe</summary><p class="inspect-text">Você tem acesso de observador. Os outros habitantes não recebem estas informações automaticamente.</p>${(engine.world.facts||[]).filter(f=>f.knownBy.includes(p.id)).slice(-12).map(f=>{const transmission=f.sources?.find(v=>v.recipientId===p.id),source=transmission?.from&&transmission.from!==p.id?'Relato de '+nameOf(transmission.from):f.source?.label||'Experiência própria';return `<div class="memory-entry">${esc(f.text)}<small>${f.private?'Reservado · ':''}${f.rumor?'Rumor · ':''}${esc(source)}</small></div>`;}).join('')}</details>
 <div class="inspect-section"><h3>Memória de longo prazo</h3><p class="inspect-text">${esc(a.memorySummary||'Os encontros importantes deixarão suas marcas aqui.')}</p></div>
 <div class="inspect-section"><h3>Memórias recentes</h3>${memories.length?memories.map(m=>`<div class="memory-entry">${esc(m.text)}<small>${esc(m.at)}</small></div>`).join(''):'<p class="inspect-text">As primeiras experiências ainda estão sendo construídas.</p>'}${(a.longTermMemories||a.memorySummaries||[]).slice(-3).map(m=>`<div class="memory-entry">${esc(typeof m==='string'?m:m.text||m.summary)}</div>`).join('')}</div>`;
 for(const key of openSections){const el=$('#inspector-content').querySelector(`[data-section="${key}"]`);if(el)el.open=true;}
 $('#inspector-content').scrollTop=previousScroll;
}
function renderTimeline(){
 const items=[...engine.world.events].reverse().filter(e=>feed==='all'||(feed==='speech'&&e.type==='speech')||(feed==='god'&&e.type==='god')).slice(0,27);
 const list=$('#timeline');list.innerHTML=items.map(e=>{
 const kind={speech:'◉',god:'✦',system:'⌁',user:'↗',action:'◇'}[e.type]||'•';
 const title=e.speaker?`${e.speaker==='user'?'Você':nameOf(e.speaker)}${e.target?' → '+(e.target==='user'?'Você':nameOf(e.target)):e.recipients?.length?' → '+e.recipients.map(id=>id==='user'?'Você':nameOf(id)).join(', '):''}`:e.type==='god'?'Intervenção do administrador':e.type==='system'?'Sistema do mundo':e.type==='user'?'Tua mensagem':'Acontecimento';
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
function render(){renderNum++;renderHeader();renderRoster();renderCharacters();renderTimeline();renderInspector();socialUI.render();}
async function api(route,payload){
 if(!backend)throw Error('Nenhum servidor de IA configurado.');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
 try{const res=await fetch(`${backend}/api/${route}`,{method:'POST',headers:{'Content-Type':'application/json',...(accessToken?{'Authorization':`Bearer ${accessToken}`}:{})},body:JSON.stringify(payload),signal:controller.signal});
 if(!res.ok)throw Error('Servidor indisponível ('+res.status+')');
 return await res.json();}finally{clearTimeout(timer);}
}
async function automaticAiInteraction(){
 if(!backend||requestPending||engine.world.time.paused||Date.now()-autoAiAt<50000)return;
 const c=engine.world.conversations?.find(c=>c.status==='active'&&c.privacy!=='direct'&&c.messages.length);
 if(!c)return;
 const ticket=engine.createAiTicket(c.id);if(!ticket)return;const requestedWorld=engine.world;
 autoAiAt=Date.now();requestPending=true;
 try{const result=await api('dialogue',ticket.context||engine.getActorContext(ticket.speakerId,c.id));if(!engine.applyAiTurn(ticket,result)){engine.cancelAiTicket(ticket);if(engine.world===requestedWorld&&!engine.world.time.paused&&c.revision===ticket.revision)engine.advanceConversation(c.id);}}
 catch(err){engine.cancelAiTicket(ticket);if(engine.world===requestedWorld&&!engine.world.time.paused&&c.revision===ticket.revision)engine.advanceConversation(c.id);console.warn('IA indisponível; turno local utilizado.');}
 finally{requestPending=false;render();}
}
let modalFocus=null;
function openModal(title,html){modalFocus=document.activeElement;$('#modal-title').textContent=title;$('#modal-content').innerHTML=html;$('#modal').classList.remove('hidden');$('#modal').setAttribute('aria-label',title);$('#close-modal').focus();}
function closeModal(){$('#modal').classList.add('hidden');if(modalFocus?.isConnected)modalFocus.focus();}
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
 $('#pause-btn').addEventListener('click',()=>{engine.world.time.paused=!engine.world.time.paused;if(engine.world.time.paused)engine.invalidatePendingTurns();engine.save();renderHeader();socialUI.render();toast(engine.world.time.paused?'Universo pausado.':'Universo retomado.');});
 $('#speed-btn').addEventListener('click',()=>{engine.world.time.speed=({1:2,2:4,4:8,8:16,16:1})[engine.world.time.speed]||1;engine.save();renderHeader();});
 $('#export-btn').addEventListener('click',()=>{download(engine.exportWorld(),`civita-universo-dia-${engine.world.time.day}.json`,'application/json');toast('Universo exportado com histórico e memórias.');});
 $('#import-btn').addEventListener('click',()=>$('#import-file').click());
 $('#import-file').addEventListener('change',async evt=>{const file=evt.target.files?.[0];if(!file)return;try{engine.importWorld(await file.text());render();toast('Universo importado e restaurado.');}catch(err){toast('Falha: '+err.message);}evt.target.value='';});
 $('#settings-btn').addEventListener('click',openSettings);
 $('#company-btn').addEventListener('click',openCompany);
 $('#close-modal').addEventListener('click',closeModal);
 $('#modal').addEventListener('click',evt=>{if(evt.target.id==='modal')closeModal();});
 document.addEventListener('keydown',evt=>{if($('#modal').classList.contains('hidden'))return;if(evt.key==='Escape')closeModal();if(evt.key==='Tab'){const list=[...$('#modal').querySelectorAll('button,input,select,textarea,[tabindex="0"]')].filter(el=>!el.disabled),first=list[0],last=list.at(-1);if(evt.shiftKey&&document.activeElement===first){evt.preventDefault();last?.focus();}else if(!evt.shiftKey&&document.activeElement===last){evt.preventDefault();first?.focus();}}});

 $('#inspector-content').addEventListener('input',evt=>{const trait=evt.target.dataset.trait;if(trait){engine.alterActor(selectedId,{[trait]:Number(evt.target.value)},false);const e=$('#val-'+trait);if(e)e.textContent=evt.target.value;}});
 $('#inspector-content').addEventListener('click',evt=>{const direct=evt.target.closest('[data-direct]');if(direct){socialUI.openDirect(direct.dataset.direct);$('#chat-input').scrollIntoView({behavior:'smooth',block:'center'});return;}if(evt.target.closest('[data-show-groups]')){socialUI.showView('groups');document.querySelector('.social-world').scrollIntoView({behavior:'smooth',block:'start'});return;}const kind=evt.target.closest('[data-action]')?.dataset.action;if(!kind)return;
 if(kind==='happy'){engine.alterActor(selectedId,{mood:95,stress:7});}
 if(kind==='move'){engine.setRoom(selectedId,'garden');}
 if(kind==='meet'){const others=personas.filter(p=>p.id!==selectedId),b=others[Math.floor(Math.random()*others.length)];engine.converse(selectedId,b.id);}
 render();});
}
const socialUI=createSocialUI({onSelectPerson(id){selectedId=id;renderInspector();renderRoster();renderCharacters();},onChange:render,openModal,closeModal,toast,requestDialogue:context=>api('dialogue',context),isAiEnabled:()=>Boolean(backend)});
const startup=engine.startWorld();
if(!startup.restored){const opening=engine.createConversation(['helena','dante'],{topic:'Como testar o piloto sem comprometer o caixa?',roomId:'office',reason:'Depois da reunião de orçamento, Helena e Dante retomam a decisão que ficou em aberto.'});if(opening)engine.advanceConversation(opening.id);}
initMap();initEvents();render();
setInterval(()=>{const events=engine.tick();render();if(events.length)automaticAiInteraction(events);},4800);
// Save when tab is about to leave. Browsers may not run an unload handler on mobile.
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')engine.save();});
