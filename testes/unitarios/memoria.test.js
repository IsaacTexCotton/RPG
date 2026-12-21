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
