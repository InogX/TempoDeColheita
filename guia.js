// ===== FICHA TÉCNICA =====
// guia.js: TUTORIAL GUIADO (Fase 17, etapa 2), botão "🎓 Tutorial" do Jogar Local. Um só nome global: Guia. É uma partida LOCAL de verdade (1 humano, "Você", contra o "Bot Guia" normal) com um painel fixo embaixo (#guia) que diz o que fazer, explica a mecânica e DESTACA o que tocar (classe .guia-alvo). São 3 turnos: 1) começar, objetivo, evento geral, comprar campo, travar, plantar, resumo; 2) produção, Mercado (oferta), Governo (venda); 3) o Bot Guia compra a oferta e "Ver jogador". No fim: continuar jogando ou voltar ao menu.
// Como acompanha: tela.js chama Guia.aposRender() no fim de CADA render() (render envolve renderTela). O passo atual (S.guia.i) avança sozinho quando o ESTADO do jogo mostra que a ação foi feita (ex.: já tem 1 campo); passos só de explicação têm o botão "Entendi"; passos de espera (vez do bot) avançam sozinhos. Cada passo vale numa rodada (r): se a rodada passa, os passos que sobraram são pulados (quem encerra o turno antes não trava o guia). O estado é só S.guia = { i, ent, ofertou, vendeu }: vai no save normal do jogo local ("Continuar Jogo" retoma o guia).
// A partida é PREPARADA para dar certo (prepara): objetivo fixo (juntar moedas), evento geral da lição sem surpresas (Clima ameno agora; a pilha só tem Entrega de mudas e Chuva generosa nas rodadas 2 e 3, sem Greve, Embargo etc.) e, no turno 1, a loja ganha um campo barato que aceita a primeira carta da mão (armaLoja). O Mercado: o bot só compra ofertas perto do preço do Governo, então o guia manda o Bot Guia comprar a oferta da lição pelo mesmo caminho dos bots (Cmd.run(1, 'buyM')).
// O painel muda de lugar (G.topo) para não cobrir o alvo destacado. Só LOCAL (não faz nada online). Depende de: A, Cmd, UI, S, nm, price, NV, fits, free, evDesc, objTxt, govPreco, fluxoTurno, travados, travaMax (consultas/acoes/cartas-visual), novoEvento (rodada.js), renderTela (tela.js), moeda, rec (pecas-tela.js), CARDS, CROPS, K, REG, START_COINS. CSS: bloco "17. GUIA" do style.css. Teste: teste_guia.js.
// ========================

if (typeof cid === 'undefined') var cid = () => ''; // segurança: testes que não carregam o codigos.js (ver codigos.js)
const Guia = (() => {
  const G = { min: false, topo: false, z: false, rol: -1, obs: null };
  const HUM = 0, BOT = 1; // índices: o humano e o Bot Guia
  const H = () => S.players[HUM], vez = () => S.order[S.t];
  const doc = () => typeof document !== 'undefined' ? document : null;
  const qsa = s => { const d = doc(); try { return d && d.querySelectorAll ? [...d.querySelectorAll(s)] : []; } catch (e) { return []; } };
  const cult = () => { const x = H().fields.flatMap(f => f.plots)[0]; return x ? x.c.crop : (H().hand[0] ? H().hand[0].crop : K[0]); }; // o recurso da lição (o que foi plantado)
  const nomeC = () => CROPS[cult()], resC = () => H().res[cult()] || 0;
  const idxMao = () => H().hand.findIndex(c => H().fields.some(f => fits(f, c) && free(f) >= NV(c).espacos)); // 1ª carta da mão que cabe em algum campo
  const oferta = () => S.mk.find(l => l.s === HUM && l.kind === 'res');
  const qtdOferta = () => Math.max(1, Math.floor(resC() / 2)), precoOferta = () => Math.max(2, govPreco(cult()) * 3);
  const sel = s => () => qsa(s);
  const evNome = () => S.ev.map(e => nm(e.c)).join(' e ');

  // ---------- preparação da partida ----------
  const carta = (fn, ...nomes) => { for (const n of nomes) { const c = CARDS.geral.find(x => x.nome === n); if (c) return c; } return CARDS.geral.find(fn); };
  function prepara() {
    S.log = []; S.logP = []; S.logS = []; S.mudas = 0; S.auxDone = false; S.gov = REG.cofrePorJogador * S.players.length;
    S.players.forEach(p => { p.coins = START_COINS; p.hand = []; p.loja = []; p.st.azar = 0; p.st.noites = 0; });
    H().obj = CARDS.objetivo.find(c => c.id === 'Objetivo 6') || H().obj; // juntar moedas: fácil de entender
    const clima = carta(c => c.mult > 1 && !c.azar && !c.fx, 'Clima ameno'), chuva = carta(c => c.mult > 1 && !c.azar && !c.fx && c !== clima, 'Chuva generosa'), mudas = carta(c => c.fx === 'mudas');
    S.dk.geral = S.dk.geral.filter(c => c !== clima && c !== chuva && c !== mudas);
    if (chuva) S.dk.geral.push(chuva); if (mudas) S.dk.geral.push(mudas); // as próximas rodadas sacam Entrega de mudas (2) e Chuva generosa (3)
    S.ev = clima ? [novoEvento(clima)] : []; if (clima) log(`Rodada 1: evento ${nm(clima)}`);
  }
  function armaLoja() { // a loja do turno 1 ganha um campo barato que aceita a 1ª carta da mão
    const h = H(), c0 = h.hand[0]; if (!c0) return false;
    const acha = CARDS.campo.filter(c => !c.any && c.types.includes(c0.crop)).sort((a, b) => price(a) - price(b))[0] || CARDS.campo.find(c => c.any);
    if (!acha) return false;
    h.loja = [{ ...acha, uid: ++S.uid, trava: false }, ...lojaDe(h).slice(1)]; return true; }
  function compraDoBot() { const o = oferta(); if (!o || !S.order || S.win) return; // o Bot Guia compra a oferta da lição
    S.guia = S.guia || {}; S.guia.vendeu = { q: o.qty, t: o.qty * o.price }; // anota ANTES: a compra redesenha a tela (e o guia) no meio do caminho, e o passo "venda" não pode achar que a oferta sumiu sem explicação
    const r = Cmd.run(BOT, 'buyM', [o.id]); if (!r.ok) delete S.guia.vendeu; }

  // ---------- os passos ----------
  const ALVO = { pronto: 'button[onclick="Cmd.go()"]', fechar: '#modal button[onclick="A.modal(null)"]', fim: '.acts .end' };
  const fechar = (id, r, modal, t, h) => ({ id, r, t, h, alvo: sel(ALVO.fechar), feito: () => UI.modal !== modal });
  const passos = [
    { id: 'pronto', r: 1, t: 'Vamos começar', h: 'Este é o <b>jogo local</b>: o aparelho passa de mão em mão e, antes de cada vez, aparece esta tela. O adversário é o <b>Bot Guia</b>, que joga sozinho. Toque em <b>Estou pronto</b> para começar o turno.', alvo: sel(ALVO.pronto), feito: () => !S.hide && vez() === HUM },
    { id: 'turno', r: 1, t: 'O turno começou', info: true, alvo: sel('.hand'), entra: armaLoja,
      h: () => `Chegaram <b>${H().hand.length} cartas de plantação</b> (a <b>mão</b>, na parte de baixo) e foi sorteada a <b>loja de campos</b> (no centro). Ainda não há plantios, então a produção e a manutenção só começam depois que algo for plantado.` },
    { id: 'objetivo', r: 1, t: 'Objetivo secreto', h: 'Cada jogador tem um <b>objetivo secreto</b>, que os outros não veem. Toque em <b>🎯 Objetivo</b> para conhecer o seu.', alvo: sel('.acts button[onclick="A.modal(\'obj\')"]'), feito: () => UI.modal === 'obj' },
    fechar('objetivo2', 1, 'obj', 'O objetivo', 'Vence quem <b>cumprir o objetivo primeiro</b>, conferido no <b>fim de cada rodada</b>. Neste tutorial a meta é só um exemplo simples. Toque em <b>Fechar</b>.'),
    { id: 'evento', r: 1, t: 'Evento Geral', info: true, alvo: sel('#evb'),
      h: () => `A barra <b>📅</b> mostra o <b>Evento Geral</b> ativo. Ele vale para todos e um novo entra a cada rodada. Agora: <b>${evNome()}</b>${S.ev[0] ? ' (' + evDesc(S.ev[0]) + ')' : ''}. Tocar na barra mostra os detalhes.` },
    { id: 'comprar', r: 1, t: 'Comprar um campo', alvo: sel('.center .fs:first-child .fsb button:not(.lk)'), feito: () => H().fields.length >= 1,
      h: () => { const c = lojaDe(H())[0]; return c ? `Para plantar é preciso ter <b>campos</b>. Toque no <b>botão do preço</b> do primeiro campo da loja para comprá-lo (${moeda(buyPrice(H(), c))}). Ele aceita ${c.types ? c.types.map(k => CROPS[k]).join(' e ') : 'qualquer cultura'}, e a carta de ${CROPS[H().hand[0] ? H().hand[0].crop : K[0]]} da mão cabe nele.` : 'Compre um campo na loja.'; } },
    { id: 'trava', r: 1, t: 'Travar um campo', alvo: sel('.center .fs:first-child .lk'), pula: () => travaMax() < 1, feito: () => travados(H()) >= 1,
      h: () => `A loja é <b>sorteada de novo a cada turno</b>. Para <b>guardar</b> um campo para o turno seguinte, toque no <b>cadeado 🔓</b> dele: ele continua na loja na próxima vez. Trave este (até ${travaMax()} por vez).` },
    { id: 'plantar', r: 1, t: 'Plantar', alvo: () => { const z = doc() && doc().getElementById('zoom');
        if (UI.plantSel != null) return qsa('.mine .card.pick'); if (z) return qsa('#zoom .zp button:not([disabled])'); const i = idxMao(); return i >= 0 ? qsa(`.hand .card[data-plant="${i}"]`) : []; },
      feito: () => H().fields.some(f => f.plots.length > 0),
      h: () => UI.plantSel != null ? 'Agora toque no <b>campo destacado</b> para plantar nele.' : (doc() && doc().getElementById('zoom') ? 'Toque em <b>🌱 Plantar</b>.' : `Para <b>plantar</b>, toque na carta de <b>${nomeC()}</b> destacada na mão. Cada cultura só entra em campo que a aceita e tem vaga livre.`) },
    { id: 'resumo', r: 1, t: 'Resumo por turno', info: true, alvo: sel('#hud .fx'),
      h: () => { const f = fluxoTurno(H()); return `Este é o <b>resumo por turno</b>: o plantio vai render <b>+${f.prod[cult()] || 0} de ${nomeC()}</b> por turno e a manutenção custa <b>${f.manut} moedas</b> por turno. Vale conferir antes de gastar: terminar o turno com <b>saldo negativo</b> causa <b>falência</b>.`; } },
    { id: 'encerrar1', r: 1, t: 'Encerrar o turno', alvo: sel(ALVO.fim), feito: () => vez() !== HUM || S.round > 1, h: 'Por enquanto é só. Toque em <b>Encerrar turno</b>: a vez passa para o Bot Guia.' },
    { id: 'bot1', r: 1, t: 'Vez do Bot Guia', espera: true, feito: () => S.round >= 2 && vez() === HUM,
      h: 'O <b>Bot Guia</b> está jogando. Na vez de um bot aparece a <b>mesa</b>, que mostra só o que é público de cada jogador (cartas na mão e vagas usadas). Moedas, estoque e plantios ficam escondidos, e o registro também.' },

    { id: 'pronto2', r: 2, t: 'Turno 2', h: 'De volta! Toque em <b>Estou pronto</b>. Ao começar o turno, os plantios <b>produzem</b>.', alvo: sel(ALVO.pronto), feito: () => !S.hide && vez() === HUM },
    { id: 'producao', r: 2, t: 'A produção chegou', info: true, alvo: sel('#hud'), pula: () => resC() < 1,
      h: () => `O campo rendeu <b>${resC()} de ${nomeC()}</b> (já com o evento: <b>${evNome()}</b>) e a manutenção foi paga em moedas. Também voltou para a loja o campo que foi <b>travado</b> no turno passado.` },
    { id: 'mercado', r: 2, t: 'Mercado', pula: () => resC() < 2, alvo: sel('.acts button[onclick="A.modal(\'mkt\')"]'), feito: () => UI.modal === 'mkt',
      h: 'O <b>Mercado</b> é onde os jogadores negociam entre si, e funciona <b>até na vez dos outros</b>. Toque em <b>🤝 Mercado</b>.' },
    { id: 'ofertar', r: 2, t: 'Oferecer recursos', pula: () => resC() < 2, alvo: () => [...qsa(`#rq${cult()}`), ...qsa(`#rp${cult()}`), ...qsa(`#modal button[onclick="Cmd.listRes('${cult()}')"]`)], feito: () => !!oferta(),
      h: () => `Já deixei <b>${qtdOferta()} unidades</b> a <b>${precoOferta()} moedas cada</b> nos campos (o Governo paga só ${govPreco(cult())} por unidade). No Mercado, <b>quem vende define o preço</b>. Toque em <b>Ofertar</b>.` },
    fechar('mercado2', 2, 'mkt', 'Oferta publicada', 'A oferta ficou visível para todos. O recurso ofertado fica <b>reservado</b> e volta ao estoque se a oferta for cancelada. Só pode haver <b>uma oferta ativa por recurso</b>. Toque em <b>Fechar</b>.'),
    { id: 'governo', r: 2, t: 'Governo', pula: () => resC() < 1, alvo: sel('.acts button[onclick="A.modal(\'gov\')"]'), feito: () => UI.modal === 'gov',
      h: () => `O <b>Governo</b> compra recursos a <b>preço fixo</b> (${govPreco(cult())} por unidade), empresta moedas e vende cartas. Toque em <b>🏛 Acionar Governo</b>.` },
    { id: 'vender', r: 2, t: 'Vender ao Governo', pula: () => resC() < 1, alvo: () => qsa(`#modal button[onclick="Cmd.sell('${cult()}')"]`), feito: () => H().st.inc > 0,
      h: () => `Sobraram <b>${resC()} unidades</b> de ${nomeC()}. Toque no botão de <b>${nomeC()}</b> para vendê-las ao Governo: o preço é fixo e baixo, então o Mercado costuma compensar mais. (O botão vende tudo o que está no estoque.)` },
    fechar('governo2', 2, 'gov', 'Mais do Governo', `Aqui também há <b>empréstimo</b> (${REG.emprestimo} moedas, com <b>${REG.juros}% de juros</b> por rodada sobre a dívida) e a <b>carta extra</b>. Cuidado: dívida acima de ${REG.limiteDivida} ou moedas negativas ao fim do turno causam <b>falência</b>. Toque em <b>Fechar</b>.`),
    { id: 'encerrar2', r: 2, t: 'Encerrar o turno', alvo: sel(ALVO.fim), feito: () => vez() !== HUM || S.round > 2, h: 'Toque em <b>Encerrar turno</b>. O Bot Guia vai olhar o Mercado.' },
    { id: 'bot2', r: 2, t: 'Vez do Bot Guia', espera: true, feito: () => S.round >= 3 && vez() === HUM,
      entra: () => { if (oferta() && typeof setTimeout === 'function') setTimeout(compraDoBot, 1800); return false; },
      h: 'O Bot Guia vai <b>comprar a oferta</b>. Para acompanhar, o botão <b>📜 Registro</b> da mesa mostra o que acontece de público.' },

    { id: 'pronto3', r: 3, t: 'Turno 3', h: 'Toque em <b>Estou pronto</b> para o último turno.', alvo: sel(ALVO.pronto), feito: () => !S.hide && vez() === HUM },
    { id: 'venda', r: 3, t: 'A oferta foi comprada', info: true, alvo: sel('#hud'), pula: () => !(S.guia && (S.guia.vendeu || oferta())), entra: () => { compraDoBot(); return false; },
      h: () => { const v = S.guia && S.guia.vendeu; return v ? `O <b>Bot Guia comprou</b> a oferta e entraram <b>${v.t} moedas</b> (veja o saldo no alto). O Governo pagaria só ${v.q * govPreco(cult())} por essas ${v.q} unidades.` : 'A oferta continua publicada no Mercado.'; } },
    { id: 'ver', r: 3, t: 'Ver um jogador', alvo: sel('.tab[onclick="A.view(1)"]'), feito: () => UI.modal === 'view', h: 'Toque no <b>Bot Guia</b> para ver o que é <b>público</b> dele.' },
    fechar('ver2', 3, 'view', 'O que é público', 'Aparecem o nome, a <b>quantidade de cartas</b> na mão e os campos com as <b>vagas usadas</b>. Moedas, estoque e plantios estão ocultos (🔒). Toque em <b>Fechar</b>.'),
    { id: 'fim', t: 'Tutorial concluído', fim: true, h: () => `Pronto! Foram vistos: <b>objetivo, eventos, campos, trava, plantio, produção, Mercado e Governo</b>. Falta conhecer <b>melhorar plantios</b>, a <b>Feira</b> e os <b>eventos individuais</b>: as telas de <b>Como jogar</b> explicam. A partida pode seguir livre contra o Bot Guia, ou voltar ao menu.` }
  ];

  // ---------- andamento ----------
  const atual = () => S && S.guia ? passos[S.guia.i] : null;
  const val = (x) => typeof x === 'function' ? x() : x;
  function avanca() { const g = S.guia; let mudou = false; // anda pelos passos já cumpridos/pulados; roda entra() uma vez ao chegar; devolve true se mexeu no estado (precisa redesenhar)
    for (let n = 0; n < 60; n++) { const p = passos[g.i]; if (!p || p.fim) break;
      if ((p.r && S.round > p.r) || (p.pula && p.pula()) || (p.feito && p.feito())) { g.i++; continue; }
      if (g.ent !== g.i) { g.ent = g.i; if (p.entra && p.entra()) mudou = true; }
      break; }
    return mudou; }

  const T = {
    passos, id: () => (atual() || {}).id, G,
    inicia() {
      let go = true; try { if (typeof localStorage !== 'undefined' && localStorage.tc_save && typeof confirm === 'function') go = confirm('Há um jogo local salvo. Iniciar o tutorial vai substituí-lo. Continuar?'); } catch (e) { go = true; }
      if (!go) return;
      if (typeof Bot !== 'undefined' && Bot.parar) Bot.parar();
      A.new({ nomes: ['Você', 'Bot Guia'], bots: ['', 'normal'], first: 0, online: true }); // online:true = ignora a tela Configurações/Dev
      prepara(); S.guia = { i: 0 }; render(); },
    ok() { const p = atual(); if (p && !p.feito && !p.fim) { S.guia.i++; render(); } }, // "Entendi" dos passos de explicação
    pula() { if (atual() && !atual().fim) { S.guia.i++; render(); } },
    recolhe() { G.min = !G.min; T.desenha(); },
    continua() { delete S.guia; T.limpa(); render(); }, // segue a partida normal
    sai() { T.limpa(); A.quit(); },
    limpa() { qsa('.guia-alvo').forEach(e => e.classList.remove('guia-alvo')); const d = doc(), p = d && d.getElementById ? d.getElementById('guia') : null; if (p) p.remove(); },

    aposRender() { // chamado no fim de cada render(): avança os passos e redesenha o painel e os destaques
      if (!S || !S.guia || !S.order || (typeof window !== 'undefined' && window.Online && Online.ativo)) { T.limpa(); return; }
      if (avanca() && typeof renderTela === 'function') renderTela();
      T.desenha(); T.destaca(); T.prefill(); T.observa(); },
    desenha() { const d = doc(); if (!d || !d.createElement) return; const g = S.guia, p = atual(); if (!g || !p || S.win) { T.limpa(); return; }
      let el = d.getElementById('guia'); if (!el) { el = d.createElement('div'); el.id = 'guia'; el.setAttribute('role', 'region'); el.setAttribute('data-id', 'Local_Win_Guia_01'); el.setAttribute('aria-label', 'Tutorial guiado'); d.body.appendChild(el); }
      const n = passos.length, acoes = p.fim ? `<button onclick="Guia.continua()"${cid('Local_Btn_Guia_01')}>Continuar jogando</button><button class="sec" onclick="Guia.sai()"${cid('Local_Btn_Guia_02')}>Voltar ao menu</button>`
        : `${p.info ? `<button onclick="Guia.ok()"${cid('Local_Btn_Guia_03')}>Entendi ▶</button>` : ''}${p.espera ? '' : `<button class="sec" onclick="Guia.pula()"${cid('Local_Btn_Guia_04')}>Pular passo</button>`}<button class="sec" onclick="Guia.sai()"${cid('Local_Btn_Guia_05')}>Sair</button>`;
      el.className = (G.min ? 'min' : '') + (G.topo ? ' topo' : ''); el.innerHTML = `<div class="gh"><b${cid('Local_Txt_Guia_01')}>🎓 Tutorial · passo ${g.i + 1} de ${n}</b><button class="gm" onclick="Guia.recolhe()" aria-label="${G.min ? 'Expandir' : 'Recolher'} o painel"${cid('Local_Btn_Guia_06')}>${G.min ? '▴' : '▾'}</button></div>${G.min ? '' : `<div class="gb"><b${cid('Local_Txt_Guia_02')}>${p.t}</b><div>${val(p.h)}</div></div><div class="ga">${acoes}</div>`}`; },
    destaca() { qsa('.guia-alvo').forEach(e => e.classList.remove('guia-alvo')); const p = atual(); let els = [];
      if (p && p.alvo) { try { els = p.alvo().filter(Boolean); } catch (e) { els = []; } }
      els.forEach(e => e.classList.add('guia-alvo'));
      const vh = typeof innerHeight === 'number' ? innerHeight : 800, ret = e => e.getBoundingClientRect ? e.getBoundingClientRect() : null;
      if (els[0] && G.rol !== S.guia.i && els[0].scrollIntoView) { const r = ret(els[0]); if (r && (r.top < 0 || r.bottom > vh)) { G.rol = S.guia.i; try { els[0].scrollIntoView({ block: 'center' }); } catch (e) { /* sem importância */ } } }
      const rs = els.map(ret).filter(Boolean); // o painel se acomoda do lado OPOSTO ao que deve ser tocado (alvo na metade de baixo: painel no topo), para nunca cobrir o alvo
      G.topo = rs.length ? rs.reduce((a, r) => a + r.top + r.height / 2, 0) / rs.length > vh * 0.5 : false;
      const d = doc(), el = d && d.getElementById ? d.getElementById('guia') : null; if (el) el.className = (G.min ? 'min' : '') + (G.topo ? ' topo' : ''); },
    prefill() { const p = atual(); if (!p || p.id !== 'ofertar') return; const q = qsa(`#rq${cult()}`)[0], r = qsa(`#rp${cult()}`)[0]; // deixa a quantidade e o preço da lição já digitados
      if (q && q.value === '') q.value = qtdOferta(); if (r && r.value === '') r.value = precoOferta(); },
    observa() { if (G.obs || typeof MutationObserver === 'undefined' || !doc() || !doc().body) return; // a janela de zoom (plantar) abre sem redesenhar a tela: o painel e o destaque precisam acompanhar
      G.obs = new MutationObserver(() => { const z = !!doc().getElementById('zoom'); if (z !== G.z) { G.z = z; if (S && S.guia) { T.desenha(); T.destaca(); } } }); G.obs.observe(doc().body, { childList: true }); }
  };
  return T;
})();
