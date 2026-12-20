// Teste em Node do TUTORIAL (telas): as 11 páginas existem e não têm defeitos (undefined, NaN, tags abertas), os números e nomes vêm das REGRAS e dos DADOS (mudando REG/ASSETS o texto muda), a trava aparece só se estiver ligada,
// a navegação (Próximo, Anterior, Concluir, Sair) volta ao menu certo, e os botões "Tutorial" e "Como jogar" estão nos menus. Carrega os arquivos REAIS: cartas, estado, cartas-visual, consultas, pecas-tela, menu, tutorial. Peça FALSA: só o config.js (K, CROPS, CROP_PRICE).
const vm = require('vm'), fs = require('fs'), dir = __dirname + '/';
const sb = { console }; sb.window = sb; vm.createContext(sb);
const run = (c, n) => vm.runInContext(c, sb, { filename: n }), ev = c => vm.runInContext(c, sb);
let falhas = 0, certos = 0; const ok = (c, m) => { if (c) certos++; else { falhas++; console.log('  FALHOU:', m); } };

run(`var APP = { innerHTML: '' }; var document = { getElementById: () => null, querySelector: s => s === '#app' ? APP : null, querySelectorAll: () => [] }; var localStorage = {}; var Lobby = {};`, 'ambiente');
run(fs.readFileSync(dir + 'cartas.js', 'utf8'), 'cartas.js');
run(`var CROPS = Object.fromEntries(CARDS.plantacao.map(c => [c.crop, c.nome])), K = CARDS.plantacao.map(c => c.crop), CROP_PRICE = {}; function migrate() {} var T = {}, EVT = {};`, 'config (falso)');
['estado.js', 'cartas-visual.js', 'consultas.js', 'pecas-tela.js', 'menu.js', 'tutorial.js'].forEach(f => run(fs.readFileSync(dir + f, 'utf8'), f));
const paginas = () => ev('Tutorial.paginas().map(p => [p.t, p.h])'), texto = () => paginas().map(p => p[0] + ' ' + p[1]).join('\n'), app = () => ev('APP.innerHTML');

// ---------- 1. as páginas ----------
let P = paginas(); const N = P.length;
ok(N === 11, 'o tutorial tem 11 telas: ' + N);
ok(P.every(p => p[0] && p[1].length > 80) && new Set(P.map(p => p[0])).size === N, 'todas têm título (único) e conteúdo');
ok(!/undefined|NaN|\[object|\$\{|null/.test(texto()), 'nenhum "undefined", "NaN", "[object" nem "${" no texto: ' + (texto().match(/.{20}(undefined|NaN|\[object|\$\{|null).{20}/) || ''));
const bal = (h, a, b) => (h.match(new RegExp('<' + a + '[ >]', 'g')) || []).length === (h.match(new RegExp('</' + b + '>', 'g')) || []).length;
ok(P.every(p => ['div', 'ul', 'ol', 'li', 'p', 'table', 'tr', 'b'].every(t => bal(p[1], t, t))), 'as tags de cada tela estão fechadas (div, ul, ol, li, p, table, tr, b)');
ok((P[2][1].match(/class="card/g) || []).length === 6 && /Campos comuns \(1, 2 ou 3 vagas\)/.test(P[2][1]) && /Campos cromados \(1, 2 ou 3 vagas\)/.test(P[2][1]), 'a tela de Campos tem 3 campos comuns e 3 cromados (1, 2 e 3 vagas), cada grupo com sua legenda');
ok((P[3][1].match(/class="card/g) || []).length === 3, 'a tela de Plantações tem as 3 cartas do mesmo recurso (níveis 1, 2, 3)');
ok(/slots\":1/.test(ev('JSON.stringify(CARDS.campo.filter(c => c.any).map(c => ({ slots: c.slots })))')) && ev('CARDS.campo.filter(c => c.any).map(c => c.slots).sort().join()') === '1,2,3' && ev('CARDS.campo.filter(c => !c.any).some(c => c.slots === 3)'), 'os dados têm campos comuns e cromados de 1, 2 e 3 vagas (base da tela)');

// ---------- 2. os números vêm das regras ----------
const R = JSON.parse(ev('JSON.stringify(REG)')), L = JSON.parse(ev('JSON.stringify(ASSETS.niveis)')), t0 = texto();
ok(t0.includes(String(R.moedasIniciais)) && t0.includes(R.juros + '%') && t0.includes(String(R.emprestimo)) && t0.includes(String(R.limiteDivida)) && t0.includes(String(R.cartaExtra)) && t0.includes(R.noturnoPct + '%'), 'o texto usa as regras do jogo (moedas iniciais, juros, empréstimo, limite, carta extra, noturno)');
ok(Object.values(L).every(n => t0.includes('+' + n.producao) && t0.includes('>' + n.manut + '<')), 'a tabela de níveis mostra produção e manutenção de cada nível');
ev('REG.moedasIniciais = 999; REG.juros = 7; REG.emprestimo = 250; REG.limiteDivida = 1234; REG.cartaExtra = 33; REG.noturnoPct = 61; REG.maxCompraCamposPorTurno = 4; REG.eventoIndividualCada = 9; REG.maxMao = 6; ASSETS.niveis[1].producao = 21; ASSETS.campo[1].preco = 77;');
const t1 = texto();
ok(/999/.test(t1) && /7% por rodada/.test(t1) && /250/.test(t1) && /1234/.test(t1) && /33/.test(t1) && /61%/.test(t1) && /até <b>4<\/b> compras de campo/.test(t1) && /a cada 9 rodadas/.test(t1) && /até 6 na mão/.test(t1) && /\+21/.test(t1) && /77<\/span>/.test(t1), 'mudando as regras no editor, o texto muda sozinho (999, 7%, 250, 1234, 33, 61%, 4, 9, 6, +21, 77)');
ok(!/7% por rodada/.test(t0) && !/1234/.test(t0), 'e o texto de antes não tinha esses valores (a conferência acima é real)');

// ---------- 2b. ajustes de texto pedidos pelo dono ----------
{ const Q = paginas(), tx = i => Q[i][0] + ' ' + Q[i][1].replace(/<[^>]+>/g, '');
  ok(/falência/.test(texto()) && !/quebr/i.test(texto()), 'o texto fala em "falência" e não em "quebrar"');
  ok(/Evento Geral/.test(tx(1)) && /📅/.test(tx(1)), 'a tela do turno cita o Evento Geral e como conferir (barra 📅)');
  ok(/vagas, que aceita apenas dois tipos de culturas/.test(tx(2)) && /1, 2 ou 3 vagas/.test(tx(2)) && !/conforme o tamanho/.test(tx(2)), 'Campos: "1, 2 ou 3 vagas, que aceita apenas dois tipos de culturas" (sem "conforme o tamanho")');
  ok(/Campo cromado/.test(tx(2)) && /imune ao efeito da noite/.test(tx(2)), 'Campos: a vantagem do cromado (imune à noite) está em destaque na própria tela de Campos');
  ok(/sempre no nível 1/.test(tx(3)), 'Plantações: as cartas chegam à mão sempre no nível 1');
  ok(/saldo de moedas negativo causa falência/.test(tx(4)) && /cromados são imunes ao efeito da noite/.test(tx(4)), 'Produção: terminar o turno com saldo negativo causa falência; cromados imunes à noite');
  ok(/Você pode ter apenas uma oferta ativa para cada recurso/.test(tx(7)), 'Mercado: "Você pode ter apenas uma oferta ativa para cada recurso."');
  ok(Q.every((p, i) => (tx(i).match(/\bvocê\b/gi) || []).length <= 3), 'nenhuma tela abusa do "você" (no máximo 3 por tela)'); }

// ---------- 3. trava e eventos ----------
ev('REG.camposTrava = 1'); P = paginas(); const loja = P[5];
ok(/e trava/.test(loja[0]) && /🔒/.test(loja[1]), 'com a trava ligada: o título e o texto falam do cadeado');
ev('REG.camposTrava = 0'); const loja0 = paginas()[5];
ok(!/trava/.test(loja0[0]) && !/🔒/.test(loja0[1]), 'com a trava desligada (0): a tela não fala de trava');
ev('REG.camposTrava = 1');
const ev8 = paginas()[8][1]; ok(/Chuva generosa/.test(ev8) && /Greve/.test(ev8) && /Praga/.test(ev8), 'a tela de Eventos lista os eventos de sorte e de azar a partir das cartas (CARDS.geral)');

// ---------- 4. navegação ----------
ev("Tutorial.abre('local')");
ok(ev('Menu.tela') === 'tutorial' && ev('Tutorial.pag') === 0 && ev('Tutorial.origem') === 'local' && /1 de 11/.test(app()), 'abre na primeira tela: "Tutorial · 1 de 11"');
ok(!/Anterior/.test(app()) && /Próximo ▶/.test(app()) && /Sair do tutorial/.test(app()), 'primeira tela: sem "Anterior", com "Próximo" e "Sair"');
ev('Tutorial.vai(1)'); ok(ev('Tutorial.pag') === 1 && /2 de 11/.test(app()) && /Anterior/.test(app()), 'Próximo vai para a tela 2 e passa a ter "Anterior"');
ev('Tutorial.vai(-9)'); ok(ev('Tutorial.pag') === 0, 'Anterior não passa da primeira tela');
ev('Tutorial.vai(99)'); ok(ev('Tutorial.pag') === N - 1 && /11 de 11/.test(app()) && /Concluir/.test(app()) && !/Próximo ▶/.test(app()), 'Próximo não passa da última tela, que tem "Concluir"');
ev('Tutorial.sai()'); ok(ev('Menu.tela') === 'local' && /Modo Local/.test(app()), 'Concluir/Sair volta ao menu de onde veio (o menu Local)');
ev("Tutorial.abre('main')"); ev('Tutorial.sai()'); ok(ev('Menu.tela') === 'main' && /Menu\.ir\('online'\)/.test(app()), 'aberto pelo menu principal, volta ao menu principal');

// ---------- 5. os botões nos menus ----------
ev("Menu.tela = 'main'; menu()"); ok(/Tutorial\.abre\('main'\)/.test(app()) && />Como Jogar</.test(app()), 'menu principal tem o botão "Como Jogar"');
ev("Menu.tela = 'local'; menu()"); ok(/Guia\.inicia\(\)/.test(app()) && /Tutorial/.test(app()) && !/em breve\)<\/small>.*Configura/.test(app()), 'menu Local: o botão "Tutorial" abre a partida guiada (guia.js), não as telas');
ok(/Buscar Partida <small>\(em breve\)/.test((ev("Menu.tela = 'online'; menu()"), app())), 'Buscar Partida continua "em breve"');

console.log(`\n== Tutorial: ${certos} conferências certas, ${falhas} falhas ==`);
process.exit(falhas ? 1 : 0);
