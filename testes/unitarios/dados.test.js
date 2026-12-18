'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const D = require('../../app/nucleo/dados.js');

test('resultadoDe: limites 6, 7, 9 e 10', () => {
  assert.equal(D.resultadoDe(2), 'fail');
  assert.equal(D.resultadoDe(6), 'fail');
  assert.equal(D.resultadoDe(7), 'cost');
  assert.equal(D.resultadoDe(9), 'cost');
  assert.equal(D.resultadoDe(10), 'full');
  assert.equal(D.resultadoDe(14), 'full');
});

test('rótulos dos resultados', () => {
  assert.equal(D.OUT_TXT.full, 'Sucesso pleno');
  assert.equal(D.OUT_TXT.cost, 'Sucesso com custo');
  assert.equal(D.OUT_TXT.fail, 'Falha');
});

test('rolarTeste soma os dois dados e o atributo', () => {
  const seq = [4, 5];
  const fonte = () => seq.shift();
  const r = D.rolarTeste(2, fonte);
  assert.deepEqual(r.dice, [4, 5]);
  assert.equal(r.total, 11);
  assert.equal(r.out, 'full');
});

test('rolarTeste: com 3 e 3, atributo 0 dá falha (6) e atributo +1 dá custo (7)', () => {
  assert.equal(D.rolarTeste(0, () => 3).out, 'fail');
  assert.equal(D.rolarTeste(1, () => 3).out, 'cost');
});

test('fonteSegura devolve só valores de 1 a n e usa todas as faces', () => {
  const f = D.fonteSegura();
  const vistos = new Set();
  for (let i = 0; i < 2000; i++) {
    const v = f(6);
    assert.ok(Number.isInteger(v) && v >= 1 && v <= 6, 'fora da faixa: ' + v);
    vistos.add(v);
  }
  assert.equal(vistos.size, 6);
});

test('fonteSegura funciona com 2 e com 100 lados', () => {
  const f = D.fonteSegura();
  for (let i = 0; i < 500; i++) {
    assert.ok([1, 2].includes(f(2)));
    const v = f(100);
    assert.ok(v >= 1 && v <= 100);
  }
});

test('oráculo: 1-2 não, 3-4 sim com complicação, 5-6 sim', () => {
  assert.equal(D.respostaOraculo(1), 'não');
  assert.equal(D.respostaOraculo(2), 'não');
  assert.equal(D.respostaOraculo(3), 'sim, mas com complicação');
  assert.equal(D.respostaOraculo(4), 'sim, mas com complicação');
  assert.equal(D.respostaOraculo(5), 'sim');
  assert.equal(D.respostaOraculo(6), 'sim');
  const o = D.oraculo(() => 5);
  assert.deepEqual(o, { d: 5, r: 'sim' });
});

test('rolarDados limita quantidade (1 a 10) e lados (2 a 100)', () => {
  const um = () => 1;
  assert.equal(D.rolarDados(0, 6, um).count, 1);
  assert.equal(D.rolarDados(99, 6, um).count, 10);
  assert.equal(D.rolarDados(2, 1, um).sides, 2);
  assert.equal(D.rolarDados(2, 500, um).sides, 100);
  assert.equal(D.rolarDados(undefined, undefined, um).sides, 6);
  assert.equal(D.rolarDados('3', '8', um).count, 3);
});

test('rolarDados soma os dados', () => {
  const r = D.rolarDados(3, 6, () => 4);
  assert.deepEqual(r.dice, [4, 4, 4]);
  assert.equal(r.sum, 12);
});

test('clamp', () => {
  assert.equal(D.clamp(5, 0, 6), 5);
  assert.equal(D.clamp(-3, 0, 6), 0);
  assert.equal(D.clamp(99, 0, 6), 6);
});
