# Validação da vida social

As verificações abaixo cobrem o motor local e a interface desta atualização. A navegação foi realizada num navegador Chromium real, com arquivos servidos localmente sob o prefixo `/civita-simulacao/`, como no GitHub Pages.

## Testes automatizados

Executar na raiz do projeto, com Node.js 22 ou superior:

```bash
npm test
```

Não é necessário instalar dependências. A suíte executa os cinco arquivos `tests/*.test.mjs`:

- `engine.test.mjs`: população, comandos existentes, memória, continuidade e limites dos estados dos personagens.
- `social.test.mjs`: turnos com autores e destinatários, referências às falas anteriores, assunto concreto, continuidade de conversa direta, conhecimento reservado, transmissão de rumores com origem, divulgação explícita, compromissos com efeito na rotina e confiança, círculos sobrepostos com evidências e histórico, encontros sem teletransporte imediato e descarte de respostas de IA inválidas ou antigas.
- `dialogue.test.mjs`: progressão de conversas de seis e oito turnos, perguntas de acompanhamento com respostas ligadas ao papel do personagem, negociação e criação de compromisso real, consequências de tarefas e incerteza de rumores.
- `migration.test.mjs`: restauração e importação de universos da versão 2, preservação de memórias e vínculos anteriores, conhecimento histórico limitado a quem presenciou os fatos, arquivo narrativo, rejeição atômica de dados inválidos e persistência integral dos novos dados sociais.
- `gateway.test.mjs`: contexto permitido por autor e conversa, limites de entrada, autor e destinatários da resposta, evidências conhecidas, autenticação, origem, limite de chamadas, falhas do provedor e interpretação de comandos com IDs permitidos.

Os cenários de concorrência verificam respostas que chegam depois de uma pausa, de uma nova mensagem do usuário, de uma mudança de turno, de um cancelamento ou da restauração do universo. Uma resposta aceita não pode ser aplicada novamente. Uma conversa direta interrompida pode continuar pelo motor local após recarregar.

Uma regressão específica cria um sussurro de Dante para Caio dentro de uma conversa reservada com três participantes: Helena não recebe o texto, o fato nem a referência de resposta ao sussurro. Seu próximo turno usa a última fala que ela realmente pôde ouvir. Outro cenário confirma que um personagem ocupado coloca o segundo encontro em espera até o primeiro terminar.

## Verificação no navegador

As seguintes ações foram exercitadas com estado novo num contexto temporário do navegador:

1. Carregar a aplicação sob `/civita-simulacao/`; verificar 20 personagens, oito ambientes e as 20 identidades visuais em retratos, lista e mapa.
2. Executar `Faça chover`, recarregar a página e confirmar a chuva e o contador de intervenções preservados.
3. Concluir o encontro inicial de Helena e Dante; criar outro encontro pelo formulário, avançar três turnos e conferir autoria, destinatários e citações da fala respondida.
4. Registrar uma tarefa pela conversa, localizá-la em **História & memória** e registrar a entrega.
5. Abrir **Círculos sociais** e verificar os grupos apresentados.
6. Abrir uma conversa direta com Helena, enviar uma mensagem e receber a resposta local.
7. Escrever um rascunho e aguardar uma atualização da simulação: o texto e o foco permanecem no campo.
8. Com um histórico de 20 mensagens, voltar às mensagens anteriores e receber mensagens novas: a posição de leitura permanece e o indicador de novas mensagens aparece. O rascunho é preservado.
9. Alternar para uma tela de 390 × 844 pixels com a conversa preenchida; verificar o uso da interface e a ausência de transbordamento horizontal da página. O mapa e a lista de conversas mantêm sua rolagem própria.
10. Conferir ausência de erros JavaScript, requisições falhas e arquivos estáticos ausentes; inspecionar capturas da interface em computador e celular.

O script de QA usado no ambiente de desenvolvimento fica em `/workspace/scratch/civita_browser_qa.py`; ele e a instalação de Playwright são ferramentas do ambiente, não dependências da aplicação.

## Limites desta verificação

O gateway foi verificado com respostas controladas de um provedor simulado. Nenhuma chave de API real é necessária para os testes; a qualidade das falas de um modelo externo depende da configuração e não foi medida por esses cenários.

Os testes de interface desta atualização usam o servidor local. A publicação é uma etapa separada. A persistência continua no navegador: fechar a página interrompe o avanço do universo, e outro navegador não compartilha seu estado automaticamente.
