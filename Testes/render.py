import sys, json
from playwright.sync_api import sync_playwright
MEDE = """() => {
  const r = e => e.getBoundingClientRect(), out = {};
  const cena = document.querySelector('.ms-cena'), mesa = document.querySelector('.ms-mesa'), comp = document.querySelector('.ms-compra'), barra = document.querySelector('.ms-barra');
  if (!cena) return { erro: 'sem mesa' };
  const c = r(comp), b = r(barra), m = r(mesa);
  out.barraCortada = b.bottom > c.bottom + 1 || b.top < c.top - 1 || b.right > c.right + 1;
  out.compraEstoura = comp.scrollHeight > comp.clientHeight + 1;
  out.mesaCortada = [...document.querySelectorAll('.ms-zona,.ms-compra,.ms-baralho')].filter(e => { const x = r(e); return x.bottom > m.bottom + 1 || x.top < m.top - 1 || x.right > m.right + 1 || x.left < m.left - 1; }).length;
  out.zonaEstoura = [...document.querySelectorAll('.ms-zona')].filter(z => z.scrollHeight > z.clientHeight + 1).length;
  out.zonasSobrepostas = (() => { const zs = [...document.querySelectorAll('.ms-zona')].map(r); let n = 0; for (let i = 0; i < zs.length; i++) for (let j = i + 1; j < zs.length; j++) { const a = zs[i], d = zs[j]; if (a.left < d.right - 2 && d.left < a.right - 2 && a.top < d.bottom - 2 && d.top < a.bottom - 2) n++; } return n; })();
  const vw = innerWidth, vh = innerHeight; out.foraDaTela = [...document.querySelectorAll('.ms-zona,.ms-barra button')].filter(e => { const x = r(e); return x.right > vw + 1 || x.bottom > vh + 1 || x.left < -1 || x.top < -1; }).length;
  out.menorFonte = Math.min(...[...document.querySelectorAll('.ms-zona b,.ms-barra button,.ms-ft,.ms-st')].map(e => parseFloat(getComputedStyle(e).fontSize)));
  out.palco = [Math.round(m.width), Math.round(m.height)]; out.lojaCartas = document.querySelectorAll('.ms-cp').length;
  return out; }"""
def roda(casos, prefixo='vis'):
    res = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        for (w, h, n, campos, mao, nome) in casos:
            pg = b.new_page(viewport={'width': w, 'height': h}); pg.goto('file:///home/claude/vis/mesa_visual.html')
            pg.evaluate(f"monta({n}, {json.dumps(campos)}, {mao})"); pg.wait_for_timeout(250)
            m = pg.evaluate(MEDE); m['caso'] = nome; m['viewport'] = f'{w}x{h}'; m['n'] = n; res.append(m)
            pg.screenshot(path=f'/tmp/{prefixo}_{nome}.png'); pg.close()
        b.close()
    return res
if __name__ == '__main__':
    casos = [(1600, 800, 4, 5, 5, 'pc_1600x800_4j'), (1920, 950, 6, 6, 5, 'pc_1920x950_6j'), (1366, 600, 4, 5, 5, 'pc_1366x600_4j'),
             (844, 390, 4, 5, 5, 'cel_deitado_4j'), (390, 844, 4, 5, 5, 'cel_em_pe_4j')]
    for m in roda(casos): print(json.dumps(m, ensure_ascii=False))
