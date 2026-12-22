# Continuar o núcleo d20

Estado em 21/12/2026. O núcleo está em `nucleo-d20.md` (**revisão 20**). **Tarefas 1 e 2 feitas** (falhas 1, 2 e 4 corrigidas; turno, Controle, cura, Esgotamento, Assinatura e empilhamento escritos), com `simulacao/tarefa1.py` e `tarefa2.py` passando. Aguardam a revisão do Isaac antes da tarefa 3. Nada disso entrou no motor.

## Ordem das tarefas (uma por vez; cada uma traz o teste que prova que está pronta)
| # | Tarefa | Teste que prova |
|---|---|---|
| 1 ✔ | Corrigir as falhas 1, 2 e 4 no `nucleo-d20.md` (escudo com duração, condição de avanço por sessões, Potência 1 do ataque) e atualizar as tabelas | Rodar `simulacao/audit2.py` com a regra nova: escudista entre 40% e 50%; avanço do Tier 9 ao 10 possível; ataque de Potência 1 melhor que o básico. Calibragem de rodadas continua entre 3 e 7 |
| 2 ✔ | Escrever turno e ação, Controle e condições (teste do alvo, lista de condições, teto de duração), cura, Esgotamento, Habilidade de Assinatura e empilhamento de bônus | Simular Controle e cura: nenhum efeito vence mais de 55% sozinho contra um personagem sem ele |
| 3 | Criaturas e grupo (jogo solo): orçamento de ameaça em Tiers, papéis (capanga, padrão, elite, chefe), como tratar multidões de Tier baixo, chefe com ações extras | Simular 1 herói contra 1, 2, 3 e 6 inimigos por papel; a dificuldade pedida (fácil, normal, difícil) cai na faixa de vitória da tabela do núcleo |
| 4 | Encontros por descanso (declarar o pressuposto) e itens | Simular 1, 3 e 6 lutas por descanso; a Reserva continua cobrindo 2 a 4 habilidades por cena |
| 5 | Módulo cósmico completo preenchendo a ficha em branco (sem obra existente) e uma cena narrada de exemplo | O checklist anti-quebra do núcleo passa item por item |
| 6 | Fazer antes das tarefas 4 e 5: desenhar no d20 o risco declarado antes do dado e a Determinação, que vêm do 2d6 (D30; tarefa 8f do plano), decidindo como a Determinação convive com o Esforço (D29) | Regra escrita no `nucleo-d20.md` e medida em simulação (D21); `tarefa1.py`, `tarefa2.py`, `tarefa3.py` e `atributos.py` rodados de novo |
| 7 | Levar o d20 ao app: tarefas 8g, 8h e 8i do `docs/plano.md`. Só começa quando o Isaac mandar. Já decidido (D28, D30): o d20 será o único sistema, e o 2d6 só sai depois de 3 sessões de teste aprovadas em d20 | O das tarefas 8g, 8h e 8i no plano |

## Achados abertos das tarefas 1 e 2 (decidir antes ou junto da tarefa 3)
- **PE sem uso nos Tiers 9 e 10** (auditoria, achado 5): 32 PE por Tier, mas só 22 e 15 têm o que comprar. Atinge o foco atual (Tiers 6 a 10). **Resolvido na rev. 20 com a opção C** (o PE da sessão nunca passa do que ainda dá para comprar; o teto de Atributo e Perícia não sobe). O que sobra para a tarefa 4: dar recompensa nas sessões sem PE (com 4 PE por sessão, 2 sessões do Tier 9 e 4 do Tier 10).
- **O herói montado ao máximo vence o típico do mesmo Tier em 84–85%** (achado 10 da auditoria). A tarefa 3 deve escolher o herói de referência para calibrar criaturas.
- O Controle foi medido só em duelo (45% a 53%); em grupo o valor muda e a tarefa 3 mede.
- Efeito extra (até 54,3%) e Controle acima da Potência mínima (até 54,1%) estão a cerca de 1 ponto do limite de 55%.
- O documento do claude.ai continua na revisão 17; a cópia do repositório é a 19.

## Pendências fora do núcleo
- ~~Repositório público ou privado~~ **decidido (D22): público, sem licença.** Por isso o `CLAUDE.md` proíbe campanha real e dado pessoal no repositório.
- O documento "Núcleo d20 coringa" do claude.ai (o link fica com o Isaac, não é guardado aqui) é a cópia viva; o `nucleo-d20.md` é a referência no repositório. Ao mexer em um, atualizar o outro.
- Existe também um documento "Módulo Hunter x Hunter" criado por engano no claude.ai. O Isaac disse para não criar nada de HxH. Perguntar se pode apagar e mover só a seção genérica "Configuração de campanha" (modo, letalidade, Tier inicial, foco, com padrões) para o núcleo.

## Prompt para continuar
Cole isto numa sessão nova do Claude Code com o repositório `RPG` aberto:

```
Leia CLAUDE.md, docs/nucleo-d20/README.md, docs/nucleo-d20/continuar.md e docs/nucleo-d20/auditoria-2026-12-21.md.

Contexto: estou construindo um núcleo d20 "coringa" (regras fixas + uma ficha de módulo de uma página por cenário) para você mestrar RPG solo em qualquer cenário sem quebrar nada e com progressão satisfatória. O núcleo está em docs/nucleo-d20/nucleo-d20.md; os scripts de simulação, em docs/nucleo-d20/simulacao/ (rodar de dentro da pasta). O jogo atual é 2d6 (docs/regras.md) e NÃO muda agora: não mexa em app/ nem em testes/.

Combinados: os nomes de cenários que citei (HxH, Solo Leveling, Dragon Ball, Naruto) eram só exemplos; não crie módulo de obra existente. Parâmetros de campanha (modo, letalidade, Tier inicial, foco) dependem de como o jogador pedir. Foco atual: mundo cósmico abstrato (Tiers 6 a 10). Núcleo primeiro, módulos depois. O jogo é solo: um herói contra grupos.

Tarefa: faça a tarefa 1 de docs/nucleo-d20/continuar.md (corrigir as falhas 1, 2 e 4 da auditoria) e depois a tarefa 2, uma por vez. Para cada regra nova ou alterada: escreva em nucleo-d20.md, rode a simulação e só dê a tarefa por pronta quando o teste da tabela passar, registrando os números e as suposições. Atualize auditoria-2026-12-21.md (estado de cada falha), CHANGELOG.md (seção "Não publicado") e o estado no docs/plano.md. Respostas em português do Brasil, simples e diretas, sem afirmar nada sem número ou justificativa. Faça commit numa branch e pare ao terminar a tarefa 2 para eu revisar.
```
