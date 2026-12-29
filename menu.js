// ===== FICHA TÉCNICA =====
// menu.js: (FASE 18, visual: os menus main/online/local/novo/criar/achar/sala usam o layout do tema.css (tit() = título grande + subtítulo, rodape() = copyright + versão, cada tela dentro de .menu.lay-*); Novo Jogo tem SEMPRE as 10 linhas (nome + 🤖 fácil + 👾 normal): entra na partida quem tem nome ou bot, e Menu.inicia() monta o cfg do A.new e sorteia quem começa; as funções puras nomesAuto/jogadoresDe/opcoesQuem/quemComeca têm teste (a escolha do "Quem começa?" guarda a LINHA do jogador); Fase 19: o Novo Jogo também mostra "Jogadores: n/10" e a lista "Quem começa?", que se atualizam sozinhas) ('tutorial' = as telas "Como jogar", tutorial.js, botão "📖 Como jogar" no menu principal; o botão "🎓 Tutorial" do Jogar Local abre a PARTIDA GUIADA, guia.js) Menus iniciais. `Menu.tela` escolhe a tela: 'main' (Jogar Online / Jogar Local), 'online' (Criar Sala, Achar Sala, Buscar Partida), 'local' (Continuar Jogo, Novo Jogo, Tutorial, Configurações),
// 'novo' (monta a partida local: nº de jogadores, nomes, quem começa e, ao lado de cada nome, os botões 🤖 Fácil / 🤖 Normal: marcado vira bot e o nome é preenchido como "Bot X"; nenhum marcado = humano), 'criar', 'achar' e 'sala' (as telas das salas online vêm de lobby.js: Lobby.telaCriar/telaAchar/telaSala), 'espera' (convidado aguardando a primeira visão do anfitrião, online.js),
// 'config' (antigo painel Dev: moedas iniciais, recursos, ver tudo, objetivo de cada jogador; os valores ficam em `Menu.cfg`, que A.new lê). O que ainda não está pronto (Buscar Partida, Tutorial) mostra "Essa função encontra-se em implementação ainda" (`Menu.wip`).
// O menu principal mostra o número da versão (Online.VERSAO, online.js) em letras pequenas. (Celular: tudo fica dentro de <div class="menu">, que o style.css usa para campos em largura total.)
// ========================

if (typeof cid === 'undefined') var cid = () => ''; // segurança: testes que não carregam o codigos.js (ver codigos.js)
const WIP = '🚧 Essa função encontra-se em implementação ainda.';
const Menu = {
  tela: 'main', n: REG.minJogadores, cfg: {}, // n = nº de jogadores do último "Novo Jogo"; cfg = valores da tela Configurações (A.new lê quando não há esses campos na tela)
  ir(t) { this.tela = t; menu(); },
  aviso(m) { const e = document.getElementById('mavs'); if (e) e.textContent = m; },
  wip() { this.aviso(WIP); },
  inicia() { const j = jogadoresDe(lerLinhas()); // botão Iniciar do Novo Jogo: quem tem nome ou bot entra; quem começa é sorteado
    if (j.n < REG.minJogadores) return Menu.aviso(`Defina pelo menos ${REG.minJogadores} jogadores: escreva um nome ou escolha um bot.`);
    const sel = document.getElementById('f'); Menu.n = j.n; A.new({ nomes: j.nomes, bots: j.bots, first: quemComeca(sel ? sel.value : 'aleatorio', j.linhas) }); }
};
const mb = (txt, fn, cls = '', c = '') => `<button class="mb ${cls}" onclick="${fn}"${cid(c)}>${txt}</button>`; // botão grande de menu (c = código de interface, ver codigos.js)
const mavs = `<p id="mavs" class="mavs" role="status"${cid('Comum_Txt_Aviso_01')}></p>`; // linha de aviso do menu
// peças comuns das telas redesenhadas: título grande (sub = subtítulo, c = código dele, oculto = só para leitor de tela) e rodapé (copyright + versão)
const tit = (sub, c, oculto) => `<div class="mtit"><div class="mnome"${cid('Comum_Txt_Titulo_01')}>Tempo de Colheita</div>${sub ? `<h2 class="msub${oculto ? ' vh' : ''}"${cid(c)}>${sub}</h2>` : ''}</div>`;
const rodape = () => `<p class="mrod"${cid('Comum_Txt_Rodape_01')}>Tempo de Colheita, Copyright (c) 2026, Inog Jogos. All rights reserved${window.Online && Online.VERSAO ? ` · <span class="mver"${cid('Comum_Txt_Menu_02')}>Versão ${Online.VERSAO}</span>` : ''}</p>`;
const cfgHTML = () => { const c = Menu.cfg;
  if (!REG.devAtivo) return `<p${cid('Local_Txt_Config_02')}>Nenhuma configuração disponível.</p>`;
  return `<div class="cfg"><label>Moedas iniciais (vazio = padrão) <input id="dvCoins" type="number" value="${c.dvCoins ?? ''}" oninput="Menu.cfg.dvCoins=this.value"${cid('Local_Inp_Config_01')}></label>
    <label>Somar a cada recurso <input id="dvRes" type="number" value="${c.dvRes ?? ''}" oninput="Menu.cfg.dvRes=this.value"${cid('Local_Inp_Config_02')}></label>
    <label><input id="dvAll" type="checkbox"${c.dvAll ? ' checked' : ''} onchange="Menu.cfg.dvAll=this.checked"${cid('Local_Chk_Config_01')}> ver tudo</label>
    <h4>Objetivo de cada jogador <small>(jogadores do último Novo Jogo: ${Menu.n})</small></h4>
    ${[...Array(Menu.n)].map((_, i) => `<label>Jogador ${i + 1} <select id="dvObj${i}" onchange="Menu.cfg.dvObj${i}=this.value"${cid('Local_Sel_Config_01', i)}><option value="">aleatório</option>${CARDS.objetivo.map(o => `<option value="${o.id}"${c['dvObj' + i] === o.id ? ' selected' : ''}>${nm(o)}</option>`).join('')}</select></label>`).join('')}</div>`; };

const TELAS = { online: 'Online_Tela_MenuOnline_01', local: 'Local_Tela_MenuLocal_01', novo: 'Local_Tela_NovoJogo_01', criar: 'Online_Tela_CriarSala_01', achar: 'Online_Tela_AcharSala_01', sala: 'Online_Tela_Sala_01', espera: 'Online_Tela_Espera_01', tutorial: 'Comum_Tela_Tutorial_01', config: 'Local_Tela_Config_01' }; // raiz de cada tela do menu (a principal é Comum_Tela_Menu_01)
const LAY = { main: 'lay-main', online: 'lay-lado', local: 'lay-lado', novo: 'lay-novo', criar: 'lay-lado', achar: 'lay-lado', sala: 'lay-sala' }; // layout (tema.css) de cada tela redesenhada; espera, tutorial e config seguem o contêiner simples
function menu() {
  const T = Menu.tela; let h;
  if (T === 'online') h = `${tit('Modo Online', 'Online_Txt_MenuOnline_01')}<div class="mcol">${mb('Criar Sala', "Menu.ir('criar')", '', 'Online_Btn_MenuOnline_01')}${mb('Achar Sala', "Menu.ir('achar')", '', 'Online_Btn_MenuOnline_02')}${mb('Buscar Partida <small>(em breve)</small>', 'Menu.wip()', 'wip', 'Online_Btn_MenuOnline_03')}${mb('Voltar', "Menu.ir('main')", 'sec', 'Online_Btn_MenuOnline_04')}${mavs}</div>${rodape()}`;
  else if (T === 'local') h = `${tit('Modo Local', 'Local_Txt_MenuLocal_01')}<div class="mcol">${localStorage.tc_save ? mb('Continuar Jogo', 'A.cont()', 'pri', 'Local_Btn_MenuLocal_01') : ''}${mb('Novo Jogo', "Menu.ir('novo')", '', 'Local_Btn_MenuLocal_02')}${mb('Tutorial', 'Guia.inicia()', '', 'Local_Btn_MenuLocal_03')}${mb('Configurações', "Menu.ir('config')", '', 'Local_Btn_MenuLocal_04')}${mb('Voltar', "Menu.ir('main')", 'sec', 'Local_Btn_MenuLocal_05')}${mavs}</div>${rodape()}`;
  else if (T === 'novo') h = `${tit('Novo Jogo', 'Local_Txt_NovoJogo_01', true)}<p id="nInfo" class="ninfo"${cid('Local_Txt_NovoJogo_02')}>${contagemTxt(0)}</p><div id="nl" class="nlista"${cid('Local_Lst_NovoJogo_01')}>${linhasHTML()}</div><div id="nCtl" class="lctl"><label class="lquem">Quem começa? <select id="f"${cid('Local_Sel_NovoJogo_02')}><option value="aleatorio">Aleatório</option></select></label><div class="macoes">${mb('Iniciar', 'Menu.inicia()', 'pri', 'Local_Btn_NovoJogo_01')}${mb('Voltar', "Menu.ir('local')", 'sec', 'Local_Btn_NovoJogo_02')}</div></div>${mavs}${rodape()}`;
  else if (T === 'criar') h = Lobby.telaCriar();
  else if (T === 'achar') h = Lobby.telaAchar();
  else if (T === 'sala') h = Lobby.telaSala();
  else if (T === 'espera') h = `<h2${cid('Online_Txt_Espera_01')}>🌾 Partida iniciando…</h2><p${cid('Online_Txt_Espera_02')}>Aguardando o anfitrião enviar o jogo.</p>${mb('Sair', 'A.quit()', 'sec', 'Online_Btn_Espera_01')}`; // convidado, entre o fim do lobby e a primeira visão (online.js)
  else if (T === 'tutorial') h = Tutorial.tela(); // telas do tutorial (tutorial.js)
  else if (T === 'config') h = `<h2${cid('Local_Txt_Config_01')}>Configurações</h2>${cfgHTML()}${mb('Voltar', "Menu.ir('local')", 'sec', 'Local_Btn_Config_01')}`;
  else h = `${tit('Menu', 'Comum_Txt_Menu_01', true)}<div class="mcol">${mb('Online', "Menu.ir('online')", '', 'Comum_Btn_Menu_01')}${mb('Local', "Menu.ir('local')", '', 'Comum_Btn_Menu_02')}${mb('Como Jogar', "Tutorial.abre('main')", '', 'Comum_Btn_Menu_03')}</div>${rodape()}`;
  $('#app').innerHTML = `<div class="menu ${LAY[T] || ''}"${cid(TELAS[T] || 'Comum_Tela_Menu_01')}>${h}</div>`;
  if (T === 'sala') Lobby.pinta(); // desenha a lista de vagas (lobby.js)
}

// ---------- Novo Jogo: SEMPRE as 10 linhas (nome + 🤖 bot fácil + 👾 bot normal) ----------
// Entra na partida quem tem nome OU tem bot marcado; o resto é ignorado. O nível do bot fica no campo escondido .bt (value '', 'facil' ou 'normal').
const linhasHTML = () => [...Array(REG.maxJogadores)].map((_, i) => `<div class="nmrow"${cid('Local_Lin_NovoJogo_01', i)}><input class="nm" placeholder="Jogador ${i + 1}" maxlength="20" oninput="delete this.dataset.auto;resumoNovo()"${cid('Local_Inp_NovoJogo_02', i)}><button type="button" class="bb" data-n="facil" aria-pressed="false" aria-label="Bot fácil" title="Bot fácil" onclick="botSel(${i},'facil')"${cid('Local_Btn_NovoJogo_03', i)}>🤖</button><button type="button" class="bb" data-n="normal" aria-pressed="false" aria-label="Bot normal" title="Bot normal" onclick="botSel(${i},'normal')"${cid('Local_Btn_NovoJogo_04', i)}>👾</button><input class="bt" type="hidden" value=""></div>`).join('');

// puro: um bot sem nome digitado (ou com o nome automático) vira "Bot X", X = o número do bot na lista; ao voltar a Humano o nome automático some; um nome digitado nunca é trocado
function nomesAuto(ls) { let k = 0;
  return ls.map(l => { if (l.bot) k++;
    if (l.bot && (l.nome === '' || l.auto)) return { ...l, nome: 'Bot ' + k, auto: true };
    if (!l.bot && l.auto) return { ...l, nome: '', auto: false };
    return l; }); }
// puro: quem entra na partida (nome ou bot) e o que o A.new recebe
function jogadoresDe(ls) { const v = ls.map((l, i) => ({ ...l, i })).filter(l => String(l.nome).trim() !== '' || l.bot); // i = a linha do jogador (não muda quando outros entram ou saem)
  return { nomes: v.map(l => String(l.nome).trim() || 'Bot'), bots: v.map(l => l.bot || ''), n: v.length, linhas: v.map(l => l.i) }; }

// puro: o contador "Jogadores: n/10" e as opções de "Quem começa?" (Aleatório + um item por jogador que entra; o valor é a posição entre os que entram) e o sorteio/escolha
const contagemTxt = n => `Jogadores: ${n}/${REG.maxJogadores}`;
const opcoesQuem = (nomes, linhas) => [{ v: 'aleatorio', t: 'Aleatório' }, ...nomes.map((n, i) => ({ v: String(linhas[i]), t: n }))];   // o valor é a LINHA do jogador: se ele sai, a opção some e volta para Aleatório; se outro entra, a escolha continua sendo a mesma pessoa
const quemComeca = (v, linhas) => { const p = /^\d+$/.test(String(v)) ? linhas.indexOf(+v) : -1; return p >= 0 ? p : Math.floor(Math.random() * linhas.length); }; // posição do escolhido entre quem entra (ou sorteio)
const escM = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lerLinhas = () => [...document.querySelectorAll('.nmrow')].map(r => { const nm = r.querySelector('.nm'); return { nome: nm.value, auto: !!nm.dataset.auto, bot: r.querySelector('.bt').value }; });
// clicar no nível marcado de novo volta a Humano; senão marca esse nível (um só por jogador)
function botSel(i, nivel) { const h = document.querySelectorAll('.bt')[i]; h.value = h.value === nivel ? '' : nivel; botsUI(); }
// pinta os botões e aplica os nomes automáticos
function botsUI() { const ls = nomesAuto(lerLinhas());
  document.querySelectorAll('.nmrow').forEach((row, i) => { const l = ls[i], nm = row.querySelector('.nm');
    nm.value = l.nome; if (l.auto) nm.dataset.auto = '1'; else delete nm.dataset.auto;
    row.querySelectorAll('.bb').forEach(b => { const on = b.dataset.n === l.bot; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }); resumoNovo(); }
// atualiza o contador e a lista "Quem começa?" conforme as linhas mudam (mantém a escolha se ela ainda existe)
function resumoNovo() { const j = jogadoresDe(lerLinhas()), info = document.getElementById('nInfo'), sel = document.getElementById('f'); if (info) info.textContent = contagemTxt(j.n);
  if (sel) { const antes = sel.value, ops = opcoesQuem(j.nomes, j.linhas); sel.innerHTML = ops.map(o => `<option value="${o.v}">${escM(o.t)}</option>`).join(''); sel.value = ops.some(o => o.v === antes) ? antes : 'aleatorio'; } }
