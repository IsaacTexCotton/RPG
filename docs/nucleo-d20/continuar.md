# Continuar o núcleo d20

Estado em 21/12/2026. O núcleo está em `nucleo-d20.md` (**revisão 21**). **Tarefas 1, 2 e 3 feitas** (falhas 1 a 4 corrigidas; turno, Controle, cura, Esgotamento, Assinatura, empilhamento; criaturas, papéis e orçamento de ameaça para o jogo solo), com `simulacao/tarefa1.py`, `tarefa2.py` e `tarefa3.py` passando. A tarefa 3 está na branch `claude/nucleo-d20-tarefa3`; uma revisão independente achou 7 problemas, todos corrigidos e medidos de novo na mesma branch, e ela aguarda a revisão do Isaac antes da tarefa 4. Nada disso entrou no motor.

## Ordem das tarefas (uma por vez; cada uma traz o teste que prova que está pronta)
| # | Tarefa | Teste que prova |
|---|---|---|
| 1 ✔ | Corrigir as falhas 1, 2 e 4 no `nucleo-d20.md` (escudo com duração, condição de avanço por sessões, Potência 1 do ataque) e atualizar as tabelas | Rodar `simulacao/audit2.py` com a regra nova: escudista entre 40% e 50%; avanço do Tier 9 ao 10 possível; ataque de Potência 1 melhor que o básico. Calibragem de rodadas continua entre 3 e 7 |
| 2 ✔ | Escrever turno e ação, Controle e condições (teste do alvo, lista de condições, teto de duração), cura, Esgotamento, Habilidade de Assinatura e empilhamento de bônus | Simular Controle e cura: nenhum efeito vence mais de 55% sozinho contra um personagem sem ele |
| 3 ✔ | Criaturas e grupo (jogo solo): orçamento de ameaça em Tiers, papéis (capanga, padrão, elite, chefe), como tratar multidões de Tier baixo, chefe com ações extras | Simular 1 herói contra 1, 2, 3 e 6 inimigos por papel; a dificuldade pedida (fácil, normal, difícil) cai na faixa de vitória da tabela do núcleo |
| 4 | Encontros por descanso (declarar o pressuposto) e itens | Simular 1, 3 e 6 lutas por descanso; a Reserva continua cobrindo 2 a 4 habilidades por cena |
| 5 | Módulo cósmico completo preenchendo a ficha em branco (sem obra existente) e uma cena narrada de exemplo | O checklist anti-quebra do núcleo passa item por item |
| 6 | Só depois: decidir com o Isaac como o d20 entra no jogo (substitui ou convive com o 2d6) e abrir a tarefa de motor | Decisão registrada em `decisoes.md` |

## Achados abertos da tarefa 3 (decidir antes ou junto da tarefa 4)
- **Faixas de vitória** (Fácil 92%+, Normal 75–92%, Difícil 50–75%, Mortal abaixo de 50%): propostas como 95%+, 80–90% e 55–70% e tornadas contíguas porque as originais tinham buracos. **Confirmadas pelo Isaac em 21/12/2026.**
- Todas as medições da tarefa 3 são de uma luta com Vida e Reserva cheias. A tarefa 4 (lutas por descanso) precisa usar o orçamento: 3 lutas Normais seguidas sem descanso não foram medidas.
- Nos Tiers 2 e 3 o orçamento sai até um degrau mais fácil (9 de 300 células na semente 18); aceito e escrito como regra.
- Suspeitas da revisão independente, sem prova: a Área sempre alcança todos os inimigos e o herói usa uma política só; um terreno que espalha os inimigos ou um jogador pior deixam as lutas mais duras. Vale medir na tarefa 4 ou no playtest.
- A regra do herói abaixo do teto (déficit de 2 ou mais soma aos pontos) erra para o lado perigoso em 3 de 336 casos, todos com déficit 5.
- A política do herói nas simulações (Área com 2 capangas ou 3 inimigos; alvo pela ameaça por ponto de Vida) é uma só; um jogador que joga pior acha as lutas mais duras.
- O Controle do herói em grupo vale pouco (no máximo +5,5 pontos); se o Isaac quiser o Controle mais forte no jogo solo, isso é uma mudança de regra a medir.

## Achados das tarefas 1 e 2 (já tratados na tarefa 3)
- **PE sem uso nos Tiers 9 e 10** (auditoria, achado 5): 32 PE por Tier, mas só 22 e 15 têm o que comprar. Atinge o foco atual (Tiers 6 a 10). **Resolvido na rev. 20 com a opção C** (o PE da sessão nunca passa do que ainda dá para comprar; o teto de Atributo e Perícia não sobe). O que sobra para a tarefa 4: dar recompensa nas sessões sem PE (com 4 PE por sessão, 2 sessões do Tier 9 e 4 do Tier 10).
- **O herói montado ao máximo vence o típico do mesmo Tier em 84–85%** (achado 10 da auditoria). **Resolvido na tarefa 3:** o Isaac escolheu o montado ao máximo como referência (D27).
- O Controle foi medido só em duelo (45% a 53%). **Medido em grupo na tarefa 3:** o herói ganha no máximo +5,5 pontos; inimigos que tentam Atordoar o herói tiram até 14.
- Efeito extra (até 54,3%) e Controle acima da Potência mínima (até 54,1%) estão a cerca de 1 ponto do limite de 55%.
- O documento do claude.ai continua na revisão 17; a cópia do repositório é a 21.

## Pendências fora do núcleo
- ~~Repositório público ou privado~~ **decidido (D22): público, sem licença.** Por isso o `CLAUDE.md` proíbe campanha real e dado pessoal no repositório.
- O documento "Núcleo d20 coringa" do claude.ai (o link fica com o Isaac, não é guardado aqui) é a cópia viva; o `nucleo-d20.md` é a referência no repositório. Ao mexer em um, atualizar o outro.
- Existe também um documento "Módulo Hunter x Hunter" criado por engano no claude.ai. O Isaac disse para não criar nada de HxH. Perguntar se pode apagar e mover só a seção genérica "Configuração de campanha" (modo, letalidade, Tier inicial, foco, com padrões) para o núcleo.

## Prompt para continuar
Cole isto numa sessão nova do Claude Code com o repositório `RPG` aberto:

```
Leia CLAUDE.md, CONTEXT.md, docs/nucleo-d20/README.md, docs/nucleo-d20/continuar.md e docs/nucleo-d20/auditoria-2026-12-21.md.

Contexto: estou construindo um núcleo d20 "coringa" (regras fixas + uma ficha de módulo de uma página por cenário) para você mestrar RPG solo em qualquer cenário sem quebrar nada e com progressão satisfatória. O núcleo está em docs/nucleo-d20/nucleo-d20.md; os scripts de simulação, em docs/nucleo-d20/simulacao/ (rodar de dentro da pasta). O jogo atual é 2d6 (docs/regras.md) e NÃO muda agora: não mexa em app/ nem em testes/.

Combinados: os nomes de cenários que citei (HxH, Solo Leveling, Dragon Ball, Naruto) eram só exemplos; não crie módulo de obra existente. Parâmetros de campanha (modo, letalidade, Tier inicial, foco) dependem de como o jogador pedir. Foco atual: mundo cósmico abstrato (Tiers 6 a 10). Núcleo primeiro, módulos depois. O jogo é solo: um herói contra grupos.

Tarefa: faça a próxima tarefa aberta de docs/nucleo-d20/continuar.md (a tarefa 4, se a 3 já foi integrada na main). Para cada regra nova ou alterada: escreva em nucleo-d20.md, rode a simulação e só dê a tarefa por pronta quando o teste da tabela passar, registrando os números e as suposições. Atualize auditoria-2026-12-21.md (estado de cada falha), CHANGELOG.md (seção "Não publicado") e o estado no docs/plano.md. Respostas em português do Brasil, simples e diretas, sem afirmar nada sem número ou justificativa. Faça commit numa branch e pare ao terminar a tarefa para eu revisar.
```
