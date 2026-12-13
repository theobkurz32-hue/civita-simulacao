import test from 'node:test';
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {createGateway} from '../server/server.mjs';
import {normalizeDialogueInput,validateDialogueResult,dialogueSchemaFor} from '../server/context.mjs';

function fixture(){return {
 persona:{id:'helena',name:'Helena',biography:'Coordena a empresa.',voice:'Cuidadosa e direta.',traits:{empathy:90},secret:'SEGREDO DA PERSONA'},
 state:{room:'Escritório',mood:60,stress:20,energy:70,action:'Conversando'},
 conversation:{id:'c-1',topic:'Orçamento',privacy:'private',revision:2,participants:[{id:'helena',name:'Helena'},{id:'dante',name:'Dante'},{id:'bianca',name:'Bianca'}],messages:[
   {id:1,speaker:'bianca',recipients:['dante'],text:'INFORMAÇÃO RESERVADA'},
   {id:2,speaker:'dante',recipients:['helena'],text:'Podemos revisar o orçamento juntos?'}
 ]},
 turn:{speakerId:'helena',recipients:['dante'],replyTo:2,conversationId:'c-1',revision:2},
 allowedKnowledge:[
   {id:'f-1',text:'A revisão foi marcada para hoje.',knownBy:['helena','dante'],source:{type:'witness',actorId:'dante',eventId:2}},
   {id:'f-secret',text:'OUTRO SEGREDO',knownBy:['bianca']},
   {id:'f-own-private',text:'SEGREDO DO AUTOR',knownBy:['helena'],private:true}
 ],
 commitments:[{id:'task-1',text:'Revisar o orçamento',owner:'helena',beneficiary:'dante',status:'pending',dueAt:600},{id:'task-secret',text:'TAREFA ALHEIA',owner:'bianca',beneficiary:'dante'}],
 world:{time:'Dia 1 · 09:00',weather:'Ensolarado',allSecrets:'ESTADO GLOBAL'},
 arbitrary:'NÃO ENVIAR'
};}
function valid(context){return {speech:'Podemos, sim. Vamos conferir os custos antes de decidir.',speakerId:context.turn.speakerId,recipients:context.turn.recipients,replyTo:context.turn.replyTo,evidenceIds:['f-1']};}

// Dispatch the real request handler using streams, without binding a socket.
// It exercises route/auth/body/provider/validation paths and stays portable in CI.
function request(server,{path='/api/dialogue',method='POST',body=fixture(),headers={},raw}={}){
 return new Promise(resolve=>{
   const req=Readable.from([Buffer.from(raw??JSON.stringify(body))]);
   Object.assign(req,{url:path,method,headers:{origin:'http://localhost:8765',authorization:'Bearer local-access','content-type':'application/json',...headers},socket:{remoteAddress:'test-client'}});
   const res={status:0,headers:{},writeHead(status,values){this.status=status;this.headers=values;},end(value){resolve({status:this.status,headers:this.headers,body:value?JSON.parse(value):null});}};
   server.emit('request',req,res);
 });
}
function gateway(fetchImpl,extras={}){return createGateway({config:{apiKey:'fixture-provider-key',adminToken:'local-access',allowedOrigin:'http://localhost:8765'},fetchImpl,logger:{warn(){}},...extras});}

test('gateway: contexto permite somente conhecimento e conversas visíveis ao autor',()=>{
 const context=normalizeDialogueInput(fixture()),serialized=JSON.stringify(context);
 for(const forbidden of ['SEGREDO DA PERSONA','SEGREDO DO AUTOR','INFORMAÇÃO RESERVADA','OUTRO SEGREDO','TAREFA ALHEIA','ESTADO GLOBAL','NÃO ENVIAR'])assert.ok(!serialized.includes(forbidden),forbidden);
 assert.deepEqual(context.conversation.messages.map(m=>m.id),[2]);
 assert.deepEqual(context.allowedKnowledge.map(f=>f.id),['f-1']);
 assert.equal(context.commitments.length,1);
 assert.equal(context.turn.replyTo,2);
 assert.equal(dialogueSchemaFor(context).properties.speakerId.enum[0],'helena');
});
test('gateway: não aceita outro autor, destinatário ou evidência inventada',()=>{
 const context=normalizeDialogueInput(fixture()),result=valid(context);
 assert.deepEqual(validateDialogueResult(result,context),result);
 for(const change of [{speakerId:'bianca'},{recipients:['bianca']},{recipients:[]},{replyTo:1},{evidenceIds:['f-secret']},{speech:''}])assert.throws(()=>validateDialogueResult({...result,...change},context));
 const invalid=fixture();invalid.turn.recipients=['desconhecido'];assert.throws(()=>normalizeDialogueInput(invalid));
 invalid.turn.recipients=['dante'];invalid.turn.replyTo=1;assert.throws(()=>normalizeDialogueInput(invalid));
});
test('gateway: limita tamanho e rejeita repetição de fala',()=>{
 const input=fixture();input.persona.biography='x'.repeat(5000);input.conversation.messages.push({id:3,speaker:'helena',recipients:['dante'],text:'Vamos conferir os custos.'});input.turn.replyTo=3;
 const context=normalizeDialogueInput(input);
 assert.equal(context.persona.biography.length,800);
 assert.throws(()=>validateDialogueResult({...valid(context),speech:'Vamos conferir os custos.'},context));
});
test('gateway: upstream recebe somente contexto sanitizado e devolve um turno validado',async()=>{
 let providerCalls=0,captured;
 const server=gateway(async(url,options)=>{
   providerCalls++;captured=JSON.parse(options.body);
   assert.equal(options.headers.Authorization,'Bearer fixture-provider-key');
   return {ok:true,json:async()=>({output_text:JSON.stringify(valid(JSON.parse(captured.input)))})};
 });
 const response=await request(server);
 assert.equal(response.status,200);assert.equal(response.body.speakerId,'helena');
 assert.equal(captured.max_output_tokens,450);assert.equal(captured.text.format.strict,true);
 assert.ok(!captured.input.includes('SEGREDO'));assert.ok(!captured.input.includes('fixture-provider-key'));
 const retry=await request(server);
 assert.deepEqual(retry.body,response.body);assert.equal(providerCalls,1,'retry of same snapshot reuses validated result');
});
test('gateway: autenticação, origem e JSON inválido não fazem chamadas ao provedor',async()=>{
 let calls=0;const server=gateway(async()=>{calls++;throw Error('Não chamar');});
 assert.equal((await request(server,{headers:{authorization:'Bearer errado'}})).status,401);
 assert.equal((await request(server,{headers:{origin:'https://outra-origem.invalid'}})).status,403);
 assert.equal((await request(server,{raw:'{broken'})).status,400);
 assert.equal((await request(server,{raw:'[]'})).status,400);
 assert.equal((await request(server,{raw:'x'.repeat(48001)})).status,413);
 assert.equal((await request(server,{headers:{'content-type':'text/plain'}})).status,415);
 assert.equal(calls,0);
});
test('gateway: limite por minuto é aplicado antes de geração',async()=>{
 const server=gateway(async()=>{throw Error('Não chamar');});
 for(let i=0;i<15;i++)assert.equal((await request(server,{body:{}})).status,400);
 assert.equal((await request(server,{body:{}})).status,429);
});
test('gateway: metadados inválidos da IA falham com fallback possível, sem aplicar ações',async()=>{
 const server=gateway(async()=>({ok:true,json:async()=>({output_text:JSON.stringify({...valid(normalizeDialogueInput(fixture())),speakerId:'dante',action:'move_all'})})}));
 const response=await request(server);assert.equal(response.status,502);assert.match(response.body.error,/autor inválido/);
});
test('gateway: interpretador preserva IDs permitidos e remove campos extras',async()=>{
 let captured;
 const server=gateway(async(url,options)=>{
   captured=JSON.parse(JSON.parse(options.body).input);
   return {ok:true,json:async()=>({output_text:JSON.stringify({action:'move',agentId:'helena',targetId:'intruso',roomId:'garden',trait:null,amount:0,details:'Ir ao jardim'})})};
 });
 const response=await request(server,{path:'/api/interpret',body:{text:'Mande Helena ao jardim',characters:[{id:'helena',name:'Helena',secret:'remover'}],rooms:[{id:'garden',name:'Jardim'}],apiKey:'remover'}});
 assert.equal(response.status,200);assert.equal(response.body.targetId,null);assert.equal(response.body.roomId,'garden');
 assert.ok(!JSON.stringify(captured).includes('remover'));
});
