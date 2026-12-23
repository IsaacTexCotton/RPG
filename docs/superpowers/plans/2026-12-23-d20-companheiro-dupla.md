# Plano 2 de 3 da tarefa 8d2: companheiro, temperamento e orçamento da dupla

> **Não executar: o Isaac não aprovou esta versão (23/12/2026). Vai ser reescrita.** O que ele disse está em
> `docs/nucleo-d20/continuar.md`. O capanga grátis, usado aqui, foi retirado (D42).

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pôr o companheiro nas simulações do d20, medir um orçamento de ameaça para a dupla e escrever a revisão 26 do núcleo.

**Architecture:** `luta()` (`turnos.py`) ganha um parâmetro `companheiro`; sem ele, nada muda. Um script novo, `dupla.py`, mede cada composição uma vez e testa sobre o resultado os orçamentos candidatos (como o `capangas.py`). `tarefa5.py` prova o orçamento adotado com outros companheiros e outros heróis.

**Tech Stack:** Python 3 puro (biblioteca padrão).

**Spec:** `docs/superpowers/specs/2026-12-23-d20-classes-companheiro-design.md` (partes "Companheiro" e "Prova", itens 2 e 3)

Plano 3 (depois): as cinco classes e os poderes delas, a afinidade em 5 níveis (itens 4 a 6 da "Prova"). Neste plano o companheiro é sempre Neutro e não tem poder de classe.

## Global Constraints

- Não mexer em `app/`, `testes/`, `docs/regras.md`.
- Scripts rodam de dentro de `docs/nucleo-d20/simulacao/`. Regra nova: primeiro a linha em `regras.py` (veja falhar).
- Reprovou: leia a célula. Não troque a semente, não mude `TOL` nem `FAIXAS`. Não apague nem afrouxe critério sem o Isaac aprovar.
- O herói sozinho não muda: mesmas saídas de `tarefa3.py`, `tarefa4.py` e `atributos.py` na semente 18.
- Companheiro: um por vez, do mesmo Tier do herói, o poder da classe (plano 3) e **2 habilidades**; o código escolhe a ação dele; sem compra de PE; a Determinação é só do herói.
- Temperamentos (lista fechada): Ousado, Cauteloso, Protetor.
- Queda do companheiro: a mesma regra do herói, sempre pelo teste de Resistir. Se o herói cair e o companheiro estiver de pé, a luta continua; vencendo, o herói testa Resistir; caindo o companheiro, vale a regra de hoje.
- 1 capanga cai por rodada **para a dupla**, e o jogador escolhe qual.
- Faixas: Fácil 92% ou mais, Normal 75% a 92%, Difícil 50% a 75%, Mortal abaixo de 50%; folga de 3 pontos.
- O repositório é público: só exemplos inventados. Textos em português do Brasil, simples.
- Commits com as linhas de autoria da sessão.

## Valores que este plano fixa (propostas; o Isaac aprova junto com o plano)

1. **Ficha do companheiro:** um pouco abaixo do herói de referência, com ataque −1 e Defesa −1 (`heroi_ref(t, 1, 1, ataque)`). Medido por alto (script descartável, companheiro que só ataca, alvo sorteado, 2 criaturas padrão): com a ficha do personagem típico a dupla vence 71% a 77%; com a proposta, 88% a 91%; igual ao herói, 92% a 94%.
2. **As 2 habilidades:** um ataque em um alvo e um apoio (cura **ou** escudo), os dois na Potência máxima. Sem Área.
3. **Cura e escudo podem ir para quem usa ou para o aliado** (um dos dois). Vale para herói e companheiro. Nenhum dos dois levanta quem caiu. O escudo some no início do turno de quem o criou, mesmo que essa pessoa tenha caído.
4. **Alvo dos inimigos:** o código sorteia, a cada turno de cada inimigo, entre os dois que estão de pé. Se todos batessem só no herói, algumas lutas ficariam até cerca de 25 pontos mais duras; isso é relatado, não entra no orçamento.
5. **Iniciativa:** a dupla usa a do herói; o companheiro age logo depois dele.
6. **Capanga grátis:** cai no fim do turno do herói; com o herói caído, no fim do turno do companheiro.
7. **Temperamentos:** Ousado sempre ataca o inimigo mais perigoso. Cauteloso usa o apoio em si antes de atacar quando falta pelo menos uma cura inteira de Vida (apoio cura) ou quando está com metade da Vida ou menos (apoio escudo). Protetor faz o mesmo, para quem da dupla tiver a menor fração de Vida. Ninguém gasta o último ponto de Reserva.
8. **Forma do orçamento da dupla:** os pontos de cada inimigo forte não mudam; a dupla ganha **limites próprios** (Fácil, Normal, Difícil) e um **fator** que multiplica os pontos dos capangas. Motivo medido: 20 capangas (13 pontos, Difícil sozinho) e 4 criaturas padrão 1 Tier abaixo (24 pontos) dão vitórias parecidas à dupla (85% a 86% e 75% a 84%). Os números saem da Tarefa 3.

## Review Focus

- Cura ou escudo num aliado caído não pode levantá-lo (Tarefa 1).
- Escudo feito por quem caiu depois não pode durar para sempre (Tarefa 1).
- Herói e companheiro derrubando um capanga cada na mesma rodada (Tarefa 1).
- Companheiro que derruba o último inimigo com o herói caído: é vitória (Tarefa 1).
- Apoio que gasta o último ponto de Reserva e põe o companheiro em Esgotamento (Tarefa 2).

---

### Task 1: Dupla no motor

**Files:**
- Modify: `docs/nucleo-d20/simulacao/turnos.py` (`executar`, `capanga_que_cai`, `turno_grupo`, `luta`, `vit_grupo`)
- Test: `docs/nucleo-d20/simulacao/regras.py` (bloco novo no fim)

**Interfaces:**
- Produces:
  - `companheiro_ref(t, ataque='F', apoio='cura') -> dict`: `heroi_ref(t, 1, 1, ataque)` mais a chave `apoio` (`'cura'` ou `'escudo'`); `ataque` é `'F'`, `'M'` ou `'P'`.
  - `formar_dupla(heroi, companheiro) -> None`: grava `['aliado']` nos dois e `companheiro['companheiro'] = True`.
  - `expira_escudos(me) -> None`: zera o escudo que `me` criou (em si ou no aliado; chave `sh_de`).
  - Ação com `'em': 'aliado'` nos tipos `'cura'` e `'escudo'`.
  - `luta(heroi, inimigos, pol_h, pol_i=None, max_rod=200, copia=True, companheiro=None, pol_c=None, alvo_i=None) -> (venceu, rodadas, fração de Vida do herói)`; `alvo_i(de_pe: list[dict]) -> dict`, padrão `random.choice`.
  - `vit_grupo(..., companheiro_fn=None, pol_c=None, alvo_i=None)`.

- [ ] **Step 1: Guarde as saídas de hoje** (pasta temporária `$A`):

```bash
cd docs/nucleo-d20/simulacao && A=$(mktemp -d) && for s in tarefa3 tarefa4 atributos; do python3 $s.py 18 > $A/$s.txt; done; echo $A
```

- [ ] **Step 2: Escreva os testes em `regras.py`**

```python
print("\n=== Dupla (8d2) ===")
limpa = lambda x: dict(x, cond={}, imune=set(), usos=set())
def dupla(t=7):
    h, c = limpa(heroi_ref(t)), limpa(companheiro_ref(t)); formar_dupla(h, c); return h, c
nada = lambda me, vivos: dict(tipo='nada')
cap, padrao = criatura(7, 'capanga'), criatura(7)

h, c = dupla()
T.ok((c['atk'], c['dfn'], c['agi']) == (heroi_ref(7)['atk'] - 1, heroi_ref(7)['dfn'] - 1, heroi_ref(7)['agi'] - 1),
     "companheiro: ataque -1 e Defesa -1 em relação ao herói de referência")
c['hp'] = 10; executar(h, padrao, dict(tipo='cura', P=h['P'], em='aliado'))
T.ok((c['hp'], h['hp']) == (10 + valor_cura(h, h['P']), h['hpmax']), "a cura pode ir para o aliado")
c['hp'] = 0; executar(h, padrao, dict(tipo='cura', P=h['P'], em='aliado'))
T.ok(c['hp'] == 0, "cura não levanta o aliado caído")

h, c = dupla(); executar(h, padrao, dict(tipo='escudo', P=h['P'], em='aliado'))
T.ok(c['sh'] > 0 and h['sh'] == 0, "o escudo pode ir para o aliado")
expira_escudos(c); ficou = c['sh'] > 0; expira_escudos(h)
T.ok(ficou and c['sh'] == 0, "o escudo some na vez de quem o criou, não na de quem o carrega")

# o herói dá o escudo, cai na 1ª rodada e o escudo some mesmo assim na vez dele
h, c = limpa(heroi_ref(7)), limpa(companheiro_ref(7))
forte = dict(criatura(7), atk=99, base=10**6)
escuda = lambda me, vivos: dict(tipo='escudo', P=me['P'], em='aliado')
so_no_heroi = lambda me, alvo: dict(tipo='nada' if alvo.get('companheiro') else 'atq', P=0)
com_d20(15, lambda: luta(h, [forte], escuda, pol_i=so_no_heroi, max_rod=2, copia=False, companheiro=c,
                         pol_c=nada, alvo_i=lambda de_pe: de_pe[0]))
T.ok(h['hp'] <= 0 and c['sh'] == 0, "escudo de quem caiu não fica para sempre")

h, c = dupla(); L = [limpa(x) for x in (padrao, cap, cap)]
turno_grupo(h, None, nada, inimigos=L); turno_grupo(c, None, nada, inimigos=L)
T.ok(sum(x['hp'] <= 0 for x in L) == 1, "cai 1 capanga por rodada para a dupla")
h['hp'] = 0; turno_grupo(c, None, nada, inimigos=L)
T.ok(sum(x['hp'] <= 0 for x in L) == 2, "com o herói caído, o capanga cai no turno do companheiro")

T.ok(luta(dict(heroi_ref(7), hp=0), [cap], nada, companheiro=companheiro_ref(7), pol_c=nada) == (True, 1, 0.0),
     "o companheiro vence sozinho com o herói caído")
T.ok(com_d20(15, lambda: luta(heroi_ref(7), [forte], nada, max_rod=5, companheiro=companheiro_ref(7),
                              pol_c=nada, alvo_i=lambda de_pe: de_pe[0]))[0] is False,
     "a luta é perdida quando os dois caem")

random.seed(3); vistos = set()
def anota(me, alvo): vistos.add(bool(alvo.get('companheiro'))); return dict(tipo='nada')
luta(heroi_ref(7), [padrao], nada, pol_i=anota, max_rod=50, companheiro=companheiro_ref(7), pol_c=nada)
T.ok(vistos == {True, False}, "o alvo de cada inimigo é sorteado entre os dois")

h, c = heroi_ref(7), companheiro_ref(7)
T.ok(intacto(lambda r: luta(h, [padrao, cap], heroi_grupo, max_rod=r, companheiro=c, pol_c=escuda), (h, c, padrao, cap)),
     "uma luta em dupla não altera as fichas originais")
```

- [ ] **Step 3:** `python3 regras.py`. Esperado: para com `NameError: name 'companheiro_ref' is not defined`.
- [ ] **Step 4: Implemente em `turnos.py`.** `capanga_que_cai` devolve `None` para o companheiro com o aliado de pé. `luta` chama `expira_escudos` na vez de cada um da dupla, caído ou não; vitória = inimigos caídos com alguém da dupla de pé. Sem `companheiro`, `luta` não pode consumir sorteio a mais.
- [ ] **Step 5:** `python3 regras.py` passa; repita o laço do Step 1 em outra pasta e compare com `diff -r`: nenhuma diferença, fora linhas de tempo.
- [ ] **Step 6: Commit** — "Núcleo d20: dupla no motor das simulações"

### Task 2: Temperamentos

**Files:**
- Modify: `turnos.py` (seção de políticas)
- Test: `regras.py`

**Interfaces:**
- Consumes: `formar_dupla`, `companheiro_ref`, ação `'em': 'aliado'`.
- Produces: `TEMPERAMENTOS: dict[str, Callable[[dict, list], dict]]` com `'ousado'`, `'cauteloso'`, `'protetor'`; cada política é `pol(me, vivos)` e lê `me['apoio']` e `me['aliado']`. `'ousado'` é o `heroi_sem_area`.

- [ ] **Step 1: Escreva os testes**

```python
def faz(temp, apoio='cura', eu=1.0, aliado=1.0, en=None):
    """(tipo, em) da ação; eu e aliado são a fração de Vida."""
    h, c = limpa(heroi_ref(7)), limpa(companheiro_ref(7, apoio=apoio)); formar_dupla(h, c)
    c['hp'] = int(eu * c['hpmax']); h['hp'] = int(aliado * h['hpmax'])
    if en is not None: c['en'] = en
    a = TEMPERAMENTOS[temp](c, [limpa(padrao)]); return a['tipo'], a.get('em')
ATQ = ('atq', None)
T.ok([faz(x) for x in TEMPERAMENTOS] == [ATQ] * 3, "com a dupla inteira, todo temperamento ataca")
T.ok([faz(x, eu=.3) for x in ('ousado', 'cauteloso', 'protetor')] == [ATQ, ('cura', None), ('cura', None)],
     "ferido: o ousado ataca; o cauteloso e o protetor se curam")
T.ok([faz(x, aliado=.3) for x in ('ousado', 'cauteloso', 'protetor')] == [ATQ, ATQ, ('cura', 'aliado')],
     "aliado ferido: só o protetor cuida dele")
T.ok(faz('protetor', eu=.5, aliado=.3) == ('cura', 'aliado'), "o protetor cuida de quem está pior")
T.ok(faz('protetor', aliado=0) == ATQ, "o protetor não gasta cura em quem caiu")
T.ok([faz('cauteloso', 'escudo', eu=x) for x in (.5, .6)] == [('escudo', None), ATQ],
     "apoio escudo: com metade da Vida ou menos")
T.ok(faz('protetor', 'escudo', aliado=.4) == ('escudo', 'aliado'), "o protetor dá o escudo ao aliado")
P7 = companheiro_ref(7)['P']
T.ok(faz('cauteloso', eu=.3, en=custo(P7)) == ATQ, "o apoio nunca gasta o último ponto de Reserva")
```

- [ ] **Step 2:** `python3 regras.py`. Esperado: `NameError: name 'TEMPERAMENTOS' is not defined`.
- [ ] **Step 3: Implemente `TEMPERAMENTOS`** em `turnos.py`.
- [ ] **Step 4:** `python3 regras.py` passa.
- [ ] **Step 5: Commit** — "Núcleo d20: temperamentos do companheiro"

### Task 3: Medir o orçamento da dupla

**Files:**
- Create: `docs/nucleo-d20/simulacao/dupla.py`
- Modify: `simulacao/README.md` (linha do script)

**Interfaces:**
- Consumes: `vit_grupo(..., companheiro_fn, pol_c)`, `TEMPERAMENTOS`, `pontos`; de `tarefa3.py`: `monta`, `julga`, `descreve`; de `capangas.py`: `mais_dificil`.
- Produces: `composicoes()` e `celulas()` da dupla; `REGUA = (ataque, apoio, temperamento)`; `python3 dupla.py [semente]` imprime os 5 melhores orçamentos e, do melhor, as células que erram.

- [ ] **Step 1: Escolha a régua.** Meça os 18 companheiros (`'F'`, `'M'`, `'P'` × `'cura'`, `'escudo'` × 3 temperamentos) com o herói de referência em umas 20 composições, Tiers 4, 7 e 10, 3000 lutas. A régua é o de **menor vitória média** (assim os outros tendem a sair para o lado fácil). Grave como `REGUA` e imprima a tabela.
- [ ] **Step 2: Grade**, medida uma vez cada com a régua, Tiers 1, 4, 6, 8 e 10, 1500 lutas, semente própria por célula (`zlib.crc32`, como no `capangas.py`):
  - só inimigos fortes: toda combinação de 1 a 4 entre padrão, elite e chefe, no mesmo Tier ou 1 abaixo;
  - só capangas: as quantidades de `capangas.SO_CAPANGAS`, 0, 1 e 2 abaixo;
  - 1 ou 2 fortes + 2, 4, 8, 12 ou 16 capangas (0, 1 ou 2 abaixo).
- [ ] **Step 3: Pontue os candidatos sem lutar de novo:** fator dos capangas em `(1, 1.25, 1.5, 2, 2.5, 3)`; limite Fácil de 12 a 22; Normal = Fácil + 3 a 9; Difícil = Normal + 3 a 9. Os demais limites de `pontos` (capangas 2 abaixo, 24 capangas, herói sem Área) ficam como estão. Ordem: menos células com `julga` = `'ERRO'`, depois menos `'seguro'`, depois a primeira da lista.
- [ ] **Step 4:** `python3 dupla.py 18`, depois 1 e 2. Esperado: um candidato sem nenhum `'ERRO'` nas três (se o 1º lugar mudar, vale o sem ERRO nas três com menos `'seguro'` somados).
  **Se nenhum ficar sem ERRO: pare** e mostre ao Isaac as células que sobraram, separando "mais difícil que a tabela" de "dois degraus mais fácil".
- [ ] **Step 5: Commit** — "Núcleo d20: medição do orçamento da dupla"

### Task 4: Adotar e provar o orçamento da dupla

**Files:**
- Modify: `turnos.py` (`LIMITES_DUPLA`, `FATOR_CAPANGA_DUPLA`, `pontos`, `dificuldade`), `regras.py`, `dupla.py` (confere que pontua igual a `pontos`)
- Create: `simulacao/tarefa5.py`
- Modify: `.github/workflows/simulacoes.yml` (job próprio `tarefa5.py`, mesma matriz de sementes, `timeout-minutes: 20`)

**Interfaces:**
- Consumes: o candidato vencedor da Task 3; `REGUA`, `composicoes()`; `tarefa4.basico`, `tarefa4.so_controle`.
- Produces: `pontos(..., dupla=False)`: com `dupla=True`, só a parte dos capangas é multiplicada por `FATOR_CAPANGA_DUPLA`; `dificuldade(s, dupla=False)`.

- [ ] **Step 1: Escreva em `regras.py`**, com os números vencedores: `pontos` sozinho não muda; um inimigo forte vale o mesmo com `dupla=True`; capangas valem `fator ×`; `dificuldade` nos dois lados de cada limite da dupla; acima do herói continua `None`.
- [ ] **Step 2:** `python3 regras.py` (FALHA), implemente em `turnos.py`, `python3 regras.py` passa.
- [ ] **Step 3: Escreva o `tarefa5.py`.** Encontros de prova, sorteados pela semente entre as composições da grade, nos Tiers 1 e 4 a 10: até 12 com a soma no topo de cada faixa (no máximo 1 ponto abaixo do limite) e 12 logo acima do Difícil. 1500 lutas; célula a até 2 pontos de um limite é medida de novo com 24000 (D39). Critérios:
  - A. Dupla da régua: nenhuma célula `'ERRO'`; pelo menos 10 células na faixa exata em cada uma de Fácil, Normal e Difícil.
  - B. Cada um dos 18 companheiros: nenhuma célula mais difícil que a tabela.
  - C. Herói que ataca pela Força, Mente ou Presença, com a régua: nenhuma mais difícil.
  - D. Herói só defesa, só cura e só Controle (golpe básico; escudo ou cura em quem da dupla estiver pior; `tarefa4.so_controle`), com cada temperamento: nenhuma mais difícil.
  - E. Só relatado, sem critério: inimigos todos no herói; com que frequência o herói e o companheiro caem nas vitórias; herói com déficit 2 e 3; 1 criatura 1 Tier acima contra a dupla.
- [ ] **Step 4:** `tarefa5.py` nas sementes 18, 1 e 2. **Qualquer reprovação: pare** e mostre ao Isaac as células. Em D, o herói só Controle pode reprovar porque o poder do Estudioso é do plano 3. Em E, se 1 criatura acima do herói deixar de ser Mortal para a dupla, conte ao Isaac.
- [ ] **Step 5: Rode** `tarefa3.py`, `tarefa4.py`, `tarefa2.py`, `atributos.py` e `pe_altos.py` na semente 18: todos passam.
- [ ] **Step 6: Commit** — "Núcleo d20: orçamento da dupla e provas"

### Task 5: Texto da revisão 26 e rodada completa

**Files:**
- Modify: `docs/nucleo-d20/nucleo-d20.md` (companheiro: ficha, habilidades, temperamento, vontade, lembranças, queda, herói caído, evolução e itens dele, Determinação só do herói; cura e escudo no aliado; orçamento da dupla; checklist anti-quebra; registro da rev. 26), `simulacao/README.md`, `.claude/rules/nucleo-d20.md` (linhas de `capangas.py`, `dupla.py` e `tarefa5.py`), `CHANGELOG.md` ("Não publicado"), `docs/plano.md` (8d2), `docs/decisoes.md` (D42), `docs/nucleo-d20/continuar.md`

- [ ] **Step 1: Escreva o texto** com os números que saíram nas Tasks 3 e 4 (nenhum de memória). Diga o que não foi medido para a dupla: itens, poções, herói atrás, várias lutas seguidas. Classes e afinidade ficam marcadas como ainda não escritas.
- [ ] **Step 2:** `npm run test:unit` na raiz (passa).
- [ ] **Step 3: Commit e push** — "Núcleo d20, revisão 26: companheiro e dupla"
- [ ] **Step 4: Confira o fluxo "Simulações do núcleo d20"** no último commit que mudou `.py`: `gh api repos/IsaacTexCotton/RPG/commits/<sha>/check-runs`. Esperado: tudo em `success`.
