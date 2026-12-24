# Arquivo do diário (etapa 1): plano

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Objetivo:** o que sai dos fatos, fios, pessoas e lembranças vai para um Arquivo que o jogador vê, traz de volta e que o mestre consulta dentro de um limite.

**Arquitetura:** `S.archive` é a lista de identificadores que valem para aquela versão da campanha e vai no save. `S.diary.archive` é o conteúdo, só na memória e na exportação. A página guarda o conteúdo num cache e o grava em documentos próprios, que só crescem. Quem entra ou sai do arquivo é decidido só pela lista.

**Tecnologia:** JavaScript puro, sem build. `node --test` no motor, jsdom na fumaça, Playwright no e2e.

**Spec:** `docs/superpowers/specs/2026-12-24-diario-arquivo-design.md`

## Regras do plano
- Regra de jogo vai em `app/engine.js`, com teste; o motor não usa DOM nem rede.
- O save continua `v: 2`; campo novo é opcional e campanha sem ele tem de abrir (D13). `archive` fica no topo de `S` porque a 0.2.4 preserva campo desconhecido ali, e não dentro de `diary`.
- Texto do modelo entra na tela só por `textContent`. Segredos do mestre nunca vão para o arquivo, a tela ou log.
- Exemplos de teste são inventados (repositório público).
- `LIMITS.archiveBudget = 6000` (caracteres) e `LIMITS.archivePage = 150000` (bytes por documento).
- Ferramentas do mestre não ganham campo novo (D45).
- Não publicar.
- A Tarefa 5 (resumos antigos) só entra se o Isaac disser que sim. **Perguntar antes de começar a Tarefa 1.**
- Nos testes de unidade, `nova()` é a campanha nova de `testes/unitarios/memoria.test.js`.

## Forma de uma entrada
`{ uid, kind: 'fact'|'thread'|'npc'|'memory'|'summary', id?, text, turn, place, why: 'done'|'error'|'merged', mark?: true, npc?: {…registro inteiro}, npcId?, npcName?, t? }`

`turn` é o turno em que **saiu**; `t`, só em lembrança, é o turno em que aconteceu. Em pessoa, `text` é `Nome: nota. Quer: … Vê o herói assim: … Lembra: …`.

## Foco da revisão
1. O conteúdo grava e a campanha falha (ou o contrário): nada duplica nem some.
2. Desfazer, ou abrir versão antiga, uma jogada em que um item entrou e saiu: ele não reaparece.
3. Dois aparelhos gravando quase juntos: o conteúdo dos dois fica.
4. Carregamento que falha ou vem incompleto: a lista de identificadores não encolhe.
5. Exportar e importar, com arquivo grande e campanha recém-aberta: o arquivo vai inteiro, ou o jogador é avisado do que faltou.

## Tarefa 1: o motor arquiva e devolve

**Arquivos:** `app/engine.js` (`migrate`, `engineFact`, `applyUpdate`, `applyNpc`, `applyReview`, exportações); criar `testes/unitarios/arquivo.test.js`.

**Produz:**
- `unarchive(S, uid) -> { ok: boolean, erro?: string }`: tira de `S.archive` e de `S.diary.archive`. Devolve com o id antigo (id novo se ele estiver em uso), mesmo acima do limite da lista. Recusa pessoa de nome já existente e lembrança de pessoa que não está no diário.
- `fillArchive(S, mapa) -> S`: põe em `S.diary.archive` o conteúdo de cada uid de `S.archive` achado em `mapa` ou já presente. Nunca mexe em `S.archive`.
- `archivePages(lista, maxBytes = LIMITS.archivePage) -> entrada[][]` (tamanho com `TextEncoder`).

Regras: toda saída gera `uid` novo (turno, relógio e sorteio). `engineFact` marca o fato com `mark: true`, e `migrate`, o arquivo e `unarchive` preservam a marca. Nome de pessoa trocado (pelo mestre ou pelo Revisar diário) vira lembrança `Antes se chamava: X`. No Revisar diário, completar um fato arquiva o texto antigo (`why: 'merged'`). `why: 'error'` só em fato e pessoa removidos com `{ fix: true }`; fio fechado é sempre `done`.

- [ ] **Escrever os testes**

```js
const S = nova(); E.applyUpdate(S, { fact: 'A ponte caiu.', thread: 'Quem cortou a corda?' });
const f = S.diary.facts.at(-1), t = S.diary.threads.at(-1);
E.applyUpdate(S, { remove_facts: [f.id], close_threads: [t.id] });
assert.deepEqual(S.diary.archive.map(e => [e.kind, e.text, e.why]), [['fact', 'A ponte caiu.', 'done'], ['thread', 'Quem cortou a corda?', 'done']]);
assert.deepEqual(S.archive, S.diary.archive.map(e => e.uid));
assert.equal(E.unarchive(S, S.archive[0]).ok, true);
assert.equal(S.diary.facts.at(-1).id, f.id); assert.equal(S.archive.length, 1);
```

Mais um teste para cada caso:
- `remove_npc`: `text` traz nota, desejo, olhar e lembranças; `unarchive` devolve o registro inteiro.
- `merge_memories`: cada lembrança juntada vira entrada `memory` com `why: 'merged'`, `npcId`, `npcName` e `t`.
- `{ fix: true }`: `remove_facts` dá `error`, `close_threads` dá `done`.
- Arquivar, trazer, arquivar de novo: uid diferente e texto atual.
- `applyReview`: fio vai para o arquivo; texto antigo do fato fica; junção de pessoas deixa as duas grafias nas lembranças.
- Devolver com 20 fios abertos funciona (21); pessoa de nome repetido e lembrança de pessoa ausente recusam e continuam no arquivo.
- Desfazer: `before = E.clone(S)`, criar e encerrar um fio, `R = E.rollback(before, S)`, `E.fillArchive(R, mapaComTudo)`: `R.diary.archive` vazio.
- `fillArchive` com mapa vazio não encolhe `R.archive`.
- `migrate`: campanha sem `archive` abre com `[]`; `exportSave` + `importSave` levam `archive`, `diary.archive` e `mark`.
- `archivePages`: 500 entradas de 400 bytes viram mais de uma página, nenhuma acima de 150000 bytes, soma 500.

- [ ] **Ver falhar:** `npm run test:unit`.
- [ ] **Implementar** no motor. Nenhuma remoção ou sobrescrita de diário sem guardar antes.
- [ ] **Ver passar:** `npm run test:unit`.
- [ ] **Commit:** `Arquivo do diário: o motor guarda o que sai e devolve`

## Tarefa 2: o mestre lê o arquivo dentro do limite

**Arquivos:** `app/engine.js` (`buildPrompt`), `testes/unitarios/arquivo.test.js`, `docs/contrato-mestre.md`, `docs/decisoes.md` (D47), `docs/regras.md`.

**Consome:** `S.diary.archive`.
**Produz:** `archiveBlock(S, texto, budget = LIMITS.archiveBudget) -> string` (`''` se não há o que mandar).

Seção dentro de `=== MEMÓRIA ===`, depois dos fios: `ARQUIVO (coisas encerradas ou guardadas; use como lembrança e não reabra sem motivo novo)`. Uma linha por entrada, em ordem de `turn`:
- `- [saiu no turno N] texto` (fato)
- `- [saiu no turno N] fio encerrado: texto`
- `- [saiu no turno N] pessoa: texto`
- `- [saiu no turno N] lembrança de Nome (turno T): texto`

Entrada `error` nunca vai. Se cortar algo, a última linha é `(há mais N no arquivo)`.

Chaves da cena: palavras inteiras, com 3 letras ou mais, escritas com maiúscula no texto do jogador, nas 2 últimas falas do mestre e em `S.location`, sem acento e em minúsculas, tirando `voce, quando, como, onde, que, uma, ele, ela, mas, sem, por, dona, seu, sua`; mais os nomes dos NPCs citados nesses textos. Nota: `10 × chaves na entrada + 5 se place === S.location + 3 se mark`; empate pelo `turn` maior.

- [ ] **Escrever os testes**

```js
assert.match(E.buildPrompt(S, 'turn', 'olho em volta'), /ARQUIVO[\s\S]*A ponte caiu\./);   // cabe tudo
assert.doesNotMatch(E.buildPrompt(S, 'turn', 'x'), /fato corrigido por erro/);
const bloco = E.archiveBlock(S, 'procuro a Dona Iolanda', 200);                              // não cabe
assert.match(bloco, /Iolanda/); assert.doesNotMatch(bloco, /fato novo sem relação/); assert.match(bloco, /há mais \d+ no arquivo/);
assert.equal(E.archiveBlock(nova(), 'x'), '');
```

Também: nome de 3 letras conta (`Lia`); `Voce` não conta; o mesmo lugar e `mark` desempatam, cada um num teste; a linha de lembrança traz o nome da pessoa; `reviewPrompt` e `compactPlan` não mudam.

- [ ] **Ver falhar**, **implementar**, **ver passar:** `npm run test:unit`.
- [ ] **Documentar:** contrato do mestre, D47 e `regras.md`.
- [ ] **Commit:** `Arquivo do diário: o mestre recebe o que tem a ver com a cena`

## Tarefa 3: a página salva o conteúdo à parte

**Arquivos:** `app/index.html`, `testes/e2e/mock-claude.js`, `testes/fumaca/pagina.test.js`.

**Consome:** `fillArchive`, `archivePages`.
**Produz:**
- `cache: Map<uid, entrada>` e `gravados: Set<uid>`, da sessão da página.
- `harvest(c)`: põe no `cache` cada entrada de `c.diary.archive`.
- `loadArchive() -> Promise<boolean>`: lê `ref('campanha').collection('arquivo')` com `sure()`, enche `cache` e `gravados`, e aplica `fillArchive(S, cache)`. `false` se a leitura falhou ou veio do cache local.
- `writeArchive() -> Promise`: as chamadas ficam em **fila** (uma por vez). Grava o que está em `cache` e não em `gravados` no documento atual desta página, `<me>-<n>`, `{ itens }`, reescrito com tudo o que ele já tinha; passando de `archivePage`, começa o `<n>` seguinte. Uma entrada nunca muda de documento e só entra em `gravados` depois de o `set` dar certo.
- `semConteudo(c) -> cópia sem diary.archive`: só nas gravações no banco (campanha, `desfazer`, `espelho`, `stash`). `bodyToSave` não muda, porque a exportação usa ele.

Pontos de ligação:
- `flush`: `harvest(S)` e `await writeArchive()` **antes** do `get` da campanha; depois `get`, `saveDecision` e `set(semConteudo(body))`, sem nada no meio, como hoje. Se a gravação do arquivo falhar, a campanha não é gravada e tenta de novo. Se `body` tiver entrada ainda não gravada, não grava a campanha nesta vez (`dirty` continua).
- Depois de **toda** troca de `S` (`onSnap`, `adoptRemote`, `openOld`, `replaceWith`, `rollback` da jogada que falhou, desfazer): `fillArchive(S, cache)`, e `loadArchive()` sempre que sobrar em `S.archive` um identificador sem conteúdo (uma leitura por troca, sem laço).
- `playTurn`: marca a página como ocupada **antes** de esperar, e espera `comLimite(loadArchive())` antes do `beginTurn`; falhando ou demorando, joga assim mesmo.
- `stash(c)`: `harvest(c)` e tenta `writeArchive()`. Se falhar, guarda a cópia **com** `diary.archive` só das entradas ainda não gravadas (quem abrir a cópia as recolhe com `harvest`).
- `exportGame`: espera `comLimite(loadArchive())`. Leitura falhou e falta conteúdo: não exporta e avisa `Não consegui carregar o arquivo. Tente exportar de novo.` Leitura deu certo e ainda falta: exporta e avisa `Campanha exportada. N itens do arquivo não foram encontrados.`
- `importGame`: o `flush` seguinte grava o conteúdo que veio no arquivo.

- [ ] **Preparar o simulado:** `window.__falhar = 'trecho do caminho'` faz `set` falhar nesses documentos; `window.__pendurar` faz `get` nunca responder.
- [ ] **Escrever os testes na fumaça:**
  - após remover um fato e salvar, o documento da campanha tem o uid em `archive` e não tem `diary.archive`; existe um documento em `campanha/arquivo/` com o texto;
  - reabrindo a página com o mesmo banco, `S.diary.archive` traz a entrada;
  - duas páginas sobre o mesmo banco arquivam coisas diferentes: os dois textos continuam nos documentos;
  - com `__falhar = '/arquivo/'`, a campanha não é gravada; tirando a falha, grava uma vez só, sem duplicar;
  - sem o documento do arquivo no banco, salvar de novo mantém o uid em `archive`;
  - jogada que falha depois de arquivar: `S.diary.archive` continua com o que já havia;
  - criar e encerrar um fio numa jogada e desfazer: não aparece no arquivo;
  - exportar pelo botão leva o texto arquivado; importar em banco vazio e reabrir mostra o arquivo;
  - começar outra campanha não mostra o arquivo da anterior; reabrir a guardada mostra;
  - com `__falhar = '/arquivo/'`, arquivar e começar outra campanha: reabrindo a página sem a falha, a guardada ainda mostra o texto;
  - outra página grava um arquivamento e esta adota: o texto aparece sem recarregar;
  - com `__pendurar = '/arquivo'`, a jogada acontece depois do limite, e um segundo envio durante a espera é recusado;
  - `__remoto` salva enquanto a gravação do arquivo está em curso: a jogada do outro aparelho não é sobrescrita;
  - duas gravações do arquivo pedidas juntas: os dois textos ficam;
  - exportar com um identificador sem conteúdo, leitura certa: exporta e avisa quantos faltam.
- [ ] **Ver falhar:** `npm run test:fumaca`.
- [ ] **Implementar.**
- [ ] **Ver passar:** `npm run test:unit` e `npm run test:fumaca`.
- [ ] **Commit:** `Arquivo do diário: conteúdo salvo em documentos próprios`

## Tarefa 4: o jogador vê o arquivo e traz de volta

**Arquivos:** `app/index.html` (`renderSide`, `reviewText`, `renderReview`, `copyDiary`), `testes/fumaca/pagina.test.js`, `testes/e2e/jogo.test.js`, `CHANGELOG.md`, `docs/plano.md`, `docs/playtest.md`, `docs/frentes/d20-jogo/continuar.md`.

**Consome:** `unarchive(S, uid)`, `loadArchive`.

Tela: no fim do diário, `<details>` `Arquivo (N)`, fechado no início e que continua como o jogador deixou quando a tela redesenha. Cada item mostra tipo, turno em que saiu, texto e `Trazer de volta`, desligado enquanto `locked()`. Recusa mostra o `erro` em `showNotice`. Deu certo: `clearUndo`, `renderSide`, `scheduleSave`.
Textos do Revisar diário: o fio passa de `Fechar o fio` para `Arquivar o fio`; `Tirar o relógio` não muda; a frase vira `Marque o que já venceu. Fios e fatos antigos vão para o Arquivo, de onde dá para trazer de volta; relógios tirados não vão.` `Copiar o diário` ganha a seção `ARQUIVO` e espera `comLimite(loadArchive())`.

- [ ] **Escrever os testes:** fumaça (`Arquivo (1)` aparece; `Trazer de volta` recoloca o fato; botão desligado durante a jogada; o `<details>` aberto continua aberto após redesenhar; texto com `<img onerror>` sai como texto; cópia do diário tem `ARQUIVO`) e e2e (no celular e no PC, item e botão cabem na tela e respondem ao toque).
- [ ] **Ver falhar**, **implementar**, **ver passar:** `npm test`.
- [ ] **Documentar:** `CHANGELOG.md` em "Não publicado" (com o aviso de fechar abas antigas), a tarefa e o risco da aba antiga em `plano.md`, sessão 2 em `playtest.md`, ficha do d20.
- [ ] **Commit:** `Arquivo do diário: aparece no diário e dá para trazer de volta`

## Tarefa 5 (só com o sim do Isaac): guardar os resumos antigos

**Arquivos:** `app/engine.js` (`applySummary`, `archiveBlock`, `unarchive`), `app/index.html` (`renderSide`, `copyDiary`), `testes/unitarios/arquivo.test.js`, `testes/fumaca/pagina.test.js`, desenho (tirar "Em aberto"), `docs/regras.md`, `CHANGELOG.md`.

**Consome:** o arquivo das Tarefas 1 a 4. **Produz:** entrada `{ uid, kind: 'summary', text, turn, place, why: 'done' }`.

Antes de trocar o resumo, `applySummary` guarda o anterior, se não for vazio. Entrada `summary` é só para o jogador: `archiveBlock` não a manda ao mestre, `unarchive` recusa, a tela não mostra `Trazer de volta`. O Desfazer não precisa de nada a mais, porque volta resumo, registro e lista juntos (`rollback`).

- [ ] **Escrever os testes**

```js
const S = nova(); S.diary.summary = 'O herói chegou à vila.';
S.log.push({ id: 900, who: 'gm', text: 'x' });
assert.equal(E.applySummary(S, [900], 'Resumo novo.'), true);
assert.deepEqual(S.diary.archive.map(e => [e.kind, e.text]), [['summary', 'O herói chegou à vila.']]);
assert.doesNotMatch(E.buildPrompt(S, 'turn', 'x'), /chegou à vila/);
assert.equal(E.unarchive(S, S.archive[0]).ok, false);
```

Mais: resumo anterior vazio não cria entrada; resumo recusado não cria entrada. Na fumaça: o resumo antigo aparece no Arquivo, sem botão, e na cópia do diário.

- [ ] **Ver falhar**, **implementar**, **ver passar:** `npm test`.
- [ ] **Commit:** `Arquivo do diário: guarda os resumos antigos`
