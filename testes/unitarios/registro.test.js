const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../app/engine.js');

test('conta rolagens, Determinação e vida; erro conta à parte', () => {
  const rec = E.newSession(0, { system: 'd20' });
  const e = { kind: 'roll', risk: 'risky', out: 'cost', crit: null, pushed: 'fail', reason: 'ISCA', consequence: 'ISCA' };
  for (let i = 0; i < 60; i++) E.recordTurn(rec, { entries: [e, { kind: 'gm', text: 'ISCA' }], hpBefore: 6, hpAfter: 5, now: i });
  E.recordError(rec, 61);
  assert.equal(rec.turns, 60); assert.equal(rec.errors, 1); assert.equal(rec.det, 60); assert.equal(rec.hpLost, 60);
  assert.equal(rec.rolls['risky:Sucesso com custo'], 60);
  const texto = E.reportText(rec, { device: 'celular', tier: 'default' });
  assert.equal(texto.includes('ISCA'), false); assert.ok(texto.includes('d20') && texto.includes('celular') && texto.includes('60'));
  assert.equal(E.sessionExpired(rec, 61 + 3 * 3600e3), false); assert.equal(E.sessionExpired(rec, 62 + 3 * 3600e3), true);
});

test('a última chance conta à parte, cura não vira vida perdida e a nota entra no relatório', () => {
  const rec = E.newSession(0, {});
  E.recordTurn(rec, { entries: [{ kind: 'roll', last: true, out: 'fail', attr: 'ISCA' }, { kind: 'roll', risk: 'desperate', out: 'fail', crit: 'fail' }], hpBefore: 2, hpAfter: 6, now: 600000 });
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
