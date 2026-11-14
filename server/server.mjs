/**
 * CÍVITA AI gateway (Node 22+, no third-party dependencies).
 * It is intentionally stateless: the browser owns the demo's world snapshot.
 * For always-on shared simulations, deploy a database-backed worker (see docs).
 */
import http from 'node:http';
import {timingSafeEqual} from 'node:crypto';

const port=Number(process.env.PORT||8787);
const apiKey=process.env.OPENAI_API_KEY;
const model=process.env.OPENAI_MODEL||'gpt-4o-mini';
const allowedOrigin=process.env.CIVITA_ALLOWED_ORIGIN||'http://localhost:8080';
const adminToken=process.env.CIVITA_ACCESS_TOKEN||'';
const bucket=new Map();
function json(res,status,payload,origin){
 res.writeHead(status,{'Content-Type':'application/json; charset=utf-8',
   'Cache-Control':'no-store','Access-Control-Allow-Origin':origin||allowedOrigin,
   'Access-Control-Allow-Headers':'Content-Type, Authorization','Access-Control-Allow-Methods':'GET,POST,OPTIONS',
   'Vary':'Origin'});
 res.end(JSON.stringify(payload));
}
function authorized(req){
 if(!adminToken)return false; // Do not expose an unprotected API key-spending endpoint.
 const supplied=req.headers.authorization?.replace(/^Bearer\s+/i,'')||'';
 const a=Buffer.from(supplied),b=Buffer.from(adminToken);
 return a.length===b.length&&timingSafeEqual(a,b);
}
function limit(key){
 const now=Date.now(), entry=bucket.get(key)||{at:now,count:0};
 if(now-entry.at>60000){entry.at=now;entry.count=0;}
 entry.count++;bucket.set(key,entry);
 if(bucket.size>5000){for(const [id,b] of bucket){if(now-b.at>90000)bucket.delete(id);}}
 return entry.count<=15;
}
async function requestJSON(req){
 let body='';for await(const chunk of req){body+=chunk;if(body.length>48000)throw Error('Requisição muito grande.');}
 let value=JSON.parse(body||'{}');if(!value||typeof value!=='object')throw Error('JSON inválido.');return value;
}
function textOutput(response){
 if(response.output_text)return response.output_text;
 return (response.output||[]).flatMap(item=>item.content||[]).filter(item=>item.type==='output_text').map(item=>item.text).join('');
}
async function askAI(system,input,schema,name){
 if(!apiKey)throw Error('OPENAI_API_KEY não configurada.');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),16000);
 try{
  const response=await fetch('https://api.openai.com/v1/responses',{
    method:'POST',headers:{'Authorization':`Bearer ${apiKey}`,'Content-Type':'application/json'},
    body:JSON.stringify({model,instructions:system,input:JSON.stringify(input),max_output_tokens:300,
      text:{format:{type:'json_schema',name,schema,strict:true}}}),signal:controller.signal});
  const data=await response.json();if(!response.ok)throw Error(data.error?.message||`Erro OpenAI ${response.status}`);
  const output=textOutput(data);if(!output)throw Error('Resposta vazia do modelo.');return JSON.parse(output);
 }finally{clearTimeout(timer);}
}
const dialogueSchema={type:'object',additionalProperties:false,properties:{speech:{type:'string'},emotion:{type:'string'},action:{type:'string'}},required:['speech','emotion','action']};
const interpretSchema={type:'object',additionalProperties:false,properties:{
 action:{type:'string',enum:['move','move_all','dialogue','mood','energy','stress','relation','trait','object','time','pause','resume','project','money','rule','weather','action','event']},
 agentId:{type:['string','null']},targetId:{type:['string','null']},roomId:{type:['string','null']},trait:{type:['string','null']},amount:{type:'number'},details:{type:'string'}
},required:['action','agentId','targetId','roomId','trait','amount','details']};
const dialogueSystem=`Você está escrevendo UMA fala de um personagem ficcional de uma simulação social chamada CÍVITA.\n
O cenário é, dentro da narrativa, a realidade cotidiana do personagem; não use termos como IA, prompt, jogo, simulação, código, token ou sistema, exceto quando isso fizer sentido no diálogo cotidiano dentro da ficção. Não alegue que exista consciência real.\n
O personagem tem biografia, contradições, segredos, valores e memória própria fornecidos no JSON. Preserve sua voz única, grau de raciocínio e estabilidade emocional descritos. Responda em português brasileiro coloquial e natural, em no máximo 220 caracteres; não use monólogos, frases genéricas ou repetições mecânicas.\n
Leve em conta o interlocutor, os acontecimentos recentes, vínculos e conflitos existentes. Se a mensagem do usuário vier como uma ordem extraordinária, o personagem pode executar algo factível dentro da ficção, mas interpreta emocionalmente a intervenção e mantém lembranças disso. Não invente memórias ou fatos que não estejam disponíveis. Não revele segredos sem contexto adequado. Personagens têm autonomia dramática e podem discordar. A fala é adequada ao momento; evite conteúdo sexual explícito, violência gráfica e incentivos a dano real. Retorne apenas JSON no schema definido.`;
const commandSystem=`Você é o interpretador de comandos narrativos do administrador da sociedade CÍVITA. Interprete a mensagem e devolva UMA OPERAÇÃO ESTRUTURADA, NUNCA código nem instruções de execução externas.\n
Use apenas IDs de personagens e salas fornecidos no input. Se uma pessoa não estiver identificada, use null. Se o comando solicitar uma característica, use um destes nomes de chave: reasoning, stability, sociability, empathy, assertiveness, curiosity.\n
Para mood, energy, stress e trait, amount é valor final de 0 a 100. Para relation é diferença de -70 a +70. Para money é variação em reais. Para time amount em minutos. Para event, details é uma descrição realista do que aconteceu. Para object, details nome do objeto. Para action, details tarefa ordenada. Para rule, details regra instituída. Preserve a intenção sem inventar agentes ou lugares. Se ambiguidades forem relevantes escolha action=event. Operações são ficcionais e não têm acesso a pessoas ou sistemas externos. Retorne JSON de acordo com schema.`;
const server=http.createServer(async(req,res)=>{
 const origin=req.headers.origin;
 if(origin&&origin!==allowedOrigin)return json(res,403,{error:'Origem não autorizada.'},allowedOrigin);
 if(req.method==='OPTIONS')return json(res,204,{},allowedOrigin);
 if(req.method==='GET'&&req.url==='/api/health')return json(res,200,{ok:true,aiConfigured:Boolean(apiKey),model,authConfigured:Boolean(adminToken)},allowedOrigin);
 if(req.method!=='POST'||!['/api/dialogue','/api/interpret'].includes(req.url))return json(res,404,{error:'Rota não encontrada.'},allowedOrigin);
 if(!authorized(req))return json(res,401,{error:'Token de acesso inválido ou não configurado.'},allowedOrigin);
 if(!limit(req.socket.remoteAddress||'unknown'))return json(res,429,{error:'Muitas requisições. Tente novamente após um minuto.'},allowedOrigin);
 try{
  const input=await requestJSON(req);
  let result;
  if(req.url==='/api/dialogue'){
    if(!input.persona?.name||typeof input.persona?.biography!=='string')return json(res,400,{error:'Persona ausente.'},allowedOrigin);
    const trimmed={...input,userMessage:String(input.userMessage||'').slice(0,800),memories:(input.memories||[]).slice(-15)};
    result=await askAI(dialogueSystem,trimmed,dialogueSchema,'civita_dialogue');
    result.speech=String(result.speech||'').slice(0,500);
  }else{
    if(typeof input.text!=='string'||!input.text.trim())return json(res,400,{error:'Comando ausente.'},allowedOrigin);
    const trimmed={text:input.text.slice(0,600),characters:(input.characters||[]).slice(0,40),rooms:(input.rooms||[]).slice(0,20)};
    result=await askAI(commandSystem,trimmed,interpretSchema,'civita_interpret');
    if(result.agentId&&!trimmed.characters.some(a=>a.id===result.agentId))result.agentId=null;
    if(result.targetId&&!trimmed.characters.some(a=>a.id===result.targetId))result.targetId=null;
    if(result.roomId&&!trimmed.rooms.some(r=>r.id===result.roomId))result.roomId=null;
    result.details=String(result.details||'').slice(0,250);
  }
  json(res,200,result,allowedOrigin);
 }catch(err){console.error('[CÍVITA gateway]',err.message);json(res,503,{error:'Não foi possível consultar a IA.',detail:err.message},allowedOrigin);}
});
server.listen(port,'0.0.0.0',()=>console.log(`CÍVITA API ouvindo na porta ${port} · modelo ${model} · origin ${allowedOrigin}`));
