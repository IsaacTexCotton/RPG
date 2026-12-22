# Plano: risco antes do dado e Determinação no d20 (tarefa 3c / 8f)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Escrever no núcleo d20 (revisão 23) o risco declarado antes do dado e a Determinação, com garantias e medição.

**Architecture:** Um módulo novo, `docs/nucleo-d20/simulacao/risco.py`, guarda as regras e a medição; usa só o `base.py` e não mexe no motor de lutas. `regras.py` confere as garantias. A medição é exata (percorre as 20 faces), sem sorteio.

**Tech Stack:** Python 3 puro.

**Spec:** `docs/superpowers/specs/2026-12-22-d20-risco-determinacao-design.md`

## Global Constraints
- Não mexer em `app/`, `testes/`, `docs/regras.md`.
- Scripts rodam de dentro de `docs/nucleo-d20/simulacao/`. Critério não se afrouxa; semente não se troca.
- Determinação só em risco arriscado ou desesperado; Esforço nos ataques e no risco controlado; sucesso com custo só em risco alto.
- Dano: falha arriscada 1 × Dano base; falha desesperada 2 ×; custo desesperado 1 ×; Tier do desafio.
- Determinação máxima: leve 3, normal 2 (padrão), brutal 1; descanso longo devolve 1; respiro não devolve.
- Textos em português do Brasil, simples. Commits com as linhas de autoria da sessão.

## Review Focus
- 20 natural numa falha de risco alto vira sucesso com custo, não sucesso limpo.
- Determinação numa falha crítica leva a falha (ainda com consequência); o registro no Livro continua valendo, porque o dado caiu em falha crítica.
- Determinação com 0 pontos ou em sucesso limpo não gasta nada.
- Desafio de Tier acima do herói: o dano de um teste desesperado pode pesar muito; a medição mostra quanto.
- Teste de Perícia em luta segue o risco declarado, não a regra de ataque.

---

### Task 1: regras do risco e da Determinação

**Files:**
- Create: `docs/nucleo-d20/simulacao/risco.py`
- Modify: `docs/nucleo-d20/simulacao/regras.py` (bloco novo antes de `T.fim()`)

**Interfaces:**
- Consumes: `base.grau(total, dif, nat) -> 0..3`, `base.DANO`, `base.Teste`.
- Produces, em `risco.py`:
  - `RISCOS = ('controlado', 'arriscado', 'desesperado')`, `ALTOS = RISCOS[1:]`
  - `FC, F, CUSTO, S, CRIT = range(5)`
  - `DET_MAX = {'leve': 3, 'normal': 2, 'brutal': 1}`
  - `grau_risco(total: int, dif: int, nat: int, risco: str) -> int`
  - `determinacao(grau: int, risco: str, det: int) -> tuple[int, int]` (grau novo, pontos que sobram)
  - `vale_esforco(risco: str | None) -> bool` (`None` = ataque)
  - `dano(grau: int, risco: str, t: int) -> int`
  - `descanso_longo(det: int, maximo: int) -> int`

- [ ] **Step 1: verificações que falham** em `regras.py` (`import risco as R`):

```python
g = R.grau_risco
T.ok([g(x, 20, 10, 'arriscado') for x in (10, 19, 20, 24, 25, 30)] == [R.FC, R.F, R.CUSTO, R.CUSTO, R.S, R.CRIT],
     "risco alto: passar por menos de 5 é sucesso com custo")
T.ok([g(x, 20, 10, 'controlado') for x in (10, 19, 20, 30)] == [R.FC, R.F, R.S, R.CRIT], "risco controlado não tem custo")
T.ok(g(19, 20, 20, 'desesperado') == R.CUSTO and g(19, 20, 20, 'controlado') == R.S
     and g(20, 20, 1, 'arriscado') == R.F and g(30, 20, 20, 'arriscado') == R.CRIT, "20 sobe e 1 desce um degrau")
T.ok([R.determinacao(x, 'arriscado', 2) for x in (R.FC, R.F, R.CUSTO, R.S, R.CRIT)]
     == [(R.F, 1), (R.CUSTO, 1), (R.S, 1), (R.S, 2), (R.CRIT, 2)], "Determinação sobe um degrau, nunca acima de sucesso")
T.ok(R.determinacao(R.F, 'controlado', 2) == (R.F, 2) and R.determinacao(R.F, 'arriscado', 0) == (R.F, 0),
     "Determinação só em risco alto e com ponto")
T.ok([R.vale_esforco(x) for x in (None,) + R.RISCOS] == [True, True, False, False], "Esforço: ataque e risco controlado")
T.ok([[R.dano(x, r, 4) for x in (R.FC, R.F, R.CUSTO, R.S, R.CRIT)] for r in R.RISCOS]
     == [[0] * 5, [9, 9, 0, 0, 0], [18, 18, 9, 0, 0]], "Vida perdida por risco, no Dano base do Tier do desafio")
T.ok(R.DET_MAX == {'leve': 3, 'normal': 2, 'brutal': 1} and R.descanso_longo(0, 2) == 1
     and R.descanso_longo(2, 2) == 2, "Determinação máxima e o que o descanso longo devolve")
```

- [ ] **Step 2:** `python3 regras.py` → falha com `ModuleNotFoundError: No module named 'risco'`.
- [ ] **Step 3:** escrever as funções em `risco.py`. `grau_risco` parte da margem: no risco alto, 0 ≤ total − dif < 5 é `CUSTO`; o 20 e o 1 andam um degrau na escada do próprio risco (controlado não tem `CUSTO`).
- [ ] **Step 4:** `python3 regras.py` → todos os critérios passam (23 antigos + 8).
- [ ] **Step 5:** commit "Núcleo d20: regras do risco antes do dado e da Determinação".

### Task 2: medição

**Files:**
- Modify: `docs/nucleo-d20/simulacao/risco.py` (bloco `if __name__ == '__main__':`), `simulacao/README.md`, `.claude/rules/nucleo-d20.md`, `.github/workflows/simulacoes.yml`

**Interfaces:**
- Consumes: Task 1; `base.personagem(t)['atk']`, `base.DIF_NORMAL`, `base.VIDA`.
- Produces: `distribuicao(bonus: int, dif: int, risco: str) -> list[float]` (5 percentuais, FC a CRIT, soma 100).

- [ ] **Step 1:** `risco.py` imprime, por Tier 1 a 10 e ajuste (−5, 0, +5, +10): a distribuição dos graus por risco; a Vida perdida esperada por teste (em % de `VIDA[t] + 4`), sem e com 1 ponto de Determinação usado sempre que evita Vida ou custo; e quanto 1 ponto evita.
- [ ] **Step 2:** critérios no próprio script, com `Teste`:

```python
T.ok(distribuicao(4, 12, 'arriscado') == [5, 30, 25, 25, 15], "Normal no Tier 1: 40% limpo, 25% custo, 35% falha")
T.ok(distribuicao(4, 12, 'controlado') == [5, 30, 0, 50, 15], "controlado não muda")
T.ok(all(2 * DANO[t] < VIDA[t] + 4 for t in range(1, 11)), "um teste do próprio Tier nunca leva de Vida cheia a 0")
```
  e, para todo Tier e ajuste: a soma é 100, e com Determinação a Vida perdida nunca é maior que sem.
- [ ] **Step 3:** `python3 risco.py` → todos passam; guardar a saída para os números do texto.
- [ ] **Step 4:** acrescentar `risco.py` ao README da simulação, à tabela de quando rodar e ao fluxo do GitHub (junto do `regras.py`, uma vez).
- [ ] **Step 5:** commit "Núcleo d20: medição do risco e da Determinação".

### Task 3: texto do núcleo e registro

**Files:**
- Modify: `docs/nucleo-d20/nucleo-d20.md` (seção nova "Risco antes do dado e Determinação" depois de "Efeito dos graus"; parágrafo do Esforço; linha da ficha de módulo "quanto a morte e a falha doem"; registro da revisão 23; cabeçalho), `docs/nucleo-d20/README.md`, `docs/nucleo-d20/auditoria-2026-12-21.md` (só se algum item tratar disso), `docs/decisoes.md` (D31), `docs/plano.md` (8f feita), `CHANGELOG.md` ("Não publicado"), `CONTEXT.md` não muda (é do jogo atual), `docs/nucleo-d20/continuar.md` (modelo `docs/frentes/MODELO.md`, até 60 linhas)

- [ ] **Step 1:** escrever a regra como na spec, com a tabela de consequências e os números da Task 2 e as suposições.
- [ ] **Step 2:** `python3 regras.py`, `risco.py`, `tarefa1.py`, `tarefa2.py`, `tarefa3.py`, `atributos.py` → todos passam; `npm run test:unit` passa.
- [ ] **Step 3:** reescrever a ficha `continuar.md` (próxima: tarefa 4) sem perder os achados abertos que a tarefa 4 precisa; o que não couber vai para o `auditoria-2026-12-21.md`.
- [ ] **Step 4:** commit e push na branch `claude/tender-thompson-b07qq2`. Sem pull request.
