'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const F = require('../../app/nucleo/formato.js');

test('tokensInline: texto, negrito e itálico', () => {
  assert.deepEqual(F.tokensInline('a **b** e *c* d'), [
    { tipo: 'texto', texto: 'a ' },
    { tipo: 'negrito', texto: 'b' },
    { tipo: 'texto', texto: ' e ' },
    { tipo: 'italico', texto: 'c' },
    { tipo: 'texto', texto: ' d' },
  ]);
});

test('tokensInline: asterisco sem par fica como texto', () => {
  assert.deepEqual(F.tokensInline('2 * 3 = 6'), [{ tipo: 'texto', texto: '2 * 3 = 6' }]);
  assert.deepEqual(F.tokensInline(''), []);
});

test('tokensInline: HTML do modelo continua sendo texto puro', () => {
  const t = F.tokensInline('<img src=x onerror="alert(1)"> **<b>x</b>**');
  assert.equal(t[0].tipo, 'texto');
  assert.ok(t[0].texto.includes('<img src=x'));
  assert.deepEqual(t[1], { tipo: 'negrito', texto: '<b>x</b>' });
});

test('paragrafos: separa por linha em branco, apara e mantém quebras simples', () => {
  assert.deepEqual(F.paragrafos('um\ndois\n\n\n  três  \n\n'), [['um', 'dois'], ['três']]);
  assert.deepEqual(F.paragrafos(''), []);
  assert.deepEqual(F.paragrafos(null), []);
});
