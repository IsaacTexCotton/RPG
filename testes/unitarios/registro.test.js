const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../app/engine.js');

test('conta rolagens, Determinação e vida; erro conta à parte', () => {
  const rec = E.newSession(0, { system: 'd20' });
  const e = { kind: 'roll', risk: 'risky', out: 'cost', crit: null, pushed: 'fail', reason: 'ISCA', consequence: 'ISCA' };
  for (let i = 0; i < 60; i++) E.recordTurn(rec, { entries: [e, { kind: 'gm', text: 'ISCA' }], hurt: 1, now: i });
  E.recordError(rec, 61);
  assert.equal(rec.turns, 60); assert.equal(rec.errors, 1); assert.equal(rec.det, 60); assert.equal(rec.hpLost, 60);
  assert.equal(rec.rolls['risky:Sucesso com custo'], 60);
  const texto = E.reportText(rec, { device: 'celular', tier: 'default' });
  assert.equal(texto.includes('ISCA'), false); assert.ok(texto.includes('d20') && texto.includes('celular') && texto.includes('60'));
  assert.equal(E.sessionExpired(rec, 61 + 3 * 3600e3), false); assert.equal(E.sessionExpired(rec, 62 + 3 * 3600e3), true);
});

test('a última chance conta à parte, sem dano não há vida perdida e a nota entra no relatório', () => {
  const rec = E.newSession(0, {});
  E.recordTurn(rec, { entries: [{ kind: 'roll', last: true, out: 'fail', attr: 'ISCA' }, { kind: 'roll', risk: 'desperate', out: 'fail', crit: 'fail' }], hurt: 0, now: 600000 });
  assert.equal(rec.hpLost, 0); assert.equal(rec.det, 0);
  assert.equal(rec.rolls['last:Falha'], 1); assert.equal(rec.rolls['desperate:Falha crítica'], 1);
  rec.score = 4; rec.note = 'boa ' + 'x'.repeat(300);
  const texto = E.reportText(rec, { device: 'pc', tier: 'quick' });
  for (const t of ['2d6', 'Última chance — Falha: 1', 'Desesperado — Falha crítica: 1', 'Nota: 4 de 5', '10 min', 'boa x']) assert.ok(texto.includes(t), t);
  assert.equal(texto.includes('x'.repeat(201)), false); assert.equal(texto.includes('ISCA'), false);
});

test('registro que falta ou veio quebrado começa outro', () => {
  assert.equal(E.sessionExpired(null, 0), true);
  assert.equal(E.sessionExpired({ v: 1, last: 0 }, 0), true);
  assert.equal(E.sessionExpired(E.newSession(0, {}), 0), false);
});

test('jogada desfeita sai da contagem, uma vez só; o erro continua', () => {
  const rec = E.newSession(0, { system: 'd20' }), roll = out => ({ kind: 'roll', risk: 'risky', out, pushed: out === 'cost' ? 'fail' : undefined });
  E.recordTurn(rec, { entries: [roll('full')], hurt: 0, now: 1 });
  E.recordTurn(rec, { entries: [roll('cost'), roll('full')], hurt: 2, now: 2 });
  E.recordError(rec, 3);
  E.unrecordTurn(rec); E.unrecordTurn(rec);
  assert.deepEqual([rec.turns, rec.errors, rec.det, rec.hpLost], [1, 1, 0, 0]);
  assert.deepEqual(rec.rolls, { 'risky:Sucesso pleno': 1 });
});

test('desfazer só tira a jogada certa', () => {
  const rec = E.newSession(0, { system: 'd20' });
  E.recordTurn(rec, { entries: [{ kind: 'roll', last: true, out: 'cost' }], hurt: 2, now: 1, id: '7:1' });
  assert.equal(rec.hpLost, 2);
  E.unrecordTurn(rec, '7:2');
  assert.equal(rec.turns, 1);
  E.unrecordTurn(rec, '7:1');
  assert.deepEqual([rec.turns, rec.hpLost], [0, 0]);
});

test('mudar o dado da campanha começa outra sessão', () => {
  const rec = E.newSession(0, { system: 'd20' });
  assert.equal(E.sessionExpired(rec, 1, 'd20'), false); assert.equal(E.sessionExpired(rec, 1, ''), true); assert.equal(E.sessionExpired(rec, 1), false);
});

test('a vida perdida é o dano sofrido, mesmo com cura na mesma jogada', () => {
  const S = E.newCampaign({ title: 'T', genre: 'G', tone: 'Sombrio', name: 'Odair', concept: 'radialista', top: 'Mente', second: 'Lábia', created: 1, rev: 0, system: 'd20' });
  const cheia = S.hero.hp;
  assert.equal(E.applyUpdate(S, { hp_delta: -2, rest: true }).hurt, 2);
  assert.equal(S.hero.hp, cheia);
  assert.equal(E.applyUpdate(S, { hp_delta: 3 }).hurt, 0);
  assert.equal(E.applyCheck(S, { kind: 'roll', sides: 20, out: 'fail', crit: null, harm: 'hp', risk: 'risky' }).hurt, 1);
  S.hero.hp = 1;
  assert.equal(E.applyUpdate(S, { hp_delta: -99 }).hurt, 1);
  for (const name of ['a', 'b', 'c']) E.applyUpdate(S, { wound: { name, stat: 'Corpo' } });
  S.hero.hp = 4;
  assert.equal(E.applyUpdate(S, { wound: { name: 'd', stat: 'Corpo' } }).hurt, 4);
  S.hero.hp = 3;
  assert.equal(E.applyCheck(S, { kind: 'roll', sides: 20, out: 'fail', crit: null, harm: 'wound', risk: 'risky', attr: 'Corpo' }).hurt, 3);
});
