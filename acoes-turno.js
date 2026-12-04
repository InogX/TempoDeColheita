// ===== FICHA TÉCNICA =====
// acoes-turno.js: (o evento individual de QUALQUER jogador, bot ou humano, vai só para o registro PRIVADO dele: ninguém mais o vê) (produção, manutenção e evento individual de humanos vão para o registro PRIVADO, logP; a conta de cada plantio é prodPlot, em consultas.js) Resultado das ações (recusa, exec e A.tentar: devolvem { ok, msg } sem alert) e ações do fluxo da partida: novo jogo (A.new lê o menu da tela, ou recebe { nomes, bots, first } como parâmetro; com `online: true` ignora Configurações/Dev, Fase 7; cada jogador pode ser humano ou bot; os campos Dev vêm da tela ou de Menu.cfg, a tela Configurações), continuar, sair (volta ao menu principal), abrir janelas (UI.modal), espiar (S.peekPend / S.peek), iniciar o turno (produção, manutenção, evento individual, cartas), abrir janelas, espiar, ver jogador e encerrar o turno.
// ========================

function after() { render(); } // a vitória só é decidida no fim da rodada (A.end)

// ===== RESULTADO DAS AÇÕES (Fase 2) =====
// Toda recusa de uma ação passa por recusa(msg): guarda a mensagem em RESP.msg, mostra o alert (como sempre) e devolve false. Se RESP.mudo estiver ligado, não mostra o alert.
// exec(fn) roda uma ação em silêncio e devolve { ok, msg }: é como bots, testes e (no online) comandos da rede executam ações e sabem se deu certo.
const RESP = { msg: null, mudo: false };
const recusa = msg => { RESP.msg = msg; if (!RESP.mudo) alert(msg); return false; };
function exec(fn) { const mudo = RESP.mudo; let r; RESP.mudo = true; RESP.msg = null;
  try { r = fn(); } catch (e) { RESP.msg = 'Erro: ' + e.message; console.error('exec:', e); } finally { RESP.mudo = mudo; }
  return { ok: RESP.msg === null && r !== false, msg: RESP.msg }; }

// A é o conjunto de ações do jogador. As outras acoes-*.js acrescentam mais ações a ele.
const A = {
  tentar(nome, ...args) { if (typeof A[nome] !== 'function') return { ok: false, msg: 'Ação desconhecida: ' + nome }; return exec(() => A[nome](...args)); }, // roda A[nome](...args) em silêncio e devolve { ok, msg } (a lista de ações permitidas pela rede é da Fase 4)
  new(cfg) { UIreset(); // cfg opcional: { nomes: [...], bots: ['', 'facil', 'normal'...], first: 0, online: true } cria a partida sem a tela do menu (bot, testes, online); online: true = ignora os campos Dev e Menu.cfg (ninguém trapaceia nem vaza informação)
    const semDev = !!(cfg && cfg.online), dv = id => semDev ? '' : (() => { const e = document.getElementById(id); return e ? e.value : (typeof Menu !== 'undefined' && Menu.cfg[id] != null ? String(Menu.cfg[id]) : ''); })(); // campos Dev: da tela, ou da tela Configurações (Menu.cfg)
    const nomes = cfg ? cfg.nomes : [...document.querySelectorAll('.nm')].map(e => e.value), bots = cfg ? cfg.bots || [] : [...document.querySelectorAll('.bt')].map(e => e.value);
    const n = cfg ? nomes.length : Math.min(REG.maxJogadores, Math.max(REG.minJogadores, +$('#n').value || REG.minJogadores)), ob = [], pool = CARDS.objetivo.filter(c => !c.minJ || c.minJ <= n); while (ob.length < n) ob.push(...sh(pool.length ? pool : CARDS.objetivo));
    S = { round: 0, t: 0, uid: 0, gov: REG.cofrePorJogador * n, ev: [], center: [] /* antigo centro compartilhado: não é mais usado (cada jogador tem p.loja) */, mk: [], log: [], dk: {}, hide: true, win: null, peekPend: null, auxDone: false, mudas: 0,
      players: nomes.map((nome, i) => ({ n: nome || (bots[i] ? 'Bot ' : 'Jogador ') + (i + 1), bot: bots[i] || '', coins: dv('dvCoins') !== '' ? +dv('dvCoins') : START_COINS,
        debt: 0, res: Object.fromEntries(K.map(k => [k, (REG.recursosIniciais[k] || 0) + (+dv('dvRes') || 0)])), fields: [], hand: [], loja: [], compras: 0, obj: CARDS.objetivo.find(c => c.id === dv('dvObj' + i)) || ob[i], ind: null, turns: 0, out: false, nightUntil: 0, pubUntil: 0,
        st: { inc: 0, hc: Object.fromEntries(K.map(k => [k, 0])), pu: Object.fromEntries(K.map(k => [k, 0])), loans: 0, ms: 0, mb: 0, mp: 0, mu: 0, partners: [], buyers: [], azar: 0, noites: 0 } })) };
    ligaUI(); Object.keys(CARDS).forEach(k => S.dk[k] = sh(CARDS[k]));
    S.devAll = !semDev && !!(document.getElementById('dvAll') ? document.getElementById('dvAll').checked : typeof Menu !== 'undefined' && Menu.cfg.dvAll);
    S.first = cfg && cfg.first !== undefined ? cfg.first : +$('#f').value; nextRound(); S.center = []; render();
  },
  cont() { S = JSON.parse(localStorage.getItem('tc_save')); UIreset();
    if (S.modal === 'peek') S.peekPend = S.order[S.t]; ['modal', 'plantSel', 'viewing', 'viewRes', 'actor', 'devP', 'dv'].forEach(k => delete S[k]); // saves antigos: a interface não faz mais parte de S
    S.players.forEach(p => lojaDe(p)); // saves antigos: o centro compartilhado virou a loja de cada jogador
    if (S.center && S.center.length && !S.hide && !lojaDe(cur()).length) cur().loja = S.center.map(c => ({ ...c }));
    S.center = []; ligaUI(); render(); },
  quit() { if (window.Online && Online.ativo) return Online.sair(); // online: sai da sala (não mexe no jogo salvo)
    S = null; UIreset(); localStorage.removeItem('tc_save'); if (typeof Menu !== 'undefined') Menu.tela = 'main'; render(); }, // volta ao menu principal
  go() {
    const p = cur(); p.turns++; p.compras = 0;
    p.res = p.res || {};
    p.fields.forEach(f => f.plots.forEach(x => { // cada carta plantada produz do recurso (multiplicadores, noite, Greve/Praga/Tempestade) e cobra a manutenção (Isenção/Incentivo Fiscal)
      const { bl, mn, q } = prodPlot(p, f, x);
      p.res[x.c.crop] = (p.res[x.c.crop] || 0) + q; p.st.hc[x.c.crop]++; p.st.pu = p.st.pu || {}; p.st.pu[x.c.crop] = (p.st.pu[x.c.crop] || 0) + q; p.coins -= mn; S.gov += mn;
      logP(p, `${p.n}: ${CROPS[x.c.crop]} +${q}${bl ? ' (sem produzir por evento)' : ''} (manutenção -${mn})`); }));
    if (S.round % REG.eventoIndividualCada == 0) { const e = p.ind = pull('individual'); p.coins += e.coins; logP(p, `${p.n}: ${nm(e)}`);
      if (e.night) p.nightUntil = S.round + (e.dur || 1) - 1;
      if (e.reveal == 'self') p.pubUntil = S.round + (e.dur || 1) - 1;
      if (e.reveal == 'peek') S.peekPend = S.order[S.t]; }
    for (let i = p.turns == 1 ? REG.cartasPrimeiroTurno : REG.cartasPorTurno; i > 0 && p.hand.length < REG.maxMao; i--) p.hand.push(pull('plantacao'));
    novaLoja(p); // a loja deste jogador: sorteada de novo, menos o que ele travou no turno anterior
    S.hide = false; after();
  },
  modal(m) { if (m === 'dev' && window.Online && Online.ativo) return; // online não tem painel Dev
    UI.modal = m; UI.actor = eu(); render(); },
  act(v) { if (window.Online && Online.ativo) return; UI.actor = +v; render(); }, // online não há "atuar como"
  peek(i) { S.peek = { by: S.order[S.t], to: i }; S.peekPend = null; UI.modal = null; render(); },
  view(i) { UI.viewing = i; UI.viewRes = false; UI.modal = 'view'; UI.actor = eu(); render(); },
  end() { const p = cur(), viol = violou(p), falido = p.coins < 0 || p.debt > REG.limiteDivida;
    if (falido || viol) { p.out = true; log(p.n + (falido ? ' FALIU!' : ' violou o objetivo e foi eliminado!'));
      if (alive().length == 1) { S.win = { n: alive()[0].n, why: 'Último sobrevivente' }; return render(); } }
    S.t++;
    if (S.t >= S.order.length) { const w = vencedorDaRodada(); if (w) { S.win = w; return render(); } nextRound(); if (S.win) return render(); } // a partida só acaba no FIM da rodada
    S.hide = true; S.peekPend = null; S.peek = null; UI.modal = null; UI.plantSel = null; render(); }
};
