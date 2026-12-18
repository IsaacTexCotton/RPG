'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../app/nucleo/estado.js');
const P = require('../../app/nucleo/prompt.js');

const form = { title: 'Seca', genre: 'Terror no sertão', tone: 'Sombrio', limits: 'nada gráfico demais', name: 'Odair', concept: 'radialista', top: 'Mente', second: 'Corpo' };
const nova = () => E.novaCampanha(form, 1);

test('regras: guardam o contrato do mestre', () => {
  for (const trecho of [
    'Nunca decida isso por ele',
    'chame roll_check ANTES de narrar',
    'Nunca liste opções numeradas',
    'write_secrets e NÃO aparece na narração',
    'Chame TODAS as ferramentas antes de escrever',
    'português do Brasil',
  ]) assert.ok(P.RULES.includes(trecho), 'faltou: ' + trecho);
});

test('abertura: pede o preparo secreto e não tem ação do jogador', () => {
  const t = P.montar(nova(), 'open');
  assert.ok(t.includes('SESSÃO ZERO CONCLUÍDA'));
  assert.ok(t.includes('write_secrets'));
  assert.ok(!t.includes('AÇÃO DO JOGADOR'));
});

test('jogada: traz a ação do jogador no fim', () => {
  const t = P.montar(nova(), 'turn', 'Abro a porta.');
  assert.ok(t.endsWith('Resolva a ação seguindo as regras e continue a história.'));
  assert.ok(t.includes('AÇÃO DO JOGADOR: Abro a porta.'));
});

test('estado: herói, atributos, vida, itens, relógios e limites do jogador', () => {
  const c = nova();
  E.atualizar(c, { add_items: ['facão'], clock: { name: 'A seca', value: 2, max: 6 }, location: 'Poço', hp_delta: -1 });
  const t = P.montar(c, 'turn', 'x');
  assert.ok(t.includes('HERÓI: Odair, radialista'));
  assert.ok(t.includes('Corpo +1'));
  assert.ok(t.includes('Mente +2'));
  assert.ok(t.includes('VIDA: 5/6'));
  assert.ok(t.includes('ITENS: facão'));
  assert.ok(t.includes('RELÓGIOS: A seca 2/6'));
  assert.ok(t.includes('LIMITES DO JOGADOR (não mostrar): nada gráfico demais'));
});

test('segredos: vão no prompt, antes do trecho "AGORA"', () => {
  const c = nova();
  c.secrets = 'O prefeito vendeu a água.';
  const t = P.montar(c, 'turn', 'Olho em volta.');
  const [antes, agora] = t.split('=== AGORA ===');
  assert.ok(antes.includes('O prefeito vendeu a água.'));
  assert.ok(!agora.includes('prefeito'));
  assert.ok(P.montar(nova(), 'turn', 'x').includes('(ainda vazias)'));
});

test('cenas recentes: só as 16 últimas', () => {
  const c = nova();
  c.log = Array.from({ length: 20 }, (_, i) => ({ id: 'e' + i, kind: 'gm', text: 'cena-' + i + '-fim' }));
  const t = P.montar(c, 'turn', 'x');
  assert.ok(!t.includes('cena-3-fim'));
  assert.ok(t.includes('cena-4-fim'));
  assert.ok(t.includes('cena-19-fim'));
});

test('cenas recentes: entradas de sistema não entram', () => {
  const c = nova();
  c.log = [{ id: 'a', kind: 'sys', text: 'Vida −2' }, { id: 'b', kind: 'gm', text: 'oi' }];
  const t = P.montar(c, 'turn', 'x');
  assert.ok(!t.includes('Vida −2'));
  assert.ok(t.includes('MESTRE: oi'));
});

test('formato de cada tipo de entrada', () => {
  assert.equal(P.formatarEntrada({ kind: 'gm', text: 'a' }), 'MESTRE: a');
  assert.equal(P.formatarEntrada({ kind: 'player', text: 'b' }), 'JOGADOR: b');
  assert.equal(
    P.formatarEntrada({ kind: 'roll', attr: 'Corpo', dice: [4, 5], mod: 2, total: 11, out: 'full' }),
    '[ROLAGEM Corpo: 4+5 +2 = 11 → Sucesso pleno]',
  );
  assert.equal(
    P.formatarEntrada({ kind: 'roll', attr: 'Mente', dice: [1, 2], mod: -1, total: 2, out: 'fail' }),
    '[ROLAGEM Mente: 1+2 -1 = 2 → Falha]',
  );
  assert.equal(P.formatarEntrada({ kind: 'oracle', q: 'Há guarda?', r: 'sim' }), '[ORÁCULO "Há guarda?": sim]');
  assert.equal(P.formatarEntrada({ kind: 'dice', text: '2d6: [1, 2] = 3' }), '[2d6: [1, 2] = 3]');
  assert.equal(P.formatarEntrada({ kind: 'sys', text: 'x' }), null);
});

test('prompt do resumo: traz o resumo atual e os trechos', () => {
  const c = nova();
  c.diary.summary = 'Antes: chegou à cidade.';
  const t = P.promptResumo(c, [{ id: 'a', kind: 'gm', text: 'Algo respira.' }, { id: 'b', kind: 'sys', text: 'ignorar' }]);
  assert.ok(t.includes('até 300 palavras'));
  assert.ok(t.includes('Antes: chegou à cidade.'));
  assert.ok(t.includes('MESTRE: Algo respira.'));
  assert.ok(!t.includes('ignorar'));
  assert.ok(P.promptResumo(nova(), []).includes('(vazio)'));
});
