// ===== FICHA TÉCNICA =====
// menu.js: ('tutorial' = as telas "Como jogar", tutorial.js, botão "📖 Como jogar" no menu principal; o botão "🎓 Tutorial" do Jogar Local abre a PARTIDA GUIADA, guia.js) Menus iniciais. `Menu.tela` escolhe a tela: 'main' (Jogar Online / Jogar Local), 'online' (Criar Sala, Achar Sala, Buscar Partida), 'local' (Continuar Jogo, Novo Jogo, Tutorial, Configurações),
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
  wip() { this.aviso(WIP); }
};
const mb = (txt, fn, cls = '', c = '') => `<button class="mb ${cls}" onclick="${fn}"${cid(c)}>${txt}</button>`; // botão grande de menu (c = código de interface, ver codigos.js)
const mavs = `<p id="mavs" class="mavs" role="status"${cid('Comum_Txt_Aviso_01')}></p>`; // linha de aviso do menu
const formJogo = () => `<label>Jogadores (${REG.minJogadores}-${REG.maxJogadores}) <input id="n" type="number" min="${REG.minJogadores}" max="${REG.maxJogadores}" value="${Menu.n}" oninput="names()"${cid('Local_Inp_NovoJogo_01')}></label>
  <div id="nl"${cid('Local_Lst_NovoJogo_01')}></div><label>Quem começa <select id="f"${cid('Local_Sel_NovoJogo_01')}></select></label>`;
const cfgHTML = () => { const c = Menu.cfg;
  if (!REG.devAtivo) return `<p${cid('Local_Txt_Config_02')}>Nenhuma configuração disponível.</p>`;
  return `<div class="cfg"><label>Moedas iniciais (vazio = padrão) <input id="dvCoins" type="number" value="${c.dvCoins ?? ''}" oninput="Menu.cfg.dvCoins=this.value"${cid('Local_Inp_Config_01')}></label>
    <label>Somar a cada recurso <input id="dvRes" type="number" value="${c.dvRes ?? ''}" oninput="Menu.cfg.dvRes=this.value"${cid('Local_Inp_Config_02')}></label>
    <label><input id="dvAll" type="checkbox"${c.dvAll ? ' checked' : ''} onchange="Menu.cfg.dvAll=this.checked"${cid('Local_Chk_Config_01')}> ver tudo</label>
    <h4>Objetivo de cada jogador <small>(jogadores do último Novo Jogo: ${Menu.n})</small></h4>
    ${[...Array(Menu.n)].map((_, i) => `<label>Jogador ${i + 1} <select id="dvObj${i}" onchange="Menu.cfg.dvObj${i}=this.value"${cid('Local_Sel_Config_01', i)}><option value="">aleatório</option>${CARDS.objetivo.map(o => `<option value="${o.id}"${c['dvObj' + i] === o.id ? ' selected' : ''}>${nm(o)}</option>`).join('')}</select></label>`).join('')}</div>`; };

const TELAS = { online: 'Online_Tela_MenuOnline_01', local: 'Local_Tela_MenuLocal_01', novo: 'Local_Tela_NovoJogo_01', criar: 'Online_Tela_CriarSala_01', achar: 'Online_Tela_AcharSala_01', sala: 'Online_Tela_Sala_01', espera: 'Online_Tela_Espera_01', tutorial: 'Comum_Tela_Tutorial_01', config: 'Local_Tela_Config_01' }; // raiz de cada tela do menu (a principal é Comum_Tela_Menu_01)
function menu() {
  const T = Menu.tela; let h;
  if (T === 'online') h = `<h2${cid('Online_Txt_MenuOnline_01')}>Jogar Online</h2>${mb('Criar Sala', "Menu.ir('criar')", '', 'Online_Btn_MenuOnline_01')}${mb('Achar Sala', "Menu.ir('achar')", '', 'Online_Btn_MenuOnline_02')}${mb('Buscar Partida <small>(em breve)</small>', 'Menu.wip()', '', 'Online_Btn_MenuOnline_03')}${mb('Voltar', "Menu.ir('main')", 'sec', 'Online_Btn_MenuOnline_04')}${mavs}`;
  else if (T === 'local') h = `<h2${cid('Local_Txt_MenuLocal_01')}>Jogar Local</h2>${localStorage.tc_save ? mb('Continuar Jogo', 'A.cont()', '', 'Local_Btn_MenuLocal_01') : ''}${mb('Novo Jogo', "Menu.ir('novo')", '', 'Local_Btn_MenuLocal_02')}${mb('🎓 Tutorial <small>(partida guiada)</small>', 'Guia.inicia()', '', 'Local_Btn_MenuLocal_03')}${mb('Configurações', "Menu.ir('config')", '', 'Local_Btn_MenuLocal_04')}${mb('Voltar', "Menu.ir('main')", 'sec', 'Local_Btn_MenuLocal_05')}${mavs}`;
  else if (T === 'novo') h = `<h2${cid('Local_Txt_NovoJogo_01')}>Novo Jogo</h2>${formJogo()}<br>${mb('Iniciar', 'A.new()', '', 'Local_Btn_NovoJogo_01')}${mb('Voltar', "Menu.ir('local')", 'sec', 'Local_Btn_NovoJogo_02')}`;
  else if (T === 'criar') h = Lobby.telaCriar();
  else if (T === 'achar') h = Lobby.telaAchar();
  else if (T === 'sala') h = Lobby.telaSala();
  else if (T === 'espera') h = `<h2${cid('Online_Txt_Espera_01')}>🌾 Partida iniciando…</h2><p${cid('Online_Txt_Espera_02')}>Aguardando o anfitrião enviar o jogo.</p>${mb('Sair', 'A.quit()', 'sec', 'Online_Btn_Espera_01')}`; // convidado, entre o fim do lobby e a primeira visão (online.js)
  else if (T === 'tutorial') h = Tutorial.tela(); // telas do tutorial (tutorial.js)
  else if (T === 'config') h = `<h2${cid('Local_Txt_Config_01')}>Configurações</h2>${cfgHTML()}${typeof Codigos !== 'undefined' && REG.devAtivo ? mb('Ver códigos de interface: ' + (Codigos.ligado() ? 'ligado' : 'desligado'), 'Codigos.alterna();menu()', 'sec', 'Local_Btn_Config_02') : ''}${mb('Voltar', "Menu.ir('local')", 'sec', 'Local_Btn_Config_01')}`;
  else h = `<h2${cid('Comum_Txt_Menu_01')}>Menu</h2>${mb('Jogar Online', "Menu.ir('online')", '', 'Comum_Btn_Menu_01')}${mb('Jogar Local', "Menu.ir('local')", '', 'Comum_Btn_Menu_02')}${mb('📖 Como jogar', "Tutorial.abre('main')", 'sec', 'Comum_Btn_Menu_03')}${window.Online && Online.VERSAO ? `<p class="mavs"${cid('Comum_Txt_Menu_02')}><small>Versão ${Online.VERSAO}</small></p>` : ''}`;
  $('#app').innerHTML = `<div class="menu"${cid(TELAS[T] || 'Comum_Tela_Menu_01')}>${h}</div>`;
  if (T === 'novo') names();
  if (T === 'sala') Lobby.pinta();
}

// monta as linhas de jogadores (nome + botões 🤖 Fácil / 🤖 Normal) e a lista "Quem começa"; ao mudar o nº de jogadores, mantém o que já foi digitado e marcado.
// O nível do bot fica no campo escondido .bt (value '', 'facil' ou 'normal'): é ele que A.new lê, como antes quando era um select.
function names() {
  const n = Math.min(REG.maxJogadores, Math.max(REG.minJogadores, +$('#n').value || REG.minJogadores)), r = [...Array(n)];
  const nomes = [...document.querySelectorAll('.nm')].map(e => e.value), auto = [...document.querySelectorAll('.nm')].map(e => !!e.dataset.auto), bots = [...document.querySelectorAll('.bt')].map(e => e.value), f0 = $('#f').value;
  Menu.n = n;
  $('#nl').innerHTML = r.map((_, i) => `<div class="nmrow"${cid('Local_Lin_NovoJogo_01', i)}><input class="nm" placeholder="Jogador ${i + 1}" oninput="delete this.dataset.auto"${cid('Local_Inp_NovoJogo_02', i)}><button type="button" class="bb" data-n="facil" aria-pressed="false" onclick="botSel(${i},'facil')"${cid('Local_Btn_NovoJogo_03', i)}>🤖 Fácil</button><button type="button" class="bb" data-n="normal" aria-pressed="false" onclick="botSel(${i},'normal')"${cid('Local_Btn_NovoJogo_04', i)}>🤖 Normal</button><input class="bt" type="hidden" value=""></div>`).join('');
  $('#f').innerHTML = r.map((_, i) => `<option value="${i}">Jogador ${i + 1}</option>`).join('');
  document.querySelectorAll('.nm').forEach((e, i) => { e.value = nomes[i] || ''; if (auto[i]) e.dataset.auto = '1'; });
  document.querySelectorAll('.bt').forEach((e, i) => { e.value = bots[i] || ''; });
  if (f0 !== '' && +f0 < n) $('#f').value = f0;
  botsUI();
}

// clicar no nível marcado de novo volta a Humano; senão marca esse nível (um só por jogador)
function botSel(i, nivel) { const h = document.querySelectorAll('.bt')[i]; h.value = h.value === nivel ? '' : nivel; botsUI(); }

// pinta os botões e cuida dos nomes automáticos: um bot sem nome digitado (ou com o nome automático) vira "Bot X", X = o número do bot na lista;
// ao voltar a Humano o nome automático some. Um nome que a pessoa digitou nunca é trocado.
function botsUI() { let k = 0;
  document.querySelectorAll('.nmrow').forEach(row => { const bt = row.querySelector('.bt'), nm = row.querySelector('.nm'), bot = bt.value !== '';
    if (bot) k++;
    row.querySelectorAll('.bb').forEach(b => { const on = b.dataset.n === bt.value; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (bot && (nm.value === '' || nm.dataset.auto)) { nm.value = 'Bot ' + k; nm.dataset.auto = '1'; }
    else if (!bot && nm.dataset.auto) { nm.value = ''; delete nm.dataset.auto; } }); }
