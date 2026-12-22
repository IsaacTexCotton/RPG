# Continuar o núcleo d20

Estado em 22/12/2026. O núcleo está em `nucleo-d20.md` (**revisão 22**). **Tarefas 1, 2 e 3 feitas, e revistas com os atributos** (falhas 1 a 4 corrigidas; turno, Controle, cura, Esgotamento, Assinatura, empilhamento; criaturas, papéis e orçamento de ameaça para o jogo solo), com `simulacao/tarefa1.py`, `tarefa2.py`, `tarefa3.py` e `atributos.py` passando. A tarefa 3 foi feita na branch `claude/nucleo-d20-tarefa3` (uma revisão independente achou 7 problemas, todos corrigidos). Depois o Isaac escolheu papéis para os atributos e custo crescente (D29) e pediu que entrassem nas tarefas 1 a 3: isso é a revisão 22, na branch `claude/nucleo-d20-atributos`, feita a partir da tarefa 3. As duas estão juntas na `main`. A próxima tarefa é a 3c. Nada disso entrou no motor.

## Ordem das tarefas (uma por vez; cada uma traz o teste que prova que está pronta)
| # | Tarefa | Teste que prova |
|---|---|---|
| 1 ✔ | Corrigir as falhas 1, 2 e 4 no `nucleo-d20.md` (escudo com duração, condição de avanço por sessões, Potência 1 do ataque) e atualizar as tabelas | Rodar `simulacao/audit2.py` com a regra nova: escudista entre 40% e 50%; avanço do Tier 9 ao 10 possível; ataque de Potência 1 melhor que o básico. Calibragem de rodadas continua entre 3 e 7 |
| 2 ✔ | Escrever turno e ação, Controle e condições (teste do alvo, lista de condições, teto de duração), cura, Esgotamento, Habilidade de Assinatura e empilhamento de bônus | Simular Controle e cura: nenhum efeito vence mais de 55% sozinho contra um personagem sem ele |
| 3 ✔ | Criaturas e grupo (jogo solo), refeita na rev. 22 com os atributos: orçamento de ameaça em Tiers, papéis (capanga, padrão, elite, chefe), como tratar multidões de Tier baixo, chefe com ações extras | Simular 1 herói contra 1, 2, 3 e 6 inimigos por papel; a dificuldade pedida (fácil, normal, difícil) cai na faixa de vitória da tabela do núcleo |
| 3b ✔ | Atributos com papel na luta e custo crescente, integrados às tarefas 1 a 3 (rev. 22, D29) | `simulacao/atributos.py`: cada ponto acima de 2 vale algo e não mais que +1 no ataque; os heróis de referência por Vigor, Mente e Presença caem na faixa e jogam diferente; sempre sobra o que comprar no Tier 10; `tarefa3.py` passa com as regras novas |
| 3c | Desenhar no d20 o risco declarado antes do dado e a Determinação, que vêm do 2d6 (D30; tarefa 8f do plano), antes das tarefas 4 e 5 porque muda o que elas medem; decidir como a Determinação convive com o Esforço (D29) | Regra escrita no `nucleo-d20.md` e medida em simulação (D21); `tarefa1.py`, `tarefa2.py`, `tarefa3.py` e `atributos.py` rodados de novo |
| 4 | Encontros por descanso (declarar o pressuposto) e itens. Medir também heróis que não vencem atacando: todo o orçamento foi medido com heróis de ataque; faltam heróis de defesa, cura e Controle (ponto a medir, não regra nova) | Simular 1, 3 e 6 lutas por descanso; a Reserva continua cobrindo 2 a 4 habilidades por cena |
| 5 | Módulo cósmico completo preenchendo a ficha em branco (sem obra existente) e uma cena narrada de exemplo | O checklist anti-quebra do núcleo passa item por item |
| 6 | Levar o d20 ao app: tarefas 8g, 8h e 8i do `docs/plano.md`. Só começa quando o Isaac mandar. Já decidido (D28, D30): o d20 será o único sistema, e o 2d6 só sai depois de 3 sessões de teste aprovadas em d20 | O das tarefas 8g, 8h e 8i no plano |

## Achados abertos da tarefa 3 (decidir antes ou junto da tarefa 4)
- **Faixas de vitória** (Fácil 92%+, Normal 75–92%, Difícil 50–75%, Mortal abaixo de 50%): propostas como 95%+, 80–90% e 55–70% e tornadas contíguas porque as originais tinham buracos. **Confirmadas pelo Isaac em 21/12/2026.**
- Todas as medições da tarefa 3 são de uma luta com Vida e Reserva cheias. A tarefa 4 (lutas por descanso) precisa usar o orçamento: 3 lutas Normais seguidas sem descanso não foram medidas.
- Nos Tiers 2 e 3 o orçamento sai até um degrau mais fácil (9 de 300 células na semente 18); aceito e escrito como regra.
- A Área que não alcança todos foi medida na segunda revisão de 22/12: o orçamento agora supõe a Área alcançando todos e dá o limite de capangas do herói sem Área (regra 6). O herói usa uma política só; um jogador pior acha as lutas mais duras. Vale conferir no playtest.
- A regra do herói abaixo do teto (déficit inteiro a partir de 2, com o papel do atributo perdido junto) erra para o lado perigoso em 1% a 3% dos casos, quase todos com déficit 1.
- A política do herói nas simulações (Área com 2 capangas ou 3 inimigos; alvo pela ameaça por ponto de Vida) é uma só; um jogador que joga pior acha as lutas mais duras.
- O Controle do herói em grupo vale pouco (no máximo +3,6 pontos na semente 18 da rev. 22; de 2 a 8 em 11 sementes); se o Isaac quiser o Controle mais forte no jogo solo, isso é uma mudança de regra a medir.

## Achados das tarefas 1 e 2 (já tratados na tarefa 3)
- **PE sem uso nos Tiers 9 e 10** (auditoria, achado 5): 32 PE por Tier, mas só 22 e 15 têm o que comprar. Atinge o foco atual (Tiers 6 a 10). Resolvido na rev. 20 com a opção C e **substituído na rev. 22 pelo custo crescente** (D29): sempre sobra o que comprar (26 a 186 PE no fim do Tier 10), e toda sessão volta a dar PE. A tarefa 4 não precisa mais de recompensa para sessões sem PE.
- **O herói montado ao máximo vence o típico do mesmo Tier em 84–85%** (achado 10 da auditoria). **Resolvido na tarefa 3:** o Isaac escolheu o montado ao máximo como referência (D27).
- O Controle foi medido só em duelo (45% a 53%). **Medido em grupo na tarefa 3:** o herói ganha no máximo +3,6 pontos (+5,5 na rev. 21); inimigos que tentam Atordoar o herói tiram até 19 (14 na rev. 21).
- Efeito extra (até 54,3%) e Controle acima da Potência mínima (até 54,1%) estão a cerca de 1 ponto do limite de 55%.
- O documento do claude.ai continua na revisão 17; a cópia do repositório é a 22.

## Achados abertos da revisão 22 (atributos)
- Controle e cura (tarefa 2) foram medidos com o personagem típico, que tem tudo em 2. Com os papéis, um herói de Vigor alto aguenta mais Controle e cura menos em proporção: medir na tarefa 4.
- O primeiro ponto de Mente só aparece quando a sobra de Reserva vai numa habilidade menor; a política das simulações usa só a Potência máxima.
- O Esforço em testes de Perícia fora da luta não foi simulado.
- Com o custo crescente, a referência custa 87 PE (com o custo plano, as mesmas compras custavam 37): nos Tiers 1 a 3 o herói real fica abaixo dela por mais tempo, e a regra do déficit cobre isso.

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

Tarefa: faça a próxima tarefa aberta de docs/nucleo-d20/continuar.md (a 3c, que vem antes da 4). Para cada regra nova ou alterada: escreva em nucleo-d20.md, ponha a verificação em simulacao/regras.py, rode a simulação (quando rodar o quê: .claude/rules/nucleo-d20.md) e só dê a tarefa por pronta quando o teste da tabela passar, registrando os números e as suposições. Atualize auditoria-2026-12-21.md (estado de cada falha), CHANGELOG.md (seção "Não publicado") e o estado no docs/plano.md. Respostas em português do Brasil, simples e diretas, sem afirmar nada sem número ou justificativa. Faça commit numa branch e pare ao terminar a tarefa para eu revisar.
```
