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

const c = (die, mod, dc, risk = 'risky') => { const r = E.d20Check(die, mod, dc, risk); return r.crit ? r.out + ':' + r.crit : r.out; };

test('graus do d20, com 20 e 1 naturais', () => {
  assert.equal(c(9, 0, 10), 'fail'); assert.equal(c(10, 0, 10), 'cost'); assert.equal(c(10, 4, 10), 'cost');
  assert.equal(c(11, 4, 10), 'full'); assert.equal(c(16, 4, 10), 'full:success'); assert.equal(c(2, -2, 10), 'fail:fail');
  assert.equal(c(10, 0, 10, 'controlled'), 'full');
  assert.equal(c(20, 0, 20), 'full');                      // custo sobe para sucesso
  assert.equal(c(20, 0, 15), 'full:success');
  assert.equal(c(1, 5, 5), 'fail');                        // custo desce para falha
  assert.equal(E.d20Check(14, 4, 10, 'risky').total, 18);
  assert.equal(E.difficultyOf('hard'), 15); assert.equal(E.difficultyOf('qualquer'), 10); assert.equal(E.difficultyOf(), 10);
  assert.equal(E.difficultyOf('toString'), 10);            // texto do modelo não alcança o protótipo
});

test('Determinação: só nos riscos altos, um grau, e a falha crítica fica registrada', () => {
  const S = nova(), rolagem = o => ({ kind: 'roll', sides: 20, out: 'fail', crit: null, harm: 'hp', risk: 'risky', consequence: 'cair', ...o });
  assert.equal(E.canPush(S, rolagem({ risk: 'controlled' })), false);
  const e = rolagem({ crit: 'fail' }), det = S.hero.det;
  assert.equal(E.pushCheck(S, e), true);
  assert.equal(e.out, 'fail'); assert.equal(e.crit, null); assert.equal(S.hero.det, det - 1);
  E.applyCheck(S, e);
  assert.ok(S.diary.facts.some(f => f.text.startsWith('Falha crítica')));
  assert.equal(E.outLabel({ out: 'full', crit: 'success' }), 'Sucesso crítico');
  assert.equal(E.outLabel({ out: 'fail', crit: 'fail' }), 'Falha crítica');
  assert.equal(E.outLabel({ out: 'cost', crit: null }), 'Sucesso com custo');
});

test('falha crítica sem Determinação aplica a consequência da falha e grava o fato; falha comum não grava', () => {
  const S = nova(), hp = S.hero.hp;
  E.applyCheck(S, { kind: 'roll', sides: 20, out: 'fail', crit: null, harm: 'hp', risk: 'risky' });
  assert.equal(S.diary.facts.length, 0);
  E.applyCheck(S, { kind: 'roll', sides: 20, out: 'fail', crit: 'fail', harm: 'hp', risk: 'risky' });
  assert.equal(S.hero.hp, hp - 2); assert.equal(S.diary.facts.length, 1);
});

test('2d6: a Determinação continua valendo no risco controlado', () => {
  const S = nova({ system: undefined });
  assert.equal(E.canPush(S, { kind: 'roll', out: 'fail', risk: 'controlled' }), true);
});
