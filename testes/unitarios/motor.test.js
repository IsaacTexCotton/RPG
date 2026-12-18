'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../app/engine.js');

const nova = (o = {}) => E.newCampaign({ title: 'T', genre: 'Sertão 1987', tone: 'Sombrio', name: 'Odair', concept: 'radialista', top: 'Mente', second: 'Lábia', created: 1, rev: 0, ...o });
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };

test('resultado do teste: 10+ pleno, 7-9 custo, 6- falha', () => {
  assert.equal(E.outcomeOf(12), 'full');
  assert.equal(E.outcomeOf(10), 'full');
  assert.equal(E.outcomeOf(9), 'cost');
  assert.equal(E.outcomeOf(7), 'cost');
  assert.equal(E.outcomeOf(6), 'fail');
  assert.equal(E.outcomeOf(2), 'fail');
});

test('campanha nova: +2 e +1, vida 6, sem segredos', () => {
  const S = nova();
  assert.deepEqual(S.hero.stats, { Corpo: 0, Mente: 2, Lábia: 1, Furtividade: 0 });
  assert.equal(S.hero.hp, 6); assert.equal(S.hero.hpMax, 6);
  assert.equal(S.secrets, ''); assert.equal(S.v, 2); assert.equal(S.reviewed, true);
});

test('parseInput: (( )) é conversa fora do personagem', () => {
  assert.deepEqual(E.parseInput('Abro a porta'), { kind: 'turn', text: 'Abro a porta' });
  assert.deepEqual(E.parseInput('((posso rolar?))'), { kind: 'ooc', text: 'posso rolar?' });
  assert.deepEqual(E.parseInput('((sem fechar'), { kind: 'ooc', text: 'sem fechar' });
  assert.deepEqual(E.parseInput('((a)) e depois faço b'), { kind: 'turn', text: '((a)) e depois faço b' });
});

test('dados: a fila de dados já rolados é usada antes de rolar de novo', () => {
  const S = nova(); S.diceQueue = [{ sides: 6, value: 5 }, { sides: 20, value: 17 }];
  assert.equal(E.drawDie(S, 6, () => 1), 5);
  assert.equal(E.drawDie(S, 6, () => 3), 3, 'fila vazia para d6: rola de verdade');
  assert.deepEqual(S.diceQueue, [{ sides: 20, value: 17 }]);
  assert.deepEqual(S.turnDice, [{ sides: 6, value: 5 }, { sides: 6, value: 3 }]);
});

test('jogada que falha: volta ao estado de antes e devolve os dados à fila', () => {
  const S = nova(); S.rev = 3;
  const before = E.beginTurn(S, false);
  E.drawDie(S, 6, () => 4); E.drawDie(S, 6, () => 2);
  S.hero.hp = 1; S.rev = 4;
  const R = E.rollback(before, S);
  assert.equal(R.hero.hp, 6, 'a vida volta');
  assert.equal(R.rev, 4, 'a revisão nunca anda para trás');
  assert.deepEqual(R.diceQueue.map(d => d.value), [4, 2]);
  assert.deepEqual(R.turnDice, []);
});

test('conversa fora do personagem não apaga os dados da jogada anterior', () => {
  const S = nova(); S.turnDice = [{ sides: 6, value: 3 }];
  E.beginTurn(S, true);
  assert.equal(S.turnDice.length, 1);
  E.beginTurn(S, false);
  assert.equal(S.turnDice.length, 0);
});

test('afterTurn: conta o turno e a cena parada', () => {
  const S = nova();
  E.afterTurn(S, { sceneChanged: false }); E.afterTurn(S, { sceneChanged: false });
  assert.equal(S.turn, 2); assert.equal(S.sceneTurns, 2);
  E.afterTurn(S, { sceneChanged: true });
  assert.equal(S.sceneTurns, 0);
});

test('update_state: vida limitada entre 0 e o máximo, com aviso para valor ruim', () => {
  const S = nova();
  E.applyUpdate(S, { hp_delta: -10 }); assert.equal(S.hero.hp, 0);
  E.applyUpdate(S, { hp_delta: 99 }); assert.equal(S.hero.hp, 6);
  const r = E.applyUpdate(S, { hp_delta: 'muito' });
  assert.equal(S.hero.hp, 6); assert.equal(r.warnings.length, 1);
});

test('update_state: itens entram, saem, e item que não existe avisa', () => {
  const S = nova();
  E.applyUpdate(S, { add_items: ['facão', 'lanterna'] });
  const r = E.applyUpdate(S, { remove_items: ['lanterna', 'espada'] });
  assert.deepEqual(S.hero.items, ['facão']);
  assert.equal(r.warnings.length, 1);
});

test('relógios: cria, avança, completa e sai da lista com um fato', () => {
  const S = nova();
  E.applyUpdate(S, { clock: { name: 'Seca', value: 1, max: 4 } });
  assert.equal(S.clocks.length, 1);
  const id = S.clocks[0].id;
  E.applyUpdate(S, { clock: { id, value: 3 } });
  assert.equal(S.clocks[0].value, 3);
  const r = E.applyUpdate(S, { clock: { id, value: 4 } });
  assert.deepEqual(r.completed, ['Seca']);
  assert.equal(S.clocks.length, 0);
  assert.ok(S.diary.facts.some(f => f.text.includes('Seca')));
});

test('relógios: no máximo 8, o nono vira aviso', () => {
  const S = nova();
  for (let i = 0; i < 8; i++) E.applyUpdate(S, { clock: { name: 'R' + i, value: 0, max: 4 } });
  const r = E.applyUpdate(S, { clock: { name: 'Extra', value: 0 } });
  assert.equal(S.clocks.length, 8); assert.equal(r.warnings.length, 1);
});

test('NPC: nome quase igual não cria duplicata, avisa', () => {
  const S = nova();
  E.applyUpdate(S, { npc: { name: 'Prefeito Valdemar', note: 'suado' } });
  const r = E.applyUpdate(S, { npc: { name: 'Prefeito Valdemar (disfarçado)' } });
  assert.equal(S.diary.npcs.length, 1); assert.equal(r.warnings.length, 1);
  E.applyUpdate(S, { npc: { id: S.diary.npcs[0].id, want: 'água' } });
  assert.equal(S.diary.npcs[0].want, 'água');
});

test('fatos e fios: repetido não entra, grande demais avisa', () => {
  const S = nova();
  E.applyUpdate(S, { fact: 'O prefeito mente.' }); E.applyUpdate(S, { fact: 'o prefeito mente.' });
  assert.equal(S.diary.facts.length, 1);
  const r = E.applyUpdate(S, { fact: 'x'.repeat(301) });
  assert.equal(S.diary.facts.length, 1); assert.equal(r.warnings.length, 1);
  E.applyUpdate(S, { thread: 'Quem avisou o inimigo?' });
  const id = S.diary.threads[0].id;
  E.applyUpdate(S, { close_threads: [id] });
  assert.equal(S.diary.threads.length, 0);
});

test('update_state: mudar de local marca a cena como mudada', () => {
  const S = nova(); S.location = 'Poço';
  assert.equal(E.applyUpdate(S, { location: 'Pensão' }).sceneChanged, true);
  assert.equal(E.applyUpdate(S, { location: 'pensão' }).sceneChanged, false);
  assert.equal(E.applyUpdate(S, { scene_changed: true }).sceneChanged, true);
});

test('segredos: troca, acrescenta e recusa passar de 9000', () => {
  const S = nova();
  assert.equal(E.applySecrets(S, { text: 'A' }).ok, true);
  E.applySecrets(S, { text: 'B', mode: 'append' });
  assert.equal(S.secrets, 'A\nB');
  const r = E.applySecrets(S, { text: 'x'.repeat(9001), mode: 'replace' });
  assert.equal(r.ok, false); assert.equal(S.secrets, 'A\nB');
  assert.equal(E.applySecrets(S, { text: '  ' }).ok, false);
});

test('prompt: segredos vão ao mestre, mas ficam fora do trecho da jogada', () => {
  const S = nova(); S.secrets = 'O prefeito vendeu a água.';
  const p = E.buildPrompt(S, 'turn', 'Abro a porta');
  assert.ok(p.includes('O prefeito vendeu a água.'));
  const [antes, agora] = p.split('=== AGORA ===');
  assert.ok(antes.includes('ANOTAÇÕES SECRETAS'));
  assert.ok(!agora.includes('vendeu a água'));
  assert.ok(agora.includes('AÇÃO DO JOGADOR: Abro a porta'));
});

test('prompt: abertura, jogada e conversa têm instruções diferentes', () => {
  const S = nova();
  assert.match(E.buildPrompt(S, 'open'), /SESSÃO ZERO CONCLUÍDA/);
  assert.match(E.buildPrompt(S, 'ooc', 'dúvida'), /FORA DO PERSONAGEM: dúvida/);
  assert.doesNotMatch(E.buildPrompt(S, 'ooc', 'dúvida'), /AÇÃO DO JOGADOR/);
});

test('prompt: regras dizem que quem rola é a ferramenta e o mestre não revela segredos', () => {
  const p = E.buildPrompt(nova(), 'turn', 'x');
  assert.match(p, /roll_check/); assert.match(p, /NÃO aparece na narração/);
});

test('dicas ao mestre: narração longa, cena parada e mesma pergunta duas vezes', () => {
  const S = nova();
  S.log = [{ id: 'a', kind: 'gm', text: 'palavra '.repeat(200) + '\n\no que você faz?' }];
  assert.ok(E.narrationHints(S).some(h => /palavras/.test(h)));
  S.log = [{ id: 'a', kind: 'gm', text: 'Algo. O que você faz?' }, { id: 'b', kind: 'gm', text: 'Outro. O que você faz?' }];
  assert.ok(E.narrationHints(S).some(h => /mesma pergunta/.test(h)));
  S.log = []; S.sceneTurns = 3;
  assert.ok(E.narrationHints(S).some(h => /parada/.test(h)));
  S.sceneTurns = 0; assert.deepEqual(E.narrationHints(S), []);
});

test('resumo: só começa com 49 entradas e mantém as 24 mais novas', () => {
  const S = nova();
  S.log = Array.from({ length: 48 }, (_, i) => ({ id: 'e' + i, kind: 'gm', text: 'cena ' + i }));
  assert.equal(E.compactPlan(S), null);
  S.log.push({ id: 'e48', kind: 'gm', text: 'cena 48' });
  const plan = E.compactPlan(S);
  assert.equal(plan.ids.length, 25);
  assert.equal(plan.ids[0], 'e0');
  assert.ok(E.applySummary(S, plan.ids, 'Resumo.'));
  assert.equal(S.log.length, 24); assert.equal(S.log[0].id, 'e25'); assert.equal(S.diary.summary, 'Resumo.');
});

test('resumo: texto vazio, grande demais ou de entradas que sumiram é recusado', () => {
  const S = nova();
  S.log = [{ id: 'a', kind: 'gm', text: 'x' }];
  assert.equal(E.applySummary(S, ['a'], '   '), false);
  assert.equal(E.applySummary(S, ['a'], 'y'.repeat(4001)), false);
  assert.equal(E.applySummary(S, ['zzz'], 'ok'), false);
  assert.equal(S.log.length, 1);
});

test('save de outro aparelho: só recarrega se for mais novo e de outra página', () => {
  assert.equal(E.saveDecision({ rev: 3, by: 'a' }, { v: 2, rev: 5, by: 'b' }), 'reload');
  assert.equal(E.saveDecision({ rev: 3, by: 'a' }, { v: 2, rev: 5, by: 'a' }), 'write');
  assert.equal(E.saveDecision({ rev: 5, by: 'a' }, { v: 2, rev: 5, by: 'b' }), 'write');
  assert.equal(E.saveDecision({ rev: 3, by: 'a' }, null), 'write');
  assert.equal(E.saveDecision({ rev: 3, by: 'a' }, { v: 1, rev: 9, by: 'b' }), 'write', 'formato antigo nunca sobrescreve');
});

test('migrar: formato antigo vira o novo e pede revisão do diário', () => {
  const velho = { hero: { name: 'Ana', hp: 3, hpMax: 6, stats: { Corpo: 2 } }, diary: { facts: ['um fato'], threads: ['um fio'] }, clocks: [{ name: 'R', value: 9, max: 6 }], log: [{ kind: 'gm', text: 'oi' }] };
  const S = E.migrate(velho);
  assert.equal(S.v, 2); assert.equal(S.reviewed, false);
  assert.equal(S.diary.facts[0].text, 'um fato'); assert.ok(Number.isInteger(S.diary.facts[0].id));
  assert.equal(S.clocks[0].value, 6, 'valor limitado ao máximo');
  assert.equal(S.hero.stats.Mente, 0);
  assert.equal(S.log[0].id, 'm0');
});

test('migrar: lixo no save não derruba nada', () => {
  const S = E.migrate({ v: 2, hero: 'x', log: [null, { kind: 'roll' }, { kind: 'zzz' }], clocks: 'a', diary: 5 });
  assert.equal(S.log.length, 0); assert.equal(S.clocks.length, 0); assert.equal(S.hero.hp, 6);
});

test('exportar e importar: ida e volta guarda tudo; arquivo errado é recusado', () => {
  const S = nova(); S.log = [{ id: 'a', kind: 'gm', text: 'oi' }]; S.secrets = 'segredo';
  const r = E.importSave(E.exportSave(S));
  assert.equal(r.ok, true); assert.equal(r.S.secrets, 'segredo'); assert.equal(r.S.log[0].text, 'oi');
  assert.equal(E.importSave('{não é json').ok, false);
  assert.equal(E.importSave('{"app":"outra"}').ok, false);
  assert.equal(E.importSave(JSON.stringify({ app: 'mesa-de-rpg', campanha: { hero: { name: '' }, log: [] } })).ok, false);
});

test('revisão: relógio completo e repetido entram como sugestão', () => {
  const S = nova();
  S.clocks = [{ id: 1, name: 'Seca', value: 6, max: 6 }, { id: 2, name: 'Chuva', value: 1, max: 4 }, { id: 3, name: 'chuva', value: 2, max: 4 }];
  const r = E.codeReview(S);
  assert.deepEqual(r.map(x => x.id).sort(), [1, 2], 'completo e o repetido de menor valor');
  E.applyReview(S, r);
  assert.deepEqual(S.clocks.map(c => c.id), [3], 'fica o repetido mais avançado');
});

test('revisão do mestre: só aceita o que existe no diário', () => {
  const S = nova();
  S.diary.threads = [{ id: 7, text: 'fio' }]; S.diary.npcs = [{ id: 1, name: 'A', want: '', view: '', note: 'n1' }, { id: 2, name: 'A.', want: 'x', view: '', note: 'n2' }];
  const got = E.parseReview(S, { itens: [
    { type: 'thread', id: 7, reason: 'r' }, { type: 'thread', id: 99, reason: 'r' },
    { type: 'npc', keep: 1, remove: 2, name: 'Antônio', reason: 'r' }, { type: 'npc', keep: 1, remove: 1, name: 'x' }, 'lixo'] });
  assert.equal(got.length, 2);
  E.applyReview(S, got);
  assert.equal(S.diary.threads.length, 0);
  assert.equal(S.diary.npcs.length, 1); assert.equal(S.diary.npcs[0].name, 'Antônio'); assert.equal(S.diary.npcs[0].want, 'x');
});

test('normName: ignora acento, caixa e o que está entre parênteses', () => {
  assert.equal(E.normName('Prefeito Valdemar (disfarçado)'), 'prefeito valdemar');
  assert.equal(E.normName('  ÁGUA  '), 'agua');
});
