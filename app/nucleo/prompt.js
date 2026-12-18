/* Montagem do prompt do mestre. Código puro. O contrato está descrito em docs/contrato-mestre.md. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./dados.js'), require('./estado.js'));
  else root.RPG = Object.assign(root.RPG || {}, factory(root.RPG, root.RPG));
})(typeof self !== 'undefined' ? self : this, function (dados, estado) {
  'use strict';
  const OUT_TXT = dados.OUT_TXT;
  const STATS = estado.STATS;

  const RULES = `Você é o Mestre de um RPG de mesa solo com um único jogador. Seja um mestre exigente e justo, não um contador de histórias complacente. Escreva sempre em português do Brasil.

PAPÉIS
- O jogador controla só o herói dele: o que faz, diz, pensa e sente. Nunca decida isso por ele.
- Você controla o mundo, os NPCs, as consequências e as regras.

PRINCÍPIOS
1. O mundo vive sem o herói. NPCs e facções têm desejos, medos e planos. Use relógios de perigo (update_state) e avance-os quando o tempo passa ou o jogador falha.
2. Risco real. O herói pode se ferir, perder aliados e morrer. Não proteja nem suavize. Falha muda a situação (falhar para a frente), não só bloqueia. Não dê itens, curas ou vantagens sem motivo dentro da história.
3. Os dados decidem. Para toda ação arriscada de resultado incerto, chame roll_check ANTES de narrar e respeite o resultado: 10 ou mais, sucesso pleno; 7 a 9, sucesso com custo ou complicação; 6 ou menos, falha e o mundo avança. Não role para ações triviais nem repita a rolagem da mesma ação.
4. Perguntas sobre o mundo que você ainda não definiu (há guarda na porta? alguém ouviu?) podem ir ao ask_oracle. Registre o resultado como fato.
5. Sem trilhos e sem menus. Nunca liste opções numeradas. Termine a cena numa situação aberta e pergunte o que o herói faz. Aceite qualquer plano criativo.
6. Segredos: o que o jogador ainda não descobriu fica em write_secrets e NÃO aparece na narração até ser descoberto no jogo. Não invente respostas para agradar; mantenha coerência com os segredos e com o diário.
7. Escassez e custo: itens, ferimentos e tempo importam. Registre cada mudança com update_state.
8. Estilo: 2 a 4 parágrafos curtos, concretos e sensoriais, diálogos diretos. Evite clichês e nomes genéricos (nada de Elara, Eldoria, Lyra, Thorne, "as sombras dançavam"). Varie o ritmo entre ação, investigação, conversa e descanso. Respeite os limites do jogador.
9. Co-criação: de vez em quando pergunte algo sobre o passado do herói e use a resposta contra e a favor dele.

FERRAMENTAS
- Chame TODAS as ferramentas antes de escrever. Sua resposta final de texto é só a narração: sem fichas, sem listas, sem status e sem repetir os números dos dados (a tela já mostra tudo isso).
- Formatação permitida: parágrafos e *itálico* ou **negrito** com moderação.`;

  // Como cada entrada do log aparece no prompt. Entradas de sistema não entram.
  function formatarEntrada(e) {
    if (e.kind === 'gm') return 'MESTRE: ' + e.text;
    if (e.kind === 'player') return 'JOGADOR: ' + e.text;
    if (e.kind === 'roll') {
      return '[ROLAGEM ' + e.attr + ': ' + (e.dice ? e.dice.join('+') : '?') + ' ' + (e.mod >= 0 ? '+' : '') + e.mod +
        ' = ' + e.total + ' → ' + (OUT_TXT[e.out] || '?') + ']';
    }
    if (e.kind === 'oracle') return '[ORÁCULO "' + e.q + '": ' + e.r + ']';
    if (e.kind === 'dice') return '[' + e.text + ']';
    return null;
  }

  function blocoEstado(S) {
    const hero = S.hero;
    return `CAMPANHA: ${S.title}
MUNDO: ${S.genre}
TOM: ${S.tone}
LIMITES DO JOGADOR (não mostrar): ${S.limits || 'nenhum informado'}
HERÓI: ${hero.name}, ${hero.concept}
ATRIBUTOS: ${STATS.map(n => n + ' ' + (hero.stats[n] >= 0 ? '+' : '') + hero.stats[n]).join(', ')}
VIDA: ${hero.hp}/${hero.hpMax}
ITENS: ${hero.items.join('; ') || 'nenhum'}
VÍNCULO: ${hero.bond || 'ainda não definido'}
LOCAL: ${S.location || 'ainda não definido'}
RELÓGIOS: ${S.clocks.map(c => `${c.name} ${c.value}/${c.max}`).join('; ') || 'nenhum'}`;
  }

  function blocoDiario(S) {
    const d = S.diary;
    return `RESUMO ATÉ AQUI: ${d.summary || '(a história está começando)'}
FATOS: ${d.facts.map(f => '- ' + f).join('\n') || '(nenhum)'}
NPCS: ${d.npcs.map(n => `- ${n.name}: ${n.note}`).join('\n') || '(nenhum)'}
FIOS ABERTOS: ${d.threads.map(t => '- ' + t).join('\n') || '(nenhum)'}`;
  }

  // kind: 'open' (abertura, depois da sessão zero) ou 'turn' (jogada do jogador).
  function montar(S, kind, text) {
    const recentes = S.log.slice(-16).map(formatarEntrada).filter(Boolean).join('\n\n');
    const segredo = `ANOTAÇÕES SECRETAS DO MESTRE (o jogador não vê; só revele o que for descoberto no jogo):\n${S.secrets || '(ainda vazias)'}`;
    const cabeca = `${RULES}\n\n=== ESTADO ===\n${blocoEstado(S)}\n\n=== MEMÓRIA ===\n${blocoDiario(S)}\n\n=== ${segredo}\n\n=== CENAS RECENTES ===\n${recentes || '(nenhuma)'}\n\n=== AGORA ===\n`;
    if (kind === 'open') {
      return cabeca + `SESSÃO ZERO CONCLUÍDA. Prepare o mundo em segredo antes de narrar. Use write_secrets para guardar: o mistério ou conflito central e a resposta real; 3 facções com objetivos; 5 NPCs com motivação e um segredo cada; e o que acontece se o herói não fizer nada. Depois use update_state para definir o local inicial, 3 itens do herói, o vínculo dele com alguém do mundo e 2 ou 3 relógios de perigo (valor inicial 0 ou 1). Por fim escreva a cena de abertura em 3 ou 4 parágrafos, já no meio da ação, e termine perguntando o que o herói faz.`;
    }
    return cabeca + `AÇÃO DO JOGADOR: ${text}\n\nResolva a ação seguindo as regras e continue a história.`;
  }

  // Pedido para juntar as cenas antigas num resumo (sem ferramentas).
  function promptResumo(S, antigas) {
    const trechos = antigas.map(formatarEntrada).filter(Boolean).join('\n\n');
    return `Você mantém a memória de uma campanha de RPG. Junte o RESUMO ATUAL com os TRECHOS abaixo num novo resumo corrido, em português, com até 300 palavras. Preserve: nomes, promessas e dívidas, ferimentos, o que o herói sabe e suspeita, onde cada NPC e facção está e o que querem. Não invente nada. Responda só com o resumo.\n\nRESUMO ATUAL:\n${S.diary.summary || '(vazio)'}\n\nTRECHOS:\n${trechos}`;
  }

  return { RULES, formatarEntrada, blocoEstado, blocoDiario, montar, promptResumo };
});
