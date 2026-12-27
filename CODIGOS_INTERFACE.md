# Códigos de interface: lista completa

**285 códigos** em 12 arquivos (etapa 2, ajustada nas Fases 18 e 19). Gerada a partir do código; o teste `teste_codigos.js` confere que esta lista e os arquivos dizem a mesma coisa.

## Como ler um código

`Modo_Tipo_Contexto_NN`, por exemplo `Comum_Btn_Menu_01` ou `Online_Btn_RegistroMesa_01`.

- **Modo:** `Comum` (acontece nos dois modos), `Local` ou `Online` (só existe naquele modo).
- **Tipo:** `Btn` botão · `Inp` campo de digitar · `Sel` lista de escolha · `Chk` caixa de marcar · `Txt` texto relevante · `Win` janela ou painel · `Tela` raiz de uma tela · `Tab` aba · `Crd` carta · `Lst` lista/área com vários itens · `Lin` linha de uma lista · `Zon` zona da mesa.
- **Contexto:** a área da tela (`Menu`, `Mesa`, `Mercado`...). Quando uma área grande tem funções com elementos próprios, o contexto é a função + a área (`RegistroMesa`, `OpcoesMesa`).
- **NN:** número com 2 dígitos, contado dentro de Tipo + Contexto **sem repetir entre modos** (existe `Comum_Btn_Jogo_01` e o Dev é `Local_Btn_Jogo_04`, nunca `Local_Btn_Jogo_01`).
- **Elemento repetido** (carta da mão, aba de jogador, oferta do Mercado): um código só para o tipo; a instância vai em `data-uid` (posição ou chave do jogo). A tabela indica "(uid = ...)".

## Como usar na versão dev (uKey)

No HTML aparece `data-id="Comum_Btn_Menu_01"`. Com o modo Dev ligado há um botão **"uKey"** fixo e centralizado no alto, na faixa do título, em **qualquer tela**. Ligado, **cada botão e cada aba passa a mostrar o próprio código no lugar do texto**; o botão uKey fica roxo. O toque continua funcionando normalmente (nada é interceptado), então o mesmo botão desliga. Campos de digitar e listas de escolha ganham um contorno roxo (não têm texto para trocar); janelas, áreas e cartas ficam como estão e estão só nesta lista. No PC vale também **Alt+Shift+K**. Vale só na aba aberta: fechar a aba desliga. Saída de emergência: abrir o jogo com `?codigos=off` no endereço.

## Regras de estabilidade

1. Um código nunca é reaproveitado: se o elemento sai, o código vai para a seção **APOSENTADOS** no fim deste arquivo.
2. O texto ou o lugar do elemento pode mudar sem mudar o código. Se ele passar a existir em outro modo, nasce um código novo (o prefixo muda) e o antigo é aposentado.
3. Elemento novo: próximo número livre do Tipo + Contexto, e uma linha nova aqui.

## Ainda sem código (fora desta etapa)

`bot.js` (a tela da vez do bot, `Bot.tela`) e `online.js` (avisos como o de versão antiga) desenham botões que ainda não têm código: não foram enviados. O teste mostra um AVISO com a contagem. O "🪑 Mesa" e o "🎯 Objetivo" que o `tela.js` acrescenta à tela do bot já têm código.

## Cabeçalho da página

| Código | O que é · onde está |
|---|---|
| `Comum_Txt_Topo_01` | Título "🌾 Tempo de Colheita" no alto · `index.html` → `<header>` |
| `Comum_Btn_Topo_01` | Botão "uKey" fixo e centralizado no alto, em qualquer tela (só com o modo Dev): liga e desliga os códigos nos botões · `codigos.js` → `Codigos.botao()` |

## Menu principal (Comum)

| Código | O que é · onde está |
|---|---|
| `Comum_Tela_Menu_01` | Raiz da tela do menu principal · `menu.js` → `menu()` |
| `Comum_Txt_Menu_01` | Título "Menu" (invisível: só para leitor de tela) · `menu.js` → `menu()` |
| `Comum_Btn_Menu_01` | Botão "Online" · `menu.js` → `menu()` |
| `Comum_Btn_Menu_02` | Botão "Local" · `menu.js` → `menu()` |
| `Comum_Btn_Menu_03` | Botão "Como Jogar" (abre as telas de regras do tutorial) · `menu.js` → `menu()` |
| `Comum_Txt_Menu_02` | Número da versão, no rodapé das telas de menu · `menu.js` → `rodape()` |
| `Comum_Txt_Titulo_01` | Título grande "Tempo de Colheita" das telas de menu · `menu.js` → `tit()` |
| `Comum_Txt_Rodape_01` | Rodapé das telas de menu (copyright e versão) · `menu.js` → `rodape()` |
| `Comum_Txt_Aviso_01` | Linha de aviso (mensagens de erro/aviso) que existe em várias telas de menu e lobby · `menu.js` → constante `mavs` |

## Jogar Online: menu (Online)

| Código | O que é · onde está |
|---|---|
| `Online_Tela_MenuOnline_01` | Raiz da tela "Jogar Online" · `menu.js` → `TELAS`/`menu()` |
| `Online_Txt_MenuOnline_01` | Subtítulo "Modo Online" · `menu.js` → `menu()` |
| `Online_Btn_MenuOnline_01` | Botão "Criar Sala" · `menu.js` → `menu()` |
| `Online_Btn_MenuOnline_02` | Botão "Achar Sala" · `menu.js` → `menu()` |
| `Online_Btn_MenuOnline_03` | Botão "Buscar Partida (em breve)" · `menu.js` → `menu()` |
| `Online_Btn_MenuOnline_04` | Botão "Voltar" (ao menu principal) · `menu.js` → `menu()` |

## Criar Sala (Online)

| Código | O que é · onde está |
|---|---|
| `Online_Tela_CriarSala_01` | Raiz da tela "Criar Sala" · `menu.js` → `TELAS`/`menu()` |
| `Online_Txt_CriarSala_01` | Título "Criar Sala" · `lobby.js` → `telaCriar()` |
| `Online_Inp_CriarSala_01` | Campo "Seu nome" · `lobby.js` → `telaCriar()` |
| `Online_Btn_CriarSala_01` | Botão "Criar sala" · `lobby.js` → `telaCriar()` |
| `Online_Btn_CriarSala_02` | Botão "Voltar" · `lobby.js` → `telaCriar()` |

## Achar Sala (Online)

| Código | O que é · onde está |
|---|---|
| `Online_Tela_AcharSala_01` | Raiz da tela "Achar Sala" · `menu.js` → `TELAS`/`menu()` |
| `Online_Txt_AcharSala_01` | Título "Achar Sala" · `lobby.js` → `telaAchar()` |
| `Online_Txt_AcharSala_02` | Aviso "Convite para a sala X" (só com link de convite) · `lobby.js` → `telaAchar()` |
| `Online_Inp_AcharSala_01` | Campo "Seu nome" · `lobby.js` → `telaAchar()` |
| `Online_Inp_AcharSala_02` | Campo "Código da sala" · `lobby.js` → `telaAchar()` |
| `Online_Btn_AcharSala_01` | Botão "Conectar" · `lobby.js` → `telaAchar()` |
| `Online_Btn_AcharSala_02` | Botão "Voltar" · `lobby.js` → `telaAchar()` |

## Sala de espera / lobby (Online)

| Código | O que é · onde está |
|---|---|
| `Online_Tela_Sala_01` | Raiz da tela da sala · `menu.js` → `TELAS`/`menu()` |
| `Online_Txt_Sala_01` | Título "Sala: CÓDIGO" · `lobby.js` → `telaSala()` |
| `Online_Txt_Sala_02` | Contador "Jogadores: n/vagas" · `lobby.js` → `telaSala()` |
| `Online_Btn_Sala_01` | Botão "Copiar código" · `lobby.js` → `telaSala()` |
| `Online_Btn_Sala_02` | Botão "Copiar link de convite" · `lobby.js` → `telaSala()` |
| `Online_Btn_Sala_03` | Botão "Compartilhar convite" (só onde o aparelho compartilha) · `lobby.js` → `telaSala()` |
| `Online_Lst_Sala_01` | Lista de jogadores da sala · `lobby.js` → `telaSala()` |
| `Online_Lin_Sala_01` | Linha de um jogador na lista (uid = posição) · `lobby.js` → `pinta()` |
| `Online_Lin_Sala_02` | Linha de vaga livre "Jogador N" · `lobby.js` → `pinta()` |
| `Online_Btn_Sala_04` | Botão ✕ que tira um jogador (anfitrião; uid = posição) · `lobby.js` → `pinta()` |
| `Online_Btn_Sala_05` | Botão 🤖 "Adicionar bot fácil" numa vaga livre (anfitrião) · `lobby.js` → `pinta()` |
| `Online_Btn_Sala_06` | Botão 👾 "Adicionar bot normal" numa vaga livre (anfitrião) · `lobby.js` → `pinta()` |
| `Online_Sel_Sala_01` | Lista "Quem começa" (anfitrião) · `lobby.js` → `telaSala()`/`pinta()` |
| `Online_Btn_Sala_07` | Botão "Iniciar" (anfitrião) · `lobby.js` → `telaSala()` |
| `Online_Btn_Sala_08` | Botão "Voltar" do anfitrião: fecha a sala, com confirmação · `lobby.js` → `telaSala()` |
| `Online_Txt_Sala_03` | Aviso "Aguardando o anfitrião iniciar…" (convidado) · `lobby.js` → `telaSala()` |
| `Online_Btn_Sala_09` | Botão "Sair da sala" (convidado) · `lobby.js` → `telaSala()` |
| `Online_Txt_Sala_04` | Linha de mensagem de partida iniciada · `lobby.js` → `telaSala()` |

## Convidado esperando o início (Online)

| Código | O que é · onde está |
|---|---|
| `Online_Tela_Espera_01` | Raiz da tela "Partida iniciando…" · `menu.js` → `TELAS`/`menu()` |
| `Online_Txt_Espera_01` | Título "🌾 Partida iniciando…" · `menu.js` → `menu()` |
| `Online_Txt_Espera_02` | Texto "Aguardando o anfitrião enviar o jogo." · `menu.js` → `menu()` |
| `Online_Btn_Espera_01` | Botão "Sair" · `menu.js` → `menu()` |

## Jogar Local: menu (Local)

| Código | O que é · onde está |
|---|---|
| `Local_Tela_MenuLocal_01` | Raiz da tela "Jogar Local" · `menu.js` → `TELAS`/`menu()` |
| `Local_Txt_MenuLocal_01` | Subtítulo "Modo Local" · `menu.js` → `menu()` |
| `Local_Btn_MenuLocal_01` | Botão "Continuar Jogo" (só com jogo salvo) · `menu.js` → `menu()` |
| `Local_Btn_MenuLocal_02` | Botão "Novo Jogo" · `menu.js` → `menu()` |
| `Local_Btn_MenuLocal_03` | Botão "Tutorial" (abre a partida guiada) · `menu.js` → `menu()` |
| `Local_Btn_MenuLocal_04` | Botão "Configurações" · `menu.js` → `menu()` |
| `Local_Btn_MenuLocal_05` | Botão "Voltar" · `menu.js` → `menu()` |

## Novo Jogo (Local)

| Código | O que é · onde está |
|---|---|
| `Local_Tela_NovoJogo_01` | Raiz da tela "Novo Jogo" · `menu.js` → `TELAS`/`menu()` |
| `Local_Txt_NovoJogo_01` | Título "Novo Jogo" (invisível: só para leitor de tela) · `menu.js` → `menu()` |
| `Local_Txt_NovoJogo_02` | Contador "Jogadores: n/10" do Novo Jogo · `menu.js` → `menu()` |
| `Local_Sel_NovoJogo_02` | Lista "Quem começa?" do Novo Jogo (Aleatório ou um dos jogadores) · `menu.js` → `menu()` |
| `Local_Lst_NovoJogo_01` | Área com as linhas de jogadores · `menu.js` → `formJogo()` |
| `Local_Lin_NovoJogo_01` | Linha de um jogador (as 10 existem sempre): nome + botões de bot (uid = posição) · `menu.js` → `linhasHTML()` |
| `Local_Inp_NovoJogo_02` | Campo do nome do jogador (uid = posição) · `menu.js` → `linhasHTML()` |
| `Local_Btn_NovoJogo_03` | Botão 🤖 "Bot fácil" do jogador (uid = posição) · `menu.js` → `linhasHTML()` |
| `Local_Btn_NovoJogo_04` | Botão 👾 "Bot normal" do jogador (uid = posição) · `menu.js` → `linhasHTML()` |
| `Local_Btn_NovoJogo_01` | Botão "Iniciar" · `menu.js` → `menu()` |
| `Local_Btn_NovoJogo_02` | Botão "Voltar" · `menu.js` → `menu()` |

## Configurações (Local, painel Dev)

| Código | O que é · onde está |
|---|---|
| `Local_Tela_Config_01` | Raiz da tela "Configurações" · `menu.js` → `TELAS`/`menu()` |
| `Local_Txt_Config_01` | Título "Configurações" · `menu.js` → `menu()` |
| `Local_Txt_Config_02` | Aviso "Nenhuma configuração disponível" (sem modo Dev) · `menu.js` → `cfgHTML()` |
| `Local_Inp_Config_01` | Campo "Moedas iniciais" · `menu.js` → `cfgHTML()` |
| `Local_Inp_Config_02` | Campo "Somar a cada recurso" · `menu.js` → `cfgHTML()` |
| `Local_Chk_Config_01` | Caixa "ver tudo" · `menu.js` → `cfgHTML()` |
| `Local_Sel_Config_01` | Lista do objetivo de cada jogador (uid = posição) · `menu.js` → `cfgHTML()` |
| `Local_Btn_Config_01` | Botão "Voltar" · `menu.js` → `menu()` |

## Como jogar: telas do tutorial (Comum)

| Código | O que é · onde está |
|---|---|
| `Comum_Tela_Tutorial_01` | Raiz das telas do Como jogar · `menu.js` → `TELAS`/`menu()` (conteúdo em `tutorial.js` → `tela()`) |
| `Comum_Txt_Tutorial_01` | Contador "Tutorial · n de N" · `tutorial.js` → `tela()` |
| `Comum_Txt_Tutorial_02` | Título da página · `tutorial.js` → `tela()` |
| `Comum_Lst_Tutorial_01` | Corpo (texto e cartas) da página · `tutorial.js` → `tela()` |
| `Comum_Btn_Tutorial_01` | Botão "◀ Anterior" · `tutorial.js` → `tela()` |
| `Comum_Btn_Tutorial_02` | Botão "Próximo ▶" · `tutorial.js` → `tela()` |
| `Comum_Btn_Tutorial_03` | Botão "Concluir ✔" (última página) · `tutorial.js` → `tela()` |
| `Comum_Btn_Tutorial_04` | Botão "Sair do tutorial" · `tutorial.js` → `tela()` |
| `Comum_Btn_Tutorial_05` | Botão "🎓 Praticar numa partida guiada" (última página) · `tutorial.js` → `paginas()` |

## Tutorial guiado: painel de dicas (Local)

| Código | O que é · onde está |
|---|---|
| `Local_Win_Guia_01` | O painel de dicas (fixo na tela) · `guia.js` → `desenha()` |
| `Local_Txt_Guia_01` | Cabeçalho "🎓 Tutorial · passo X de N" · `guia.js` → `desenha()` |
| `Local_Btn_Guia_06` | Botão ▾/▴ que recolhe e expande o painel · `guia.js` → `desenha()` |
| `Local_Txt_Guia_02` | Título do passo · `guia.js` → `desenha()` |
| `Local_Btn_Guia_03` | Botão "Entendi ▶" (passos de explicação) · `guia.js` → `desenha()` |
| `Local_Btn_Guia_04` | Botão "Pular passo" · `guia.js` → `desenha()` |
| `Local_Btn_Guia_05` | Botão "Sair" · `guia.js` → `desenha()` |
| `Local_Btn_Guia_01` | Botão "Continuar jogando" (último passo) · `guia.js` → `desenha()` |
| `Local_Btn_Guia_02` | Botão "Voltar ao menu" (último passo) · `guia.js` → `desenha()` |

## Jogo: tela da sua vez (Comum)

| Código | O que é · onde está |
|---|---|
| `Comum_Lst_Hud_01` | Barra de recursos e moedas no alto · `tela.js` → `renderTela()` (const `hud`) |
| `Comum_Txt_Hud_01` | Um recurso na barra (uid = chave do recurso) · `tela.js` → `renderTela()` |
| `Comum_Txt_Hud_02` | Moedas na barra · `tela.js` → `renderTela()` |
| `Comum_Txt_Fluxo_01` | Resumo "+X/turno … moeda −Y/turno" (também na mesa) · `pecas-tela.js` → `fluxoHTML()` |
| `Comum_Txt_Jogo_01` | Linha de status "Rodada · Vez de · Dívida" · `tela.js` → `renderTela()` |
| `Comum_Btn_Jogo_01` | Botão "🏛 Acionar Governo" · `tela.js` → `renderTela()` |
| `Comum_Btn_Jogo_02` | Botão "🤝 Mercado" · `tela.js` → `renderTela()` |
| `Comum_Btn_Jogo_03` | Botão "🎯 Objetivo" · `tela.js` → `renderTela()` |
| `Local_Btn_Jogo_04` | Botão "🛠 Dev" (só jogo local com Dev) · `tela.js` → `renderTela()` |
| `Comum_Btn_Jogo_05` | Botão "Encerrar turno ➜" (só na sua vez) · `tela.js` → `renderTela()` |
| `Comum_Btn_Jogo_06` | Botão "Sair" · `tela.js` → `renderTela()` |
| `Comum_Txt_Jogo_02` | Mensagem "Escolha o campo para plantar X" · `tela.js` → `renderTela()` |
| `Comum_Btn_Jogo_07` | Botão "Cancelar" dessa escolha de plantio · `tela.js` → `renderTela()` |
| `Comum_Lst_Jogo_01` | Abas laterais dos outros jogadores · `tela.js` → `renderTela()` |
| `Comum_Tab_Jogo_01` | Aba de um jogador (uid = posição do jogador) · `pecas-tela.js` → `sideTab()` |
| `Comum_Txt_Info_01` | Caixinha de moedas/dívida/estoque (aba e "Ver jogador") · `pecas-tela.js` → `infoHTML()` |
| `Comum_Lst_Evento_01` | Barra recolhível 📅 de eventos · `tela.js` → `renderTela()` (const `evb`) |
| `Comum_Btn_Evento_01` | Cabeçalho da barra 📅 (abre/fecha) · `tela.js` → `renderTela()` |
| `Comum_Txt_Evento_01` | Texto do Evento Geral e do Individual ativos · `tela.js` → `renderTela()` |
| `Comum_Lst_Loja_01` | Área central "Sua loja de campos" · `tela.js` → `renderTela()` |
| `Comum_Txt_Loja_01` | Título "Sua loja de campos" (com a trava) · `tela.js` → `renderTela()` |
| `Comum_Lst_Loja_02` | Lista das cartas da loja · `tela.js` → `renderTela()` |
| `Comum_Crd_Loja_01` | Carta de campo da loja (uid = posição) · `tela.js` → `renderTela()` |
| `Comum_Btn_Loja_01` | Botão do preço que compra o campo (uid = posição) · `tela.js` → `renderTela()` |
| `Comum_Btn_Loja_02` | Botão 🔒/🔓 que trava o campo (uid = posição) · `tela.js` → `renderTela()` |
| `Comum_Lst_Campo_01` | Lista dos seus campos · `tela.js` → `renderTela()` |
| `Comum_Crd_Campo_01` | Carta de um campo seu (uid = posição) · `tela.js` → `renderTela()` |
| `Comum_Lst_Mao_01` | Sua mão de cartas · `tela.js` → `renderTela()` |
| `Comum_Crd_Mao_01` | Carta da mão (uid = posição) · `tela.js` → `renderTela()` |
| `Comum_Txt_Jogo_03` | Registro (texto do que aconteceu) no pé da tela · `tela.js` → `renderTela()` |

## Jogo: outras telas de turno e fim de partida

| Código | O que é · onde está |
|---|---|
| `Local_Txt_PasseAparelho_01` | Título "Vez do jogador X" (passe o aparelho) · `tela.js` → `renderTela()` |
| `Local_Btn_PasseAparelho_01` | Botão "Estou pronto" · `tela.js` → `renderTela()` |
| `Local_Btn_PasseAparelho_02` | Botão "🤝 Mercado" nessa tela · `tela.js` → `renderTela()` |
| `Local_Btn_PasseAparelho_03` | Botão "🛠 Dev" nessa tela · `tela.js` → `renderTela()` |
| `Local_Txt_PasseAparelho_02` | Registro nessa tela · `tela.js` → `renderTela()` |
| `Online_Txt_InicioTurno_01` | Título "Sua vez, X!" · `tela.js` → `renderTela()` |
| `Online_Btn_InicioTurno_01` | Botão "Começar meu turno" · `tela.js` → `renderTela()` |
| `Online_Btn_InicioTurno_02` | Botão "🤝 Mercado" nessa tela · `tela.js` → `renderTela()` |
| `Online_Btn_InicioTurno_03` | Botão "Sair" nessa tela · `tela.js` → `renderTela()` |
| `Online_Txt_InicioTurno_02` | Registro nessa tela · `tela.js` → `renderTela()` |
| `Online_Txt_EsperaVez_01` | Título "⏳ X está jogando..." (tela de espera de texto, mesa desligada) · `tela.js` → `renderTela()` |
| `Online_Btn_EsperaVez_01` | Botão "🤝 Mercado" na espera · `tela.js` → `renderTela()` |
| `Online_Btn_EsperaVez_02` | Botão "🎯 Objetivo" na espera · `tela.js` → `renderTela()` |
| `Online_Btn_EsperaVez_03` | Botão "🪑 Mesa" (religa a mesa) na espera · `tela.js` → `renderTela()` |
| `Online_Btn_EsperaVez_04` | Botão "Sair" na espera · `tela.js` → `renderTela()` |
| `Online_Txt_EsperaVez_02` | Registro na espera · `tela.js` → `renderTela()` |
| `Local_Btn_VezBot_01` | Botão "🪑 Mesa" na vez do bot, jogo local com mesa desligada (acrescentado ao HTML do bot) · `tela.js` → `renderTela()` |
| `Online_Btn_VezBot_02` | Botão "🎯 Objetivo" na vez do bot, online com mesa desligada · `tela.js` → `renderTela()` |
| `Online_Btn_VezBot_03` | Botão "🪑 Mesa" na vez do bot, online com mesa desligada · `tela.js` → `renderTela()` |
| `Comum_Txt_Vitoria_01` | Título "🏆 X venceu!" · `tela.js` → `renderTela()` |
| `Comum_Txt_Vitoria_02` | Motivo da vitória · `tela.js` → `renderTela()` |
| `Comum_Btn_Vitoria_01` | Botão "Voltar ao menu" no fim da partida · `tela.js` → `renderTela()` |

## Mesa (visão superior)

| Código | O que é · onde está |
|---|---|
| `Comum_Tela_Mesa_01` | Raiz da mesa (cena inteira) · `mesa.js` → `Mesa.tela()` |
| `Comum_Zon_Mesa_01` | Zona de um jogador; tocar abre "Ver jogador" (uid = posição do jogador) · `mesa.js` → `Mesa.zona()` |
| `Comum_Zon_Mesa_02` | Zona de um jogador eliminado (uid = posição) · `mesa.js` → `Mesa.zona()` |
| `Comum_Crd_Mesa_01` | Baralho: recursos, campos, evento geral ou individual (uid = tipo do baralho) · `mesa.js` → `Mesa.baralho()` |
| `Online_Crd_Mesa_02` | Carta de campo da SUA loja, no centro da mesa (uid = posição) · `mesa.js` → `Mesa.tela()` |
| `Comum_Txt_Mesa_01` | Linha "Rodada · vez de X" · `mesa.js` → `Mesa.tela()` |
| `Comum_Txt_Mesa_02` | Dica da área central (varia: loja, "vez de um bot", "sorteada no início") · `mesa.js` → `Mesa.tela()` |
| `Comum_Lst_Mesa_01` | Fila do centro: sua loja ou o registro curto do bot · `mesa.js` → `Mesa.tela()` |
| `Comum_Txt_Mesa_03` | Etiqueta de um evento geral ativo (perto dos baralhos) · `mesa.js` → `Mesa.tela()` |
| `Comum_Lst_Mesa_02` | Barra de botões da mesa · `mesa.js` → `Mesa.tela()` |
| `Online_Btn_ObjetivoMesa_01` | Botão "🎯 Objetivo" da barra (só online; a mesa do jogo local é só observador) · `mesa.js` → `Mesa.tela()` |
| `Online_Btn_MercadoMesa_01` | Botão "🤝 Mercado" da barra (só online) · `mesa.js` → `Mesa.tela()` |
| `Comum_Btn_RegistroMesa_01` | Botão "📜 Registro" da barra (online e jogo local na vez do bot) · `mesa.js` → `Mesa.tela()` |
| `Comum_Btn_OpcoesMesa_01` | Botão "⚙" da barra (opções da mesa) · `mesa.js` → `Mesa.tela()` |
| `Comum_Btn_VelocidadeMesa_01` | Botão "⏩" (velocidade do bot; anfitrião ou jogo local) · `mesa.js` → `Mesa.tela()` |
| `Comum_Btn_SairMesa_01` | Botão "Sair" da barra · `mesa.js` → `Mesa.tela()` |
| `Comum_Win_RegistroMesa_01` | Painel do Registro (eventos + registro) · `mesa.js` → `Mesa.tela()` (conteúdo em `painelHTML()`) |
| `Comum_Txt_RegistroMesa_01` | Título "📜 Registro" do painel · `mesa.js` → `Mesa.painelHTML()` |
| `Comum_Btn_RegistroMesa_02` | Botão ✕ que fecha o painel do Registro · `mesa.js` → `Mesa.painelHTML()` |
| `Comum_Txt_RegistroMesa_02` | Texto do registro no painel · `mesa.js` → `Mesa.painelHTML()` |
| `Comum_Win_OpcoesMesa_01` | Painel de opções da mesa · `mesa.js` → `Mesa.tela()` (conteúdo em `painelHTML()`) |
| `Comum_Txt_OpcoesMesa_01` | Título "⚙ Mesa" do painel · `mesa.js` → `Mesa.painelHTML()` |
| `Comum_Btn_OpcoesMesa_02` | Botão ✕ que fecha o painel de opções · `mesa.js` → `Mesa.painelHTML()` |
| `Comum_Btn_OpcoesMesa_03` | Botão "Girar a mesa no celular em pé: sim/não" · `mesa.js` → `Mesa.painelHTML()` |
| `Comum_Btn_OpcoesMesa_04` | Botão "Usar a tela simples (sem mesa)" · `mesa.js` → `Mesa.painelHTML()` |

## Janelas: moldura comum

| Código | O que é · onde está |
|---|---|
| `Comum_Btn_Janela_01` | Botão "Fechar" de qualquer janela · `janelas.js` → `modal()` |
| `Comum_Btn_Janela_02` | Botão redondo ✕ no canto (celular) de qualquer janela · `janelas.js` → `modal()` |

## Janela Governo

| Código | O que é · onde está |
|---|---|
| `Comum_Win_Governo_01` | A janela do Governo · `janelas.js` → `modal()` |
| `Comum_Txt_Governo_01` | Título "🏛 Governo" · `janelas.js` → `modal()` |
| `Comum_Txt_Governo_02` | Aviso "Aguarde a sua vez" · `janelas.js` → `modal()` |
| `Comum_Btn_Governo_01` | Botão "Pegar empréstimo" · `janelas.js` → `modal()` |
| `Comum_Btn_Governo_02` | Botão "Pagar" · `janelas.js` → `modal()` |
| `Comum_Btn_Governo_03` | Botão "Comprar carta de recurso nível 1" · `janelas.js` → `modal()` |
| `Comum_Btn_Governo_04` | Botão de vender um recurso ao Governo (uid = chave do recurso) · `janelas.js` → `modal()` |
| `Comum_Lin_Governo_01` | Linha da Feira Regional de um recurso (uid = chave) · `janelas.js` → `modal()` |
| `Comum_Inp_Governo_01` | Campo de quantidade da Feira (uid = chave) · `janelas.js` → `modal()` |
| `Comum_Btn_Governo_05` | Botão "Comprar" da Feira (uid = chave) · `janelas.js` → `modal()` |

## Janela Mercado

| Código | O que é · onde está |
|---|---|
| `Comum_Win_Mercado_01` | A janela do Mercado · `janelas.js` → `modal()` |
| `Comum_Txt_Mercado_01` | Título "🤝 Mercado entre jogadores" · `janelas.js` → `modal()` |
| `Comum_Txt_Mercado_02` | O mesmo título quando o Mercado está fechado pelo Embargo · `janelas.js` → `modal()` |
| `Local_Sel_Mercado_01` | Lista "Atuar como" (só jogo local) · `janelas.js` → `modal()` |
| `Comum_Lst_Mercado_01` | Lista "Terrenos à venda" · `janelas.js` → `modal()` |
| `Comum_Lst_Mercado_02` | Lista "Recursos à venda" · `janelas.js` → `modal()` |
| `Comum_Lin_Mercado_01` | Oferta de RECURSO de outro jogador (uid = id da oferta) · `janelas.js` → `modal()` (`oferta`) |
| `Comum_Lin_Mercado_02` | Oferta de CARTA ou terreno (uid = id da oferta) · `janelas.js` → `modal()` (`oferta`) |
| `Comum_Crd_Mercado_01` | Carta dentro de uma oferta (uid = id da oferta) · `janelas.js` → `modal()` (`oferta`) |
| `Comum_Inp_Mercado_01` | Campo "tudo": quantidade a comprar de uma oferta de recurso (uid = id) · `janelas.js` → `modal()` (`btn`) |
| `Comum_Btn_Mercado_01` | Botão "Comprar" de uma oferta (uid = id) · `janelas.js` → `modal()` (`btn`) |
| `Comum_Btn_Mercado_02` | Botão "Cancelar" da sua própria oferta (uid = id) · `janelas.js` → `modal()` (`btn`) |
| `Comum_Lin_Mercado_03` | Linha "Vender recursos" de um recurso (uid = chave) · `janelas.js` → `modal()` |
| `Comum_Inp_Mercado_02` | Campo quantidade ao ofertar um recurso (uid = chave) · `janelas.js` → `modal()` |
| `Comum_Inp_Mercado_03` | Campo preço por unidade ao ofertar um recurso (uid = chave) · `janelas.js` → `modal()` |
| `Comum_Btn_Mercado_03` | Botão "Ofertar" um recurso (uid = chave) · `janelas.js` → `modal()` |
| `Comum_Lst_Mercado_03` | Lista dos seus terrenos para lançar oferta · `janelas.js` → `modal()` |
| `Comum_Lst_Mercado_04` | Lista das cartas da sua mão para lançar oferta · `janelas.js` → `modal()` |
| `Comum_Lin_Mercado_04` | Linha de lançar oferta de uma carta (uid = uid da carta) · `janelas.js` → `modal()` (`lancar`) |
| `Comum_Inp_Mercado_04` | Campo preço da oferta de carta (uid = uid da carta) · `janelas.js` → `modal()` (`lancar`) |
| `Comum_Btn_Mercado_04` | Botão "Ofertar" a carta (uid = uid da carta) · `janelas.js` → `modal()` (`lancar`) |
| `Comum_Crd_Mercado_02` | Sua carta disponível para ofertar (uid = uid da carta) · `janelas.js` → `modal()` (`lancar`) |

## Janelas Objetivo, Espiar e Ver jogador

| Código | O que é · onde está |
|---|---|
| `Comum_Win_Objetivo_01` | A janela do seu objetivo · `janelas.js` → `modal()` |
| `Comum_Txt_Objetivo_01` | Título "🎯 Seu objetivo (secreto)" · `janelas.js` → `modal()` |
| `Comum_Crd_Objetivo_01` | A carta do objetivo · `janelas.js` → `modal()` |
| `Comum_Win_Espiar_01` | A janela "Escolha quem espiar" · `janelas.js` → `modal()` |
| `Comum_Txt_Espiar_01` | Título "👁 Escolha quem espiar" · `janelas.js` → `modal()` |
| `Comum_Btn_Espiar_01` | Botão com o nome de um jogador a espiar (uid = posição) · `janelas.js` → `modal()` |
| `Comum_Win_VerJogador_01` | A janela "Ver jogador" · `janelas.js` → `modal()` |
| `Comum_Txt_VerJogador_01` | Nome do jogador (título) · `janelas.js` → `modal()` |
| `Comum_Txt_VerJogador_03` | Aviso "🔒 Moedas, dívida e estoque ocultos" · `janelas.js` → `modal()` |
| `Comum_Txt_VerJogador_04` | Linha "Cartas na mão: N" · `janelas.js` → `modal()` |
| `Comum_Lst_VerJogador_01` | Lista de fazendas (campos) do jogador · `janelas.js` → `modal()` |
| `Comum_Crd_VerJogador_01` | Carta de um campo do jogador · `janelas.js` → `modal()` |
| `Comum_Btn_VerJogador_02` | Botão "Ver recursos" · `janelas.js` → `modal()` |
| `Comum_Lst_VerJogador_02` | Sua mão (só quando é você) · `janelas.js` → `modal()` |
| `Comum_Crd_VerJogador_02` | Carta da sua mão nessa janela · `janelas.js` → `modal()` |
| `Comum_Txt_VerJogador_02` | Título "X — recursos plantados" · `janelas.js` → `modal()` |
| `Comum_Lst_VerJogador_03` | Galeria dos recursos plantados · `janelas.js` → `modal()` |
| `Comum_Crd_VerJogador_03` | Carta de um recurso plantado · `janelas.js` → `modal()` |
| `Comum_Btn_VerJogador_01` | Botão "Voltar às fazendas" · `janelas.js` → `modal()` |

## Painel Dev (Local)

| Código | O que é · onde está |
|---|---|
| `Local_Win_Dev_01` | A janela do painel Dev (só jogo local) · `janelas.js` → `modal()` |
| `Local_Txt_Dev_01` | Título "🛠 Dev" · `janelas.js` → `modal()` |
| `Local_Sel_Dev_01` | Lista "Jogador alvo" · `janelas.js` → `modal()` |
| `Local_Inp_Dev_01` | Campo "Valor" usado pelos botões · `janelas.js` → `modal()` |
| `Local_Btn_Dev_01` | Moedas: "Definir" · `janelas.js` → `modal()` |
| `Local_Btn_Dev_02` | Moedas: "Somar" · `janelas.js` → `modal()` |
| `Local_Btn_Dev_03` | Dívida: "Definir" · `janelas.js` → `modal()` |
| `Local_Btn_Dev_04` | Cofre do governo: "Definir" · `janelas.js` → `modal()` |
| `Local_Btn_Dev_05` | Botão de somar o valor a um recurso (uid = chave) · `janelas.js` → `modal()` |
| `Local_Sel_Dev_02` | Lista da carta de recurso a dar · `janelas.js` → `modal()` |
| `Local_Sel_Dev_03` | Lista do nível da carta · `janelas.js` → `modal()` |
| `Local_Chk_Dev_01` | Caixa "ignorar limite da mão" · `janelas.js` → `modal()` |
| `Local_Btn_Dev_06` | "Dar à mão" · `janelas.js` → `modal()` |
| `Local_Sel_Dev_04` | Lista do campo onde plantar direto · `janelas.js` → `modal()` |
| `Local_Btn_Dev_07` | "Plantar direto neste campo" · `janelas.js` → `modal()` |
| `Local_Sel_Dev_05` | Lista do plantio a mudar de nível · `janelas.js` → `modal()` |
| `Local_Btn_Dev_08` | "Definir nível do plantio" · `janelas.js` → `modal()` |
| `Local_Sel_Dev_06` | Lista do campo a dar ou pôr à venda · `janelas.js` → `modal()` |
| `Local_Btn_Dev_09` | "Dar ao jogador" (campo) · `janelas.js` → `modal()` |
| `Local_Btn_Dev_10` | "Pôr à venda" (campo) · `janelas.js` → `modal()` |
| `Local_Btn_Dev_11` | "Limpar área de compra" · `janelas.js` → `modal()` |
| `Local_Sel_Dev_07` | Lista do objetivo a trocar · `janelas.js` → `modal()` |
| `Local_Btn_Dev_12` | Objetivo: "Trocar" · `janelas.js` → `modal()` |
| `Local_Sel_Dev_08` | Lista do evento geral · `janelas.js` → `modal()` |
| `Local_Btn_Dev_13` | "Ativar evento geral" · `janelas.js` → `modal()` |
| `Local_Sel_Dev_09` | Lista do evento individual · `janelas.js` → `modal()` |
| `Local_Btn_Dev_14` | "Aplicar ao jogador" (evento individual) · `janelas.js` → `modal()` |
| `Local_Btn_Dev_15` | Partida: "Definir rodada" · `janelas.js` → `modal()` |
| `Local_Btn_Dev_16` | Partida: "Avançar rodada" · `janelas.js` → `modal()` |
| `Local_Btn_Dev_17` | Partida: "Zerar compras de campo do turno" · `janelas.js` → `modal()` |
| `Local_Btn_Dev_18` | Partida: "Limpar Mercado" · `janelas.js` → `modal()` |
| `Local_Btn_Dev_19` | Partida: "Ver tudo: ligado/desligado" · `janelas.js` → `modal()` |
| `Local_Btn_Dev_20` | Partida: "Declarar vitória" · `janelas.js` → `modal()` |

## Janelas sobrepostas: zoom, campo, carta, melhoria

| Código | O que é · onde está |
|---|---|
| `Comum_Win_Zoom_01` | Carta ampliada (toque numa carta) · `zoom.js` → ouvinte de clique do documento |
| `Comum_Crd_Zoom_01` | A cópia ampliada da carta · `zoom.js` → ouvinte de clique do documento |
| `Comum_Btn_Zoom_01` | Botão "🌱 Plantar" da carta ampliada (ativo ou desativado) · `zoom.js` → `zoomExtra()` |
| `Comum_Txt_Zoom_01` | Aviso abaixo do Plantar ("Aguarde a sua vez…", "Nenhum campo aceita…") · `zoom.js` → `zoomExtra()` |
| `Comum_Win_Campo_01` | Janela de um campo seu (plantios e melhorias) · `zoom.js` → `Z.field()` |
| `Comum_Txt_Campo_01` | Título "Plantios (vagas livres: x/y)" · `zoom.js` → `Z.field()` |
| `Comum_Lin_Campo_01` | Linha de um plantio do campo (uid = posição do plantio) · `zoom.js` → `Z.field()` |
| `Comum_Btn_Campo_01` | Botão "Ver carta" do plantio (uid = posição) · `zoom.js` → `Z.field()` |
| `Comum_Btn_Campo_02` | Botão "Melhorar" o plantio (uid = posição) · `zoom.js` → `Z.field()` |
| `Comum_Btn_Campo_03` | Botão desativado "Nível máximo" (uid = posição) · `zoom.js` → `Z.field()` |
| `Comum_Win_Carta_01` | Janela "ver carta plantada" · `zoom.js` → `Z.card()` |
| `Comum_Txt_Carta_01` | Nome e recurso da carta plantada · `zoom.js` → `Z.card()` |
| `Comum_Btn_Carta_01` | Botão "Voltar" (ao campo) · `zoom.js` → `Z.card()` |
| `Comum_Win_Melhoria_01` | Animação de melhoria de nível · `zoom.js` → `Z.anima()` |

## Chat (Online)

| Código | O que é · onde está |
|---|---|
| `Online_Btn_Chat_01` | Botão redondo 💬 fixo na tela (abre/fecha o chat; com contador) · `chat.js` → `Chat.cria()` |
| `Online_Txt_Chat_03` | Contador vermelho de mensagens não lidas · `chat.js` → `Chat.pinta()` |
| `Online_Win_Chat_01` | O painel do chat · `chat.js` → `Chat.cria()` |
| `Online_Txt_Chat_01` | Título "💬 Chat da sala" · `chat.js` → `Chat.abre()` |
| `Online_Btn_Chat_02` | Botão ✕ que fecha o chat · `chat.js` → `Chat.abre()` |
| `Online_Lst_Chat_02` | Faixa dos silenciados (anfitrião) · `chat.js` → `Chat.abre()`/`htmlMudos()` |
| `Online_Btn_Chat_05` | Botão ✕ que libera um silenciado (anfitrião) · `chat.js` → `Chat.htmlMudos()` |
| `Online_Lst_Chat_01` | Lista de mensagens · `chat.js` → `Chat.abre()`/`htmlLista()` |
| `Online_Lin_Chat_01` | Uma mensagem (uid = id da mensagem) · `chat.js` → `Chat.htmlLista()` |
| `Online_Btn_Chat_04` | Botão 🔇/🔊 que silencia ou libera quem escreveu (anfitrião) · `chat.js` → `Chat.htmlLista()` |
| `Online_Txt_Chat_02` | Linha de nota/aviso do chat · `chat.js` → `Chat.abre()` |
| `Online_Inp_Chat_01` | Campo de texto da mensagem · `chat.js` → `Chat.abre()` |
| `Online_Btn_Chat_03` | Botão "Enviar" · `chat.js` → `Chat.abre()` |

## APOSENTADOS

Códigos que existiram e foram retirados. Nunca são reaproveitados.

| Código | Era | Retirado porque |
|---|---|---|
| `Local_Btn_Config_02` | Botão "Ver códigos de interface" na tela Configurações | virou o botão fixo uKey no alto (`Comum_Btn_Topo_01`) |
| `Local_Inp_NovoJogo_01` | Campo "Jogadores (2-6)" do Novo Jogo | o Novo Jogo agora mostra sempre as 10 linhas; entra na partida quem tem nome ou bot |
| `Local_Sel_NovoJogo_01` | Lista "Quem começa" do Novo Jogo (versão da Fase 18) | removida na Fase 18; a lista voltou na Fase 19 com OUTRO código (`Local_Sel_NovoJogo_02`) |
| `Online_Inp_CriarSala_02` | Campo "Jogadores na sala (2 a 10)" do Criar Sala | a sala nasce sempre com todas as vagas (10) |
| `Online_Inp_Sala_01` | Campo "Jogadores na sala" do anfitrião | a sala nasce sempre com todas as vagas (10) |
