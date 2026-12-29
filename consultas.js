// ===== FICHA TÉCNICA =====
// consultas.js: (REGISTRO público/privado: log, logP, logDe; produção por turno: prodPlot e fluxoTurno, a mesma conta do início do turno e do resumo da tela) (inclui a LOJA de campos de cada jogador: lojaTam, travaMax, lojaDe, travados, novaLoja) Pequenas perguntas rápidas sobre a partida: quem joga agora (cur), quem sou eu neste aparelho (eu/me; EU fica null no jogo local e será fixo no online), quem ainda está vivo, comprar carta do baralho, a carta cabe no campo, registro (log), achar item do mercado e as consultas dos eventos gerais ativos (manutenção, produção bloqueada, preço do Governo, juros, taxa, campo grátis, Feira).
// ========================

let QUEM = null; // turno simultâneo (S.simul): quem pediu o comando que está rodando agora. Fora de um comando é null
const vez = () => QUEM != null ? QUEM : S.order[S.t]; // índice de quem está agindo
const cur = () => S.players[vez()]; // o jogador que está AGINDO: o da vez ou, no simultâneo, o remetente do comando
function comoJogador(i, fn) { const antes = QUEM; if (S.simul) QUEM = i; try { return fn(); } finally { QUEM = antes; } } // por turnos não muda nada
let EU = null; // índice do jogador DESTE aparelho. null = jogo local (passa o aparelho): acompanha a vez. No online será fixo.
const eu = () => EU != null ? EU : S.order[S.t]; // quem sou eu (índice)
const me = () => S.players[eu()]; // quem sou eu (jogador): é o que a tela, as janelas e o zoom mostram
const peekPend = () => !!(me() && me().peekPend); // tenho que escolher quem espiar? (evento individual "espiar"; p.peekPend e p.peek são de cada jogador)
const podeAgir = (i = eu()) => { const p = S.players[i]; return !!p && (S.simul ? !p.pronto && !p.out : S.order[S.t] === i && !S.hide); }; // este jogador pode fazer jogadas do turno agora?
const contaProntos = () => `${alive().filter(q => q.pronto).length}/${alive().length} prontos`;
const alive = () => S.players.filter(p => !p.out);
// REGISTRO. S.log = só as linhas PÚBLICAS (texto simples; quem não conhece logP/logDe, como o bot.js, só enxerga estas). O que revela informação escondida (produção, plantio, venda, evento individual...) vai em S.logP = [{ i: índice do jogador, t: texto, s: ordem }] e SÓ o dono lê (logDe). viewFor() manda a cada jogador só o que ele pode ler.
const logOrdem = () => S.lseq = (S.lseq || 0) + 1; // numera as linhas para juntar públicas e privadas na ordem em que aconteceram
const log = t => { if (!S.logS || S.logS.length !== S.log.length) S.logS = S.log.map(() => 0); S.log.push(t); S.logS.push(logOrdem()); S.log = S.log.slice(-6); S.logS = S.logS.slice(-6); }; // linha pública
const logP = (p, t) => { const i = S.players.indexOf(p), ls = (S.logP || []).concat({ i, t, s: logOrdem() }); // linha PRIVADA: só o jogador p a vê (de um bot, ninguém)
  if (!S.simul) { S.logP = ls.slice(-40); return; }
  let n = ls.filter(l => l.i === i).length; S.logP = ls.filter(l => l.i !== i || n-- <= 12); }; // simultâneo: todos produzem juntos, então o limite é por jogador
const logDe = (i = eu()) => { const ls = S.logS && S.logS.length === S.log.length ? S.logS : S.log.map(() => 0); // as 6 últimas linhas que o jogador i pode ler: as públicas + as privadas dele, na ordem
  return S.log.map((t, k) => ({ t, s: ls[k], k })).concat((S.logP || []).filter(l => l.i === i).map((l, k) => ({ t: l.t, s: l.s, k: 1e6 + k }))).sort((a, b) => a.s - b.s || a.k - b.k).slice(-6).map(l => l.t); };
const pull = k => { if (!S.dk[k].length) S.dk[k] = sh(CARDS[k]); return { ...S.dk[k].pop(), uid: ++S.uid }; };
const fits = (f, c) => f.c.any || f.c.types.includes(c.crop);
const plotsOf = p => p.fields.flatMap(f => f.plots), lvOf = x => x.c.nivel || 1;
const find = l => { if (l.kind == 'res') return l; const q = S.players[l.s]; return l.kind == 'hand' ? q.hand.find(c => c.uid == l.uid) : q.fields.find(f => f.c.uid == l.uid); };

// ----- eventos gerais ativos (S.ev): cada item é { c: carta, left: rodadas restantes, crop?: cultura sorteada, ... } -----
const evOn = fx => S.ev.some(e => e.c.fx === fx);
const evFind = fx => S.ev.find(e => e.c.fx === fx);
const evMul = (fx, def) => S.ev.reduce((a, e) => a * (e.c.fx === fx ? (e.c.fator || def) : 1), 1);
const prodBloqueada = x => S.ev.some(e => e.c.fx === 'greve' || (e.c.fx === 'praga' && e.crop === x.c.crop) || (e.c.fx === 'tempestade' && lvOf(x) <= 2)); // Greve, Praga (cultura sorteada) e Tempestade (níveis 1 e 2)
const manutOf = x => { const m = NV(x.c).manut, e = evFind('incentivo'); return evOn('isencao') ? 0 : e ? Math.ceil(m * (100 - e.c.pct) / 100) : m; }; // Isenção: 0; Incentivo Fiscal: o Governo arca com pct%
const prodPlot = (p, f, x) => { const bl = prodBloqueada(x); return { bl, mn: manutOf(x), q: bl ? 0 : Math.round(NV(x.c).producao * S.ev.reduce((a, e) => a * (e.c.mult || 1), 1) * (isNight(p, f) ? REG.noturnoPct / 100 : 1)) }; }; // o que UM plantio rende e custa no início do turno (A.go e o resumo da tela usam esta mesma conta)
const fluxoTurno = p => { const prod = {}, tem = {}; let manut = 0; // o que o turno deste jogador rende por recurso e cobra de manutenção, com os eventos ativos agora
  p.fields.forEach(f => f.plots.forEach(x => { const r = prodPlot(p, f, x); prod[x.c.crop] = (prod[x.c.crop] || 0) + r.q; tem[x.c.crop] = true; manut += r.mn; }));
  return { prod, tem, manut }; };
const govPreco = k => CROP_PRICE[k] * evMul('govPaga', 2); // quanto o Governo paga por unidade (Governo paga +100%)
const jurosPct = () => REG.juros * evMul('juros', 2); // Juros em alta
const taxaMercado = v => { const e = evFind('taxa'); return e ? Math.floor(v * e.c.pct / 100) : 0; }; // parte de uma venda entre jogadores que vai ao Governo
const mercadoFechado = () => evOn('embargo');
const campoGratis = (p, c) => S.ev.find(e => e.c.fx === 'incentivo' && e.left === e.c.dur && price(c) <= e.c.campoMax && !(e.used || []).includes(S.players.indexOf(p))); // Incentivo Fiscal: 1 campo de até campoMax grátis por jogador, só na 1ª rodada do evento
const buyPrice = (p, c) => campoGratis(p, c) ? 0 : price(c);
// ----- loja de campos de CADA jogador (p.loja): cartas de campo sorteadas no início do turno dele; só ele vê. c.trava = guardado para o próximo turno -----
const lojaTam = () => Math.max(REG.camposMax, REG.camposMin, 1); // quantos campos cada loja tem
const travaMax = () => Number.isFinite(REG.camposTrava) ? Math.max(0, Math.floor(REG.camposTrava)) : 1; // quantos campos o jogador pode travar (0 = trava desligada)
const lojaDe = p => Array.isArray(p.loja) ? p.loja : (p.loja = []);
const travados = p => lojaDe(p).filter(c => c.trava).length;
function novaLoja(p) { // início do turno: o que foi travado no turno anterior fica (e destrava); o resto volta ao baralho e é sorteado de novo
  const fica = lojaDe(p).filter(c => c.trava).slice(0, lojaTam()).map(c => ({ ...c, trava: false }));
  while (fica.length < lojaTam()) fica.push(pull('campo'));
  p.loja = fica; }
const feiraComprado = (e, p, k) => ((e.bought || {})[S.players.indexOf(p)] || {})[k] || 0;
const feiraMax = (e, p, k) => Math.max(0, Math.min(e.c.limite - feiraComprado(e, p, k), (e.stock || {})[k] || 0, Math.floor(Math.max(0, p.coins) / e.c.preco)));
