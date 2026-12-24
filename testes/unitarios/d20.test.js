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

test('Determinação: só nos riscos altos, um grau, e nunca na falha crítica', () => {
  const S = nova(), rolagem = o => ({ kind: 'roll', sides: 20, out: 'fail', crit: null, harm: 'hp', risk: 'risky', consequence: 'cair', ...o });
  assert.equal(E.canPush(S, rolagem({ risk: 'controlled' })), false);
  const e = rolagem({ crit: 'fail' }), det = S.hero.det;
  assert.equal(E.canPush(S, e), false);
  assert.equal(E.pushCheck(S, e), false);
  assert.equal(e.crit, 'fail'); assert.equal(S.hero.det, det);
  const comum = rolagem();
  assert.equal(E.pushCheck(S, comum), true);
  assert.equal(comum.out, 'cost'); assert.equal(S.hero.det, det - 1);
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

test('última chance, oráculo e dados soltos em d20', () => {
  const chance = d => E.lastChance(nova(), [d], 'hp').out;
  assert.deepEqual([8, 9, 16, 17].map(chance), ['fail', 'cost', 'cost', 'full']);
  const r = E.lastChance(nova(), [17], 'hp');
  assert.equal(r.total, 17); assert.equal(r.res, 'escape');
  const S = nova();
  assert.equal(E.oracleSides(S), 20);
  assert.deepEqual([7, 8, 13, 14].map(d => E.oracleAnswer(S, d)), ['não', 'sim, mas com complicação', 'sim, mas com complicação', 'sim']);
  assert.equal(E.freeSides(S, 6), 20); assert.equal(E.freeSides(S, 100), 100);
  const velha = nova({ system: undefined });
  assert.equal(E.freeSides(velha, 6), 6); assert.equal(E.oracleSides(velha), 6);
  assert.deepEqual([2, 3, 4, 5].map(d => E.oracleAnswer(velha, d)), ['não', 'sim, mas com complicação', 'sim, mas com complicação', 'sim']);
});

test('o mestre lê as regras do d20, sem 2d6; o 2d6 continua igual', () => {
  const p = E.buildPrompt(nova(), 'turn', 'ataco');
  for (const t of ['d20', 'sucesso com custo', 'Fácil', 'cada ataque é um teste novo', 'relógio da luta']) assert.ok(p.includes(t), t);
  assert.equal(p.includes('2d6'), false); assert.equal(p.includes('7 a 9'), false);
  assert.ok(E.buildPrompt(nova({ system: undefined }), 'turn', 'ataco').includes('7 a 9'));
});

test('em d20 a fuga tem relógio de progresso, e o que foi conquistado não é desfeito (D46)', () => {
  const p = E.buildPrompt(nova(), 'turn', 'fujo');
  for (const t of ['Fuga, perseguição', 'relógio de progresso', 'Quando encher, o herói conseguiu', 'remove_clock', 'sem um motivo novo']) assert.ok(p.includes(t), t);
  assert.equal(E.buildPrompt(nova({ system: undefined }), 'turn', 'fujo').includes('relógio de progresso'), false);
});

test('a consequência guardada no cartão (stakes) é a que o código aplica', () => {
  const S = nova(), c = E.applyCheck(S, { kind: 'roll', sides: 20, attr: 'Corpo', risk: 'risky', out: 'fail', crit: 'fail', harm: 'complication', stakes: 'o guarda dá o alarme' });
  assert.ok(c.text.includes('o guarda dá o alarme'), c.text);
  assert.ok(S.diary.facts.at(-1).text.includes('o guarda dá o alarme'));
});

test('contador, item e ferimento com nome também dizem a consequência declarada', () => {
  const aplica = (harm, extra = {}) => {
    const S = nova();
    S.clocks = [{ id: 1, name: 'Alarme', value: 0, max: 6 }]; S.hero.items = ['lanterna'];
    return E.applyCheck(S, { kind: 'roll', sides: 20, attr: 'Corpo', risk: 'risky', out: 'fail', crit: null, harm, stakes: 'o guarda ouve tudo', ...extra }).text;
  };
  assert.equal(aplica('clock', { clock: 1 }), 'O relógio “Alarme” avançou 2: o guarda ouve tudo.');
  assert.equal(aplica('item', { item: 'lanterna' }), 'O herói perdeu lanterna: o guarda ouve tudo.');
  assert.equal(aplica('wound', { wound: 'Corte no braço' }), 'Ferimento leve: Corte no braço: o guarda ouve tudo.');
  // Sem nome próprio, o ferimento já se chama pela consequência: não repete.
  assert.equal(aplica('wound'), 'Ferimento leve: o guarda ouve tudo.');
  const S = nova();
  S.hero.wounds = Array.from({ length: 9 }, (_, i) => ({ id: 100 + i, name: 'x', stat: 'Corpo', grave: false }));
  assert.equal(E.applyCheck(S, { kind: 'roll', sides: 20, attr: 'Corpo', risk: 'risky', out: 'fail', harm: 'wound', stakes: 'o teto desaba' }).text,
    'Ferimento demais: a vida do herói zerou: o teto desaba.');
});

test('o mestre lê a rolagem d20 com a Dificuldade e o grau certos', () => {
  const S = nova(), base = { kind: 'roll', sides: 20, attr: 'Mente', risk: 'risky', dice: [14], mod: 4, total: 18, dc: 10, out: 'full', crit: null };
  const le = o => { S.log = [{ id: 'a', ...base, ...o }]; return E.buildPrompt(S, 'turn', 'x'); };
  assert.ok(le({}).includes('d20 14 +4 = 18 contra 10 → Sucesso pleno]'));
  assert.ok(le({ crit: 'success' }).includes('→ Sucesso crítico]'));
  assert.ok(le({ out: 'cost', pushed: 'fail' }).includes('→ Sucesso com custo (com Determinação; era Falha)]'));
  assert.ok(le({ attr: 'Última chance', last: true, dc: undefined, risk: undefined, mod: 0, total: 14, out: 'cost' }).includes('d20 14 +0 = 14 → Sucesso com custo]'));
});

test('o que a Determinação promete é o que ela dá', () => {
  const ve = o => E.outLabel(E.pushedGrade({ out: 'fail', crit: null, ...o }));
  assert.equal(ve({}), 'Sucesso com custo'); assert.equal(ve({ out: 'cost' }), 'Sucesso pleno');
});
