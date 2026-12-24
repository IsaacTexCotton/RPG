# Contrato do mestre

O texto completo do prompt está em `app/engine.js` (constante `RULES` e funções `buildPrompt`, `moduleRules`, `moduleState`, `narrationHints`, `compactPlan`, `reviewPrompt`, `conversionPrompt`, `abilityPrompt`). Este arquivo descreve o contrato; mudou um, mude o outro. Os testes de prompt em `testes/unitarios/motor.test.js` guardam as frases centrais.

## Como cada jogada é montada
O `sample` do claude.ai não tem memória. A cada jogada a página envia, numa só mensagem:
regras, regras desta campanha (só os módulos ativos), estado visível (herói, o herói por dentro quando o jogador respondeu, atributos já com ferimentos, vida, Determinação, ferimentos, poder, habilidades, nível e missões, itens, local, relógios), memória (resumo, fatos, pessoas, fios abertos e, se houver, o ARQUIVO),
anotações secretas do mestre, as cenas depois do resumo (até 48 entradas, com as mudanças na ficha como `[MUDANÇA NA FICHA: …]`) e a ação do jogador. Se a última narração foi longa, as duas últimas
terminaram com a mesma pergunta ou a cena está parada há 3 turnos (e, quando há mais de 60 fatos, o título FATOS traz o aviso de juntar ou remover), a página acrescenta um aviso curto em "ATENÇÃO NESTA RESPOSTA".

## Ferramentas (executadas pela página)
| Ferramenta | O que faz | Efeito |
|---|---|---|
| `roll_check(attribute, reason, risk, consequence, harm, difficulty?, clock?, item?, wound?, wound_stat?)` | 2d6 + atributo; em campanha d20, d20 + atributo contra `difficulty` (`easy`, `normal`, `hard`, `extreme`; o que faltar ou vier errado vale `normal`). Risco declarado nos dois | Cartão com risco e consequência; no desesperado, o jogador pode mudar de ideia; depois do dado, pode gastar Determinação. O código aplica o dano e devolve dados, total, resultado final e `consequencia_aplicada` |
| `use_power(ability, effect?, price?)` | Usa um poder (só se a campanha tiver poder) | Cobra energia, uso, custo pessoal ou dívida; `ok:false` se não puder |
| `roll_dice(count, sides, reason)` | Dados soltos; em d20, pedido de d6 vira d20 | Linha na tela; devolve dados e soma e, quando o dado foi trocado, os lados e um aviso |
| `ask_oracle(question)` | d6 de sim/não (d20 em campanha d20) | Linha na tela; devolve a resposta |
| `update_state(...)` | Vida, itens, local, vínculo, relógios, fatos, NPCs, fios; ferimentos (`wound`, `heal_wounds`), descanso (`rest`), XP e missões (`xp`, `mission`, `complete_mission`, `mission_xp`, `fail_mission`), marcos (`milestone`), sequela e perda grave pedidas pela última chance (`sequel`, `grave_loss`), habilidades iniciais só na abertura (`add_abilities`) | Atualiza ficha e diário; linha na tela para mudanças visíveis. Vida ou custo pessoal zerado rola a última chance e devolve `ultima_chance` e `aconteceu`. `milestone`, `sequel.reason` e `grave_loss` acima de 200 caracteres voltam com aviso e não são aplicados. `npc.remember` guarda uma lembrança (até 200 caracteres, 8 por NPC); `npc.merge_memories` com `remember` junta lembranças antigas numa só; nota, desejo e olhar trocados viram lembrança. Prazo de missão completo falha a missão; missão cumprida com recompensa abre um fio. `aconteceu` junta relógios completos, consequências a narrar (missão falhada pelo prazo, recompensa devida) e a ordem da última chance, sem uma apagar a outra |
| `write_secrets(text, mode)` | Anotações secretas (até 9000 caracteres) | Nunca aparece na tela |
| `fix_diary(...)` | Só na conversa fora do personagem: corrige NPC, fato ou fio do diário | Não muda a história nem a ficha; a nota corrigida não vira lembrança. Fato, pessoa e fio que saem por aqui vão para o Arquivo marcados como erro e não voltam ao mestre |

Limites da plataforma: cada ferramenta leva descrição de até 1 KB e esquema de até 4 KB. Passando disso, o pedido inteiro é recusado (`invalid_request`) e o mestre não responde. A fumaça confere o tamanho de todas (D45).

O jogador fala com o mestre fora do personagem escrevendo entre `((  ))`. Isso não conta como turno e não faz o tempo passar.

## Arquivo do diário
O que sai dos fatos, fios, pessoas e lembranças (`remove_facts`, `close_threads`, `remove_npc`, `merge_memories`) não é apagado: vai para o Arquivo, com o turno em que saiu. Nome de pessoa trocado vira lembrança `Antes se chamava: X`.
O mestre recebe, depois dos fios, a seção `ARQUIVO (coisas encerradas ou guardadas; use como lembrança e não reabra sem motivo novo)`, com até 6.000 caracteres. Cabendo, vai tudo, em ordem de turno. Não cabendo, o jogo escolhe primeiro o que cita nomes da cena (palavra com maiúscula; a que só está maiúscula por abrir a frase e aparece em minúscula em outro ponto não conta), depois o que é do mesmo lugar, depois marcos do jogo, depois o mais novo, e a última linha diz quantos ficaram de fora. O que saiu como erro nunca vai, e os resumos antigos, guardados no Arquivo para o jogador, também não. Nenhuma ferramenta nova: o mestre não busca no Arquivo por conta própria.

## Campanha em d20
A regra 3 do prompt é trocada (`RULE3_D20`), e as descrições de `roll_check` e `roll_dice` mudam. O resto do prompt é o mesmo. A regra pede ao mestre: declarar `difficulty`, risco, consequência e dano; respeitar o resultado devolvido; no sucesso crítico, um benefício a mais; em luta, um teste por ataque, com a consequência como resposta do inimigo e o progresso num relógio (fraco 2, forte 4, chefe 6), que nunca usa `harm clock` e sai com `remove_clock` se a luta acabar antes; em fuga, perseguição e outro objetivo de mais de um acerto, um relógio de progresso (simples 2, difícil 4, muito difícil 6) que, cheio, encerra o assunto: `fact`, `remove_clock` no relógio de perigo ligado a ele, e a ameaça só volta por um motivo novo, com sinais antes (D46). O resultado de `roll_check` traz também `dificuldade`.

## Regras de conduta do mestre
1. Nunca decide o que o herói faz, diz ou sente.
2. Declara o risco e a consequência antes do dado e não aplica de novo o dano que o teste já aplicou. Respeita o resultado final (com Determinação).
3. Chama as ferramentas antes de narrar; a resposta final é só narração, sem números de dados nem ficha.
4. Falha muda a situação; não dá vantagem sem motivo; o mundo e os relógios avançam.
5. Não lista opções; termina perguntando o que o herói faz.
6. Não revela segredo antes de o jogador descobrir.
7. Cenas de até 3 parágrafos e cerca de 180 palavras; sem nomes e frases batidas; respeita os limites do jogador.

## Falhas tratadas pela página
Erro do mestre: o estado volta ao de antes da jogada e o texto volta para a caixa; os dados já rolados ficam guardados e são usados de novo na repetição. Botão Parar cancela. Resposta vazia conta como erro.

## Aberturas
- `open`: Sessão Zero concluída. Recebe as respostas do herói por dentro; prepara segredos, local, itens, vínculo, relógios e, conforme os módulos, 2 habilidades iniciais e 1 missão.
- `hero`: o herói anterior morreu; apresenta o novo herói no mesmo mundo.

## Pedidos em JSON (fora da jogada)
- Conversão de campanha antiga (`conversionPrompt`): `{"habilidades":[...],"perdidos":n,"motivo":"..."}`. Só habilidades que o herói já mostrou; o jogador confirma cada uma.
- Sugestão de habilidade na melhoria (`abilityPrompt`): `{"habilidades":[3 itens]}`. O jogador escolhe ou descreve a sua.
