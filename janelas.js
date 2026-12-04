// ===== FICHA TÉCNICA =====
// janelas.js: (Mercado: a oferta de RECURSO de outro jogador tem o campo de quantidade #bq<id>; vazio compra tudo) ("Ver jogador" no jogo LOCAL na vez de um bot não mostra nada que só o bot sabe: moedas, estoque, plantios e mão) (a janela do Objetivo usa .box.obj e a carta .objcard: letras maiores e centralizada) ("Ver jogador" mostra sempre as vagas livres/total dos campos e quantas cartas há na mão de qualquer jogador (números públicos); a SUA mão aparece só para você) (Governo, Objetivo, Espiar e Ver jogador mostram o jogador DESTE aparelho, me(); no jogo local é a mesma pessoa de cur(). ONLINE (Fase 8): o Mercado atua sempre pelo jogador deste aparelho (sem "atuar como"), os botões que só valem na vez (Governo) ficam desativados fora dela e o painel Dev não existe) Monta as janelas (modais): Governo, Mercado, Objetivo secreto, Espiar, Ver jogador e painel Dev. Os botões de jogo (espiar, empréstimo, vender, Feira, Mercado) chamam Cmd.* (comandos.js); abrir/fechar janelas e "atuar como" são interface (A.modal, A.act).
// (Celular: o botão redondo ✕ (.mx) fica no fim do HTML para não mudar a ordem dos botões; o CSS o fixa no canto da tela.)
// ========================

function modal() {
  if (!S.modal) return ''; let h;
  const online = !!(window.Online && Online.ativo), pode = !online || (S.order[S.t] === eu() && !S.hide), dis = pode ? '' : ' disabled'; // pode = é a minha vez (no jogo local é sempre true)
  if (S.modal == 'dev' && online) { UI.modal = null; return ''; } // online não tem painel Dev
  if (S.modal == 'peek') h = `<h3>👁 Escolha quem espiar</h3>${alive().filter(q => q != me()).map(q => `<button onclick="Cmd.peek(${S.players.indexOf(q)})">${q.n}</button>`).join('')}`;
  else if (S.modal == 'obj') h = `<h3>🎯 Seu objetivo (secreto)</h3>${cardHTML(me().obj, '', false, '', 'objcard')}`;
  else if (S.modal == 'view') { const obs = !online && cur().bot, vw = obs ? null : me(), q = S.players[S.viewing], v = sees(vw, q), plantados = q.fields.flatMap(f => f.plots.map(x => x.c));
    if (S.viewRes && v) h = `<h3>${q.n} — recursos plantados</h3><div class="gal">${plantados.map(c => cardHTML(c)).join('') || 'Nenhum plantio'}</div><br><button onclick="S.viewRes=false;render()">Voltar às fazendas</button>`;
    else h = `<h3>${q.n}</h3>${v ? infoHTML(q) : '<small>🔒 Moedas, dívida e estoque ocultos</small>'}<br><small>Cartas na mão: ${nMao(q)}</small>
    <h4>Fazendas</h4><div class="cards vw">${q.fields.map(f => cardHTML(f.c, '', isNight(q, f), '', '', `${f.c.slots - usados(f)}/${f.c.slots}`)).join('') || 'Nenhuma'}</div>${v ? '<br><button onclick="S.viewRes=true;render()">Ver recursos</button>' : ''}${q === vw ? '<h4>Sua mão</h4><div class="cards vw">' + (q.hand.map(c => cardHTML(c)).join('') || 'Sem cartas') + '</div>' : ''}`;
  } else if (S.modal == 'dev') { const p = S.players[D.i()], dv = S.dv = S.dv || {};
    const sel = (id, items) => `<select id="${id}" onchange="S.dv.${id}=this.value">${items.map(([v, t]) => `<option value="${v}"${dv[id] == v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
    const row = (t, x) => `<div class="dvr"><b>${t}</b> ${x}</div>`;
    const plots = p.fields.flatMap((f, fi) => f.plots.map((x, pi) => [`${fi}:${pi}`, `${nm(f.c)} #${fi + 1}: ${CROPS[x.c.crop]} nv${x.c.nivel || 1}`]));
    h = `<h3>🛠 Dev</h3>Jogador alvo: <select id="dvP" onchange="S.devP=+this.value;render()">${S.players.map((q, i) => `<option value="${i}"${q === p ? ' selected' : ''}>${q.n}${q.out ? ' (faliu)' : ''}</option>`).join('')}</select>
    · Valor: <input id="dvN" type="number" value="${dv.dvN ?? 100}" style="width:90px" oninput="S.dv.dvN=this.value">
    ${row('Moedas', `${p.coins} <button onclick="D.coins(0)">Definir</button><button onclick="D.coins(1)">Somar</button>`)}
    ${row('Dívida', `${p.debt} <button onclick="D.debt()">Definir</button>`)}${row('Cofre do governo', `${S.gov} <button onclick="D.gov()">Definir</button>`)}
    ${row('Recursos (somar o valor)', K.map(k => `<button onclick="D.res('${k}')">${CROPS[k]} ${p.res[k] || 0}</button>`).join(''))}
    ${row('Carta de recurso e nível', `${sel('dvCard', CARDS.plantacao.map(c => [c.id, `${nm(c)} (${CROPS[c.crop]})`]))} nível ${sel('dvLv', [[1, 1], [2, 2], [3, 3]])}
      <label><input id="dvFree" type="checkbox"> ignorar limite da mão</label><br><button onclick="D.hand()">Dar à mão</button>
      ${sel('dvFi', p.fields.map((f, i) => [i, `${nm(f.c)} #${i + 1}`]))}<button onclick="D.plant()">Plantar direto neste campo</button>
      ${sel('dvPl', plots)}<button onclick="D.level()">Definir nível do plantio</button>`)}
    ${row('Campo', `${sel('dvField', CARDS.campo.map(c => [c.id, nm(c) + ' · ' + c.id]))}<button onclick="D.field()">Dar ao jogador</button><button onclick="D.sale()">Pôr à venda</button><button onclick="D.clearSale()">Limpar área de compra</button>`)}
    ${row('Objetivo', `${p.obj.id} ${sel('dvObj', CARDS.objetivo.map(c => [c.id, `${nm(c)}: ${desc(c)}`]))}<button onclick="D.obj()">Trocar</button>`)}
    ${row('Eventos', `${sel('dvGe', CARDS.geral.map(c => [c.id, `${nm(c)}: ${desc(c)}`]))}<button onclick="D.gEvent()">Ativar evento geral</button><br>${sel('dvIe', CARDS.individual.map(c => [c.id, `${nm(c)}: ${desc(c)}`]))}<button onclick="D.iEvent()">Aplicar ao jogador</button>`)}
    ${row('Partida', `Rodada ${S.round} <button onclick="D.round()">Definir rodada</button><button onclick="D.next()">Avançar rodada</button><button onclick="D.rebuy()">Zerar compras de campo do turno</button><button onclick="D.clearMk()">Limpar Mercado</button><button onclick="D.all()">Ver tudo: ${S.devAll ? 'ligado' : 'desligado'}</button><button onclick="D.win()">Declarar vitória</button>`)}`;
  } else if (S.modal == 'gov') { const p = me();
    h = `<h3>🏛 Governo</h3>${pode ? '' : '<small>Aguarde a sua vez para usar o Governo.</small><br>'}Suas moedas: ${moeda(p.coins)} · Dívida: ${p.debt} <small>(+${jurosPct()}% por rodada)</small><br>
    <button${dis} onclick="Cmd.loan()">Pegar empréstimo (${LOAN})</button><button${dis} onclick="Cmd.pay()">Pagar (${LOAN})</button><br>
    <button${dis} onclick="Cmd.extra()">Comprar carta de recurso nível 1 (${EXTRA}) — mão ${p.hand.length}/5</button>
    <h4>Vender recursos ao Governo <small>(${evOn('govPaga') ? 'Governo paga +100% nesta rodada' : 'preço fixo por unidade'})</small></h4>${K.map(k => `<button${dis} onclick="Cmd.sell('${k}')">${CROPS[k]}: ${p.res[k] || 0} un. × ${govPreco(k)}</button>`).join('')}
    ${(fe => fe ? `<h4>🎪 Feira Regional <small>(${moeda(fe.c.preco)} por unidade · até ${fe.c.limite} de cada por jogador)</small></h4>${K.map(k => `<div class="rl f"><span>${rec(k, p.res[k] || 0)} ${CROPS[k]}</span><span class="rt">estoque do Governo: ${fe.stock[k]} · você pode comprar: ${feiraMax(fe, p, k)}</span>
      <input id="fq${k}" type="number" min="1" placeholder="qtd"><button${dis} onclick="Cmd.buyFeira('${k}')">Comprar</button></div>`).join('')}` : '')(evFind('feira'))}`;
  } else { const ai = online ? eu() : S.actor, a = S.players[ai]; S.mk = S.mk.filter(find); // ai = quem atua no Mercado (online: sempre eu)
    const opts = S.players.map((q, i) => q.out ? '' : `<option value="${i}"${i == ai ? ' selected' : ''}>${q.n}</option>`).join('');
    const nmv = l => S.players[l.s].n, btn = l => l.s == ai ? `<button onclick="Cmd.cancel(${l.id})">Cancelar</button>` : (l.kind == 'res' ? `<input id="bq${l.id}" class="bq" type="number" min="1" max="${l.qty}" placeholder="tudo" title="Quantidade a comprar (vazio = tudo)" aria-label="Quantidade a comprar">` : '') + `<button onclick="Cmd.buyM(${l.id})">Comprar</button>`;
    const oferta = l => { if (l.kind == 'res') return `<div class="of rv"><div class="oh"><span class="ot">Vendedor: ${nmv(l)} · ${moeda(l.price)} cada · ${l.qty} un. · total ${moeda(l.qty * l.price)}</span>${btn(l)}</div><div class="rbox"><b>${rec(l.crop, l.qty)} ${CROPS[l.crop]}</b></div></div>`;
      const c = l.kind == 'hand' ? find(l) : find(l).c; return `<div class="of ${c.slots ? 'h' : 'v'}"><div class="oh"><span class="ot">Vendedor: ${nmv(l)} · ${moeda(l.price)}</span>${btn(l)}</div>${cardHTML(c)}</div>`; };
    const lancar = (k, c) => `<div class="of ${k == 'field' ? 'h' : 'v'}"><div class="oh"><input id="pr${c.uid}" type="number" min="1" placeholder="preço"><button onclick="Cmd.list('${k}',${c.uid})">Ofertar</button></div>${cardHTML(c)}</div>`;
    h = mercadoFechado() ? '<h3>🤝 Mercado entre jogadores</h3><b>🚫 Mercado fechado pelo Embargo.</b> Volte na próxima rodada.' : `<h3>🤝 Mercado entre jogadores</h3>${online ? 'Jogando como: <b>' + a.n + '</b>' : `Atuar como: <select onchange="A.act(this.value)">${opts}</select>`} · ${moeda(a.coins)}
    <div class="mk"><section><h4>Terrenos à venda</h4><div class="mkc">${S.mk.filter(l => l.kind == 'field').map(oferta).join('') || 'Nenhum'}</div></section>
    <section><h4>Recursos à venda <small>(para comprar só uma parte, informe a quantidade)</small></h4><div class="mkc">${S.mk.filter(l => l.kind != 'field').map(oferta).join('') || 'Nenhum'}</div></section>
    <section><h4>Vender recursos (${a.n}) <small>quantidade e preço por unidade</small></h4>${K.map(k => `<div class="rl"><span>${rec(k, a.res[k] || 0)} ${CROPS[k]}</span>
      <input id="rq${k}" type="number" min="1" placeholder="qtd"><input id="rp${k}" type="number" min="1" placeholder="preço/un."><button onclick="Cmd.listRes('${k}')">Ofertar</button></div>`).join('')}</section>
    <section><h4>Lançar oferta de carta (${a.n})</h4><b>Terrenos</b><div class="mkc">${a.fields.map(f => lancar('field', f.c)).join('') || 'Sem terrenos'}</div>
      <br><b>Recursos</b><div class="mkc">${a.hand.map(c => lancar('hand', c)).join('') || 'Sem cartas'}</div></section></div>`;
  }
  return `<div id="modal"><div class="box${S.modal == 'mkt' ? ' wide' : ''}${S.modal == 'obj' ? ' obj' : ''}">${h}<br><br><button onclick="A.modal(null)">Fechar</button><div class="mx" role="button" aria-label="Fechar" onclick="A.modal(null)">✕</div></div></div>`;
}

