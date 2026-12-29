# Tempo de Colheita: turno simultâneo (resumo para outro chat)

Este arquivo substitui o envio de FICHAS_TECNICAS.md e PLANOS_PENDENTES.md. Faça **uma etapa por conversa** e não peça arquivos fora da lista sem necessidade.

## Pedido do dono
Todos jogam ao mesmo tempo, ainda em rodadas. Ao encerrar o turno, o jogador vai para a mesa aguardando os demais. Em cada jogador: "aguardando..." em cinza (não terminou) ou "Pronto" em verde (terminou).

## Regras (sugestões ainda NÃO confirmadas; o dono edita se quiser)
1. Só no online. Jogo local e tutorial guiado continuam por turnos.
2. Produção e manutenção automáticas para todos no início da rodada (sem "Começar meu turno").
3. "Pronto" não se desfaz. O Mercado continua liberado.
4. Disputas (Feira, oferta do Mercado): leva quem o anfitrião processar primeiro.
5. Falência e "último sobrevivente" só são resolvidos quando todos terminam.
6. Conectado mas parado: botão do anfitrião para passar a vaga ao bot.

Já existe e não muda: `vencedorDaRodada()` (objetivos.js) decide só no fim da rodada, com desempate por moedas, menor dívida, valor do estoque e sorteio.

## O que a análise do código mostrou
- O anfitrião roda o jogo; convidados só enviam comandos e desenham a visão.
- `cur()` = `S.players[S.order[S.t]]`, usado por todas as ações. **Atalho sugerido:** em consultas.js, `cur()` passar a devolver o remetente quando `Cmd.aplica` o definir. Assim acoes-economia.js, acoes-plantio.js e acoes-mercado.js não precisam mudar. Limpar o remetente antes de `render()`.
- `comandos.js` (`valida`): hoje exige `S.order[S.t] === quem` e usa `S.hide` global. No simultâneo, conferir `!p.pronto`.
- `S.peekPend` e `S.peek` são únicos; precisam ser por jogador (dois podem sortear "espiar" na mesma rodada). Afeta acoes-turno.js, visao.js, pecas-tela.js (`sees`), consultas.js (`peekPend`), dev.js e as janelas.
- `A.end` (acoes-turno.js): hoje faz `S.t++`. Passa a marcar `p.pronto`; quando todos os vivos estiverem prontos: falências, vitória, `nextRound()`, início de todos.
- `A.end` também zera `UI.modal`/`plantSel`: não pode apagar a tela do anfitrião quando outro encerra.
- `pronto` é público: incluir em `viewFor`.
- `S.order[S.t]` também aparece em online.js (aviso "sua vez"), janelas.js (`pode`), zoom.js (`field`, plantar) e guia.js (só local).
- bot.js age só sobre `cur()` e chama `A.end()` de emergência: precisa agir por todos os bots não prontos.
- **Não publicar antes de terminar as 3 etapas** (subir `Online.VERSAO` ao publicar).

## Estado: Etapa 1 FEITA
- `S.simul` liga o modo (partida criada com `online: true`). `p.pronto` é de cada jogador.
- **`S.peekPend` e `S.peek` não existem mais:** agora são `p.peekPend` (true/false) e `p.peek` (índice espiado ou null), nos dois modos. Procurar os nomes antigos em janelas.js, tela.js, zoom.js, online.js (etapa 2), bot.js e tutorial.js/guia.js (etapa 3).
- `cur()` é o remetente durante um comando no simultâneo (`comoJogador`, em consultas.js). `eu()` não mudou.
- `iniciaTurno`, `inicioDeTodos` e `fechaRodada` estão em acoes-turno.js. rodada.js e teste_comum.js não mudaram.
- Etapa 2: `avanca()` (teste_comum.js) ainda supõe turnos; teste_fase7 e teste_fase8 precisam acompanhar.
- Etapa 3: bots ainda não jogam no simultâneo.

## Estado: Etapa 2 FEITA (telas), testes pendentes
- `podeAgir(i)` e `contaProntos()` (consultas.js); `prontoHTML(q, i)` (pecas-tela.js).
- Códigos novos: Online_Txt_Pronto_01, Online_Txt_EsperaTurno_01, Online_Lst_EsperaTurno_01 (registrar em CODIGOS_INTERFACE.md).
- **Falta:** atualizar `avanca()`, teste_fase7 e teste_fase8 e rodar.
- Etapa 3: tela.js não chama mais `Bot.agenda()` no simultâneo (religar junto com o bot.js); botão "passar a vaga ao bot" (regra 6).

## Arquivos por etapa

### Etapa 1: regras da rodada
comandos.js, consultas.js, acoes-turno.js, rodada.js, visao.js, pecas-tela.js, dev.js, teste_comum.js, teste_fase4.js

### Etapa 2: telas
online.js, tela.js, mesa.js, janelas.js, zoom.js, style.css, codigos.js (elementos novos usam `cid`), teste_comum.js, teste_fase7.js, teste_fase8.js + os arquivos alterados na etapa 1
(se tiver teste_mesa.js, envie também)

### Etapa 3: bots, reconexão e textos
bot.js, online.js, tutorial.js, teste_comum.js, teste_fase9.js + os arquivos alterados antes que o teste carregar

### Não precisa
img/, cartas.js, cartas-visual.js, config.js, objetivos.js, editor.html, qa.html, rede.js, regras do Firebase, chat.js, tema*, menu.js, lobby.js, relatórios e planos.

Observação: para **rodar** os testes, o outro chat pode precisar de mais arquivos do jogo (eles carregam os arquivos reais). Se pedir, envie um zip só com os `.js` do jogo; o chat não precisa ler todos.

## Estado: Etapa 3 FEITA (bots, reconexão e textos), testes reais pendentes
- bot.js: no simultâneo os bots não prontos se revezam (`Bot.fila()`, `Bot.mem`), cada um sob `comoJogador`. Corrigido `S.peekPend` para `p.peekPend` (também afetava bots no jogo local). `Bot.simular(n, j, niveis, maxRodadas, true)` simula o simultâneo.
- tela.js volta a chamar `Bot.agenda()` no simultâneo.
- Regra 6: botão "Passar a vaga ao bot" na janela "Ver jogador" (só anfitrião, jogador humano não pronto). Quem perdeu a vaga vê "Voltar a jogar" (`Online.retomar`, ação `voltei`).
- O `end` do convidado leva o número da rodada; atrasado é recusado.
- `Online.VERSAO` = '2026-12-28a'.
- tutorial.js: textos do online atualizados. guia.js não foi enviado.
- Códigos novos (registrar em CODIGOS_INTERFACE.md): Online_Txt_VagaBot_01, Online_Btn_VagaBot_01, Online_Btn_VagaBot_02, Online_Btn_PassaBot_01.
- teste_comum.js (`avanca`) e teste_fase9.js adaptados, **ainda não rodados**. Falta: teste_fase7 e teste_fase8, e rodar todos.
