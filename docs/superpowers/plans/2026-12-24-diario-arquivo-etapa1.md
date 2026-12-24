# Arquivo do diário (etapa 1): plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** nada do diário é apagado; o que sai vai para um Arquivo que o jogador vê, traz de volta e que o mestre consulta dentro de um limite.

**Arquitetura:** na memória, o arquivo é `S.diary.archive`, e o motor cuida dele (guardar, escolher, devolver, juntar). Só a persistência o separa: a página tira o arquivo dos documentos da campanha e o grava em documentos próprios, que só crescem.

**Tecnologia:** JavaScript puro, sem build. `node --test` no motor, jsdom na fumaça, Playwright no e2e.

**Spec:** `docs/superpowers/specs/2026-12-24-diario-arquivo-design.md`

## Regras do plano
- Regra de jogo vai em `app/engine.js`, com teste; o motor não usa DOM nem rede.
- O save continua `v: 2`; campo novo é opcional e campanha sem ele tem de abrir (D13).
- Texto do modelo entra na tela só por `textContent`. Segredos do mestre nunca vão para o arquivo, a tela ou log.
- Exemplos de teste são inventados (repositório público).
- `LIMITS.archiveBudget = 6000` (caracteres) e `LIMITS.archivePage = 150000` (bytes por documento).
- Ferramentas do mestre não ganham campo novo (D45: o esquema de `update_state` está perto de 4 KB).
- Não publicar.

## Forma de uma entrada
`{ kind: 'fact'|'thread'|'npc'|'memory', id, text, turn, place, why: 'done'|'error'|'merged', mark?: true, npc?: {…registro}, npcId?, npcName? }`

## Foco da revisão
1. O arquivo grava e a campanha falha (ou o contrário): nada duplica nem some.
2. Desfazer a jogada que arquivou: o item volta à lista e não fica também no arquivo.
3. Outro aparelho ou aba antiga salva a campanha: o arquivo continua inteiro.
4. Trazer de volta com a lista cheia ou nome repetido: recusa com aviso e o item fica no arquivo.
5. Abrir outra campanha guardada ou importada: aparece o arquivo dela, nunca o de outra.

## Tarefa 1: o motor arquiva, devolve e junta

**Arquivos:** `app/engine.js` (`migrate`, `engineFact`, `applyUpdate`, `applyNpc`, `applyReview`, exportações); criar `testes/unitarios/arquivo.test.js`.

**Produz:**
- `archiveKey(e) -> string` (`kind:id:text`)
- `unarchive(S, key) -> { ok: boolean, erro?: string }`
- `reconcileArchive(S, lista) -> entrada[]`: une `S.diary.archive` e `lista` sem repetir chave; tira o que tem id ativo em fatos, fios, pessoas ou lembranças e o que tem `id >= S.nextId`; ordena por `turn`, depois `id`.
- `archivePages(lista, maxBytes = LIMITS.archivePage) -> entrada[][]` (tamanho medido com `TextEncoder`)

- [ ] **Escrever os testes**

```js
const S = nova(); E.applyUpdate(S, { fact: 'A ponte caiu.', thread: 'Quem cortou a corda?' });
const f = S.diary.facts.at(-1), t = S.diary.threads.at(-1);
E.applyUpdate(S, { remove_facts: [f.id], close_threads: [t.id] });
assert.deepEqual(S.diary.archive.map(e => [e.kind, e.text, e.why]), [['fact', 'A ponte caiu.', 'done'], ['thread', 'Quem cortou a corda?', 'done']]);
assert.equal(S.diary.archive[0].turn, S.turn); assert.equal(S.diary.archive[0].place, S.location);
assert.equal(E.unarchive(S, E.archiveKey(S.diary.archive[0])).ok, true);
assert.equal(S.diary.facts.at(-1).id, f.id); assert.equal(S.diary.archive.length, 1);
```

Mais um teste para cada caso, com estas afirmações:
- `remove_npc`: entrada `npc` com nota, desejo, olhar e lembranças; `unarchive` devolve o registro inteiro.
- `merge_memories`: cada lembrança juntada vira entrada `memory` com `why: 'merged'`, `npcId` e `npcName`.
- `applyUpdate(S, {remove_facts:[id]}, { fix: true })`: `why: 'error'`.
- `applyReview` com item `thread`: o fio vai para o arquivo.
- `migrate` preserva `diary.archive` e `mark`; campanha sem `archive` abre com `[]`; `exportSave` seguido de `importSave` leva o arquivo.
- Devolver com 20 fios abertos: `{ ok: false }`, `erro` diz que a lista está cheia, o item continua no arquivo. O mesmo para pessoa de nome repetido e para lembrança de NPC que não existe ou já tem 8.
- `reconcileArchive`: desfazer (`before = E.clone(S)`, arquivar, `reconcileArchive(before, S.diary.archive)`) devolve lista vazia; duas listas iguais não duplicam.
- `archivePages`: 500 entradas de 400 bytes viram mais de uma página, nenhuma acima de 150000 bytes, e a soma dos tamanhos é 500.

- [ ] **Ver falhar:** `npm run test:unit` (falha porque `S.diary.archive` não existe).
- [ ] **Implementar** no motor. Nenhuma remoção de diário usa `splice` sem guardar antes.
- [ ] **Ver passar:** `npm run test:unit`.
- [ ] **Commit:** `Arquivo do diário: o motor guarda o que sai e devolve`

## Tarefa 2: o mestre lê o arquivo dentro do limite

**Arquivos:** `app/engine.js` (`buildPrompt`), `testes/unitarios/arquivo.test.js`, `docs/contrato-mestre.md`, `docs/decisoes.md` (D47), `docs/regras.md`.

**Consome:** `S.diary.archive`.
**Produz:** `archiveBlock(S, texto, budget = LIMITS.archiveBudget) -> string` (`''` se não há o que mandar).

Seção dentro de `=== MEMÓRIA ===`, depois dos fios: `ARQUIVO (coisas encerradas ou guardadas; use como lembrança e não reabra sem motivo novo)`, uma linha por entrada, `- [turno N] texto`, em ordem de turno. Se cortar algo, a última linha é `(há mais N no arquivo)`.

Chaves da cena: palavras com 4 letras ou mais escritas com maiúscula no texto do jogador, nas 2 últimas falas do mestre e em `S.location`, mais os nomes dos NPCs citados nesses textos, sem acento e em minúsculas. Nota de cada entrada: `10 × chaves que aparecem nela + 5 se entry.place === S.location + 3 se mark`; empate pelo turno maior.

- [ ] **Escrever os testes**

```js
// cabe tudo: vai tudo, menos as correções de erro
assert.match(E.buildPrompt(S, 'turn', 'olho em volta'), /ARQUIVO[\s\S]*A ponte caiu\./);
assert.doesNotMatch(E.buildPrompt(S, 'turn', 'x'), /fato corrigido por erro/);
// não cabe: o nome citado vence o mais novo
const bloco = E.archiveBlock(S, 'procuro a Dona Iolanda', 200);
assert.match(bloco, /Iolanda/); assert.doesNotMatch(bloco, /fato novo sem relação/); assert.match(bloco, /há mais \d+ no arquivo/);
assert.ok(bloco.length <= 200 + 200); // cabeçalho e rodapé à parte
// arquivo vazio não muda o prompt
assert.equal(E.archiveBlock(nova(), 'x'), '');
```

Também: `reviewPrompt` e `compactPlan` não mudam.

- [ ] **Ver falhar**, **implementar**, **ver passar:** `npm run test:unit`.
- [ ] **Documentar:** contrato do mestre (seção nova do prompt), D47 (arquivo, limite, correções de erro, documentos próprios) e `regras.md` (parágrafo do diário).
- [ ] **Commit:** `Arquivo do diário: o mestre recebe o que tem a ver com a cena`

## Tarefa 3: a página salva o arquivo à parte

**Arquivos:** `app/index.html` (persistência e campanhas guardadas), `testes/fumaca/pagina.test.js`.

**Consome:** `reconcileArchive`, `archivePages`, `archiveKey`.
**Produz:**
- `stripArchive(c) -> cópia sem diary.archive`: usada em `bodyToSave`, `desfazer`, `espelho` e `stash`.
- `writeArchive(c) -> Promise`: lê `ref('campanha').collection('arquivo')`, fica com os documentos de `created === c.created`, une por chave (nunca remove) e grava as páginas que mudaram em `<created>-<n>`, com `{ created, n, itens }`.
- `attachArchive(s) -> Promise`: lê os mesmos documentos e põe em `s.diary.archive` o resultado de `reconcileArchive`.

Pontos de ligação: `flush` chama `writeArchive` antes de gravar a campanha (se falhar, não grava e tenta de novo); `stash` chama antes de guardar; `onSnap`, `adoptRemote`, `openOld` e `replaceWith` chamam `attachArchive`; `playTurn` espera o `attachArchive` em curso antes de montar o prompt; desfazer aplica `reconcileArchive` sobre o estado restaurado.

- [ ] **Escrever os testes na fumaça**, afirmando:
  - após remover um fato e salvar, o documento `data/users/u1/campanha` não tem `diary.archive`, e existe `data/users/u1/campanha/arquivo/<created>-0` com o texto;
  - reabrindo a página com o mesmo banco, `S.diary.archive` traz a entrada;
  - um `__remoto` que grava a campanha com `rev` maior não apaga o documento do arquivo;
  - com a gravação do arquivo falhando, a campanha não é gravada, e depois tudo é gravado sem duplicar;
  - desfazer a jogada que arquivou: o fato volta à lista e o arquivo na tela não o mostra;
  - começar outra campanha não mostra o arquivo da anterior; reabrir a guardada mostra.
- [ ] **Ver falhar:** `npm run test:fumaca`.
- [ ] **Implementar.**
- [ ] **Ver passar:** `npm run test:unit` e `npm run test:fumaca`.
- [ ] **Commit:** `Arquivo do diário: salvo em documentos próprios`

## Tarefa 4: o jogador vê o arquivo e traz de volta

**Arquivos:** `app/index.html` (`renderSide`, `reviewText`, `renderReview`, `copyDiary`), `testes/fumaca/pagina.test.js`, `testes/e2e/jogo.test.js`, `CHANGELOG.md`, `docs/playtest.md`, `docs/frentes/d20-jogo/continuar.md`.

**Consome:** `unarchive(S, key)`, `writeArchive`.

Tela: no fim do diário, `<details>` com o título `Arquivo (N)`, fechado; cada item mostra tipo, turno, texto e o botão `Trazer de volta`. Recusa mostra o `erro` em `showNotice`. Devolução bem-sucedida chama `clearUndo`, `renderSide`, `scheduleSave`.
Textos: no Revisar diário, `Tirar`/`Fechar o fio` viram `Arquivar o fio`, e a frase passa a ser `Marque o que já venceu. O que você aplicar vai para o Arquivo, de onde dá para trazer de volta.` `Copiar o diário` ganha a seção `ARQUIVO`.

- [ ] **Escrever os testes:** fumaça (`Arquivo (1)` aparece; `Trazer de volta` recoloca o fato e zera o arquivo; texto com `<img onerror>` sai como texto; cópia do diário tem `ARQUIVO`) e e2e (no celular e no PC, o item e o botão cabem na tela e respondem ao toque).
- [ ] **Ver falhar**, **implementar**, **ver passar:** `npm test`.
- [ ] **Documentar:** `CHANGELOG.md` em "Não publicado", sessão 2 em `playtest.md`, ficha do d20.
- [ ] **Commit:** `Arquivo do diário: aparece no diário e dá para trazer de volta`
