// ===== FICHA TÉCNICA =====
// pecas-tela.js: (fluxoHTML(p): o RESUMO "símbolo +qtd/turno" por recurso e "moeda -manutenção/turno", HUD e mesa) (usados(f) e nMao(q): números PÚBLICOS de cada jogador, vindos da visão; a mesa e "Ver jogador" usam) Peças pequenas da tela: quem pode ver as informações de quem, ícones de moeda e recursos, caixinha de informações e as abas laterais dos jogadores.
// ========================

if (typeof cid === 'undefined') var cid = () => ''; // segurança: testes que não carregam o codigos.js (ver codigos.js)
const sees = (v, t) => S.devAll || v == t || S.ev.some(e => e.c.reveal == 'all') || t.pubUntil >= S.round
  || (v != null && v.peek != null && v.peek === S.players.indexOf(t)); // v.peek = quem o jogador v está espiando; v = null: ninguém olhando (local, vez de um bot)
const hudDot = (u, t, c = '') => `<span class="dot ${c}${u ? ' s' : ''}"${u ? ` style="background-image:url('${u}')"` : ''}>${u ? '' : t}</span>`;
const moeda = n => `<span class="mo">${hudDot(ASSETS.ouro, '$', 'ic')}${n}</span>`;                                    // sprite do ouro + valor
const rec = (k, n) => `<span class="mo">${hudDot(ASSETS.cultura[k], CROPS[k].slice(0, 2), 'ic')}${n}</span>`;                // sprite do recurso + valor
const infoHTML = q => `<div class="inf"${cid('Comum_Txt_Info_01')}><div>${moeda(q.coins)}<span class="sep">-</span>Dívida ${q.debt}</div><div>${K.map(k => rec(k, (q.res || {})[k] || 0)).join('<span class="sep">-</span>')}</div></div>`;
const prontoHTML = (q, i) => !S.simul || q.out ? '' : `<span class="pst${q.pronto ? ' ok' : ''}"${cid('Online_Txt_Pronto_01', i)}>${q.pronto ? 'Pronto' : 'aguardando...'}</span>`; // turno simultâneo: estado de cada jogador
const sideTab = (q, i, p) => { const v = sees(p, q); return `<div class="tab${v ? ' vis' : ''}" onclick="A.view(${i})"${cid('Comum_Tab_Jogo_01', i)}><b>${q.n}</b>${prontoHTML(q, i)}${v ? infoHTML(q) : ''}</div>`; };
const usados = f => f.usados != null ? f.usados : f.c.slots - free(f); // vagas ocupadas do campo (a visão de quem NÃO pode ver os plantios traz só este número)
const nMao = q => q.nMao != null ? q.nMao : q.hand.length; // quantas cartas há na mão (número público: a visão traz nMao; as cartas em si continuam escondidas)
const fluxoHTML = p => { const f = fluxoTurno(p), ks = K.filter(k => f.tem[k]); // resumo do SEU turno: cada recurso que você produz e, por último, a manutenção em moedas (com os eventos ativos agora)
  return `<div class="fx" title="O que o seu turno rende e cobra, com os eventos ativos agora"${cid('Comum_Txt_Fluxo_01')}>${ks.map(k => `<span${f.prod[k] ? '' : ' class="z"'}>${hudDot(ASSETS.cultura[k], CROPS[k].slice(0, 2), 'ic')}+${f.prod[k] || 0}/turno</span>`).join('')}<span>${hudDot(ASSETS.ouro, '$', 'ic')}-${f.manut}/turno</span></div>`; };
