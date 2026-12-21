# Auditoria do núcleo d20 coringa (21/12/2026)

Cruzamento do `nucleo-d20.md` (revisão 17) com o relatório "sistemas de RPG com alta escalabilidade de poder" (17 módulos e checklist final de 15 itens) e simulações nos pontos duvidosos. Os scripts estão em `simulacao/` e rodam em segundos (`python3 audit.py`, `python3 audit2.py`).

## Limites desta auditoria
- As simulações cobrem duelos e grupos simples, sem Controle, cura nem criaturas especiais. Não são playtest.
- As colunas "Medição" das falhas 1 a 4 são da rev. 17 (`audit.py`, `audit2.py`). Os números novos vêm de `simulacao/tarefa1.py` (rev. 18); os scripts antigos continuam reproduzindo os números antigos.
- Suposições: o teste de resistência ao Controle usa a Defesa menos 10 contra a Dificuldade Normal do atacante; o personagem tem 8 perícias; ganha 4 PE por sessão; o escudo dura até acabar, como diz o texto do núcleo.
- Se qualquer suposição mudar, os números mudam. Refazer o script correspondente.

## Falhas confirmadas

| # | Falha | Medição | Correção proposta | Estado |
|---|---|---|---|---|
| 1 | Defesa forte demais: o escudo "absorve dano antes de acabar", sem duração | Quem abre com escudo vence 64–67% contra quem só ataca (Tier 1 ao 8) | Escudo expira no início do próximo turno do dono: 40–43%. Ou absorção de 50%: 40–45% | **corrigida na rev. 18.** Escudo some no início do próximo turno do dono e vale 1,5 × o ataque. Escudista: 62–66% antes, 42–45% depois (Tiers 1 a 10, 10.000 lutas por Tier); outras duas políticas de escudo: no máximo 48%. Com 1,0 × o valor ficava em 38–42% (abaixo de 40% em 7 Tiers), por isso o 1,5 |
| 2 | O avanço de Tier trava no fim: exige 30 PE gastos no Tier, mas o que há para comprar acaba | Campanha do Tier 1 ao 10: no Tier 9 restam 22 PE compráveis (< 30). Começando no Tier 6, passa no Tier 9 com 2 PE de folga | Condição vira "30 PE gastos **ou** 8 sessões jogadas no Tier" | **corrigida na rev. 18** com a condição proposta. Chega ao Tier 10 com 3, 4 e 5 PE por sessão, começando no Tier 1 ou no 6; de 6 a 8 sessões por Tier. Deixou aparecer o achado 5 (abaixo) |
| 3 | Personagem solo perde para qualquer grupo: não há regra de tamanho do grupo nem de ameaça | Contra 2 inimigos do mesmo Tier: 2–3% de vitória. Contra 4 de um Tier abaixo: ~0%. Contra 1 igual: 77–80%. Contra 6 de dois Tiers abaixo (regra de diferença aplicada): 88–99% | Escrever orçamento de ameaça e criaturas (tarefa 8c do plano) | a escrever (tarefa 3). Os números desta linha são da rev. 17; refazer com a rev. 18 |
| 4 | Ataque de Potência 1 é inútil: ×1,00 igual ao ataque básico, que é de graça | Custa 2 de energia para o mesmo dano | Multiplicador de Potência 1 em ×1,25 ou ataque básico em ×0,75; testar a calibragem | **corrigida na rev. 18.** Multiplicador = 1 + 0,25 × Potência (Potência 1 = ×1,25, Potência 5 = ×2,25). Potência 1 contra básico: 50% antes, 65% (Tier 1) e 76% (Tiers 4 e 10) depois. Escolhido contra "básico ×0,75" porque este levava a luta a 6,6 rodadas no Tier 4 (limite 7) e porque o novo multiplicador deixa o ganho por energia igual em todas as Potências (0,125 × Dano base). A Vida base foi recalculada (25 a 469): ver achado 6 |

## Achados novos da tarefa 1 (rev. 18)

| # | Achado | Medição | Estado |
|---|---|---|---|
| 5 | O poço de PE seca nos Tiers altos. Com o "ou 8 sessões" o avanço passa, mas a partir do Tier 9 a recompensa por sessão não tem em que gastar | 4 PE por sessão, começando no Tier 1: 32 PE gastos por Tier até o 8; no Tier 9 só 22 dos 32 PE têm uso; no Tier 10, 15 dos 32. Começando no Tier 6: 32 de 32 até o Tier 9; no Tier 10, 15 de 32. Isso atinge justamente o foco atual (Tiers 6 a 10): o fim da campanha cósmica fica sem compras | **aberto, decidir com o Isaac.** Não mudei o preço nem criei compras novas sem pedido. Caminhos a medir: mais itens para comprar nos Tiers 9 e 10 (por exemplo, Potência acima do teto só em Habilidade de Assinatura), ou PE por sessão menor a partir do Tier 8 |
| 6 | Mudar o multiplicador exige recalcular a Vida base. A Vida de cada Tier é 3,2 golpes da habilidade mais forte, e esse golpe subiu | Com a Vida antiga: luta entre iguais de 4,3 a 4,9 rodadas na maior parte dos Tiers; Tier 7 contra 8 com 1 Truque: 41,8% (faixa do documento: 20–30%). Com a Vida nova: 5,0 a 6,5 rodadas; 29,0% | resolvido (tabela de Vida na rev. 18) |
| 7 | O Tier 3 ficou com luta mais longa: 6,5 rodadas (era 5,5), porque o arredondamento para cima do dano pesava diferente na rev. 17 | Dentro de 3 a 7, mas perto do teto | aceito; reavaliar se a tarefa 3 (criaturas) puxar para cima |
| 8 | Tier 3 contra Tier 4 não cabe na faixa do documento: 2% / 17% / 41% (sem Truque, 1, 2). Já era 1% / 15% / 39% na rev. 17 | O Tier 4 é onde a Potência máxima chega a 5 e a Vida salta de 46 para 66 | aceito e escrito como exceção no núcleo |
| 9 | No Tier 1 a habilidade é usada em 77% dos turnos (Reserva de 16 e custo 4); nos outros Tiers, 47% a 56% | O teste do checklist (2 a 4 usos por cena) passa, mas a energia limita menos no Tier 1 | aceito (era 77% na rev. 17 também) |

Confirmado como certo: a diferença de 3 Tiers ou mais fica em 0,0–0,1% de vitória do lado menor mesmo com 2 Truques (Tier 3>7, 4>8, 5>9, 6>9).

Observação sobre o item 3: o jogo do repositório é solo (um herói), então o duelo 1 contra 1 não é o caso comum. Esse é o ponto mais importante para o que vem a seguir.

## Regras que faltam
- **Ação por turno** (módulo 6 do relatório): não está escrito o que cabe em um turno.
- **Controle e condições** (9): não define o teste do alvo nem o que "lento", "preso" e "atordoado" fazem. Com as suposições acima, o Controle não é dominante (perde para o ataque em Potência 2; 52% na Potência 5), mas um atordoamento de Potência 5 dura quase a luta toda (5 de cerca de 5,5 rodadas).
- **Cura:** 1,25 a 2 vezes o Dano base por ação, contra cerca de 0,6 vezes o Dano base de dano inimigo por rodada. O relatório recomenda cura menor que o dano. É conta, não simulação.
- **Encontros por descanso** (10): não declarado.
- **Empilhamento de bônus** (16): Truque (+5), Precisão (+2, até duas vezes) e vantagem não dizem se somam.
- **Itens e tesouro** (13): não existem.
- **Esgotamento:** o custo "em Vida" não tem conversão.
- **Habilidade de Assinatura:** não diz se ocupa Espaço de habilidade.

## Texto desatualizado e curva
- A calibragem citava 5,3 rodadas no Tier 1 e 4,8 no Tier 10. **Corrigido na rev. 18** com a medição: 5,0 (Tier 1), 6,5 (Tier 3) e 5,6 (Tier 10).
- Falta escrever a curva topo/base: do Tier 1 ao 10, o dano de habilidade sobe 21 vezes e a Vida 20 vezes. O valor de +1 no d20 (5 pontos percentuais) também não está escrito.

## Checklist final do relatório (15 itens)

| Item | Situação |
|---|---|
| Curva topo/base definida e escrita | parcial (tabelas existem; a razão não está escrita) |
| Valor de +1 documentado | não (ainda falta escrever: +1 no d20 = 5 pontos percentuais) |
| Tabela de referência por nível, personagens e criaturas | parcial (só personagens) |
| Cada bônus diz se soma, multiplica ou não empilha | não |
| Classes com papel nos três pilares | não se aplica (não há classes) |
| Marcial e conjurador comparados | não se aplica |
| Custo de cada poder comparado ao ataque básico | parcial (ataque e Defesa medidos na rev. 18: cada ponto de energia rende +0,125 × Dano base; Controle e cura na tarefa 2) |
| Nenhum efeito encerra luta com um teste | parcial (Controle sem regra) |
| Orçamento de ameaça e papéis de inimigo | não |
| Chefes com ações extras ou lacaios | não |
| Encontros por descanso declarados | não |
| Riqueza por nível e limites de itens | não |
| Simulação por Tier-chave | sim (Tiers 1, 4, 6, 8, 10) |
| Playtest em 3 mesas | não |
| Errata datada | não |

Resumo: 1 cumpre, 4 em parte, 8 não, 2 não se aplicam (sem mudança no resumo após a tarefa 1; a linha de custo dos poderes avançou dentro de "em parte").
