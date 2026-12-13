import test, {beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../engine.js';
import {installMemoryStorage} from './legacy-v2-fixture.mjs';

beforeEach(()=>{
 installMemoryStorage();
 sim.startWorld();
});

function colocate(ids,room='office'){
 ids.forEach(id=>sim.setRoom(id,room,false));
}

function conversation(ids=['dante','helena'],options={}){
 colocate(ids);
 return sim.createConversation(ids,{topic:'Revisar o orçamento do projeto Aurora',...options});
}

test('A: conversation keeps addressed turns, reply links, participants and topic',()=>{
 const conv=conversation();
 for(let turn=0;turn<6&&conv.status!=='closed';turn++)sim.advanceConversation(conv.id);
 assert.ok(conv.messages.length>=3,'a conversation must continue beyond an isolated exchange');
 assert.ok(conv.messages.some(message=>/orçamento|Aurora/i.test(message.text)),'local dialogue must use the actual topic');
 for(const [index,message] of conv.messages.entries()){
  assert.ok(conv.participants.includes(message.speaker));
  assert.ok(Array.isArray(message.recipients)&&message.recipients.length>0);
  assert.ok(message.recipients.every(id=>conv.participants.includes(id)&&id!==message.speaker));
  assert.equal(typeof message.text,'string');
  assert.ok(message.text.trim());
  if(index){
   assert.equal(message.replyTo,conv.messages[index-1].id);
   assert.notEqual(message.speaker,conv.messages[index-1].speaker);
  }
 }
 assert.equal(new Set(conv.messages.map(message=>message.id)).size,conv.messages.length);
});

test('A: direct dialogue responds to the user turn and preserves its continuing thread',()=>{
 const first=sim.beginUserChat('helena','Qual é seu maior objetivo?');
 assert.ok(first);
 assert.ok(sim.answerUserChat(first));
 const conv=sim.world.conversations.find(item=>item.id===first.conversationId);
 assert.ok(conv);
 assert.equal(conv.privacy,'direct');
 assert.ok(conv.messages.at(-1).text.includes(sim.personaById.helena.aspiration));
 assert.equal(conv.messages.at(-1).speaker,'helena');
 assert.deepEqual(conv.messages.at(-1).recipients,['user']);
 assert.equal(conv.messages.at(-1).replyTo,conv.messages.at(-2).id);

 const second=sim.beginUserChat('helena','Como pretende chegar lá?');
 assert.ok(second);
 assert.equal(second.conversationId,conv.id);
 assert.ok(sim.answerUserChat(second));
 assert.equal(conv.messages.length,4);
 assert.equal(conv.messages.at(-1).replyTo,conv.messages.at(-2).id);
 assert.equal(conv.messages.at(-2).text,'Como pretende chegar lá?');
});

test('B: private knowledge stays out of other contexts until an informed actor shares it',()=>{
 const conv=conversation(['dante','helena','caio'],{privacy:'private'});
 const context=id=>sim.getActorContext(id,conv.id);
 const text='O protótipo Aurora está guardado no armário azul 713.';
 const fact=sim.createFact(text,{knownBy:['dante'],ownerId:'dante',private:true,source:{type:'experience',label:'Anotação pessoal de Dante'}});
 assert.ok(JSON.stringify(context('dante')).includes(text));
 assert.ok(!JSON.stringify(context('helena')).includes(text));
 assert.ok(!JSON.stringify(context('caio')).includes(text));
 assert.ok(!JSON.stringify(context('helena')).includes(sim.personaById.dante.secret),'participant metadata must not expose another actor\'s canonical secret');
 assert.equal(sim.shareFact(fact.id,'caio',['helena']),false,'an uninformed actor cannot spread a fact');
 assert.ok(!fact.knownBy.includes('helena'));
 assert.equal(sim.shareFact(fact.id,'dante',['helena']),true);
 assert.ok(fact.knownBy.includes('helena'));
 assert.ok(JSON.stringify(context('helena')).includes(text));
 assert.ok(!JSON.stringify(context('caio')).includes(text));
 assert.ok(fact.sources.some(source=>source.from==='dante'&&source.recipientId==='helena'));
});

test('B: rumor carries its stated origin through each transmission',()=>{
 const conv=conversation(['bianca','rafael','helena'],{privacy:'private'});
 const fact=sim.createFact('Há rumores de uma mudança no projeto Aurora.',{
  knownBy:['bianca'],rumor:true,source:{type:'rumor',label:'Bilhete encontrado na cozinha',actorId:'bianca'},
 });
 assert.equal(sim.shareFact(fact.id,'bianca',['rafael']),true);
 assert.equal(sim.shareFact(fact.id,'rafael',['helena']),true);
 assert.equal(fact.rumor,true);
 assert.equal(fact.source.label,'Bilhete encontrado na cozinha');
 assert.ok(fact.sources.some(source=>source.from==='bianca'&&source.recipientId==='rafael'));
 assert.ok(fact.sources.some(source=>source.from==='rafael'&&source.recipientId==='helena'));
 assert.ok(JSON.stringify(sim.getActorContext('helena',conv.id)).includes('Bilhete encontrado na cozinha'));
});

test('B: an explicit private disclosure becomes an addressed turn and usable recipient knowledge',()=>{
 const conv=conversation(['dante','helena'],{privacy:'private'});
 sim.setRoom('caio','office',false);
 const text='O orçamento Aurora tem uma reserva privada de trezentos reais.';
 const fact=sim.createFact(text,{knownBy:['dante'],ownerId:'dante',private:true,source:{type:'experience',label:'Revisão reservada de Dante'}});
 assert.ok(!sim.getActorContext('helena',conv.id).allowedKnowledge.some(item=>item.id===fact.id));
 assert.equal(sim.shareFact(fact.id,'dante',['helena'],{conversationId:conv.id}),true);
 const disclosure=conv.messages.at(-1);
 assert.equal(disclosure.speaker,'dante');
 assert.deepEqual(disclosure.recipients,['helena']);
 assert.ok(disclosure.text.includes(text));
 assert.ok(sim.getActorContext('helena',conv.id).allowedKnowledge.some(item=>item.id===fact.id));
 assert.ok(!fact.knownBy.includes('caio'),'co-location must not reveal a reserved disclosure');
 assert.ok(!JSON.stringify(sim.getActorContext('caio')).includes(text));
});

test('B: a private subset whisper is absent from another participant\'s context and reply chain',()=>{
 const conv=conversation(['dante','helena','caio'],{privacy:'private'});
 const opener=sim.advanceConversation(conv.id);
 assert.ok(opener);
 assert.equal(opener.speaker,'dante');
 assert.ok(opener.recipients.includes('helena'));
 const text='O código reservado do armário Aurora é violeta-713.';
 const fact=sim.createFact(text,{knownBy:['dante'],ownerId:'dante',private:true,source:{type:'experience',label:'Anotação reservada de Dante'}});
 assert.equal(sim.shareFact(fact.id,'dante',['caio'],{conversationId:conv.id}),true);
 const whisper=conv.messages.at(-1);
 assert.equal(whisper.speaker,'dante');
 assert.deepEqual(whisper.recipients,['caio']);
 assert.ok(whisper.text.includes(text));
 const ticket=sim.createAiTicket(conv.id);
 assert.ok(ticket);
 assert.equal(ticket.speakerId,'helena');
 assert.equal(ticket.replyTo,opener.id,'Helena must respond to the last turn she could hear');
 const context=sim.getActorContext('helena',conv.id);
 assert.ok(!context.conversation.messages.some(message=>message.id===whisper.id));
 assert.ok(!context.allowedKnowledge.some(item=>item.id===fact.id));
 assert.ok(!context.privateKnowledge.some(item=>item.id===fact.id));
 assert.ok(!JSON.stringify(context).includes(text));
 assert.equal(sim.cancelAiTicket(ticket),true);
 const reply=sim.advanceConversation(conv.id);
 assert.ok(reply);
 assert.equal(reply.speaker,'helena');
 assert.equal(reply.replyTo,opener.id);
 assert.ok(!reply.text.includes('violeta-713'));
 assert.ok(!reply.text.includes(text));
});

test('F: an actor already in a scene queues another meeting until the first ends',()=>{
 const first=conversation(['dante','helena']);
 colocate(['caio']);
 const second=sim.createConversation(['dante','caio'],{topic:'Planejar a próxima entrega',roomId:'office'});
 assert.ok(second);
 assert.equal(second.status,'waiting');
 assert.equal(sim.advanceConversation(second.id),null);
 assert.equal(second.messages.length,0);
 for(let turn=0;turn<6;turn++)sim.advanceConversation(first.id);
 assert.equal(first.status,'closed');
 const random=Math.random;
 try{
  Math.random=()=>.99;
  sim.advanceTime(8);
  sim.tick();
 }finally{Math.random=random;}
 assert.equal(second.status,'active');
 assert.ok(second.messages.length>0);
});

test('C: commitments direct routine work and fulfilled delivery raises trust once',()=>{
 colocate(['dante','helena']);
 const owner=sim.world.actors.dante,beneficiary=sim.world.actors.helena;
 const beforeTrust=beneficiary.trust.dante??50;
 const beforeCompleted=owner.routine.completed;
 const task=sim.createCommitment({owner:'dante',beneficiary:'helena',text:'Revisar as despesas do piloto',dueInMinutes:90});
 assert.ok(task);
 assert.equal(task.status,'pending');
 assert.equal(owner.task.commitmentId,task.id);
 assert.equal(owner.routine.lastTask,task.text);
 const random=Math.random;
 try{
  Math.random=()=>.99;
  sim.tick();
  assert.ok(owner.action.includes(task.text),'the commitment must guide what its owner actually does');
  for(let turn=0;turn<5;turn++)sim.tick();
 }finally{Math.random=random;}
 assert.equal(task.status,'fulfilled');
 assert.ok(beneficiary.trust.dante>beforeTrust);
 assert.equal(owner.routine.completed,beforeCompleted+1);
 assert.equal(owner.task,null);
 const finalTrust=beneficiary.trust.dante;
 assert.equal(sim.fulfillCommitment(task.id),false);
 assert.equal(beneficiary.trust.dante,finalTrust);
 assert.equal(owner.routine.completed,beforeCompleted+1);
});

test('C: a missed deadline lowers trust and remains breached after late delivery',()=>{
 colocate(['dante','helena']);
 const owner=sim.world.actors.dante,beneficiary=sim.world.actors.helena;
 const beforeTrust=beneficiary.trust.dante??50;
 const beforeMissed=owner.routine.missed;
 const task=sim.createCommitment({owner:'dante',beneficiary:'helena',text:'Entregar a revisão antes da reunião',dueInMinutes:8});
 assert.ok(task);
 sim.advanceTime(9);
 assert.equal(task.status,'breached');
 assert.ok(beneficiary.trust.dante<beforeTrust);
 assert.equal(owner.routine.missed,beforeMissed+1);
 assert.equal(owner.routine.lastTask,task.text);
 assert.equal(owner.task,null);
 const trust=beneficiary.trust.dante;
 assert.equal(sim.fulfillCommitment(task.id),false);
 assert.equal(task.status,'breached');
 assert.equal(beneficiary.trust.dante,trust);
 assert.ok(sim.world.events.some(event=>event.commitmentId===task.id&&/prazo|confiança/i.test(event.text)));
});

test('D/E: overlapping circles require lived evidence and retain membership history',()=>{
 // A scalar affinity cannot invent a shared encounter.
 sim.world.actors.caio.relations.nina=65;
 sim.world.actors.nina.relations.caio=65;
 assert.equal(sim.createGroup('Leitura crítica',['caio','nina'],{goal:'Conferir a origem das propostas',roomId:'garden'}),false);
 const first=conversation(['caio','nina'],{topic:'Conferir a origem das propostas',roomId:'office'});
 for(let turn=0;turn<6;turn++)sim.advanceConversation(first.id);
 const one=sim.createGroup('Leitura crítica',['caio','nina'],{goal:'Conferir a origem das propostas',roomId:'garden'});
 assert.ok(one);
 assert.ok(one.evidence.includes(first.meetingEventId),'circle creation should refer to a recorded encounter');
 const second=conversation(['nina','luiza'],{topic:'Escrever a história da casa',roomId:'office'});
 sim.advanceConversation(second.id);
 sim.advanceConversation(second.id);
 const two=sim.createGroup('Memória da casa',['nina','luiza'],{goal:'Escrever a história da casa',type:'interest',roomId:'studio'});
 assert.ok(two);
 assert.ok(one.members.includes('nina')&&two.members.includes('nina'));
 const context=sim.getActorContext('nina',second.id);
 assert.ok(context.groups.some(group=>group.id===one.id));
 assert.ok(context.groups.some(group=>group.id===two.id));
 assert.equal(sim.joinGroup(one.id,'luiza'),true);
 assert.ok(one.members.includes('luiza'));
 assert.ok(one.history.some(entry=>/Luiza/.test(entry.text)));
 assert.equal(sim.leaveGroup(one.id,'luiza'),true);
 assert.ok(!one.members.includes('luiza'));
 assert.ok(one.history.some(entry=>/Luiza.*saiu/.test(entry.text)));
 assert.ok(two.members.includes('luiza'),'leaving one circle must not remove another membership');
});

test('F: starting a distant conversation never teleports either participant',()=>{
 sim.setRoom('dante','office',false);
 sim.setRoom('helena','garden',false);
 const positions=Object.fromEntries(['dante','helena'].map(id=>[id,{
  room:sim.world.actors[id].room,x:sim.world.actors[id].x,y:sim.world.actors[id].y,
 }]));
 sim.converse('dante','helena','Revisar o orçamento');
 for(const id of ['dante','helena']){
  assert.deepEqual({room:sim.world.actors[id].room,x:sim.world.actors[id].x,y:sim.world.actors[id].y},positions[id]);
 }
});

test('H: a paused or stale autonomous AI response cannot add a turn',()=>{
 const conv=conversation();
 const pausedTicket=sim.createAiTicket(conv.id);
 assert.ok(pausedTicket);
 sim.world.time.paused=true;
 const beforePause=JSON.stringify(sim.world);
 assert.equal(sim.applyAiTurn(pausedTicket,{speech:'Uma resposta que chegou tarde.'}),false);
 assert.equal(JSON.stringify(sim.world),beforePause);
 sim.world.time.paused=false;
 const afterResume=JSON.stringify(sim.world);
 assert.equal(sim.applyAiTurn(pausedTicket,{speech:'A pausa já terminou, mas esta resposta continua atrasada.'}),false);
 assert.equal(JSON.stringify(sim.world),afterResume);
 const staleTicket=sim.createAiTicket(conv.id);
 assert.ok(staleTicket);
 const reserved=JSON.stringify(sim.world);
 assert.equal(sim.advanceConversation(conv.id),null,'a pending AI turn reserves its place against local duplication');
 assert.equal(JSON.stringify(sim.world),reserved);
 assert.equal(sim.cancelAiTicket(staleTicket),true);
 sim.advanceConversation(conv.id);
 const beforeStale=JSON.stringify(sim.world);
 assert.equal(sim.applyAiTurn(staleTicket,{speech:'Outra resposta desatualizada.'}),false);
 assert.equal(JSON.stringify(sim.world),beforeStale);
});

test('H: accepted AI turns cannot be duplicated or supplied for a different actor',()=>{
 const conv=conversation();
 const ticket=sim.createAiTicket(conv.id);
 assert.ok(ticket);
 const turn=sim.applyAiTurn(ticket,{speech:'Vamos conferir esse orçamento antes da decisão.'});
 assert.ok(turn);
 const accepted=JSON.stringify(sim.world);
 assert.equal(sim.applyAiTurn(ticket,{speech:'Vamos conferir esse orçamento antes da decisão.'}),false);
 assert.equal(JSON.stringify(sim.world),accepted);

 const wrongActorTicket=sim.createAiTicket(conv.id);
 assert.ok(wrongActorTicket);
 const beforeWrongActor=JSON.stringify(sim.world);
 assert.equal(sim.applyAiTurn(wrongActorTicket,{speech:'Eu apareci sem convite.',speakerId:'caio'}),false);
 assert.equal(JSON.stringify(sim.world),beforeWrongActor);
});

test('H: restoring a snapshot invalidates direct-message and conversation AI tickets',()=>{
 const conv=conversation();
 const turnTicket=sim.createAiTicket(conv.id);
 const directTicket=sim.beginUserChat('helena','Como está o projeto Aurora?');
 assert.ok(turnTicket);
 assert.ok(directTicket);
 const saved=sim.exportWorld();
 sim.importWorld(saved);
 const restored=JSON.stringify(sim.world);
 assert.equal(sim.applyAiTurn(turnTicket,{speech:'Uma fala anterior à restauração.'}),false);
 assert.equal(sim.answerUserChat(directTicket,'Uma resposta anterior à restauração.'),false);
 assert.equal(JSON.stringify(sim.world),restored);
});

test('H: a reload invalidates pending AI work even when world identity is unchanged',()=>{
 const conv=conversation();
 const ticket=sim.createAiTicket(conv.id);
 assert.ok(ticket);
 sim.save();
 const originalId=sim.world.id;
 sim.startWorld();
 assert.equal(sim.world.id,originalId);
 const restored=JSON.stringify(sim.world);
 assert.equal(sim.applyAiTurn(ticket,{speech:'Esta resposta foi iniciada antes do reload.'}),false);
 assert.equal(JSON.stringify(sim.world),restored);
});

test('H: AI cannot address outsiders, cite unknown evidence or reuse cancelled work',()=>{
 const conv=conversation();
 for(const payload of [
  {speech:'Uma fala para quem não participa.',recipients:['caio']},
  {speech:'Uma afirmação sem fonte conhecida.',evidenceIds:['unknown-fact-713']},
 ]){
  const ticket=sim.createAiTicket(conv.id);
  assert.ok(ticket);
  const before=JSON.stringify(sim.world);
  assert.equal(sim.applyAiTurn(ticket,payload),false);
  assert.equal(JSON.stringify(sim.world),before);
 }
 const cancelled=sim.createAiTicket(conv.id);
 assert.ok(cancelled);
 assert.equal(sim.cancelAiTicket(cancelled),true);
 const beforeCancelled=JSON.stringify(sim.world);
 assert.equal(sim.applyAiTurn(cancelled,{speech:'Uma resposta cancelada.'}),false);
 assert.equal(JSON.stringify(sim.world),beforeCancelled);
});

test('H: pausing and resuming invalidates work even if its response arrives after resume',()=>{
 const conv=conversation();
 const ticket=sim.createAiTicket(conv.id);
 assert.ok(ticket);
 sim.command('Pause');
 sim.command('Retome');
 const resumed=JSON.stringify(sim.world);
 assert.equal(sim.applyAiTurn(ticket,{speech:'Esta fala perdeu seu turno durante a pausa.'}),false);
 assert.equal(JSON.stringify(sim.world),resumed);
});

test('H: a newer direct message supersedes the pending response without blocking the thread',()=>{
 const first=sim.beginUserChat('helena','Quero falar sobre a reunião de hoje.');
 const second=sim.beginUserChat('helena','Na verdade, quero entender seu objetivo primeiro.');
 assert.ok(first);
 assert.ok(second);
 assert.equal(first.conversationId,second.conversationId);
 const pending=JSON.stringify(sim.world);
 assert.equal(sim.answerUserChat(first,'Uma resposta ao assunto anterior.'),false);
 assert.equal(JSON.stringify(sim.world),pending);
 assert.ok(sim.answerUserChat(second));
 const conv=sim.world.conversations.find(item=>item.id===second.conversationId);
 assert.equal(conv.messages.at(-1).replyTo,conv.messages.at(-2).id);
 assert.ok(conv.messages.at(-2).text.startsWith('Na verdade'));
 assert.ok(sim.beginUserChat('helena','Podemos continuar amanhã?'));
});

test('H: an interrupted direct message can recover locally after reload',()=>{
 const ticket=sim.beginUserChat('helena','Qual é seu maior objetivo?');
 assert.ok(ticket);
 sim.save();
 sim.startWorld();
 assert.equal(sim.answerUserChat(ticket,'Resposta antiga.'),false);
 assert.ok(sim.resumePendingUserChat('helena'));
 const conv=sim.world.conversations.find(item=>item.id===ticket.conversationId);
 assert.equal(conv.messages.at(-1).speaker,'helena');
 assert.ok(sim.beginUserChat('helena','Obrigada por explicar.'));
});
