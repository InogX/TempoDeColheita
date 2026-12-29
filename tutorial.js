// ===== FICHA TÉCNICA =====
// tutorial.js: TUTORIAL EM TELAS (Fase 17, etapa 1). Um só nome global: Tutorial. Mostra 11 telas curtas (Anterior / Próximo / Sair) dentro do menu (Menu.tela = 'tutorial'): objetivo, o turno, campos, plantações e níveis, produção/manutenção e o resumo por turno, loja de campos e trava, Governo, Mercado, eventos, eliminação e o que cada um vê, local e online + primeiros passos.
// Os números e nomes vêm das REGRAS e dos DADOS (REG, ASSETS, CARDS, CROP_PRICE), então o texto acompanha o editor sozinho (empréstimo, juros, preços, níveis, trava, eventos...). Não mexe em S, em rede nem em regras: é só tela. Abre por Tutorial.abre('main' | 'local'); "Sair"/"Concluir" voltam ao menu de onde veio (Tutorial.sai).
// Depende de (outros arquivos): menu(), Menu, mb (menu.js); REG, LOAN, EXTRA (estado.js); K, CROPS, CROP_PRICE (config.js); CARDS, ASSETS (cartas.js); moeda, rec, hudDot (pecas-tela.js); cardHTML, nm, price (cartas-visual.js); lojaTam, travaMax (consultas.js). CSS: bloco "16. TUTORIAL" do style.css. Teste: teste_tutorial.js. ETAPA 2 (a fazer): partida guiada.
// ========================

if (typeof cid === 'undefined') var cid = () => ''; // segurança: testes que não carregam o codigos.js (ver codigos.js)
const Tutorial = (() => {
  const T = { origem: 'main', pag: 0 };
  const num = n => `<b>${n}</b>`, pct = n => `${n}%`;
  const ou = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ou ' + l[l.length - 1]; // [1, 2, 3] -> "1, 2 ou 3"
  const ext = n => ['zero', 'um', 'dois', 'três', 'quatro', 'cinco'][n] || String(n);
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
    const campoComum = CARDS.campo.find(c => !c.any), porVagas = cromado => Object.keys(ASSETS.campo).map(v => CARDS.campo.find(c => !!c.any === cromado && c.slots === +v)); // uma carta de cada tamanho, comum e cromada
    const planta = CARDS.plantacao[0], trava = travaMax(), nTipos = campoComum ? campoComum.types.length : 2, tamanhos = ou(Object.keys(ASSETS.campo)), durs = G.map(c => c.dur || 1), dMin = Math.min(...durs), dMax = Math.max(...durs), duracao = dMin === dMax ? `${dMin} rodada${dMin > 1 ? 's' : ''}` : `${dMin} a ${dMax} rodadas`;
    return [
      { t: 'Bem-vindo à fazenda', h: `<p>Em <b>Tempo de Colheita</b> você planta, produz e negocia. Cada jogador recebe um <b>objetivo secreto</b> (botão 🎯 Objetivo): <b>vence quem cumprir o seu primeiro</b>, conferido no <b>fim de cada rodada</b>.</p>
        <p>Se mais de um cumprir na mesma rodada, desempata quem tem mais moedas; depois quem tem menos dívida; depois o estoque que vale mais.</p>
        <p>Cada jogador começa com ${moeda(REG.moedasIniciais)} e nenhum recurso. Os recursos do jogo são: ${icones()}</p>
        ${dica('Atenção à <b>falência</b>: ela elimina o jogador. Veja as telas “Governo” e “Eliminação”.')}` },
      { t: 'Como é um turno', h: `<p>A partida é dividida em <b>rodadas</b>, e em cada rodada todos jogam um turno: no jogo <b>local</b>, um de cada vez; no <b>online</b>, todos ao mesmo tempo. No começo de cada rodada entra um novo <b>Evento Geral</b>, que vale para todos. Para conferir qual está ativo e o que ele faz, basta tocar na barra <b>📅</b> no alto da tela.</p>
        <ol><li><b>Começar o turno</b> (no online começa sozinho, junto com a rodada). Os plantios produzem e a manutenção é paga. A cada ${REG.eventoIndividualCada} rodadas sai também um evento individual. Chegam cartas (${REG.cartasPrimeiroTurno} no primeiro turno, depois ${REG.cartasPorTurno} por turno, até ${REG.maxMao} na mão) e a loja de campos é sorteada.</li>
        <li><b>Jogar.</b> Na ordem que preferir: comprar campos, plantar, melhorar plantios, usar o Governo e o Mercado.</li>
        <li><b>Encerrar o turno.</b> No local, a vez passa ao próximo jogador. No online, você fica <b>Pronto</b> e aguarda os demais; não dá para desfazer, mas o Mercado continua liberado.</li></ol>
        ${dica('No online, quando duas pessoas querem a mesma coisa (uma oferta do Mercado ou o estoque da Feira), leva quem pedir <b>primeiro</b>.')}
        <p>Quando todos terminam, a rodada acaba e é conferido quem cumpriu o objetivo.</p>` },
      { t: 'Campos', h: `<p>Um <b>campo</b> é um terreno com ${tamanhos} <b>vagas</b>, que aceita apenas <b>${ext(nTipos)} tipos de culturas</b> (as bolinhas na carta).</p>
        ${dica(`<b>Campo cromado:</b> aceita <b>qualquer cultura</b> e é <b>imune ao efeito da noite</b>. Em eventos noturnos os campos comuns produzem só ${pct(REG.noturnoPct)}; o cromado segue com a produção completa. Em compensação, custa mais.`)}
        <p class="tut-cap">Campos comuns (${tamanhos} vagas)</p>${cartas(...porVagas(false))}
        <p class="tut-cap">Campos cromados (${tamanhos} vagas)</p>${cartas(...porVagas(true))}
        <p>Preços na loja:</p>${lista(...precosCampo())}
        ${dica('Os campos são comprados na loja de cada jogador (veja a tela “Loja de campos e trava”).')}` },
      { t: 'Plantações e níveis', h: `<p>Uma <b>plantação</b> é uma carta de recurso. Ela fica na <b>mão</b> até ser plantada: toque na carta e depois no campo que a aceita e tem vaga livre.</p>
        ${dica('As cartas chegam à mão <b>sempre no nível 1</b>. Os níveis 2 e 3 só se alcançam <b>melhorando</b> um plantio que já está no campo.')}
        ${cartas({ ...planta, nivel: 1 }, { ...planta, nivel: 2 }, { ...planta, nivel: 3 })}
        <p>Quanto maior o nível, mais a plantação <b>produz</b> — e mais <b>vagas</b> e <b>manutenção</b> ela usa:</p>${tabela()}
        <p><b>Melhorar</b>: abra o campo e toque em Melhorar. Você gasta unidades <b>do mesmo recurso</b> (coluna “Para subir”) e precisa de vagas livres no campo.</p>
        <p>Sem carta? Compre uma plantação nível 1 no Governo por ${moeda(REG.cartaExtra)} (só se a mão não estiver cheia).</p>` },
      { t: 'Produção, manutenção e o resumo', h: `<p>No início do seu turno (no online, no início de cada rodada), cada plantio <b>produz</b> a quantidade do nível e <b>cobra a manutenção</b> em moedas (que vão para o cofre do Governo).</p>
        <p>Você vê isso sempre sob a barra de recursos, no <b>resumo por turno</b>:</p>${exemploResumo()}
        ${lista('Cada linha com um recurso mostra <b>quanto ele rende por turno</b>.', 'A última, com a moeda, é a <b>manutenção total</b> que você paga por turno.', 'O resumo já conta os <b>eventos ativos</b> agora; um recurso apagado (<code>+0</code>) não está rendendo neste momento.')}
        <p>Terminar o turno com <b>saldo de moedas negativo</b> causa <b>falência</b>, e o jogador é eliminado. Antes de comprar campos ou plantar mais, vale conferir o resumo.</p>
        <p>Durante eventos noturnos, os campos <b>comuns</b> produzem só ${pct(REG.noturnoPct)}; os <b>cromados</b> são imunes ao efeito da noite e produzem normalmente.</p>` },
      { t: 'Loja de campos' + (trava ? ' e trava' : ''), h: `<p>Cada jogador tem uma <b>loja própria</b> de ${lojaTam()} campos, sorteada no início do turno e <b>visível só para o dono</b>.</p>
        ${lista(`O preço aparece no botão verde (vermelho = sem moedas). São permitidas até ${num(REG.maxCompraCamposPorTurno)} compras de campo por turno.`, REG.maxCamposPorJogador > 0 ? `Cada jogador pode ter no máximo ${num(REG.maxCamposPorJogador)} campos.` : '', 'A loja é sorteada de novo a cada turno.')}
        ${trava ? dica(`🔒 <b>Trava</b>: um campo bom que ainda não cabe no orçamento pode ser guardado. Ao tocar no cadeado, ele <b>continua na loja no turno seguinte</b> (até ${trava} campo${trava > 1 ? 's' : ''} travado${trava > 1 ? 's' : ''}); os demais são sorteados de novo. Tocar outra vez destrava.`) : ''}` },
      { t: 'Governo', h: `<p>O botão <b>🏛 Acionar Governo</b> (só enquanto o seu turno está aberto) abre as operações com o banco do jogo.</p>
        ${lista(`<b>Empréstimo</b>: recebe ${moeda(REG.emprestimo)} e a dívida sobe ${REG.emprestimo}. A dívida cresce <b>${pct(REG.juros)} por rodada</b> (juros).`, `<b>Pagar</b>: devolve até ${moeda(REG.emprestimo)} da dívida.`, `<b>Vender recursos</b>: o Governo paga ${precoGov()}, preço fixo, e só enquanto tiver moedas no cofre.`, `<b>Carta extra</b>: uma plantação nível 1 por ${moeda(REG.cartaExtra)}.`)}
        ${dica(`<b>Perigo:</b> dívida acima de ${REG.limiteDivida} ou moedas negativas = <b>falência</b> (você é eliminado). Eventos como “Governo paga +100%” e a Feira mudam esses preços por algumas rodadas.`)}` },
      { t: 'Mercado', h: `<p>O botão <b>🤝 Mercado</b> é onde os jogadores negociam entre si — e <b>funciona também fora do seu turno</b> (na vez dos outros ou depois de você ficar Pronto).</p>
        ${lista('<b>Vender recursos</b>: informe a quantidade e o <b>preço por unidade</b>. O recurso fica reservado na oferta e volta ao estoque se a oferta for cancelada. Você pode ter apenas uma oferta ativa para cada recurso.', '<b>Vender cartas</b>: oferecer uma plantação da mão ou um campo, com o preço total.', '<b>Comprar</b>: tocar em Comprar numa oferta de outro jogador. Exige moedas suficientes (e espaço na mão, se for carta).')}
        ${dica('No Governo o preço é fixo; <b>no Mercado o preço é definido por quem vende</b>. Dá para comprar o que falta para melhorar um plantio ou cumprir o objetivo (alguns objetivos pedem negociar).')}
        <p>Eventos podem mexer no Mercado: <b>Taxa do Mercado</b> (parte da venda vai ao Governo), <b>Embargo</b> (fecha o Mercado enquanto durar) e <b>Alta demanda</b> (o Governo compra a oferta mais barata de uma cultura).</p>` },
      { t: 'Eventos', h: `<p><b>Evento geral:</b> a cada rodada é sorteado um, que vale para todos por ${duracao} (a barra 📅 mostra o que está ativo).</p>
        ${lista(`<b>Sorte:</b> ${bons.join(', ')}.`, `<b>Azar:</b> ${ruins.join(', ')}.`)}
        <p><b>Evento individual:</b> a cada ${REG.eventoIndividualCada} rodadas cada jogador sorteia um só seu (ganhar ou perder moedas, campos noturnos, revelar suas informações ou espiar um jogador). Os outros <b>não</b> veem o seu.</p>` },
      { t: 'Eliminação e o que cada um vê', h: `<p>Um jogador é <b>eliminado</b> ao terminar o turno com <b>moedas negativas</b>, ao passar do <b>limite de dívida</b> (${REG.limiteDivida}) ou ao <b>violar a regra do objetivo</b> (alguns têm restrição, como não pegar empréstimos). O <b>último sobrevivente</b> vence. No online, falência e vitória só são resolvidas quando <b>todos</b> terminam a rodada.</p>
        <p>Cada jogador mostra aos outros apenas: o nome, a <b>quantidade de cartas</b> na mão, os campos e as <b>vagas usadas</b>.</p>
        ${dica('<b>Moedas, dívida, estoque, plantios, mão e objetivo ficam escondidos.</b> O registro de ações também: o que foi produzido, plantado ou vendido só aparece para o dono.')}
        <p>Tocar num jogador mostra o que é público dele. Alguns eventos revelam informação: <b>Tudo à vista</b> (todos veem tudo) e <b>Espiar</b> (um jogador vê outro).</p>` },
      { t: 'Local, online e primeiros passos', h: `${lista('<b>Local:</b> um aparelho para todos; antes de cada vez aparece “Passe o dispositivo”. Cada jogador pode ser humano ou <b>bot</b> (fácil ou normal).', '<b>Online:</b> uma pessoa cria a sala e compartilha o <b>código</b> ou o <b>link</b>. Todos jogam ao mesmo tempo, e cada jogador aparece como <b>aguardando...</b> ou <b>Pronto</b>. Depois de encerrar aparece a <b>mesa</b>, e o <b>Mercado</b> e o <b>chat</b> continuam disponíveis. Quem sair é substituído por um bot; quem cair também, depois de um tempo, e volta pelo mesmo navegador. Se alguém ficar parado, o anfitrião pode tocar no jogador e passar a vaga a um bot; a pessoa retoma em <b>Voltar a jogar</b>.')}
        <p><b>Para começar:</b></p>
        <ol><li>Abrir o 🎯 <b>Objetivo</b> e ler a meta.</li><li><b>Começar o turno</b> e comprar um campo ao alcance das moedas.</li><li><b>Plantar</b> uma carta nele e conferir o <b>resumo por turno</b>.</li><li>Experimentar o <b>Mercado</b>: oferecer um recurso por um preço melhor que o do Governo.</li><li><b>Encerrar o turno.</b></li></ol>
        ${dica('Bom jogo! Estas telas ficam sempre em <b>Como jogar</b>, no menu principal. Para praticar com acompanhamento, o botão <b>Tutorial</b> (no Jogar Local) abre uma partida guiada.')}
        ${typeof Guia !== 'undefined' ? mb('🎓 Praticar numa partida guiada', 'Guia.inicia()', '', 'Comum_Btn_Tutorial_05') : ''}` }
    ];
  };

  Object.assign(T, {
    paginas,
    abre(origem) { T.origem = origem || 'main'; T.pag = 0; Menu.ir('tutorial'); }, // abre o tutorial (origem = menu para onde "Sair" volta)
    sai() { Menu.ir(T.origem); },
    vai(d) { T.pag = Math.max(0, Math.min(paginas().length - 1, T.pag + d)); menu(); if (typeof window !== 'undefined' && window.scrollTo) try { window.scrollTo(0, 0); } catch (e) { /* sem importância */ } },
    tela() { const P = paginas(), n = P.length, i = Math.max(0, Math.min(n - 1, T.pag)), p = P[i];
      return `<div class="tut"><p class="tut-p"${cid('Comum_Txt_Tutorial_01')}>Tutorial · ${i + 1} de ${n}</p><div class="tut-bar"><i style="width:${Math.round(100 * (i + 1) / n)}%"></i></div><h2${cid('Comum_Txt_Tutorial_02')}>${p.t}</h2><div class="tut-b"${cid('Comum_Lst_Tutorial_01')}>${p.h}</div>
        <div class="tut-nav">${i ? mb('◀ Anterior', 'Tutorial.vai(-1)', 'sec', 'Comum_Btn_Tutorial_01') : ''}${i < n - 1 ? mb('Próximo ▶', 'Tutorial.vai(1)', '', 'Comum_Btn_Tutorial_02') : mb('Concluir ✔', 'Tutorial.sai()', '', 'Comum_Btn_Tutorial_03')}</div>${mb('Sair do tutorial', 'Tutorial.sai()', 'sec', 'Comum_Btn_Tutorial_04')}</div>`; }
  });
  return T;
})();
