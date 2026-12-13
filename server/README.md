# Gateway opcional de diálogo CÍVITA

O site continua funcionando sem este servidor. O gateway é stateless: recebe apenas o contexto conhecido por um personagem e propõe uma fala; o navegador valida o turno e mantém o estado do universo.

Requisitos: Node.js 22+, `OPENAI_API_KEY`, `CIVITA_ACCESS_TOKEN` privado e `CIVITA_ALLOWED_ORIGIN` igual à origem do site (por exemplo `https://theobkurz32-hue.github.io`, sem o caminho do repositório). Veja `.env.example`. As variáveis devem ser configuradas no processo/serviço; o servidor não carrega arquivos `.env` automaticamente.

```sh
node server.mjs
```

O servidor escuta na porta `PORT` (padrão 8787). Use HTTPS ao hospedá-lo. A chave do provedor permanece no servidor. O token simples de acesso é destinado a este protótipo; um serviço compartilhado precisa de autenticação e limites individuais.

- `GET /api/health`: disponibilidade, modelo e presença da configuração, sem credenciais.
- `POST /api/dialogue`: contexto retornado por `getActorContext(personagem, conversa)`, incluindo `turn` com autor, destinatários, fala respondida e revisão.
- `POST /api/interpret`: comando e listas permitidas de personagens/ambientes, compatível com o modo anterior.

POST exige `Authorization: Bearer TOKEN` e `Content-Type: application/json`.

O diálogo retorna `{speech, speakerId, recipients, replyTo, evidenceIds}`. O servidor limita a conversa a 12 falas visíveis, filtra fatos pelo conhecimento do autor, remove campos não previstos (incluindo segredos de perfis e estado global), valida autor/destinatários/referências e limita tamanho e frequência. O motor ainda precisa validar a revisão do universo e da conversa antes de aceitar o resultado. Metadados válidos não garantem que toda frase gerada esteja semanticamente correta; o modo local continua disponível em falhas.

Requisições idênticas compartilham a mesma geração por até um minuto. Falhas do provedor ou validação não geram novas tentativas automáticas. Nenhuma resposta pode executar ações no mundo.

Testes sem chave nem chamadas externas:

```sh
node --test tests/gateway.test.mjs
```

Execute o comando na raiz do projeto. O upstream é simulado; os testes não verificam a qualidade ou disponibilidade de um modelo real.
