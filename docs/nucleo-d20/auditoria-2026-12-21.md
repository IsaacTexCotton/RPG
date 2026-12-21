# Auditoria do núcleo d20 coringa (21/12/2026)

Cruzamento do `nucleo-d20.md` (revisão 17) com o relatório "sistemas de RPG com alta escalabilidade de poder" (17 módulos e checklist final de 15 itens) e simulações nos pontos duvidosos. Os scripts estão em `simulacao/` e rodam em segundos (`python3 audit.py`, `python3 audit2.py`).

## Limites desta auditoria
- As simulações cobrem duelos e grupos simples, sem Controle, cura nem criaturas especiais. Não são playtest.
- Suposições: o teste de resistência ao Controle usa a Defesa menos 10 contra a Dificuldade Normal do atacante; o personagem tem 8 perícias; ganha 4 PE por sessão; o escudo dura até acabar, como diz o texto do núcleo.
- Se qualquer suposição mudar, os números mudam. Refazer o script correspondente.

## Falhas confirmadas

| # | Falha | Medição | Correção proposta | Estado |
|---|---|---|---|---|
| 1 | Defesa forte demais: o escudo "absorve dano antes de acabar", sem duração | Quem abre com escudo vence 64–67% contra quem só ataca (Tier 1 ao 8) | Escudo expira no início do próximo turno do dono: 40–43%. Ou absorção de 50%: 40–45% | a corrigir |
| 2 | O avanço de Tier trava no fim: exige 30 PE gastos no Tier, mas o que há para comprar acaba | Campanha do Tier 1 ao 10: no Tier 9 restam 22 PE compráveis (< 30). Começando no Tier 6, passa no Tier 9 com 2 PE de folga | Condição vira "30 PE gastos **ou** 8 sessões jogadas no Tier" | a corrigir |
| 3 | Personagem solo perde para qualquer grupo: não há regra de tamanho do grupo nem de ameaça | Contra 2 inimigos do mesmo Tier: 2–3% de vitória. Contra 4 de um Tier abaixo: ~0%. Contra 1 igual: 77–80%. Contra 6 de dois Tiers abaixo (regra de diferença aplicada): 88–99% | Escrever orçamento de ameaça e criaturas (tarefa 8c do plano) | a escrever |
| 4 | Ataque de Potência 1 é inútil: ×1,00 igual ao ataque básico, que é de graça | Custa 2 de energia para o mesmo dano | Multiplicador de Potência 1 em ×1,25 ou ataque básico em ×0,75; testar a calibragem | a corrigir |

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
- A calibragem cita 5,3 rodadas no Tier 1 e 4,8 no Tier 10; a simulação final deu 5,3 a 5,5.
- Falta escrever a curva topo/base: do Tier 1 ao 10, o dano de habilidade sobe 21 vezes e a Vida 20 vezes. O valor de +1 no d20 (5 pontos percentuais) também não está escrito.

## Checklist final do relatório (15 itens)

| Item | Situação |
|---|---|
| Curva topo/base definida e escrita | parcial (tabelas existem; a razão não está escrita) |
| Valor de +1 documentado | não |
| Tabela de referência por nível, personagens e criaturas | parcial (só personagens) |
| Cada bônus diz se soma, multiplica ou não empilha | não |
| Classes com papel nos três pilares | não se aplica (não há classes) |
| Marcial e conjurador comparados | não se aplica |
| Custo de cada poder comparado ao ataque básico | parcial (Potência 1 falha; Defesa fora) |
| Nenhum efeito encerra luta com um teste | parcial (Controle sem regra) |
| Orçamento de ameaça e papéis de inimigo | não |
| Chefes com ações extras ou lacaios | não |
| Encontros por descanso declarados | não |
| Riqueza por nível e limites de itens | não |
| Simulação por Tier-chave | sim (Tiers 1, 4, 6, 8, 10) |
| Playtest em 3 mesas | não |
| Errata datada | não |

Resumo: 1 cumpre, 4 em parte, 8 não, 2 não se aplicam.
