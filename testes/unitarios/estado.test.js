'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../app/nucleo/estado.js');

const form = { title: '', genre: 'Mundo de teste', tone: 'Sombrio', limits: '', name: 'Heroína Teste', concept: 'personagem inventada', top: 'Corpo', second: 'Lábia' };
const nova = () => E.novaCampanha(form, 1000);

test('novaCampanha: +2 no ponto forte, +1 no segundo, 0 nos demais, vida 6', () => {
  const c = nova();
  assert.deepEqual(c.hero.stats, { Corpo: 2, Mente: 0, 'Lábia': 1, Furtividade: 0 });
  assert.equal(c.hero.hp, 6);
  assert.equal(c.hero.hpMax, 6);
  assert.equal(c.title, 'Campanha sem nome');
  assert.equal(c.created, 1000);
  assert.deepEqual(c.log, []);
  assert.equal(c.secrets, '');
});

test('vida: dano, cura, e limites em 0 e no máximo', () => {
  const c = nova();
  let r = E.atualizar(c, { hp_delta: -2 });
  assert.equal(c.hero.hp, 4);
  assert.deepEqual(r.visiveis, ['Vida −2']);
  r = E.atualizar(c, { hp_delta: 1 });
  assert.equal(c.hero.hp, 5);
  assert.deepEqual(r.visiveis, ['Vida +1']);
  E.atualizar(c, { hp_delta: 50 });
  assert.equal(c.hero.hp, 6);
  r = E.atualizar(c, { hp_delta: -99 });
  assert.equal(c.hero.hp, 0);
  assert.equal(r.zerou, true);
  assert.match(r.aviso, /herói caiu/);
});

test('vida: valores que não são número, ou 0, são ignorados; fração é truncada', () => {
  const c = nova();
  E.atualizar(c, { hp_delta: 'muito' });
  E.atualizar(c, { hp_delta: NaN });
  E.atualizar(c, { hp_delta: 0 });
  assert.equal(c.hero.hp, 6);
  E.atualizar(c, { hp_delta: -1.9 });
  assert.equal(c.hero.hp, 5);
});

test('itens: adiciona, corta em 5 por chamada, 80 caracteres e 30 no total', () => {
  const c = nova();
  E.atualizar(c, { add_items: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] });
  assert.equal(c.hero.items.length, 5);
  E.atualizar(c, { add_items: ['x'.repeat(200)] });
  assert.equal(c.hero.items[5].length, 80);
  for (let i = 0; i < 10; i++) E.atualizar(c, { add_items: ['i1', 'i2', 'i3', 'i4', 'i5'] });
  assert.equal(c.hero.items.length, 30);
});

test('itens: remove por trecho do nome, nos dois sentidos, e ignora o que não existe', () => {
  const c = nova();
  E.atualizar(c, { add_items: ['lanterna a óleo', 'facão'] });
  let r = E.atualizar(c, { remove_items: ['lanterna'] });
  assert.deepEqual(c.hero.items, ['facão']);
  assert.deepEqual(r.visiveis, ['Perdeu: lanterna a óleo']);
  E.atualizar(c, { remove_items: ['o facão enferrujado de ferro'] });
  assert.deepEqual(c.hero.items, []);
  r = E.atualizar(c, { remove_items: ['corda'] });
  assert.deepEqual(r.visiveis, []);
});

test('local e vínculo: aparam espaços e limitam o tamanho', () => {
  const c = nova();
  E.atualizar(c, { location: '  Poço  ', bond: 'b'.repeat(500) });
  assert.equal(c.location, 'Poço');
  assert.equal(c.hero.bond.length, 200);
  E.atualizar(c, { location: '   ' });
  assert.equal(c.location, 'Poço');
  E.atualizar(c, { location: 'l'.repeat(300) });
  assert.equal(c.location.length, 100);
});

test('relógios: cria, atualiza, limita o valor ao máximo e avisa quando completa', () => {
  const c = nova();
  let r = E.atualizar(c, { clock: { name: 'A seca', value: 1, max: 6 } });
  assert.deepEqual(c.clocks, [{ name: 'A seca', value: 1, max: 6 }]);
  assert.deepEqual(r.visiveis, ['Relógio “A seca” 1/6']);
  r = E.atualizar(c, { clock: { name: 'a seca', value: 3 } });
  assert.equal(c.clocks.length, 1);
  assert.equal(c.clocks[0].value, 3);
  r = E.atualizar(c, { clock: { name: 'A seca', value: 99 } });
  assert.equal(c.clocks[0].value, 6);
  assert.match(r.aviso, /completo/);
  r = E.atualizar(c, { clock: { name: 'A seca', value: -5 } });
  assert.equal(c.clocks[0].value, 0);
});

test('relógios: máximo entre 2 e 12 e no máximo 8 relógios', () => {
  const c = nova();
  E.atualizar(c, { clock: { name: 'curto', value: 0, max: 1 } });
  assert.equal(c.clocks[0].max, 2);
  E.atualizar(c, { clock: { name: 'longo', value: 0, max: 50 } });
  assert.equal(c.clocks[1].max, 12);
  for (let i = 0; i < 10; i++) E.atualizar(c, { clock: { name: 'r' + i, value: 0 } });
  assert.equal(c.clocks.length, 8);
  assert.equal(c.clocks[7].name, 'r9');
});

test('relógios: remover', () => {
  const c = nova();
  E.atualizar(c, { clock: { name: 'A seca', value: 1 } });
  E.atualizar(c, { remove_clock: 'a SECA' });
  assert.deepEqual(c.clocks, []);
});

test('fatos, pessoas e fios abertos entram no diário com limites', () => {
  const c = nova();
  for (let i = 0; i < 70; i++) E.atualizar(c, { fact: 'fato ' + i });
  assert.equal(c.diary.facts.length, 60);
  assert.equal(c.diary.facts[0], 'fato 10');
  for (let i = 0; i < 25; i++) E.atualizar(c, { thread: 'fio ' + i });
  assert.equal(c.diary.threads.length, 20);
  E.atualizar(c, { close_thread: 'FIO 24' });
  assert.ok(!c.diary.threads.includes('fio 24'));
  assert.equal(c.diary.threads.length, 19);
});

test('pessoas: atualiza pelo nome sem duplicar e limita a 40', () => {
  const c = nova();
  E.atualizar(c, { npc: { name: 'Valdemar', note: 'nervoso' } });
  E.atualizar(c, { npc: { name: 'valdemar', note: 'foragido' } });
  assert.deepEqual(c.diary.npcs, [{ name: 'Valdemar', note: 'foragido' }]);
  for (let i = 0; i < 50; i++) E.atualizar(c, { npc: { name: 'npc' + i, note: 'n' } });
  assert.equal(c.diary.npcs.length, 40);
});

test('mudanças só no diário não aparecem na tela', () => {
  const c = nova();
  const r = E.atualizar(c, { fact: 'segredo descoberto', npc: { name: 'X', note: 'y' }, thread: 'z' });
  assert.deepEqual(r.visiveis, []);
});

test('atualizar devolve o retorno que o mestre recebe', () => {
  const c = nova();
  const r = E.atualizar(c, { hp_delta: -1, add_items: ['corda'], location: 'Beco' });
  assert.equal(r.retorno.ok, true);
  assert.equal(r.retorno.vida, 5);
  assert.deepEqual(r.retorno.itens, ['corda']);
  assert.equal(r.retorno.local, 'Beco');
});

test('segredos: substitui ou acrescenta, com limites de 6000 por chamada e 9000 no total', () => {
  const c = nova();
  E.gravarSegredos(c, { text: 'um' });
  E.gravarSegredos(c, { text: 'dois', mode: 'append' });
  assert.equal(c.secrets, 'um\ndois');
  E.gravarSegredos(c, { text: 'novo' });
  assert.equal(c.secrets, 'novo');
  E.gravarSegredos(c, { text: 'x'.repeat(8000) });
  assert.equal(c.secrets.length, 6000);
  E.gravarSegredos(c, { text: 'y'.repeat(6000), mode: 'append' });
  assert.equal(c.secrets.length, 9000);
  assert.ok(c.secrets.endsWith('y'.repeat(6000)));
});

test('normalizar completa um documento antigo ou incompleto', () => {
  const c = { hero: { stats: { Corpo: 1 } } };
  E.normalizar(c);
  assert.equal(c.hero.stats.Mente, 0);
  assert.deepEqual(c.hero.items, []);
  assert.deepEqual(c.clocks, []);
  assert.deepEqual(c.log, []);
  assert.deepEqual(c.diary, { facts: [], npcs: [], threads: [], summary: '' });
  assert.equal(c.settings.tier, 'default');
  assert.equal(c.secrets, '');
});

test('resumo das cenas: só passa de 48 entradas, e junta as 24 mais antigas', () => {
  const c = nova();
  c.log = Array.from({ length: 48 }, (_, i) => ({ id: 'e' + i, kind: 'gm', text: 't' }));
  assert.equal(E.precisaComprimir(c), false);
  c.log.push({ id: 'e48', kind: 'gm', text: 't' });
  assert.equal(E.precisaComprimir(c), true);
  const antigas = E.antigas(c);
  assert.equal(antigas.length, 24);
  assert.equal(antigas[0].id, 'e0');
  E.aplicarResumo(c, antigas.map(e => e.id), 'Resumo novo.');
  assert.equal(c.log.length, 25);
  assert.equal(c.log[0].id, 'e24');
  assert.equal(c.diary.summary, 'Resumo novo.');
});

test('resumo vazio não apaga nada; resumo gigante é cortado em 2500', () => {
  const c = nova();
  c.log = [{ id: 'a', kind: 'gm', text: 't' }];
  E.aplicarResumo(c, ['a'], '   ');
  assert.equal(c.log.length, 1);
  assert.equal(c.diary.summary, '');
  E.aplicarResumo(c, ['a'], 'r'.repeat(5000));
  assert.equal(c.diary.summary.length, 2500);
  assert.equal(c.log.length, 0);
});

test('tamanho: o pior caso plausível (48 cenas de 3000 caracteres e o diário cheio) cabe em 256 KiB', () => {
  const c = nova();
  c.diary.summary = 'r'.repeat(2500);
  c.secrets = 's'.repeat(9000);
  for (let i = 0; i < 60; i++) c.diary.facts.push('f'.repeat(300));
  for (let i = 0; i < 40; i++) c.diary.npcs.push({ name: 'n'.repeat(60), note: 'x'.repeat(300) });
  for (let i = 0; i < 20; i++) c.diary.threads.push('t'.repeat(200));
  const cena = 'Você sente o vento sobre a água, então não responde. '.repeat(58); // ~3000 caracteres de português
  c.log = Array.from({ length: 48 }, (_, i) => ({ id: 'e' + i, kind: 'gm', text: cena }));
  assert.ok(E.tamanhoBytes(c) < 256 * 1024, 'passou de 256 KiB: ' + E.tamanhoBytes(c));
});

test('aparar: se o documento ficar grande, descarta as cenas mais antigas até caber', () => {
  const c = nova();
  c.log = Array.from({ length: 48 }, (_, i) => ({ id: 'e' + i, kind: 'gm', text: 'á'.repeat(8000) }));
  assert.ok(E.tamanhoBytes(c) > 200 * 1024);
  const tirou = E.aparar(c, 200 * 1024);
  assert.ok(tirou > 0);
  assert.ok(E.tamanhoBytes(c) <= 200 * 1024);
  assert.equal(c.log[c.log.length - 1].id, 'e47');
});

test('aparar: não mexe num documento pequeno e mantém ao menos 4 cenas', () => {
  const c = nova();
  c.log = [{ id: 'a', kind: 'gm', text: 'oi' }];
  assert.equal(E.aparar(c, 200 * 1024), 0);
  c.log = Array.from({ length: 10 }, (_, i) => ({ id: 'e' + i, kind: 'gm', text: 'x'.repeat(100000) }));
  E.aparar(c, 1000);
  assert.equal(c.log.length, 4);
});
