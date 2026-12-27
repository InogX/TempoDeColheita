// Teste em Node dos MENUS e do LOBBY redesenhados (Fase 18): lógica dos nomes automáticos e de quem entra na partida (funções puras), as 10 linhas do Novo Jogo, as telas de menu (layout, títulos, rodapé, rótulos, códigos),
// Menu.inicia() (valida, monta o cfg do A.new, sorteia quem começa), o lobby com SEMPRE 10 vagas (criar, sala do anfitrião e do convidado, vagas livres com bots, nomes escapados) e a conferência do tema.css e do index.html.
// Carrega os arquivos REAIS: cartas, estado, cartas-visual, codigos, menu, lobby. Peças FALSAS: config.js (K, CROPS), Rede e um DOM mínimo. O que depende de navegador de verdade (posição e tamanho dos elementos) não é testado aqui.
const vm = require('vm'), fs = require('fs'), dir = __dirname + '/';
let certos = 0, falhas = 0; const ok = (c, m) => { if (c) certos++; else { falhas++; console.log('  FALHOU:', m); } };
const sb = { console }; sb.window = sb; vm.createContext(sb);
const run = (c, n) => vm.runInContext(c, sb, { filename: n }), ev = c => vm.runInContext(c, sb);
run(`(() => { let s = 4242; Math.random = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; })();
  var APP = { innerHTML: '' }, ELS = {}, ROWS = [], CAP = {}, ALERTS = [];
  var localStorage = { _d: {}, getItem(k) { return k in this._d ? this._d[k] : null; }, setItem(k, v) { this._d[k] = v; this[k] = v; }, removeItem(k) { delete this._d[k]; delete this[k]; } };
  var sessionStorage = localStorage, alert = m => ALERTS.push(m), confirm = () => true, location = { search: '' };
  var document = { getElementById: id => ELS[id] || null, querySelector: s => s === '#app' ? APP : null, querySelectorAll: s => s === '.nmrow' ? ROWS : [], addEventListener() {}, createElement: () => ({ setAttribute() {}, remove() {} }), body: { appendChild() {}, classList: { toggle() {} } } };
  var A = { new(c) { CAP.new = c; } }, Guia = {}, Tutorial = {};
  var Rede = { uid: 'u1', codigo: 'ABC123', convite: '', iniciar: async () => {}, criar: async (n, v) => { CAP.criar = [n, v]; } };`, 'ambiente');
run(fs.readFileSync(dir + 'cartas.js', 'utf8'), 'cartas.js');
run(`var CROPS = Object.fromEntries(CARDS.plantacao.map(c => [c.crop, c.nome])), K = CARDS.plantacao.map(c => c.crop), CROP_PRICE = {}; function migrate() {} var T = {}, EVT = {};`, 'config (falso)');
['estado.js', 'cartas-visual.js', 'codigos.js', 'menu.js', 'lobby.js'].forEach(f => run(fs.readFileSync(dir + f, 'utf8'), f));
const J = x => JSON.stringify(x), tela = t => { ev(`Menu.ir('${t}')`); return ev('APP.innerHTML'); };

// ---------- 1. nomesAuto (puro): "Bot X" automático ----------
const L = (...a) => a.map(([nome, bot, auto]) => ({ nome, bot: bot || '', auto: !!auto })), na = ls => J(ev(`nomesAuto(${J(ls)})`).map(l => [l.nome, l.bot, l.auto]));
ok(na(L(['', ''], ['', 'facil'], ['', ''], ['', 'normal'])) === J([['', '', false], ['Bot 1', 'facil', true], ['', '', false], ['Bot 2', 'normal', true]]), 'bots sem nome viram "Bot 1", "Bot 2" na ordem da lista');
ok(na(L(['', ''], ['Bot 1', '', true], ['', ''], ['Bot 2', 'normal', true])) === J([['', '', false], ['', '', false], ['', '', false], ['Bot 1', 'normal', true]]), 'desmarcar o primeiro bot apaga o nome automático dele e renumera o outro para "Bot 1"');
ok(na(L(['Zé', 'normal', false], ['', 'facil'])) === J([['Zé', 'normal', false], ['Bot 2', 'facil', true]]), 'nome digitado nunca é trocado, mas o jogador conta na numeração: o outro bot é "Bot 2"');
ok(na(L(['Zé', ''], ['Bot 1 Mestre', '', false])) === J([['Zé', '', false], ['Bot 1 Mestre', '', false]]), 'voltar a humano mantém o nome digitado (ou o automático que a pessoa editou)');
ok(na(L(['', 'facil'], ['', 'facil'], ['', 'facil'])) === J([['Bot 1', 'facil', true], ['Bot 2', 'facil', true], ['Bot 3', 'facil', true]]), 'três bots seguidos: Bot 1, 2 e 3');
ok(na(L(['Bot 1', 'facil', true])) === J([['Bot 1', 'facil', true]]), 'rodar de novo não muda o que já está certo (idempotente)');

// ---------- 2. jogadoresDe (puro): quem entra na partida ----------
const jd = ls => ev(`jogadoresDe(${J(ls)})`);
let r = jd(L(['Ana', ''], ['', ''], ['Bot 1', 'facil', true], ['  ', ''], ['Cris', 'normal']));
ok(J(r.nomes) === J(['Ana', 'Bot 1', 'Cris']) && J(r.bots) === J(['', 'facil', 'normal']) && r.n === 3 && J(r.linhas) === J([0, 2, 4]), 'entra quem tem nome ou bot; linha vazia e só com espaços ficam de fora; e cada jogador guarda a sua LINHA (0, 2, 4): ' + J(r));
r = jd(L(['', ''], ['', ''])); ok(r.n === 0 && r.nomes.length === 0, 'tudo vazio = ninguém');
r = jd(L(['  Ana  ', ''])); ok(r.nomes[0] === 'Ana', 'o nome é aparado (sem espaços nas pontas)');

// ---------- 3. as 10 linhas do Novo Jogo ----------
const lin = ev('linhasHTML()'), nl = (lin.match(/class="nmrow"/g) || []).length;
ok(nl === ev('REG.maxJogadores') && nl === 10, 'o Novo Jogo tem SEMPRE as 10 linhas: ' + nl);
ok((lin.match(/class="bb"/g) || []).length === 20 && (lin.match(/data-n="facil"/g) || []).length === 10 && (lin.match(/data-n="normal"/g) || []).length === 10, 'cada linha tem 2 botões de bot (fácil e normal)');
ok((lin.match(/aria-label="Bot fácil"/g) || []).length === 10 && (lin.match(/aria-label="Bot normal"/g) || []).length === 10 && />🤖</.test(lin) && />👾</.test(lin), 'os botões têm ícone (🤖 fácil, 👾 normal) e nome para leitor de tela');
ok(/placeholder="Jogador 1"/.test(lin) && /placeholder="Jogador 10"/.test(lin) && (lin.match(/type="hidden"/g) || []).length === 10, 'campos "Jogador 1" a "Jogador 10" e um campo escondido (.bt) por linha');
ok(/data-id="Local_Lin_NovoJogo_01" data-uid="0"/.test(lin) && /data-id="Local_Lin_NovoJogo_01" data-uid="9"/.test(lin) && /data-id="Local_Btn_NovoJogo_03" data-uid="4"/.test(lin), 'os códigos de interface das linhas levam a posição (data-uid)');
ok(/onclick="botSel\(3,'facil'\)"/.test(lin) && /onclick="botSel\(3,'normal'\)"/.test(lin), 'os botões chamam botSel(posição, nível)');

// ---------- 4. as telas de menu ----------
ev('Online = { VERSAO: "T-9" }'); const cp = /Tempo de Colheita, Copyright \(c\) 2026, Inog Jogos\. All rights reserved/;
const m = tela('main');
ok(/class="menu lay-main"/.test(m) && /data-id="Comum_Txt_Titulo_01"[^>]*>Tempo de Colheita</.test(m) && cp.test(m) && /Versão T-9/.test(m), 'principal: layout lay-main, título grande, copyright e versão no rodapé');
ok(/>Online</.test(m) && />Local</.test(m) && />Como Jogar</.test(m) && (m.match(/class="mb /g) || []).length === 3 && /Menu\.ir\('online'\)/.test(m) && /Menu\.ir\('local'\)/.test(m) && /Tutorial\.abre\('main'\)/.test(m), 'principal: só 3 botões (Online, Local, Como Jogar), cada um com a ação certa');
ok(/Comum_Btn_Menu_01/.test(m) && /Comum_Btn_Menu_02/.test(m) && /Comum_Btn_Menu_03/.test(m) && !/Jogar Online|Jogar Local/.test(m), 'principal: os códigos dos botões continuam e os rótulos antigos sumiram');
const on = tela('online');
ok(/class="menu lay-lado"/.test(on) && /Modo Online/.test(on) && />Criar Sala</.test(on) && />Achar Sala</.test(on) && /Buscar Partida <small>\(em breve\)<\/small>/.test(on) && />Voltar</.test(on), 'online: layout lay-lado, subtítulo "Modo Online" e os 4 botões');
ok(/class="mb wip"/.test(on) && /Menu\.wip\(\)/.test(on) && cp.test(on), 'online: "Buscar Partida" fica com aspecto de em breve (wip) e mostra o aviso; rodapé presente');
let lo = tela('local'); ok(/Modo Local/.test(lo) && !/Continuar Jogo/.test(lo) && />Novo Jogo</.test(lo) && />Tutorial</.test(lo) && /Guia\.inicia\(\)/.test(lo) && />Configurações</.test(lo) && />Voltar</.test(lo), 'local sem jogo salvo: Novo Jogo, Tutorial (partida guiada), Configurações, Voltar');
ev("localStorage.setItem('tc_save', '{}')"); lo = tela('local'); ok(/class="mb pri"[^>]*>Continuar Jogo/.test(lo) && lo.indexOf('Continuar Jogo') < lo.indexOf('Novo Jogo'), 'local com jogo salvo: "Continuar Jogo" aparece em destaque, antes de Novo Jogo'); ev("localStorage.removeItem('tc_save')");
const nv = tela('novo');
ok(/class="menu lay-novo"/.test(nv) && /id="nl"/.test(nv) && (nv.match(/class="nmrow"/g) || []).length === 10 && /Menu\.inicia\(\)/.test(nv) && />Iniciar</.test(nv) && />Voltar</.test(nv) && /id="mavs"/.test(nv), 'Novo Jogo: layout lay-novo, 10 linhas, Iniciar (Menu.inicia) e Voltar, e a linha de aviso');
ok(!/id="n"/.test(nv) && !/Jogadores \(/.test(nv), 'Novo Jogo: sem o campo antigo de número de jogadores');
ok(/id="nInfo"[^>]*>Jogadores: 0\/10</.test(nv) && /Local_Txt_NovoJogo_02/.test(nv) && /Quem começa\? <select id="f"/.test(nv) && /Local_Sel_NovoJogo_02/.test(nv) && /<option value="aleatorio">Aleatório</.test(nv) && /id="nCtl"/.test(nv) && nv.indexOf('id="nInfo"') < nv.indexOf('id="nl"') && nv.indexOf('id="nl"') < nv.indexOf('Quem começa?') && nv.indexOf('Quem começa?') < nv.indexOf('Menu.inicia()'), 'Novo Jogo: tem "Jogadores: 0/10" em cima da lista e "Quem começa?" (Aleatório) entre a lista e os botões, com códigos novos (os aposentados não voltam)');
ok(/class="vh"|class="msub vh"/.test(nv) && /Novo Jogo/.test(nv), 'Novo Jogo: o título "Novo Jogo" existe, mas escondido (só leitor de tela)');
ev('Online = undefined'); ok(!/Versão/.test(tela('main')) && cp.test(ev('APP.innerHTML')), 'sem número de versão (Online.VERSAO), o rodapé mostra só o copyright'); ev('Online = { VERSAO: "T-9" }');

// ---------- 4b. contador e "Quem começa?" (puro e com DOM falso) ----------
ok(ev('contagemTxt(0)') === 'Jogadores: 0/10' && ev('contagemTxt(7)') === 'Jogadores: 7/10', 'contagemTxt: "Jogadores: n/10"');
ok(J(ev('opcoesQuem(["Ana", "Bot 1", "Cris"], [0, 2, 4])')) === J([{ v: 'aleatorio', t: 'Aleatório' }, { v: '0', t: 'Ana' }, { v: '2', t: 'Bot 1' }, { v: '4', t: 'Cris' }]), 'opcoesQuem: Aleatório + um item por jogador, com o valor = a LINHA dele');
ok(ev('quemComeca("2", [0, 2, 4])') === 1 && ev('quemComeca("4", [0, 2, 4])') === 2 && ev('quemComeca("0", [0, 2, 4])') === 0, 'quemComeca: a linha escolhida vira a posição entre quem entra (linha 2 = 2º jogador)');
ok([ev('quemComeca("aleatorio", [0, 2, 4])'), ev('quemComeca("9", [0, 2, 4])'), ev('quemComeca("", [0, 2, 4])'), ev('quemComeca("-1", [0, 2, 4])'), ev('quemComeca("x", [0, 2, 4])')].every(p => Number.isInteger(p) && p >= 0 && p < 3), 'quemComeca: "aleatorio", linha que não entra, vazio e lixo viram sorteio válido');
const montaLinhas0 = (...ls) => ev(`ROWS = ${J(ls)}.map(l => ({ querySelector: s => s === '.nm' ? { value: l.nome, dataset: l.auto ? { auto: '1' } : {} } : { value: l.bot || '' } })); ELS.nInfo = { textContent: '' }; ELS.f = { innerHTML: '', value: 'aleatorio' };`);
montaLinhas0({ nome: 'Ana' }, { nome: '' }, { nome: 'Bot 1', bot: 'facil', auto: true }); ev('resumoNovo()');
ok(ev('ELS.nInfo.textContent') === 'Jogadores: 2/10' && /value="aleatorio">Aleatório/.test(ev('ELS.f.innerHTML')) && /value="0">Ana/.test(ev('ELS.f.innerHTML')) && /value="2">Bot 1/.test(ev('ELS.f.innerHTML')), 'resumoNovo: atualiza o contador e as opções (o valor é a linha: Ana = 0, Bot 1 = 2)');
ev("ELS.f.value = '2'"); montaLinhas0({ nome: 'Ana' }, { nome: '' }, { nome: 'Bot 1', bot: 'facil', auto: true }, { nome: 'Cris' }); ev("ELS.f.value = '2'; resumoNovo()");
ok(ev('ELS.f.value') === '2' && ev('ELS.nInfo.textContent') === 'Jogadores: 3/10', 'a escolha do "Quem começa?" continua a mesma pessoa quando entra outro jogador');
montaLinhas0({ nome: 'Ana' }, { nome: '' }, { nome: '' }, { nome: 'Cris' }); ev("ELS.f.value = '2'; resumoNovo()");
ok(ev('ELS.f.value') === 'aleatorio', 'se o escolhido sai da lista (o bot foi tirado), a escolha volta para Aleatório (e não passa para outra pessoa)');
montaLinhas0({ nome: '<img src=x onerror=alert(1)>' }, { nome: 'Beto' }); ev('resumoNovo()');
ok(/&lt;img src=x onerror=alert\(1\)&gt;/.test(ev('ELS.f.innerHTML')) && !/<img/.test(ev('ELS.f.innerHTML')), 'nomes digitados são escapados na lista "Quem começa?" (nada de HTML injetado)');

// ---------- 5. Menu.inicia() ----------
const montaLinhas = (...ls) => ev(`ROWS = ${J(ls)}.map(l => ({ querySelector: s => s === '.nm' ? { value: l.nome, dataset: l.auto ? { auto: '1' } : {} } : { value: l.bot || '' } })); ELS.mavs = { textContent: '' }; CAP.new = null;`);
ev('ELS.f = null'); montaLinhas({ nome: 'Ana' }, { nome: '' }, { nome: '' }); ev('Menu.inicia()');
ok(ev('CAP.new') === null && /pelo menos 2 jogadores/.test(ev('ELS.mavs.textContent')), 'com 1 jogador não começa e o aviso diz que precisa de pelo menos 2: ' + ev('ELS.mavs.textContent'));
montaLinhas({ nome: '' }, { nome: '' }); ev('Menu.inicia()'); ok(ev('CAP.new') === null, 'sem ninguém também não começa');
montaLinhas({ nome: 'Ana' }, { nome: '' }, { nome: 'Bot 1', bot: 'facil', auto: true }, { nome: 'Cris' }, { nome: '', bot: 'normal' }); ev('Menu.inicia()');
const c = ev('CAP.new');
ok(c && J(c.nomes) === J(['Ana', 'Bot 1', 'Cris', 'Bot']) && J(c.bots) === J(['', 'facil', '', 'normal']), 'monta o cfg do A.new só com quem tem nome ou bot: ' + J(c));
ok(ev('Menu.n') === 4 && Number.isInteger(c.first) && c.first >= 0 && c.first < 4 && !('online' in c), 'Menu.n = 4, quem começa é um índice válido, e o cfg NÃO tem online:true (Configurações/Dev continuam valendo no jogo local)');
const firsts = new Set(); for (let i = 0; i < 80; i++) { montaLinhas({ nome: 'A' }, { nome: 'B' }, { nome: 'C' }); ev('Menu.inicia()'); firsts.add(ev('CAP.new.first')); }
ok(firsts.size === 3 && [...firsts].every(x => x >= 0 && x < 3), 'com "Aleatório" quem começa é SORTEADO entre os jogadores (em 80 inícios saíram todos os 3): ' + [...firsts].sort());
// com uma escolha no "Quem começa?" o primeiro é sempre ele
montaLinhas({ nome: 'Ana' }, { nome: '' }, { nome: 'Bot 1', bot: 'facil', auto: true }, { nome: 'Cris' }); ev("ELS.f = { value: '3' }; Menu.inicia()");
ok(ev('CAP.new.first') === 2 && J(ev('CAP.new.nomes')) === J(['Ana', 'Bot 1', 'Cris']), 'escolher "Cris" (linha 3): ela começa (posição 2 entre os 3 que entram)');
let sempre = true; for (let i = 0; i < 30; i++) { montaLinhas({ nome: 'A' }, { nome: 'B' }, { nome: 'C' }); ev("ELS.f = { value: '1' }; Menu.inicia()"); if (ev('CAP.new.first') !== 1) sempre = false; }
ok(sempre, 'escolhido o jogador B, em 30 inícios ele sempre começa (não é sorteio)');
montaLinhas({ nome: 'A' }, { nome: 'B' }); ev("ELS.f = { value: '7' }; Menu.inicia()"); ok(ev('CAP.new.first') >= 0 && ev('CAP.new.first') < 2, 'escolha de uma linha que não joga: cai no sorteio, sem erro'); ev('ELS.f = null');

// ---------- 6. Criar, Achar e Sala (lobby) ----------
const cr = tela('criar');
ok(/class="menu lay-lado"/.test(cr) && /Criar Sala/.test(cr) && /id="lbNome"/.test(cr) && /Lobby\.criar\(\)/.test(cr) && /class="mb pri"/.test(cr) && cp.test(cr), 'Criar Sala: layout lay-lado, campo do nome, botão principal e rodapé');
ok(!/lbVagas/.test(cr) && !/Jogadores na sala/.test(cr), 'Criar Sala: SEM o campo de vagas (a sala nasce com todas)');
const ac = tela('achar'); ok(/id="nomeSala"/.test(ac) && /id="cod"/.test(ac) && /Lobby\.entrar\(\)/.test(ac) && />Conectar</.test(ac), 'Achar Sala: nome, código e Conectar');
const criar = async (vagas) => { ev(`CAP.criar = null; ELS.lbNome = { value: 'Ana' }; ELS.lbVagas = ${vagas === undefined ? 'null' : `{ value: '${vagas}' }`}; ELS.mavs = { textContent: '' }`); await ev('Lobby.criar()'); return ev('CAP.criar'); };
(async () => {
  let k = await criar(); ok(k && k[0] === 'Ana' && k[1] === 10, 'criar sem campo de vagas: a sala nasce com 10 vagas: ' + J(k));
  k = await criar(3); ok(k && k[1] === 3, 'se algum teste antigo preencher lbVagas (3), o valor ainda vale: ' + J(k));
  k = await criar(99); ok(k && k[1] === 10, 'vagas acima do máximo viram 10'); k = await criar(1); ok(k && k[1] === 2, 'vagas abaixo do mínimo viram 2');
  ev('ELS.lbNome = { value: "  " }; CAP.criar = null'); await ev('Lobby.criar()'); ok(ev('CAP.criar') === null && /Digite o seu nome/.test(ev('ELS.mavs.textContent')), 'sem nome não cria a sala e avisa');

  // sala do anfitrião
  ev("Lobby.papel = 'host'; Lobby.meta = { vagas: 10, host: 'u1', estado: 'espera' }; Lobby.iniciada = false; Lobby.quem = 'aleatorio'; Lobby.lista = [{ uid: 'u1', nome: 'Ana', idx: 0, online: true, bot: '' }, { uid: 'b1', nome: 'Bot 1', idx: 1, bot: 'facil' }, { uid: 'u2', nome: '<b>Beto</b>', idx: 2, online: true, bot: '' }]");
  const sa = tela('sala');
  ok(/class="menu lay-sala"/.test(sa) && /Sala: <span class="cod" id="lbCod">/.test(sa) && /Lobby\.copiar\('cod'\)/.test(sa) && /Lobby\.copiar\('link'\)/.test(sa) && /id="lbLista" class="nlista"/.test(sa), 'sala (anfitrião): layout lay-sala, título com o código, botões de copiar e a lista em 2 colunas');
  ok(/id="lbCtl"/.test(sa) && /Quem começa\?/.test(sa) && /id="lbQuem"/.test(sa) && /id="lbIniciar"[^>]*>Iniciar</.test(sa) && /Lobby\.fechar\(\)/.test(sa) && />Voltar</.test(sa), 'sala (anfitrião): "Quem começa?", Iniciar e Voltar (que fecha a sala)');
  ok(!/lbVagas/.test(sa) && !/Jogadores na sala/.test(sa) && !/Fechar sala/.test(sa) && !/Sair da sala/.test(sa), 'sala (anfitrião): sem campo de vagas, sem "Fechar sala" e sem "Sair da sala"');
  ev("ELS.lbCod = { textContent: '' }; ELS.lbInfo = { textContent: '' }; ELS.lbLista = { innerHTML: '' }; ELS.lbQuem = { innerHTML: '', value: '' }; ELS.lbIniciar = { disabled: true }; ELS.lbCtl = { style: {} }; Lobby.pinta()");
  const li = ev('ELS.lbLista.innerHTML');
  ok(ev('ELS.lbCod.textContent') === 'ABC123' && ev('ELS.lbInfo.textContent') === 'Jogadores: 3/10', 'lista: código ABC123 e "Jogadores: 3/10"');
  ok((li.match(/class="lbj"/g) || []).length === 3 && (li.match(/class="lbj vazio"/g) || []).length === 7, 'lista: 3 vagas ocupadas e 7 livres = 10 vagas sempre');
  ok(/Jogador 4/.test(li) && /Jogador 10/.test(li), 'lista: as vagas livres se chamam "Jogador 4" a "Jogador 10"');
  ok((li.match(/Lobby\.bot\('facil'\)/g) || []).length === 7 && (li.match(/Lobby\.bot\('normal'\)/g) || []).length === 7 && /aria-label="Adicionar bot fácil"/.test(li) && />🤖</.test(li) && />👾</.test(li), 'lista (anfitrião): cada vaga livre tem os botões 🤖 e 👾 para pôr um bot');
  ok(/Lobby\.tira\(1\)/.test(li) && /Lobby\.tira\(2\)/.test(li) && !/Lobby\.tira\(0\)/.test(li), 'lista (anfitrião): ✕ para tirar o bot e o convidado, nunca a si mesmo');
  ok(/&lt;b&gt;Beto&lt;\/b&gt;/.test(li) && !/<b>Beto<\/b>/.test(li), 'nomes vindos da rede são escapados (nada de HTML injetado)');
  ok(/anfitrião/.test(li) && /você/.test(li) && /🤖 bot fácil/.test(li), 'lista: marca o anfitrião, "você" e o tipo do bot (🤖 fácil / 👾 normal)');
  ev('Lobby.lista.push({ uid: "b2", nome: "Bot 2", idx: 3, bot: "normal" }); Lobby.pinta()'); ok(/👾 bot normal/.test(ev('ELS.lbLista.innerHTML')), 'bot normal aparece com 👾');
  ok(ev('ELS.lbIniciar.disabled') === false && /Aleatório/.test(ev('ELS.lbQuem.innerHTML')) && /Beto|Ana/.test(ev('ELS.lbQuem.innerHTML')), 'com 2 ou mais na sala, Iniciar fica ativo e "Quem começa?" lista os jogadores');
  ev('Lobby.lista = [Lobby.lista[0]]; Lobby.pinta()'); ok(ev('ELS.lbIniciar.disabled') === true, 'sozinho na sala, Iniciar fica desativado');
  // sala do convidado
  ev("Lobby.papel = 'convidado'"); const sc = tela('sala');
  ok(/id="lbEspera"/.test(sc) && /Lobby\.sair\(\)/.test(sc) && />Sair da sala</.test(sc) && !/id="lbCtl"/.test(sc) && !/id="lbQuem"/.test(sc), 'sala (convidado): espera o anfitrião, tem "Sair da sala" e não tem os controles do anfitrião');
  ev("ELS.lbLista = { innerHTML: '' }; Lobby.lista = [{ uid: 'h', nome: 'Ana', idx: 0, online: true, bot: '' }, { uid: 'u1', nome: 'Eu', idx: 1, online: true, bot: '' }]; Lobby.meta = { vagas: 10, host: 'h' }; Lobby.pinta()");
  const lc = ev('ELS.lbLista.innerHTML'); ok((lc.match(/class="lbj vazio"/g) || []).length === 8 && !/Lobby\.bot\(/.test(lc) && !/Lobby\.tira\(/.test(lc), 'lista (convidado): 8 vagas livres SEM botões de bot e sem ✕');

  // ---------- 7. tema.css e index.html ----------
  const css = fs.readFileSync(dir + 'tema.css', 'utf8'), idx = fs.readFileSync(dir + 'index.html', 'utf8');
  ok(/--creme:#FAF3E0/i.test(css) && /--verde:#3F6B4F/i.test(css) && /--amarelo:#E0A526/i.test(css) && /--laranja:#C9663D/i.test(css) && /--marinho:#243447/i.test(css), 'tema.css: as 5 cores da paleta HUD, com os valores aprovados');
  ok(/--bg:var\(--creme\)/.test(css) && /--ink:var\(--marinho\)/.test(css) && /--acc:var\(--verde\)/.test(css) && /prefers-color-scheme:dark/.test(css) && /data-tema="escuro"/.test(css), 'tema.css: os papéis lidos pelo style.css (--bg, --ink, --acc...) vêm da paleta, com tema escuro');
  ok(/@font-face\{font-family:"Fredoka"[^}]*fonts\/Fredoka-Variable\.woff2/.test(css) && /@font-face\{font-family:"Nunito"[^}]*fonts\/Nunito-Variable\.woff2/.test(css) && (css.match(/font-display:swap/g) || []).length === 2, 'tema.css: Fredoka e Nunito carregadas de fonts/, com font-display:swap (sem os arquivos, cai na fonte do sistema)');
  ok(['lay-main', 'lay-lado', 'lay-novo', 'lay-sala'].every(x => css.includes('.' + x)), 'tema.css: tem os 4 layouts (lay-main, lay-lado, lay-novo, lay-sala)');
  ok(!/(^|\n)\.mrod\{[^}]*grid-area/.test(css) && /\.lay-main \.mrod,\.lay-lado \.mrod\{grid-area:rod\}/.test(css), 'tema.css: o rodapé só usa a área "rod" nos layouts que a têm (erro corrigido: criava colunas fantasma no Novo Jogo)');
  ok(/body:has\(\.menu\[class\*="lay-"\]\)\{overflow-x:clip\}/.test(css), 'tema.css: nas telas de menu o body usa overflow-x:clip (com hidden, os botões presos no rodapé não grudavam)');
  ok((css.match(/pointer-events/g) || []).length <= 1, 'tema.css: não desliga o toque de nada (só o véu da imagem de fundo)');
  const a = idx.indexOf('href="style.css"'), b = idx.indexOf('href="tema.css"'); ok(a > 0 && b > a, 'index.html: o tema.css carrega DEPOIS do style.css');
  ok(/theme-color" content="#FAF3E0" media="\(prefers-color-scheme: light\)"/.test(idx) && /theme-color" content="#1B2736" media="\(prefers-color-scheme: dark\)"/.test(idx), 'index.html: a cor da barra do navegador acompanha a paleta (claro e escuro)');
  ok(/IMAGEM DE FUNDO/.test(idx) && /editor\.html/.test(idx) && /tema-presets\.js/.test(idx) && !/<style>/.test(idx.replace(/<!--[\s\S]*?-->/g, '')), 'index.html: avisa que as cores e a imagem de fundo (PNG, JPG, WebP ou GIF) vêm do editor, sem estilo fixo no HTML');
  console.log(`\n== Menus e lobby: ${certos} conferências certas, ${falhas} falhas ==`); process.exit(falhas ? 1 : 0);
})().catch(e => { console.log('ERRO NO TESTE:', e); process.exit(2); });
