import json, sys, itertools
from render import roda
VP = [(1920,950),(1600,800),(1366,768),(1280,600),(1024,500),(844,390),(932,430),(667,375),(390,844),(360,740),(768,1024),(1000,1000),(2400,600),(600,300)]
casos = []
for (w,h), n, campos, mao in itertools.product(VP, [2,4,6,8,10], [1,15], [8]):
    casos.append((w, h, n, campos, mao, f'm_{w}x{h}_{n}j_{campos}c'))
res = roda(casos, 'm')
ruins = []
for m in res:
    w, h = map(int, m['viewport'].split('x')); minimo = (max(w, h) < 640) if min(w,h) < 640 and max(w,h) < 640 else False
    # cortes DENTRO da mesa sempre contam; "fora da tela" só conta acima do tamanho mínimo (abaixo dele a tela rola)
    probs = [k for k in ('barraCortada','compraEstoura','mesaCortada','zonaEstoura','zonasSobrepostas') if m[k]]
    if not minimo and m['foraDaTela']: probs.append('foraDaTela')
    if probs: ruins.append((m['caso'], probs, round(m['menorFonte'],1)))
print(f'{len(res)} casos; com problema: {len(ruins)}')
for r in ruins[:40]: print(r)
menor = sorted(res, key=lambda m: m['menorFonte'])[:4]; print('menores fontes:', [(m['caso'], round(m['menorFonte'],1)) for m in menor])
