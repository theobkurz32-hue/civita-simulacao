# CÍVITA — Sociedade Sintética

**Protótipo executável de um universo ficcional persistente com 20 personagens (10 masculinos e 10 femininos), casa observável, empresa interna e intervenções por linguagem natural.**

> **Estado do projeto:** versão social v3. Possui conversas encadeadas, conhecimento individual, grupos, compromissos e identidades visuais próprias, com persistência no navegador e um gateway opcional de IA. **Não é uma simulação 24/7 hospedada**; essa evolução exige banco de dados, orquestrador em execução contínua e autenticação.

## Vida social: como explorar

- **Conversas:** abra **Iniciar encontro**, escolha de duas a seis pessoas, um assunto, ambiente e privacidade. Pessoas em outros ambientes planejam a chegada; deixe o relógio correr. Cada fala mostra autor, destinatários, local, dia e referência à fala anterior. Use **Próximo turno** para acompanhar no seu ritmo ou deixe o motor continuar.
- **Conversa direta:** selecione um habitante e clique em **Conversar com…**. O histórico de vocês aparece no painel central e continua após recarregar. O tempo precisa estar correndo para enviar mensagens.
- **Compromissos:** dentro de um encontro, **Combinar tarefa** registra responsável, beneficiário e prazo em minutos simulados. A rotina procura realizar a tarefa. Em **História & memória**, consulte o prazo e registre uma entrega. Uma entrega no prazo fortalece confiança; um atraso a reduz, sem apagar a relação anterior.
- **Círculos sociais:** consulte origem, participantes e propósito. **Reunir círculo** organiza uma conversa orientada pelo objetivo comum. Novos membros precisam de interações prévias; pessoas podem pertencer a vários círculos.
- **Conhecimento:** no perfil, **O que a pessoa sabe** distingue experiência própria e relatos. **Compartilhar lembrança** transmite uma informação conhecida em um encontro. Informações reservadas não são distribuídas automaticamente a outros habitantes. O observador pode ver segredos sem torná-los públicos dentro da ficção.
- **História:** antecedentes narrativos explicam as alianças iniciais; acontecimentos, decisões, tarefas e encontros posteriores são registrados como história vivida.

A atualização migra os universos v2 sob a mesma chave de armazenamento, preservando relações, memórias, empresa, projetos e objetos. Exporte seu universo para guardar uma cópia independente do navegador.

## Recursos entregues

- Vinte perfis originais com personalidade, história, medos, desejos, contradições, segredos, modo de falar, competências, valores e afinidades.
- Oito ambientes visuais em 2D: sala, cozinha, escritório, dois dormitórios, estúdio, jardim e terraço.
- Retratos e figuras vetoriais originais para os 20 personagens, com expressões, roupas, acessórios e animações discretas consistentes no mapa, perfil e chat.
- Conversas com participantes, destinatários, respostas encadeadas, assunto, privacidade e encerramento; histórico direto com o usuário.
- Encontros planejados, confiança gradual, grupos sobrepostos e compromissos que orientam a rotina.
- Estado persistido em `localStorage` durante atualizações e recarregamentos **no mesmo navegador/dispositivo**.
- Exportação/importação de todos os estados, memórias e relações em JSON.
- Editor de traços psicológicos via sliders, conversas individuais e painel de memórias.
- Barra textual de intervenção; comandos locais para encontros, clima, mudanças emocionais, deslocamentos, objetos, projetos, regras e passagem de tempo.
- Empresa virtual com caixa, papéis profissionais, indicadores e projetos.
- Gateway opcional para IA por API: gera respostas de personagem e interpreta comandos mais amplos. A chave da API fica somente no servidor.
- Layout adaptado a computador e celular; em telas pequenas o mapa pode ser movido horizontalmente.

## Rodar localmente

Não requer instalar nenhuma dependência para o site. É um projeto em HTML/CSS/JavaScript ES Modules.

```bash
cd civita_simulacao
python -m http.server 8765
```

Abre `http://localhost:8765`. Os arquivos não devem ser abertos clicando diretamente em `index.html` via `file://`, porque os módulos ES precisam de servidor HTTP.

## Publicar no GitHub Pages

1. Cria um repositório novo chamado, por exemplo, `civita`.
2. Envia o projeto completo, incluindo os módulos `.js`, estilos `.css`, pasta `assets/` e o workflow `.github/workflows/pages.yml`.
3. Em **Settings → Pages → Build and deployment → Source**, seleciona **GitHub Actions**. O workflow executa os testes e publica somente HTML, estilos, módulos do cliente e arte local. O servidor e os testes ficam fora do site.
4. O projeto fica em `https://SEU_USUARIO.github.io/civita/` depois da publicação.
5. Abre o site e testa intervenções. Não é preciso cadastrar chave de IA para usar o modo local.

**Observação:** GitHub Pages é uma hospedagem estática. Não executa a IA nem mantém um universo ativo quando ninguém está com a página aberta.

## Comandos de exemplo

- `Crie uma festa na sala`
- `Faça Dante conversar com Helena`
- `Mande Bianca para o jardim`
- `Leve todos para o terraço`
- `Mude o humor de Caio para irritado`
- `Faça Rafael gostar de Sofia`
- `Crie uma piscina no jardim`
- `Inicie projeto expansão da empresa`
- `Faça chover`
- `Avance 2 horas`
- `Pause` / `Retome`
- `Velocidade 4x`
- `Crie a regra de que as reuniões serão sempre às 9h`

O **interpretador local funciona por padrões textuais**; comandos fora dos padrões são transformados em acontecimentos narrativos, não em uma implementação arbitrária completa. O servidor de IA expande a compreensão com saídas estruturadas validadas.

## Ativar falas com IA real (opcional)

Requisitos: Node.js 22+, chave de API própria, servidor acessível por HTTPS, variável `CIVITA_ACCESS_TOKEN` e configuração correta da origem.

```bash
cd server
# Configure as variáveis de ambiente (veja .env.example)
OPENAI_API_KEY='SUA_CHAVE' \
CIVITA_ACCESS_TOKEN='UM_TOKEN_LONGO_E_PRIVADO' \
CIVITA_ALLOWED_ORIGIN='http://localhost:8765' \
node server.mjs
```

Na interface, abre **Configurações** e informa `http://localhost:8787` e o token. Para uso publicado, hospeda `server/` em um serviço de backend Node (por exemplo, Render), configura as variáveis no painel do serviço e usa a URL HTTPS. O campo `CIVITA_ALLOWED_ORIGIN` deve ser somente a origem, sem `/civita/`: `https://SEU_USUARIO.github.io`.

**Segurança:** nunca coloca `OPENAI_API_KEY` em JavaScript publicado. Não inclua tokens reais em commits. O token de acesso é salvo em `sessionStorage` no navegador e transmitido ao servidor por HTTPS; é uma barreira simples para um protótipo privado, **não substitui autenticação individual robusta em produção**. Não publique o backend sem `CIVITA_ACCESS_TOKEN`. Configure limites de gasto e chamadas na conta de API.

### Como a IA é utilizada neste MVP

- Ao conversar diretamente com um personagem, o site tenta gerar uma resposta aberta por IA.
- Ao escrever um comando, o servidor tenta classificá-lo em uma ação segura e estruturada.
- A cada ~50 segundos, no máximo um próximo turno automático pode ser reservado para IA. Um ticket identifica o mundo, a conversa, a revisão e o destinatário; resultados atrasados ou duplicados são recusados. Falhas liberam o turno para o motor local.
- Quando o servidor estiver indisponível, o site recorre ao motor local, com diálogos contextuais por regras. O contexto da IA contém a conversa visível e o conhecimento permitido daquele personagem. Veja [`server/README.md`](server/README.md).

O servidor fornecido é **stateless**: o estado do mundo está no navegador, enviado como contexto resumido quando necessário. A IA não roda 20 instâncias permanentemente nem tem percepção autônoma do mundo fora dos eventos que lhe são fornecidos.

## Validação

```bash
npm test
```

Os testes cobrem o motor original, diálogos locais, destinatários, conhecimento reservado e rumores, confiança e compromissos, grupos, migração/importação v2/v3 e respostas assíncronas da IA. O gateway é testado com provedor simulado, sem chave ou gastos de API.

A arte original está documentada em [`assets/ARTWORK.md`](assets/ARTWORK.md); [`assets/character-contact-sheet.svg`](assets/character-contact-sheet.svg) reúne as vinte identidades.

## Limitações atuais e próxima evolução

O modo local usa regras e modelos de diálogo: consegue manter turnos e consequências, mas não compreende arbitrariamente qualquer assunto como um modelo de linguagem. A IA real exige configurar o gateway. A privacidade é uma regra do conhecimento dos personagens, não controle de acesso entre usuários do site público. Histórico e memórias têm limites de retenção no navegador; exporte universos importantes. A simulação avança enquanto a página está aberta.

| Capacidade | MVP entregue | Versão completa recomendada |
|---|---|---|
| 20 identidades e perfis | Sim | Editores, mudança histórica e versões de personalidade |
| Ambiente visual | Planta 2D com personagens vetoriais expressivos e consistentes | Navegação espacial e arte mais detalhadas |
| Conversa entre agentes | Encontros com turnos, assunto, memória e compromissos; IA opcional | Compreensão aberta e planejamento social mais profundos |
| Persistência | `localStorage` e backup JSON | PostgreSQL/Supabase com memória por personagem e snapshots |
| Vida quando site está fechado | **Não** | Workers/scheduler com relógio autoritativo |
| Mundo sem morte/reinício | Sem morte; continuidade local | Invariantes e histórico permanente no servidor |
| Ordens do administrador | Parser local e IA opcional | Motor de ações expandível com validação e logs |
| Privacidade e acesso | Token simples no gateway | Login, permissões e auditoria de todas as intervenções |
| Empresa | Projetos, caixa e compromissos com prazos e confiança | Economia e contratos mais completos |

A versão produtiva está descrita em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md). Um prompt de implementação para Codex está em [`docs/PROMPT_CODEX.md`](docs/PROMPT_CODEX.md). Perfis de personagens ficam em [`docs/PERFIS.md`](docs/PERFIS.md) e no código-fonte em `personas.js`.

## Identidade diegética

Na narrativa, as pessoas vivem suas rotinas com a perspectiva de que o ambiente é o seu mundo. Os modelos representam personagens ficcionais, sem referências constantes ao fato de estarem em um aplicativo. Isso **não equivale a crença real, consciência ou sofrimento** por parte de modelos de linguagem.

## Licença e autoria

O código e os 20 personagens deste protótipo foram criados para este projeto. Não usa personagens, logotipos ou arte oficial de The Sims ou Big Brother.
