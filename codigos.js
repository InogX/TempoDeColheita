// ===== FICHA TÉCNICA =====
// codigos.js: CÓDIGOS DE INTERFACE (debug). Convenção: Modo_Tipo_Contexto_NN (ex.: Comum_Btn_Menu_01, Online_Btn_RegistroMesa_01). Lista completa: CODIGOS_INTERFACE.md. Teste: teste_codigos.js.
// cid(codigo[, uid]) devolve o ATRIBUTO ` data-id="codigo"` (e, se houver uid, ` data-uid="uid"`) para entrar DENTRO do template, logo depois do onclick/id (nunca antes: testes e o DOM falso leem `<button onclick=` e `id="..."`). Não muda o que aparece na tela.
//   Elemento repetido (carta da mão, aba de jogador, oferta do Mercado): UM código por TIPO de elemento; o que identifica a instância vai em `uid` (posição ou chave do jogo, nunca texto vindo da rede).
// Codigos = modo "ver códigos" (só quando REG.devAtivo): contorna tudo que tem data-id; tocar/clicar num elemento NÃO executa a ação: mostra o código (e os das janelas/áreas ao redor) numa faixa no topo e copia o código. Liga/desliga: Configurações (Jogar Local) ou Alt+Shift+K. A preferência fica em localStorage (tc_codigos).
// Carrega logo depois do config.js (antes de menu.js, que usa cid ao carregar). Os outros arquivos têm uma linha de segurança (`if (typeof cid === 'undefined') var cid = () => ''`) para os testes que não carregam este arquivo.
// ========================

function cid(cod, uid) {
  if (!cod) return '';
  return ` data-id="${cod}"` + (uid === undefined || uid === null ? '' : ` data-uid="${String(uid).replace(/[^\w.-]/g, '')}"`);
}

const Codigos = (() => {
  const CSS = `.cid-on [data-id]{outline:2px dashed #d0f;outline-offset:-2px;cursor:help}
#cid-faixa{position:fixed;left:6px;right:6px;top:calc(6px + env(safe-area-inset-top,0px));z-index:100000;background:#111;color:#fff;font:14px/1.35 monospace;padding:8px 10px;border-radius:6px;word-break:break-all;box-shadow:0 2px 8px rgba(0,0,0,.5)}
#cid-faixa small{display:block;opacity:.75}`;
  const pode = () => typeof REG !== 'undefined' && !!REG.devAtivo;
  const lePref = () => { try { return localStorage.getItem('tc_codigos') === 'on'; } catch (e) { return false; } };
  const C = {
    on: false, t: null,
    ligado: () => C.on && pode(),
    aplica() { try { document.body.classList.toggle('cid-on', C.ligado()); } catch (e) { /* sem importância */ }
      if (!C.ligado()) C.esconde(); },
    alterna() { if (!pode()) return false; C.on = !C.on; try { localStorage.setItem('tc_codigos', C.on ? 'on' : 'off'); } catch (e) { /* sem importância */ } C.estilo(); C.aplica(); return C.on; },
    estilo() { try { if (document.getElementById('cid-css')) return; const s = document.createElement('style'); s.id = 'cid-css'; s.textContent = CSS; (document.head || document.body).appendChild(s); } catch (e) { /* sem importância */ } },
    esconde() { try { const f = document.getElementById('cid-faixa'); if (f) f.remove(); } catch (e) { /* sem importância */ } },
    // código do elemento tocado + os das áreas ao redor (até 3), o primeiro é o que se copia
    cadeia(el) { const r = []; for (let e = el; e && e.getAttribute && r.length < 4; e = e.parentElement) { const c = e.getAttribute('data-id'); if (c) r.push(c + (e.getAttribute('data-uid') != null ? ' [uid ' + e.getAttribute('data-uid') + ']' : '')); } return r; },
    mostra(el) { const ch = C.cadeia(el); if (!ch.length) return; C.esconde();
      const f = document.createElement('div'); f.id = 'cid-faixa'; f.innerHTML = `<b>${ch[0]}</b>${ch.length > 1 ? '<small>dentro de: ' + ch.slice(1).join(' › ') + '</small>' : ''}<small>copiado (toque em outro item ou desligue em Configurações)</small>`; document.body.appendChild(f);
      try { navigator.clipboard.writeText(ch[0].replace(/ \[uid .*$/, '')); } catch (e) { /* sem permissão: o código fica na faixa */ }
      clearTimeout(C.t); C.t = setTimeout(C.esconde, 6000); },
  };
  C.on = lePref();
  try {
    if (typeof document !== 'undefined' && document.addEventListener) {
      // captura: roda antes dos onclick; no modo "ver códigos" o toque só mostra o código
      document.addEventListener('click', e => { if (!C.ligado()) return; const t = e.target && e.target.closest ? e.target.closest('[data-id]') : null; if (!t) return; e.preventDefault(); e.stopPropagation(); C.mostra(t); }, true);
      document.addEventListener('keydown', e => { if (e.altKey && e.shiftKey && (e.key === 'K' || e.key === 'k')) { C.alterna(); } });
      C.estilo(); C.aplica();
    }
  } catch (e) { /* sem DOM completo (testes) */ }
  return C;
})();
