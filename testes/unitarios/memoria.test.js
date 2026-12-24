'use strict';
// Correções de memória para campanhas longas (docs/plano.md, etapas C1 em diante).
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../app/engine.js');

const nova = (genre = 'heroica', o = {}) => E.newCampaign({ title: 'T', genre: 'Mundo', tone: 'Sombrio', name: 'Odair', concept: 'radialista', top: 'Mente', second: 'Lábia',
  created: 1, rev: 0, rules: E.rulesFor(genre), ...o });
const lotar = S => { for (let k = 0; k < E.LIMITS.facts; k++) E.applyUpdate(S, { fact: 'fato ' + k }); assert.equal(S.diary.facts.length, E.LIMITS.facts); };
const tem = (S, re) => S.diary.facts.some(f => re.test(f.text));

test('C1: fatos do motor são guardados mesmo com a lista de fatos cheia', () => {
  const S = nova('heroica'); lotar(S);
  E.applyUpdate(S, { mission: { goal: 'Sobreviver até as 19h' } });
  E.applyUpdate(S, { complete_mission: S.hero.missions[0].id, mission_xp: 1 });
  assert.ok(tem(S, /^Missão cumprida: Sobreviver até as 19h\.$/), 'missão cumprida');
  E.applyUpdate(S, { mission: { goal: 'Pagar a Dona Cida' } });
  E.applyUpdate(S, { fail_mission: S.hero.missions[0].id });
  assert.ok(tem(S, /^Missão falhou: Pagar a Dona Cida\.$/), 'missão falhou');
  E.applyUpdate(S, { clock: { name: 'Cobrança', value: 0, max: 2 } });
  E.applyUpdate(S, { clock: { id: S.clocks.at(-1).id, value: 2 } });
  assert.ok(tem(S, /Cobrança/), 'relógio completo');

  const M = nova('noir'); lotar(M);
  E.applyUpdate(M, { milestone: 'Desmascarou o delegado' }); assert.ok(tem(M, /^Marco: Desmascarou o delegado\.$/), 'marco');
  M.hero.hp = 0; E.lastChance(M, [4, 4], 'hp'); assert.ok(tem(M, /^Última chance de Odair/), 'última chance');
  E.applyUpdate(M, { sequel: { stat: 'Corpo', reason: 'perna quebrada' } }); assert.ok(tem(M, /^Sequela de Odair: Corpo −1 \(perna quebrada\)\.$/), 'sequela');

  const H = nova('heroica'); lotar(H); H.hero.hp = 0; E.lastChance(H, [1, 1], 'hp');
  E.applyUpdate(H, { grave_loss: 'O irmão foi levado' }); assert.ok(tem(H, /^Perda grave: O irmão foi levado\.$/), 'perda grave');

  const D = nova('noir'); lotar(D); D.hero.hp = 0; E.lastChance(D, [1, 1], 'hp');
  const N = E.newHero(D, { name: 'Lia', concept: 'irmã dele', top: 'Corpo', second: 'Mente' });
  assert.ok(tem(N, /^Odair morreu\.$/), 'morte do herói anterior');
});

test('C1: com fatos acima do limite, o mestre é avisado em toda jogada e não cria fato novo', () => {
  const S = nova('heroica'); lotar(S);
  E.applyUpdate(S, { mission: { goal: 'Achar o poço' } }); E.applyUpdate(S, { complete_mission: S.hero.missions[0].id });
  assert.equal(S.diary.facts.length, E.LIMITS.facts + 1);
  assert.match(E.buildPrompt(S, 'turn', 'x'), /FATOS \(61, acima do limite de 60: junte ou remova os superados com remove_facts\)/);
  assert.equal(E.applyUpdate(S, { fact: 'fato novo do mestre' }).warnings.length, 1);
  assert.doesNotMatch(E.buildPrompt(nova(), 'turn', 'x'), /acima do limite/, 'sem aviso abaixo do limite');
});

test('C1: fatos do motor nunca terminam cortados no meio', () => {
  const S = nova('heroica'), goal = 'Achar o poço antes da seca levar a vila '.repeat(4).trim().slice(0, 160), fail = 'A vila inteira vai embora e ninguém volta '.repeat(4).trim().slice(0, 160);
  E.applyUpdate(S, { mission: { goal, failure: fail } }); E.applyUpdate(S, { fail_mission: S.hero.missions[0].id });
  const f = S.diary.facts.at(-1).text;
  assert.ok(f.includes(goal) && f.includes(fail), 'objetivo e consequência inteiros'); assert.ok(f.endsWith('.'));
  E.applyUpdate(S, { mission: { goal: 'Sair da cidade.' } }); E.applyUpdate(S, { complete_mission: S.hero.missions[0].id });
  assert.equal(S.diary.facts.at(-1).text, 'Missão cumprida: Sair da cidade.', 'sem ponto duplicado');
});

test('C1: texto longo demais para virar fato é recusado com aviso, e nada se perde', () => {
  const longo = 'x'.repeat(201);
  const M = nova('noir');
  const r = E.applyUpdate(M, { milestone: longo });
  assert.equal(r.warnings.length, 1); assert.equal(M.hero.advances, 0, 'marco recusado não dá melhoria');
  M.hero.hp = 0; E.lastChance(M, [4, 4], 'hp');
  assert.equal(E.applyUpdate(M, { sequel: { stat: 'Corpo', reason: longo } }).warnings.length, 1);
  assert.equal(M.hero.pendingSequel, true, 'a sequela continua pendente'); assert.equal(M.hero.stats.Corpo, 0);
  const H = nova('heroica'); H.hero.hp = 0; E.lastChance(H, [1, 1], 'hp');
  assert.equal(E.applyUpdate(H, { grave_loss: longo }).warnings.length, 1);
  assert.equal(H.hero.pendingLoss, true, 'a perda grave continua pendente');
});

const npc = (S, nome) => S.diary.npcs.find(n => n.name === nome);
const lembra = (S, nome) => npc(S, nome).memory.map(m => m.text);

test('C2: trocar a nota, o desejo ou o olhar do NPC guarda o anterior nas lembranças', () => {
  const S = nova(); S.turn = 5;
  E.applyUpdate(S, { npc: { name: 'Dona Cida', note: 'Agiota do bairro.', want: 'receber até sexta', view: 'confia no herói' } });
  S.turn = 9; const id = npc(S, 'Dona Cida').id;
  E.applyUpdate(S, { npc: { id, note: 'Agiota do bairro, com dois capangas.', want: 'vingança', view: 'acha que ele é um ladrão' } });
  const n = npc(S, 'Dona Cida');
  assert.equal(n.want, 'vingança'); assert.equal(n.view, 'acha que ele é um ladrão');
  assert.deepEqual(lembra(S, 'Dona Cida'), ['Antes: Agiota do bairro.', 'Antes queria: receber até sexta', 'Antes via o herói assim: confia no herói']);
  assert.ok(n.memory.every(m => m.t === 9), 'turno da troca');
  E.applyUpdate(S, { npc: { id, want: 'vingança' } });
  assert.equal(n.memory.length, 3, 'mesmo texto não gera lembrança');
});

test('C2: lembrança nova só cresce; no limite, o mestre junta as antigas em vez de apagar', () => {
  const S = nova(); E.applyUpdate(S, { npc: { name: 'Wilson' } }); const id = npc(S, 'Wilson').id;
  S.turn = 3; E.applyUpdate(S, { npc: { id, remember: 'O herói prometeu pagar a dívida até sexta.' } });
  assert.deepEqual(npc(S, 'Wilson').memory.map(m => [m.t, m.text]), [[3, 'O herói prometeu pagar a dívida até sexta.']]);
  for (let k = 1; k < E.LIMITS.npcMemory; k++) E.applyUpdate(S, { npc: { id, remember: 'lembrança ' + k } });
  assert.equal(npc(S, 'Wilson').memory.length, E.LIMITS.npcMemory);
  const r = E.applyUpdate(S, { npc: { id, remember: 'mais uma' } });
  assert.equal(r.warnings.length, 1); assert.match(r.warnings[0], /merge_memories/); assert.equal(npc(S, 'Wilson').memory.length, E.LIMITS.npcMemory);
  assert.equal(E.applyUpdate(S, { npc: { id, remember: 'x'.repeat(E.LIMITS.npcMemoryLen + 1) } }).warnings.length, 1, 'longa demais');
  const [a, b] = npc(S, 'Wilson').memory.slice(1, 3).map(m => m.id);
  assert.equal(E.applyUpdate(S, { npc: { id, merge_memories: [a, 999], remember: 'junta' } }).warnings.length, 1, 'número que não existe');
  assert.equal(npc(S, 'Wilson').memory.length, E.LIMITS.npcMemory, 'junção inválida não mexe em nada');
  E.applyUpdate(S, { npc: { id, merge_memories: [a, b], remember: 'lembranças 1 e 2 juntas' } });
  const m = lembra(S, 'Wilson');
  assert.equal(m.length, E.LIMITS.npcMemory - 1); assert.equal(m[0], 'O herói prometeu pagar a dívida até sexta.'); assert.ok(m.includes('lembranças 1 e 2 juntas'));
  assert.equal(E.applyUpdate(S, { npc: { id, merge_memories: [npc(S, 'Wilson').memory[0].id] } }).warnings.length, 1, 'juntar sem texto novo');
});

test('C2: o mestre vê as lembranças em toda jogada; correção pelo fix_diary não vira lembrança', () => {
  const S = nova(); S.turn = 4;
  E.applyUpdate(S, { npc: { name: 'Rúbia', note: 'enfermeira' } }); const id = npc(S, 'Rúbia').id;
  E.applyUpdate(S, { npc: { id, remember: 'Viu o herói fugir da polícia.' } });
  assert.match(E.buildPrompt(S, 'turn', 'x'), /#\d+ Rúbia: enfermeira Lembra: #\d+ Viu o herói fugir da polícia\. \(turno 4\)/);
  E.applyUpdate(S, { npc: { id, name: 'Laura', note: 'enfermeira do posto' } }, { fix: true });
  assert.equal(npc(S, 'Laura').note, 'enfermeira do posto'); assert.equal(npc(S, 'Laura').memory.length, 1, 'erro corrigido não vira lembrança');
});

test('C2: juntar NPCs na revisão, migrar, exportar e importar mantêm as lembranças', () => {
  const S = nova();
  S.diary.npcs = [{ id: 1, name: 'A', want: '', view: '', note: 'n1', memory: [{ id: 50, t: 2, text: 'm1' }] }, { id: 2, name: 'A.', want: '', view: '', note: '', memory: [{ id: 51, t: 3, text: 'm2' }] }];
  E.applyReview(S, [{ type: 'npc', keep: 1, remove: 2, name: 'Antônio' }]);
  assert.deepEqual(S.diary.npcs[0].memory.map(m => m.text), ['Antes se chamava: A', 'Antes se chamava: A.', 'm1', 'm2'], 'a junção guarda as duas grafias antigas');
  const M = E.migrate({ ...S, nextId: 1 });
  assert.deepEqual(M.diary.npcs[0].memory, S.diary.npcs[0].memory);
  assert.deepEqual(M.diary.npcs[0].memory.slice(2), [{ id: 50, t: 2, text: 'm1' }, { id: 51, t: 3, text: 'm2' }]);
  assert.ok(M.nextId > 51, 'número novo não repete o de uma lembrança');
  assert.deepEqual(E.migrate({ ...S, diary: { ...S.diary, npcs: [{ id: 1, name: 'B' }] } }).diary.npcs[0].memory, [], 'save antigo ganha a lista vazia');
  const R = E.importSave(E.exportSave(M)); assert.deepEqual(R.S.diary.npcs[0].memory, M.diary.npcs[0].memory);
});

const missao = (S, o) => { E.applyUpdate(S, { mission: { goal: 'Sobreviver até as 19h', failure: 'o Sistema cobra uma memória', deadline: 3, ...o } }); return S.hero.missions.at(-1); };
const falhou = /^Missão falhou \(o prazo acabou\): Sobreviver até as 19h\. Consequência: o Sistema cobra uma memória\.$/;

test('C3: prazo vencido falha a missão, registra o fato e manda o mestre narrar a consequência', () => {
  const S = nova('sistema'), m = missao(S);
  const r = E.applyUpdate(S, { clock: { id: m.clock, value: 3 } });
  assert.equal(S.hero.missions.length, 0, 'a missão sai da ficha'); assert.ok(tem(S, falhou));
  assert.ok(r.visible.some(v => /Missão falhou: Sobreviver até as 19h/.test(v)));
  const msg = E.happened(r);
  assert.match(msg, /O relógio “Prazo: Sobreviver até as 19h” se completou/);
  assert.match(msg, /A missão “Sobreviver até as 19h” falhou porque o prazo acabou: o Sistema cobra uma memória\. Narre essa consequência agora\./);
  assert.equal(E.happened({ completed: [], orders: [] }), '', 'nada aconteceu, nada a dizer');
});

test('C3: o prazo também vence pelo descanso e pela falha num teste', () => {
  const S = nova('sistema'), m = missao(S, { deadline: 2 }); S.clocks.find(c => c.id === m.clock).value = 1;
  const r = E.applyUpdate(S, { rest: true });
  assert.equal(S.hero.missions.length, 0); assert.ok(tem(S, falhou)); assert.match(E.happened(r), /falhou porque o prazo acabou/);
  const T = nova('sistema'), n = missao(T);
  const c = E.applyCheck(T, { attr: 'Corpo', risk: 'desperate', out: 'fail', harm: 'clock', clock: n.clock, consequence: 'o tempo voa' });
  assert.equal(T.hero.missions.length, 0); assert.match(E.happened(c), /falhou porque o prazo acabou/);
});

test('C3: tirar o relógio de prazo deixa a missão sem prazo, e o mestre vê quanto falta', () => {
  const S = nova('sistema'), m = missao(S);
  E.applyUpdate(S, { clock: { id: m.clock, value: 1 } });
  assert.match(E.buildPrompt(S, 'turn', 'x'), new RegExp(`prazo: relógio #${m.clock} 1/3`));
  E.applyUpdate(S, { remove_clock: m.clock });
  assert.equal(S.hero.missions.length, 1); assert.equal(S.hero.missions[0].clock, null);
  assert.doesNotMatch(E.buildPrompt(S, 'turn', 'x'), /prazo: relógio/);
});

test('C3: recompensa de missão cumprida fica no fato e num fio aberto até ser entregue', () => {
  const S = nova('sistema'); for (let k = 0; k < E.LIMITS.threads; k++) E.applyUpdate(S, { thread: 'fio ' + k });
  const m = missao(S, { reward: 'uma habilidade nova' });
  const r = E.applyUpdate(S, { complete_mission: m.id, mission_xp: 2 });
  assert.ok(tem(S, /^Missão cumprida: Sobreviver até as 19h\. Recompensa: uma habilidade nova\.$/));
  const f = S.diary.threads.at(-1);
  assert.equal(f.text, 'Recompensa devida ao herói: uma habilidade nova (missão: Sobreviver até as 19h).');
  assert.equal(S.diary.threads.length, E.LIMITS.threads + 1, 'guardado mesmo com 20 fios');
  assert.match(E.happened(r), new RegExp(`fio aberto #${f.id}`));
  assert.match(E.buildPrompt(S, 'turn', 'x'), /FIOS ABERTOS \(21, acima do limite de 20: feche os resolvidos com close_threads\)/);
  assert.equal(E.applyUpdate(S, { thread: 'fio novo do mestre' }).warnings.length, 1);
  const T = nova('sistema'), n = missao(T, { reward: '' }); E.applyUpdate(T, { complete_mission: n.id });
  assert.equal(T.diary.threads.length, 0, 'sem recompensa, sem fio');
});

const pordentro = { matters: 'a irmã Júlia', fears: 'esquecer o rosto da irmã', wants: 'pagar a cura dela' };

test('C4: "o herói por dentro" vai ao mestre em toda jogada, não só na abertura', () => {
  const S = nova('sistema', pordentro);
  for (const [kind, txt] of [['turn', 'x'], ['ooc', 'dúvida']]) {
    const p = E.buildPrompt(S, kind, txt);
    assert.match(p, /O HERÓI POR DENTRO \(respostas do jogador; use contra e a favor dele\): importa: a irmã Júlia · teme perder: esquecer o rosto da irmã · quer no fim: pagar a cura dela/, kind);
  }
  const abertura = E.buildPrompt(S, 'open');
  assert.equal(abertura.split('esquecer o rosto da irmã').length - 1, 1, 'na abertura aparece uma vez só, com as instruções');
  assert.equal(E.buildPrompt(E.newHero(S, { name: 'Lia', concept: 'c', top: 'Corpo', second: 'Mente', fears: 'o escuro' }), 'hero').split('o escuro').length - 1, 1);
  const T = nova('sistema', { matters: '', fears: 'altura', wants: '' });
  assert.match(E.buildPrompt(T, 'turn', 'x'), /O HERÓI POR DENTRO [^\n]*: teme perder: altura\n/, 'só o que foi respondido');
  assert.doesNotMatch(E.buildPrompt(nova(), 'turn', 'x'), /O HERÓI POR DENTRO/, 'em branco: o mestre decide em segredo, nada a mostrar');
});

test('C4: mudanças da ficha (itens, vida, missões) entram nas cenas do prompt e no resumo', () => {
  const S = nova();
  S.log = [{ id: 'a', kind: 'gm', text: 'O ladrão some na multidão.' }, { id: 'b', kind: 'sys', text: 'Perdeu: amuleto da irmã · Vida −1' }];
  assert.match(E.buildPrompt(S, 'turn', 'x'), /O ladrão some na multidão\.\n\n\[MUDANÇA NA FICHA: Perdeu: amuleto da irmã · Vida −1\]/);
  S.log = Array.from({ length: 49 }, (_, i) => i === 3 ? { id: 's', kind: 'sys', text: 'Item: chave do porão' } : { id: 'e' + i, kind: 'gm', text: 'cena ' + i });
  const plan = E.compactPlan(S);
  assert.match(plan.prompt, /\[MUDANÇA NA FICHA: Item: chave do porão\]/);
  assert.match(plan.prompt, /itens ganhos e perdidos/);
});
