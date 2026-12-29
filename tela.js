// ===== FICHA TÉCNICA =====
// tela.js: (o Evento Individual mostrado é sempre o de QUEM OLHA, nunca o de um bot ou de outro jogador; no jogo local, na vez de um bot, aparece "—") (render() envolve renderTela() e chama Guia.aposRender() no fim: o tutorial guiado, guia.js, acompanha cada redesenho) (JOGO LOCAL: na vez de um BOT a tela é a MESA em modo observador, Mesa.tela(vez, null); se a mesa estiver desligada (⚙) vale a tela do bot, com o botão 🪑 Mesa para voltar) (o registro mostrado é logDe(): públicas + as privadas de quem olha; o HUD tem o resumo fluxoHTML) Desenha a tela principal do jogo (a área do centro mostra a SUA loja de campos, p.loja, com o botão 🔒 de trava; render; mostra o jogador deste aparelho, me(), e quem está na vez, cur(); na vez de um bot mostra a tela do bot e chama Bot.agenda(); o evento individual mostrado é sempre o de quem olha, nunca o de um bot). Os botões de jogo chamam Cmd.* (comandos.js), nunca A.* direto: barra de topo, campos à venda, seus campos, sua mão, abas dos jogadores, e ajusta o tamanho das cartas do centro (fit).
// MESA (M2): online, quando você NÃO está jogando (espera e vez de um bot) a tela é a MESA (mesa.js: visão superior com uma zona por jogador); `Mesa.sai()` no começo de render() desliga a cena nas outras telas; "🪑 Mesa" volta a ligar a mesa depois de usar a tela simples.
// ONLINE (Fase 12): a tela de espera e a vez do bot ganharam o botão 🎯 Objetivo (abre a janela do SEU objetivo) e a espera mostra "objetivo cumprido".
// ONLINE (Fase 9): fora da sua vez o jogador vê a tela de ESPERA ("X está jogando...": só o registro, os eventos e o botão Mercado), igual à vez de um bot; o quadro completo só aparece na sua vez.
// ONLINE (Fase 8): na vez de um bot dá para abrir o Mercado (a janela é desenhada junto da tela do bot); comprar campo fica desativado fora da sua vez.
// ONLINE (Fase 7): `on` = Online.ativo. Anfitrião: render() chama Online.aposRender() (publica a visão de cada jogador se o estado mudou). Convidado: S é a VISÃO recebida (dados escondidos = null; objetivo cumprido vem de S.extra.feito). Online: não grava tc_save (é do jogo local), sem botão Dev, "Passe o dispositivo" vira "Sua vez / Aguardando", só o anfitrião roda Bot.agenda(), "Encerrar turno" só aparece na sua vez e jogador eliminado segue assistindo.
// Celular: .top = .st (texto) + .acts (botões); .seats agrupa as abas; .board agrupa campos à venda + seus campos; #evb é recolhível (EVB_OPEN). No PC esses grupos não mudam nada (display:contents).
// ========================

if (typeof cid === 'undefined') var cid = () => ''; // segurança: testes que não carregam o codigos.js (ver codigos.js)
let EVB_OPEN = false; // #evb aberto/fechado no celular (fora de S, para não ir ao save)
// render() = desenha a tela (renderTela) e depois avisa o tutorial guiado (guia.js), se houver um em andamento
function render() { renderTela(); if (typeof Guia !== 'undefined') Guia.aposRender(); }
function renderTela() {
  const m = $('#app');
  if (typeof Mesa !== 'undefined') Mesa.sai(); // a mesa só existe na espera/vez do bot; qualquer outra tela a desliga
  if (!S) return menu();
  const on = !!(window.Online && Online.ativo); // jogo online (anfitrião ou convidado)
  if (on && Online.host) Online.aposRender(); // anfitrião: manda a visão de cada jogador se o estado mudou
  if (S.win) { if (!on) localStorage.removeItem('tc_save');
    return m.innerHTML = `<h2${cid('Comum_Txt_Vitoria_01')}>🏆 ${S.win.n} venceu!</h2><p${cid('Comum_Txt_Vitoria_02')}>${S.win.why}</p><button onclick="A.quit()"${cid('Comum_Btn_Vitoria_01')}>Voltar ao menu</button>`; }
  if (!on) localStorage.setItem('tc_save', JSON.stringify(S)); // o jogo salvo é só do jogo local
  const simul = !!S.simul, vez = cur(), p = me(), mv = simul ? podeAgir() : vez === p, ie = !on && vez.bot ? null : p; // vez = quem joga agora; p = quem sou eu (no jogo local é o mesmo jogador); mv = é a minha vez (sempre true no jogo local); ie = de quem é o evento individual mostrado: sempre o de QUEM OLHA (o evento individual é privado, também o de um bot); no jogo local, na vez de um bot, nenhum
  const evb = `<div id="evb"${EVB_OPEN ? ' class="open"' : ''}${cid('Comum_Lst_Evento_01')}><div class="evh" onclick="EVB_OPEN=!EVB_OPEN;this.parentNode.classList.toggle('open',EVB_OPEN)"${cid('Comum_Btn_Evento_01')}><span>📅 ${S.ev.map(e => nm(e.c)).join(' · ') || 'Sem evento geral ativo'}</span><span class="car">▾</span></div>
    <div class="evc"${cid('Comum_Txt_Evento_01')}><b>Evento Geral Ativo</b>${S.ev.map(e => `<div>${nm(e.c)}: ${evDesc(e)} (${e.left} rod.)</div>`).join('')}
    <b>Evento Individual Ativo</b><div>${!S.hide && ie && ie.ind ? nm(ie.ind) + ': ' + desc(ie.ind) : '—'}</div></div></div>`;
  if (simul && (!on || Online.host)) Bot.agenda(); // simultâneo: os bots jogam ao mesmo tempo que as pessoas
  if (simul && on && p.bot && p.ex && !p.out) // um bot assumiu a MINHA vaga (parado ou sem conexão): dá para retomar
    return m.innerHTML = `<h2${cid('Online_Txt_VagaBot_01')}>🤖 Um bot está jogando no seu lugar</h2><p>Rodada ${S.round}. <button onclick="Online.retomar()"${cid('Online_Btn_VagaBot_01')}>Voltar a jogar</button><button onclick="A.quit()"${cid('Online_Btn_VagaBot_02')}>Sair</button></p><p class="log">${logDe().join('<br>')}</p>${evb}`;
  if (!simul && vez.bot) { if (!on || Online.host) Bot.agenda(); if (typeof Mesa !== 'undefined' && (on ? Mesa.ativa() : Mesa.usar())) return m.innerHTML = Mesa.tela(vez, on ? p : null) + modal(); /* a mesa (jogo local: modo observador, ninguém é "você") */ const bt = Bot.tela(vez, evb), sair = '<button onclick="A.quit()">Sair</button>', mesaB = typeof Mesa !== 'undefined' ? '<button onclick="Mesa.opcao(\'mesa\')"' + cid('Local_Btn_VezBot_01') + '>🪑 Mesa</button>' : '', obj = '<button onclick="A.modal(\'obj\')"' + cid('Online_Btn_VezBot_02') + '>🎯 Objetivo</button>' + (typeof Mesa !== 'undefined' ? '<button onclick="Mesa.opcao(\'mesa\')"' + cid('Online_Btn_VezBot_03') + '>🪑 Mesa</button>' : ''); return m.innerHTML = (on ? (bt.includes(sair) ? bt.replace(sair, obj + sair) : bt + '<p>' + obj + '</p>') : (bt.includes(sair) ? bt.replace(sair, mesaB + sair) : bt)) + (on ? modal() : ''); } // online: botão de objetivo também na vez do bot // vez de um bot (bot.js): ele joga sozinho; nada de "Passe o dispositivo"
  if (simul && !mv) { // turno simultâneo: encerrou (ou foi eliminado) → mesa, aguardando os demais
    if (typeof Mesa !== 'undefined' && Mesa.ativa()) return m.innerHTML = Mesa.tela(vez, p) + modal();
    return m.innerHTML = `<h2${cid('Online_Txt_EsperaTurno_01')}>${p.out ? '☠ Você foi eliminado: acompanhe a partida' : '⏳ Aguardando os demais jogadores...'}</h2><p>Rodada ${S.round} · ${contaProntos()}. <button onclick="A.modal('mkt')"${cid('Online_Btn_EsperaVez_01')}>🤝 Mercado</button><button onclick="A.modal('obj')"${cid('Online_Btn_EsperaVez_02')}>🎯 Objetivo</button>${typeof Mesa !== 'undefined' ? '<button onclick="Mesa.opcao(\'mesa\')"' + cid('Online_Btn_EsperaVez_03') + '>🪑 Mesa</button>' : ''}<button onclick="A.quit()"${cid('Online_Btn_EsperaVez_04')}>Sair</button></p>
    <div${cid('Online_Lst_EsperaTurno_01')}>${S.players.map((q, i) => q.out ? '' : `<p><b onclick="A.view(${i})">${q.n}</b> ${prontoHTML(q, i)}</p>`).join('')}</div><p class="log"${cid('Online_Txt_EsperaVez_02')}>${logDe().join('<br>')}</p>${evb}${modal()}`; }
  if (on && !mv && typeof Mesa !== 'undefined' && Mesa.ativa()) return m.innerHTML = Mesa.tela(vez, p) + modal(); // online, fora da sua vez: a MESA no lugar da tela de espera
  if (on && !mv) return m.innerHTML = `<h2${cid('Online_Txt_EsperaVez_01')}>⏳ ${vez.n} está jogando...</h2><p>Rodada ${S.round}. ${p.out ? '☠ Você foi eliminado: acompanhe a partida. ' : ''}<button onclick="A.modal('mkt')"${cid('Online_Btn_EsperaVez_01')}>🤝 Mercado</button><button onclick="A.modal('obj')"${cid('Online_Btn_EsperaVez_02')}>🎯 Objetivo</button>${typeof Mesa !== 'undefined' ? '<button onclick="Mesa.opcao(\'mesa\')"' + cid('Online_Btn_EsperaVez_03') + '>🪑 Mesa</button>' : ''}<button onclick="A.quit()"${cid('Online_Btn_EsperaVez_04')}>Sair</button>${(!Online.host ? S.extra && S.extra.feito : done(p)) ? ' ✔ Seu objetivo está cumprido (vale no fim da rodada).' : ''}</p>
    <p class="log"${cid('Online_Txt_EsperaVez_02')}>${logDe().join('<br>')}</p>${evb}${modal()}`; // online, fora da sua vez: tela de espera, igual à vez do bot (só o registro do que acontece)
  if (S.hide && on) return m.innerHTML = `<h2${cid('Online_Txt_InicioTurno_01')}>Sua vez, ${vez.n}!</h2><p>Rodada ${S.round}. Clique para começar o seu turno.</p>
    <button onclick="Cmd.go()"${cid('Online_Btn_InicioTurno_01')}>Começar meu turno</button><button onclick="A.modal('mkt')"${cid('Online_Btn_InicioTurno_02')}>🤝 Mercado</button><button class="quit" onclick="A.quit()"${cid('Online_Btn_InicioTurno_03')}>Sair</button><p class="log"${cid('Online_Txt_InicioTurno_02')}>${logDe().join('<br>')}</p>${evb}${modal()}`;
  if (S.hide) return m.innerHTML = `<h2${cid('Local_Txt_PasseAparelho_01')}>Vez do jogador ${vez.n}</h2><p>Rodada ${S.round}. Passe o dispositivo e clique quando estiver pronto.</p>
    <button onclick="Cmd.go()"${cid('Local_Btn_PasseAparelho_01')}>Estou pronto</button><button onclick="A.modal('mkt')"${cid('Local_Btn_PasseAparelho_02')}>🤝 Mercado</button>${REG.devAtivo ? '<button onclick="A.modal(\'dev\')"' + cid('Local_Btn_PasseAparelho_03') + '>🛠 Dev</button>' : ''}<p class="log"${cid('Local_Txt_PasseAparelho_02')}>${logDe().join('<br>')}</p>${evb}${modal()}`;
  const ring = S.players.map((q, i) => i).filter(i => !S.players[i].out), ci = ring.indexOf(eu());
  const oth = ci < 0 ? ring : ring.slice(ci + 1).concat(ring.slice(0, ci)), half = Math.ceil(oth.length / 2);
  const tabs = ids => ids.map(i => sideTab(S.players[i], i, p)).join('');
  const sel = UI.plantSel != null ? p.hand[UI.plantSel] : null;
  const hud = `<div id="hud"${cid('Comum_Lst_Hud_01')}>${K.map(k => `<span class="hi"${cid('Comum_Txt_Hud_01', k)}>${hudDot(ASSETS.cultura[k], CROPS[k].slice(0, 2), 'big')}<b>${p.res[k] || 0}</b></span>`).join('')}<span class="hi"${cid('Comum_Txt_Hud_02')}>${hudDot(ASSETS.ouro, '$', 'big')}<b>${p.coins}</b></span>${fluxoHTML(p)}</div>`;
  const mine = p.fields.map((f, i) => { const ok = sel && fits(f, sel) && free(f) >= NV(sel).espacos;
    return cardHTML(f.c, '', isNight(p, f), (sel ? (ok ? `onclick="Cmd.plantIn(${i})"` : '') : `data-field="${i}"`) + cid('Comum_Crd_Campo_01', i), sel ? (ok ? 'pick' : 'gray') : '', `${free(f)}/${f.c.slots}`); }).join('');
  const pode = c => p.fields.some(f => fits(f, c) && free(f) >= NV(c).espacos); // a carta só fica colorida se existir campo que a receba
  const hand = p.hand.map((c, h) => cardHTML(c, '', false, `data-plant="${h}" data-ok="${pode(c) ? 1 : 0}"${cid('Comum_Crd_Mao_01', h)}`, (sel === c ? 'pick ' : '') + (pode(c) ? '' : 'gray'))).join('');
  m.innerHTML = `${hud}<div class="top"><span class="st"${cid('Comum_Txt_Jogo_01')}>Rodada ${S.round} · ${simul ? contaProntos() : `Vez de <b>${vez.n}</b>`} · Dívida ${p.debt}${(on && !Online.host ? S.extra && S.extra.feito : done(p)) ? ' · ✔ objetivo cumprido (vale no fim da rodada)' : ''}${p.out ? ' · ☠ eliminado (você segue assistindo)' : ''}${S.ev.some(e => e.c.reveal == 'all') ? ' · Cofre do governo: ' + moeda(S.gov) : ''}</span>
    <span class="acts"><button onclick="A.modal('gov')"${cid('Comum_Btn_Jogo_01')}>🏛 Acionar Governo</button><button onclick="A.modal('mkt')"${cid('Comum_Btn_Jogo_02')}>🤝 Mercado</button><button onclick="A.modal('obj')"${cid('Comum_Btn_Jogo_03')}>🎯 Objetivo</button>${REG.devAtivo && !on ? '<button class="dev" onclick="A.modal(\'dev\')"' + cid('Local_Btn_Jogo_04') + '>🛠 Dev</button>' : ''}${mv ? '<button class="end" onclick="Cmd.end()"' + cid('Comum_Btn_Jogo_05') + '>Encerrar turno ➜</button>' : ''}<button class="quit" onclick="A.quit()"${cid('Comum_Btn_Jogo_06')}>Sair</button></span>
    ${sel ? `<b class="pickmsg"${cid('Comum_Txt_Jogo_02')}>Escolha o campo para plantar ${CROPS[sel.crop]} <button onclick="A.cancelPick()"${cid('Comum_Btn_Jogo_07')}>Cancelar</button></b>` : ''}</div>
    <div class="seats"${cid('Comum_Lst_Jogo_01')}><div class="side sideL">${tabs(oth.slice(0, half))}</div><div class="side sideR">${tabs(oth.slice(half))}</div></div>
    ${evb}
    <div class="board"><div class="center"${cid('Comum_Lst_Loja_01')}><h3${cid('Comum_Txt_Loja_01')}>Sua loja de campos${travaMax() ? ` <small>(🔒 ${travados(p)}/${travaMax()}: o campo travado volta no seu próximo turno)</small>` : ''}</h3><div class="cards"${cid('Comum_Lst_Loja_02')}>${lojaDe(p).map((c, i) => `<div class="fs">${cardHTML(c, '', false, cid('Comum_Crd_Loja_01', i))}<div class="fsb"><button class="${p.coins >= buyPrice(p, c) ? 'ok' : 'no'}"${mv ? '' : ' disabled'} onclick="Cmd.buyF(${i})"${cid('Comum_Btn_Loja_01', i)}>${buyPrice(p, c) || 'Grátis'}</button>${travaMax() ? `<button class="lk${c.trava ? ' on' : ''}"${mv ? '' : ' disabled'} title="${c.trava ? 'Destravar' : 'Travar para o próximo turno'}" onclick="Cmd.trava(${i})"${cid('Comum_Btn_Loja_02', i)}>${c.trava ? '🔒' : '🔓'}</button>` : ''}</div></div>`).join('') || 'Nenhum'}</div></div>
    <div class="cards mine"${cid('Comum_Lst_Campo_01')}>${mine || '<i>Você ainda não tem campos</i>'}</div></div>
    <div class="hand"${cid('Comum_Lst_Mao_01')}>${hand}</div>
    <p class="log"${cid('Comum_Txt_Jogo_03')}>${logDe().join('<br>')}</p>${modal()}`;
  fit();
}

// Ajusta o tamanho das cartas do centro.
// PC: SEMPRE cabem na área pontilhada (.center, de altura fixa). Celular/tela baixa (COMPACT_Q): a área cresce com o conteúdo, então só se calcula quantas colunas cabem na largura.
const CENTER_MAX = 150, CENTER_MIN = 40, GAP = 4, CENTER_BTN = 34; // CENTER_BTN = altura do botão de compra abaixo da carta // largura máx/mín (px) de cada carta no centro
const COMPACT_Q = '(max-width:700px),(max-height:520px)', COMPACT_MIN = 110, COMPACT_MAX = 170; // mesmo critério do bloco "9" do style.css
function fit() {
  const c = $('.center'), g = c && c.querySelector('.cards'), n = g ? g.children.length : 0; if (!n) return;
  const cs = getComputedStyle(c);
  if (matchMedia(COMPACT_Q).matches) { const W = c.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
      k = Math.max(1, Math.min(n, Math.floor((W + GAP) / (COMPACT_MIN + GAP)))), w = Math.min(COMPACT_MAX, Math.floor((W - (k - 1) * GAP) / k) - 1);
    g.style.gridTemplateColumns = `repeat(auto-fill, ${Math.max(w, 60)}px)`; return; }
  const [ra, rb] = (getComputedStyle(document.documentElement).getPropertyValue('--ratio-campo') || '7/5').split('/').map(Number);
  const W = c.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
    H = c.clientHeight - g.offsetTop - parseFloat(cs.paddingBottom) - 4; // altura livre abaixo do título
  let best = CENTER_MIN;
  for (let k = 1; k <= n; k++) { const w = Math.min(CENTER_MAX, Math.floor((W - (k - 1) * GAP) / k) - 1), rows = Math.ceil(n / k);
    if (rows * (w * rb / ra + CENTER_BTN) + (rows - 1) * GAP <= H) best = Math.max(best, w); }
  g.style.gridTemplateColumns = `repeat(auto-fill, ${best}px)`;
}
window.addEventListener('resize', fit);
