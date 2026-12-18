# Contrato do mestre

O texto completo do prompt está em `app/engine.js` (constante `RULES` e funções `buildPrompt`, `narrationHints`, `compactPlan`, `reviewPrompt`). Este arquivo descreve o contrato; mudou um, mude o outro. Os testes de prompt em `testes/unitarios/motor.test.js` guardam as frases centrais.

## Como cada jogada é montada
O `sample` do claude.ai não tem memória. A cada jogada a página envia, numa só mensagem:
regras, estado visível (herói, vida, itens, local, relógios), memória (resumo, fatos, pessoas, fios abertos),
anotações secretas do mestre, as cenas depois do resumo (até 48 entradas) e a ação do jogador. Se a última narração foi longa, as duas últimas
terminaram com a mesma pergunta ou a cena está parada há 3 turnos, a página acrescenta um aviso curto em "ATENÇÃO NESTA RESPOSTA".

## Ferramentas (executadas pela página)
| Ferramenta | O que faz | Efeito |
|---|---|---|
| `roll_check(attribute, reason, stakes)` | 2d6 + atributo | Cartão de rolagem na tela; devolve dados, modificador, total e resultado |
| `roll_dice(count, sides, reason)` | Dados soltos | Linha na tela; devolve dados e soma |
| `ask_oracle(question)` | d6 de sim/não | Linha na tela; devolve a resposta |
| `update_state(...)` | Vida, itens, local, vínculo, relógios, fatos, NPCs, fios | Atualiza ficha e diário; linha na tela para mudanças visíveis |
| `write_secrets(text, mode)` | Anotações secretas (até 9000 caracteres) | Nunca aparece na tela |
| `fix_diary(...)` | Só na conversa fora do personagem: corrige NPC, fato ou fio do diário | Não muda a história nem a ficha |

O jogador fala com o mestre fora do personagem escrevendo entre `((  ))`. Isso não conta como turno e não faz o tempo passar.

## Regras de conduta do mestre
1. Nunca decide o que o herói faz, diz ou sente.
2. Chama as ferramentas antes de narrar; a resposta final é só narração, sem números de dados nem ficha.
3. Falha muda a situação; não dá vantagem sem motivo; o mundo e os relógios avançam.
4. Não lista opções; termina perguntando o que o herói faz.
5. Não revela segredo antes de o jogador descobrir.
6. Cenas de até 3 parágrafos e cerca de 180 palavras; sem nomes e frases batidas; respeita os limites do jogador.

## Falhas tratadas pela página
Erro do mestre: o estado volta ao de antes da jogada e o texto volta para a caixa; os dados já rolados ficam guardados e são usados de novo na repetição. Botão Parar cancela. Resposta vazia conta como erro.
