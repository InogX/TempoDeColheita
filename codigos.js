// ===== FICHA TÉCNICA =====
// codigos.js: CÓDIGOS DE INTERFACE (debug). Convenção: Modo_Tipo_Contexto_NN (ex.: Comum_Btn_Menu_01, Online_Btn_RegistroMesa_01). Lista completa: CODIGOS_INTERFACE.md. Teste: teste_codigos.js.
// cid(codigo[, uid]) devolve o ATRIBUTO ` data-id="codigo"` (e, se houver uid, ` data-uid="uid"`) para entrar DENTRO do template, logo depois do onclick/id (nunca antes: testes e o DOM falso leem `<button onclick=` e `id="..."`). Não muda o que aparece na tela.
//   Elemento repetido (carta da mão, aba de jogador, oferta do Mercado): UM código por TIPO de elemento; o que identifica a instância vai em `uid` (posição ou chave do jogo, nunca texto vindo da rede).
// Codigos = modo uKey (só quando REG.devAtivo): um botão "uKey" fixo no alto, centralizado (na faixa do título; fica visível em qualquer tela, até com o cabeçalho escondido). Ligado, cada botão e cada aba mostra o próprio código no lugar do texto (só CSS: body.cid-on + ::after com attr(data-id)). NÃO intercepta toque nenhum: tudo continua funcionando. Campos de digitar e listas ganham um contorno roxo; janelas, áreas e cartas não têm texto para trocar.
//   O mesmo botão liga e desliga (também vale Alt+Shift+K no PC). Vale só na aba aberta (sessionStorage): fechar a aba desliga. Saída de emergência: abrir o jogo com ?codigos=off no endereço. Versões antigas guardavam "ligado" no localStorage e travavam o toque: essa chave é apagada ao carregar.
// Carrega logo depois do config.js (antes de menu.js, que usa cid ao carregar). Os outros arquivos têm uma linha de segurança (`if (typeof cid === 'undefined') var cid = () => ''`) para os testes que não carregam este arquivo.
// ========================

function cid(cod, uid) {
  if (!cod) return '';
  return ` data-id="${cod}"` + (uid === undefined || uid === null ? '' : ` data-uid="${String(uid).replace(/[^\w.-]/g, '')}"`);
}

const Codigos = (() => {
  // só CSS: some com o conteúdo do botão/aba e escreve o código no lugar; nada no HTML do jogo é alterado nem interceptado
  const CSS = `.cid-on [data-id*="_Btn_"]:not(#cid-btn),.cid-on [data-id*="_Tab_"]{font-size:0!important}
.cid-on [data-id*="_Btn_"]:not(#cid-btn)>*,.cid-on [data-id*="_Tab_"]>*{display:none!important}
.cid-on [data-id*="_Btn_"]:not(#cid-btn)::after,.cid-on [data-id*="_Tab_"]::after{content:attr(data-id);display:block;font:700 12px/1.25 monospace;white-space:normal;word-break:break-all;text-align:center}
.cid-on input[data-id],.cid-on select[data-id]{outline:2px dashed #d0f;outline-offset:1px}
#cid-btn{position:fixed;top:calc(5px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:100000;margin:0;padding:3px 12px;font:700 12px/1.3 monospace;border-radius:12px;background:var(--bg,#fff);color:var(--ink,#000);border:1px solid currentColor;opacity:.6}
.cid-on #cid-btn{background:#d0f;color:#fff;border-color:#d0f;opacity:1}`;
  const pode = () => typeof REG !== 'undefined' && !!REG.devAtivo;
  const pref = {
    le: () => { try { return sessionStorage.getItem('tc_codigos') === 'on'; } catch (e) { return false; } },
    grava: on => { try { if (on) sessionStorage.setItem('tc_codigos', 'on'); else sessionStorage.removeItem('tc_codigos'); } catch (e) { /* sem importância */ } },
  };
  const C = {
    on: false,
    ligado: () => C.on && pode(),
    estilo() { try { if (document.getElementById('cid-css')) return; const s = document.createElement('style'); s.id = 'cid-css'; s.textContent = CSS; (document.head || document.body).appendChild(s); } catch (e) { /* sem importância */ } },
    botao() { try { const antigo = document.getElementById('cid-btn'); if (!pode()) { if (antigo) antigo.remove(); return; } if (antigo) return;
      const b = document.createElement('button'); b.id = 'cid-btn'; b.type = 'button'; b.textContent = 'uKey'; b.setAttribute('data-id', 'Comum_Btn_Topo_01'); b.setAttribute('aria-label', 'Mostrar os códigos de interface (uKey)'); b.onclick = () => C.alterna(); document.body.appendChild(b); } catch (e) { /* sem importância */ } },
    aplica() { try { C.estilo(); C.botao(); document.body.classList.toggle('cid-on', C.ligado()); } catch (e) { /* sem importância */ } },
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
