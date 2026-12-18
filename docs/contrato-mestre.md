# Contrato do mestre

O texto completo do prompt está em `app/nucleo/prompt.js` (constante `RULES` e função `montar`). Este arquivo descreve o contrato; mudou um, mude o outro. O teste `testes/unitarios/prompt.test.js` guarda as frases centrais.

## Como cada jogada é montada
O `sample` do claude.ai não tem memória. A cada jogada a página envia, numa só mensagem:
regras, estado visível (herói, vida, itens, local, relógios), memória (resumo, fatos, pessoas, fios abertos),
anotações secretas do mestre, as últimas 16 cenas e a ação do jogador.

## Ferramentas (executadas pela página)
| Ferramenta | O que faz | Efeito |
|---|---|---|
| `roll_check(attribute, reason, stakes)` | 2d6 + atributo | Cartão de rolagem na tela; devolve dados, modificador, total e resultado |
| `roll_dice(count, sides, reason)` | Dados soltos | Linha na tela; devolve dados e soma |
| `ask_oracle(question)` | d6 de sim/não | Linha na tela; devolve a resposta |
| `update_state(...)` | Vida, itens, local, vínculo, relógios, fatos, NPCs, fios | Atualiza ficha e diário; linha na tela para mudanças visíveis |
| `write_secrets(text, mode)` | Anotações secretas | Nunca aparece na tela |

## Regras de conduta do mestre
1. Nunca decide o que o herói faz, diz ou sente.
2. Chama as ferramentas antes de narrar; a resposta final é só narração, sem números de dados nem ficha.
3. Falha muda a situação; não dá vantagem sem motivo; o mundo e os relógios avançam.
4. Não lista opções; termina perguntando o que o herói faz.
5. Não revela segredo antes de o jogador descobrir.
6. Cenas de 2 a 4 parágrafos; sem nomes e frases batidas; respeita os limites do jogador.

## Falhas tratadas pela página
Erro do mestre: o estado volta ao de antes da jogada e o texto volta para a caixa. Botão Parar cancela. Resposta vazia conta como erro.
