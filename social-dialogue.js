/** Local dialogue is a small, finite conversation planner, not a random quote bank.
 * It only uses the visible conversation, the speaker's profile and audience-safe
 * known facts. Private knowledge is deliberately never read by this module.
 */
const clean=value=>String(value??'').replace(/\s+/g,' ').trim();
const first=name=>clean(name).split(' ')[0];
const norm=value=>clean(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const lower=value=>{const s=clean(value);return s?s[0].toLocaleLowerCase('pt-BR')+s.slice(1):s;};
const sentence=value=>clean(value).replace(/[.!?;:]+$/,'');
const hash=value=>{let n=2166136261;for(const ch of String(value)){n^=ch.codePointAt(0);n=Math.imul(n,16777619);}return n>>>0;};
const choose=(items,key)=>items[hash(key)%items.length];
const shortQuote=value=>{const text=clean(value);return text.length>90?text.slice(0,87)+'…':text;};
export function classifyTopic(topic){
 const text=norm(topic);
 if(/confian|briga|discord|conflito|respeit|decis|escuta|desentend/.test(text))return 'trust';
 if(/projet|piloto|protot|empresa|trabalh|prazo|orcament|proposta|tarefa|investimento|entrega/.test(text))return 'work';
 if(/casa|limpeza|cozinha|jantar|almoc|rotina|conviv|louca|comida|escala/.test(text))return 'home';
 return 'personal';
}

// Concrete steps grow out of each existing role. They are proposals, not claims
// about actions or conversations that have happened outside the simulation.
const approaches={
 dante:{step:'comparar duas opções de custo e escolher uma primeira entrega',check:'um responsável e um limite de gasto',concern:'aprovar uma ideia sem saber quem responde pelo risco',offer:'uma proposta com custos, responsável e primeira entrega',detail:'Quero saber o que vamos medir antes de chamar isso de sucesso.'},
 rafael:{step:'ouvir os envolvidos separadamente e levar os pontos em comum para a mesa',check:'espaço para quem ainda não conseguiu falar',concern:'fechar um acordo que alguém aceitou só para evitar discussão',offer:'um levantamento do que cada pessoa consegue assumir',detail:'Quem não estiver de acordo precisa poder dizer isso sem ficar de fora.'},
 leo:{step:'rascunhar uma alternativa e montar um protótipo simples para testar',check:'liberdade para mudar o que não funcionar',concern:'gastar toda a energia aprovando uma ideia que ninguém experimentou',offer:'um esboço de teste que dê para mostrar ao grupo',detail:'Quero pôr algo na mesa. Fica mais fácil discutir quando dá para experimentar.'},
 otavio:{step:'dividir o processo em etapas e conferir os pontos de falha',check:'uma sequência com responsabilidades claras',concern:'pular uma verificação e deixar o problema para a próxima pessoa',offer:'uma sequência de trabalho com os riscos principais',detail:'Se uma etapa depender de outra, precisamos deixar isso explícito.'},
 caio:{step:'definir uma entrega visível e preparar uma apresentação curta',check:'uma meta que todos consigam entender',concern:'sair da reunião sem nada que possamos entregar',offer:'uma proposta com meta e resultado esperado',detail:'Quero algo que a gente consiga mostrar, mesmo que ainda seja pequeno.'},
 samuel:{step:'comparar quem ganha, quem assume o custo e quem fica sem voz em cada opção',check:'um critério que valha também para quem discorda',concern:'chamar de escolha coletiva uma decisão que favorece sempre os mesmos',offer:'uma análise curta das consequências de cada opção',detail:'Se fosse outra pessoa a assumir o custo, ainda escolheríamos isso?'},
 bruno:{step:'propor uma atividade pequena e perguntar quem tem disposição para participar',check:'um convite que deixe espaço para recusar',concern:'transformar uma atividade simples em mais uma obrigação',offer:'uma ideia de encontro com pouco custo e tarefas pequenas',detail:'Pode ser uma coisa simples. Nem tudo precisa virar um grande evento.'},
 henrique:{step:'separar as hipóteses e escolher uma medida que permita compará-las',check:'um resultado observável, não só impressão',concern:'tirar uma conclusão antes de conferir o que aconteceu',offer:'um quadro com hipóteses e critérios de comparação',detail:'Um teste pequeno já ajuda, desde que saibamos o que estamos observando.'},
 gabriel:{step:'pegar uma parte pequena, fazer uma primeira versão e pedir revisão',check:'alguém disponível para conferir comigo',concern:'prometer uma entrega grande antes de entender o que precisa ser feito',offer:'uma primeira versão pequena para revisão',detail:'Consigo começar. Só preciso ter certeza de que entendi o que vocês esperam.'},
 miguel:{step:'levantar o custo mínimo e comparar o gasto com a reserva disponível',check:'uma margem para imprevistos',concern:'comprometer a reserva antes de saber quanto custa manter a ideia',offer:'uma estimativa de custo com uma opção mais econômica',detail:'O valor de começar é uma parte. Precisamos considerar o de continuar.'},
 helena:{step:'definir uma primeira entrega, combinar um responsável e marcar a revisão',check:'um ponto de revisão antes de ampliar a decisão',concern:'concentrar a decisão e depois cobrar colaboração de todos',offer:'uma proposta de responsabilidades e revisão',detail:'Prefiro um acordo que possamos corrigir a uma promessa grande demais.'},
 bianca:{step:'escrever a proposta em poucas linhas e perguntar como ela chega a quem está de fora',check:'uma explicação que não deixe os outros adivinhando',concern:'comunicar uma decisão como se todo mundo tivesse participado dela',offer:'um texto curto para apresentar a ideia e receber perguntas',detail:'Se a explicação precisa de dez ressalvas, talvez a proposta ainda não esteja clara.'},
 marina:{step:'revisar os detalhes da primeira versão com uma lista curta de critérios',check:'tempo para conferir os detalhes que afetam a entrega',concern:'tratar uma falha pequena como irrelevante até ela comprometer o conjunto',offer:'uma revisão com os ajustes mais importantes',detail:'Não precisa ficar perfeito agora. Precisa ficar claro o que ainda falta conferir.'},
 sofia:{step:'levantar o que pesa na rotina e propor uma divisão que caiba no dia de cada pessoa',check:'uma divisão que considere o cansaço de cada um',concern:'sobrecarregar quem sempre se oferece para ajudar',offer:'uma proposta de divisão das tarefas do dia',detail:'Se alguém precisar descansar, a escala tem de comportar isso sem virar culpa.'},
 iris:{step:'montar uma versão simples e comparar duas formas de fazê-la funcionar',check:'espaço para experimentar antes de descartar a ideia',concern:'abandonar uma possibilidade sem nem fazer um teste',offer:'um teste pequeno com duas alternativas',detail:'Se não funcionar, a gente aprende onde mexer. Mas precisa experimentar de verdade.'},
 valentina:{step:'preparar uma proposta curta e verificar o que torna a oportunidade convincente',check:'uma justificativa clara para defender a proposta',concern:'deixar uma boa oportunidade se perder numa ideia mal apresentada',offer:'uma apresentação com a oportunidade e os limites da proposta',detail:'Quero conseguir defender a ideia sem prometer mais do que ela pode entregar.'},
 clara:{step:'escrever o que cada parte aceita e conferir onde ainda há discordância',check:'um acordo que ninguém precise interpretar sozinho',concern:'confundir silêncio com concordância',offer:'um registro dos acordos e dos pontos ainda abertos',detail:'Podemos discordar de uma parte e ainda assim combinar o próximo passo.'},
 nina:{step:'conferir as fontes e organizar uma linha do tempo do que sabemos',check:'uma origem identificável para cada informação',concern:'deixar um relato virar certeza só porque foi repetido',offer:'um resumo do que foi confirmado e do que ainda precisa de fonte',detail:'Quero distinguir o que alguém viu do que chegou por outra pessoa.'},
 yasmin:{step:'dividir a entrega em tarefas pequenas e ordenar o que vem primeiro',check:'um primeiro passo que caiba no tempo disponível',concern:'acumular combinados sem deixar claro por onde começar',offer:'uma lista curta com a ordem das próximas tarefas',detail:'Se houver uma prioridade, precisamos escolher. Não dá para começar por tudo.'},
 luiza:{step:'fazer um esboço e mostrar duas versões para discutir o que cada uma transmite',check:'espaço para preservar a intenção da ideia',concern:'simplificar tanto a proposta que ela perca o que tinha de próprio',offer:'dois esboços para comparar antes de escolher',detail:'Quero ver o que muda quando a ideia sai da nossa cabeça e aparece na frente da gente.'}
};
const fallback={step:'dividir a ideia em uma primeira tarefa e conferir o resultado',check:'um combinado que as pessoas consigam cumprir',concern:'assumir mais do que cabe na rotina',offer:'uma proposta curta para discutirmos',detail:'Podemos começar por uma parte e revisar depois.'};
function valuePriority(persona,key,fallbackCheck){
 const values=(persona.values||[]).map(norm),value=values.length?choose(values,key):'';
 if(/justica|equilibrio|reciprocidade|respeito|compaixao|cuidado/.test(value))return 'uma divisão que os envolvidos possam questionar se não estiver justa';
 if(/liberdade|autonomia|independencia/.test(value))return 'espaço para propor outro caminho sem ter de pedir licença a cada passo';
 if(/evidencia|verdade|investigacao|conhecimento/.test(value))return 'uma informação cuja origem possamos conferir';
 if(/seguranca|prudencia|previsibilidade/.test(value))return 'uma margem de segurança antes de comprometer o restante';
 if(/qualidade|rigor|excelencia|consistencia/.test(value))return 'um critério claro para revisar a primeira versão';
 if(/aprendizado|experimentacao|testes|invencao|originalidade/.test(value))return 'um teste que permita descobrir algo antes de fechar a escolha';
 if(/afeto|presenca|conexao|pertencimento|harmonia/.test(value))return 'um jeito de participar que não deixe alguém sempre à margem';
 if(/execucao|eficiencia|resultado/.test(value))return 'uma primeira entrega possível no tempo que temos';
 return fallbackCheck;
}
const stop=new Set(['sobre','como','para','pela','pelo','isso','essa','esse','esta','este','quem','qual','quando','onde','voce','quero','vamos','nosso','nossa','ainda','mais','muito','pode','podemos','depois','fazer','temos','casa','hoje','algo']);
const words=value=>norm(value).split(/[^a-z0-9]+/).filter(w=>w.length>3&&!stop.has(w));
function relevantFact(context,text){
 const terms=words(text);if(!terms.length)return null;
 return (context.allowedKnowledge||[]).filter(f=>!f.private||(Array.isArray(f.knownBy)&&context.turn?.recipients?.every(id=>f.knownBy.includes(id)))).map(f=>({fact:f,score:words(f.text).filter(w=>terms.includes(w)).length})).filter(x=>x.score>=2).sort((a,b)=>b.score-a.score)[0]?.fact||null;
}
function factReply(fact){
 const label=clean(fact.source?.label),uncertain=fact.rumor||fact.source?.type==='rumor'||fact.source?.type==='reported';
 return `${uncertain?'O relato que chegou até mim é este':'O que tenho registrado é isto'}: ${sentence(fact.text)}. ${uncertain?'Não trato isso como confirmação.':label?`A origem é ${lower(label)}.`:'É a informação que conheço; pode haver algo que eu não tenha visto.'}`;
}
function intentOf(message){
 if(!message)return 'start';
 const text=norm(message.text);
 if(message.intent&&message.intent!=='respond')return message.intent;
 if(/vou (preparar|assumir|trazer|fazer)|fico responsavel|eu me comprometo/.test(text))return 'commit';
 if(/eu (comecaria|proporia)|podemos (testar|dividir)|minha proposta/.test(text))return 'propose';
 if(/me preocupa|meu receio|tenho uma ressalva|nao concordo/.test(text))return 'concern';
 return String(message.text).includes('?')?'question':'respond';
}
function answerConcern(message,plan,key){
 const raw=clean(message),match=raw.match(/(?:minha ressalva é|meu receio é) (.*?)(?:\. |\?|$)/i),risk=norm(match?.[1]||raw);
 if(/decisao|coletiv|sem voz|particip|silencio|concordancia|mesmos/.test(risk))return 'Então vamos ouvir quem vai assumir cada parte antes de aprovar. Se alguém não concordar, esse ponto fica aberto; não vou contar o silêncio como um sim.';
 if(/reserv|custo|gasto|orcament|risco/.test(risk))return 'Podemos fixar um teto para o primeiro teste e separar a reserva. Se ele não couber nesse valor, voltamos à proposta antes de gastar mais.';
 if(/verific|falha|confer|conclusao|detalhe/.test(risk))return 'Podemos reservar uma revisão antes de chamar a etapa de concluída. Se aparecer uma falha, corrigimos essa parte antes de repassar o trabalho.';
 if(/relato|certeza|repetid|fonte/.test(risk))return 'Vamos anotar a origem de cada informação e deixar as dúvidas visíveis. Uma versão repetida por várias pessoas não vira confirmação por isso.';
 if(/test|experiment|aprova|possibilidade/.test(risk))return 'Podemos testar uma versão pequena antes de fechar a escolha. A discussão volta à mesa com o que realmente observamos, não com uma previsão tratada como resultado.';
 if(/sobrecarreg|obrigacao|grande|rotina|combinad|comecar/.test(risk))return 'Então vamos reduzir a primeira etapa e conferir o tempo de quem vai fazê-la. O que não couber fica para outra rodada, em vez de virar uma obrigação escondida.';
 if(/explic|comunic|apresent|oportunidade/.test(risk))return 'Podemos mostrar um rascunho antes de apresentar a proposta como decidida. As perguntas que aparecerem ajudam a corrigir o que ainda ficou ambíguo.';
 if(/simplific|proprio|intencao/.test(risk))return 'Podemos comparar duas versões e deixar explícito o que queremos preservar. Reduzir a primeira entrega não precisa apagar a intenção da ideia.';
 return choose([`Podemos reduzir o primeiro teste e manter ${plan.check}. Se essa condição não estiver atendida, ainda não é hora de ampliar.`,`Eu ajustaria a primeira etapa para preservar ${plan.check}. Podemos revisar o resultado antes de envolver o resto do grupo.`],key);
}
function ownCommitment(context,persona,conversation){
 return (context.commitments||[]).filter(c=>c.owner===persona.id).find(c=>c.conversationId===conversation.id)
   ||(context.commitments||[]).filter(c=>c.owner===persona.id).find(c=>words(c.text).some(w=>words(conversation.topic).includes(w)));
}
function taskReply(task){
 const text=sentence(task.text);
 if(task.status==='fulfilled')return `Eu já concluí o combinado: ${lower(text)}. Agora podemos avaliar se a entrega resolveu o que precisávamos.`;
 if(task.status==='breached')return `Eu perdi o prazo de ${lower(text)}. Não vou tratar isso como uma entrega feita. Precisamos renegociar o que ainda consigo assumir.`;
 return `O compromisso de ${lower(text)} continua pendente comigo. Prefiro terminar essa parte antes de assumir outra entrega.`;
}
function userTurn({persona,actor,conversation,context,previous,key,plan}){
 const last=norm(previous.text),own=[...conversation.messages].reverse().find(m=>m.speaker===persona.id),lastOwn=norm(own?.text);
 const task=ownCommitment(context,persona,conversation);
 const stance=actor.stress>68?'tense':actor.mood<35?'low':'steady';
 if(/segredo|secret|o que.*esconde/.test(last))return {text:choose(['Ainda não quero abrir essa parte da minha vida. Posso te contar como tenho lidado com o que está acontecendo aqui.','Há coisas que eu só conto quando escolho o momento e a pessoa. Hoje prefiro ficar no que já conseguimos conversar.'],key),intent:'boundary'};
 if(task&&/compromiss|combinad|entreg|prazo|termin|conclu|taref/.test(last))return {text:taskReply(task),intent:'status'};
 const followup=own&&(/como.*(chegar|conseguir|pretend|alcanc|fazer|vai|comec)|primeiro passo|por onde|e depois|na pratica|para isso|o que falta/.test(last));
 if(followup)return {text:`${/objetivo|quero|construir|lider|encontrar|criar|conseguir/.test(lastOwn)?'Para chegar nisso':'Para dar sequência ao que eu disse'}, meu primeiro passo seria ${plan.step}. Depois eu ${actor.traits.reasoning>85?'compararia o resultado com o que esperávamos':'mostraria o que consegui e ouviria quem vai ser afetado'}. ${plan.detail}`,intent:'plan'};
 if(/objetivo|desej|sonh|quer.*(vida|aqui)|o que.*busca/.test(last))return {text:`${sentence(persona.aspiration)}. ${choose([`Meu próximo passo seria ${plan.step}.`,`Ainda preciso transformar isso num passo que caiba no dia a dia. Para começar, eu tentaria ${plan.step}.`],key)}`,intent:'goal'};
 if(/medo|receio/.test(last))return {text:`${sentence(persona.fear)}. Não é algo que eu queira usar para decidir tudo, mas pesa quando preciso ${plan.step}.`,intent:'personal'};
 if(/como.*(esta|sente)|tudo bem|humor/.test(last))return {text:stance==='tense'?choose(['Estou com a cabeça cheia. Consigo conversar, mas prefiro ir direto a uma coisa de cada vez.','Estou sob pressão. Se eu parecer seco, é cansaço; não quero descontar isso em você.'],key):stance==='low'?choose(['Hoje estou mais quieto. Não tenho muita disposição para falar com todo mundo, mas podemos ficar um pouco aqui.','Estou meio para baixo. Uma conversa sem pressa já ajuda; não preciso resolver tudo agora.'],key):choose(['Estou bem o bastante para seguir o dia. Tenho coisas para acertar, mas também estou gostando de conhecer melhor as pessoas daqui.','Hoje a rotina está cabendo melhor. Ainda estou procurando um jeito de ter tempo para as minhas próprias coisas.'],key),intent:'personal'};
 if(/^(oi|ola|bom dia|boa tarde|boa noite|e ai)[!.? ]*$/.test(last))return {text:choose(['Oi. Como está sendo acompanhar esse começo de convivência?','Oi! Pode falar. Você queria conversar sobre alguma coisa em particular?','Olá. Hoje você veio falar do trabalho ou só puxar conversa?'],key),intent:'greet'};
 if(/obrigad|valeu|faz sentido|entendi|combinado|ate (mais|depois)|tchau/.test(last)&&last.length<100)return {text:choose(['Valeu por conversar. A gente pode retomar quando tiver algo novo.','Está bem. Prefiro deixar esse combinado claro e continuar o dia.','Tudo certo. Se alguma coisa mudar, podemos voltar a falar.'],key),intent:'close'};
 if(/quem|quando|onde|aconteceu|sabe|verdade|ouvi|contou/.test(last)&&previous.text.includes('?')){
  const fact=relevantFact(context,previous.text);
  return {text:fact?factReply(fact):choose(['Não tenho informação suficiente para afirmar isso. Prefiro conferir a origem a completar a história por conta própria.','Eu não conheço esse fato. Se você tiver um relato, podemos separar o que foi visto do que ainda é suposição.'],key),intent:'knowledge'};
 }
 if(/discord|nao acho|nao concord|mas |porem|nao funciona/.test(last))return {text:`Entendi a ressalva. ${plan.detail} Qual parte da proposta você mudaria primeiro?`,intent:'negotiate'};
 if(/por que|porque/.test(last)&&own)return {text:`Porque ${plan.concern} é justamente o que quero evitar. O que eu disse antes — “${shortQuote(own.text)}” — precisa passar por esse cuidado.`,intent:'explain'};
 if(previous.text.includes('?')){
  const kind=classifyTopic(previous.text);
  if(kind==='work'||kind==='home')return {text:`Eu começaria por ${plan.step}. Para mim, a condição é ${plan.check}. Isso ajudaria no que você está tentando resolver?`,intent:'propose'};
  return {text:choose([`Ainda estou pensando nisso. Pelo meu jeito de trabalhar, eu tentaria ${plan.step}. O que nessa ideia faz diferença para você?`,`Não tenho uma resposta pronta. O ponto que mais pesa para mim é ${plan.concern}. Você está olhando para a mesma preocupação?`],key),intent:'question'};
 }
 return {text:choose([`Você disse “${shortQuote(previous.text)}”. Consigo pensar num primeiro passo: ${plan.step}. É essa parte que você quer explorar?`,`Entendi o que você trouxe. ${plan.detail} Antes de responder por todo mundo, quero saber qual mudança você espera de mim.`],key),intent:'respond'};
}

export function localTurn({persona,actor,conversation,context,turnIndex}){
 const messages=conversation.messages||[],previous=messages.at(-1),count=Number.isInteger(turnIndex)?turnIndex:messages.length;
 const rawTopic=sentence(conversation.topic||'a convivência').slice(0,130),topic=/^[A-ZÁÉÍÓÚÇ]{2}/u.test(rawTopic)?rawTopic:lower(rawTopic),kind=classifyTopic(topic);
 const key=`${conversation.id}:${persona.id}:${topic}:${count}`,previousIntent=intentOf(previous);
 const plan={...(approaches[persona.id]||fallback)};
 if(hash(key)%3===0)plan.check=valuePriority(persona,key,plan.check);
 const recipients=context.turn?.recipients||conversation.participants.filter(id=>id!==persona.id);
 const partner=recipients[0],partnerName=context.conversation?.participants.find(p=>p.id===partner)?.name||'você';
 const relation=(context.relationships||[]).find(r=>r.id===partner),affinity=relation?.affinity??actor.relations?.[partner]??0,trust=relation?.trust??actor.trust?.[partner]??50;
 const tense=actor.stress>70||affinity<-20||trust<30,low=actor.mood<35;
 let result;
 if(previous?.speaker==='user')result=userTurn({persona,actor,conversation,context,previous,key,plan});
 else{
  const max=Math.max(4,Math.min(8,conversation.maxTurns||6)),lastTurn=count>=max-1,commitTurn=Math.max(2,max-2),task=ownCommitment(context,persona,conversation);
  if(lastTurn){
   const recentCommit=messages.findLast?.(m=>m.intent==='commit')||[...messages].reverse().find(m=>m.intent==='commit');
   const committedName=context.conversation?.participants.find(p=>p.id===recentCommit?.speaker)?.name;
   const text=recentCommit?`${committedName?first(committedName)+', ':''}${choose(['fica claro que essa primeira proposta está com você. Vamos retomar depois da entrega.','entendi o que você vai assumir. Podemos conferir juntos quando trouxer a proposta.'],key)}`:
     task?`${task.status==='breached'?'Precisamos rever o prazo':'Vamos acompanhar o que já está combinado'}. ${taskReply(task)}`:
     {work:'Vamos deixar essa primeira etapa registrada e retomar quando houver algo concreto para avaliar.',home:'Essa divisão é um começo. Podemos conversar com os outros antes de fechar a escala.',trust:tense?'Ainda discordamos de uma parte. Prefiro encerrar por agora e ver como fica nossa próxima decisão.':'Já entendi melhor o que importa para você. Vamos ver se conseguimos levar isso para a próxima decisão.',personal:choose(['Foi bom sair um pouco do assunto trabalho. Podemos continuar outro dia.','Gostei de ouvir isso. Vou voltar às minhas coisas; depois a gente continua.'],key)}[kind];
   result={text,intent:'close'};
  }else if(!previous){
   result={text:{work:choose([`Queria falar sobre ${topic}. Qual parte você acha que conseguimos testar primeiro?`,`Sobre ${topic}: o que precisa ficar pronto antes de pedirmos mais recursos?`],key),home:choose([`Vamos falar sobre ${topic}? O que está ficando para a mesma pessoa fazer todos os dias?`,`Queria combinar melhor ${topic}. Qual tarefa tem pesado mais para você?`],key),trust:choose([`Sobre ${topic}, em que ponto você acha que deixamos de nos entender?`,`Queria conversar sobre ${topic}. O que você precisa que eu leve em conta antes da próxima decisão?`],key),personal:choose([`Queria saber como você está vendo ${topic}. Tem alguma coisa boa que ficou meio perdida no meio dessa correria?`,`Sobre ${topic}: o que você gostaria de ter mais tempo para fazer aqui?`],key)}[kind],intent:'question'};
  }else if(count===commitTurn){
   if(task)result={text:taskReply(task),intent:'status'};
   else if(kind==='work')result={text:`Vou preparar ${plan.offer} sobre ${topic} e trazer para nossa próxima revisão. ${tense?'Quero deixar claro o que estou assumindo; o restante ainda precisa ser discutido.':'Assim temos uma primeira entrega para discutir, sem prometer pelo grupo inteiro.'}`,intent:'commit'};
   else if(kind==='home')result={text:choose([`Podemos começar por uma proposta de escala para ${topic}. Eu colocaria as tarefas no papel antes de atribuir o nome de alguém.`,`Para ${topic}, a divisão precisa ser negociada. Eu proporia trocar as tarefas a cada rodada, em vez de deixar sempre com quem se oferece.`],key),intent:'agree'};
   else if(kind==='trust')result={text:tense?'Eu ainda tenho uma ressalva, mas posso dizer isso diretamente a você, em vez de deixar os outros interpretarem por mim.':'Posso começar ouvindo sua objeção antes de fechar a decisão. Não preciso concordar com tudo para levar você a sério.',intent:'agree'};
   else result={text:choose([`${sentence(persona.aspiration)}. Às vezes esse objetivo toma espaço demais; foi bom falar de outra coisa um pouco.`,`Para mim, ${lower(plan.check)} faz diferença até fora do trabalho. É uma coisa pequena, mas muda meu jeito de entrar numa conversa.`],key),intent:'personal'};
  }else if(previousIntent==='commit'){
   result={text:choose([`Certo, essa parte fica com você. ${plan.detail}`,`Entendi o que você vai preparar. Na revisão, eu quero conferir ${plan.check}.`],key),intent:'acknowledge'};
  }else if(count===1){
   if(task&&/compromiss|prazo|entreg/.test(norm(topic)))result={text:taskReply(task),intent:'status'};
   else result={text:{work:`Eu começaria por ${plan.step}. ${plan.detail}`,home:choose([`Eu proporia listar as tarefas de ${topic} e fazer uma rodada de escolha. Assim dá para ver o que sobra sem assumir que alguém vai resolver.`,`Para ${topic}, prefiro uma divisão pequena por dia. Se tentarmos resolver a casa inteira numa conversa, vamos acabar desistindo.`],key),trust:tense?`Para mim, faltou ${plan.check}. Quando isso não aparece, eu receio ${plan.concern}.`:`Acho que a gente precisa de ${plan.check}. ${plan.detail}`,personal:low?'Tenho sentido falta de ficar um pouco quieto sem parecer que estou me afastando de todo mundo.':choose([`Queria reservar um tempo para ${lower(sentence(persona.aspiration))}. Também queria que isso não tomasse cada hora do dia.`,`Eu gostaria de ter um pouco de tempo sem uma tarefa esperando no fim. Você consegue desligar depois das reuniões?`],key)}[kind],intent:kind==='personal'?'personal':'propose'};
  }else if(previousIntent==='question'||previous.text.includes('?')){
   const question=norm(previous.text);
   if(/quem|responsavel/.test(question))result={text:actor.traits.assertiveness>65?`Eu consigo responder por uma primeira proposta. Só não quero decidir a parte dos outros sem consultar. ${plan.detail}`:`Posso ajudar com uma parte definida. Para ${topic}, eu tentaria ${plan.step}, com alguém para revisar comigo.`,intent:'propose'};
   else if(kind==='work'&&previousIntent==='concern')result={text:answerConcern(previous.text,plan,key),intent:'negotiate'};
   else if(kind==='work')result={text:choose([`O essencial, para mim, é ${plan.check}. Da proposta que você trouxe, eu manteria a primeira entrega e reduziria o que depende de outras pessoas.`,`Eu manteria ${plan.check} como critério. Antes de ampliar, prefiro conferir se esse primeiro teste realmente cabe na rotina.`],key),intent:'negotiate'};
   else if(kind==='home')result={text:choose([`O que mais pesa é descobrir a tarefa só quando ela já ficou para trás. Uma lista visível e uma troca de turnos ajudariam.`,`Eu começaria pelo que ninguém escolheu. Se sempre sobrar a mesma tarefa, precisamos dividir o esforço em vez de procurar um voluntário de novo.`],key),intent:'negotiate'};
   else if(kind==='trust')result={text:`O que peço é ${plan.check}. ${tense?'Ainda estou incomodado, então prefiro um acordo pequeno que dê para observar.':'Podemos testar isso na próxima decisão e conversar se não funcionar.'}`,intent:'negotiate'};
   else result={text:choose([`Nem sempre consigo desligar. Às vezes penso em ${lower(sentence(persona.aspiration))} até quando deveria descansar.`,`Eu queria ter mais espaço para fazer uma coisa sem precisar mostrar resultado. Ainda estou aprendendo a não transformar tudo em tarefa.`],key),intent:'personal'};
  }else if(count===2||previousIntent==='propose'){
   result={text:{work:`Tem uma parte da sua proposta que eu manteria: começar com algo que dê para revisar. Minha ressalva é ${plan.concern}. Como podemos reduzir esse risco?`,home:`A divisão ajuda, mas meu receio é ${plan.concern}. Podemos deixar espaço para alguém dizer que hoje não consegue?`,trust:`Entendi a sua preocupação. Do meu lado, ${plan.concern} pesa bastante. Qual atitude concreta mostraria que estamos mudando isso?`,personal:choose([`Faz sentido. ${low?'Hoje eu me contentaria com uma tarde mais tranquila.':'Às vezes basta ter com quem conversar sem uma pauta.'} Você também sente falta disso?`,`Eu não tinha pensado desse jeito. ${plan.detail} Talvez isso explique por que levo algumas conversas tão a sério.`],key)}[kind],intent:'concern'};
  }else{
   result={text:{work:`Podemos reduzir o primeiro teste e preservar ${plan.check}. Eu deixaria o restante para uma segunda rodada, depois de ver o resultado.`,home:`Dá para testar essa divisão por um dia. ${tense?'Se não couber para alguém, precisamos ajustar, sem transformar a dificuldade em cobrança.':'Depois podemos trocar as tarefas e ver se ficou mais equilibrado.'}`,trust:`Acho que o primeiro ajuste é ${plan.check}. ${tense?'Isso não resolve toda a discordância, mas é uma coisa que eu consigo observar.':'Podemos começar aí e mudar se percebermos que não ajuda.'}`,personal:choose([`Talvez a gente possa deixar esse assunto respirar um pouco. ${plan.detail}`,`Gostei desse ponto que você trouxe. Eu ainda estou tentando encontrar um ritmo que não seja só trabalho e reunião.`],key)}[kind],intent:'negotiate'};
  }
 }
 const used=new Set(messages.map(m=>norm(m.text)));
 let text=clean(result.text);
 // Equivalent stages in a long/direct thread may recur; select a substantive
 // alternative instead of simply decorating a repeated sentence with a prefix.
 if(used.has(norm(text))){
  const own=[...messages].reverse().find(m=>m.speaker===persona.id);
  const alternatives=[`Já expliquei meu primeiro plano. O que eu ainda preciso conferir é ${plan.check}. Se isso não estiver resolvido, prefiro reduzir o próximo passo.`,`Retomando o ponto anterior, eu mudaria uma coisa: começaria por ${plan.step}, antes de ampliar a proposta.`,`Minha preocupação continua sendo ${plan.concern}. ${plan.detail}`,`Esse ponto já apareceu na nossa conversa. Podemos encerrar por agora e voltar quando houver uma informação nova.`,own?`Sobre o que eu disse antes — “${shortQuote(own.text)}” —, ainda não tenho um resultado novo para acrescentar. Prefiro não inventar uma conclusão.`:`Preciso pensar melhor em ${topic} antes de acrescentar outra proposta.`];
  text=alternatives.find(t=>!used.has(norm(t)))||`Por enquanto, não tenho uma resposta nova sobre ${topic}. Podemos retomar depois.`;
 }
 // Name the partner occasionally, not on every line. The UI always supplies
 // exact recipients; this address is only a natural conversational cue.
 if(partner!=='user'&&first(partnerName)&&count===0&&hash(key)%3===0)text=`${first(partnerName)}, ${lower(text)}`;
 return {text:clean(text),intent:result.intent||'respond'};
}
