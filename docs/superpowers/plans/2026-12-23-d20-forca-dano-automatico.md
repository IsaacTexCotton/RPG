# Plano 1 de 3 da tarefa 8d2: Força e dano automático contra capangas

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pôr a Força e o dano automático contra capangas nas simulações do d20, refazer o orçamento de ameaça do herói sozinho e escrever a revisão 25 do núcleo.

**Architecture:** O motor (`turnos.py`) ganha um bônus de Força no Dano base e uma queda automática de capanga atrás de um interruptor que começa desligado, para cada commit continuar verde. Um script novo, `capangas.py`, mede cada composição uma vez e testa sobre o resultado as tabelas de pontos candidatas. Só depois o interruptor é ligado.

**Tech Stack:** Python 3 puro (biblioteca padrão).

**Spec:** `docs/superpowers/specs/2026-12-23-d20-classes-companheiro-design.md`

Plano 2 (depois): companheiro, dupla no orçamento, temperamento. Plano 3: classes e afinidade.

## Global Constraints

- Não mexer em `app/`, `testes/`, `docs/regras.md`.
- Scripts rodam de dentro de `docs/nucleo-d20/simulacao/`. Regra nova: primeiro a linha em `regras.py` (veja falhar).
- Reprovou: leia a célula. Não troque a semente, não mude `TOL` nem `FAIXAS`. Não apague nem afrouxe critério sem o Isaac aprovar.
- Só os pontos acima de 2 dão papel. Ataque usa Força, Mente ou Presença. Vigor dá Vida; Agilidade dá Defesa e iniciativa.
- Dano da Força entra no Dano base, antes do multiplicador. Tiers 6 a 10 (Força 3/4/5): +1/+2/+3, +1/+2/+4, +2/+4/+8, +2/+4/+10, +3/+5/+12.
- A criatura padrão não muda de números.
- Dano automático: no fim do turno do herói cai 1 capanga, sem rolagem nem custo; só o lado do herói.
- O repositório é público: só exemplos inventados.
- Textos em português do Brasil, simples. Commits com as linhas de autoria da sessão.

## Valores que este plano fixa (proposta; o Isaac aprova junto com o plano)

- Tiers 1 a 4: **+1** com Força 3, 4 ou 5, ou seja, só o 1º ponto vale. Um 2º degrau de dano leva o total a +17 (Tier 4) ou +20 (Tier 2) pontos de vitória, mais que um +1 no ataque (+13); no Tier 3, +1 e +2 de dano dão o mesmo por arredondamento. Medido em 5 composições, 3 sementes (script descartável, sem dano automático): com +1 o herói de Força fica dentro das faixas, menos onde o herói de hoje também sai e numa célula do Tier 3 um degrau mais fácil, que os Tiers 2 e 3 aceitam. **Os pontos 4 e 5 não valem nada até o Tier 4: se isso incomodar, diga antes de executar.**
- Tier 5: +1/+2/+3 (+5,2, +12,7, +14,8 pontos de vitória).
- Herói que perdeu a Ação (Atordoado) não derruba capanga.
- Só cai de graça quem tem ficha de capanga (não a criatura padrão 2 Tiers abaixo) e não está 3 Tiers ou mais acima.

## Review Focus

- Arma e Força juntas: `equipar` reescreve `arma`; a Força não pode sumir nem dobrar (Tarefa 1).
- Herói Atordoado ainda derrubando capanga (Tarefa 3).
- Criatura padrão 2 Tiers abaixo caindo de graça porque o orçamento a chama de capanga (Tarefa 3).
- O último inimigo é um capanga: a luta acaba naquele turno, sem rodada a mais (Tarefa 3).
- Capanga 3 Tiers acima do herói caindo de graça (Tarefa 3).

---

### Task 1: Força no motor

**Files:**
- Modify: `docs/nucleo-d20/simulacao/turnos.py` (`executar`, `area`, `heroi_grupo`, `heroi_sem_area`, `aplica_atributos`, `heroi_ref`)
- Test: `docs/nucleo-d20/simulacao/regras.py` (bloco novo depois de "Arma e armadura")

**Interfaces:**
- Produces: `DANO_FORCA: dict[int, tuple[int, int, int]]`; `bonus_forca(t, forca) -> int`; `aplica_atributos(c, t, F=2, V=2, M=2, P=2, esforco=True)`; `heroi_ref(t, deficit_atk=0, deficit_dfn=0, ataque=None)` aceita `ataque='F'`; ficha com a chave `forca` (ausente = 0).
- `REG['ataque_ref']` continua `'V'` nesta tarefa. `ataque='V'` continua existindo (a criatura é montada sobre ele).

- [ ] **Step 1: Guarde as saídas de hoje**, para comparar no Step 5:

```bash
cd docs/nucleo-d20/simulacao && mkdir -p /tmp/antes && for s in tarefa3 tarefa2 atributos pe_altos tarefa4; do python3 $s.py 18 > /tmp/antes/$s.txt; done
```

- [ ] **Step 2: Escreva os testes em `regras.py`**

```python
print("\n=== Força (8d2) ===")
T.ok([DANO_FORCA[t] for t in range(1, 11)] == [(1, 1, 1)] * 4 + [(1, 2, 3), (1, 2, 3), (1, 2, 4), (2, 4, 8), (2, 4, 10), (3, 5, 12)],
     "tabela do dano da Força (3, 4 e 5 pontos)")
T.ok([bonus_forca(7, f) for f in (1, 2, 3, 4, 5)] == [0, 0, 1, 2, 4] and bonus_forca(1, 5) == 1,
     "só os pontos acima de 2 contam, até o teto do Tier")
f = heroi_ref(7, ataque='F')
T.ok(f['forca'] == 4 and f['hpmax'] == heroi_ref(7, ataque='M')['hpmax'], "o herói de Força ganha dano, não Vida")
T.ok((dano_no_alvo(f), dano_no_alvo(f, True)) == (63, 32), "a Força entra no Dano base: cresce com a Potência e vale metade na Área")
T.ok(dano_no_alvo(equipar(f, arma=2)) == 75, "arma e Força somam no Dano base")
T.ok(all(usa(f, x) == usa(dict(f, forca=0), x) for x in ('escudo', 'cura')), "Força não aumenta cura nem escudo")
T.ok([(c['hpmax'], c['atk'], c['dfn'], c['base'], c.get('forca', 0)) for c in (criatura(t) for t in range(1, 11))]
     == [(31, 5, 13, 5, 0), (43, 8, 16, 6, 0), (56, 11, 19, 7, 0), (79, 12, 20, 9, 0), (100, 13, 21, 12, 0),
         (142, 14, 22, 17, 0), (196, 15, 23, 24, 0), (270, 16, 24, 33, 0), (372, 17, 25, 46, 0), (524, 18, 26, 65, 0)],
     "a criatura padrão não muda de números")
```

- [ ] **Step 3:** `python3 regras.py`. Esperado: para com `NameError: name 'DANO_FORCA' is not defined`.
- [ ] **Step 4: Implemente em `turnos.py`.** `bonus_forca` usa `min(forca, teto_ap(t)) - 2`. `aplica_atributos` só grava `c['forca']` quando `F > 2` (uma segunda chamada com o padrão não apaga). Os quatro golpes somam `me.get('forca', 0)` junto de `me.get('arma', 0)`.
- [ ] **Step 5:** `python3 regras.py` (esperado: 64/64) e repita o laço do Step 1 para `/tmp/depois`; `diff -r /tmp/antes /tmp/depois` não mostra nada, a não ser linhas de tempo de execução.
- [ ] **Step 6: Commit** — "Núcleo d20: Força no motor das simulações"

### Task 2: O herói de referência passa a atacar pela Força

**Files:**
- Modify: `turnos.py` (`REG['ataque_ref']`, padrões de `dano_arma`), `tarefa3.py` (linha 25 e docstring: `[F|M|P]`), `tarefa4.py` (linha 39 e docstring), `atributos.py`, `regras.py`, `README.md`

**Interfaces:**
- Consumes: Task 1.
- Produces: `REG['ataque_ref'] == 'F'`; `dano_arma(t, grau, de='F', ataque='F')`.

- [ ] **Step 1: Ajuste `regras.py`.** Na seção "Herói abaixo do teto", a linha do Vigor passa a pedir `ataque='V'` explícito e entra:

```python
T.ok((heroi_ref(6, 0, 0)['forca'], heroi_ref(6, 2, 0)['forca']) == (3, 1), "o herói de Força com déficit perde o dano junto")
```

- [ ] **Step 2:** `python3 regras.py`. Esperado: FALHA na linha nova (`KeyError: 'forca'`).
- [ ] **Step 3: Troque o padrão para `'F'`.** Em `atributos.py`: seções B, D percorrem `'FMP'`; a seção A usa a base `'F'` onde hoje usa `'V'`; a seção E usa `CRIA_A = (3, 3, 2, 1, 1)` (10 pontos de atributo na criação) e o texto diz 10.
- [ ] **Step 4: Meça a Força.** Seção nova `G` em `atributos.py`, com semente própria (`SEMENTE * 1000 + 5`), `N_PASSO` lutas, `espelho(t, 'M', dict(F=p))` para p em 3, 4, 5 e `ataque +1` do mesmo Tier. Dois critérios:
  - Tiers 5 a 10: cada ponto soma pelo menos 1,5 e no máximo `ataque +1` + `TOL`.
  - Tiers 1 a 4: o 1º ponto soma pelo menos 1,5 e no máximo `ataque +1` + `TOL`.
  - Contraprova impressa: com `forca=0` os três pontos dão 0 (dentro do sorteio).
- [ ] **Step 5:** `python3 regras.py`, depois `tarefa3.py`, `tarefa2.py`, `atributos.py`, `pe_altos.py`, `tarefa4.py`, sementes 18, 1 e 2.
  Se só o critério do "tudo no teto" reprovar, o herói agora tem um papel a mais: mude primeiro a linha da regra 7 em `regras.py` para 3 pontos (veja falhar), depois `REG['desconto_tudo_no_teto']=3`.
  **Qualquer outra reprovação: pare** e mostre ao Isaac as células que falharam (o desenho diz "se a medição completa confirmar").
- [ ] **Step 6: Commit** — "Núcleo d20: herói de referência ataca pela Força"

### Task 3: Dano automático no motor, desligado

**Files:**
- Modify: `turnos.py` (`turno_grupo`, `heroi_grupo`, `heroi_sem_area`)
- Test: `regras.py`

**Interfaces:**
- Produces: `REG['dano_automatico']` (padrão `False`); `REG['area_capangas']` (padrão 2); `capanga_que_cai(me, vivos) -> dict | None` (o capanga vivo de Tier mais alto com `c['t'] - me['t'] < 3`; `None` com a regra desligada).

- [ ] **Step 1: Escreva os testes**

```python
print("\n=== Dano automático contra capangas (8d2) ===")
def caem(inimigos, cond=None, t_heroi=7):
    h = dict(heroi_ref(t_heroi), cond=dict(cond or {}), imune=set(), usos=set())
    L = [dict(c, cond={}, imune=set(), usos=set()) for c in inimigos]
    turno_grupo(h, None, lambda me, vivos: dict(tipo='nada'), inimigos=L)
    return [c['hp'] <= 0 for c in L]
T.ok(caem([criatura(7, 'capanga')]) == [False], "com a regra desligada ninguém cai de graça")
with regras(dano_automatico=True):
    T.ok(caem([criatura(7), criatura(6, 'capanga'), criatura(7, 'capanga')]) == [False, False, True],
         "cai 1 capanga por turno, o de Tier mais alto, sem rolagem; o padrão não")
    T.ok(caem([criatura(7, 'capanga')], cond={'Atordoado': 2}) == [False], "herói que perdeu a Ação não derruba")
    T.ok(caem([criatura(5)]) == [False], "padrão 2 Tiers abaixo não cai de graça")
    T.ok(caem([criatura(7, 'capanga')], t_heroi=4) == [False], "capanga 3 Tiers acima não cai de graça")
    T.ok(luta(heroi_ref(7), [criatura(7, 'capanga')], lambda me, vivos: dict(tipo='nada'))[:2] == (True, 1),
         "o último capanga caindo encerra a luta na 1ª rodada")
```

- [ ] **Step 2:** `python3 regras.py`. Esperado: FALHA em "cai 1 capanga" e em "encerra a luta".
- [ ] **Step 3: Implemente.** Em `turno_grupo`, depois da ação do herói, só no turno principal e se não perdeu a Ação, o capanga de `capanga_que_cai` fica com `hp = 0`. As duas políticas tiram esse capanga da mira quando há outro inimigo vivo, e `heroi_grupo` usa Área na Potência 1 quando `capangas - (1 se um vai cair) >= REG['area_capangas']`.
- [ ] **Step 4:** `python3 regras.py` passa; `tarefa3.py 18` dá a mesma saída de depois da Task 2.
- [ ] **Step 5: Commit** — "Núcleo d20: dano automático contra capangas, ainda desligado"

### Task 4: Medir os pontos do capanga

**Files:**
- Create: `docs/nucleo-d20/simulacao/capangas.py`
- Modify: `README.md` (linha do script)

**Interfaces:**
- Consumes: `REG['dano_automatico']`, `REG['area_capangas']`, `pontos`, `dificuldade`, `vit_grupo`, os globais `CAPANGA`, `CAPANGA_CHEIOS`, `LIMITE_SEM_AREA`, `LIMITE_CAPANGA_2`, `LIMITE_HORDA_2`.
- Produces: `python3 capangas.py [semente]` imprime os 5 melhores candidatos e, do melhor, as células que erram.

- [ ] **Step 1: Escreva a grade de composições** (com `dano_automatico=True`), medidas uma vez cada, nos Tiers 1, 4, 6, 8 e 10, 1500 lutas, semente própria por célula como em `tarefa3.mede_lote`:
  - só capangas: 1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 30, nos mesmos Tiers abaixo 0, 1 e 2;
  - 1 inimigo forte (padrão, elite ou chefe; mesmo Tier ou 1 abaixo) com 1, 2, 3, 4, 5, 6 e 8 capangas (0, 1 ou 2 abaixo);
  - as mesmas com `heroi_sem_area`, até 8 capangas (pontuadas com `area=False`).
- [ ] **Step 2: Meça as duas políticas de Área** (`area_capangas` 2 e 3) e fique com a de maior vitória média; imprima as duas.
- [ ] **Step 3: Pontue os candidatos** sem novas lutas, trocando os globais de `turnos` e chamando `pontos`:
  `CAPANGA[0] = (a, b)` com a em {1, ¾, ½, ¼}, b em {¾, ½, ¼, 0}, b ≤ a; `CAPANGA[1] = (c, d)` em {½, ¼, 0}, d ≤ c; `CAPANGA[2] = (0, 0)`; "o 1º capanga da luta não conta" (sim ou não; desconta o mais caro); `CAPANGA_CHEIOS` em {8, 12, 99}; `LIMITE_SEM_AREA` em {(3, 2), (6, 4), (99, 99)}; `LIMITE_CAPANGA_2` em {2, 4}; `LIMITE_HORDA_2` em {4, 8}.
  Ordem de escolha: menos células mais difíceis que a tabela (`julga` = 'ERRO'), depois menos células fora do orçamento (`None`), depois menos células um degrau mais fáceis.
- [ ] **Step 4:** `python3 capangas.py 18`, depois 1 e 2. Esperado: o mesmo vencedor nas três e nenhuma célula mais difícil que a tabela.
  **Se nenhum candidato zerar os erros: pare** e mostre ao Isaac as células que sobraram.
- [ ] **Step 5: Commit** — "Núcleo d20: medição dos pontos do capanga com dano automático"

### Task 5: Ligar o dano automático no orçamento

**Files:**
- Modify: `turnos.py` (`REG`, `CAPANGA`, limites, `pontos`), `regras.py`, `tarefa3.py` (receitas, topo, textos)

**Interfaces:**
- Consumes: o candidato vencedor da Task 4.
- Produces: `REG['dano_automatico'] == True`; `pontos(...)` com a mesma assinatura de hoje.

- [ ] **Step 1: Reescreva em `regras.py`** as linhas do orçamento que dependem de capanga (tabela, ¾ e ½, regras 2, 6, 7 e 8) com os valores vencedores; se "o 1º não conta" venceu, uma linha para isso.
- [ ] **Step 2:** `python3 regras.py`. Esperado: FALHA nas linhas mudadas.
- [ ] **Step 3: Mude `turnos.py`** (valores e `REG['dano_automatico']=True`). `python3 regras.py` passa.
- [ ] **Step 4: Refaça as entradas do `tarefa3.py`:** `RECEITAS` e `TOPO` com composições novas para os mesmos rótulos de dificuldade (o `assert` da seção C confere os pontos). Os critérios ficam como estão.
- [ ] **Step 5:** `tarefa3.py`, `tarefa2.py`, `atributos.py`, `pe_altos.py`, `tarefa4.py`, sementes 18, 1 e 2.
  Alguns critérios são contraprovas de uma regra antiga (limite sem Área, hordas, "6 capangas deixariam de ser Fácil") e podem perder o sentido. **Pare antes de trocar ou tirar qualquer um:** mostre ao Isaac o critério, o número medido e a regra que mudou.
- [ ] **Step 6: Commit** — "Núcleo d20: orçamento refeito com dano automático"

### Task 6: Texto da revisão 25 e rodada completa

**Files:**
- Modify: `docs/nucleo-d20/nucleo-d20.md` (atributos, criação, dano, capangas, orçamento, checklist anti-quebra, registro de revisões), `docs/nucleo-d20/simulacao/README.md`, `CHANGELOG.md` ("Não publicado"), `docs/plano.md` (8d2), `docs/decisoes.md` (D37: números medidos), `docs/nucleo-d20/continuar.md`

- [ ] **Step 1: Escreva o texto** com os números que saíram nas Tasks 2, 4 e 5 (nenhum número de memória).
- [ ] **Step 2:** `npm run test:unit` na raiz (esperado: passa).
- [ ] **Step 3: Commit e push** — "Núcleo d20, revisão 25: Força e dano automático"
- [ ] **Step 4: Confira o fluxo "Simulações do núcleo d20"** nesse commit: `gh api repos/IsaacTexCotton/RPG/commits/$(git rev-parse HEAD)/check-runs`. Se o último commit não mudou `.py`, o resultado que vale é o do último commit que mudou (dispare à mão antes de juntar na `main`). Esperado: as 12 execuções em `success`.
