'use strict';
// Arquivo do diário: o que sai dos fatos, fios, pessoas e lembranças fica guardado e pode voltar.
// Plano: docs/superpowers/plans/2026-12-24-diario-arquivo-etapa1.md
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../../app/engine.js');

const nova = (genre = 'heroica', o = {}) => E.newCampaign({ title: 'T', genre: 'Mundo', tone: 'Sombrio', name: 'Odair', concept: 'radialista', top: 'Mente', second: 'Lábia',
  created: 1, rev: 0, rules: E.rulesFor(genre), ...o });
const pessoa = (S, q) => { E.applyUpdate(S, { npc: q }); return S.diary.npcs.find(n => n.name === q.name); };
const textos = S => S.diary.archive.map(e => e.text);

test('fato e fio que saem vão para o arquivo e voltam com o mesmo número', () => {
  const S = nova(); E.applyUpdate(S, { fact: 'A ponte caiu.', thread: 'Quem cortou a corda?' });
  const f = S.diary.facts.at(-1), t = S.diary.threads.at(-1);
  S.turn = 3;
  E.applyUpdate(S, { remove_facts: [f.id], close_threads: [t.id] });
  assert.deepEqual(S.diary.archive.map(e => [e.kind, e.text, e.why, e.turn]), [['fact', 'A ponte caiu.', 'done', 3], ['thread', 'Quem cortou a corda?', 'done', 3]]);
  assert.deepEqual(S.archive, S.diary.archive.map(e => e.uid));
  assert.equal(new Set(S.archive).size, 2);
  assert.equal(E.unarchive(S, S.archive[0]).ok, true);
  assert.deepEqual(S.diary.facts.at(-1), { id: f.id, text: 'A ponte caiu.' });
  assert.equal(S.archive.length, 1); assert.deepEqual(textos(S), ['Quem cortou a corda?']);
  assert.equal(E.unarchive(S, S.archive[0]).ok, true);
  assert.equal(S.diary.threads.at(-1).id, t.id); assert.deepEqual(S.archive, []);
  assert.equal(E.unarchive(S, 'não existe').ok, false);
});

test('pessoa removida vai inteira para o arquivo e volta inteira', () => {
  const S = nova();
  const n = pessoa(S, { name: 'Iolanda', note: 'parteira', want: 'o filho de volta', view: 'mentiroso', remember: 'O herói prometeu voltar.' });
  const antes = E.clone(n);
  E.applyUpdate(S, { remove_npc: n.id });
  const e = S.diary.archive[0];
  assert.equal(e.kind, 'npc'); assert.equal(e.why, 'done');
  assert.equal(e.text, 'Iolanda: parteira. Quer: o filho de volta. Vê o herói assim: mentiroso. Lembra: O herói prometeu voltar.');
  assert.equal(E.unarchive(S, e.uid).ok, true);
  assert.deepEqual(S.diary.npcs.at(-1), antes); assert.deepEqual(S.diary.archive, []);
});

test('lembranças juntadas vão para o arquivo com o nome da pessoa, e voltam', () => {
  const S = nova();
  const n = pessoa(S, { name: 'Iolanda', remember: 'Emprestou 10 réis.' });
  S.turn = 2; E.applyUpdate(S, { npc: { id: n.id, remember: 'Emprestou mais 5.' } });
  const ids = n.memory.map(m => m.id);
  S.turn = 7; E.applyUpdate(S, { npc: { id: n.id, merge_memories: ids, remember: 'Deve 15 réis.' } });
  assert.deepEqual(S.diary.archive.map(e => [e.kind, e.text, e.why, e.npcId, e.npcName, e.t, e.turn]),
    [['memory', 'Emprestou 10 réis.', 'merged', n.id, 'Iolanda', 0, 7], ['memory', 'Emprestou mais 5.', 'merged', n.id, 'Iolanda', 2, 7]]);
  assert.equal(E.unarchive(S, S.archive[1]).ok, true);
  assert.deepEqual(n.memory.map(m => [m.id, m.t, m.text]).sort((a, b) => a[1] - b[1]).map(m => m[2]), ['Deve 15 réis.', 'Emprestou mais 5.']);
});

test('correção pelo fix_diary marca fato, fio e pessoa como erro', () => {
  const S = nova(); E.applyUpdate(S, { fact: 'Fato errado.', thread: 'Fio errado?' });
  const n = pessoa(S, { name: 'Ninguém' });
  E.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id], close_threads: [S.diary.threads.at(-1).id], remove_npc: n.id }, { fix: true });
  assert.deepEqual(S.diary.archive.map(e => [e.kind, e.why]), [['fact', 'error'], ['thread', 'error'], ['npc', 'error']]);
});

test('arquivar, trazer e arquivar de novo gera identificador novo com o texto atual', () => {
  const S = nova(); E.applyUpdate(S, { fact: 'O poço secou.' });
  const id = S.diary.facts.at(-1).id;
  E.applyUpdate(S, { remove_facts: [id] });
  const primeiro = S.archive[0];
  E.unarchive(S, primeiro);
  S.diary.facts.at(-1).text = 'O poço voltou a secar.';
  E.applyUpdate(S, { remove_facts: [id] });
  assert.notEqual(S.archive[0], primeiro); assert.deepEqual(textos(S), ['O poço voltou a secar.']);
});

test('a marca de fato do motor vai para o arquivo e volta', () => {
  const S = nova('noir'); E.applyUpdate(S, { milestone: 'Desmascarou o delegado' });
  const f = S.diary.facts.at(-1); assert.equal(f.mark, true);
  E.applyUpdate(S, { remove_facts: [f.id] });
  assert.equal(S.diary.archive[0].mark, true);
  E.unarchive(S, S.archive[0]); assert.equal(S.diary.facts.at(-1).mark, true);
});

test('troca de nome vira lembrança, menos na correção de erro', () => {
  const S = nova();
  const n = pessoa(S, { name: 'Homem de capa' });
  E.applyUpdate(S, { npc: { id: n.id, name: 'Lauro' } });
  assert.deepEqual(n.memory.map(m => m.text), ['Antes se chamava: Homem de capa']);
  E.applyUpdate(S, { npc: { id: n.id, name: 'Lauro' } });
  assert.equal(n.memory.length, 1, 'mesmo nome não repete a lembrança');
  E.applyUpdate(S, { npc: { id: n.id, name: 'Mauro' } }, { fix: true });
  assert.equal(n.memory.length, 1);
});

test('Revisar diário: fio e texto antigo do fato ficam guardados, e a junção deixa as duas grafias', () => {
  const S = nova(); E.applyUpdate(S, { fact: 'O prefeito vendeu a', thread: 'Achar o poço' });
  const f = S.diary.facts.at(-1), t = S.diary.threads.at(-1);
  const a = pessoa(S, { name: 'Iolanda', note: 'parteira' }), b = pessoa(S, { name: 'Dona Iô', remember: 'Deu abrigo.' });
  E.applyReview(S, [{ type: 'thread', id: t.id }, { type: 'fact', id: f.id, text: 'O prefeito vendeu a água.' }, { type: 'npc', keep: a.id, remove: b.id, name: 'Iolanda Braga' }]);
  assert.deepEqual(S.diary.archive.map(e => [e.kind, e.text, e.why]), [['thread', 'Achar o poço', 'done'], ['fact', 'O prefeito vendeu a', 'merged']]);
  assert.equal(f.text, 'O prefeito vendeu a água.');
  assert.deepEqual(S.diary.npcs.map(n => n.name), ['Iolanda Braga']);
  assert.deepEqual(a.memory.map(m => m.text).sort(), ['Antes se chamava: Dona Iô', 'Antes se chamava: Iolanda', 'Deu abrigo.']);
  E.applyReview(S, [{ type: 'fact', id: f.id, text: 'O prefeito vendeu a água.' }]);
  assert.equal(S.diary.archive.length, 2, 'completar com o mesmo texto não arquiva nada');
});

test('trazer de volta funciona com a lista cheia e recusa o que não cabe no diário', () => {
  const S = nova(); E.applyUpdate(S, { thread: 'O primeiro fio' });
  E.applyUpdate(S, { close_threads: [S.diary.threads.at(-1).id] });
  for (let k = 0; k < E.LIMITS.threads; k++) E.applyUpdate(S, { thread: 'fio ' + k });
  assert.equal(E.unarchive(S, S.archive[0]).ok, true);
  assert.equal(S.diary.threads.length, E.LIMITS.threads + 1);

  const n = pessoa(S, { name: 'Iolanda', remember: 'Deu abrigo.' });
  E.applyUpdate(S, { npc: { id: n.id, merge_memories: [n.memory[0].id], remember: 'Abrigou o herói.' } });
  E.applyUpdate(S, { remove_npc: n.id });
  const [lembranca, gente] = S.archive;
  const semPessoa = E.unarchive(S, lembranca);
  assert.equal(semPessoa.ok, false); assert.match(semPessoa.erro, /Iolanda/);
  pessoa(S, { name: 'Iolanda' });
  const repetida = E.unarchive(S, gente);
  assert.equal(repetida.ok, false); assert.match(repetida.erro, /Iolanda/);
  assert.deepEqual(S.archive, [lembranca, gente]); assert.equal(S.diary.archive.length, 2);
  assert.equal(E.unarchive(S, lembranca).ok, true, 'a lembrança vai para a pessoa de mesmo nome');
});

test('lembrança de pessoa juntada com outra volta para quem ficou', () => {
  const S = nova();
  const a = pessoa(S, { name: 'Iolanda' }), b = pessoa(S, { name: 'Dona Iô', remember: 'Deu abrigo.' });
  E.applyUpdate(S, { npc: { id: b.id, merge_memories: [b.memory[0].id], remember: 'Abrigou o herói.' } });
  E.applyReview(S, [{ type: 'npc', keep: a.id, remove: b.id, name: 'Iolanda' }]);
  assert.equal(E.unarchive(S, S.archive[0]).ok, true);
  assert.ok(a.memory.some(m => m.text === 'Deu abrigo.'));
});

test('número em uso: o que volta ganha número novo', () => {
  const S = nova(); E.applyUpdate(S, { fact: 'Texto cortado' });
  const f = S.diary.facts.at(-1);
  E.applyReview(S, [{ type: 'fact', id: f.id, text: 'Texto cortado, agora inteiro.' }]);
  E.unarchive(S, S.archive[0]);
  assert.equal(new Set(S.diary.facts.map(x => x.id)).size, S.diary.facts.length);
});

test('desfazer: o que entrou e saiu na jogada não reaparece', () => {
  const S = nova(); E.applyUpdate(S, { fact: 'Antigo.' }); E.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id] });
  const before = E.clone(S);
  E.applyUpdate(S, { thread: 'Fio da jogada' }); E.applyUpdate(S, { close_threads: [S.diary.threads.at(-1).id] });
  const todos = new Map(S.diary.archive.map(e => [e.uid, e]));
  const R = E.rollback(before, S); R.diary.archive = [];
  E.fillArchive(R, todos);
  assert.deepEqual(textos(R), ['Antigo.']);
});

test('fillArchive não encolhe a lista quando falta conteúdo', () => {
  const S = nova(); E.applyUpdate(S, { fact: 'Um.' }); E.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id] });
  const lista = [...S.archive];
  S.diary.archive = [];
  E.fillArchive(S, new Map());
  assert.deepEqual(S.archive, lista); assert.deepEqual(S.diary.archive, []);
  E.fillArchive(S, new Map([[lista[0], { uid: lista[0], kind: 'fact', text: 'Um.', turn: 0, place: '', why: 'done' }]]));
  assert.deepEqual(textos(S), ['Um.']);
  E.fillArchive(S, new Map());
  assert.deepEqual(textos(S), ['Um.'], 'o que já estava presente fica');
});

test('o save abre campanha sem arquivo e leva lista, conteúdo e marca na exportação', () => {
  const velha = E.clone(nova()); delete velha.archive; delete velha.diary.archive;
  const S = E.migrate(velha);
  assert.deepEqual(S.archive, []); assert.deepEqual(S.diary.archive, []);
  E.applyUpdate(S, { milestone: 'x' });
  const N = nova('noir'); E.applyUpdate(N, { milestone: 'Desmascarou o delegado' }); E.applyUpdate(N, { milestone: 'Fugiu' });
  E.applyUpdate(N, { remove_facts: [N.diary.facts[0].id] });
  const volta = E.importSave(E.exportSave(N));
  assert.equal(volta.ok, true);
  assert.deepEqual(volta.S.archive, N.archive); assert.deepEqual(volta.S.diary.archive, N.diary.archive);
  assert.equal(volta.S.diary.facts[0].mark, true);
  const lixo = E.clone(N); lixo.archive = [1, null, 'a1', 'a1']; lixo.diary.archive = [null, { uid: 3 }, 'x'];
  const L = E.migrate(lixo);
  assert.deepEqual(L.archive, ['a1']); assert.deepEqual(L.diary.archive, []);
});

test('archivePages divide por tamanho sem perder nada', () => {
  const lista = Array.from({ length: 500 }, (_, k) => ({ uid: 'u' + k, kind: 'fact', text: 'ã'.repeat(170), turn: k, place: '', why: 'done' }));
  const paginas = E.archivePages(lista);
  assert.ok(paginas.length > 1);
  assert.ok(paginas.every(p => new TextEncoder().encode(JSON.stringify({ itens: p })).length <= E.LIMITS.archivePage));
  assert.equal(E.LIMITS.archivePage, 150000);
  assert.deepEqual(paginas.flat().map(e => e.uid), lista.map(e => e.uid));
  assert.deepEqual(E.archivePages([]), []);
});

/* ---------- o que o mestre lê ---------- */
const guardar = (S, fato, turno = S.turn, lugar = S.location) => {
  const t = S.turn, l = S.location; S.turn = turno; S.location = lugar;
  E.applyUpdate(S, { fact: fato }); E.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id] });
  S.turn = t; S.location = l;
};

test('cabendo tudo, o mestre recebe o arquivo inteiro, em ordem de turno, sem o que era erro', () => {
  const S = nova(); guardar(S, 'A ponte caiu.', 5); guardar(S, 'O sino sumiu.', 2);
  E.applyUpdate(S, { fact: 'fato corrigido por erro' }); E.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id] }, { fix: true });
  E.applyUpdate(S, { thread: 'Quem cortou a corda?' }); E.applyUpdate(S, { close_threads: [S.diary.threads.at(-1).id] });
  const n = pessoa(S, { name: 'Iolanda', note: 'parteira', remember: 'Deu abrigo.' });
  E.applyUpdate(S, { npc: { id: n.id, merge_memories: [n.memory[0].id], remember: 'Abrigou o herói.' } });
  const p = E.buildPrompt(S, 'turn', 'olho em volta');
  assert.match(p, /=== MEMÓRIA ===[\s\S]*FIOS ABERTOS[\s\S]*ARQUIVO \(coisas encerradas ou guardadas; use como lembrança e não reabra sem motivo novo\)[\s\S]*=== ANOTAÇÕES SECRETAS/);
  assert.doesNotMatch(p, /fato corrigido por erro/);
  assert.equal(p.match(/- \[saiu no turno[^\n]*/g).join('\n'), [
    '- [saiu no turno 0] fio encerrado: Quem cortou a corda?',
    '- [saiu no turno 0] lembrança de Iolanda (turno 0): Deu abrigo.',
    '- [saiu no turno 2] O sino sumiu.',
    '- [saiu no turno 5] A ponte caiu.'].join('\n'));
  assert.doesNotMatch(p, /há mais/);
  E.applyUpdate(S, { remove_npc: n.id });
  assert.match(E.buildPrompt(S, 'turn', 'x'), /- \[saiu no turno 0\] pessoa: Iolanda: parteira\. Lembra: Abrigou o herói\./);
});

test('sem arquivo não há seção, e revisão e resumo não mudam', () => {
  assert.equal(E.archiveBlock(nova(), 'x'), '');
  assert.doesNotMatch(E.buildPrompt(nova(), 'turn', 'x'), /ARQUIVO/);
  const S = nova(); for (let k = 0; k < 60; k++) S.log.push({ id: 'm' + k, kind: 'gm', text: 'cena ' + k });
  const revisao = E.reviewPrompt(S), resumo = E.compactPlan(S).prompt;
  guardar(S, 'A ponte caiu.');
  assert.equal(E.reviewPrompt(S), revisao); assert.equal(E.compactPlan(S).prompt, resumo);
});

test('não cabendo, vai primeiro o que cita quem está na cena, e avisa quantos faltam', () => {
  const S = nova();
  guardar(S, 'Iolanda escondeu o mapa.', 1);
  for (let k = 0; k < 8; k++) guardar(S, `fato novo sem relação ${k}`, 9);
  const bloco = E.archiveBlock(S, 'procuro a Dona Iolanda', 200);
  assert.match(bloco, /Iolanda/); assert.match(bloco, /\(há mais \d+ no arquivo\)$/);
  assert.ok(bloco.length <= 200, 'cabe no limite: ' + bloco.length);
  const fora = Number(bloco.match(/há mais (\d+)/)[1]);
  assert.equal(fora + bloco.match(/^- /gm).length, 9);
});

// Só uma entrada cabe: a escolhida mostra quem ganhou.
const TITULO = 'ARQUIVO (coisas encerradas ou guardadas; use como lembrança e não reabra sem motivo novo)';
const escolhida = (S, texto) => {
  const l = E.archiveBlock(S, texto, TITULO.length + 70).split('\n');
  assert.equal(l.length, 3, 'título, uma entrada e o aviso: ' + l.join(' | ')); return l[1];
};

test('nome de 3 letras conta, e nome de pessoa conta mesmo em minúscula', () => {
  const S = nova(); guardar(S, 'Lia sabe nadar.', 1); guardar(S, 'O rio subiu muito.', 9);
  assert.match(escolhida(S, 'chamo Lia'), /Lia/);
  assert.match(escolhida(S, 'chamo lia'), /rio/, 'sem maiúscula e sem pessoa com esse nome, vale o mais novo');
  pessoa(S, { name: 'Lia' });
  assert.match(escolhida(S, 'chamo lia'), /Lia/);
});

test('palavra comum com maiúscula não é nome', () => {
  const S = nova(); guardar(S, 'Você deve uma moeda.', 1); guardar(S, 'O rio subiu muito.', 9);
  assert.match(escolhida(S, 'Você'), /rio/);
});

test('o nome na última fala do mestre também conta', () => {
  const S = nova(); guardar(S, 'Iolanda é parteira.', 1); guardar(S, 'O rio subiu muito.', 9);
  S.log.push({ id: 'g1', kind: 'gm', text: 'A porta abre e Iolanda aparece.' });
  assert.match(escolhida(S, 'espero'), /Iolanda/);
});

test('no empate de nomes, o mesmo lugar vem antes do mais novo', () => {
  const S = nova(); S.location = 'mercado';
  guardar(S, 'ali vendem corda', 1, 'mercado'); guardar(S, 'o rio subiu muito', 9, 'porto');
  assert.match(escolhida(S, 'espero'), /corda/);
});

test('no empate de nomes e lugar, marco do jogo vem antes do mais novo', () => {
  const S = nova('noir'); S.location = 'praça';
  S.turn = 1; E.applyUpdate(S, { milestone: 'achou a corda' }); E.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id] });
  guardar(S, 'o rio subiu muito', 9);
  assert.match(escolhida(S, 'espero'), /corda/);
});

/* ---------- resumos antigos ---------- */
const resumir = (S, novo) => { S.log.push({ id: 'r' + S.log.length, kind: 'gm', text: 'x' }); return E.applySummary(S, [S.log.at(-1).id], novo); };

test('o resumo anterior vai para o arquivo, só para o jogador', () => {
  const S = nova(); S.diary.summary = 'O herói chegou à vila.'; S.turn = 4;
  assert.equal(resumir(S, 'Resumo novo.'), true);
  assert.deepEqual(S.diary.archive.map(e => [e.kind, e.text, e.why, e.turn]), [['summary', 'O herói chegou à vila.', 'done', 4]]);
  assert.deepEqual(S.archive, S.diary.archive.map(e => e.uid));
  assert.doesNotMatch(E.buildPrompt(S, 'turn', 'x'), /chegou à vila|ARQUIVO/);
  const nao = E.unarchive(S, S.archive[0]);
  assert.equal(nao.ok, false); assert.match(nao.erro, /só para ler/);
  assert.equal(S.diary.summary, 'Resumo novo.'); assert.equal(S.archive.length, 1);
});

test('resumo anterior vazio, ou resumo recusado, não cria entrada', () => {
  const S = nova();
  assert.equal(resumir(S, 'Primeiro resumo.'), true); assert.deepEqual(S.archive, []);
  assert.equal(E.applySummary(S, ['não existe'], 'Outro.'), false); assert.equal(resumir(S, ''), false);
  assert.deepEqual(S.archive, []); assert.equal(S.diary.summary, 'Primeiro resumo.');
});

/* ---------- achados da revisão final ---------- */
test('lembrança corrigida pelo fix_diary é erro: não volta ao mestre', () => {
  const S = nova();
  const n = pessoa(S, { name: 'Iolanda', remember: 'O herói matou o filho dela.' });
  E.applyUpdate(S, { npc: { id: n.id, merge_memories: [n.memory[0].id], remember: 'O herói salvou o filho dela.' } }, { fix: true });
  assert.deepEqual(S.diary.archive.map(e => [e.kind, e.why]), [['memory', 'error']]);
  assert.doesNotMatch(E.buildPrompt(S, 'turn', 'x'), /matou o filho/);
});

test('palavra que só abre a frase não conta como nome da cena', () => {
  const S = nova();
  E.applyUpdate(S, { fact: 'Iolanda fez o parto.' }); E.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id] });
  for (let i = 0; i < 12; i++) { S.turn = i + 1; E.applyUpdate(S, { fact: `O sino número ${i} não toca.` }); E.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id] }); }
  S.log.push({ id: 'g', kind: 'gm', text: 'Não há vento. Iolanda espera na porta.' });
  const bloco = E.archiveBlock(S, 'olho', 260);
  assert.match(bloco, /há mais \d+ no arquivo/);
  assert.match(bloco, /Iolanda fez o parto/);
});

test('nome no meio da frase continua contando, mesmo existindo como palavra comum', () => {
  const S = nova();
  E.applyUpdate(S, { fact: 'A vila do corvo arde.' }); E.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id] });
  for (let i = 0; i < 12; i++) { S.turn = i + 1; E.applyUpdate(S, { fact: `Sino número ${i}.` }); E.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id] }); }
  assert.match(E.archiveBlock(S, 'procuro o Corvo', 260), /vila do corvo arde/);
});

test('pessoa trazida de volta acima do limite avisa o mestre para enxugar', () => {
  const S = nova();
  for (let i = 0; i < 40; i++) pessoa(S, { name: 'Gente ' + i });
  assert.doesNotMatch(E.buildPrompt(S, 'turn', 'x'), /acima do limite de 40/);
  E.applyUpdate(S, { remove_npc: S.diary.npcs[0].id });
  pessoa(S, { name: 'Iolanda' });
  assert.equal(E.unarchive(S, S.archive[0]).ok, true);
  assert.match(E.buildPrompt(S, 'turn', 'x'), /NPCS \(41, acima do limite de 40: tire com remove_npc quem não volta\)/);
});
