'use strict';
// O mapa do código (npm run mapa) precisa listar toda função que o motor exporta, e caber em pouco espaço.
const test = require('node:test');
const assert = require('node:assert');
const Engine = require('../../app/engine.js');
const { mapa } = require('../../ferramentas/mapa.js');

test('o mapa lista toda função exportada pelo motor', () => {
  const saida = mapa();
  const motor = saida.split('app/index.html')[0];
  const faltam = Object.keys(Engine).filter(k => typeof Engine[k] === 'function')
    .filter(k => !new RegExp(`\\s\\d+ ${k.replace(/\$/g, '\\$')}(\\s|$)`).test(motor));
  assert.deepStrictEqual(faltam, []);
});

test('o mapa inteiro cabe em 4 KB', () => {
  assert.ok(Buffer.byteLength(mapa()) < 4096);
});

test('o filtro devolve o intervalo de linhas da definição', () => {
  assert.match(mapa('applyUpdate'), /^app\/engine\.js:\d+-\d+ applyUpdate$/m);
  assert.match(mapa('nada-com-esse-nome'), /Nenhuma definição/);
});
