import {personas, ROOMS} from './personas.js';
import * as engine from './engine.js';
import {avatarMarkup} from './appearance.js';

const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const name=id=>id==='user'?'Você':engine.personaById[id]?.name||id;
const place=id=>engine.roomById[id]?.name||'Canal direto';
const privacyLabel=p=>({public:'Presencial',private:'Reservada',direct:'Com você'})[p]||'Presencial';
const title=c=>c.privacy==='direct'?`Conversa com ${name(c.participants.find(id=>id!=='user')).split(' ')[0]}`:c.topic;
const statusLabel=s=>({waiting:'Encontro planejado',active:'Em conversa',closed:'Encerrada'})[s]||s;
const messageAvatar=id=>engine.personaById[id]?avatarMarkup(engine.personaById[id],'avatar',engine.world.actors[id]):'<span class="user-avatar" aria-hidden="true">V</span>';
const empty=(title,detail)=>`<div class="social-empty"><span aria-hidden="true">◌</span><h3>${esc(title)}</h3><p>${esc(detail)}</p></div>`;

export function createSocialUI({onSelectPerson,onChange,openModal,closeModal,toast,requestDialogue,isAiEnabled}){
 let selected=null, view='conversations',limit=60,signature='',listSignature='',unread=0,chatPending=false,lastWorld=null;
 let lastMessageIds=[],atBottom=true,forceBottom=false;
 const thread=$('#thread-messages');
 const selectedConversation=()=>engine.world.conversations?.find(c=>c.id===selected);
 const changed=()=>{engine.save();onChange();};
 const showView=key=>{
   view=key;
   for(const el of document.querySelectorAll('[data-view]')){el.classList.toggle('active',el.dataset.view===key);el.setAttribute('aria-pressed',String(el.dataset.view===key));}
   for(const key of ['conversations','story','groups'])$(`#${key}-view`).hidden=key!==view;
   render();
 };
 function selectConversation(id){
   selected=id;limit=60;signature='';forceBottom=true;unread=0;lastMessageIds=[];atBottom=true;
   showView('conversations');render();
 }
 function fillSelect(selector,values){
   const el=$(selector),previous=el.value,markup=values.map(([id,label])=>`<option value="${esc(id)}">${esc(label)}</option>`).join('');
   if(el.innerHTML!==markup){el.innerHTML=markup;if([...el.options].some(o=>o.value===previous))el.value=previous;}
 }
 function renderFilters(){
   fillSelect('#conversation-person',[['','Todos os habitantes'],['user','Você'],...personas.map(p=>[p.id,p.name])]);
   fillSelect('#conversation-room',[['','Todos os ambientes'],...ROOMS.map(r=>[r.id,r.name])]);
   fillSelect('#conversation-group',[['','Todos os círculos'],...(engine.world.groups||[]).map(g=>[g.id,g.name])]);
 }
 function matches(c){
   const person=$('#conversation-person').value,group=$('#conversation-group').value,room=$('#conversation-room').value,search=$('#conversation-search').value.toLocaleLowerCase('pt-BR').trim();
   return (!person||c.participants.includes(person))&&(!group||c.groupId===group)&&(!room||c.roomId===room)&&(!search||`${c.topic} ${c.reason||''} ${c.messages.map(m=>m.text).join(' ')}`.toLocaleLowerCase('pt-BR').includes(search));
 }
 function renderList(){
   const all=engine.world.conversations||[],filtered=[...all].reverse().filter(matches);
   if((!selected||!all.some(c=>c.id===selected))&&filtered.length){selected=filtered[0].id;forceBottom=true;}
   const html=filtered.length?filtered.map(c=>{
     const last=c.messages.at(-1),p=c.participants.find(id=>id!=='user');
     return `<button class="conversation-card ${selected===c.id?'selected':''}" data-conversation="${esc(c.id)}" aria-pressed="${selected===c.id}"><span class="conversation-card-top">${engine.personaById[p]?avatarMarkup(engine.personaById[p],'avatar'):'◌'}<span><b>${esc(title(c))}</b><small>${esc(privacyLabel(c.privacy))} · ${c.messages.length} falas</small></span>${c.status==='active'?'<i class="conversation-live" title="Conversa ativa"></i>':''}</span><span class="conversation-preview">${last?`${esc(name(last.speaker))}: ${esc(last.text)}`:esc(c.reason||'Um encontro está sendo preparado.')}</span><span class="conversation-card-meta">${esc(place(c.roomId))} <span>${esc(statusLabel(c.status))}</span></span></button>`;
   }).join(''):empty('Ainda há espaço para uma conversa','Inicie um encontro ou ajuste os filtros.');
   if(html!==listSignature){const list=$('#conversation-list'),scroll=list.scrollTop;list.innerHTML=html;list.scrollTop=scroll;listSignature=html;}
 }
 function renderThread(){
   const c=selectedConversation();
   if(!c){$('#thread-header').innerHTML='';thread.innerHTML=empty('Histórias começam com encontros','Escolha uma conversa ou reúna os habitantes em torno de um assunto.');$('#thread-actions').innerHTML='';$('#chat-form').hidden=true;return;}
   const group=engine.world.groups?.find(g=>g.id===c.groupId);
   const header=`<div class="thread-heading"><span class="eyebrow">${esc(privacyLabel(c.privacy))} · ${esc(statusLabel(c.status))}</span><h3>${esc(title(c))}</h3><p>${esc(c.reason||'')}</p></div><div class="thread-participants">${c.participants.map(id=>`<button data-person="${esc(id)}" title="${esc(name(id))}">${messageAvatar(id)}<span>${esc(name(id).split(' ')[0])}</span></button>`).join('')}</div><div class="thread-context">${esc(place(c.roomId))}${group?` · ${esc(group.name)}`:''}${c.privacy==='private'?'<span title="Apenas participantes recebem estas informações">◈ Informação reservada</span>':''}</div>`;
   if($('#thread-header').innerHTML!==header)$('#thread-header').innerHTML=header;
   const newSignature=JSON.stringify([c.id,c.messages,limit,c.summary,c.status]);
   if(signature!==newSignature){
     const oldScroll=thread.scrollTop,oldHeight=thread.scrollHeight,switched=lastMessageIds[0]?.conversationId!==c.id;
     const newMessages=c.messages.filter(m=>!lastMessageIds.some(old=>old.id===m.id));
     const visible=c.messages.slice(-limit);
     thread.innerHTML=(c.messages.length>limit?'<button class="load-history" data-load-history>↑ Carregar mensagens anteriores</button>':'')+(c.summary?`<div class="conversation-summary"><b>Memória deste encontro</b><p>${esc(c.summary)}</p></div>`:'')+(visible.map(m=>{
       const reply=c.messages.find(v=>v.id===m.replyTo),recipients=m.recipients?.length?m.recipients:m.target?[m.target]:[];
       const destination=recipients.length?recipients.map(name).join(', '):'Presentes na conversa';
       return `<article class="chat-message ${m.speaker==='user'?'from-user':''}" data-message-id="${esc(m.id)}">${messageAvatar(m.speaker)}<div class="chat-bubble"><div class="chat-message-head"><b>${esc(name(m.speaker))} <span>→</span> ${esc(destination)}</b><time>${esc(m.at)}</time></div>${reply?`<blockquote>Em resposta a ${esc(name(reply.speaker))}: ${esc(reply.text.slice(0,130))}</blockquote>`:''}<p>${esc(m.text)}</p><small>${esc(place(c.roomId))}${m.origin==='ai'?' · IA':''}</small></div></article>`;
     }).join('')||empty(c.status==='waiting'?'A caminho do encontro':'O primeiro turno está chegando',c.status==='waiting'?'Os participantes precisam chegar ao mesmo ambiente. O tempo da casa deve estar correndo.':'Avance um turno para começar.'));
     if(forceBottom||atBottom||switched){thread.scrollTop=thread.scrollHeight;unread=0;}else{thread.scrollTop=oldScroll;unread+=newMessages.length;}
     if(!forceBottom&&oldHeight&&limit>60&&newMessages.length===0)thread.scrollTop=oldScroll+(thread.scrollHeight-oldHeight);
     lastMessageIds=c.messages.map(m=>({id:m.id,conversationId:c.id}));signature=newSignature;forceBottom=false;
   }
   $('#unread-messages').hidden=!unread;$('#unread-messages').textContent=`${unread} nova${unread===1?' mensagem':'s mensagens'} ↓`;
   const direct=c.privacy==='direct'||c.participants.includes('user');
   $('#chat-form').hidden=!direct;
   $('#chat-submit').disabled=chatPending||engine.world.time.paused;$('#chat-submit').textContent=chatPending?'Respondendo…':'Enviar ↗';
   const contact=c.participants.find(id=>id!=='user');$('#chat-label').textContent=`Você → ${name(contact)}`;
   $('#chat-input').placeholder=engine.world.time.paused?'Retome o tempo para continuar.':`Escreva para ${name(contact).split(' ')[0]}…`;
   const actionHtml=!direct?`<button class="subtle-button" data-next-turn ${c.status!=='active'||engine.world.time.paused?'disabled':''}>Próximo turno →</button><button class="subtle-button" data-plan-task>Combinar tarefa</button><button class="subtle-button" data-share-fact>Compartilhar lembrança</button>`:'<span class="thread-hint">Uma conversa só de vocês. O histórico é salvo neste navegador.</span>';
   if($('#thread-actions').innerHTML!==actionHtml)$('#thread-actions').innerHTML=actionHtml;
 }
 function commitmentCard(task){
   const state=({pending:'Combinado',fulfilled:'Cumprido',broken:'Não cumprido',missed:'Não cumprido',overdue:'Atrasado',completed:'Cumprido',breached:'Não cumprido'})[task.status]||task.status;
   const due=Number(task.dueAt),day=Math.floor(due/1440),minutes=((due%1440)+1440)%1440;
   return `<article class="commitment-card ${esc(task.status)}"><span class="eyebrow">${esc(state)}</span><h4>${esc(task.text)}</h4><p>${esc(name(task.owner))} → ${esc(name(task.beneficiary))}</p><small>Prazo: dia ${day} · ${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}</small>${task.status==='pending'?`<button class="subtle-button" data-fulfill="${esc(task.id)}">Registrar entrega ✓</button>`:''}</article>`;
 }
 function renderStory(){
   if(view!=='story')return;
   const story=engine.world.story||{},events=[...engine.world.events].filter(e=>!['speech','user'].includes(e.type)).slice(-24).reverse();
   $('#story-view').innerHTML=`<div class="story-intro"><span class="eyebrow">O QUE NOS TROUXE ATÉ AQUI</span><h3>Uma casa. Um projeto em comum.</h3><p>${esc(story.premise||'Vinte pessoas compartilham uma casa para construir uma empresa e aprender a decidir em conjunto.')}</p><small>Você observa o mundo inteiro. Cada habitante conhece apenas o que viveu ou recebeu por relato.</small></div><h3 class="social-section-title">Antes de a casa abrir <span>Antecedentes narrativos</span></h3><div class="backstory-grid">${(story.backstory||[]).map(b=>`<article><span>PRÓLOGO</span><p>${esc(typeof b==='string'?b:b.text)}</p></article>`).join('')}</div><h3 class="social-section-title">O que ficou combinado <span>Decisões que voltam à rotina</span></h3><div class="commitment-grid">${(engine.world.commitments||[]).length?engine.world.commitments.slice(-16).reverse().map(commitmentCard).join(''):empty('Nenhum compromisso em aberto','Abra uma conversa e use “Combinar tarefa” para registrar uma decisão com prazo.')}</div><h3 class="social-section-title">Questões em aberto <span>O que os habitantes estão tentando construir</span></h3><div class="backstory-grid">${(story.arcs||[]).map(arc=>`<article><span>${esc(arc.title)}</span><p>${esc(arc.question)}</p></article>`).join('')}</div>${story.archive?.length?`<h3 class="social-section-title">Encontros que deixaram marcas <span>Resumos preservados de conversas antigas</span></h3><div class="story-archive">${[...story.archive].reverse().map(item=>`<details><summary>${esc(item.topic)}</summary><p>${esc(item.summary)}</p><small>${esc((item.participants||[]).map(name).join(', '))}</small></details>`).join('')}</div>`:''}<h3 class="social-section-title">História vivida <span>Acontecimentos da simulação</span></h3><div class="story-events">${events.map(e=>`<article><time>${esc(e.at)}</time><p>${esc(e.text)}</p></article>`).join('')}</div>`;
 }
 function renderGroups(){
   if(view!=='groups')return;
   const groups=engine.world.groups||[];
   $('#groups-view').innerHTML=`<div class="conversation-toolbar"><div><span class="eyebrow">AFINIDADES QUE VIRAM AÇÃO</span><h3>Os círculos da casa</h3><p>Pessoas podem pertencer a mais de um círculo.</p></div><button class="accent-button" data-new-group>＋ Formar círculo</button></div><div class="group-grid">${groups.length?groups.map(g=>`<article class="group-card"><span class="eyebrow">${esc(({work:'Trabalho',friendship:'Amizade',interest:'Interesse'})[g.type]||g.type||'Afinidade')}</span><h3>${esc(g.name)}</h3><p>${esc(g.goal)}</p><div class="group-members">${g.members.map(id=>`<button data-person="${esc(id)}" title="${esc(name(id))}">${messageAvatar(id)}<span>${esc(name(id).split(' ')[0])}</span></button>`).join('')}</div><details><summary>Como este círculo se formou</summary><p>${esc(g.reason)}</p>${(g.history||[]).slice(-6).map(h=>`<div class="group-history"><small>${esc(h.at)}</small><p>${esc(h.text)}</p></div>`).join('')}</details><div class="group-actions"><button class="subtle-button" data-group-meet="${esc(g.id)}">Reunir círculo ↗</button><button class="subtle-button" data-group-members="${esc(g.id)}">Editar membros</button></div><small>${(engine.world.conversations||[]).filter(c=>c.groupId===g.id).length} encontros · ${esc(place(g.roomId))}</small></article>`).join(''):empty('Afinidades em construção','Forme um círculo com um propósito e convide seus participantes.')}</div>`;
 }
 function peopleChoices(selectedIds=[],disabledIds=[]){return `<div class="people-choices">${personas.map(p=>`<label><input type="checkbox" name="members" value="${p.id}" ${selectedIds.includes(p.id)?'checked':''} ${disabledIds.includes(p.id)?'disabled':''}/>${avatarMarkup(p,'avatar')}<span>${esc(p.name)}</span></label>`).join('')}</div>`;}
 const personOptions=ids=>ids.filter(id=>id!=='user').map(id=>`<option value="${esc(id)}">${esc(name(id))}</option>`).join('');
 function formModal(title,body,handler){
   openModal(title,`<form id="social-modal-form" class="social-form">${body}<p id="social-form-error" role="alert"></p><button type="submit" class="accent-button">Confirmar ↗</button></form>`);
   $('#social-modal-form').addEventListener('submit',evt=>{evt.preventDefault();try{handler(new FormData(evt.target));closeModal();changed();}catch(error){$('#social-form-error').textContent=error.message||'Confira as informações.';}});
 }
 function newConversation(){
   formModal('Um novo encontro',`<label>Sobre o que vão conversar?<input name="topic" required maxlength="120" placeholder="Um plano, uma dúvida, o dia que passou…" /></label><div class="form-two"><label>Ambiente<select name="roomId">${ROOMS.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></label><label>Quem pode acompanhar?<select name="privacy"><option value="public">Conversa no ambiente</option><option value="private">Somente os participantes</option></select></label></div><p>Escolha de 2 a 6 participantes. Quem estiver longe irá até o encontro.</p>${peopleChoices()}`,data=>{
     const ids=data.getAll('members');if(ids.length<2||ids.length>6)throw Error('Escolha entre 2 e 6 participantes.');
     const c=engine.createConversation(ids,{topic:data.get('topic'),roomId:data.get('roomId'),privacy:data.get('privacy'),reason:'Um encontro proposto para conversar sobre '+data.get('topic')+'.'});if(!c)throw Error('Não foi possível organizar este encontro.');selectConversation(c.id);toast('Encontro planejado. Acompanhe a chegada dos participantes.');
   });
 }
 function newGroup(){
   formModal('Formar um círculo',`<label>Nome<input name="name" required maxlength="80" placeholder="Como o grupo se chama?"/></label><label>Propósito<input name="goal" required maxlength="180" placeholder="O que aproxima essas pessoas?"/></label><div class="form-two"><label>Tipo<select name="type"><option value="interest">Interesse compartilhado</option><option value="work">Trabalho</option><option value="friendship">Amizade</option></select></label><label>Ponto de encontro<select name="roomId">${ROOMS.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></label></div><p>Escolha de 2 a 12 pessoas que já conversaram entre si ou possuem uma história compartilhada. Reúna-as primeiro se ainda não se conhecem.</p>${peopleChoices()}`,data=>{
     const members=data.getAll('members');if(members.length<2||members.length>12)throw Error('Escolha entre 2 e 12 pessoas.');if(engine.world.groups.some(g=>g.name.toLocaleLowerCase('pt-BR')===String(data.get('name')).trim().toLocaleLowerCase('pt-BR')))throw Error('Já existe um círculo com esse nome.');
     const g=engine.createGroup(data.get('name'),members,{goal:data.get('goal'),type:data.get('type'),roomId:data.get('roomId'),reason:'Um convite reuniu os membros pelo interesse em '+data.get('goal')+'.'});if(!g)throw Error('Estas pessoas precisam conversar antes de formar um círculo. Inicie um encontro e retome o convite depois.');showView('groups');toast('Círculo formado. Organize o primeiro encontro.');
   });
 }
 function planTask(){
   const c=selectedConversation();if(!c)return;
   formModal('Um compromisso entre vocês',`<label>O que ficou combinado?<input name="text" required maxlength="180" placeholder="Preparar a proposta para a próxima reunião"/></label><div class="form-two"><label>Responsável<select name="owner">${personOptions(c.participants)}</select></label><label>Combinou com<select name="beneficiary">${personOptions([...c.participants].reverse())}</select></label></div><label>Prazo em minutos da simulação<input name="due" type="number" min="10" max="10080" value="120" required/></label>`,data=>{
     if(data.get('owner')===data.get('beneficiary'))throw Error('Escolha duas pessoas diferentes.');
     const result=engine.createCommitment({owner:data.get('owner'),beneficiary:data.get('beneficiary'),text:data.get('text'),dueInMinutes:Number(data.get('due')),conversationId:c.id});if(!result)throw Error('O encontro precisa estar ativo e os participantes presentes.');toast('O compromisso passa a fazer parte da rotina.');
   });
 }
 function shareFact(){
   const c=selectedConversation();if(!c)return;
   const facts=engine.world.facts||[];
   const updateOptions=()=>{
     const sender=$('#fact-sender').value,known=facts.filter(f=>f.knownBy.includes(sender)&&(!f.private||f.ownerId===sender));
     $('#fact-value').innerHTML=known.map(f=>`<option value="${esc(f.id)}">${f.private?'Reservado · ':''}${esc(f.text.slice(0,150))}</option>`).join('');
   };
   formModal('Uma informação compartilhada',`<p>Somente uma informação conhecida por quem fala poderá ser transmitida. Os destinatários serão os outros participantes deste encontro.</p><label>Quem conta?<select name="sender" id="fact-sender">${personOptions(c.participants)}</select></label><label>Qual lembrança?<select name="factId" id="fact-value" required></select></label>`,data=>{
     const sender=data.get('sender'),ids=c.participants.filter(id=>id!==sender&&id!=='user');
     const result=engine.shareFact(data.get('factId'),sender,ids,{conversationId:c.id});if(!result)throw Error('O encontro precisa estar ativo e quem conta deve conhecer a informação. Avance a conversa e tente novamente.');toast('Relato registrado. Apenas os destinatários passam a conhecê-lo.');
   });updateOptions();$('#fact-sender').addEventListener('change',updateOptions);
 }
 async function submitChat(evt){
   evt.preventDefault();if(chatPending)return;const c=selectedConversation(),id=c?.participants.find(id=>id!=='user'),input=$('#chat-input'),text=input.value.trim();if(!id||!text)return;
   if(engine.world.time.paused){toast('Retome o tempo para conversar.');return;}
   const ticket=engine.beginUserChat(id,text);if(!ticket){toast('Aguarde a resposta anterior.');return;}input.value='';chatPending=true;forceBottom=true;changed();
   try{
     let answer=null;
     if(isAiEnabled()){const response=await requestDialogue(engine.getActorContext(id,ticket.conversationId));answer=response?.speech;if(typeof answer!=='string'||!answer.trim())throw Error('Resposta vazia.');}
     let result=engine.answerUserChat(ticket,answer);if(!result&&answer)result=engine.answerUserChat(ticket);if(!result)toast('O contexto mudou. A resposta pendente foi descartada.');
   }catch(error){const result=engine.answerUserChat(ticket);toast(result?'Conexão indisponível. A conversa continuou pelo motor local.':'O contexto mudou. A resposta pendente foi descartada.');}
   finally{chatPending=false;changed();}
 }
 function handleClick(evt){
   const person=evt.target.closest('[data-person]');if(person){const id=person.dataset.person;if(id!=='user')onSelectPerson(id);return;}
   const conversation=evt.target.closest('[data-conversation]');if(conversation){selectConversation(conversation.dataset.conversation);return;}
   if(evt.target.closest('[data-load-history]')){const old=thread.scrollHeight,scroll=thread.scrollTop;limit+=60;signature='';renderThread();thread.scrollTop=scroll+thread.scrollHeight-old;return;}
   if(evt.target.closest('[data-next-turn]')){try{engine.advanceConversation(selected);changed();}catch(error){toast(error.message);}return;}
   if(evt.target.closest('[data-plan-task]'))return planTask();
   if(evt.target.closest('[data-share-fact]'))return shareFact();
   if(evt.target.closest('[data-new-group]'))return newGroup();
   const fulfill=evt.target.closest('[data-fulfill]');if(fulfill){try{if(!engine.fulfillCommitment(fulfill.dataset.fulfill))throw Error('Este compromisso não pode ser concluído agora.');changed();toast('Entrega registrada na história dos envolvidos.');}catch(error){toast(error.message);}return;}
   const meeting=evt.target.closest('[data-group-meet]');if(meeting){const g=engine.world.groups.find(g=>g.id===meeting.dataset.groupMeet);try{const c=engine.createConversation(g.members,{topic:g.goal,groupId:g.id,roomId:g.roomId,reason:`${g.name} se reúne para avançar em seu propósito.`,privacy:'public'});if(!c)throw Error('Há muitos encontros em andamento. Aguarde um deles terminar.');selectConversation(c.id);changed();}catch(error){toast(error.message);}return;}
   const members=evt.target.closest('[data-group-members]');if(members){const g=engine.world.groups.find(g=>g.id===members.dataset.groupMembers);formModal(`Membros de ${g.name}`,`<p>Entradas e saídas ficam registradas no histórico do círculo.</p>${peopleChoices(g.members)}`,data=>{const next=data.getAll('members');if(next.length<2)throw Error('Mantenha pelo menos dois membros.');const backup=engine.exportWorld();try{for(const id of next.filter(id=>!g.members.includes(id)))if(!engine.joinGroup(g.id,id))throw Error('Um novo membro precisa conversar com alguém do círculo antes de entrar.');for(const id of [...g.members].filter(id=>!next.includes(id)))engine.leaveGroup(g.id,id);}catch(error){engine.importWorld(backup);throw error;}toast('A composição do círculo foi atualizada.');});}
 }
 function render(){
   if(!engine.world)return;
   if(lastWorld!==engine.world){selected=null;signature='';listSignature='';lastMessageIds=[];lastWorld=engine.world;forceBottom=true;}
   renderFilters();$('#conversation-count').textContent=(engine.world.conversations||[]).length;$('#group-count').textContent=(engine.world.groups||[]).length;
   renderList();renderThread();renderStory();renderGroups();
 }
 $('#new-conversation').addEventListener('click',newConversation);
 document.querySelector('.social-world').addEventListener('click',handleClick);
 document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.view)));
 for(const selector of ['#conversation-person','#conversation-room','#conversation-group'])$(selector).addEventListener('change',()=>{listSignature='';renderList();});
 $('#conversation-search').addEventListener('input',()=>{listSignature='';renderList();});
 $('#chat-form').addEventListener('submit',submitChat);
 thread.addEventListener('scroll',()=>{atBottom=thread.scrollHeight-thread.scrollTop-thread.clientHeight<45;if(atBottom){unread=0;$('#unread-messages').hidden=true;}});
 $('#unread-messages').addEventListener('click',()=>{thread.scrollTop=thread.scrollHeight;unread=0;atBottom=true;$('#unread-messages').hidden=true;});
 return {render,selectConversation,showView,openDirect(id){const c=engine.getUserConversation(id);selectConversation(c.id);$('#chat-input').focus();},get selectedId(){return selected;}};
}
