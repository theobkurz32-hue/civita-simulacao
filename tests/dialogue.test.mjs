import test from 'node:test';
import assert from 'node:assert/strict';
import {localTurn} from '../social-dialogue.js';
import {personas} from '../personas.js';
import * as sim from '../engine.js';
const profile=id=>personas.find(p=>p.id===id);
const actor=id=>({traits:{...profile(id).traits},mood:65,stress:20,relations:{dante:20,helena:20,leo:15},trust:{dante:60,helena:60,leo:60}});
function context(c,id,extras={}){
 const ids=c.participants,at=ids.indexOf(id),recipients=c.privacy==='direct'?['user']:ids.filter(p=>p!==id);
 return {turn:{speakerId:id,recipients,replyTo:c.messages.at(-1)?.id||null},conversation:{...c,participants:ids.map(p=>({id:p,name:p==='user'?'Você':profile(p).name}))},allowedKnowledge:[],relationships:recipients.filter(p=>p!=='user').map(p=>({id:p,affinity:20,trust:60})),commitments:[],...extras};
}
function generate(c,id,extras={}){return localTurn({persona:profile(id),actor:actor(id),conversation:c,context:context(c,id,extras),turnIndex:c.messages.length});}
function append(c,id,result){c.messages.push({id:`m-${c.messages.length}`,speaker:id,recipients:c.participants.filter(p=>p!==id),...result});}

test('diálogo local progride de pergunta a proposta, negociação, compromisso e encerramento',()=>{
 const c={id:'test-arc',topic:'o orçamento do piloto',participants:['helena','dante'],privacy:'public',maxTurns:6,messages:[]};
 const intents=[];
 for(let i=0;i<6;i++){const who=c.participants[i%2],result=generate(c,who);intents.push(result.intent);append(c,who,result);}
 assert.equal(intents[0],'question');
 assert.ok(intents.includes('propose'));assert.ok(intents.includes('negotiate'));
 assert.ok(intents.includes('commit'));assert.equal(intents.at(-1),'close');
 assert.equal(new Set(c.messages.map(m=>m.text)).size,6);
 assert.match(c.messages.find(m=>m.intent==='commit').text,/Vou preparar/);
 assert.match(c.messages.at(-1).text,/proposta|entrega/);
 // The interlocutor responds to the proposal instead of repeating the opener.
 assert.match(c.messages[2].text,/proposta|ressalva|risco/);
 assert.notEqual(c.messages[1].text,c.messages[3].text);
});
test('conversa coletiva de oito turnos mantém progressão sem repetir falas',()=>{
 const c={id:'test-group',topic:'preparar o protótipo da empresa',participants:['leo','bianca','gabriel'],privacy:'public',maxTurns:8,messages:[]};
 for(let i=0;i<8;i++){const who=c.participants[i%3];append(c,who,generate(c,who));}
 assert.equal(new Set(c.messages.map(m=>m.text)).size,8);
 assert.equal(c.messages.at(-1).intent,'close');assert.ok(c.messages.some(m=>m.intent==='commit'));
 assert.ok(c.messages.every(m=>m.text.length<700));
});
test('pergunta de acompanhamento retoma o objetivo com passos próprios da função',()=>{
 for(const [id,expected]of [['helena',/primeira entrega|responsável|revisão/],['leo',/protótipo|testar|rascunhar/]]){
  const c={id:`goal-${id}`,topic:'Conversa com você',participants:['user',id],privacy:'direct',maxTurns:80,messages:[]};
  c.messages.push({id:'u1',speaker:'user',recipients:[id],text:'Qual é seu objetivo aqui?'});
  const goal=generate(c,id);append(c,id,goal);
  assert.ok(goal.text.includes(profile(id).aspiration.replace(/[.!]$/,'')));
  c.messages.push({id:'u2',speaker:'user',recipients:[id],text:'Como pretende chegar lá?'});
  const followup=generate(c,id);
  assert.equal(followup.intent,'plan');assert.match(followup.text,expected);
  assert.notEqual(followup.text,goal.text);assert.match(followup.text,/primeiro passo/);
 }
});
test('diálogo local distingue compromisso pendente, cumprido e descumprido',()=>{
 const c={id:'task-chat',topic:'Conversa com você',participants:['user','helena'],privacy:'direct',maxTurns:80,messages:[{id:'u1',speaker:'user',recipients:['helena'],text:'E o compromisso que você assumiu?'}]};
 const task={id:'t1',owner:'helena',beneficiary:'user',text:'revisar o orçamento',conversationId:c.id};
 const pending=generate(c,'helena',{commitments:[{...task,status:'pending'}]}).text;
 const fulfilled=generate(c,'helena',{commitments:[{...task,status:'fulfilled'}]}).text;
 const breached=generate(c,'helena',{commitments:[{...task,status:'breached'}]}).text;
 assert.match(pending,/pendente/);assert.match(fulfilled,/concluí/);assert.match(breached,/perdi o prazo/);
 assert.ok(!pending.includes('já concluí'));assert.ok(!breached.includes('já concluí'));
});
test('rumor mantém incerteza e informação privada não participa da fala local',()=>{
 const c={id:'knowledge-chat',topic:'Conversa com você',participants:['user','nina'],privacy:'direct',maxTurns:80,messages:[{id:'u1',speaker:'user',recipients:['nina'],text:'O que você sabe sobre a revisão do orçamento?'}]};
 const rumor={id:'f1',text:'A revisão do orçamento pode mudar de horário.',rumor:true,source:{type:'reported',label:'relato de Dante'}};
 const response=generate(c,'nina',{allowedKnowledge:[rumor],privateKnowledge:[{id:'secret',text:'NUNCA EXPOR ESTA FRASE',private:true}]}).text;
 assert.match(response,/relato|não trato isso como confirmação/i);assert.ok(!response.includes('NUNCA EXPOR'));
 const unknown=generate(c,'nina',{allowedKnowledge:[{...rumor,private:true}],privateKnowledge:[rumor]}).text;
 assert.ok(!unknown.includes(rumor.text));assert.match(unknown,/não tenho informação|não conheço esse fato/i);
});
test('arco de trabalho integra um compromisso real no motor',()=>{
 const data=new Map();globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 sim.startWorld();sim.setRoom('helena','office',false);sim.setRoom('dante','office',false);
 const c=sim.createConversation(['helena','dante'],{topic:'o orçamento do piloto',roomId:'office'});
 for(let i=0;i<c.maxTurns;i++)sim.advanceConversation(c.id);
 assert.equal(c.status,'closed');
 const task=sim.world.commitments.find(t=>t.conversationId===c.id);
 assert.ok(task,'dialogue promise creates actual persistent engine task');assert.equal(task.status,'pending');
 assert.ok(c.messages.some(m=>m.speaker===task.owner&&m.intent==='commit'));
});
