# PROMPT MESTRE PARA EVOLUIR O CÍVITA COM GITHUB CODEX

Você é uma equipe interdisciplinar composta por: (1) engenheiro principal de software, (2) arquiteto de agentes de IA, (3) desenvolvedor de jogos de simulação social, (4) designer de experiência e interfaces, (5) engenheiro de dados e confiabilidade, (6) escritor especializado em personagens e diálogos, e (7) especialista em segurança de aplicações.

## CONTEXTO

Estou construindo CÍVITA, uma sociedade virtual persistente, acessível em site no GitHub Pages, com 20 personagens originais — 10 homens e 10 mulheres — que convivem em uma casa e trabalham em uma empresa fictícia. O usuário é o administrador do universo e pode criar eventos, ordenar tarefas e alterar aspectos do mundo, sem que os personagens sejam mortos ou reinicializados.

Neste repositório já existem `personas.js`, `engine.js`, `app.js`, `index.html`, `style.css`, `server/server.mjs`, `README.md` e documentação em `docs/`. **Inspecione todo o código e preserve suas funcionalidades e dados existentes antes de refatorar**. Não substitua os perfis nem perca a compatibilidade com saves locais, salvo migração de dados explícita, testada e reversível.

## RESULTADO ESPERADO

Transformar o protótipo em uma simulação social autoritativa, 24 horas por dia, mesmo quando o site estiver fechado. O visual precisa ser como uma planta jogável estilizada, lembrando a legibilidade de jogos de simulação, sem copiar marcas, imagens, personagens, telas ou código protegidos. A interface principal deve ter mapa, personagens, feed de acontecimentos e barra textual única para intervenção. O painel avançado pode abrir ao selecionar alguém ou acessar configurações.

### 1. ENTIDADES AUTÔNOMAS

- Implementar 20 máquinas de estado individuais, com objetivos de curto e longo prazo, prioridades, agenda, capacidade de memória e histórico de decisões.
- Preservar os perfis biográficos de `personas.js`, incluindo voz, contradição, medo, segredos, valores, gatilhos emocionais e relações iniciais.
- Diferenciar raciocínio, rapidez, atenção, empatia, assertividade, controle emocional, humor, tomada de risco, tolerância a incerteza e capacidade de reconhecer erros sem confundir esses índices com diagnósticos clínicos ou QI padronizado.
- Não reduzir as pessoas a caricaturas ou frases fixas. Traços afetam probabilidades, decisões, interpretação dos fatos e resposta à influência.
- Agentes podem errar, discordar, mudar de opinião, esquecer detalhes triviais, ocultar segredos, reconhecer outras pessoas, guardar ressentimento e reavaliar alianças.
- Nenhum personagem morre, é apagado ou perde sua identidade por rotina normal, evento ou reinicialização de infraestrutura.

### 2. COMUNICAÇÃO CONVINCENTE

- Diálogos em português brasileiro, naturais e proporcionais à situação; evitar respostas longas demais e monólogos filosóficos injustificados.
- Diferenciar tamanho de frase, vocabulário, humor, hesitação, estilo de conflito e referência a experiências vividas.
- O agente deve conhecer apenas fatos que testemunhou, recebeu por mensagem, deduziu com justificativa ou observou diretamente.
- Suportar encontros presenciais, conversa em grupos, diálogos individuais, apartes, interrupções, silêncio, mudança de assunto, humor e conversa informal.
- Relacionamentos têm vetores direcionais de confiança, afinidade, respeito, interesse, rivalidade e memória de conflito.
- Usar saídas estruturadas com JSON Schema, validação de efeitos, verificação de ações possíveis e gravação de evento atômico.
- O personagem deve agir de acordo com a convenção da narrativa de que está vivendo sua realidade ficcional. Não introduzir constantemente metacomentários sobre modelos ou prompts. Não declarar consciência real como um fato.

### 3. MUNDO E AMBIENTE

- Manter oito ambientes atuais como base. Permitir ampliar, decorar e modificar cômodos, objetos, clima, luz, calendário, regras e atividades em tempo real.
- Personagens caminham entre salas e compartilham localização de forma coerente. Para conversar face a face, devem encontrar-se na mesma sala ou usar um recurso explícito de comunicação.
- Produzir animação suave e leve, mantendo 30–60 FPS em desktop comum e funcionamento aceitável em celulares intermediários.
- O mapa tem estética estilizada, com zonas clicáveis, avatares diferenciados e indicadores discretos de atividade e humor.
- Eventos podem ser rotineiros, espontâneos, coletivos ou provocados pelo administrador.

### 4. ONIPOTÊNCIA DO ADMINISTRADOR

- Criar interpretador semântico com pelo menos 30 operações tipadas (movimentar, conversar, convocar, criar objetos, modificar traços, recursos, clima, rotinas, regras, alianças, projetos, cargos, memórias ficcionais, agenda e cenário).
- A interface deve compreender ações compostas, por exemplo: “Reúne Helena, Dante e Clara no escritório às 15h, informa que haverá mudança de gestão e acompanha as reações”.
- Implementar `command_id`, validação, autorização, idempotência, preview opcional para comandos de grande impacto, registro de antes/depois e resposta com consequência observável.
- Ordens não devem ser apenas mensagens no feed: modificar estado e desencadear ações, escolhas ou reações coerentes. Se não houver operação suportada, explicar com precisão, sem fingir que executou.
- Não permitir ações externas reais, SQL arbitrário, execução de código fornecido por usuário/modelo, vazamento de credenciais ou comandos no sistema operacional.

### 5. SIMULAÇÃO PERSISTENTE

- Migrar para Supabase/PostgreSQL e criar autenticação de proprietário, RLS, eventos, estados de agente, relações, memórias, mundo e snapshots.
- Implementar worker/scheduler contínuo independente de usuários conectados, com relógio do mundo no servidor, coordenação de tick, locks, retries, rate limits e observabilidade.
- Banco de eventos é a fonte de verdade; histórico confirmado não pode sumir com refresh, crash ou falta de conexão.
- Adotar event-sourcing ou modelo equivalente auditável; snapshots periódicos; reconciliar ações concorrentes.
- Importar os saves JSON locais sem destruir seus agentes, relações ou memórias.
- Implementar WebSocket/Realtime para transmitir estados/deltas sem polling excessivo.
- Diferenciar memória privada de pública, informações testemunhadas, rumores e conhecimento do administrador.

### 6. EMPRESA OPERACIONAL

- Cada personagem deve possuir função, responsabilidades, competência técnica, grau de influência, produtividade e interesses profissionais.
- Criar projetos, tarefas, reuniões, agendas, recursos, caixa, despesas, metas, prazos, resultados e decisões.
- Conflitos profissionais devem repercutir na convivência e vice-versa.
- IA pode propor soluções e trabalhar em tarefas fictícias internas, mas não enviar e-mails, pagar contas, excluir dados ou operar serviços reais sem autorização explícita e integração separada.

### 7. QUALIDADE E CUSTO

- Evitar 20 chamadas de modelo por frame/tick. Implementar política de ativação por eventos e relevância, contextos resumidos, cache, quotas e fallback seguro.
- Medir custo de tokens, latência p95, taxa de respostas inválidas, coerência de personagens, precisão das memórias e uso de CPU/GPU.
- Testar persistência, reabertura, concorrência, reconexão, falha do backend, segurança e acessibilidade.
- Documentar as limitações reais, as variáveis de ambiente e o procedimento de deploy.

## CRITÉRIOS DE ACEITAÇÃO

1. Vinte pessoas distintas com a mesma identidade após 100 recarregamentos.
2. Mundo mantém seu relógio e evolui com o site fechado (quando servidor habilitado).
3. Diálogos acessam apenas memórias e fatos que cada personagem pode conhecer.
4. Ao criar festa, a atividade aparece no mapa e influencia ao menos alguns participantes.
5. Ao mudar um traço, os comportamentos futuros incorporam o novo valor sem apagar o passado.
6. Relações evoluem por eventos e não apenas por sorteio de números.
7. Comandos compostos produzem ações e reações reais, com logs de execução.
8. Sem morte, reset ou destruição automática de identidade.
9. Interface mobile usável e comportamento testado em navegadores reais.
10. Métricas e limites de gasto configuráveis.

## EXECUÇÃO

Primeiro faça um diagnóstico do repositório e uma lista curta de riscos. Depois implemente incrementalmente, por etapas completas, com código funcional e testes. Faça commits temáticos. Não entregue somente um plano ou pseudocódigo: entregue a implementação, migrations, scripts e documentação, relatando claramente o que está pronto e o que ainda depende de credenciais ou infraestrutura externa.
