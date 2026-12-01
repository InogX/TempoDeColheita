// Teste em Node: JOGO LOCAL na vez de um BOT mostra a MESA em modo observador (sem vazar nada do bot nem dos humanos), "Ver jogador" também não vaza, vez de humano e mesa desligada continuam como antes, e o caminho ONLINE não mudou.
// Carrega os arquivos REAIS: estado, consultas, pecas-tela, visao, acoes-*, janelas, tela, mesa. Peças FALSAS: as mesmas do teste_fase4 (+ Bot e cardHTML de mentira).
const vm = require('vm'), fs = require('fs'), dir = __dirname + '/';
const sb = { console, Math, JSON, Object, Array, Number, Set, Infinity, String, Error, Date, setTimeout, clearTimeout };
sb.window = sb; vm.createContext(sb);
const run = (code, name) => vm.runInContext(code, sb, { filename: name });

run(`
const DOM = {}; const ALERTS = []; let RENDERS = 0;
var document = { getElementById: id => DOM[id] || null, querySelector: () => null, querySelectorAll: () => [] };
var localStorage = { setItem() {}, getItem() { return null; }, removeItem() {} };
function alert(m) { ALERTS.push(m); }
function render() { RENDERS++; }
function migrate() {}
var K = ['trigo', 'soja', 'milho'], CROPS = { trigo: 'Trigo', soja: 'Soja', milho: 'Milho' }, CROP_PRICE = {};
var ASSETS = { niveis: { 1: { espacos: 1, producao: 2, manut: 1, evolucao: 4 }, 2: { espacos: 1, producao: 4, manut: 2, evolucao: 8 }, 3: { espacos: 2, producao: 8, manut: 3, evolucao: 0 } },
  regras: { moedasIniciais: 300, emprestimo: 100, cartaExtra: 30, precoRecursoGoverno: { trigo: 2, soja: 3, milho: 4 }, maxCompraCamposPorTurno: 2, maxCamposPorJogador: 0, maxMao: 5, limiteDivida: 600, juros: 5,
    noturnoPct: 50, eventoIndividualCada: 1000, cartasPrimeiroTurno: 3, cartasPorTurno: 1, camposRefresh: 'rodada', maxJogadores: 6, minJogadores: 2, cofrePorJogador: 500, recursosIniciais: { trigo: 4, soja: 0, milho: 0 }, camposMax: 3, camposMin: 2 } };
var CARDS = { plantacao: [], campo: [], individual: [{ id: 'i1', coins: 0, nm: 'ind' }], objetivo: [{ id: 'ob1', t: 'coins', v: 500, nm: 'ob' }], geral: [] };
for (let i = 0; i < 24; i++) CARDS.plantacao.push({ id: 'p' + i, crop: K[i % 3], nivel: 1, nm: 'planta' + i });
for (let i = 0; i < 14; i++) CARDS.campo.push({ id: 'c' + i, slots: 2 + (i % 3), any: i % 4 === 0, types: ['trigo', 'soja', 'milho'], price: 40 + (i % 5) * 20, nm: 'campo' + i });
const NV = c => ASSETS.niveis[c.nivel || 1], free = f => f.c.slots - f.plots.reduce((a, x) => a + NV(x.c).espacos, 0), price = c => c.price, nm = c => c.nm || c.id, desc = c => '', vef = o => o.v || 0, evDesc = e => '';
const isNight = () => false, done = () => false, violou = () => false, refillCenter = () => {};
const vencedorDaRodada = () => S.round >= 25 ? { n: alive()[0].n, why: 'teste' } : null;
function nextRound() { S.round++; const vivos = S.players.map((p, i) => i).filter(i => !S.players[i].out), f = Math.max(0, vivos.indexOf(S.first || 0)); S.order = vivos.slice(f).concat(vivos.slice(0, f)); S.t = 0; S.hide = true; }
`, 'prelude');
sb.addEventListener = () => {}; // window.addEventListener (o tela.js registra o 'resize' ao carregar)
['estado.js', 'consultas.js', 'pecas-tela.js', 'visao.js', 'acoes-turno.js', 'acoes-economia.js', 'acoes-plantio.js', 'acoes-mercado.js', 'janelas.js', 'tela.js', 'mesa.js'].forEach(f => run(fs.readFileSync(dir + f, 'utf8'), f));

run(`
let falhas = 0, certos = 0; const ok = (c, m) => { if (c) certos++; else { falhas++; console.log('  FALHOU:', m); } };
ASSETS.cultura = { trigo: 't.png', soja: 's.png', milho: 'm.png' }; ASSETS.ouro = 'o.png';
const APP = { innerHTML: '' }; document.querySelector = s => s === '#app' ? APP : null; window.addEventListener = () => {};
var cardHTML = c => '<card ' + (c.id || '') + '>'; var Bot = { delay: 700, agenda() {}, tela: (v, e) => '<p>TELA-SIMPLES-DO-BOT<button onclick="A.quit()">Sair</button></p>' + e };
const novo = (primeiro) => { S = null; localStorage.getItem = () => null; Mesa.painel = null; A.new({ nomes: ['Ana', 'Bot 1', 'Cris'], bots: ['', 'normal', ''], first: primeiro }); S.ev = []; };
const html = () => APP.innerHTML;
const segredo = () => { const b = S.players[1]; b.coins = 777; b.res.soja = 555; b.hand.push({ id: 'cartaDoBot', crop: 'soja', nivel: 1, uid: 9001 }); S.players[0].coins = 123; S.players[2].coins = 321;
  b.fields.push({ c: { id: 'cf', any: true, slots: 3, types: K, uid: 9002 }, plots: [{ c: { id: 'plantioDoBot', crop: 'soja', nivel: 1, uid: 9003 } }] }); render(); };

// ---------- 1. vez de um BOT no jogo local: a MESA, em modo observador ----------
novo(1); A.go(); segredo();
ok(S.players[S.order[S.t]].bot && /ms-cena/.test(html()) && !/TELA-SIMPLES-DO-BOT/.test(html()), 'vez do bot (local): aparece a MESA, não a tela só de registro');
ok((html().match(/class="ms-zona/g) || []).length === 3, 'uma zona por jogador (3)');
ok(!/💰/.test(html()) && !/777|555|123|321/.test(html()) && !/plantioDoBot|cartaDoBot/.test(html()), 'a mesa NÃO mostra moedas, estoque, plantios nem mão de ninguém (ninguém é "você"): ' + (html().match(/💰[^<]*/) || ''));
ok(!/A\\.modal\\('obj'\\)/.test(html()) && !/A\\.modal\\('mkt'\\)/.test(html()) && !/ms-eu/.test(html()), 'sem botão Objetivo, sem Mercado e nenhuma zona marcada como "você"');
ok(/Mesa\\.alterna\\('reg'\\)/.test(html()) && /Bot\\.delay/.test(html()) && /A\\.quit\\(\\)/.test(html()), 'tem Registro, ⏩ velocidade do bot (também no local) e Sair');
ok(/Vez de um bot/.test(html()) && /vez de <b>Bot 1<\\/b>/.test(html()), 'o centro diz de quem é a vez');
// registro: só o público
logP(S.players[1], 'BOT-SEGREDO produziu Soja +9'); log('Rodada 1: linha publica'); Mesa.painel = 'reg'; render();
ok(/linha publica/.test(html()) && !/BOT-SEGREDO/.test(html()), 'o painel Registro e o centro mostram só linhas públicas (nada privado do bot)');
Mesa.painel = null;

// ---------- 2. "Ver jogador" na vez do bot (local) ----------
A.view(1); ok(/Bot 1/.test(html()) && /🔒/.test(html()) && !/777|555|cartaDoBot|plantioDoBot|Sua mão|Ver recursos/.test(html()), 'tocar na zona do BOT: não revela moedas, estoque, plantios nem a mão dele');
A.view(0); ok(!/123/.test(html()) && /🔒/.test(html()), 'tocar na zona de um humano: também fica oculto'); A.modal(null);

// ---------- 3. vez de HUMANO no jogo local: tela de sempre (sem mesa) ----------
novo(0); ok(!/ms-cena/.test(html()) && /Vez do jogador Ana/.test(html()), 'vez de humano (passe o aparelho): a tela de sempre'); A.go();
ok(!/ms-cena/.test(html()) && /Encerrar turno/.test(html()) && /A\\.modal\\('obj'\\)/.test(html()), 'vez de humano: quadro completo, sem mesa');

// ---------- 4. mesa desligada (⚙): volta a tela do bot, com o botão para religar ----------
novo(1); A.go(); localStorage.getItem = k => k === 'tc_mesa' ? 'off' : null; render();
ok(/TELA-SIMPLES-DO-BOT/.test(html()) && !/ms-cena/.test(html()) && /Mesa\\.opcao\\('mesa'\\)/.test(html()), 'mesa desligada: tela simples do bot + botão 🪑 Mesa para voltar'); localStorage.getItem = () => null; render(); ok(/ms-cena/.test(html()), 'preferência removida: a mesa volta');

// ---------- 5. o caminho ONLINE continua igual (p = o jogador deste aparelho) ----------
novo(1); A.go(); window.Online = { ativo: true, host: true, aposRender() {} }; EU = 0; S.players[0].coins = 123; render();
const on1 = html(); ok(/ms-cena/.test(on1) && /A\\.modal\\('obj'\\)/.test(on1) && /A\\.modal\\('mkt'\\)/.test(on1) && /ms-eu/.test(on1) && /💰 123/.test(on1), 'online: Objetivo, Mercado, a SUA zona e as SUAS moedas continuam aparecendo');
ok(!/💰 777|💰 321/.test(on1), 'online: as moedas dos outros continuam escondidas');
EU = null; window.Online = undefined; render();

console.log('\\n== Local: mesa na vez do bot: ' + certos + ' conferências certas, ' + falhas + ' falhas ==');
`, 'testes');
process.exit(run('falhas', 'resultado') ? 1 : 0);
