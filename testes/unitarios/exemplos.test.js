'use strict';
// Os exemplos de exemplos/ continuam válidos para o motor e pequenos.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const E = require('../../app/engine.js');
const ler = n => JSON.parse(fs.readFileSync(path.join(__dirname, '../../exemplos', n), 'utf8'));

test('campanha curta abre no motor com regras e monta o prompt do mestre', () => {
  const S = E.migrate(ler('campanha-curta.json'));
  assert.ok(S.rules, 'tem regras da etapa 2');
  assert.equal(S.diary.facts.length, 1); assert.equal(S.diary.threads.length, 1);
  assert.equal(S.diary.npcs.length, 1); assert.equal(S.clocks.length, 1); assert.equal(S.hero.missions.length, 1);
  assert.match(E.buildPrompt(S, 'turn', 'Tereza sobe a torre.'), /Seu Bento/);
});

test('campanha antiga abre sem regras (só o núcleo)', () => {
  const S = E.migrate(ler('campanha-antiga.json'));
  assert.equal(S.rules, null);
  assert.equal(E.guessGenre(S.genre), 'sistema');
});

test('cada exemplo tem menos de 5 KB', () => {
  for (const n of fs.readdirSync(path.join(__dirname, '../../exemplos')).filter(n => n.endsWith('.json')))
    assert.ok(fs.statSync(path.join(__dirname, '../../exemplos', n)).size < 5120, n);
});
