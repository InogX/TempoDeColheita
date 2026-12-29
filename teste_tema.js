// Teste em Node do TEMA de cores (Fase 19): as contas de cor (tema-presets.js: misturas, contraste, papéis, texto que lê melhor, caminho de imagem seguro), a aplicação no jogo (tema.js: variáveis CSS, modo claro/escuro, fundo com GIF, cor da barra do navegador, dados inválidos),
// e a COERÊNCIA entre os arquivos: o tema.css usa as mesmas fórmulas e as cores EXATAS da paleta (fundo escuro = escuro exato), o index.html carrega tema-presets.js e tema.js na ordem certa e o editor.html lê o mesmo tema-presets.js.
// Carrega os arquivos REAIS (cartas.js, tema-presets.js, tema.js). Peça FALSA: só um DOM mínimo (documentElement, meta theme-color).
const vm = require('vm'), fs = require('fs'), dir = __dirname + '/';
let certos = 0, falhas = 0; const ok = (c, m) => { if (c) certos++; else { falhas++; console.log('  FALHOU:', m); } };
const le = f => fs.readFileSync(dir + f, 'utf8'), J = JSON.stringify;
function mundo(tema) { // um "navegador" novo com o cartas.js real, mas ASSETS.tema escolhido pelo teste
  const props = {}, attrs = {}, metas = [{ a: { name: 'theme-color', media: '(prefers-color-scheme: light)', content: '#aaaaaa' } }, { a: { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: '#bbbbbb' } }];
  metas.forEach(m => { m.getAttribute = k => m.a[k] ?? null; m.setAttribute = (k, v) => { m.a[k] = v; }; });
  const sb = { console, document: { documentElement: { style: { setProperty: (k, v) => { props[k] = v; } }, setAttribute: (k, v) => { attrs[k] = v; }, getAttribute: k => attrs[k] ?? null }, querySelectorAll: s => /theme-color/.test(s) ? metas : [] } };
  vm.createContext(sb); const run = (c, n) => vm.runInContext(c, sb, { filename: n });
  run(le('cartas.js'), 'cartas.js'); run(le('tema-presets.js'), 'tema-presets.js');
  if (tema !== undefined) run('ASSETS.tema = ' + J(tema), 'tema'); run(le('tema.js'), 'tema.js');
  return { props, attrs, metas, ev: c => vm.runInContext(c, sb) };
}
const W0 = mundo(); const ev = W0.ev, U = c => ev(c);

// ---------- 1. os presets e o padrão ----------
const ids = ev('Object.keys(TEMA_PRESETS)');
ok(J(ids) === J(['hud', 'botanico', 'madeira', 'hud-madeira', 'botanico-hud']), 'paletas prontas: HUD, Botânico, Madeira e feltro e 2 mistas: ' + ids);
ok(ev('Object.values(TEMA_PRESETS).every(p => p.nome.length > 5 && TemaUtil.valida(p.cores))'), 'todas têm nome e as 5 cores (claro, principal, foco, alerta, escuro) em hexadecimal válido');
ok(J(ev('TEMA_PRESETS.hud.cores')) === J({ claro: '#FAF3E0', principal: '#3F6B4F', foco: '#E0A526', alerta: '#C9663D', escuro: '#243447' }), 'HUD = as 5 cores aprovadas (#FAF3E0 #3F6B4F #E0A526 #C9663D #243447)');
ok(J(ev('TEMA_PRESETS.madeira.cores')) === J({ claro: '#F1E7D3', principal: '#2F5D46', foco: '#B88A3E', alerta: '#7A2E3A', escuro: '#5B3A29' }) && J(ev('TEMA_PRESETS.botanico.cores')) === J({ claro: '#EADFC8', principal: '#8A9A5B', foco: '#1F3A5F', alerta: '#A63D40', escuro: '#4B3621' }), 'Madeira e feltro e Botânico antigo = as paletas aprovadas pelo dono');
ok(ev('TEMA_PADRAO.preset') === 'hud' && ev('TEMA_PADRAO.modo') === 'auto' && J(ev('TEMA_PADRAO.cores')) === J(ev('TEMA_PRESETS.hud.cores')) && ev('TEMA_PADRAO.fundo.imagem') === '' && ev('TEMA_PADRAO.fundo.veu') === 0, 'o padrão é HUD, modo automático, sem imagem');
ok(ev('Object.keys(TEMA_ROTULOS).join()') === 'claro,principal,foco,alerta,escuro', 'os rótulos do editor cobrem os 5 papéis, na ordem');

// ---------- 2. as contas (TemaUtil) ----------
ok(U("TemaUtil.mistura('#000000', '#FFFFFF', 0.5)") === '#808080' && U("TemaUtil.mistura('#FAF3E0', '#243447', 0)") === '#FAF3E0' && U("TemaUtil.mistura('#FAF3E0', '#243447', 1)") === '#243447', 'mistura: 50% de preto e branco = cinza médio; 0% e 100% devolvem as pontas');
ok(Math.abs(U("TemaUtil.contraste('#000000', '#FFFFFF')") - 21) < 0.01 && U("TemaUtil.contraste('#123456', '#123456')") === 1 && Math.abs(U("TemaUtil.contraste('#243447', '#FAF3E0')") - 11.4) < 0.1, 'contraste: preto/branco = 21; igual = 1; marinho/creme = 11,4');
ok(U("TemaUtil.contraste('#243447', '#FAF3E0')") === U("TemaUtil.contraste('#FAF3E0', '#243447')"), 'o contraste não depende da ordem das cores');
const H = ev('TEMA_PRESETS.hud.cores'), pc = J(ev('TemaUtil.papeis(TEMA_PRESETS.hud.cores, "claro")')), pe = J(ev('TemaUtil.papeis(TEMA_PRESETS.hud.cores, "escuro")'));
const C = ev('TemaUtil.papeis(TEMA_PRESETS.hud.cores, "claro")'), E = ev('TemaUtil.papeis(TEMA_PRESETS.hud.cores, "escuro")');
ok(C.bg === '#FAF3E0' && C.ink === '#243447', 'modo claro: fundo = creme EXATO e texto = marinho EXATO');
ok(E.bg === '#243447' && E.ink === '#FAF3E0', 'modo escuro: fundo = marinho EXATO (#243447, não um tom derivado) e texto = creme EXATO');
ok(C.box === '#FDFAF1' && C.line === '#CBC9BE' && E.box === '#354353' && E.line === '#5C666F', 'painel e linha (os únicos derivados) com as fórmulas combinadas: ' + [C.box, C.line, E.box, E.line]);
ok(C.acc === '#3F6B4F' && C.foco === '#E0A526' && C.alerta === '#C9663D' && E.acc === C.acc, 'principal, foco e alerta são as cores da paleta nos dois modos');
ok(ev('Object.values(TEMA_PRESETS).every(p => { const x = TemaUtil.papeis(p.cores, "claro"), y = TemaUtil.papeis(p.cores, "escuro"); return x.accTexto === TemaUtil.melhorTexto(x.acc, p.cores.claro, p.cores.escuro) && TemaUtil.contraste(x.accTexto, x.acc) >= TemaUtil.contraste(p.cores.claro === x.accTexto ? p.cores.escuro : p.cores.claro, x.acc) && y.accTexto === x.accTexto; })'), 'o texto do botão principal é sempre a cor (claro ou escuro) que lê melhor sobre ele');
ok(ev('TemaUtil.papeis(TEMA_PRESETS.botanico.cores, "claro").accTexto') === '#4B3621' && ev('TemaUtil.papeis(TEMA_PRESETS.hud.cores, "claro").accTexto') === '#FAF3E0', 'botânico: sobre a sálvia o texto vira a sépia; HUD: creme sobre o verde');
ok(ev('Object.values(TEMA_PRESETS).every(p => ["claro", "escuro"].every(m => { const r = TemaUtil.papeis(p.cores, m); return TemaUtil.contraste(r.ink, r.bg) >= 4.5; }))'), 'em TODAS as paletas prontas o texto lê bem sobre o fundo (≥ 4,5:1) nos dois modos');
ok(ev('Object.values(TEMA_PRESETS).every(p => { const r = TemaUtil.papeis(p.cores, "claro"); return TemaUtil.contraste(r.accTexto, r.acc) >= 3; })'), 'em todas, o texto do botão principal ao menos serve para texto grande (≥ 3:1)');
ok(ev('TemaUtil.valida(TEMA_PRESETS.hud.cores)') === true && ev("TemaUtil.valida({ ...TEMA_PRESETS.hud.cores, foco: 'vermelho' })") === false && ev("TemaUtil.valida({ ...TEMA_PRESETS.hud.cores, foco: '#fff' })") === false && ev('TemaUtil.valida(null)') === false && ev("TemaUtil.valida({ claro: '#FAF3E0' })") === false, 'valida: só aceita as 5 cores com 6 dígitos hexadecimais');
const boas = ['img/fundo.gif', 'img/a-b_c.webp', 'fundo.png', 'img/Fundo2.JPG'], ruins = ['../x.png', 'img/../x.png', 'http://x.com/y.png', '/abs.png', 'img/a b.png', 'img/"x.png', 'img/x.png);}body{display:none', 'javascript:alert(1)', '', null, undefined, 42];
ok(boas.every(p => ev(`TemaUtil.imagemOk(${J(p)})`) === true), 'caminhos de imagem aceitos: ' + boas);
ok(ruins.every(p => ev(`TemaUtil.imagemOk(${J(p)})`) === false), 'caminhos recusados (com .., http, barra no começo, espaço, aspas, injeção de CSS, vazio, não-texto)');

// ---------- 3. tema.js: o que vai para a página ----------
let w = mundo(); ok(Object.keys(w.props).length === 0 && Object.keys(w.attrs).length === 0 && w.metas[0].a.content === '#aaaaaa', 'sem ASSETS.tema (o editor nunca salvou): não mexe em nada, vale o tema.css');
w = mundo({ preset: 'madeira', modo: 'auto', cores: { claro: '#000000', principal: '#000000', foco: '#000000', alerta: '#000000', escuro: '#000000' }, fundo: { imagem: '', veu: 0 } });
ok(w.props['--creme'] === '#F1E7D3' && w.props['--verde'] === '#2F5D46' && w.props['--amarelo'] === '#B88A3E' && w.props['--laranja'] === '#7A2E3A' && w.props['--marinho'] === '#5B3A29', 'paleta pronta: as cores são as DELA (as guardadas em cores, velhas, são ignoradas): ' + J(w.props));
ok(w.props['--acc-texto'] === '#F1E7D3' && w.props['--alerta-texto'] === '#F1E7D3' && !('data-tema' in w.attrs) && !('--fundo-imagem' in w.props), 'texto dos botões escolhido, modo automático (sem data-tema) e sem imagem de fundo');
ok(w.metas[0].a.content === '#F1E7D3' && w.metas[1].a.content === '#5B3A29', 'a cor da barra do navegador acompanha o tema (claro = claro da paleta; escuro = escuro da paleta)');
const modo = m => mundo({ preset: 'hud', modo: m, cores: ev('TEMA_PRESETS.hud.cores'), fundo: { imagem: '', veu: 0 } }).attrs['data-tema'];
ok(modo('escuro') === 'escuro' && modo('claro') === 'claro' && modo('auto') === undefined && modo('qualquer') === undefined, 'modo: "escuro" e "claro" forçam (data-tema); "auto" ou valor estranho seguem o aparelho');
const pers = { claro: '#101010', principal: '#202020', foco: '#303030', alerta: '#404040', escuro: '#505050' };
w = mundo({ preset: 'personalizada', modo: 'auto', cores: pers, fundo: { imagem: '', veu: 0 } }); ok(w.props['--creme'] === '#101010' && w.props['--marinho'] === '#505050' && w.props['--verde'] === '#202020', 'personalizada: vale o que está em cores');
w = mundo({ preset: 'sumiu', modo: 'auto', cores: pers, fundo: { imagem: '', veu: 0 } }); ok(w.props['--creme'] === '#101010', 'paleta que não existe mais (apagada do tema-presets.js): usa as cores salvas');
w = mundo({ preset: 'personalizada', modo: 'auto', cores: { ...pers, foco: 'vermelho' }, fundo: { imagem: 'img/x.png', veu: 10 } }); ok(Object.keys(w.props).length === 0, 'cor inválida: nada é aplicado (nem o fundo): fica o padrão do tema.css');
const fundo = (imagem, veu) => mundo({ preset: 'hud', modo: 'auto', cores: ev('TEMA_PRESETS.hud.cores'), fundo: { imagem, veu } }).props;
let f = fundo('img/fundo.gif', 40); ok(f['--fundo-imagem'] === 'url("img/fundo.gif")' && f['--fundo-veu'] === '40%', 'fundo com GIF: --fundo-imagem e --fundo-veu 40%: ' + J(f));
ok(fundo('img/fundo.gif', 999)['--fundo-veu'] === '90%' && fundo('img/fundo.gif', -5)['--fundo-veu'] === '0%' && fundo('img/fundo.gif', 'abc')['--fundo-veu'] === '0%' && fundo('img/fundo.gif', 12.5)['--fundo-veu'] === '12.5%', 'o véu fica entre 0% e 90% (999 vira 90, negativo e texto viram 0)');
ok(!('--fundo-imagem' in fundo('../segredo.png', 30)) && !('--fundo-imagem' in fundo('http://x/y.png', 30)) && !('--fundo-imagem' in fundo('', 30)), 'caminho perigoso, de fora ou vazio: não define imagem de fundo');

// ---------- 4. coerência dos arquivos ----------
const css = le('tema.css'), idx = le('index.html'), ed = le('editor.html');
ok(/:root:not\(\[data-tema="claro"\]\)\{\s*--bg:var\(--marinho\)/.test(css) && /:root\[data-tema="escuro"\]\{[^}]*--bg:var\(--marinho\)/.test(css) && !/#000 28%/.test(css), 'tema.css: no escuro o fundo é var(--marinho) (a cor exata), nos dois jeitos (automático e forçado); o tom derivado antigo sumiu');
ok(/--bg:var\(--creme\)/.test(css) && /--ink:var\(--marinho\)/.test(css) && /--acc:var\(--verde\)/.test(css), 'tema.css: no claro o fundo é o creme, o texto o marinho e o principal o verde (cores exatas)');
ok(css.includes('color-mix(in srgb,#fff 55%,var(--creme))') && css.includes('color-mix(in srgb,var(--marinho) 22%,var(--creme))') && css.includes('color-mix(in srgb,var(--creme) 8%,var(--marinho))') && css.includes('color-mix(in srgb,var(--creme) 26%,var(--marinho))'), 'tema.css: as 4 misturas (painel e linha, claro e escuro) são as mesmas frações do TemaUtil.papeis (.55, .22, .08, .26): o editor mostra o que o jogo desenha');
ok(/--acc-texto:var\(--creme\)/.test(css) && /\.mb\.pri\{[^}]*color:var\(--acc-texto\)/.test(css) && /button\{color:var\(--acc-texto,#fff\)\}/.test(css) && /color:var\(--alerta-texto\)/.test(css), 'tema.css: o texto dos botões principal e de alerta usa --acc-texto / --alerta-texto (o tema.js escolhe a cor que lê melhor)');
const pos = s => idx.indexOf(s);
ok(pos('src="cartas.js"') > 0 && pos('src="tema-presets.js"') > pos('src="cartas.js"') && pos('src="tema.js"') > pos('src="tema-presets.js"') && pos('src="estado.js"') > pos('src="tema.js"'), 'index.html: cartas.js, depois tema-presets.js, depois tema.js, antes do resto do jogo');
ok(!/--fundo-imagem:url\('img\/fundo\.webp'\)[^>]*>\s*(?!-->)/.test(idx.replace(/<!--[\s\S]*?-->/g, '')), 'index.html: não sobrou nenhuma imagem de fundo fixa no HTML (agora vem do editor)');
ok(ed.includes("rd('tema-presets.js')") && ed.includes('data-tp="preset"') && ed.includes('data-tp="modo"') && ed.includes('tema.cores.') && ed.includes('tema.fundo.imagem') && ed.includes('tema.fundo.veu') && /GIF/.test(ed) && ed.includes('TU.papeis') && ed.includes('TU.contraste'), 'editor.html: lê o MESMO tema-presets.js, tem paleta base, modo, as 5 cores, imagem de fundo (GIF) e véu, e usa as contas do TemaUtil');
ok(!/function\s+papeis|const\s+papeis|mistura\s*\(a,\s*b/.test(ed), 'editor.html: não repete as contas de cor (usa as do tema-presets.js)');
try { new Function(ed.match(/<script>([\s\S]*)<\/script>/)[1]); ok(true, ''); } catch (e) { ok(false, 'o script do editor.html tem erro de sintaxe: ' + e.message); }
ok(/const _t=ASSETS\.tema;migrate\(CARDS,ASSETS\);if\(_t\)ASSETS\.tema=_t/.test(ed), 'editor.html: o tema salvo sobrevive ao migrate() do config.js (guardado antes e devolvido depois)');
console.log(`\n== Tema: ${certos} conferências certas, ${falhas} falhas ==`); process.exit(falhas ? 1 : 0);
