# d20 no jogo, etapa 1: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Campanha nova jogada toda em d20, rolando com o toque, com um registro mínimo de cada sessão.

**Architecture:** Uma marca `system: 'd20'` na campanha escolhe o ramo no motor (`app/engine.js`); sem ela, o 2d6 segue
igual. O resultado d20 é guardado como o de hoje (`out`: `full`, `cost`, `fail`) mais `crit`, para reaproveitar cartão,
consequências e Determinação. O registro da sessão é um documento fora da campanha.

**Tech Stack:** JavaScript puro, sem build; `node --test`; jsdom (fumaça); Playwright (e2e).

**Spec:** `docs/superpowers/specs/2026-12-23-d20-no-jogo-design.md`

## Global Constraints

- Dificuldade: Fácil 5, Normal 10, Difícil 15, Extremo 20, numa tabela por nível com só o nível 1.
- Atributos em d20: +4 e +2, outros 0; melhoria até +5. Vida, dano, ferimentos (−1) e máximos de Determinação não mudam.
- O save continua `v: 2`; campo novo é opcional. Campanha sem `system` joga em 2d6, sem mudar nada.
- Regra de jogo no motor, com teste; a página só mostra e chama. Texto do modelo só como `textContent`.
- Segredos do mestre nunca na tela, em log, no relatório ou em teste com dado real. Repositório público.
- Antes de abrir `engine.js` ou `index.html`: `npm run mapa -- nome`, e ler só o trecho.
- Publicar não faz parte deste plano.

## Review Focus

- Campanha 2d6 aberta na página nova joga como antes: 2 dados, +2/+1, oráculo d6 (Task 4).
- Mestre não manda `difficulty`, ou manda lixo: vale Normal (Task 2).
- Falha crítica salva pela Determinação vira falha comum, não sucesso, e o fato continua gravado (Task 2).
- Recarregar com o cartão esperando o toque não deixa rolagem pela metade no diário (Task 4).
- Desfazer, erro ou "Mudar de ideia" não contam como rolagem no registro (Task 6).

---

### Task 1: A campanha sabe que é d20

**Files:** Modify `app/engine.js` (`migrate`, `heroFrom`, `newCampaign`, `newHero`, `applyAdvance`); Test `testes/unitarios/d20.test.js` (novo).

**Interfaces:** Produces: `S.system` (`'d20'` ou ausente); `E.newCampaign({ ..., system: 'd20' })`; `E.statMax(S): 3 | 5`.
Entrada de rolagem d20: `{ kind: 'roll', sides: 20, dice: [n], dc, difficulty, mod, total, out, crit }`.

- [ ] **Step 1: Teste**

```js
const nova = (o = {}) => E.newCampaign({ title: 'T', genre: 'G', tone: 'Sombrio', name: 'Odair', concept: 'radialista',
  top: 'Mente', second: 'Lábia', created: 1, rev: 0, system: 'd20', ...o });

test('campanha d20: +4 e +2, máximo +5; sem a marca segue em 2d6', () => {
  assert.deepEqual(nova().hero.stats, { Corpo: 0, Mente: 4, Lábia: 2, Furtividade: 0 });
  assert.equal(E.statMax(nova()), 5);
  const velha = nova({ system: undefined });
  assert.equal('system' in velha, false); assert.equal(velha.hero.stats.Mente, 2); assert.equal(E.statMax(velha), 3);
  assert.equal(E.newHero(nova(), { name: 'N', concept: 'c', top: 'Corpo', second: 'Mente' }).hero.stats.Corpo, 4);
});

test('rolagem d20 sobrevive a salvar e abrir; 2d6 com um dado só continua recusada', () => {
  const S = nova();
  S.log.push({ id: 'a', kind: 'roll', sides: 20, dice: [12], out: 'full' }, { id: 'b', kind: 'roll', dice: [3], out: 'full' });
  const M = E.migrate(S);
  assert.deepEqual(M.log.map(e => e.id), ['a']); assert.equal(M.system, 'd20');
});
```

- [ ] **Step 2:** `npm run test:unit`. Esperado: FALHA (`E.statMax is not a function`).
- [ ] **Step 3:** Implementar. O filtro do registro em `migrate` aceita 1 dado quando `e.sides === 20`, senão 2.
  `applyAdvance` usa `statMax(S)` no teste e na mensagem.
- [ ] **Step 4:** `npm run test:unit`. Esperado: tudo passa.
- [ ] **Step 5:** Commit `d20: campanha marcada, atributos e rolagem salva`.

### Task 2: O teste em d20

**Files:** Modify `app/engine.js` (`canPush`, `pushCheck`, `applyCheck`, novo bloco d20); Test `testes/unitarios/d20.test.js`.

**Interfaces:** Produces: `E.DIFFICULTY[1] = { easy: 5, normal: 10, hard: 15, extreme: 20 }`; `E.difficultyOf(key): number`;
`E.d20Check(die, mod, dc, risk): { total, out: 'full'|'cost'|'fail', crit: 'success'|'fail'|null }`;
`E.outLabel(entry): string` (usa `crit` e, sem ele, `OUT_TXT[out]`).

- [ ] **Step 1: Teste**

```js
const c = (die, mod, dc, risk = 'risky') => { const r = E.d20Check(die, mod, dc, risk); return r.crit ? r.out + ':' + r.crit : r.out; };

test('graus do d20, com 20 e 1 naturais', () => {
  assert.equal(c(9, 0, 10), 'fail'); assert.equal(c(10, 0, 10), 'cost'); assert.equal(c(10, 4, 10), 'cost');
  assert.equal(c(11, 4, 10), 'full'); assert.equal(c(16, 4, 10), 'full:success'); assert.equal(c(2, -2, 10), 'fail:fail');
  assert.equal(c(10, 0, 10, 'controlled'), 'full');
  assert.equal(c(20, 0, 20), 'full');                      // custo sobe para sucesso
  assert.equal(c(20, 0, 15), 'full:success');
  assert.equal(c(1, 5, 5), 'fail');                        // custo desce para falha
  assert.equal(E.difficultyOf('hard'), 15); assert.equal(E.difficultyOf('qualquer'), 10); assert.equal(E.difficultyOf(), 10);
});

test('Determinação: só nos riscos altos, um grau, e a falha crítica fica registrada', () => {
  const S = nova(), rolagem = o => ({ kind: 'roll', sides: 20, out: 'fail', crit: null, harm: 'hp', risk: 'risky', consequence: 'cair', ...o });
  assert.equal(E.canPush(S, rolagem({ risk: 'controlled' })), false);
  const e = rolagem({ crit: 'fail' }), det = S.hero.det;
  assert.equal(E.pushCheck(S, e), true);
  assert.equal(e.out, 'fail'); assert.equal(e.crit, null); assert.equal(S.hero.det, det - 1);
  E.applyCheck(S, e);
  assert.ok(S.diary.facts.some(f => f.text.startsWith('Falha crítica')));
  assert.equal(E.outLabel({ out: 'full', crit: 'success' }), 'Sucesso crítico');
});
```

- [ ] **Step 2:** `npm run test:unit`. Esperado: FALHA (`E.d20Check is not a function`).
- [ ] **Step 3:** Implementar. Escada `falha crítica, falha, custo, sucesso, crítico` (sem `custo` no controlado); o
  natural move um degrau, preso nas pontas. `pushCheck` em d20 sobe de falha crítica para falha e marca `e.wasCritFail`;
  `applyCheck` grava o fato com `engineFact` quando `crit === 'fail'` ou `wasCritFail`. O 2d6 não muda.
- [ ] **Step 4:** `npm run test:unit`. Esperado: tudo passa.
- [ ] **Step 5:** Commit `d20: graus, dificuldade e Determinação`.

### Task 3: Última chance, oráculo, dados soltos e o que o mestre lê

**Files:** Modify `app/engine.js` (`lastChance`, `RULES`, `buildPrompt`, `fmtEntry`); Test `testes/unitarios/d20.test.js`.

**Interfaces:** Consumes: `E.outLabel`. Produces: `E.oracleSides(S): 6 | 20`; `E.oracleAnswer(S, die): string`;
`E.freeSides(S, sides): number`. `E.lastChance(S, dice, by)` mantém a assinatura.

- [ ] **Step 1: Teste**

```js
test('última chance, oráculo e dados soltos em d20', () => {
  const chance = d => E.lastChance(nova(), [d], 'hp').out;
  assert.deepEqual([8, 9, 16, 17].map(chance), ['fail', 'cost', 'cost', 'full']);
  const S = nova();
  assert.equal(E.oracleSides(S), 20);
  assert.deepEqual([7, 8, 13, 14].map(d => E.oracleAnswer(S, d)), ['não', 'sim, mas com complicação', 'sim, mas com complicação', 'sim']);
  assert.equal(E.freeSides(S, 6), 20); assert.equal(E.freeSides(S, 100), 100);
  assert.equal(E.freeSides(nova({ system: undefined }), 6), 6);
});

test('o mestre lê as regras do d20, sem 2d6; o 2d6 continua igual', () => {
  const p = E.buildPrompt(nova(), 'turn', 'ataco');
  for (const t of ['d20', 'sucesso com custo', 'Fácil', 'cada ataque é um teste novo', 'relógio da luta']) assert.ok(p.includes(t), t);
  assert.equal(p.includes('2d6'), false); assert.equal(p.includes('7 a 9'), false);
  assert.ok(E.buildPrompt(nova({ system: undefined }), 'turn', 'ataco').includes('7 a 9'));
});
```

- [ ] **Step 2:** `npm run test:unit`. Esperado: FALHA.
- [ ] **Step 3:** Implementar. Separar o item 3 de `RULES` numa constante e ter a versão d20 ao lado; o texto 2d6 fica
  idêntico. O item d20 diz: declare `difficulty`, risco e consequência; respeite o resultado devolvido; no sucesso crítico
  dê um benefício a mais; em luta, cada ataque é um teste novo e a consequência é a resposta do inimigo; conte o progresso
  num relógio da luta (fraco 2, forte 4, chefe 6 partes; 1 no sucesso ou no custo, 2 no crítico, nada na falha); nunca
  use `harm clock` nesse relógio e retire-o (`remove_clock`) se a luta acabar antes. `fmtEntry` escreve a rolagem d20
  como `d20 14 +4 = 18 contra 10 → Sucesso pleno`.
- [ ] **Step 4:** `npm run test:unit`. Esperado: tudo passa.
- [ ] **Step 5:** Commit `d20: última chance, oráculo e prompt do mestre`.

### Task 4: A página rola d20

**Files:** Modify `app/index.html` (`doRoll`, `toolRoll`, `afterHarm`, `toolOracle`, `toolDice`, `TOOL_DEFS`, `toolsFor`,
`buildEntry`, Sessão Zero, `fillSelects`/`rulesNote`, `startCampaign`, janela de melhoria e de novo herói);
`testes/fumaca/pagina.test.js`; `testes/e2e/jogo.test.js`.

**Interfaces:** Consumes: tudo das Tasks 1 a 3. Produces: `startCampaign` cria com `system: 'd20'` e `settings.manual: true`;
`roll_check` ganha `difficulty` (`easy|normal|hard|extreme`) só em campanha d20.

- [ ] **Step 1: Testes de fumaça.** O ajudante `jogar` passa a tocar em "Rolar d20" e depois em "Aceitar". Acrescentar:

```js
// campanha nova: d20 e toque ligado
confere(P.S().system === 'd20' && P.S().settings.manual === true, 'campanha nova é d20 e espera o toque');
// com o cartão esperando
confere(!!btn(P, '#log-col', 'Rolar d20'), 'o botão é Rolar d20');
confere(P.$('.roll .dc').textContent === 'Dificuldade Normal (10)', 'o cartão mostra a Dificuldade antes do dado');
// depois da jogada
confere(P.$$('.roll .die').length === 1, 'um dado só');
confere(!/d6/.test(P.$('#log-col').textContent), 'nenhum d6 na tela');
```

  E duas seções: recarregar com o cartão esperando não deixa entrada `roll` no diário; e uma campanha de
  `exemplos/campanha-curta.json` (2d6) mostra "Rolar 2d6" com o toque ligado, 2 dados e oráculo `d6`.
- [ ] **Step 2:** `npm run test:fumaca`. Esperado: FALHA nas checagens novas.
- [ ] **Step 3:** Implementar. `description` e `inputSchema` de `TOOL_DEFS` podem ser função, resolvida em `toolsFor`.
  Textos que mudam em d20: "(+4)" e "(+2)" na criação, "máximo +5", botão "Rolar d20", "d20 sem atributo e sem
  Determinação" na última chance, "(d20: n)" no oráculo. A nota "O resultado era…" e o botão de Determinação usam
  `Engine.outLabel`.
- [ ] **Step 4:** `npm run test:unit && npm run test:fumaca && npm run test:e2e`. Esperado: tudo passa.
- [ ] **Step 5:** Commit `d20: a página rola d20 com toque`.

### Task 5: Registro da sessão no motor

**Files:** Modify `app/engine.js`; Test `testes/unitarios/registro.test.js` (novo).

**Interfaces:** Produces: `E.newSession(now, { system })` → `{ v: 1, start, last, system, turns, errors, rolls: {}, det, hpLost, score: null, note: '' }`;
`E.recordTurn(rec, { entries, hpBefore, hpAfter, now })`; `E.recordError(rec, now)`; `E.sessionExpired(rec, now): boolean`
(mais de 3 horas desde `last`); `E.reportText(rec, { device, tier }): string`. Chave de `rolls`: `"<risco>:<resultado>"`,
por exemplo `"risky:Sucesso com custo"`.

- [ ] **Step 1: Teste**

```js
test('conta rolagens, Determinação e vida; erro conta à parte', () => {
  const rec = E.newSession(0, { system: 'd20' });
  const e = { kind: 'roll', risk: 'risky', out: 'cost', crit: null, pushed: 'fail', reason: 'ISCA', consequence: 'ISCA' };
  for (let i = 0; i < 60; i++) E.recordTurn(rec, { entries: [e, { kind: 'gm', text: 'ISCA' }], hpBefore: 6, hpAfter: 5, now: i });
  E.recordError(rec, 61);
  assert.equal(rec.turns, 60); assert.equal(rec.errors, 1); assert.equal(rec.det, 60); assert.equal(rec.hpLost, 60);
  assert.equal(rec.rolls['risky:Sucesso com custo'], 60);
  const texto = E.reportText(rec, { device: 'celular', tier: 'default' });
  assert.equal(texto.includes('ISCA'), false); assert.ok(texto.includes('d20') && texto.includes('celular') && texto.includes('60'));
  assert.equal(E.sessionExpired(rec, 61 + 3 * 3600e3), false); assert.equal(E.sessionExpired(rec, 62 + 3 * 3600e3), true);
});
```

- [ ] **Step 2:** `npm run test:unit`. Esperado: FALHA.
- [ ] **Step 3:** Implementar. O relatório só usa os campos do registro, `device` e `tier`; a frase do jogador (`note`,
  cortada em 200) é o único texto livre.
- [ ] **Step 4:** `npm run test:unit`. Esperado: tudo passa.
- [ ] **Step 5:** Commit `Registro da sessão: contagem e relatório`.

### Task 6: Registro da sessão na página

**Files:** Modify `app/index.html` (`playTurn`, `openMenu`/`renderMenu`); Test `testes/fumaca/pagina.test.js`.

**Interfaces:** Consumes: Task 5. Documento atual em `data/users/<id>/registro`; ao começar outra sessão, o anterior é
copiado para `data/users/<id>/registro/sessoes/<start>`.

- [ ] **Step 1: Teste de fumaça:** jogada normal, jogada com "FALHA", recarregar. O documento tem `turns === 1` e
  `errors === 1`; a campanha continua `v: 2` sem campo novo; no menu, "Como foi a sessão" tem notas de 1 a 5, um campo de
  200 letras e o relatório, que não contém o nome do herói nem o segredo do mestre simulado.
- [ ] **Step 2:** `npm run test:fumaca`. Esperado: FALHA.
- [ ] **Step 3:** Implementar. As entradas novas da jogada são as de `id` que não estavam em `before.log` (o resumo
  automático pode encurtar o diário). Desfeita por "Parar" ou "Mudar de ideia" não conta. Falha ao salvar o registro
  nunca interrompe o jogo. Botão "Copiar relatório", com o texto também visível num campo só de leitura.
- [ ] **Step 4:** `npm run test:unit && npm run test:fumaca && npm run test:e2e`. Esperado: tudo passa.
- [ ] **Step 5:** Commit `Registro da sessão na página`.

### Task 7: Documentação

**Files:** Modify `docs/contrato-mestre.md`, `docs/regras.md` (seção nova "Campanha em d20"), `docs/decisoes.md`,
`docs/plano.md`, `docs/playtest.md`, `CHANGELOG.md`.

- [ ] **Step 1:** Registrar a decisão como **D43** (a D42 foi reservada pela outra frente): d20 entra no jogo por etapas,
  com os valores do desenho; nessas etapas o teste é jogar, e simulação só pega quebra grande (ajusta a D21 para o app);
  a etapa 1 passa na frente das tarefas 8d2 e 8e (ajusta a 8g). A trava da D20 sobre `app/engine.js` deixa de valer.
- [ ] **Step 2:** Em `docs/playtest.md`, apontar o "Copiar relatório" e trocar "Mundo e personagem" por "Gênero".
- [ ] **Step 3:** `npm test`. Esperado: tudo passa.
- [ ] **Step 4:** Commit `d20 etapa 1: documentação`.

## Antes de publicar (só com o ok do Isaac)

Teste do toque no celular (5 jogadas descartáveis) e fechar as abas antigas em todos os aparelhos: a página publicada
hoje apaga rolagens de um dado só e leria +4 como bônus de 2d6.
