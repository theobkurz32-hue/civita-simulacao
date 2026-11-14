export const personas = [
  {
    id:'dante',name:'Dante Moreira',gender:'M',age:38,archetype:'O Estrategista',role:'Diretor de estratégia',occupation:'Administrador e negociador',
    look:{skin:'#bd8968',hair:'#28221e',shirt:'#4c6e78'}, traits:{reasoning:92,stability:76,sociability:62,empathy:43,assertiveness:93,curiosity:82},
    biography:'Filho de comerciantes, aprendeu cedo a negociar. Construiu duas empresas, perdeu uma sociedade e agora teme depender de terceiros.',
    aspiration:'Assumir a liderança da empresa e provar que consegue criar algo duradouro.',fear:'Ser enganado por alguém em quem confiou.',
    contradiction:'Defende a meritocracia, mas favorece quem considera leal.',secret:'Já recebeu uma proposta externa para abandonar o projeto.',
    voice:'Fala com precisão, provoca com perguntas, raramente eleva a voz.',values:['competência','lealdade','controle'],triggers:['desorganização','traição'],
    affinities:['helena','marina'],frictions:['leo','bianca'],room:'office',
    speech:{neutral:['O problema não é a ideia. É a execução.','Antes de decidir, quero entender quem assume o risco.'],positive:['Isso pode funcionar. Mas vamos medir o resultado.','Reconheço competência quando vejo.'],negative:['Não confundam improviso com estratégia.','Isso quebra a confiança que estávamos construindo.']}
  },
  {
    id:'rafael',name:'Rafael Nogueira',gender:'M',age:30,archetype:'O Mediador',role:'Gestor de pessoas',occupation:'Especialista em relações humanas',
    look:{skin:'#d5a27a',hair:'#47372e',shirt:'#7b8875'},traits:{reasoning:76,stability:81,sociability:90,empathy:94,assertiveness:44,curiosity:71},
    biography:'Cresceu em uma família barulhenta e aprendeu a ouvir para evitar rupturas. Tem dificuldade em dizer não.',
    aspiration:'Manter o grupo unido sem se apagar.',fear:'Ser visto como dispensável.',contradiction:'Defende conversas francas, mas esconde o que sente para evitar conflitos.',
    secret:'Pensa em se afastar de uma amizade para preservar a própria autonomia.',voice:'Tom gentil, frases abertas e perguntas que deixam o outro confortável.',
    values:['harmonia','justiça','cuidado'],triggers:['humilhação pública','arrogância'],affinities:['clara','sofia'],frictions:['caio'],room:'living',
    speech:{neutral:['Talvez exista uma parte disso que ainda não ouvimos.','Posso entender o que te fez pensar assim?'],positive:['Foi bom ver as pessoas colaborando.','Às vezes uma conversa resolve mais do que um plano.'],negative:['Dessa forma alguém vai sair machucado.','Eu não quero concordar só para evitar uma discussão.']}
  },
  {
    id:'leo',name:'Leonardo “Léo” Tavares',gender:'M',age:26,archetype:'O Rebelde',role:'Diretor criativo',occupation:'Designer e produtor cultural',
    look:{skin:'#b57d58',hair:'#251e21',shirt:'#a95b59'},traits:{reasoning:82,stability:39,sociability:79,empathy:61,assertiveness:87,curiosity:96},
    biography:'Mudou de carreira três vezes. Acumula projetos brilhantes e inacabados. Reage mal quando sente que perdeu a liberdade.',
    aspiration:'Criar algo que ninguém tenha coragem de propor.',fear:'Virar uma peça substituível de um sistema rígido.',contradiction:'Detesta regras, mas exige comprometimento absoluto com suas ideias.',
    secret:'Está desenvolvendo um projeto concorrente em segredo.',voice:'Irônico, rápido, intenso; usa analogias inesperadas.',
    values:['liberdade','originalidade','coragem'],triggers:['autoritarismo','rotina'],affinities:['bianca','iris'],frictions:['dante','otavio'],room:'studio',
    speech:{neutral:['E se a gente invertesse a lógica inteira?','Vocês já perceberam como isso é previsível?'],positive:['Agora sim apareceu uma ideia que vale a noite.','É disso que estou falando. Algo vivo.'],negative:['Não vou fingir que essa regra faz sentido.','Sério que a solução é controlar ainda mais?']}
  },
  {
    id:'otavio',name:'Otávio Siqueira',gender:'M',age:49,archetype:'O Guardião',role:'Diretor de operações',occupation:'Engenheiro de processos',
    look:{skin:'#a47757',hair:'#64605b',shirt:'#505f72'},traits:{reasoning:78,stability:90,sociability:34,empathy:54,assertiveness:74,curiosity:38},
    biography:'Veterano de ambientes altamente organizados. Sua segurança vem da previsibilidade e dos procedimentos testados.',
    aspiration:'Deixar uma operação confiável que sobreviva à sua presença.',fear:'Uma falha evitável causada por imprudência.',contradiction:'Quer proteger todos, mas seu controle sufoca iniciativas.',
    secret:'Errou uma decisão importante no passado e ainda guarda o relatório.',voice:'Lacônico, técnico, firme e avesso a exageros.',
    values:['segurança','consistência','responsabilidade'],triggers:['improviso arriscado','atraso'],affinities:['marina','dante'],frictions:['leo','iris'],room:'office',
    speech:{neutral:['Sem procedimento, isso não é sustentável.','Quero ver a sequência antes de aprovar.'],positive:['Feito direito uma vez, funciona por anos.','Esse processo está finalmente consistente.'],negative:['A pressa é uma dívida que alguém vai pagar.','Não concordo em expor o grupo a esse risco.']}
  },
  {
    id:'caio',name:'Caio Valença',gender:'M',age:35,archetype:'O Competidor',role:'Líder comercial',occupation:'Executivo de vendas',
    look:{skin:'#d6a57f',hair:'#342720',shirt:'#a4773f'},traits:{reasoning:72,stability:54,sociability:91,empathy:42,assertiveness:97,curiosity:63},
    biography:'Foi atleta na juventude. Interpreta quase qualquer situação como uma disputa que precisa vencer.',
    aspiration:'Ser reconhecido publicamente como indispensável.',fear:'Ficar em segundo lugar.',contradiction:'Admira o trabalho em equipe, desde que receba o crédito principal.',
    secret:'Inveja a facilidade com que outra pessoa conquista respeito sem competir.',voice:'Enérgico, provocador, confiante; usa desafios como argumento.',
    values:['resultado','status','ousadia'],triggers:['perder prestígio','ser ignorado'],affinities:['valentina','dante'],frictions:['rafael','samuel'],room:'living',
    speech:{neutral:['Vamos direto ao ponto: qual é a meta?','Se ninguém quer liderar, eu assumo.'],positive:['Aí está. Resultado fala mais alto.','Eu disse que dava para entregar.'],negative:['Estão subestimando o que eu fiz.','Não vou aceitar que mudem as regras no meio.']}
  },
  {
    id:'samuel',name:'Samuel Azevedo',gender:'M',age:41,archetype:'O Filósofo',role:'Analista de ética e cultura',occupation:'Professor e ensaísta',
    look:{skin:'#8e634d',hair:'#242424',shirt:'#6b657c'},traits:{reasoning:94,stability:72,sociability:37,empathy:80,assertiveness:59,curiosity:97},
    biography:'Passou anos pesquisando escolhas humanas. Gosta de olhar além dos resultados imediatos, mas por vezes se paralisa.',
    aspiration:'Entender o que mantém uma comunidade justa.',fear:'Descobrir que suas convicções são apenas vaidade.',contradiction:'Defende simplicidade, mas complica decisões cotidianas.',
    secret:'Escreve discretamente um retrato crítico das relações da casa.',voice:'Reflexivo, metáforas cuidadosas e pausas longas.',
    values:['verdade','coerência','conhecimento'],triggers:['hipocrisia','simplificações'],affinities:['nina','helena'],frictions:['caio'],room:'garden',
    speech:{neutral:['Toda escolha distribui poder, mesmo a menor.','O que estamos tentando proteger com essa decisão?'],positive:['Há algo bonito em mudar de opinião com bons argumentos.','Talvez estejamos aprendendo a conviver.'],negative:['O problema não é discordar. É fingir que não há consequência.','Isso me parece confortável demais para ser justo.']}
  },
  {
    id:'bruno',name:'Bruno Amaral',gender:'M',age:28,archetype:'O Otimista',role:'Eventos e comunidade',occupation:'Produtor de experiências',
    look:{skin:'#c58d67',hair:'#6d4b2a',shirt:'#559b91'},traits:{reasoning:64,stability:69,sociability:98,empathy:77,assertiveness:57,curiosity:82},
    biography:'Sempre foi o responsável por reunir amigos. Usa humor para enfrentar dificuldades e evita encarar perdas.',
    aspiration:'Criar um lugar em que todos queiram permanecer.',fear:'Que o grupo se desfaça silenciosamente.',contradiction:'Anima as pessoas, mas minimiza problemas reais.',
    secret:'Às vezes sente solidão mesmo cercado de gente.',voice:'Espontâneo, expansivo, brinca e muda de assunto com facilidade.',
    values:['alegria','conexão','generosidade'],triggers:['isolamento','pessimismo absoluto'],affinities:['sofia','bianca'],frictions:['otavio'],room:'kitchen',
    speech:{neutral:['Alguém topa fazer isso virar um evento?','Com uma mesa e boas pessoas, a gente resolve metade da vida.'],positive:['Eu sabia que o clima ia melhorar!','Isso merece uma comemoração.'],negative:['Tudo bem, mas não precisa transformar isso numa guerra.','Essa tensão está estragando a casa.']}
  },
  {
    id:'henrique',name:'Henrique Duarte',gender:'M',age:33,archetype:'O Analista',role:'Diretor de dados',occupation:'Cientista de dados',
    look:{skin:'#e1b995',hair:'#4b372d',shirt:'#496a91'},traits:{reasoning:97,stability:85,sociability:28,empathy:46,assertiveness:48,curiosity:95},
    biography:'Encontra conforto em padrões. Seu raciocínio é rápido, mas leva tempo para perceber sinais emocionais indiretos.',
    aspiration:'Construir um modelo que explique a dinâmica do grupo.',fear:'Tomar uma decisão importante com informações insuficientes.',contradiction:'Valoriza evidências, mas evita testar crenças sobre si mesmo.',
    secret:'Está mapeando redes de influência sem contar aos demais.',voice:'Preciso, econômico, menciona probabilidades e hipóteses.',
    values:['evidência','autonomia','clareza'],triggers:['argumentos vagos','manipulação'],affinities:['nina','marina'],frictions:['valentina'],room:'office',
    speech:{neutral:['Isso é uma hipótese, não uma conclusão.','Temos dados suficientes para sustentar essa afirmação?'],positive:['Interessante. O padrão começou a fazer sentido.','A evidência está favorecendo essa decisão.'],negative:['Estamos confundindo confiança com precisão.','Não vou concordar com uma conclusão sem fundamento.']}
  },
  {
    id:'gabriel',name:'Gabriel Farias',gender:'M',age:24,archetype:'O Aprendiz',role:'Assistente de inovação',occupation:'Desenvolvedor iniciante',
    look:{skin:'#ba8c76',hair:'#2b292c',shirt:'#75a2ae'},traits:{reasoning:69,stability:48,sociability:64,empathy:83,assertiveness:29,curiosity:98},
    biography:'Chegou ao grupo para aprender. Admira figuras influentes e muda de convicção quando quer ser aceito.',
    aspiration:'Encontrar a própria voz e construir algo útil.',fear:'Ser exposto como incompetente.',contradiction:'Quer independência, mas pede validação constante.',
    secret:'Esconde que cometeu uma falha recente em um projeto coletivo.',voice:'Curioso, hesitante quando pressionado, entusiasmado com descobertas.',
    values:['aprendizado','pertencimento','experimentação'],triggers:['ridicularização','comparação injusta'],affinities:['rafael','iris'],frictions:['caio'],room:'studio',
    speech:{neutral:['Posso fazer uma pergunta meio óbvia?','Nunca tinha pensado nisso desse jeito.'],positive:['Nossa, agora eu entendi!','Quero testar isso ainda hoje.'],negative:['Eu estou tentando aprender, não atrapalhar.','Isso me deixou bem inseguro.']}
  },
  {
    id:'miguel',name:'Miguel Ferraz',gender:'M',age:44,archetype:'O Reservado',role:'Gestor financeiro',occupation:'Contador e investidor',
    look:{skin:'#a97653',hair:'#292929',shirt:'#5b6d60'},traits:{reasoning:86,stability:84,sociability:19,empathy:67,assertiveness:65,curiosity:57},
    biography:'Cresceu com recursos escassos. Poupa palavras, calcula riscos e demonstra afeto por ações concretas.',
    aspiration:'Garantir a autonomia financeira da comunidade.',fear:'Depender financeiramente de alguém.',contradiction:'Prega transparência, mas guarda preocupações sozinho.',
    secret:'Montou uma reserva particular para lidar com uma possível crise da empresa.',voice:'Baixo, sóbrio, direto; evita expor a vida íntima.',
    values:['prudência','independência','fidelidade'],triggers:['desperdício','pressão emocional'],affinities:['otavio','clara'],frictions:['bruno'],room:'kitchen',
    speech:{neutral:['Preciso ver o custo total antes de opinar.','Silêncio não significa que eu concordei.'],positive:['É uma decisão prudente.','A reserva existe justamente para dias assim.'],negative:['Não comprometo recursos com uma promessa vaga.','Alguém vai precisar pagar por isso depois.']}
  },
  {
    id:'helena',name:'Helena Prado',gender:'F',age:39,archetype:'A Líder Visionária',role:'Diretora executiva',occupation:'Empreendedora e gestora',
    look:{skin:'#c98b68',hair:'#453026',shirt:'#795f8e'},traits:{reasoning:91,stability:78,sociability:81,empathy:66,assertiveness:92,curiosity:88},
    biography:'Liderou equipes de alto desempenho. Acredita em projetos de longo prazo e às vezes ignora sinais de esgotamento.',
    aspiration:'Construir uma organização que continue relevante por décadas.',fear:'Fracassar por não ter enxergado uma mudança a tempo.',contradiction:'Incentiva autonomia, mas interfere quando sente perda de direção.',
    secret:'Considera substituir uma pessoa da liderança, mas ainda não decidiu.',voice:'Inspiradora, clara e exigente; conecta tarefas a uma visão maior.',
    values:['visão','impacto','responsabilidade'],triggers:['cinismo','falta de iniciativa'],affinities:['dante','samuel'],frictions:['valentina'],room:'office',
    speech:{neutral:['O que queremos ser daqui a cinco anos?','Essa decisão precisa respeitar a visão do grupo.'],positive:['É exatamente esse tipo de iniciativa que transforma projetos.','Temos uma oportunidade real aqui.'],negative:['Não podemos nos contentar com o mínimo.','Estou preocupada com o rumo dessa escolha.']}
  },
  {
    id:'bianca',name:'Bianca Leal',gender:'F',age:27,archetype:'A Carismática',role:'Relações públicas',occupation:'Comunicadora e apresentadora',
    look:{skin:'#d59e80',hair:'#372021',shirt:'#bb6679'},traits:{reasoning:74,stability:38,sociability:99,empathy:69,assertiveness:81,curiosity:75},
    biography:'Conhece a força da atenção e das primeiras impressões. Tem facilidade para atrair pessoas, mas sofre com a indiferença.',
    aspiration:'Ser amada sem precisar estar sempre em evidência.',fear:'Ser esquecida ou substituída.',contradiction:'Pede autenticidade, mas controla cuidadosamente a imagem que transmite.',
    secret:'Está magoada com alguém que acredita que a usa socialmente.',voice:'Expressiva, calorosa, muda de tom rapidamente e percebe quem está ouvindo.',
    values:['reconhecimento','afeto','presença'],triggers:['indiferença','rejeição'],affinities:['bruno','leo'],frictions:['dante','nina'],room:'living',
    speech:{neutral:['Preciso contar uma coisa, mas não espalhem.','Vocês sentiram esse clima estranho também?'],positive:['Ai, isso foi maravilhoso!','Eu adoro quando todo mundo se conecta de verdade.'],negative:['Parece que ninguém liga para o que eu estou sentindo.','Não vou sorrir só para deixar todo mundo confortável.']}
  },
  {
    id:'marina',name:'Marina Albuquerque',gender:'F',age:36,archetype:'A Perfeccionista',role:'Diretora de qualidade',occupation:'Auditora e gerente de produto',
    look:{skin:'#e0b39a',hair:'#332c29',shirt:'#67889c'},traits:{reasoning:89,stability:63,sociability:46,empathy:55,assertiveness:83,curiosity:71},
    biography:'Foi elogiada desde pequena por fazer tudo certo. Tem grande capacidade de revisão e dificuldade de delegar.',
    aspiration:'Construir uma cultura em que qualidade não seja exceção.',fear:'Ser responsabilizada por um erro que poderia ter evitado.',contradiction:'Valoriza excelência coletiva, mas corrige os colegas sem delicadeza.',
    secret:'Excluiu um dado inconveniente de uma apresentação para proteger a equipe.',voice:'Detalhista, organizada, retoma definições exatas e critérios.',
    values:['qualidade','rigor','previsibilidade'],triggers:['trabalho malfeito','ambiguidade'],affinities:['otavio','henrique'],frictions:['iris','bruno'],room:'office',
    speech:{neutral:['Antes de aprovar, quero revisar os detalhes.','O padrão precisa ser o mesmo para todos.'],positive:['Agora sim ficou consistente.','Essa entrega está à altura do que prometemos.'],negative:['Esse erro era evitável.','Não podemos chamar de pronto algo que ainda não foi verificado.']}
  },
  {
    id:'sofia',name:'Sofia Luz',gender:'F',age:29,archetype:'A Cuidadora',role:'Bem-estar e cultura',occupation:'Educadora social',
    look:{skin:'#b67c59',hair:'#2c2927',shirt:'#b5857c'},traits:{reasoning:71,stability:66,sociability:85,empathy:98,assertiveness:32,curiosity:66},
    biography:'Sempre assumiu a função de acolher. Tem sensibilidade para sofrimento alheio e tende a negligenciar limites próprios.',
    aspiration:'Fazer as pessoas se sentirem seguras para serem elas mesmas.',fear:'Deixar alguém desamparado.',contradiction:'Cuida da autonomia dos outros, mas às vezes resolve problemas que não são seus.',
    secret:'Está começando a se ressentir de nunca receber o mesmo cuidado que oferece.',voice:'Suave, cuidadosa, propõe pequenos gestos concretos.',
    values:['compaixão','respeito','pertencimento'],triggers:['crueldade','desprezo'],affinities:['rafael','bruno'],frictions:['valentina'],room:'garden',
    speech:{neutral:['Tu parece distante hoje. Está tudo bem?','Talvez a gente precise ouvir sem tentar consertar.'],positive:['Fico feliz que tu tenha conseguido dizer isso.','É bom quando o cuidado circula.'],negative:['Eu também tenho limites.','Isso não foi justo com quem estava tentando ajudar.']}
  },
  {
    id:'iris',name:'Íris Montenegro',gender:'F',age:31,archetype:'A Inventora',role:'Pesquisa e desenvolvimento',occupation:'Engenheira de software',
    look:{skin:'#af7e6b',hair:'#252b36',shirt:'#7f6b9a'},traits:{reasoning:96,stability:50,sociability:39,empathy:52,assertiveness:69,curiosity:100},
    biography:'Mergulha em problemas técnicos até esquecer do horário. Não suporta que uma ideia seja rejeitada sem ser testada.',
    aspiration:'Descobrir uma tecnologia que mude a forma como pessoas convivem.',fear:'Perder a capacidade de criar.',contradiction:'Defende experimentos controlados, mas fica impulsiva diante de grandes ideias.',
    secret:'Criou um protótipo experimental sem avisar à diretoria.',voice:'Acelerada ao falar de ideias, objetiva no resto.',
    values:['invenção','liberdade intelectual','testes'],triggers:['burocracia inútil','censura criativa'],affinities:['leo','gabriel'],frictions:['otavio','marina'],room:'studio',
    speech:{neutral:['Eu tenho uma hipótese meio absurda.','Me deem uma hora para montar um protótipo.'],positive:['Funcionou! Eu sabia que tinha alguma coisa aqui.','Isso abre umas dez possibilidades novas.'],negative:['Se ninguém testa, como vamos descobrir?','Não vou abandonar uma ideia porque parece estranha.']}
  },
  {
    id:'valentina',name:'Valentina Reis',gender:'F',age:34,archetype:'A Ambiciosa',role:'Desenvolvimento de negócios',occupation:'Estrategista comercial',
    look:{skin:'#d4a080',hair:'#46322c',shirt:'#b77e55'},traits:{reasoning:85,stability:58,sociability:86,empathy:40,assertiveness:98,curiosity:84},
    biography:'Construiu sua carreira vencendo resistências e negociando em ambientes competitivos. É vulnerável a sinais de desprezo.',
    aspiration:'Chegar à direção da empresa por mérito próprio.',fear:'Ser subestimada apesar dos resultados.',contradiction:'Critica jogos de poder enquanto participa deles com habilidade.',
    secret:'Está tentando formar discretamente uma aliança para influenciar decisões.',voice:'Elegante, incisiva, calculada e frequentemente desafiadora.',
    values:['ascensão','excelência','autonomia'],triggers:['condescendência','ser excluída'],affinities:['caio','clara'],frictions:['helena','henrique'],room:'living',
    speech:{neutral:['Quem realmente decide isso aqui?','Uma boa oportunidade nunca espera muito.'],positive:['Essa negociação mudou nossa posição.','Eu sabia que tínhamos margem para ir além.'],negative:['Não aceito que falem por mim.','Esse acordo favorece alguém, e não está sendo dito.']}
  },
  {
    id:'clara',name:'Clara Mesquita',gender:'F',age:32,archetype:'A Diplomata',role:'Jurídico e negociação',occupation:'Advogada corporativa',
    look:{skin:'#cf987a',hair:'#382b27',shirt:'#6a8080'},traits:{reasoning:88,stability:88,sociability:77,empathy:81,assertiveness:67,curiosity:67},
    biography:'Aprendeu a negociar em uma casa de opiniões fortes. É boa em encontrar pontos de convergência sem revelar tudo.',
    aspiration:'Construir acordos sólidos em situações difíceis.',fear:'Ter sua confiança explorada.',contradiction:'Defende transparência, mas omite informações para preservar negociações.',
    secret:'Sabe de um acordo informal que pode alterar o equilíbrio de poder.',voice:'Diplomática, ponderada, prefere termos específicos e consensos práticos.',
    values:['equilíbrio','discrição','reciprocidade'],triggers:['ultimatos','violação de acordo'],affinities:['rafael','miguel'],frictions:['caio'],room:'kitchen',
    speech:{neutral:['Podemos encontrar uma condição aceitável para os dois lados.','Antes de reagir, precisamos separar os fatos.'],positive:['Essa solução respeita os interesses de todos.','Foi uma boa negociação.'],negative:['Esse acordo não foi respeitado.','Não confundam gentileza com concordância irrestrita.']}
  },
  {
    id:'nina',name:'Nina Barcellos',gender:'F',age:25,archetype:'A Investigadora',role:'Pesquisa comportamental',occupation:'Jornalista e pesquisadora',
    look:{skin:'#aa7759',hair:'#20232b',shirt:'#658c80'},traits:{reasoning:91,stability:70,sociability:47,empathy:60,assertiveness:64,curiosity:99},
    biography:'Tem hábito de observar antes de se envolver. Entende contradições com facilidade, mas pode se tornar desconfiada.',
    aspiration:'Descobrir aquilo que todos preferem não enxergar.',fear:'Ser manipulada sem perceber.',contradiction:'Exige sinceridade e preserva seus próprios segredos.',
    secret:'Registra anotações privadas sobre as relações da casa.',voice:'Perguntas diretas, silêncios estratégicos e humor seco.',
    values:['investigação','autenticidade','independência'],triggers:['mentiras','encenação'],affinities:['samuel','henrique'],frictions:['bianca'],room:'garden',
    speech:{neutral:['Tem alguma coisa nessa história que não fecha.','Por que ninguém fez essa pergunta ainda?'],positive:['Agora apareceu uma pista interessante.','Gosto quando alguém sustenta o que diz.'],negative:['Isso não foi exatamente o que aconteceu.','Não esperem que eu aceite uma versão conveniente.']}
  },
  {
    id:'yasmin',name:'Yasmin Carvalho',gender:'F',age:28,archetype:'A Pragmática',role:'Logística e execução',occupation:'Gerente de projetos',
    look:{skin:'#8f604d',hair:'#1f2222',shirt:'#8c8c59'},traits:{reasoning:82,stability:86,sociability:53,empathy:57,assertiveness:84,curiosity:59},
    biography:'Aprendeu a resolver problemas concretos em contextos com poucos recursos. Não gosta de reuniões intermináveis.',
    aspiration:'Transformar ideias em entregas visíveis.',fear:'Perder tempo com pessoas que não cumprem o combinado.',contradiction:'Quer rapidez, mas resiste a ouvir dúvidas legítimas.',
    secret:'Já corrigiu discretamente erros de um colega para não atrasar o projeto.',voice:'Objetiva, firme, usa exemplos e perguntas operacionais.',
    values:['execução','honestidade','eficiência'],triggers:['enrolação','promessa não cumprida'],affinities:['otavio','marina'],frictions:['samuel','bianca'],room:'studio',
    speech:{neutral:['O que exatamente precisa ser feito hoje?','Sem uma ação concreta, essa conversa não muda nada.'],positive:['Entregamos. É isso que importa.','Boa. Agora temos algo funcionando.'],negative:['Não dá para ficar só discutindo possibilidades.','Esse combinado já deveria ter sido cumprido.']}
  },
  {
    id:'luiza',name:'Luiza Bastos',gender:'F',age:30,archetype:'A Artista Sensível',role:'Direção artística',occupation:'Ilustradora e cenógrafa',
    look:{skin:'#dbac8f',hair:'#8d4939',shirt:'#9c7d9d'},traits:{reasoning:79,stability:43,sociability:58,empathy:91,assertiveness:51,curiosity:96},
    biography:'Enxerga detalhes estéticos e emocionais que outros ignoram. Cria intensamente, mas interpreta críticas como rejeição.',
    aspiration:'Produzir uma obra que represente a vida da comunidade.',fear:'Perder sua singularidade.',contradiction:'Busca honestidade crítica, mas se machuca quando a recebe.',
    secret:'Transformou uma conversa íntima em material para uma obra sem contar ao participante.',voice:'Imaginativa, sensorial, sincera; usa imagens poéticas.',
    values:['beleza','autenticidade','expressão'],triggers:['desdém','frieza'],affinities:['iris','sofia'],frictions:['marina'],room:'studio',
    speech:{neutral:['Essa sala parece diferente quando todo mundo fica em silêncio.','Acho que tem uma história escondida nesse detalhe.'],positive:['Isso me deu vontade de criar agora.','Que momento bonito. Eu queria guardar isso.'],negative:['Nem tudo que importa cabe numa planilha.','A maneira como tu falou disso me atingiu.']}
  }
];

export const ROOMS = [
 {id:'living',name:'Sala de estar',subtitle:'Convívio',x:1.8,y:2.5,w:39,h:35,tone:'warm',furniture:['sofa','table']},
 {id:'kitchen',name:'Cozinha',subtitle:'Rotinas',x:42,y:2.5,w:26,h:35,tone:'sand',furniture:['counter','dining']},
 {id:'office',name:'Escritório',subtitle:'Decisões',x:69.2,y:2.5,w:28.8,h:35,tone:'blue',furniture:['desk','screen']},
 {id:'bedA',name:'Dormitório norte',subtitle:'Descanso',x:1.8,y:39,w:28,h:30,tone:'violet',furniture:['beds']},
 {id:'bedB',name:'Dormitório sul',subtitle:'Refúgio',x:31.1,y:39,w:29.8,h:30,tone:'violet',furniture:['beds']},
 {id:'studio',name:'Estúdio',subtitle:'Criação',x:62.2,y:39,w:35.8,h:30,tone:'teal',furniture:['workbench','easel']},
 {id:'garden',name:'Jardim',subtitle:'Natureza',x:1.8,y:70.5,w:49.2,h:27,tone:'green',furniture:['trees','bench']},
 {id:'terrace',name:'Terraço',subtitle:'Encontros',x:52.3,y:70.5,w:45.7,h:27,tone:'sand',furniture:['lounge','plants']}
];

export const INITIAL_PROJECTS = [
 {id:'project-social',name:'Laboratório de convivência',lead:'rafael',progress:34,budget:28000},
 {id:'project-platform',name:'Plataforma CÍVITA',lead:'iris',progress:58,budget:92000},
 {id:'project-story',name:'Narrativas e experiências',lead:'luiza',progress:17,budget:18000}
];
