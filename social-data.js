// Shared canon is explicitly separate from private character biographies/secrets.
export const PREMISE='Vinte profissionais dividem a casa CÍVITA e uma empresa criativa. Têm noventa dias para apresentar uma iniciativa viável sem abrir mão de uma convivência justa. Ninguém precisa concordar com todos para pertencer.';
export const BACKSTORY=[
 {id:'arrival',text:'Na chegada, o grupo combinou que decisões sobre a casa seriam discutidas com os envolvidos, enquanto a empresa precisaria justificar gastos.',participants:'all',day:0},
 {id:'budget',text:'Na reunião de orçamento anterior à abertura da casa, Helena, Dante, Marina e Otávio reservaram recursos para um piloto e divergiram sobre quanto arriscar.',participants:['helena','dante','marina','otavio'],day:0},
 {id:'prototype',text:'Léo, Bianca, Íris e Gabriel trabalharam juntos num primeiro protótipo. A experiência aproximou o grupo, mas deixou em aberto quem poderia aprovar mudanças.',participants:['leo','bianca','iris','gabriel'],day:0},
 {id:'welcome',text:'Rafael, Sofia, Bruno e Clara organizaram a recepção e combinaram um espaço de escuta depois das reuniões de trabalho.',participants:['rafael','sofia','bruno','clara'],day:0}
];
export const INITIAL_CIRCLES=[
 {id:'circle-planning',name:'Mesa do piloto',type:'trabalho',members:['helena','dante','marina','otavio'],goal:'Preparar um piloto sustentável, com custos e responsabilidades claros.',reason:'Colaboração e divergências na reunião de orçamento.',backstoryId:'budget',roomId:'office'},
 {id:'circle-studio',name:'Oficina aberta',type:'interesse',members:['leo','bianca','iris','gabriel'],goal:'Experimentar ideias e mostrar um protótipo antes de pedir investimento.',reason:'Trabalho compartilhado no primeiro protótipo.',backstoryId:'prototype',roomId:'studio'},
 {id:'circle-care',name:'Roda de convivência',type:'afinidade',members:['rafael','sofia','bruno','clara'],goal:'Negociar a rotina doméstica e ouvir quem está ficando à margem.',reason:'Organização conjunta da recepção.',backstoryId:'welcome',roomId:'living'}
];
export const STORY_ARCS=[
 {id:'pilot',title:'O piloto de noventa dias',status:'open',question:'Como testar uma ideia sem comprometer o caixa da empresa?',relatedGroups:['circle-planning','circle-studio']},
 {id:'voice',title:'Quem participa das decisões?',status:'open',question:'Como equilibrar liderança, autonomia e o direito de discordar?',relatedGroups:['circle-care','circle-planning']},
 {id:'home',title:'Uma casa que funciona',status:'open',question:'Quem assume o trabalho cotidiano quando todos estão ocupados?',relatedGroups:['circle-care']}
];
