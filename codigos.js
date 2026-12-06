// ===== FICHA TÉCNICA =====
// codigos.js: CÓDIGOS DE INTERFACE (debug). Convenção: Modo_Tipo_Contexto_NN (ex.: Comum_Btn_Menu_01, Online_Btn_RegistroMesa_01). Lista completa: CODIGOS_INTERFACE.md. Teste: teste_codigos.js.
// cid(codigo[, uid]) devolve o ATRIBUTO ` data-id="codigo"` (e, se houver uid, ` data-uid="uid"`) para entrar DENTRO do template, logo depois do onclick/id (nunca antes: testes e o DOM falso leem `<button onclick=` e `id="..."`). Não muda o que aparece na tela.
//   Elemento repetido (carta da mão, aba de jogador, oferta do Mercado): UM código por TIPO de elemento; o que identifica a instância vai em `uid` (posição ou chave do jogo, nunca texto vindo da rede).
// Codigos = modo "ver códigos" (só quando REG.devAtivo): troca o TEXTO de cada botão e aba pelo código dele (só CSS: body.cid-on + ::after com attr(data-id)). NÃO intercepta toque nenhum: tudo continua funcionando, inclusive o botão que desliga o modo. Campos, listas e janelas não têm texto para trocar e ficam como estão.
//   Liga/desliga: Configurações (Jogar Local, com Dev) ou Alt+Shift+K. Vale só na aba aberta (sessionStorage): fechar a aba desliga. Saída de emergência: abrir o jogo com ?codigos=off no endereço. Versões antigas guardavam "ligado" no localStorage e travavam o toque: essa chave é apagada ao carregar.
// Carrega logo depois do config.js (antes de menu.js, que usa cid ao carregar). Os outros arquivos têm uma linha de segurança (`if (typeof cid === 'undefined') var cid = () => ''`) para os testes que não carregam este arquivo.
// ========================

function cid(cod, uid) {
  if (!cod) return '';
  return ` data-id="${cod}"` + (uid === undefined || uid === null ? '' : ` data-uid="${String(uid).replace(/[^\w.-]/g, '')}"`);
}

const Codigos = (() => {
  // só CSS: some com o conteúdo do botão/aba e escreve o código no lugar; nada no HTML do jogo é alterado nem interceptado
  const CSS = `.cid-on [data-id*="_Btn_"],.cid-on [data-id*="_Tab_"]{font-size:0!important}
.cid-on [data-id*="_Btn_"]>*,.cid-on [data-id*="_Tab_"]>*{display:none!important}
.cid-on [data-id*="_Btn_"]::after,.cid-on [data-id*="_Tab_"]::after{content:attr(data-id);display:block;font:700 12px/1.25 monospace;white-space:normal;word-break:break-all;text-align:center}
.cid-on input[data-id],.cid-on select[data-id]{outline:2px dashed #d0f;outline-offset:1px}`;
  const pode = () => typeof REG !== 'undefined' && !!REG.devAtivo;
  const pref = {
    le: () => { try { return sessionStorage.getItem('tc_codigos') === 'on'; } catch (e) { return false; } },
    grava: on => { try { if (on) sessionStorage.setItem('tc_codigos', 'on'); else sessionStorage.removeItem('tc_codigos'); } catch (e) { /* sem importância */ } },
  };
  const C = {
    on: false,
    ligado: () => C.on && pode(),
    estilo() { try { if (document.getElementById('cid-css')) return; const s = document.createElement('style'); s.id = 'cid-css'; s.textContent = CSS; (document.head || document.body).appendChild(s); } catch (e) { /* sem importância */ } },
    aplica() { try { C.estilo(); document.body.classList.toggle('cid-on', C.ligado()); } catch (e) { /* sem importância */ } },
    alterna() { if (!pode()) return false; C.on = !C.on; pref.grava(C.on); C.aplica(); return C.on; },
  };
  try { localStorage.removeItem('tc_codigos'); } catch (e) { /* a chave antiga (localStorage) é apagada: ela fazia o modo voltar ligado a cada visita */ }
  try { const q = typeof location !== 'undefined' && location.search ? new URLSearchParams(location.search).get('codigos') : null; if (q === 'off') pref.grava(false); else if (q === 'on') pref.grava(true); } catch (e) { /* sem importância */ }
  C.on = pref.le();
  try {
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('keydown', e => { if (e.altKey && e.shiftKey && (e.key === 'K' || e.key === 'k')) C.alterna(); });
      if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', C.aplica);
      C.aplica();
    }
  } catch (e) { /* sem DOM completo (testes) */ }
  return C;
})();
