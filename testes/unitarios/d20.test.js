const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../app/engine.js');

const nova = (o = {}) => E.newCampaign({ title: 'T', genre: 'G', tone: 'Sombrio', name: 'Odair', concept: 'radialista',
  top: 'Mente', second: 'Lábia', created: 1, rev: 0, system: 'd20', ...o });

test('campanha d20: +4 e +2, máximo +5; sem a marca segue em 2d6', () => {
  assert.deepEqual(nova().hero.stats, { Corpo: 0, Mente: 4, Lábia: 2, Furtividade: 0 });
  assert.equal(E.statMax(nova()), 5);
  const velha = nova({ system: undefined });
  assert.equal('system' in velha, false); assert.equal(velha.hero.stats.Mente, 2); assert.equal(E.statMax(velha), 3);
  assert.equal(E.newHero(nova(), { name: 'N', concept: 'c', top: 'Corpo', second: 'Mente' }).hero.stats.Corpo, 4);
});

test('melhoria em d20 vai até +5 e para; a marca só vale se for d20', () => {
  const S = nova();
  S.hero.advances = 2;
  assert.equal(E.applyAdvance(S, { type: 'stat', stat: 'Mente' }).ok, true);
  assert.equal(S.hero.stats.Mente, 5);
  assert.deepEqual(E.applyAdvance(S, { type: 'stat', stat: 'Mente' }), { ok: false, erro: 'Mente já está no máximo (+5).' });
  assert.equal('system' in E.migrate({ ...S, system: 'outro' }), false);
  assert.equal(E.importSave(E.exportSave(S)).S.system, 'd20');
});

test('rolagem d20 sobrevive a salvar e abrir; 2d6 com um dado só continua recusada', () => {
  const S = nova();
  S.log.push({ id: 'a', kind: 'roll', sides: 20, dice: [12], out: 'full' }, { id: 'b', kind: 'roll', dice: [3], out: 'full' });
  const M = E.migrate(S);
  assert.deepEqual(M.log.map(e => e.id), ['a']); assert.equal(M.system, 'd20');
});
