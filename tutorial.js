// ===== FICHA TÉCNICA =====
// tutorial.js: TUTORIAL EM TELAS (Fase 17, etapa 1). Um só nome global: Tutorial. Mostra 11 telas curtas (Anterior / Próximo / Sair) dentro do menu (Menu.tela = 'tutorial'): objetivo, o turno, campos, plantações e níveis, produção/manutenção e o resumo por turno, loja de campos e trava, Governo, Mercado, eventos, eliminação e o que cada um vê, local e online + primeiros passos.
// Os números e nomes vêm das REGRAS e dos DADOS (REG, ASSETS, CARDS, CROP_PRICE), então o texto acompanha o editor sozinho (empréstimo, juros, preços, níveis, trava, eventos...). Não mexe em S, em rede nem em regras: é só tela. Abre por Tutorial.abre('main' | 'local'); "Sair"/"Concluir" voltam ao menu de onde veio (Tutorial.sai).
// Depende de (outros arquivos): menu(), Menu, mb (menu.js); REG, LOAN, EXTRA (estado.js); K, CROPS, CROP_PRICE (config.js); CARDS, ASSETS (cartas.js); moeda, rec, hudDot (pecas-tela.js); cardHTML, nm, price (cartas-visual.js); lojaTam, travaMax (consultas.js). CSS: bloco "16. TUTORIAL" do style.css. Teste: teste_tutorial.js. ETAPA 2 (a fazer): partida guiada.
// ========================

const Tutorial = (() => {
  const T = { origem: 'main', pag: 0 };
  const num = n => `<b>${n}</b>`, pct = n => `${n}%`;
  const dica = h => `<div class="tut-dica">${h}</div>`;
  const lista = (...li) => `<ul>${li.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul>`;
  const cartas = (...cs) => `<div class="tut-cards">${cs.filter(Boolean).map(c => cardHTML(c)).join('')}</div>`;
  const icones = () => K.map(k => hudDot(ASSETS.cultura[k], CROPS[k].slice(0, 2), 'ic')).join(' ');
  const precoGov = () => { const p = K.map(k => CROP_PRICE[k]); return p.every(x => x === p[0]) ? `${moeda(p[0])} por unidade` : K.map(k => `${CROPS[k]}: ${moeda(CROP_PRICE[k])}`).join(', '); };
  const tabela = () => { const L = ASSETS.niveis, ns = Object.keys(L);
    return `<div class="tut-tw"><table class="tut-t"><tr><th>Nível</th><th>Vagas</th><th>Produz por turno</th><th>Manutenção por turno</th><th>Para subir</th></tr>${ns.map(n => `<tr><td>${n}</td><td>${L[n].espacos}</td><td>+${L[n].producao}</td><td>${L[n].manut}</td><td>${L[n].evolucao ? L[n].evolucao + ' un.' : '—'}</td></tr>`).join('')}</table></div>`; };
  const precosCampo = () => Object.keys(ASSETS.campo).map(s => `${s} vaga${s > 1 ? 's' : ''}: ${moeda(ASSETS.campo[s].preco)} (cromado: ${moeda(ASSETS.campo[s].precoCromada)})`);
  const exemploResumo = () => { const a = K[0], b = K[1] || K[0], d = k => hudDot(ASSETS.cultura[k], CROPS[k].slice(0, 2), 'ic');
    return `<div class="fx">${[a, b].map((k, i) => `<span>${d(k)}+${[20, 50][i]}/turno</span>`).join('')}<span>${hudDot(ASSETS.ouro, '$', 'ic')}-30/turno</span></div>`; };

  const paginas = () => {
    const G = CARDS.geral, bons = G.filter(c => !c.azar && !/^Azar/.test(c.id)).map(nm), ruins = G.filter(c => c.azar || /^Azar/.test(c.id)).map(nm);
    const campoComum = CARDS.campo.find(c => !c.any && c.slots === 1), campoGrande = CARDS.campo.find(c => !c.any && c.slots === Math.max(...CARDS.campo.filter(x => !x.any).map(x => x.slots))), campoCromado = CARDS.campo.find(c => c.any);
    const planta = CARDS.plantacao[0], trava = travaMax(), nTipos = campoComum ? campoComum.types.length : 2, tamanhos = Object.keys(ASSETS.campo).join(', '), durs = G.map(c => c.dur || 1), dMin = Math.min(...durs), dMax = Math.max(...durs), duracao = dMin === dMax ? `${dMin} rodada${dMin > 1 ? 's' : ''}` : `${dMin} a ${dMax} rodadas`;
    return [
      { t: 'Bem-vindo à fazenda', h: `<p>Em <b>Tempo de Colheita</b> você planta, produz e negocia. Cada jogador recebe um <b>objetivo secreto</b> (botão 🎯 Objetivo): <b>vence quem cumprir o seu primeiro</b>, conferido no <b>fim de cada rodada</b>.</p>
        <p>Se mais de um cumprir na mesma rodada, desempata quem tem mais moedas; depois quem tem menos dívida; depois o estoque que vale mais.</p>
        <p>Você começa com ${moeda(REG.moedasIniciais)} e sem recursos. Os recursos do jogo são: ${icones()}</p>
        ${dica('Mas cuidado: <b>quebrar tira você do jogo</b>. Veja as telas “Governo” e “Eliminação”.')}` },
      { t: 'Como é um turno', h: `<ol><li>Toque em <b>Começar meu turno</b>. Seus plantios <b>produzem</b> e você <b>paga a manutenção</b>; a cada ${REG.eventoIndividualCada} rodadas você sorteia um <b>evento individual</b>; você recebe cartas (${REG.cartasPrimeiroTurno} no primeiro turno, depois ${REG.cartasPorTurno} por turno, até ${REG.maxMao} na mão) e a sua <b>loja de campos</b> é sorteada.</li>
        <li>Faça o que quiser, na ordem que quiser: <b>comprar campos</b>, <b>plantar</b>, <b>melhorar</b> plantios, usar o <b>Governo</b> e o <b>Mercado</b>.</li>
        <li>Toque em <b>Encerrar turno</b>. A vez passa para o próximo.</li></ol>
        <p>Quando todos jogam, a rodada acaba: é aí que se confere quem cumpriu o objetivo e entra um novo evento geral.</p>` },
      { t: 'Campos', h: `<p>Um <b>campo</b> é um terreno com ${tamanhos} <b>vagas</b> (conforme o tamanho). Cada campo aceita só <b>${nTipos} culturas</b> (as bolinhas na carta); o campo <b>cromado</b> aceita <b>qualquer</b> cultura.</p>
        ${cartas(campoComum, campoGrande, campoCromado)}
        <p>Preços na loja:</p>${lista(...precosCampo())}
        ${dica('Os campos são comprados na <b>sua loja</b> (veja a tela “Loja de campos e trava”). Um campo comum rende menos à noite; o cromado não é afetado.')}` },
      { t: 'Plantações e níveis', h: `<p>Uma <b>plantação</b> é uma carta de recurso. Ela fica na sua <b>mão</b> até você plantá-la: toque na carta e depois no campo que a aceita e tem vaga livre.</p>
        ${cartas({ ...planta, nivel: 1 }, { ...planta, nivel: 2 }, { ...planta, nivel: 3 })}
        <p>Quanto maior o nível, mais a plantação <b>produz</b> — e mais <b>vagas</b> e <b>manutenção</b> ela usa:</p>${tabela()}
        <p><b>Melhorar</b>: abra o campo e toque em Melhorar. Você gasta unidades <b>do mesmo recurso</b> (coluna “Para subir”) e precisa de vagas livres no campo.</p>
        <p>Sem carta? Compre uma plantação nível 1 no Governo por ${moeda(REG.cartaExtra)} (só se a mão não estiver cheia).</p>` },
      { t: 'Produção, manutenção e o resumo', h: `<p>No início do seu turno, cada plantio <b>produz</b> a quantidade do nível e <b>cobra a manutenção</b> em moedas (que vão para o cofre do Governo).</p>
        <p>Você vê isso sempre sob a barra de recursos, no <b>resumo por turno</b>:</p>${exemploResumo()}
        ${lista('Cada linha com um recurso mostra <b>quanto ele rende por turno</b>.', 'A última, com a moeda, é a <b>manutenção total</b> que você paga por turno.', 'O resumo já conta os <b>eventos ativos</b> agora; um recurso apagado (<code>+0</code>) não está rendendo neste momento.')}
        <p>Se o saldo de moedas ficar negativo, você quebra. Confira o resumo antes de comprar campos ou plantar mais.</p>
        <p>À noite (alguns eventos), os campos <b>comuns</b> produzem só ${pct(REG.noturnoPct)}; os cromados não.</p>` },
      { t: 'Loja de campos' + (trava ? ' e trava' : ''), h: `<p>Cada jogador tem a <b>sua própria loja</b> de ${lojaTam()} campos, sorteada no início do turno. <b>Só você a vê.</b></p>
        ${lista(`O preço aparece no botão verde (vermelho = sem moedas). Você pode comprar até ${num(REG.maxCompraCamposPorTurno)} campos por turno.`, REG.maxCamposPorJogador > 0 ? `Cada jogador pode ter no máximo ${num(REG.maxCamposPorJogador)} campos.` : '', 'A cada turno a loja é sorteada de novo.')}
        ${trava ? dica(`🔒 <b>Trava</b>: se há um campo bom que você não pode pagar ainda, toque no cadeado. Ele <b>continua na sua loja no próximo turno</b> (você pode travar até ${trava}). Os outros campos são sorteados de novo. Toque de novo para destravar.`) : ''}` },
      { t: 'Governo', h: `<p>O botão <b>🏛 Acionar Governo</b> (só na sua vez) abre as operações com o banco do jogo.</p>
        ${lista(`<b>Empréstimo</b>: recebe ${moeda(REG.emprestimo)} e a dívida sobe ${REG.emprestimo}. A dívida cresce <b>${pct(REG.juros)} por rodada</b> (juros).`, `<b>Pagar</b>: devolve até ${moeda(REG.emprestimo)} da dívida.`, `<b>Vender recursos</b>: o Governo paga ${precoGov()}, preço fixo, e só enquanto tiver moedas no cofre.`, `<b>Carta extra</b>: uma plantação nível 1 por ${moeda(REG.cartaExtra)}.`)}
        ${dica(`<b>Perigo:</b> dívida acima de ${REG.limiteDivida} ou moedas negativas = <b>falência</b> (você é eliminado). Eventos como “Governo paga +100%” e a Feira mudam esses preços por algumas rodadas.`)}` },
      { t: 'Mercado', h: `<p>O botão <b>🤝 Mercado</b> é onde os jogadores negociam entre si — e <b>funciona também na vez dos outros</b>.</p>
        ${lista('<b>Vender recursos</b>: informe a quantidade e o <b>preço por unidade</b>. O recurso fica reservado na oferta e volta para você se você cancelar. Uma oferta por recurso.', '<b>Vender cartas</b>: ofereça uma plantação da sua mão ou um campo, com o preço total.', '<b>Comprar</b>: toque em Comprar numa oferta de outro jogador. Você precisa das moedas (e de espaço na mão, se for carta).')}
        ${dica('No Governo o preço é fixo; <b>no Mercado você escolhe o preço</b> e pode comprar o que falta para melhorar um plantio ou cumprir o seu objetivo (alguns objetivos pedem negociar).')}
        <p>Eventos podem mexer no Mercado: <b>Taxa do Mercado</b> (parte da venda vai ao Governo), <b>Embargo</b> (fecha o Mercado enquanto durar) e <b>Alta demanda</b> (o Governo compra a oferta mais barata de uma cultura).</p>` },
      { t: 'Eventos', h: `<p><b>Evento geral:</b> a cada rodada é sorteado um, que vale para todos por ${duracao} (a barra 📅 mostra o que está ativo).</p>
        ${lista(`<b>Sorte:</b> ${bons.join(', ')}.`, `<b>Azar:</b> ${ruins.join(', ')}.`)}
        <p><b>Evento individual:</b> a cada ${REG.eventoIndividualCada} rodadas cada jogador sorteia um só seu (ganhar ou perder moedas, campos noturnos, revelar suas informações ou espiar um jogador). Os outros <b>não</b> veem o seu.</p>` },
      { t: 'Eliminação e o que cada um vê', h: `<p>Você é <b>eliminado</b> se: ficar com <b>moedas negativas</b>, passar do <b>limite de dívida</b> (${REG.limiteDivida}) ou <b>violar a regra do seu objetivo</b> (alguns têm restrição, como não pegar empréstimos). O <b>último sobrevivente</b> vence.</p>
        <p>O que os outros veem de você: seu nome, <b>quantas cartas</b> tem na mão, seus campos e <b>quantas vagas</b> estão usadas.</p>
        ${dica('<b>Moedas, dívida, estoque, plantios, mão e objetivo ficam escondidos.</b> O registro de ações também: o que você produziu, plantou ou vendeu só aparece para você.')}
        <p>Toque num jogador para ver o que é público dele. Alguns eventos revelam informação: <b>Tudo à vista</b> (todos veem tudo) e <b>Espiar</b> (você vê um jogador).</p>` },
      { t: 'Local, online e primeiros passos', h: `${lista('<b>Local:</b> um aparelho para todos; antes de cada vez aparece “Passe o dispositivo”. Cada jogador pode ser humano ou <b>bot</b> (fácil ou normal).', '<b>Online:</b> uma pessoa cria a sala e passa o <b>código</b> ou o <b>link</b>. Fora da sua vez você vê a <b>mesa</b>, e o <b>Mercado</b> e o <b>chat</b> continuam disponíveis. Se você cair, volte pelo mesmo navegador; se sair, um bot assume a sua vaga.')}
        <p><b>Para começar:</b></p>
        <ol><li>Abra o 🎯 <b>Objetivo</b> e leia o que você precisa fazer.</li><li><b>Comece o turno</b> e compre um campo que você consiga pagar.</li><li><b>Plante</b> uma carta nele e veja o <b>resumo por turno</b>.</li><li>Experimente o <b>Mercado</b>: ofereça um recurso por um preço melhor que o do Governo.</li><li><b>Encerre o turno.</b></li></ol>
        ${dica('Bom jogo! Você pode rever o tutorial quando quiser, pelo menu.')}` }
    ];
  };

  Object.assign(T, {
    paginas,
    abre(origem) { T.origem = origem || 'main'; T.pag = 0; Menu.ir('tutorial'); }, // abre o tutorial (origem = menu para onde "Sair" volta)
    sai() { Menu.ir(T.origem); },
    vai(d) { T.pag = Math.max(0, Math.min(paginas().length - 1, T.pag + d)); menu(); if (typeof window !== 'undefined' && window.scrollTo) try { window.scrollTo(0, 0); } catch (e) { /* sem importância */ } },
    tela() { const P = paginas(), n = P.length, i = Math.max(0, Math.min(n - 1, T.pag)), p = P[i];
      return `<div class="tut"><p class="tut-p">Tutorial · ${i + 1} de ${n}</p><div class="tut-bar"><i style="width:${Math.round(100 * (i + 1) / n)}%"></i></div><h2>${p.t}</h2><div class="tut-b">${p.h}</div>
        <div class="tut-nav">${i ? mb('◀ Anterior', 'Tutorial.vai(-1)', 'sec') : ''}${i < n - 1 ? mb('Próximo ▶', 'Tutorial.vai(1)') : mb('Concluir ✔', 'Tutorial.sai()')}</div>${mb('Sair do tutorial', 'Tutorial.sai()', 'sec')}</div>`; }
  });
  return T;
})();
