// ===== FICHA TÉCNICA =====
// tema-presets.js: DADOS e CONTAS do tema de cores (Fase 19). Só dados e funções puras (sem DOM), por isso o jogo (tema.js) e o editor.html carregam este MESMO arquivo e nunca discordam sobre as cores finais.
// TEMA_PRESETS = paletas prontas (5 cores cada, por PAPEL: claro, principal, foco, alerta, escuro); TEMA_PADRAO = o que vale quando o editor ainda não salvou nada (ASSETS.tema).
// Os papéis no tema.css: claro = --creme (fundo claro / texto no escuro), principal = --verde (botões de ação), foco = --amarelo (destaque e contorno de foco), alerta = --laranja (remover, perigo), escuro = --marinho (texto no claro / fundo no escuro). Os nomes das variáveis são históricos (paleta HUD).
// TemaUtil.papeis(cores, modo) devolve as cores FINAIS que o jogo usa (fundo, painel, texto, linha...), com as MESMAS fórmulas do tema.css: claro: fundo = claro exato, texto = escuro exato; escuro: fundo = escuro exato, texto = claro exato. Só painel e linha são derivados (misturas) para dar relevo.
// ========================

const TEMA_PRESETS = {
  hud:            { nome: 'HUD · Vetor plano geométrico (padrão)', cores: { claro: '#FAF3E0', principal: '#3F6B4F', foco: '#E0A526', alerta: '#C9663D', escuro: '#243447' } },
  botanico:       { nome: 'Botânico antigo', cores: { claro: '#EADFC8', principal: '#8A9A5B', foco: '#1F3A5F', alerta: '#A63D40', escuro: '#4B3621' } },
  madeira:        { nome: 'Mesa de madeira e feltro', cores: { claro: '#F1E7D3', principal: '#2F5D46', foco: '#B88A3E', alerta: '#7A2E3A', escuro: '#5B3A29' } },
  'hud-madeira':  { nome: 'Misto · HUD com madeira escura', cores: { claro: '#FAF3E0', principal: '#2F5D46', foco: '#E0A526', alerta: '#C9663D', escuro: '#5B3A29' } },
  'botanico-hud': { nome: 'Misto · Botânico com o verde e o azul da HUD', cores: { claro: '#EADFC8', principal: '#3F6B4F', foco: '#E0A526', alerta: '#A63D40', escuro: '#243447' } }
};
const TEMA_ROTULOS = { claro: 'Claro (fundo no modo claro, texto no escuro)', principal: 'Principal (botões de ação)', foco: 'Foco (destaque e contorno ao navegar)', alerta: 'Alerta (remover, perigo)', escuro: 'Escuro (texto no modo claro, fundo no escuro)' };
const TEMA_PADRAO = { preset: 'hud', modo: 'auto', cores: { ...TEMA_PRESETS.hud.cores }, fundo: { imagem: '', veu: 0 } };

const TemaUtil = {
  rgb: h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
  hex: a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase(),
  mistura(a, b, t) { const x = TemaUtil.rgb(a), y = TemaUtil.rgb(b); return TemaUtil.hex(x.map((v, i) => v * (1 - t) + y[i] * t)); }, // t = fração de b (igual ao color-mix em srgb do CSS)
  lum(h) { const [r, g, b] = TemaUtil.rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; },
  contraste(a, b) { const x = TemaUtil.lum(a), y = TemaUtil.lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }, // WCAG: 4,5 = texto; 3 = elementos grandes
  melhorTexto: (fundo, a, b) => TemaUtil.contraste(fundo, a) >= TemaUtil.contraste(fundo, b) ? a : b, // qual das duas cores lê melhor sobre o fundo
  valida: c => ['claro', 'principal', 'foco', 'alerta', 'escuro'].every(k => /^#[0-9a-fA-F]{6}$/.test((c && c[k]) || '')),
  imagemOk: p => typeof p === 'string' && /^(?!.*\.\.)[\w\-][\w.\/\-]{0,159}$/.test(p), // caminho relativo e seguro (sem "..", sem http:, sem aspas)
  papeis(c, modo) { const u = TemaUtil, claro = modo !== 'escuro';
    return { bg: claro ? c.claro : c.escuro, ink: claro ? c.escuro : c.claro,
      box: claro ? u.mistura(c.claro, '#FFFFFF', 0.55) : u.mistura(c.escuro, c.claro, 0.08), line: claro ? u.mistura(c.claro, c.escuro, 0.22) : u.mistura(c.escuro, c.claro, 0.26),
      acc: c.principal, accTexto: u.melhorTexto(c.principal, c.claro, c.escuro), foco: c.foco, alerta: c.alerta, alertaTexto: u.melhorTexto(c.alerta, c.claro, c.escuro) }; }
};
