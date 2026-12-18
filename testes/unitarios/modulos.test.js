'use strict';
// Etapa 2: núcleo de risco, ferimentos, descanso, última chance e módulos (docs/regras.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../app/engine.js');

const nova = (genre = 'heroica', o = {}) => E.newCampaign({ title: 'T', genre: 'Mundo', tone: 'Sombrio', name: 'Odair', concept: 'radialista', top: 'Mente', second: 'Lábia',
  created: 1, rev: 0, rules: E.rulesFor(genre), ...o });
const teste = (S, o) => ({ attr: 'Corpo', risk: 'risky', harm: 'hp', consequence: 'leva um soco', ...o });

test('sugestão por gênero preenche os três módulos', () => {
  assert.deepEqual(['terror', 'sistema', 'noir'].map(g => { const r = E.rulesFor(g); return [r.power, r.progression, r.lethality]; }),
    [['personal', 'none', 'brutal'], ['mixed', 'levels', 'dramatic'], ['none', 'milestones', 'dramatic']]);
  assert.equal(E.rulesFor('sistema').personalName, 'memória');
  assert.equal(E.rulesFor('zzz').genre, 'heroica', 'gênero desconhecido cai na fantasia heroica');
});

test('letalidade define vida e Determinação da ficha', () => {
  assert.deepEqual([nova('heroica'), nova('noir'), nova('terror')].map(S => [S.hero.hpMax, S.hero.det]), [[6, 3], [6, 2], [4, 1]]);
});

test('ficha mostra só os módulos ativos', () => {
  const p = S => E.buildPrompt(S, 'turn', 'x').split('=== MEMÓRIA ===')[0];
  assert.doesNotMatch(p(nova('noir')), /NÍVEL|HABILIDADES|MEMÓRIA \(custo/);
  assert.match(p(nova('sistema')), /NÍVEL 1, XP 0\/5/);
  assert.match(p(nova('sistema')), /MEMÓRIA \(custo pessoal\): 6\/6/);
  assert.match(p(nova('terror')), /SANIDADE \(custo pessoal\)/);
});

test('consequência: tabela por risco e resultado', () => {
  const c = (r, o, h) => E.consequenceOf(r, o, h);
  assert.equal(c('desperate', 'full', 'hp'), null, 'sucesso pleno não custa nada');
  assert.deepEqual(c('controlled', 'fail', 'clock'), { kind: 'clock', n: 1 });
  assert.deepEqual(c('controlled', 'fail', 'hp'), { kind: 'complication' }, 'controlado nunca tira vida');
  assert.deepEqual(c('risky', 'fail', 'hp'), { kind: 'hp', n: 1 });
  assert.deepEqual(c('risky', 'fail', 'wound'), { kind: 'wound', n: false });
  assert.deepEqual(c('desperate', 'fail', 'hp'), { kind: 'hp', n: 2 });
  assert.deepEqual(c('desperate', 'fail', 'wound'), { kind: 'wound', n: true });
  assert.deepEqual(c('desperate', 'fail', 'capture'), { kind: 'capture', n: undefined });
  assert.deepEqual(c('risky', 'cost', 'hp'), { kind: 'complication' });
  assert.deepEqual(c('desperate', 'cost', 'clock'), { kind: 'clock', n: 2 });
});

test('o código aplica a consequência declarada', () => {
  const S = nova();
  let r = E.applyCheck(S, teste(S, { out: 'fail' }));
  assert.equal(S.hero.hp, 5); assert.equal(r.kind, 'hp');
  E.applyUpdate(S, { clock: { name: 'Guardas', value: 0, max: 6 } });
  r = E.applyCheck(S, teste(S, { risk: 'desperate', harm: 'clock', clock: S.clocks[0].id, out: 'fail' }));
  assert.equal(S.clocks[0].value, 3);
  r = E.applyCheck(S, teste(S, { risk: 'risky', harm: 'clock', clock: 999, out: 'fail' }));
  assert.equal(r.kind, 'complication'); assert.equal(r.warnings.length, 1, 'relógio que não existe vira complicação com aviso');
  r = E.applyCheck(S, teste(S, { risk: 'desperate', harm: 'wound', wound: 'Ombro deslocado', attr: 'Corpo', out: 'fail' }));
  assert.deepEqual(S.hero.wounds.map(w => [w.name, w.stat, w.grave]), [['Ombro deslocado', 'Corpo', true]]);
  E.applyUpdate(S, { add_items: ['lanterna'] });
  E.applyCheck(S, teste(S, { harm: 'item', item: 'lanterna', out: 'fail' }));
  assert.deepEqual(S.hero.items, []);
});

test('Determinação sobe o resultado um nível, nunca na última chance nem sem pontos', () => {
  const S = nova('dramatic' && 'noir'), e = { out: 'fail' };
  assert.equal(E.pushCheck(S, e), true); assert.equal(e.out, 'cost'); assert.equal(e.pushed, 'fail'); assert.equal(S.hero.det, 1);
  assert.equal(E.pushCheck(S, e), false, 'uma vez por teste');
  const f = { out: 'cost' }; assert.equal(E.pushCheck(S, f), true); assert.equal(f.out, 'full'); assert.equal(S.hero.det, 0);
  assert.equal(E.pushCheck(S, { out: 'fail' }), false, 'sem pontos');
  const T = nova(); assert.equal(E.pushCheck(T, { out: 'fail', last: true }), false);
  assert.equal(E.pushCheck(T, { out: 'full' }), false);
  const V = E.migrate({ hero: { name: 'Velho' }, log: [] }); assert.equal(E.pushCheck(V, { out: 'fail' }), false, 'campanha sem módulos não tem Determinação');
});

test('ferimento tira 1 do atributo; o quarto zera a vida', () => {
  const S = nova();
  E.applyUpdate(S, { wound: { name: 'Corte', stat: 'Mente' } });
  assert.equal(E.statOf(S, 'Mente'), 1); assert.equal(S.hero.stats.Mente, 2, 'o atributo base não muda');
  E.applyUpdate(S, { wound: { name: 'Febre', stat: 'Corpo' } }); E.applyUpdate(S, { wound: { name: 'Queimadura', stat: 'Corpo', grave: true } });
  assert.equal(S.hero.wounds.length, 3); assert.equal(S.hero.hp, 6);
  E.applyUpdate(S, { wound: { name: 'Facada', stat: 'Corpo' } });
  assert.equal(S.hero.hp, 0); assert.equal(S.hero.wounds.length, 3);
  assert.equal(E.applyUpdate(S, { wound: { name: 'x', stat: 'Sorte' } }).warnings.length, 1);
  E.applyUpdate(S, { heal_wounds: [S.hero.wounds[0].id] }); assert.equal(S.hero.wounds.length, 2);
});

test('descanso recupera, e em troca os relógios andam (menos a dívida)', () => {
  const S = nova('heroica');
  S.hero.hp = 1; S.hero.det = 0; S.hero.energy = 0;
  E.applyUpdate(S, { wound: { name: 'Corte', stat: 'Corpo' } }); E.applyUpdate(S, { wound: { name: 'Fratura', stat: 'Corpo', grave: true } });
  E.applyUpdate(S, { clock: { name: 'Seca', value: 5, max: 6 } }); E.applyUpdate(S, { clock: { name: 'Milícia', value: 0, max: 6 } });
  const r = E.applyUpdate(S, { rest: true });
  assert.equal(S.hero.hp, 3); assert.equal(S.hero.det, 1); assert.equal(S.hero.energy, 6);
  assert.deepEqual(S.hero.wounds.map(w => w.name), ['Fratura'], 'grave não sai com descanso');
  assert.deepEqual(r.completed, ['Seca']); assert.equal(S.clocks[0].value, 1);
});

test('última chance segue a letalidade', () => {
  const run = (g, d) => { const S = nova(g); S.hero.hp = 0; const r = E.lastChance(S, d, E.downed(S)); return [r.res, S.hero.hp, S.hero.dead]; };
  assert.deepEqual(run('heroica', [6, 5]), ['escape', 1, false]);
  assert.deepEqual(run('heroica', [1, 1]), ['loss', 1, false]);
  assert.deepEqual(run('noir', [4, 4]), ['sequel', 1, false]);
  assert.deepEqual(run('noir', [1, 2]), ['death', 0, true]);
  assert.deepEqual(run('terror', [6, 6]), ['sequel', 1, false]);
  assert.deepEqual(run('terror', [4, 4]), ['death', 0, true]);
});

test('sequela e perda grave só quando a última chance pede', () => {
  const S = nova('noir');
  assert.equal(E.applyUpdate(S, { sequel: { stat: 'Corpo', reason: 'x' } }).warnings.length, 1);
  S.hero.hp = 0; E.lastChance(S, [4, 4], 'hp');
  E.applyUpdate(S, { sequel: { stat: 'Corpo', reason: 'perna quebrada' } });
  assert.equal(S.hero.stats.Corpo, -1); assert.equal(S.hero.pendingSequel, false);
  assert.match(E.buildPrompt(S, 'turn', 'x'), /SEQUELAS: Corpo −1 \(perna quebrada\)/);
});

test('custo pessoal zerado também chama a última chance', () => {
  const S = nova('terror'); S.hero.abilities = [{ id: 90, name: 'Ver os mortos', effect: '', cost: 1, used: false }];
  S.hero.personal = 1; const r = E.usePower(S, { ability: 90 });
  assert.equal(r.ok, true); assert.equal(S.hero.personal, 0); assert.equal(E.downed(S), 'personal');
  E.lastChance(S, [6, 6], 'personal'); assert.equal(S.hero.personal, 1); assert.equal(S.hero.hp, 4, 'a vida não muda');
});

test('poderes: energia, usos, energia e custo pessoal, e livre com preço', () => {
  const S = nova('heroica'); S.hero.abilities = [{ id: 90, name: 'Raio', effect: '', cost: 3, used: false }];
  assert.equal(E.usePower(S, { ability: 90 }).ok, true); assert.equal(S.hero.energy, 3);
  E.usePower(S, { ability: 'raio' }); assert.equal(S.hero.energy, 0);
  assert.equal(E.usePower(S, { ability: 90 }).ok, false, 'sem energia até descansar');
  assert.equal(E.usePower(S, { ability: 77 }).ok, false);

  const U = nova('sombria'); U.hero.abilities = [{ id: 90, name: 'Bênção', effect: '', cost: 1, used: false }];
  assert.equal(E.usePower(U, { ability: 90 }).ok, true); assert.equal(E.usePower(U, { ability: 90 }).ok, false);
  E.applyUpdate(U, { rest: true }); assert.equal(E.usePower(U, { ability: 90 }).ok, true, 'volta ao descansar');

  const M = nova('sistema'); M.hero.abilities = [{ id: 90, name: 'Passo sombrio', effect: '', cost: 2, used: false }]; M.hero.energy = 1;
  E.usePower(M, { ability: 90 }); assert.equal(M.hero.energy, 1); assert.equal(M.hero.personal, 5, 'sem energia, a memória paga');

  const F = nova('oculto');
  assert.equal(E.usePower(F, { effect: 'abrir a porta' }).ok, false, 'sem preço não vale');
  E.usePower(F, { effect: 'abrir a porta', price: 'um ano de vida' });
  assert.equal(F.clocks.length, 1); assert.equal(F.clocks[0].value, 1); assert.equal(F.hero.debtClock, F.clocks[0].id);
  E.applyUpdate(F, { rest: true }); assert.equal(F.clocks[0].value, 1, 'a dívida não anda com descanso');

  assert.equal(E.usePower(nova('noir'), { ability: 1 }).ok, false, 'sem poderes no noir');
});

test('progressão por níveis: XP, missões e melhorias', () => {
  const S = nova('heroica');
  E.applyUpdate(S, { mission: { goal: 'Achar o poço', reward: 'água', failure: 'a vila seca', deadline: 4 } });
  const m = S.hero.missions[0]; assert.ok(m.clock); assert.equal(S.clocks.find(c => c.id === m.clock).max, 4);
  E.applyUpdate(S, { xp: { amount: 2 } });
  E.applyUpdate(S, { complete_mission: m.id, mission_xp: 3 });
  assert.equal(S.hero.level, 2); assert.equal(S.hero.xp, 0); assert.equal(S.hero.advances, 1);
  assert.equal(S.clocks.length, 0, 'o prazo sai com a missão'); assert.ok(S.diary.facts.some(f => /Missão cumprida/.test(f.text)));
  assert.equal(E.applyAdvance(S, { type: 'stat', stat: 'Mente' }).ok, true); assert.equal(S.hero.stats.Mente, 3); assert.equal(S.hero.advances, 0);
  assert.equal(E.applyAdvance(S, { type: 'stat', stat: 'Corpo' }).ok, false, 'sem melhoria pendente');
  S.hero.advances = 2;
  assert.equal(E.applyAdvance(S, { type: 'stat', stat: 'Mente' }).ok, false, 'máximo +3');
  assert.equal(E.applyAdvance(S, { type: 'pool' }).ok, true); assert.equal(S.hero.energyMax, 7);
  assert.equal(E.applyAdvance(S, { type: 'ability', name: 'Escudo', effect: 'bloqueia um golpe', cost: 2 }).ok, true);
  assert.equal(S.hero.abilities.at(-1).name, 'Escudo');
  assert.equal(E.applyUpdate(S, { milestone: 'arco fechado' }).warnings.length, 1, 'níveis não usam marcos');
});

test('progressão por marcos e sem progressão', () => {
  const S = nova('noir');
  E.applyUpdate(S, { milestone: 'Desmascarou o delegado' }); assert.equal(S.hero.advances, 1);
  assert.equal(E.applyUpdate(S, { xp: { amount: 1 } }).warnings.length, 1);
  assert.equal(E.applyAdvance(S, { type: 'ability', name: 'x', effect: 'y' }).ok, false, 'noir não tem poderes');
  const T = nova('terror'); assert.equal(E.applyUpdate(T, { mission: { goal: 'x' } }).warnings.length, 1);
});

test('mestre só cria habilidades na abertura', () => {
  const S = nova('heroica'), a = { add_abilities: [{ name: 'Faísca', effect: 'acende', cost: 1 }] };
  assert.equal(E.applyUpdate(S, a).warnings.length, 1); assert.equal(S.hero.abilities.length, 0);
  E.applyUpdate(S, a, { setup: true }); assert.equal(S.hero.abilities.length, 1);
});

test('herói morto: outro herói no mesmo mundo, com o diário mantido', () => {
  const S = nova('noir'); E.applyUpdate(S, { npc: { name: 'Delegado' } }); E.applyUpdate(S, { clock: { name: 'Greve', value: 2, max: 6 } }); S.secrets = 's';
  S.hero.hp = 0; E.lastChance(S, [1, 1], 'hp'); assert.equal(S.hero.dead, true);
  const N = E.newHero(S, { name: 'Lia', concept: 'irmã dele', top: 'Corpo', second: 'Mente', wants: 'vingança' });
  assert.equal(N.hero.name, 'Lia'); assert.equal(N.hero.dead, false); assert.equal(N.hero.hp, 6);
  assert.equal(N.diary.npcs.length, 1); assert.equal(N.clocks.length, 1); assert.equal(N.secrets, 's');
  assert.ok(N.diary.facts.some(f => f.text === 'Odair morreu.'));
  assert.match(E.buildPrompt(N, 'hero'), /O HERÓI ANTERIOR MORREU/);
  assert.match(E.buildPrompt(N, 'hero'), /O que ele quer no fim: vingança/);
});

test('campanha antiga sem módulos: só o núcleo, e a conversão guarda a proposta aceita', () => {
  const velha = E.migrate({ v: 2, hero: { name: 'Ana', hp: 4, hpMax: 6, stats: { Corpo: 2 } }, genre: 'Uma Janela de Status aparece', log: [{ id: 'a', kind: 'gm', text: 'oi' }], diary: { npcs: [{ id: 3, name: 'Marta' }] } });
  assert.equal(velha.rules, null); assert.equal(velha.hero.det, 0); assert.equal(velha.hero.hp, 4);
  assert.match(E.buildPrompt(velha, 'turn', 'x'), /só o núcleo/);
  assert.equal(E.guessGenre(velha.genre), 'sistema');
  const p = E.parseConversion({ habilidades: [{ name: 'Passo sombrio', effect: 'some nas sombras', cost: 2 }, { name: '' }, 'lixo'], perdidos: 9, motivo: 'visto no turno 12' });
  assert.equal(p.abilities.length, 1); assert.equal(p.lost, 5);
  const C = E.convertRules(velha, E.rulesFor('sistema'), { abilities: p.abilities, lost: 2 });
  assert.equal(C.hero.level, 1); assert.equal(C.hero.det, 2); assert.equal(C.hero.energy, 6); assert.equal(C.hero.personal, 4);
  assert.equal(C.hero.abilities[0].name, 'Passo sombrio'); assert.ok(C.hero.abilities[0].id > 3, 'número novo, sem repetir os do diário');
  assert.equal(C.hero.hp, 4); assert.equal(C.log.length, 1); assert.equal(velha.rules, null, 'a original não muda');
  assert.match(E.conversionPrompt(velha, E.rulesFor('sistema')), /memória \(de 6\)/);
});

test('campos novos passam por exportar e importar', () => {
  const S = nova('sistema', { veils: 'tortura', matters: 'a irmã' });
  E.applyUpdate(S, { wound: { name: 'Corte', stat: 'Corpo' } }); S.hero.abilities.push({ id: 99, name: 'Raio', effect: 'e', cost: 2, used: true });
  const r = E.importSave(E.exportSave(S));
  assert.equal(r.S.rules.power, 'mixed'); assert.equal(r.S.hero.wounds[0].name, 'Corte'); assert.equal(r.S.hero.abilities[0].used, true);
  assert.equal(r.S.veils, 'tortura'); assert.equal(r.S.inner.matters, 'a irmã');
});

test('registro do teste conta ao mestre o risco, a Determinação e o que foi aplicado', () => {
  const S = nova(); S.log = [{ id: 'r', kind: 'roll', attr: 'Corpo', reason: 'pular', risk: 'desperate', dice: [1, 2], mod: 0, total: 3, out: 'cost', pushed: 'fail', applied: 'O herói perdeu 1 de vida.' }];
  assert.match(E.buildPrompt(S, 'turn', 'x'), /risco desesperado: 1\+2 \+0 = 3 → Sucesso com custo \(com Determinação; era Falha\)\. O herói perdeu 1 de vida\./);
});
