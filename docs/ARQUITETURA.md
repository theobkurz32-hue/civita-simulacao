# Projeto CÍVITA — Arquitetura para versão persistente 24/7

## Objetivo

Uma sociedade ficcional de vinte indivíduos que existem como registros de identidade consistentes, têm objetivos e limitações, compartilham a casa e trabalham em uma empresa; o administrador pode interferir no universo em tempo real sem apagar o histórico de quem vive nele.

**Princípio:** o universo não é um chat coletivo. É um mecanismo de estado que gera eventos, comunica fatos relevantes a personagens específicos e registra suas consequências.

## Componentes da versão de produção

```text
GitHub Pages (interface, mapa, perfil, chat, intervenções)
               |
               | HTTPS + autenticação
               v
Backend Node/TypeScript com API e validação
               |
     +---------+----------+
     |                    |
 PostgreSQL/Supabase   Orquestrador de agentes
 estados / eventos      decisões / chamadas IA
     |                    |
     +------ Realtime -----+
               |
           WebSocket
               |
       interface e observação
```

**Recomendação:** React + Vite para evoluir o frontend atual, PixiJS para o mapa 2D/2.5D se necessário, Fastify para o backend, PostgreSQL/Supabase para estado, Realtime Broadcast para atualizações e um worker persistente ou agendador para simulação. O backend é a única autoridade para mudanças de estado; o navegador recebe snapshots/deltas e envia intenções.

## Modelo de personalidade

Cada pessoa possui:

1. Identidade imutável: `agent_id` estável, nome, origem narrativa, idade ficcional e linha de continuidade.
2. Características duráveis de 0–100: raciocínio, estabilidade emocional, sociabilidade, empatia, assertividade, curiosidade. Não são testes clínicos ou medidas de QI.
3. Motivadores: valores, desejos, medos, ambições, conflitos, tendências e limites.
4. Estado de curto prazo: humor, energia, tensão, foco, atenção, atividade atual, situação social.
5. Memória episódica: eventos vividos e importância, autores, emoções, visão subjetiva e acesso.
6. Memória semântica: resumos de crenças, opiniões, habilidades aprendidas, reputações atribuídas.
7. Relações direcionais: confiança, respeito, intimidade, atração narrativa, ressentimento, rivalidade, dependência; A gostar de B **não implica** B gostar de A.
8. Agenda e objetivo: trabalho, descanso, lazer, tarefas e prioridades próprias.
9. Modelo epistemológico: fatos testemunhados, fatos contados, rumores, dúvidas; o agente não acessa automaticamente segredos de outras pessoas.
10. Modo de comunicação: tamanho das frases, vocabulário, humor, tolerância a interrupção, assertividade e linguagem.

Mudanças bruscas de características permanentes devem gerar eventos especiais e reações próprias. A memória de um evento permanece, mesmo que o parâmetro tenha mudado posteriormente.

## Loop de simulação (server authoritative)

```
A cada tick (ex.: 30 segundos do relógio real):
1. Carregar snapshot estável do mundo e adquirir lock transacional.
2. Avançar relógio simulado e atualizar necessidades limitadas.
3. Gerar intenções: trabalho, conversa, deslocamento, observação, descanso.
4. Validar disponibilidade, localização, relacionamento e recursos.
5. Selecionar apenas interações significativas para chamadas de LLM.
6. Executar a decisão validada como um evento atômico.
7. Atualizar memória, relações, emoções, agendas, objetos e caixa da empresa.
8. Gravar eventos + snapshot ou delta em transação.
9. Divulgar alterações via Realtime para clientes conectados.
10. Liberar lock; registrar custos, erros e métricas.
```

**Importante:** não gerar todos os diálogos com chamadas individuais a cada segundo. O custo pode disparar. Simular deslocamentos e necessidades deterministicamente; reservar IA para decisões e falas relevantes. Ajustar orçamento por agente e por dia, com circuit breaker, retry com backoff e fallback local.

## Autonomia e intervenções do administrador

Os comandos passam por `intent -> validação -> evento -> atualização de estado -> propagação de memória`. Exemplos de intents: `move`, `dialogue`, `create_object`, `alter_trait`, `change_relationship`, `set_weather`, `declare_rule`, `create_project`, `grant_resources`, `schedule_event`, `alter_clock`, `inject_memory`, `edit_building`.

**NÃO** executar JavaScript gerado pelo modelo, consultas SQL diretas, chamadas externas nem mutações sem autorização. `CIVITA_ACCESS_TOKEN` é apenas proteção de MVP; produção requer autenticação com permissões, RLS, limites por usuário e trilha de auditoria.

Quando o administrador manda alguém executar uma tarefa, a ordem modifica a realidade narrativa. O personagem pode cumprir, negociar, estranhar ou reagir negativamente, conforme seu estado e regras explícitas; tudo vira memória. Ordens não devem causar morte, exclusão, reset automático ou corrupção de personagem. O sistema mantém uma trilha auditável do antes e depois.

## Eventos e consequências

Evento base:

```json
{
  "id": "uuid",
  "world_id": "uuid",
  "sequence": 1987,
  "time_simulated": "dia 12, 18:40",
  "type": "dialogue",
  "actor_id": "agente-a",
  "target_id": "agente-b",
  "location_id": "living",
  "visibility": "witnessed",
  "payload": {"speech": "...", "emotion": "irritação"},
  "effects": {"relation_delta": -7, "stress_delta": 4},
  "source": "simulation"
}
```

Memórias devem armazenar `known_by` explícito (quem presenciou ou soube), confiança/certeza, fonte e importância. Um segredo do personagem não aparece no contexto de colegas até que um evento de revelação, inferência ou relato o torne acessível.

## Ritmo, escala e custo

- Framerate de interface é independente do mundo; renderizar por `requestAnimationFrame` e interpolação.
- Tick autoritativo típico: 15–60 segundos de tempo real, variável conforme carga.
- Decisões coletivas: agrupar agentes por local para reduzir chamadas.
- Memórias: armazenar episódios detalhados, criar resumos em camadas e recuperar por relevância, recência e papel no evento.
- Monitorar chamadas por agente, custo estimado por dia, falhas, tempos de resposta e coerência de personalidade.
- Guardar eventos importantes indefinidamente; compactar snapshots e memórias não essenciais sem perda de fatos críticos.

## Regras invariantes de continuidade

- `agent_id` nunca muda. Um personagem não é recriado ao recarregar a tela.
- Nenhuma rotina automática exclui personagens. Não existe mecânica de morte.
- Evento confirmado é imutável; ajustes posteriores criam novos eventos de correção, em vez de sobrescrever histórico.
- Mudanças de personalidade não apagam lembranças anteriores.
- O relógio pertence ao servidor, não aos dispositivos de observadores.
- No encerramento de um processo, o estado persiste e o worker continua/reinicia do último tick confirmado.
- Comandos repetidos recebem `idempotency_key`; uma reconexão não deve duplicar uma festa ou alterar duas vezes o caixa.

## Privacidade e isolamento

Para um proprietário único, criar um mundo privado autenticado. Nunca permitir que leitores anônimos editem os agentes. Separar segredos/monólogos de conteúdo que os demais personagens podem saber. Evitar dados reais de terceiros para compor perfis sem consentimento. Usuário controla exportação, exclusão e backups. Event logs não devem incluir tokens, credenciais ou dados pessoais externos.

## Testes de qualidade obrigatórios

1. Reabrir a página 100 vezes sem reiniciar contador, identidades e relações.
2. Simular sete dias sem morte, perda de memória crítica ou estados inválidos.
3. Conversar 30 turnos com cada personagem e medir consistência de voz, motivação e contexto.
4. Verificar que segredos não vazam em conversas de personagens sem conhecimento.
5. Reproduzir 100 comandos simultâneos e garantir ordem transacional e idempotência.
6. Reiniciar backend à força; nenhuma ação confirmada pode desaparecer.
7. Simular falha da API de LLM e manter o mundo íntegro em fallback.
8. Medir consumo de tokens e impor orçamento configurado.
9. Validar experiência mobile, contraste, foco, rolagem, toque e acessibilidade.
10. Testar concorrência e reconexão entre duas telas abertas.

## Caminho de evolução

**Etapa 1 — entregue:** visualização, 20 perfis, simulação local, memória local, comandos, edição de traços, backup e gateway IA. **Etapa 2:** migrar estado para Supabase + autenticação + feed Realtime. **Etapa 3:** worker contínuo e memória de longo prazo. **Etapa 4:** diálogos multi-turno, planejamento, segredos, rumores e conflitos com influência real. **Etapa 5:** empresa virtual com recursos, contratos, tarefas e feedback de desempenho. **Etapa 6:** visual 2.5D/3D, animações, editor espacial e otimização mobile.
