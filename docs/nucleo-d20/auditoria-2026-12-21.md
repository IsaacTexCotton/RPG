# Auditoria do núcleo d20 coringa (21/12/2026)

Cruzamento do `nucleo-d20.md` (revisão 17) com o relatório "sistemas de RPG com alta escalabilidade de poder" (17 módulos e checklist final de 15 itens) e simulações nos pontos duvidosos. Os scripts estão em `simulacao/` e rodam em segundos (`python3 audit.py`, `python3 audit2.py`).

## Limites desta auditoria
- As simulações cobrem duelos e, desde a rev. 21, 1 herói contra até 30 inimigos com papéis (`tarefa3.py`). Não são playtest.
- As colunas "Medição" das falhas 1 a 4 são da rev. 17 (`audit.py`, `audit2.py`). Os números novos vêm de `simulacao/tarefa1.py` (rev. 18); os scripts antigos continuam reproduzindo os números antigos.
- Suposições: o teste de resistência ao Controle usa a Defesa menos 10 contra a Dificuldade Normal do atacante; o personagem tem 8 perícias; ganha 4 PE por sessão; o escudo dura até acabar, como diz o texto do núcleo.
- Se qualquer suposição mudar, os números mudam. Refazer o script correspondente.

## Falhas confirmadas

| # | Falha | Medição | Correção proposta | Estado |
|---|---|---|---|---|
| 1 | Defesa forte demais: o escudo "absorve dano antes de acabar", sem duração | Quem abre com escudo vence 64–67% contra quem só ataca (Tier 1 ao 8) | Escudo expira no início do próximo turno do dono: 40–43%. Ou absorção de 50%: 40–45% | **corrigida na rev. 18.** Escudo some no início do próximo turno do dono e vale 1,5 × o ataque. Escudista: 62–66% antes, 42–45% depois (Tiers 1 a 10, 10.000 lutas por Tier); outras duas políticas de escudo: no máximo 48%. Com 1,0 × o valor ficava em 38–42% (abaixo de 40% em 7 Tiers), por isso o 1,5 |
| 2 | O avanço de Tier trava no fim: exige 30 PE gastos no Tier, mas o que há para comprar acaba | Campanha do Tier 1 ao 10: no Tier 9 restam 22 PE compráveis (< 30). Começando no Tier 6, passa no Tier 9 com 2 PE de folga | Condição vira "30 PE gastos **ou** 8 sessões jogadas no Tier" | **corrigida na rev. 18** com a condição proposta. Chega ao Tier 10 com 3, 4 e 5 PE por sessão, começando no Tier 1 ou no 6; de 6 a 8 sessões por Tier. Deixou aparecer o achado 5 (abaixo) |
| 3 | Personagem solo perde para qualquer grupo: não há regra de tamanho do grupo nem de ameaça | Contra 2 inimigos do mesmo Tier: 2–3% de vitória. Contra 4 de um Tier abaixo: ~0%. Contra 1 igual: 77–80%. Contra 6 de dois Tiers abaixo (regra de diferença aplicada): 88–99% | Escrever orçamento de ameaça e criaturas (tarefa 8c do plano) | **corrigida na rev. 21** (`simulacao/tarefa3.py`, 14 critérios, 10 sementes), refeita depois da revisão independente. Herói de referência montado ao máximo; papéis capanga (ataca com desvantagem), padrão, elite e chefe; criatura 2 Tiers abaixo é capanga; orçamento em pontos (Fácil até 7, Normal até 10, Difícil até 13). Herói contra 1, 2, 3 e 6 inimigos de cada papel: nenhuma das 300 células sai mais difícil que a tabela. Medido de novo: 2 padrões do mesmo Tier, 10% a 13% (Mortal, 20 pontos) |
| 4 | Ataque de Potência 1 é inútil: ×1,00 igual ao ataque básico, que é de graça | Custa 2 de energia para o mesmo dano | Multiplicador de Potência 1 em ×1,25 ou ataque básico em ×0,75; testar a calibragem | **corrigida na rev. 18.** Multiplicador = 1 + 0,25 × Potência (Potência 1 = ×1,25, Potência 5 = ×2,25). Potência 1 contra básico: 50% antes, 65% (Tier 1) e 76% (Tiers 4 e 10) depois. Escolhido contra "básico ×0,75" porque este levava a luta a 6,6 rodadas no Tier 4 (limite 7) e porque o novo multiplicador deixa o ganho por energia igual em todas as Potências (0,125 × Dano base). A Vida base foi recalculada (25 a 469): ver achado 6 |

## Achados novos da tarefa 1 (rev. 18)

| # | Achado | Medição | Estado |
|---|---|---|---|
| 5 | O poço de PE seca nos Tiers altos. Com o "ou 8 sessões" o avanço passa, mas a partir do Tier 9 a recompensa por sessão não tem em que gastar | 4 PE por sessão, começando no Tier 1: 32 PE gastos por Tier até o 8; no Tier 9 só 22 dos 32 PE têm uso; no Tier 10, 15 dos 32. Começando no Tier 6: 32 de 32 até o Tier 9; no Tier 10, 15 de 32. Isso atinge justamente o foco atual (Tiers 6 a 10): o fim da campanha cósmica fica sem compras | **resolvido na rev. 20 (opção C, escolhida pelo Isaac).** O PE da sessão nunca passa do que ainda dá para comprar; custo medido: com 4 PE por sessão, 2 sessões do Tier 9 e 4 do Tier 10 saem sem PE. Opções medidas em "Opções para os PE dos Tiers 9 e 10" abaixo. A recompensa das sessões sem PE fica para a tarefa 4. **Substituída na rev. 22 pelo custo crescente (D29):** sempre sobra o que comprar, e toda sessão volta a dar PE |
| 6 | Mudar o multiplicador exige recalcular a Vida base. A Vida de cada Tier é 3,2 golpes da habilidade mais forte, e esse golpe subiu | Com a Vida antiga: luta entre iguais de 4,3 a 4,9 rodadas na maior parte dos Tiers; Tier 7 contra 8 com 1 Truque: 41,8% (faixa do documento: 20–30%). Com a Vida nova: 5,0 a 6,5 rodadas; 29,0% | resolvido (tabela de Vida na rev. 18) |
| 7 | O Tier 3 ficou com luta mais longa: 6,5 rodadas (era 5,5), porque o arredondamento para cima do dano pesava diferente na rev. 17 | Dentro de 3 a 7, mas perto do teto | aceito; reavaliar se a tarefa 3 (criaturas) puxar para cima |
| 8 | Tier 3 contra Tier 4 não cabe na faixa do documento: 2% / 17% / 41% (sem Truque, 1, 2). Já era 1% / 15% / 39% na rev. 17 | O Tier 4 é onde a Potência máxima chega a 5 e a Vida salta de 46 para 66 | aceito e escrito como exceção no núcleo |
| 9 | No Tier 1 a habilidade é usada em 77% dos turnos (Reserva de 16 e custo 4); nos outros Tiers, 47% a 56% | O teste do checklist (2 a 4 usos por cena) passa, mas a energia limita menos no Tier 1 | aceito (era 77% na rev. 17 também) |

### Opções para os PE dos Tiers 9 e 10 (medidas, não aplicadas)

PE sem uso somando os Tiers 9 e 10 (8 sessões por Tier), campanha começando no Tier 1 / no Tier 6, com 3 / 4 / 5 PE por sessão:

| Opção | Começa no T1 | Começa no T6 | Poder do herói montado ao máximo contra a criatura típica do mesmo Tier |
|---|---|---|---|
| 0. Como está (rev. 19) | 0 / 27 / 50 | 0 / 17 / 50 | 84–85% (teto 5, tudo comprado) |
| A. Teto de Atributo e Perícia sobe +1 no T9 e +1 no T10 | 0 / 0 / 0 | 0 / 0 / 0 | 95% (teto 6) e 99% (teto 7). **Quebra o equilíbrio** |
| D. Teto sobe só +1 (teto 6) | 0 / 0 / 18 | 0 / 0 / 18 | 95%. **Quebra** |
| B. Reserva comprável (+2 por 2 PE, até +20) | 0 / 7 / 50 | 0 / 0 / 37 | 89%; cada +10 de Reserva vale 56% a 57% de vitória, +20 vale 59% a 61% |
| C. PE por sessão cai nos Tiers 9 e 10 para o que há para comprar | 0 / 0 / 0 (não se dá PE que não dá para gastar) | idem | igual à opção 0 |
| E. Compras fora do combate (itens, aliados, domínios): não simulada | — | — | não mexe no combate; é a tarefa 4 |

Leitura: A e D absorvem os PE, mas empurram o herói para 95% a 99% de vitória contra o típico, e o herói do Tier 9 com teto 6 vence o Tier 10 típico em 55% (contra 3% do típico). B absorve só 20 PE. C não muda poder, mas reduz o ganho por sessão no fim (2 a 3 PE em vez de 4). **Decisão do Isaac: C** (aplicada na rev. 20), com E na tarefa 4 (itens, aliados e domínios); o teto não sobe.

**Achado 10, resolvido na rev. 21: o Isaac escolheu o herói montado ao máximo como referência das criaturas (D27).** Texto original: **o "personagem típico" de todas as simulações está 2 pontos abaixo do máximo do jogo.** As simulações usam Atributo + Perícia de ataque de 8 e Defesa de 7 (mais o Bônus de Tier) nos Tiers 5 a 10. O jogo deixa comprar até 5 + 5 = 10 de ataque e de Defesa (ataque +2, Defesa +3). Um herói que gastou todos os PE vence a criatura típica do mesmo Tier em 84% a 85% das lutas (típico contra típico: 49% a 51%) e a do Tier acima em 26% (típico: 3%). Isso não invalida as tabelas de dano e de diferença de Tier, que valem para o típico, mas **a tarefa 3 precisa decidir contra qual herói as criaturas são calibradas** (o típico, o montado ao máximo ou um meio-termo). Sem isso, "dificuldade normal" muda de significado ao longo da campanha.

Confirmado como certo: a diferença de 3 Tiers ou mais fica em 0,0–0,1% de vitória do lado menor mesmo com 2 Truques (Tier 3>7, 4>8, 5>9, 6>9).

Observação sobre o item 3: o jogo do repositório é solo (um herói), então o duelo 1 contra 1 não é o caso comum. Esse é o ponto mais importante para o que vem a seguir.

## Regras que faltam
- ~~**Ação por turno** (módulo 6 do relatório)~~ **escrito na rev. 19** (1 Ação, 1 Movimento, ações livres, sem reações).
- ~~**Controle e condições** (9)~~ **escrito na rev. 19**: 4 condições com números, teste do alvo, teto de duração (3 turnos; 2 para a que tira a Ação) e imunidade na cena. Vitória de quem usa Controle: 45% a 53% (maior em 8 sementes: 53,1%). O atordoamento de 5 rodadas da auditoria não existe mais.
- ~~**Cura**~~ **escrita na rev. 19**: ⌈Dano base × Potência ÷ 3⌉, menor que o golpe forte do inimigo em todos os Tiers. Simulada: Potência máxima vence 42% a 52%. A fórmula antiga (× Multiplicador) dava 74% a 78% para a Potência 1.
- ~~**Criaturas e grupo, orçamento de ameaça, chefes**~~ **escrito na rev. 21**: herói de referência, criatura padrão por Tier, papéis, ação extra do chefe, orçamento em pontos, multidões, herói abaixo do teto, Controle em grupo (+3,6 pontos no máximo para o herói na rev. 22, semente 18; +5,5 na rev. 21). A revisão independente achou 7 problemas na primeira versão (2 graves); todos conferidos e corrigidos (ver o registro da revisão 21 no núcleo).
- ~~**Encontros por descanso** (10)~~ **escrito na rev. 24**: até 4 lutas Normais, com 3 respiros.
- ~~**Empilhamento de bônus** (16)~~ **escrito na rev. 19**: teto de ±4 nos bônus circunstanciais, Truque de fora, vantagem separada. A Precisão da rev. 17 (+2 por +1 de custo, até 2 vezes) vencia 63% sozinha e foi trocada por +2 por +2 de custo, uma vez (51% a 53%).
- ~~**Itens e tesouro** (13)~~ **escrito na rev. 24**: arma, armadura, efeitos, lendário e consumíveis.
- ~~**Esgotamento**~~ **escrito na rev. 19**: cada ponto de energia faltante custa ⌈10% do Dano base⌉ de Vida (14% a 22% da Vida por habilidade de Potência máxima); quem paga com Vida vence 34% a 37%.
- ~~**Habilidade de Assinatura**~~ **escrita na rev. 19**: uma por vez, não ocupa Espaço, a limitação não dá desconto de custo (50,5% a 51,2%).

## Texto desatualizado e curva
- A calibragem citava 5,3 rodadas no Tier 1 e 4,8 no Tier 10. **Corrigido na rev. 18** com a medição: 5,0 (Tier 1), 6,5 (Tier 3) e 5,6 (Tier 10).
- Falta escrever a curva topo/base: do Tier 1 ao 10, o dano de habilidade sobe 21 vezes e a Vida 20 vezes. O valor de +1 no d20 (5 pontos percentuais) também não está escrito.

## Checklist final do relatório (15 itens)

| Item | Situação |
|---|---|
| Curva topo/base definida e escrita | parcial (tabelas existem; a razão não está escrita) |
| Valor de +1 documentado | sim (rev. 19: +5 pontos de acerto, +5 de crítico, cerca de +14% de dano esperado) |
| Tabela de referência por nível, personagens e criaturas | sim (rev. 21: herói de referência e criatura padrão por Tier) |
| Cada bônus diz se soma, multiplica ou não empilha | sim (rev. 19: regra de empilhamento com teto de ±4) |
| Classes com papel nos três pilares | não se aplica (não há classes) |
| Marcial e conjurador comparados | não se aplica |
| Custo de cada poder comparado ao ataque básico | sim em duelo (ataque +0,125 × Dano base por ponto; Defesa, Controle, cura, Esgotamento e Assinatura medidos nas rev. 18 e 19) |
| Nenhum efeito encerra luta com um teste | sim (rev. 19 em duelo: nada passa de 55%; rev. 21 em grupo: o Controle de nenhum lado muda a vitória em 25 pontos; o herói ganha no máximo +3,6 na rev. 22) |
| Orçamento de ameaça e papéis de inimigo | sim (rev. 21) |
| Chefes com ações extras ou lacaios | sim (rev. 21: ação extra sem dano; capangas entram no orçamento) |
| Encontros por descanso declarados | sim (rev. 24) |
| Riqueza por nível e limites de itens | em parte (rev. 24: limites de itens e grau dos inimigos por Tier; sem tabela de riqueza) |
| Simulação por Tier-chave | sim (Tiers 1, 4, 6, 8, 10) |
| Playtest em 3 mesas | não |
| Errata datada | não |

Resumo após a tarefa 3: 8 cumprem (simulação por Tier-chave, valor de +1, empilhamento, custo dos poderes, nenhum efeito encerra a luta, tabela por nível de criaturas, inimigos, chefes), 1 em parte (curva topo/base), 4 não (encontros por descanso, riqueza, playtest, errata), 2 não se aplicam.

## Para a tarefa 4 (achados abertos que vieram das tarefas 1 a 3c)
- Todas as medições da tarefa 3 são de uma luta com Vida e Reserva cheias: 3 lutas Normais sem descanso não foram medidas.
- O orçamento foi medido só com heróis que vencem atacando: faltam heróis de defesa, cura e Controle.
- Controle e cura (tarefa 2) foram medidos com o personagem típico (tudo em 2); medir com os papéis dos atributos.
- O primeiro ponto de Mente só aparece quando a sobra de Reserva vai numa habilidade menor; o Esforço fora da luta não foi simulado.
- Nos Tiers 1 a 3 o herói real fica abaixo da referência por mais tempo (87 PE contra 37); a regra do déficit cobre isso.
- Nos Tiers 2 e 3 o orçamento sai até um degrau mais fácil (9 de 300 células na semente 18); aceito e escrito como regra.
- A regra do herói abaixo do teto erra para o lado perigoso em 1% a 3% dos casos, quase todos com déficit 1.
- A política do herói nas simulações é uma só; um jogador pior acha as lutas mais duras. Conferir no playtest.
- O Controle do herói em grupo vale pouco (até +3,6 pontos); mais forte que isso é mudança de regra a medir.
- Efeito extra (até 54,3%) e Controle acima da Potência mínima (até 54,1%) estão a cerca de 1 ponto do limite de 55%.
- Risco e Determinação (rev. 23): não medidos com desafio de outro Tier, tentativas seguidas e testes por descanso.

**Depois da tarefa 4 (rev. 24).** Feito: as lutas seguidas sem descanso longo foram medidas (`tarefa4.py`) e o herói sem habilidade de ataque foi medido contra grupos (fica abaixo da faixa: achado aberto para a tarefa das classes). Os outros itens desta lista continuam abertos. Novos: efeitos de item, consumíveis que não curam, arma e armadura de graus diferentes, poção em mais de um inimigo (a soma erra para o lado fácil), último ato e sequelas acumuladas não foram medidos a fundo.
