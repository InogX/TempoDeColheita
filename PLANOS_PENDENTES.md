# Tempo de Colheita — Planos pendentes

**Situação (06/12/2026):** os **códigos de interface (uKey) estão resolvidos** (item K1: 285 códigos em 12 arquivos, botão **uKey** fixo no alto, lista em `CODIGOS_INTERFACE.md`, teste `teste_codigos.js`); falta só `bot.js` e `online.js` (ver K). O **foco agora é a parte visual (item L)**. Antes disso, em 30/11: o online está **finalizado (Fases 0 a 11)**, com Chat (12), Loja por jogador (13), Mesa M1 e M2 (14) e a **Fase 15** (registro privado, resumo por turno, janela do Objetivo), tudo **aprovado pelo dono no PC, no Android e no iPhone**. A **segurança (Sessão 1) está resolvida**. A bateria de testes em Node está **toda verde** (13 execuções, rodadas pelo painel de testes). Pendente: um bug da mesa girada, o extrato e as decisões da seção 2. A partida longa (Sessão 2) virou **opcional**: o que decidia algo já foi resolvido.

**Como usar numa conversa nova:** envie este arquivo + `FICHAS_TECNICAS.md` (a versão **atualizada**, com a seção da Fase 15) + `PLANO_MOBILE_BOT_ONLINE (finalizado - pendente testes).md` + **`CODIGOS_INTERFACE.md`** (a lista viva dos códigos) + os arquivos que o item pede (ver a **seção 5**). Uma etapa por conversa.

**Escala de complexidade** (estimativa minha; onde eu ainda não vi os arquivos, está dito):
- **Baixa:** uma conversa curta, poucos arquivos, poucas decisões.
- **Média:** uma conversa inteira, vários arquivos ou várias idas e vindas com o dono.
- **Alta:** mais de uma conversa, ou mexe nas regras do banco / em decisões grandes de design.

---

## 1. Testes e bugs

### Já confirmado pelo dono (não precisa repetir)
- [x] **Sessão 1 (segurança):** Rules Playground (17 simulações), restrição da chave de API ao domínio, regras fora do modo de teste, Enforce HTTPS e nada de Blaze/Upgrade. Dono: "tudo resolvido".
- [x] **Fase 15 no PC e nos celulares:** janela do Objetivo (centralizada, letra maior), resumo por turno ("recurso +X/turno … moeda -Y/turno") e registro sem a informação sigilosa dos outros (o que plantou e o que gerou no turno).
- [x] **Aviso de versão antiga:** um celular com versão desatualizada mostra o aviso para dar F5.
- [x] **Partida real:** 3 humanos + 1 bot, em PC, Android e iOS. Chat, zoom das cartas, mesa e botões funcionam em todos; jogaram tranquilamente.
- [x] **Espiar** (evento individual) e **Tudo à vista** (evento geral) funcionam.
- [x] **Chat nos celulares:** iPhone, Android e PC conseguem digitar normalmente.

### Bug aberto (prioridade 1: rápido)
- [ ] **Mesa girada no celular:** com a opção "Girar a mesa no celular em pé" (⚙) ligada, a mesa fica deitada normalmente; **se o celular for virado, a tela "desconfigura" e fica como se estivesse com zoom**. Falta: reproduzir (aparelho, navegador, em qual orientação começou), e o dono mandar um print. **Hipótese minha, não verificada:** a mesa gira por CSS quando a tela está em pé; ao virar o aparelho o jogo redesenha, mas as medidas do palco (`cqw`/`vw`/`vh`) podem ficar as do estado anterior. *Complexidade: baixa a média.* **Por enquanto:** ⚙ → desligar a rotação. Arquivos: `mesa.js`, `style.css`, `tela.js`.

### Para o dono verificar: Fase 16 (jogo local)
- [x] **Novo Jogo (PC e celular):** os botões 🤖 Fácil / 🤖 Normal ao lado do nome marcam e desmarcam; marcar preenche "Bot 1", "Bot 2"...; o nome que você digita não é trocado; a partida começa com os bots certos.
- [x] **Vez do bot no jogo local:** aparece a mesa (sem moedas, estoque nem mão de ninguém); 📜 Registro, ⚙ e ⏩ funcionam; tocar numa zona não revela nada do bot.
- [x] **⚙ → "Usar a tela simples"** na vez do bot: volta a tela de sempre, com o botão 🪑 Mesa para religar. E a vez de humano continua a tela de sempre.

### Para o dono verificar: Tutorial guiado (Fase 17, etapa 2)
- [x] **Como jogar (telas):** funcionam no jogo e no teste (dono, 30/11); os ajustes de texto pedidos foram aplicados (turno e Evento Geral, "1, 2 ou 3 vagas", cromado em destaque, só nível 1 na mão, falência, "uma oferta ativa para cada recurso", menos "você").
- [ ] **Tutorial guiado (PC e celular):** jogue a lição inteira: o painel aparece embaixo ou em cima sem cobrir o que deve ser tocado; o destaque amarelo acompanha cada toque (inclusive carta → 🌱 Plantar → campo); no Mercado a quantidade e o preço já vêm preenchidos; o Bot Guia compra a oferta no turno 2; no fim "Continuar jogando" e "Voltar ao menu" funcionam.
- [ ] **Texto da lição:** leia as dicas e diga o que corrigir, cortar ou acrescentar. Se algo ficar confuso, mande o **número do passo** (o painel mostra "passo X de 26") e um print.
- [ ] **Menus:** "🎓 Tutorial" no Jogar Local abre a partida guiada; "📖 Como jogar" no menu principal abre as telas; a última tela das regras tem o botão "Praticar numa partida guiada".

### Para o dono verificar: ajustes da Fase 17 (Mercado, evento individual, Campos)
- [ ] **Mercado, comprar parte (PC e celular):** a oferta de recurso de outro jogador tem o campo de quantidade ao lado de "Comprar"; com um número compra só aquela parte (a oferta continua com o resto); vazio compra tudo; a oferta do próprio jogador só tem "Cancelar".
- [ ] **Mercado online (2 aparelhos):** digitar a quantidade e esperar uma visão nova chegar **não apaga** o número (o `online.js` guarda o que se digita; o campo novo tem id dinâmico `bq<id>` e eu não vi esse arquivo, então só o teste real confirma).
- [ ] **Evento individual:** numa partida 1x1 (ou com bot), o evento individual do bot **não aparece** no registro nem na caixa de eventos; o seu continua aparecendo para você.
- [ ] **Como jogar, Campos:** 3 campos comuns e 3 cromados (1, 2 e 3 vagas) com a arte real, e as legendas legíveis no celular.

### Para o dono verificar: uKey e testes de 06/12
- [ ] **Botão uKey no celular e no PC:** com o modo Dev ligado aparece um botão **"uKey"** fixo e centralizado no alto, em qualquer tela (inclusive celular deitado, onde o cabeçalho some). Toque: cada botão e cada aba passa a mostrar o **código no lugar do texto**; o botão fica roxo; **tocar de novo desliga**. O toque nunca é interceptado (os botões continuam agindo). Campos de digitar e listas ganham contorno roxo. Fechar a aba desliga. Saída de emergência: `?codigos=off` no endereço. *(Corrige o travamento da primeira versão, que bloqueava todo toque e guardava "ligado" no `localStorage`; a chave antiga é apagada sozinha ao carregar.)*
- [ ] **Rodar a bateria completa no painel** com os arquivos desta rodada. Último relatório (06/12): só `teste_fase7.js` (nos dois modos) e `teste_registro.js` falhavam, por **teste desatualizado**: eles ainda exigiam o evento individual do bot como **público** (decisão da Fase 7); desde a **Fase 17 é privado de todos**, e o código (`acoes-turno.js`, `visao.js`, `tela.js`) já era assim. Os dois testes foram atualizados para exigir o **privado**. `teste_tutorial.js` também estava desatualizado (botão do Jogar Local agora é "🎓 Tutorial" com `Guia.inicia()`; o texto diz "até N compras de campo"): ajustado e passou. **Esperado: tudo verde**; se algo falhar, mande o `relatorio_falhas_*.md`.
- [ ] **Decisão do nome:** o botão 📜 Registro da mesa ficou `Comum_Btn_RegistroMesa_01` (aparece também no jogo local, na vez do bot). Se o dono preferir `Online_`, troca-se um nome em `mesa.js` e uma linha no `CODIGOS_INTERFACE.md`.

### Sessão 2: uma partida longa — ✅ **resolvida na prática; o que sobra é opcional**
Junta num mesmo jogo: partida longa, consumo, sala lotada e as pendências menores. Pode ser dividida em duas conversas de jogo (2A: rodadas 1 a 7; 2B: segue até 20+). **Situação (30/11/2026):** os itens que decidiam algo estão resolvidos (marcados abaixo, com a origem de cada um). Sobram só o zoom do iPhone nos campos de número (a confirmar) e a partida longa em si (20+ rodadas, 8 vagas), que passou a ser opcional.

**Montagem:** sala de **8 vagas**. Se tiver 5 aparelhos, use 5 humanos + 3 bots (os bots contam como vaga; é o mais perto de "sala lotada" que dá sem 8 aparelhos). Um dos aparelhos deve ser o **iPhone**, outro o **Android** e o anfitrião no **PC**. Jogue **20 rodadas ou mais**.

**Antes de começar:** anote *Download* e *Armazenamento* na aba **Uso** (Realtime Database).

**Durante a partida (nesta ordem; aproveite o jogo normal, não precisa parar tudo):**
1. **Rodada 1 a 3: pendências de jogada (convidado):**
   - [x] **Toque duplo:** compra **um** só e mostra um aviso no segundo toque enquanto carrega (confirmado pelo dono em 30/11).
   - [x] **Recusa que só o anfitrião sabe:** as recusas do Mercado funcionam (confirmado).
   - [x] **Melhorar plantio como convidado:** funciona sem problemas (confirmado).
2. **Qualquer rodada: Mercado e teclado (celular e iPhone):**
   - [x] Fora da sua vez, abra o Mercado, digite quantidade e preço, e **espere o outro jogar**: o texto não some, a janela não volta ao topo, o teclado não fecha. Repita com o Mercado aberto na vez do bot. *(O chat já foi confirmado; falta confirmar especificamente o Mercado.)* *(confirmado em 30/11 no PC e no celular: a janela não fecha, o texto fica e o jogador consegue ofertar na vez dos outros, como deve ser)*
   - [ ] **iPhone:** ao tocar nos campos de número do Mercado, a página **não dá zoom** estranho. (Se der, me avise: é um caso comum do Safari, correção pequena.) *(ainda não confirmado este ponto específico do iPhone)*
3. **Quando sair:**
   - [x] **Espiar:** confirmado (só quem tem o evento vê a escolha; o espiado some no fim do turno).
4. **Perto da rodada 10:**
   - [x] Anote a aba **Uso** (consumo parcial). **Dispensado (30/11):** o total do mês é a soma de todos os dias, então nenhum dia passou de 12,05 MB (cerca de 3,3% do limite de 360 MB/dia); uma leitura parcial não muda nenhuma decisão.
5. **Meio da partida: outro navegador/aparelho:**
   - [x] Um convidado sai (ou fecha o navegador) e tenta voltar pelo código **em outro navegador**. Esperado: como o login anônimo fica guardado no navegador, **não volta à partida em andamento** (um bot assumiu a vaga). Anote a mensagem que aparecer. *(resultado: a mensagem foi "a partida já começou" e ele não voltou, como esperado)*
6. **Ao final (partida acabando):**
   - [x] Aba **Uso** de novo. Anote: rodadas jogadas, aparelhos humanos, duração, download total. **(Depois − Antes) ÷ rodadas = download por rodada**; ÷ nº de convidados = por jogador. *(resolvido indiretamente: o que importava era saber se estamos longe dos limites, e o total do mês responde. O número por rodada se mede depois do extrato, se for útil.)*
   - [x] **Armazenamento volta a quase zero** (a sala é apagada ao sair) e a sala sumiu do console. *(confirmado: o armazenamento está em KB e só a sala viva aparece no console)*
   - [x] Nenhuma mensagem "sem permissão" durante a partida. *(confirmado: nunca apareceu)*
7. **Depois de sair (2 min):**
   - [x] **Limpeza de salas:** crie e feche 2 salas de teste e crie uma terceira. No console só devem sobrar as salas vivas. *(confirmado pelo dono: já feito várias vezes e só a sala aberta aparece)*

**Já medido (para comparar):**
- Sala de 5 aparelhos, 7 rodadas = 4,41 MB de download (≈ 630 KB por rodada na sala toda); armazenamento 11,27 KB.
- Firebase em 30/11/2026 (mês de novembro): **12,05 MB de download no total**, armazenamento atual 24,6 KB, **pico de 3 conexões** (limite 100) e **carga de pico 1%**. Regras: 3,3 mil permissões e **4 negações no mês, todas por volta do dia 4**; nenhuma na última partida.
- Com 360 MB/dia, cabem dezenas de partidas assim. Como o total do mês (12,05 MB) é a soma de todos os dias, **nenhum dia passou disso**: cerca de 3,3% do limite diário.

### Sem urgência / só se aparecer
- Sala de **8 aparelhos humanos** de verdade (não dá para simular com abas do mesmo navegador: elas compartilham o mesmo login).
- Mesa com **5 a 10 jogadores** e o **Mercado/chat com a mesa girada** (teclado): o dono aprovou a mesa e os botões; estes casos só se aparecerem numa partida maior.
- **Partida longa opcional** (20+ rodadas, sala de 8 vagas com 5 humanos + 3 bots): já não decide nada. Vale quando houver gente, para ver a mesa com 8 jogadores e a estabilidade em partida longa.
- Se algum teste acima falhar: me mande o passo, o aparelho e o que apareceu (print ajuda), e eu corrijo em mudança pequena.

---

## 2. O que falta desenvolver

| # | Item | Categoria | Complexidade | Situação |
|---|---|---|---|---|
| I | **Extrato do jogador** (tudo que ele gerou e consumiu na partida) | Regras / tela | **Média** | **Próximo passo combinado** (ver I) |
| C ✅ | **Tutorial** (Como jogar + partida guiada) | Conteúdo + tela | feito | **Pronto; falta o dono jogar a partida guiada** (seção 1) |
| D | **`qa.html`** | Ferramenta do dono | **Baixa a média** | Adiado pelo dono; também é o caminho para **centenas de partidas** de dados |
| A | **Balanceamento** | Regras / design | **Média** | Dono: "parece agradável"; garantia precisa de muito mais dados (A3 a A6 abaixo) |
| F2 | **Mais incentivo ao uso da loja/trava e destaque ao Mercado** | Regras / design | **Média** | Ideia futura (ver F2) |
| B | **VFX** | Visual | **Baixa a média** | Sem urgência |
| G | **Mesa: M3, M4, M5** e o **bug da mesa girada** | Visual / online | **M3 alta, M4 média, M5 média (opcional)** | M1 e M2 aprovados; o dono trará o novo layout quando quiser mudar |
| E | **Buscar Partida** | Online / social | **Alta** | Só se o jogo ganhar público |
| F ✅ | Loja de campos por jogador, com trava | Regras / design | feito | Aprovada em jogo real (ver F2) |
| H ✅ | Registro privado, resumo por turno, janela do Objetivo (Fase 15) | Regras / tela | feito | Aprovado pelo dono |
| J ✅ | Jogo local: botões de bot e mesa na vez do bot (Fase 16) | Tela | feito | Aprovado pelo dono |
| K1 ✅ | **Códigos de interface (uKey)** | Estrutura | feito | **Pronto** (convenção, helper `cid`, 285 códigos, botão uKey, teste). Falta só `bot.js` e `online.js` (ver K) |
| K2 | **Arquivo único de textos** (`textos.js`) | Estrutura | **Média** | Avaliado, ainda **não feito**; começar por `menu.js` e `lobby.js` (ver K) |
| K3 | **Separação dev × retail** (um só código-fonte, script de publicação, Firebase dev) | Estrutura | **Média** | **Planejado** para depois da parte visual (ver K) |
| L | **Parte visual** do jogo | Visual | a definir com o dono | **Próximo foco do dono**; os códigos de interface já estão prontos para ela (ver K, "Regras para a parte visual") |

### I. Extrato do jogador: **próximo passo combinado**
- **O que é:** o jogador vê tudo que **ele mesmo** gerou e consumiu na partida: moedas e cada recurso. Só do próprio jogador (nunca dos outros).
- **Tela:** os **totais da partida** em cima e a **tabela por rodada** embaixo. Os bots também registram (necessário para o teste).
- **Categorias:** produção, manutenção, juros, empréstimo (entrada e pagamento), venda ao Governo, Mercado (compra e venda), compra de campo/carta, melhoria de plantio, Feira, eventos (Recessão, Imposto, Auxílio, Alta demanda...), evento individual e ajustes do painel Dev.
- **Cuidado que já conheço:** ao ofertar um recurso no Mercado, `A.listRes` tira o recurso do estoque (fica "reservado" e volta se a oferta for cancelada). Isso **não é consumo**: precisa de uma categoria própria, senão o extrato mente.
- **Teste (o essencial):** para todo jogador e em várias partidas de bots, **valor inicial + soma do extrato = valor atual** (moedas e cada recurso). Qualquer ponto de gravação esquecido quebra o teste. Também: visão de outro jogador não contém o extrato alheio; save antigo carrega com extrato vazio.
- **Custo online (estimativa; confirmar com a aba Uso antes/depois de uma partida feita já com o extrato):** cada ação reenvia a visão inteira, então o extrato aumenta a visão. Estimativa de 5 a 15% sobre os ~630 KB por rodada. **Plano B** se pesar: o anfitrião guarda o extrato completo e o convidado recebe só os totais + as últimas rodadas.
- **Pontos onde gravar:** `A.go` (produção, manutenção, evento individual), `nextRound` e `efeitoImediato` (juros, evento geral, Recessão, Imposto, Auxílio), `fimDeRodada` (Alta demanda), `A.buyF`, `A.extra`, `A.loan`, `A.pay`, `A.sell`, `A.buyFeira`, `A.up`, `A.buyM` e `A.listRes`/`A.cancel`, e o painel Dev.
- **Estratégia:** `logP`/`logDe` e `prodPlot`/`fluxoTurno` (Fase 15) já existem; o extrato reaproveita o mesmo padrão de "só o dono vê".

### C. Tutorial: ✅ **feito (falta o dono verificar a partida guiada)**
- **📖 Como jogar** (menu principal): 11 telas de regras (`tutorial.js`), com o texto lendo as regras do jogo. Aprovado e ajustado pelo dono em 30/11.
- **🎓 Tutorial** (Jogar Local): **partida guiada** (`guia.js`): 26 passos em 3 turnos contra o Bot Guia, com painel de dicas, destaque do que tocar e explicação de cada mecânica no momento em que aparece: objetivo, Evento Geral, comprar e **travar** campo, plantar, resumo por turno, produção, **Mercado** (oferta que o Bot Guia compra), Governo e "Ver jogador". Termina com "Continuar jogando" ou "Voltar ao menu".
- **Detalhes:** `FICHAS_TECNICAS.md` (Fase 17). Testes: `teste_tutorial.js` (30) e `teste_guia.js` (1229).
- **Ficou de fora de propósito (cabe numa etapa 3, se quiser):** melhorar plantio (precisa de 100 unidades do mesmo recurso, longe demais para uma lição de 3 turnos), empréstimo na prática, Feira e evento individual. Estão nas telas do Como jogar.
- **Se mudar as regras ou as cartas:** os textos das telas acompanham o editor; o guia usa nomes e números das regras, mas o **roteiro** (3 turnos, ordem dos passos) é fixo em `guia.js`.

### D. `qa.html`: complexidade **baixa a média**
- **Situação:** adiado pelo dono (ele ajusta). Avisos já no plano: `menu()` agora abre o menu principal; recusas antes silenciosas agora chamam `alert`; o QA chama `A.*` direto, então **não testa a camada de comandos**.
- **Novo:** o dono quer usá-lo para obter **centenas de partidas** de dados de balanceamento.
- **Para eu ajudar:** enviar o `qa.html` atual (e `qa_resumo.txt`, se houver). Não vi o arquivo, por isso a estimativa é aproximada.
- **Observação:** os testes em Node cobrem boa parte do que o QA cobriria; o `qa.html` é útil para **você** testar no navegador sem Node.

### A. Balanceamento: **3 rodadas feitas** (ver `RELATORIO_BALANCEAMENTO.md`, seção "Rodada 3")
- **Feito:** 2 a 6 jogadores calibrados, com a loja por jogador; `cartas.js` com os números novos; metas de moedas por tabela (`FMOEDA`), `floorUntil` e metas de construção por tamanho. Verificação com os arquivos reais: 0 erros de 2 a 10 jogadores.
- **Dono (30/11):** o ritmo **parece agradável**. Para ter garantia seriam necessárias centenas de partidas, que virão com o `qa.html` (item D).
- **Sub-itens que sobraram (todos esperam mais dados com humanos):**
  - **A3. `lvl3crops` (0 a 9%):** mediana isolada 26 rodadas; decidir se vira objetivo de partida longa, se muda a regra ou se é aliviado. *Média.*
  - **A4. Mercado (`mSales`, `mUnits`, `mAll`, `mSellTo`):** inflados por bots; esperar o teste com humanos ou desligar com `minJ` 99. *Baixa.* **Ligado ao F2:** com humanos usando pouco o Mercado, esses objetivos podem ficar difíceis.
  - **A5. Partidas de 5 a 6+ jogadores:** objetivos de construção com 5 a 8% (a partida acaba em ~13 rodadas). Medir de novo depois de jogar. *Média.*
  - **A6. Concentração de dinheiro:** só olhar se as partidas parecerem "decididas cedo". *Média a alta.*
- **Ferramentas:** `balanceamento_medicao.zip` (com `solo_nx.js`, que escolhe o tamanho da partida; sem o `dev.js`, crie um arquivo vazio com esse nome).

### F2. Mais incentivo à loja/trava e destaque ao Mercado: **ideia futura**
- **Observação do dono (30/11):** em jogo com pessoas, a loja por jogador e a trava **não foram muito usadas**; dá para vencer sem pensar nelas. Seria interessante ter **mais formas de incentivar o uso** da mecânica. O dono suspeita que seja consequência de ter testado a maior parte com bots (o Mercado quase não era usado) e de os jogadores não terem sido ensinados.
- **Plano:** primeiro o **Tutorial (C)** e mais partidas com humanos; **depois** decidir se é preciso mexer nas regras (por exemplo, dar mais motivo para travar ou para usar o Mercado). *Média, mexe em regra e em balanceamento.*
- **Cuidado:** qualquer mudança aqui afeta o balanceamento (A) e o bot; decidir antes de medir de novo.

### B. VFX: complexidade **baixa a média**
- **O que é:** efeitos visuais. Já existe um **gancho vazio** `Z.fx(el)` no `zoom.js` para a animação de melhoria (a animação em si já existe).
- **Baixa** se for só CSS/animações simples em pontos já conhecidos (melhoria de carta, plantio, compra); **média** se quiser efeitos em vários momentos (produção, vitória, eventos) ou partículas. Sem bibliotecas pagas; precisa rodar bem no celular.
- **Falta saber:** quais efeitos e em quais momentos.
- **Risco:** desempenho em celular fraco; animação não pode atrapalhar o redesenho online (a tela é redesenhada a cada visão).

### E. Buscar Partida: complexidade **alta**
- **O que é:** achar partida sem digitar código (lista de salas abertas ou fila).
- **Por que é alta:**
  - As regras atuais **proíbem listar** `/salas` (de propósito, por privacidade). Para listar seria preciso um nó novo (ex.: `publicas`) com **regras novas**, que você teria de publicar e eu testar no Playground.
  - Sem servidor (plano gratuito, sem Functions), a lista fica com **salas fantasma**: é preciso limpeza e verificação de "online".
  - **Estranhos jogando juntos:** nomes livres, ninguém modera. É decisão de produto e de segurança.
  - Mais conexões simultâneas e mais download (limites do Spark: 100 conexões, 360 MB/dia).
- **Alternativa mais barata:** continuar só com código e link (já funciona e é o que o jogo foi desenhado para fazer).

### F. Loja de campos por jogador, com trava: ✅ **feita e aprovada em jogo real**
- Cada jogador tem a **sua loja** (visível só para ele), sorteada de novo no início do turno dele; o centro compartilhado deixou de existir. Trava de campo (🔒), com `camposTrava` no editor (padrão 1; 0 desliga). O bot compra da própria loja e trava o que quer e não consegue pagar.
- **Pontas soltas (não travam nada):** (1) `rodada.js` ainda chama `refillCenter`, que enche um `S.center` que ninguém mais usa; (2) `qa.html` e `dev.js`, se mexerem em `S.center`, precisam apontar para `p.loja`; (3) online: a janela "Ver jogador" não mostra a loja dos outros (de propósito).

### G. Mesa (visão superior), Chat e Botão de Objetivo: **M1 e M2 aprovados**
- **Feito:** Chat (Fase 12); botão 🎯 Objetivo (online); **M1** números públicos na visão; **M2** a mesa no lugar da tela de espera e da vez do bot; Editor controla fundo e versos dos baralhos (seção Mesa). O dono testou no PC, Android e iOS e achou a mesa e o posicionamento dos botões **muito bons**.
- **Aberto:** o **bug da mesa girada** (seção 1). O dono trará um **novo layout** da mesa quando chegar a hora de mudar.
- **Ainda não feito:** **M3** mesa na sua vez (mão embaixo, compra da loja, plantar, Governo, Encerrar turno: reaproveita `Cmd` e `Z`; *alta*); **M4** ergonomia no celular (miniaturas, áreas seguras, alvos de toque, movimento reduzido; *média*); **M5** animações (*média, opcional*; cobre parte do VFX do item B).
- **Cuidado:** o `VERSAO` do `online.js` precisa mudar a cada publicação. Não publicar com partida em andamento.

### H. Registro privado, resumo por turno e janela do Objetivo (Fase 15): ✅ **feito e aprovado pelo dono**
- **Registro:** `S.log` só tem linhas **públicas** (e, desde a Fase 17, **nenhum** evento individual é público, nem o de bot); o que revela informação escondida vai para `S.logP` e só o dono lê (`logP`, `logDe` em `consultas.js`). São privados: produção, manutenção, plantar, evoluir, vender ao Governo, comprar na Feira e o evento individual de **qualquer jogador**. `viewFor(i)` envia só o que cada um pode ler. Código que ainda lê `S.log` direto (ex.: `bot.js`) só enxerga as linhas públicas.
- **Resumo por turno:** `prodPlot` e `fluxoTurno` (`consultas.js`) e `fluxoHTML` (`pecas-tela.js`), no HUD e na sua zona da mesa; **a mesma conta de `A.go`**, já com os eventos ativos.
- **Janela do Objetivo:** `.box.obj` e `.card.objcard` (`style.css`, bloco 13).
- **Testes:** novo `teste_registro.js` (30 conferências). `teste_fase7.js` ajustado (a venda agora é privada e o passo confere que o convidado **não** a vê) e `teste_fase4.js` corrigido (16 comandos e `process.exit(1)` quando há falha).

### J. Jogo local: botões de bot e mesa na vez do bot (Fase 16): ✅ feito e aprovado pelo dono
- **Novo Jogo:** botões 🤖 Fácil / 🤖 Normal ao lado do nome (no lugar do select); marcar preenche "Bot X" (X = nº do bot); nome digitado nunca é trocado. Arquivos: `menu.js`, `style.css` (bloco 15).
- **Vez do bot no local:** a mesa em modo observador, só com o que é público (`mesa.js`, `tela.js`, `janelas.js`, `bot.js`, `style.css` blocos 14). Vez de humano segue igual.
- **Testes:** `teste_local_mesa.js` (novo), `teste_fase8.js` (ajustado). Detalhes no `FICHAS_TECNICAS.md` (seção da Fase 16).

### K. Códigos de interface (uKey), textos e separação dev × retail

#### K1 ✅ Códigos de interface (uKey): **resolvido (06/12/2026)**
- **Convenção (decidida com o dono):** `Modo_Tipo_Contexto_NN`, por exemplo `Comum_Btn_Menu_01`, `Online_Btn_RegistroMesa_01`.
  - **Modo:** `Comum` (acontece nos dois modos), `Local` ou `Online` (só existe naquele modo).
  - **Tipo:** `Btn` botão · `Inp` campo de digitar · `Sel` lista de escolha · `Chk` caixa de marcar · `Txt` texto relevante · `Win` janela/painel · `Tela` raiz de uma tela · `Tab` aba · `Crd` carta · `Lst` lista/área com vários itens · `Lin` linha de uma lista · `Zon` zona da mesa.
  - **Contexto:** a área da tela (`Menu`, `Mesa`, `Mercado`...). Quando uma área grande tem funções com elementos próprios, é função + área (`RegistroMesa`, `OpcoesMesa`).
  - **NN:** 2 dígitos, contado dentro de Tipo + Contexto **sem repetir entre modos** (existe `Comum_Btn_Jogo_01`; o Dev é `Local_Btn_Jogo_04`, nunca `Local_Btn_Jogo_01`).
  - **Elemento repetido** (carta da mão, aba de jogador, oferta do Mercado): **um código por tipo**; a instância vai em `data-uid` (posição ou chave do jogo, nunca texto da rede).
- **O que existe:** `codigos.js` (helper `cid(codigo, uid)` + modo uKey), 285 códigos em 12 arquivos (`index.html`, `codigos.js`, `menu.js`, `lobby.js`, `tutorial.js`, `guia.js`, `janelas.js`, `tela.js`, `mesa.js`, `pecas-tela.js`, `zoom.js`, `chat.js`), a **lista completa com "o que é · onde está"** em `CODIGOS_INTERFACE.md` e o teste estático `teste_codigos.js` (convenção, unicidade, todo botão/campo/clicável com código, `mb()` com o 4º argumento, lista = código, aposentados nunca voltam, e os guardas do modo uKey).
- **Botão uKey:** fixo e centralizado no alto, em qualquer tela, só com `REG.devAtivo` (código `Comum_Btn_Topo_01`). Ligado, cada botão e aba mostra o **código no lugar do texto** (só CSS: `body.cid-on` + `::after` com `attr(data-id)`); **não intercepta toque nenhum**; vale só na aba aberta (`sessionStorage`); `?codigos=off` desliga; Alt+Shift+K no PC. O CSS é injetado por `codigos.js` (não está no `style.css`).
- **Falta (pequeno):** `bot.js` (tela da vez do bot, `Bot.tela`) e `online.js` (avisos como o de versão antiga) desenham botões **sem código**: não foram enviados. O teste mostra um AVISO com a contagem. O "Sair" que o `tela.js` procura **por texto exato** dentro do HTML do `bot.js` (`bt.includes(sair)`) fica **sem código de propósito** até os dois arquivos mudarem juntos.
- **Regras para a parte visual (L), para não quebrar nada:**
  1. **Elemento novo = código novo:** próximo número livre do Tipo + Contexto, `${cid('Modo_Tipo_Contexto_NN')}` **dentro do template**, e uma linha nova no `CODIGOS_INTERFACE.md`. O `teste_codigos.js` falha se faltar código num `<button>`, `<input>`, `<select>`, `<textarea>` ou elemento com `onclick`, ou se a lista e o código divergirem.
  2. **Elemento movido ou redesenhado mantém o código.** Elemento removido: o código vai para a seção **APOSENTADOS** e **nunca é reaproveitado**. Mudou de modo (ex.: Local → Comum): nasce código novo e o antigo é aposentado.
  3. **Posição do atributo:** `${cid(...)}` **depois** do `onclick` (testes casam `<button onclick=`, `<button disabled onclick=`) e, em `<input>`, **depois** do `id="..."` (o DOM falso dos testes lê o primeiro `id="`). Botões de menu: `mb(texto, acao, classe, codigo)`. Cartas: passar `cid(...)` no parâmetro `at` de `cardHTML`.
  4. **Não registrar ouvinte de clique/toque no `document` para depuração** (foi o que travou a primeira versão; o teste confere). **Não mexer no CSS do botão `#cid-btn`** nem cobri-lo (`z-index` 100000, fixo no alto ao centro). No modo uKey, botões e abas com `_Btn_`/`_Tab_` perdem o conteúdo e mostram o código (`font-size:0` + `>*{display:none}`): ícones ou imagens dentro de botões **somem só nesse modo**, o que é esperado.
  5. **Cada arquivo que usa `cid` tem uma linha de segurança no topo** (`if (typeof cid === 'undefined') var cid = () => '';`) para os testes que não carregam o `codigos.js`. **Arquivo novo que desenha tela deve ter a mesma linha**, e o `codigos.js` carrega no `index.html` **depois do `config.js` e antes do `menu.js`** (o `menu.js` usa `cid` ao carregar).
  6. Os testes que casam o HTML por expressão regular continuam valendo; a única expressão afrouxada foi a do botão Ofertar em `teste_fase8.js` (`<button onclick="Cmd.listRes('trigo')"`, sem exigir o `>` logo depois).

#### K2. Arquivo único de textos (`textos.js`): **avaliado, ainda não feito**
- **Ideia do dono:** todas as strings num arquivo só, com a opção do texto normal e a do texto da uKey, e o `index` puxando os textos de lá, para editar à mão num lugar só.
- **É possível e não mexe em rede nem em Firebase** (é uma consulta local ao carregar a página). Riscos reais: (1) **tela em branco se um teste ou o `index.html` não carregar o arquivo** (hoje, sem o `codigos.js`, o jogo ainda funciona; com os textos só no arquivo único, não): é preciso acrescentar o arquivo à lista de cada teste, e os testes com lista própria (guia, tutorial, chat...) também; (2) **textos com pedaços variáveis** ("Rodada 3", "X está jogando...") precisam de marcadores `{nome}`; (3) **textos longos** (páginas do Como jogar, passos do guia) não valem a pena e ficam de fora.
- **Plano seguro:** `textos.js` em JavaScript (`const TXT = { Comum_Btn_Menu_01: { txt: 'Jogar Online' }, ... }`, carrega sem rede e sem `fetch`), com o **código do texto = o código do elemento**. Começar só pelos **botões e títulos fixos que já têm código** (cerca de 150 dos 285). Em cada arquivo, **comparar o HTML gerado antes e depois** (se um caractere mudar, parar). Piloto sugerido: `menu.js` e `lobby.js`. *Média.*

#### K3. Dev × retail com um só código-fonte: **planejado (depois da parte visual)**
- **Pedido do dono:** ter **dev e retail sem manter duas cópias completas do projeto**.
- **Proposta (a validar com o dono):** uma constante `MODO` (`'dev'` ou `'retail'`); `dev.js`, o painel Dev, as ferramentas de QA e o botão uKey só existem em dev. Um **script de publicação** (como o painel de testes) gera duas saídas da mesma fonte: `retail/` (sem dev, QA nem testes) e `dev/` (com tudo), cada uma num endereço (ex.: raiz do Pages e `/dev/`). A versão dev deve usar outro caminho no Firebase (ex.: `salas_dev/`) ou projeto separado; as regras do banco precisam cobrir os dois e os limites do Spark são compartilhados. O `qa.html` roda sobre a versão dev e usa os códigos para apontar onde algo falhou.
- **Hoje:** o botão uKey e o painel Dev dependem de `REG.devAtivo` (`config.js`, `devAtivo: 1`). Em retail, os atributos `data-id` são inofensivos.
- **Decisões do dono:** o que a versão dev ganha (ver códigos, painel Dev, QA) e onde publicar a dev (rota do mesmo repositório ou outro). *Média; o Firebase dev separado mexe nas regras do banco.*
- **Arquivos (quando chegar a hora):** os que desenham tela, `config.js`, `dev.js`, `index.html`, `codigos.js`.

---

## 3. Ideias menores e opcionais (só se fizerem falta)
- **Ajuste do zoom no iPhone** nos campos de número: só se o teste mostrar o problema; precisa do `style.css`. *Baixa.*
- **Menos consumo de download:** hoje cada ação reenvia a visão inteira a todos os humanos. Só vale se a medida real mostrar problema; não parece ser o caso (12,05 MB no mês). Reavaliar só se salas cheias (8 humanos) virarem comuns ou depois do extrato. *Baixa a média.*
- **Aviso de versão já na entrada da sala** (hoje é na primeira visão depois do início; já confirmado funcionando): exigiria mudar as regras do banco. *Baixa, mas mexe nas regras.*
- **Mensagem mais clara ao tentar voltar em outro navegador:** hoje aparece "a partida já começou", o que é correto mas não diz o motivo nem o que fazer (voltar pelo navegador em que entrou). Opcional. *Baixa.*
- **Aviso `ExperimentalWarning: localStorage`** nos testes com o Node 26: inofensivo, vem do ambiente de teste.

---

## 4. Ordem por prioridade estratégica (é uma sugestão, a decisão é sua)

| Ordem | Item | Por quê nessa posição |
|---|---|---|
| 1 | **Verificar os ajustes da Fase 17** (seção 1) e o **bug da mesa girada** | Pequenos. O bug só espera um print. |
| 2 | **L. Parte visual** (os **códigos de interface já estão prontos**, item K1; seguir as "Regras para a parte visual") | Foco do dono. Elementos novos já nascem com código. |
| 3 | **I. Extrato do jogador** | Já desenhado; é **tela nova**, então compensa fazer **depois** do visual, para já nascer no visual novo. |
| 4 | **D. `qa.html`** | Dá os dados em volume que faltam para confirmar o balanceamento (A) e a decisão do F2; roda sobre a versão dev. |
| 5 | **K2 (arquivo de textos)** e **K3 (dev × retail)**: piloto em `menu.js`/`lobby.js`, depois script de publicação e Firebase dev | Estrutura; vale fazer com o visual já estável (o K2 muda os mesmos templates que o visual vai reescrever). |
| 6 | **F2 / A3 a A6** | Só depois do tutorial e de mais partidas com humanos. |
| 7 | **B. VFX / G (M3, M4, M5)** | Acabamento; parte disso se mistura com a parte visual. |
| 8 | **E. Buscar Partida** | O mais caro e arriscado; o convite por link cumpre o papel hoje. |
| — | **Sessão 2** (opcional) | Só quando houver gente para uma sala cheia ou partida longa. |

---

## 5. Arquivos para enviar em cada item

**Sempre enviar (em toda conversa):** `PLANOS_PENDENTES.md` (este), `PLANO_MOBILE_BOT_ONLINE (finalizado - pendente testes).md` e `FICHAS_TECNICAS.md` (a versão atualizada) e **`CODIGOS_INTERFACE.md`**. Para testar, use o **painel de testes** (seção 6) e envie o `relatorio_falhas_*.md` se algo falhar.

| Item | Arquivos extras |
|---|---|
| **L. Parte visual** | `style.css`, `index.html`, `codigos.js`, `CODIGOS_INTERFACE.md`, `teste_codigos.js` e os arquivos que desenham a tela que será mexida (`menu.js`, `tela.js`, `janelas.js`, `mesa.js`, `pecas-tela.js`, `cartas-visual.js`, `zoom.js`, `lobby.js`, `chat.js`, `tutorial.js`, `guia.js`), `config.js` e `teste_comum.js` (para não quebrar a bateria). **Leia antes as "Regras para a parte visual" do item K1.** |
| **K2. Arquivo de textos / K3. dev × retail** | `codigos.js`, `CODIGOS_INTERFACE.md`, `teste_codigos.js`, `teste_comum.js` e os testes com lista própria (`teste_tutorial.js`, `teste_guia.js`, `teste_local_mesa.js`, `teste_mesa.js`), todos os arquivos que desenham tela, `index.html`, `config.js`, `dev.js` e, para o K3, `regras_firebase.json`, `PUBLICACAO_FASE11.md`. |
| **Códigos em `bot.js` e `online.js` (fecha o K1)** | `bot.js`, `online.js`, `tela.js` (o "Sair" procurado por texto), `codigos.js`, `CODIGOS_INTERFACE.md`, `teste_codigos.js`. |
| **Bug da mesa girada** | `mesa.js`, `style.css`, `tela.js`, `online.js` (se mexer em `VERSAO`) + **print**, aparelho (iPhone/Android), navegador e orientação em que começou. |
| **I. Extrato** | `consultas.js`, `acoes-turno.js`, `acoes-economia.js`, `acoes-plantio.js`, `acoes-mercado.js`, `rodada.js`, `visao.js`, `tela.js`, `mesa.js`, `pecas-tela.js`, `janelas.js`, `style.css`, `estado.js`, `comandos.js`, `bot.js`, `dev.js`, `online.js`, `teste_comum.js`, `teste_registro.js`, `teste_fase8.js`, `teste_fase9.js`. |
| **Sessão 2** (partida longa, opcional) | Nenhum arquivo. Leve a anotação da aba **Uso** antes/depois e prints dos problemas. Se algo falhar, aí envie o que o item pedir: `online.js`, `tela.js`, `janelas.js`, `style.css` (Mercado/teclado), `zoom.js` (melhorar plantio). |
| **C. Tutorial (ajustes)** | **Textos do Como jogar:** `tutorial.js`. **Roteiro ou dicas da partida guiada:** `guia.js`, `tela.js`, `style.css` + o número do passo e um print. **Histórico (formato texto):** `menu.js`, `style.css`, `index.html` (se criar arquivo novo) e o **texto das regras aprovado por você**, incluindo o Mercado e a loja/trava. **Guiado:** além disso `tela.js`, `acoes-turno.js`, `comandos.js`, `bot.js`, `estado.js`, `config.js`, `cartas.js`. **Interativo com bloqueio de botões:** acrescente `janelas.js` e `zoom.js`. |
| **D. `qa.html`** | `qa.html` (atual), `qa_resumo.txt`, `acoes-turno.js`, `acoes-economia.js`, `acoes-plantio.js`, `acoes-mercado.js`, `comandos.js`, `estado.js`, `menu.js`, e a pasta de testes para comparar. |
| **A. Balanceamento / F2** | `RELATORIO_BALANCEAMENTO.md`, `balanceamento_medicao.zip`, `cartas.js`, `config.js`, `objetivos.js`, `rodada.js`, `cartas-visual.js`, `bot.js`, `comandos.js`, `acoes-turno.js`, `acoes-economia.js`, `acoes-plantio.js`, `acoes-mercado.js`, `estado.js`, `consultas.js`, `editor.html`, `online.js`. Envie as versões atuais. |
| **B. VFX** | `zoom.js` (gancho `Z.fx`), `style.css`, `cartas-visual.js`, `tela.js`. Para efeitos de produção/vitória/eventos: `rodada.js`, `acoes-turno.js`. Para conferir o redesenho online: `online.js`. |
| **E. Buscar Partida** | `rede.js`, `lobby.js`, `menu.js`, `online.js`, `chat.js` (moderação), `regras_firebase.json`, `teste_regras.js`, `PUBLICACAO_FASE11.md`, `style.css`. |
| **G. Mesa (M3 em diante)** | `mesa.js`, `tela.js`, `zoom.js`, `janelas.js`, `visao.js`, `pecas-tela.js`, `bot.js`, `online.js`, `style.css`, `cartas-visual.js`, `config.js`, `editor.html`, `teste_comum.js`, `teste_mesa.js` e o **novo layout** que o dono quiser. |

---

## 6. Ferramenta: painel de testes (`painel-testes/`)
- **Para quê:** rodar toda a bateria em Node e conduzir os testes manuais, no navegador.
- **Como abrir:** dê duplo clique em `iniciar_painel.bat` (ou `node painel.js`) e use `http://127.0.0.1:4173`. Não abra o `painel.html` direto do arquivo.
- **Testes automatizados:** escolha a pasta dos testes e a pasta do projeto (seletor nativo do Chrome/Edge) e execute. O painel roda todos os `teste*.js` (e repete os online sob as regras do Firebase), marca como **falha** qualquer teste que saia com erro **ou** relate falhas na saída, e permite **repetir as falhas N vezes** (classifica em consistente, intermitente ou não reproduziu). Gera `relatorio_falhas_*.md`, escrito para eu ler.
- **Testes manuais:** adicione a pasta com os `.md` (como este arquivo); marque os itens `- [ ]`, **Salvar** grava nos arquivos e **Exportar** junta tudo num resumo da situação.
- **Bateria atual:** todos os `teste*.js` da pasta de testes (inclui `teste_registro`, novo na Fase 15, e **`teste_codigos.js`**, novo em 06/12, que só lê os arquivos). Todos verdes em 30/11/2026 (13 execuções). **Em 06/12:** 3 falhas por teste desatualizado (evento individual do bot privado desde a Fase 17; botão do Jogar Local), já corrigidas nos testes e **a confirmar no painel**. **Atenção:** o `rodar_todos.js` tem lista fixa e **não inclui** `teste_tutorial.js`, `teste_registro.js`, `teste_codigos.js` nem `teste_local_mesa.js`; só o painel roda esses.
- **Dica:** a cada mudança no jogo, rode o painel antes de publicar; se algo falhar, mande o relatório de falhas.
