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

test('jogada desfeita sai da contagem, uma vez só; o erro continua', () => {
  const rec = E.newSession(0, { system: 'd20' }), roll = out => ({ kind: 'roll', risk: 'risky', out, pushed: out === 'cost' ? 'fail' : undefined });
  E.recordTurn(rec, { entries: [roll('full')], hpBefore: 6, hpAfter: 6, now: 1 });
  E.recordTurn(rec, { entries: [roll('cost'), roll('full')], hpBefore: 6, hpAfter: 4, now: 2 });
  E.recordError(rec, 3);
  E.unrecordTurn(rec); E.unrecordTurn(rec);
  assert.deepEqual([rec.turns, rec.errors, rec.det, rec.hpLost], [1, 1, 0, 0]);
  assert.deepEqual(rec.rolls, { 'risky:Sucesso pleno': 1 });
});

test('desfazer só tira a jogada certa, e a última chance conta a vida que tirou', () => {
  const rec = E.newSession(0, { system: 'd20' });
  E.recordTurn(rec, { entries: [{ kind: 'roll', last: true, out: 'cost', healed: 1 }], hpBefore: 2, hpAfter: 1, now: 1, id: '7:1' });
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
