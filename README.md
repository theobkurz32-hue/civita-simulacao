# CÍVITA — Sociedade Sintética

**Protótipo executável de um universo ficcional persistente com 20 personagens (10 masculinos e 10 femininos), casa observável, empresa interna e intervenções por linguagem natural.**

> **Estado do projeto:** versão inicial funcional (MVP). Possui motor de simulação local, persistência no navegador e um servidor opcional para falas e interpretação de comandos usando um modelo de IA. **Não é uma simulação 24/7 hospedada**; essa evolução exige banco de dados, orquestrador em execução contínua e autenticação.

## Recursos entregues

- Vinte perfis originais com personalidade, história, medos, desejos, contradições, segredos, modo de falar, competências, valores e afinidades.
- Oito ambientes visuais em 2D: sala, cozinha, escritório, dois dormitórios, estúdio, jardim e terraço.
- Movimentação autônoma simples, horários, emoções, energia, tensão e diálogos entre personagens.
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
2. Envia `index.html`, `style.css`, `personas.js`, `engine.js`, `app.js` e `.nojekyll` para a **raiz** do repositório. Os demais arquivos são documentação e backend opcional.
3. Em **Settings → Pages → Build and deployment**, seleciona **Deploy from a branch**, `main` e `/ (root)`.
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
- A cada ~50 segundos, no máximo uma resposta conversacional automática complementar pode ser solicitada.
- Quando o servidor estiver indisponível, o site recorre ao motor local, com falas roteirizadas.

O servidor fornecido é **stateless**: o estado do mundo está no navegador, enviado como contexto resumido quando necessário. A IA não roda 20 instâncias permanentemente nem tem percepção autônoma do mundo fora dos eventos que lhe são fornecidos.

## Limitações atuais e próxima evolução

| Capacidade | MVP entregue | Versão completa recomendada |
|---|---|---|
| 20 identidades e perfis | Sim | Editores, mudança histórica e versões de personalidade |
| Ambiente visual | Planta 2D jogável | 2.5D/3D estilizado, móveis e animações |
| Conversa entre agentes | Eventos locais + respostas IA opcionais | Diálogo multi-turno com planejamento e turnos de fala |
| Persistência | `localStorage` e backup JSON | PostgreSQL/Supabase com memória por personagem e snapshots |
| Vida quando site está fechado | **Não** | Workers/scheduler com relógio autoritativo |
| Mundo sem morte/reinício | Sem morte; continuidade local | Invariantes e histórico permanente no servidor |
| Ordens do administrador | Parser local e IA opcional | Motor de ações expandível com validação e logs |
| Privacidade e acesso | Token simples no gateway | Login, permissões e auditoria de todas as intervenções |
| Empresa | Projetos e caixa simples | Tarefas, decisões, receitas, custos, recursos e contratos |

A versão produtiva está descrita em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md). Um prompt de implementação para Codex está em [`docs/PROMPT_CODEX.md`](docs/PROMPT_CODEX.md). Perfis de personagens ficam em [`docs/PERFIS.md`](docs/PERFIS.md) e no código-fonte em `personas.js`.

## Identidade diegética

Na narrativa, as pessoas vivem suas rotinas com a perspectiva de que o ambiente é o seu mundo. Os modelos representam personagens ficcionais, sem referências constantes ao fato de estarem em um aplicativo. Isso **não equivale a crença real, consciência ou sofrimento** por parte de modelos de linguagem.

## Licença e autoria

O código e os 20 personagens deste protótipo foram criados para este projeto. Não usa personagens, logotipos ou arte oficial de The Sims ou Big Brother.
