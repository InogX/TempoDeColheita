// ===== FICHA TÉCNICA =====
// tema.js: aplica o TEMA salvo no editor (ASSETS.tema, em cartas.js) como variáveis CSS na página (Fase 19). Carrega logo depois do cartas.js e do tema-presets.js, antes do resto.
// Sem ASSETS.tema (editor nunca salvou) ou com dado inválido, não faz nada: vale o padrão do tema.css (paleta HUD).
//  • cores: preset (TEMA_PRESETS) ou "personalizada" (ASSETS.tema.cores) viram as 5 variáveis --creme, --verde, --amarelo, --laranja, --marinho; o tema.css deriva o resto. Também define --acc-texto e --alerta-texto (a cor de texto que lê melhor sobre o botão principal e sobre o de alerta).
//  • modo: "auto" segue o claro/escuro do aparelho; "claro"/"escuro" forçam (atributo data-tema no <html>).
//  • fundo: ASSETS.tema.fundo.imagem (PNG, JPG, WebP ou GIF animado) e .veu (0 a 90%: quanto a cor do tema cobre a imagem) viram --fundo-imagem e --fundo-veu (só aparecem nas telas de menu).
//  • atualiza a cor da barra do navegador (meta theme-color) para a cor de fundo do tema.
// ========================
(function () {
  if (typeof ASSETS === 'undefined' || typeof document === 'undefined' || typeof TemaUtil === 'undefined') return;
  const T = ASSETS.tema; if (!T) return;
  const P = typeof TEMA_PRESETS !== 'undefined' ? TEMA_PRESETS[T.preset] : null, C = T.preset !== 'personalizada' && P ? P.cores : T.cores;
  if (!TemaUtil.valida(C)) return;
  const r = document.documentElement, st = r.style, U = TemaUtil;
  [['--creme', 'claro'], ['--verde', 'principal'], ['--amarelo', 'foco'], ['--laranja', 'alerta'], ['--marinho', 'escuro']].forEach(([v, k]) => st.setProperty(v, C[k]));
  st.setProperty('--acc-texto', U.melhorTexto(C.principal, C.claro, C.escuro)); st.setProperty('--alerta-texto', U.melhorTexto(C.alerta, C.claro, C.escuro));
  if (T.modo === 'claro' || T.modo === 'escuro') r.setAttribute('data-tema', T.modo);
  const F = T.fundo; if (F && F.imagem && U.imagemOk(F.imagem)) { st.setProperty('--fundo-imagem', `url("${F.imagem}")`); st.setProperty('--fundo-veu', Math.max(0, Math.min(90, +F.veu || 0)) + '%'); }
  try { document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', U.papeis(C, /dark/.test(m.getAttribute('media') || '') ? 'escuro' : 'claro').bg)); } catch (e) { /* sem importância */ }
})();
