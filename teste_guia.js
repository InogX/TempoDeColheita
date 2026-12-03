// Teste em Node do TUTORIAL GUIADO (guia.js): joga a partida guiada INTEIRA como um jogador (com o Bot Guia real jogando), em vários sorteios, e confere a cada passo o estado do jogo e o texto do painel.
// Carrega os arquivos REAIS: cartas, estado, cartas-visual, consultas, objetivos, rodada, acoes-*, comandos, bot, menu, tutorial, guia, pecas-tela, janelas, tela, mesa. Peça FALSA: só o config.js (K, CROPS, CROP_PRICE) e um DOM mínimo.
const vm = require('vm'), fs = require('fs'), dir = __dirname + '/';
let falhas = 0, certos = 0; const ok = (c, m) => { if (c) certos++; else { falhas++; console.log('  FALHOU:', m); } };
const dorme = ms => new Promise(r => setTimeout(r, ms));
const ARQ = ['estado.js', 'cartas-visual.js', 'consultas.js', 'objetivos.js', 'rodada.js', 'acoes-turno.js', 'acoes-economia.js', 'acoes-plantio.js', 'acoes-mercado.js', 'comandos.js', 'bot.js', 'menu.js', 'tutorial.js', 'guia.js', 'pecas-tela.js', 'janelas.js', 'tela.js', 'mesa.js'];

function mundo(seed) {
  const sb = { console, setTimeout, clearTimeout }; sb.window = sb; sb.addEventListener = () => {}; vm.createContext(sb);
  const run = (c, n) => vm.runInContext(c, sb, { filename: n }), ev = c => vm.runInContext(c, sb);
  run(`(() => { let s = ${seed}; Math.random = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; })();
    var ALERTS = [], PANEL = null, APP = { innerHTML: '' }, alert = m => ALERTS.push(m), confirm = () => true, Lobby = {};
    var localStorage = { _d: {}, getItem(k) { return k in this._d ? this._d[k] : null; }, setItem(k, v) { this._d[k] = v; this[k] = v; }, removeItem(k) { delete this._d[k]; delete this[k]; } }; // como o Storage do navegador: localStorage.tc_save também funciona
    var document = { getElementById: id => id === 'guia' ? PANEL : null, querySelector: s => s === '#app' ? APP : null, querySelectorAll: () => [], addEventListener() {},
      createElement: () => ({ setAttribute() {}, remove() { PANEL = null; }, className: '', innerHTML: '' }), body: { appendChild: el => { PANEL = el; }, classList: { add() {}, remove() {}, toggle() {} } } };`, 'ambiente');
  run(fs.readFileSync(dir + 'cartas.js', 'utf8'), 'cartas.js');
  run(`var CROPS = Object.fromEntries(CARDS.plantacao.map(c => [c.crop, c.nome])), K = CARDS.plantacao.map(c => c.crop), CROP_PRICE = {}; function migrate() {} var T = {}, EVT = {};`, 'config (falso)');
  ARQ.forEach(f => run(fs.readFileSync(dir + f, 'utf8'), f)); ev('Bot.delay = 0');
  return { run, ev };
}
const ESPERADO = ['pronto', 'turno', 'objetivo', 'objetivo2', 'evento', 'comprar', 'trava', 'plantar', 'resumo', 'encerrar1', 'bot1', 'pronto2', 'producao', 'mercado', 'ofertar', 'mercado2', 'governo', 'vender', 'governo2', 'encerrar2', 'bot2', 'pronto3', 'venda', 'ver', 'ver2', 'fim'];
const texto = W => W.ev('(() => { const p = Guia.passos[S.guia.i]; return p.t + " | " + (typeof p.h === "function" ? p.h() : p.h); })()');
const ate = async (W, cond, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (W.ev(cond)) return true; await dorme(4); } return false; };

async function partida(seed) {
  const W = mundo(seed), { ev } = W, id = () => ev('Guia.id()'), vistos = [], rot = `[sorteio ${seed}] `;
  const passo = async (esperaId, acao) => { // confere que estamos no passo esperado, confere o texto, executa a ação do jogador e deixa o guia andar
    ok(id() === esperaId, `${rot}esperava o passo "${esperaId}" e está em "${id()}"`); vistos.push(id());
    const tx = texto(W); ok(!/undefined|NaN|\[object|null/.test(tx), `${rot}texto do passo ${esperaId} sem defeitos: ${tx.slice(0, 160)}`);
    ok(/<b>/.test(ev('PANEL.innerHTML')) && ev('PANEL.innerHTML').includes('passo ' + (ev('S.guia.i') + 1)), `${rot}o painel mostra o passo ${esperaId}`);
    if (acao) ev(acao); };
  ev('Guia.inicia()');
  // ---- preparação ----
  ok(ev('S.players.length') === 2 && ev('S.players[1].bot') === 'normal' && ev('S.players[1].n') === 'Bot Guia' && ev('S.players[0].n') === 'Você', rot + '2 jogadores: Você e o Bot Guia (normal)');
  ok(ev('S.players[0].obj.id') === 'Objetivo 6' && ev('S.players[0].coins') === 500 && ev('S.round') === 1 && ev('S.hide') === true, rot + 'objetivo fixo, 500 moedas, rodada 1, tela "Estou pronto"');
  ok(ev('S.ev.map(e => e.c.nome).join()') === 'Clima ameno' && ev('S.players[0].hand.length') === 0, rot + 'evento da lição (Clima ameno) e mão vazia antes do turno');
  await passo('pronto', 'Cmd.go()');
  await passo('turno');
  ok(ev('(() => { const h = S.players[0], c = h.loja[0], m = h.hand[0]; return h.hand.length === 5 && h.loja.length === 3 && !c.any ? c.types.includes(m.crop) && buyPrice(h, c) <= h.coins : true; })()'), rot + 'a loja ganhou um campo barato que aceita a 1ª carta da mão');
  ev('Guia.ok()'); await passo('objetivo', "A.modal('obj')"); await passo('objetivo2', 'A.modal(null)'); await passo('evento'); ev('Guia.ok()');
  await passo('comprar', 'Cmd.buyF(0)'); ok(ev('S.players[0].fields.length') === 1 && ev('S.players[0].coins') < 500, rot + 'comprou 1 campo');
  const uidTrava = ev('S.players[0].loja[0].uid'); await passo('trava', 'Cmd.trava(0)'); ok(ev('travados(S.players[0])') === 1, rot + 'travou 1 campo');
  await passo('plantar', '(() => { const h = S.players[0], i = h.hand.findIndex(c => h.fields.some(f => fits(f, c) && free(f) >= NV(c).espacos)); A.pick(i); Cmd.plantIn(0); })()');
  ok(ev('S.players[0].fields[0].plots.length') === 1, rot + 'plantou');
  const crop = ev('S.players[0].fields[0].plots[0].c.crop'), prodEsperada = ev('fluxoTurno(S.players[0]).prod["' + crop + '"]'); ok(prodEsperada === 25, rot + 'resumo: +25 por turno com o Clima ameno (20 x 1,25): ' + prodEsperada);
  await passo('resumo'); ev('Guia.ok()'); await passo('encerrar1', 'Cmd.end()'); await passo('bot1'); // espera: o Bot Guia joga sozinho
  ok(await ate(W, 'S.round >= 2 && S.order[S.t] === 0'), rot + 'o Bot Guia jogou o turno dele e a vez voltou');
  await passo('pronto2', 'Cmd.go()');
  ok(ev('S.ev.some(e => e.c.nome === "Entrega de mudas") && S.ev.every(e => !e.c.azar && !/^Azar/.test(e.c.id))'), rot + 'rodada 2: Entrega de mudas, sem evento de azar');
  ok(ev('S.players[0].res["' + crop + '"]') === prodEsperada, rot + 'a produção do turno 2 é a do resumo: ' + ev('S.players[0].res["' + crop + '"]'));
  ok(ev('S.players[0].loja.some(c => c.uid === ' + uidTrava + ')'), rot + 'o campo travado voltou à loja');
  await passo('producao'); ev('Guia.ok()');
  const qtd = Math.floor(prodEsperada / 2), preco = ev('govPreco("' + crop + '") * 3');
  await passo('mercado', "A.modal('mkt')"); await passo('ofertar', `Cmd.listRes("${crop}", ${qtd}, ${preco})`);
  ok(ev('S.mk.some(l => l.s === 0 && l.crop === "' + crop + '" && l.qty === ' + qtd + ' && l.price === ' + preco + ')'), rot + 'oferta no Mercado criada');
  await passo('mercado2', 'A.modal(null)'); await passo('governo', "A.modal('gov')"); await passo('vender', `Cmd.sell("${crop}")`);
  ok(ev('S.players[0].res["' + crop + '"]') === 0, rot + 'vendeu o resto ao Governo (estoque 0)');
  const antes = ev('S.players[0].coins'); await passo('governo2', 'A.modal(null)'); await passo('encerrar2', 'Cmd.end()'); await passo('bot2');
  ok(await ate(W, 'S.round >= 3 && S.order[S.t] === 0'), rot + 'o Bot Guia jogou de novo e a vez voltou (rodada 3)');
  await passo('pronto3', 'Cmd.go()');
  ok(ev('S.ev.some(e => e.c.nome === "Chuva generosa") && S.ev.every(e => !e.c.azar && !/^Azar/.test(e.c.id))'), rot + 'rodada 3: Chuva generosa, sem evento de azar');
  await passo('venda'); const v = ev('S.guia.vendeu');
  ok(v && v.t === qtd * preco && !ev('S.mk.some(l => l.s === 0)'), rot + 'o Bot Guia comprou a oferta (' + JSON.stringify(v) + ')');
  ok(/Bot Guia comprou/.test(ev('S.log.join("|")')), rot + 'a compra aparece no registro público');
  ev('Guia.ok()'); await passo('ver', 'A.view(1)'); await passo('ver2', 'A.modal(null)');
  await passo('fim'); ok(/Continuar jogando/.test(ev('PANEL.innerHTML')) && /Voltar ao menu/.test(ev('PANEL.innerHTML')), rot + 'o painel final tem "Continuar jogando" e "Voltar ao menu"');
  ok(JSON.stringify(vistos) === JSON.stringify(ESPERADO), rot + 'passou pelos ' + ESPERADO.length + ' passos, na ordem: ' + vistos.join(','));
  ok(ev('ALERTS.length') === 0, rot + 'nenhuma recusa (alert) durante a lição: ' + ev('JSON.stringify(ALERTS)'));
  ok(ev('JSON.stringify(S.guia).length') < 200 && ev('(() => { try { JSON.parse(JSON.stringify(S)); return true; } catch (e) { return false; } })()'), rot + 'S.guia é pequeno e o estado continua salvável');
  ev('Guia.continua()'); ok(ev('S.guia === undefined') && ev('PANEL === null') && ev('Guia.id()') === undefined, rot + '"Continuar jogando" remove o guia e a partida segue');
  ev('Bot.parar()'); return W;
}

async function desvio(seed, nome, fn) { const W = mundo(seed), { ev } = W; ev('Guia.inicia()'); ev('Cmd.go()'); await fn(W, ev, nome); ev('Bot.parar()'); }

(async () => {
  for (let seed = 1; seed <= 12; seed++) await partida(seed * 7919);
  // ---- quem se desvia do roteiro não trava o guia ----
  await desvio(3, 'encerrar cedo', async (W, ev, n) => {
    ev('Guia.ok()'); ev("A.modal('obj')"); ev('A.modal(null)'); ev('Guia.ok()'); ok(ev('Guia.id()') === 'comprar', n + ': chegou em "comprar"');
    ev('Cmd.end()'); ok(await ate(W, 'S.round >= 2 && S.order[S.t] === 0'), n + ': a vez voltou na rodada 2');
    ok(ev('Guia.id()') === 'pronto2', n + ': os passos da rodada 1 foram pulados e o guia está em "pronto2": ' + ev('Guia.id()'));
    ev('Cmd.go()'); ok(ev('Guia.id()') === 'encerrar2', n + ': sem plantio, produção/Mercado/Governo são pulados e vai a "encerrar2": ' + ev('Guia.id()'));
    ev('Cmd.end()'); ok(await ate(W, 'S.round >= 3 && S.order[S.t] === 0'), n + ': rodada 3'); ev('Cmd.go()');
    ok(ev('Guia.id()') === 'ver', n + ': sem oferta, o passo "venda" é pulado e vai a "ver": ' + ev('Guia.id()'));
  });
  await desvio(5, 'pular passo', async (W, ev, n) => { ok(ev('Guia.id()') === 'turno', n + ': começa em "turno"'); ev('Guia.pula()'); ok(ev('Guia.id()') === 'objetivo', n + ': "Pular passo" anda um passo'); ev('Guia.pula()'); ok(ev('Guia.id()') === 'evento', n + ': pular "objetivo" já cai em "evento" (o passo seguinte, que pede fechar a janela, já está cumprido): ' + ev('Guia.id()')); });
  await desvio(9, 'continuar jogo salvo', async (W, ev, n) => { ev('Guia.ok()'); ev("A.modal('obj')"); ev('A.modal(null)'); ev('Guia.ok()'); ok(ev('Guia.id()') === 'comprar', n + ': em "comprar"');
    ev('A.cont()'); ok(ev('Guia.id()') === 'comprar' && ev('PANEL !== null'), n + ': "Continuar Jogo" retoma o guia no mesmo passo'); ev('Cmd.buyF(0)'); ok(ev('Guia.id()') === 'trava', n + ': e o guia segue funcionando depois de retomar'); });
  await desvio(11, 'jogo salvo substituído', async (W, ev, n) => { ev('confirm = () => false'); const antes = ev('JSON.stringify(S.round) + S.players[0].n + S.guia.i'); ev('Guia.inicia()'); ok(ev('JSON.stringify(S.round) + S.players[0].n + S.guia.i') === antes, n + ': se a pessoa não confirmar, o jogo salvo não é trocado'); });
  await desvio(13, 'online', async (W, ev, n) => { ev('window.Online = { ativo: true, host: true, aposRender() {} }'); let erro = null; try { ev('Guia.aposRender()'); } catch (e) { erro = e.message; } ok(!erro && ev('PANEL === null'), n + ': online o guia não aparece nem dá erro: ' + erro); });
  // ---- o botão do menu ----
  { const W = mundo(17), { ev } = W; ev("Menu.tela = 'local'; menu()"); ok(/Guia\.inicia\(\)/.test(ev('APP.innerHTML')) && /Tutorial/.test(ev('APP.innerHTML')), 'Jogar Local: o botão "🎓 Tutorial" abre a partida guiada');
    ev("Menu.tela = 'main'; menu()"); ok(/Tutorial\.abre\('main'\)/.test(ev('APP.innerHTML')), 'menu principal: "Como jogar" continua abrindo as telas');
    ev("Tutorial.pag = 10; Menu.tela = 'tutorial'; menu()"); ok(/Guia\.inicia\(\)/.test(ev('APP.innerHTML')), 'a última tela do "Como jogar" tem o botão "Praticar numa partida guiada"'); }
  console.log(`\n== Guia: ${certos} conferências certas, ${falhas} falhas ==`); process.exit(falhas ? 1 : 0);
})().catch(e => { console.log('ERRO NO TESTE:', e); process.exit(2); });
