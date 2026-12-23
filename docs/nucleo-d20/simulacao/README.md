# Simulações do núcleo d20

Scripts em Python 3 puro (só biblioteca padrão). Rode **de dentro desta pasta**, porque um script lê o outro pelo nome do arquivo.

```bash
cd docs/nucleo-d20/simulacao
python3 regras.py    # confere as regras do orçamento e as garantias do motor, sem simulação (83 critérios, menos de 1 s)
python3 risco.py     # rev. 23: risco antes do dado e Determinação, medição exata, sem sorteio (5 critérios, menos de 1 s)
python3 tarefa4.py   # rev. 24: lutas por descanso, itens, poções, herói atrás, começo do herói, proteção contra um tipo e última chance (7 critérios, cerca de 100 s com 4 núcleos)
python3 atributos.py # rev. 22 e 8d2: papéis dos atributos, custo crescente e Força (14 critérios, cerca de 2 min e meio com 4 núcleos)
python3 tarefa3.py   # rev. 21, refeito na rev. 22: criaturas, papéis, orçamento de ameaça, multidões, chefe, Controle em grupo, herói sem Área, herói com tudo no teto e hordas (18 critérios, cerca de 70 a 90 segundos com 4 núcleos)
python3 capangas.py  # 8d2: pontos do capanga com dano automático (2 critérios, cerca de 6 min com 4 núcleos)
python3 tarefa2.py   # rev. 19: Controle, cura, Esgotamento, Assinatura, empilhamento de bônus (21 critérios, cerca de 30 s)
python3 tarefa1.py   # rev. 18: escudo, avanço de Tier, Potência 1, calibragem (14 critérios, passa ou falha)
python3 audit.py     # rev. 17: diferença de Tier 3+, solo contra grupo, Controle, escudo, PE
python3 audit2.py    # solo contra grupo com a regra de diferença, variantes do escudo, PE por campanha
python3 cosmic2.py   # calibragem do mundo cósmico (Tiers 6 a 10)
```

| Arquivo | O que faz |
|---|---|
| `base.py` | Módulo da rev. 18 em diante: tabelas do núcleo, regras ativas (`regras(**REV17)` volta à antiga), duelo com políticas, `Teste` (PASSA/FALHA). Os scripts novos usam este. |
| `turnos.py` | Motor da rev. 19: turnos, condições, Controle, cura, pagar com Vida, teto de bônus, `vit2` (vitória de uma política contra outra). Desde a rev. 21 também a luta de 1 herói contra vários (`luta`, `vit_grupo`), o herói de referência, os papéis (`PAPEIS`) e o orçamento (`PONTOS`, `CAPANGA`, `LIMITES`, `pontos`); desde a rev. 24, o descanso (`respiro`), os itens (`equipar`), a poção (`com_pocao`) e a última chance (`ultima_chance`); desde a rev. 25, a Força (`DANO_FORCA`) e o dano automático contra capangas (`capanga_que_cai`). Usa o `base.py`. |
| `regras.py` | Verificações diretas das regras do orçamento de ameaça e das garantias do motor (o sorteio do d20 e as fichas que uma luta não pode alterar). Regra nova ou furo corrigido ganha uma linha aqui. |
| `risco.py` | Rev. 23: regras do risco declarado antes do dado e da Determinação, a chance de cada degrau e a Vida perdida por teste, por Tier e ajuste. Usa só o `base.py`. |
| `atributos.py` | Rev. 22: valor de um ponto de Vigor, Mente e Presença, os heróis de referência (ataque por Força, Vigor, Mente ou Presença), a Reserva com Mente no teto, rodadas e crítico, o ganho do Esforço e o custo crescente. 8d2: o que cada ponto de Força soma na vitória, pela média de 6 lutas. Aceita semente: `python3 atributos.py 3` (padrão 18). |
| `tarefa3.py` | Tarefa 3: herói contra 1, 2, 3 e 6 inimigos por papel, receitas por dificuldade, acima do herói, multidões, chefe, Controle em grupo, herói abaixo do teto. Aceita semente: `python3 tarefa3.py 3` (padrão 18), e depois dela `M` ou `P` para rodar tudo com a referência que ataca pela Mente ou pela Presença (`python3 tarefa3.py 18 P`). |
| `capangas.py` | 8d2: mede cada composição uma vez com o dano automático ligado e testa sobre as vitórias 5616 tabelas de pontos do capanga, sem lutar de novo. Imprime os 5 melhores e, do melhor, as células que erram. Não muda `turnos.py`. Aceita semente: `python3 capangas.py 1` (padrão 18). |
| `tarefa4.py` | Tarefa 4: 1, 3, 4 e 6 lutas por descanso, Determinação, habilidades por luta, itens, começo do herói, mesmo grau dos dois lados, herói atrás, inimigo com poção, proteção contra um tipo de dano e última chance. As suposições estão no topo dele. Usa `turnos.py`, `risco.py` e os ajudantes do `tarefa3.py`. Aceita semente: `python3 tarefa4.py 3` (padrão 18). |
| `tarefa2.py` | Tarefa 2: cada bloco (A a G) reinicia a semente, então um número não depende da ordem dos blocos. Aceita semente: `python3 tarefa2.py 3` (padrão 18). |
| `pe_altos.py` | (Histórico desde a rev. 22, que trocou a opção C pelo custo crescente.) Achado 5: opções para os PE dos Tiers 9 e 10, o poder do herói montado ao máximo e a regra escolhida (opção C), sessão por sessão (2 critérios). |
| `tarefa1.py` | Tarefa 1: falhas 1, 2 e 4, antes (rev. 17) e depois (rev. 18). Aceita uma semente: `python3 tarefa1.py 7` (padrão 18). |
| `opt1.py` | Tabelas do núcleo (Dano base, Vida, multiplicador de Potência, graus) e o duelo básico. Base dos outros. |
| `cosmic.py` | Mundo cósmico: uso de energia, Dificuldade por Tier e diferença de Tier nos Tiers altos. |
| `cosmic2.py` | Calibra o crescimento do Dano nos Tiers altos (1,2 / 1,3 / 1,4 por Tier). |
| `audit.py`, `audit2.py` | Auditoria de 21/12/2026 na rev. 17 (ver `../auditoria-2026-12-21.md`). Não refletem a rev. 18. |
| `combat.py`, `gap.py`, `variants.py`, `grid.py`, `grid2.py` | Primeiras calibragens do núcleo (curva de Tier, Truque, custos). Mantidos como histórico. |

A rodada completa (11 sementes) roda no GitHub, no fluxo `.github/workflows/simulacoes.yml`. Quando rodar o quê: `.claude/rules/nucleo-d20.md`.

Regras:
- Os números das tabelas do núcleo (`../nucleo-d20.md`) e os dos scripts precisam bater. Mudou uma tabela, rode o script e atualize os dois.
- Resultados são de simulação, não de jogo. Sempre registrar as suposições no relatório.
