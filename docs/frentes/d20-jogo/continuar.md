# d20 no jogo: continuar

Atualizada em 2026-12-23. Branch `claude/sleepy-clarke-kwgps6`, commit `d635b5d` (antes desta ficha). Base: `main` `a376d11`.

## Estado conferido
- Só documentos mudaram na branch; `app/` e `testes/` estão iguais à `main`. **Nada do d20 foi programado.**
- `npm run test:unit` passou (67). `npm run test:fumaca` passou (35) com o mesmo `app/`. e2e não foi rodado.
- Base aceita pelo Isaac: Dificuldade Normal 10, tocar para rolar em todo teste, primeira sessão sem barra de vida do
  inimigo, inimigo sem dado próprio.
- O plano da etapa 1 está escrito (7 tarefas); o Isaac ainda não o revisou.
- Estudo d20: a branch `claude/clever-rubin-ujjx6b` salvou a rev. 26 (sai o capanga grátis, D42), fora da `main`.

## Ler, nesta ordem
1. `docs/superpowers/plans/2026-12-23-d20-no-jogo-etapa1.md` (o que programar)
2. `docs/superpowers/specs/2026-12-23-d20-no-jogo-design.md` (o porquê)
3. `docs/superpowers/specs/2026-12-23-d20-planejamento-inicial.md` só se precisar das etapas seguintes

## Próxima tarefa
Task 1 do plano (a campanha sabe que é d20), com o ok do Isaac para programar. Pronto: `testes/unitarios/d20.test.js`
e os testes de antes passando.

## Depois
- Tasks 2 a 7 do plano; uma revisão independente da branch no fim.
- Publicar só quando o Isaac pedir: antes, 5 jogadas de teste do toque no celular e fechar as abas antigas.
- Primeira sessão em d20, depois a barra de vida do inimigo.

## Não tocar
- `docs/nucleo-d20/` (é da outra frente). A decisão nova deste plano é a D43: a D42 já foi usada lá.
- O caminho 2d6: campanha sem `system` joga como antes.

## Pendências com o Isaac
- Aprovar o plano e mandar programar.
- Escala até o cósmico, classes, poderes e ofícios: conversa à parte (notas no fim do planejamento inicial).
- O que ele gosta e o que o irrita numa mesa, e quanto dura uma sessão: perguntas ainda não feitas.
- Pergunta sem resposta: quando era ferreiro, o que fazia na mesa e qual era a parte boa?
- A outra sessão ("Retomar núcleo-d20") está parada esperando: "Reescrevo o plano 2 com essa proposta?" (companheiro).
  Recomendação daqui: não agora. As pendências dela estão em `docs/nucleo-d20/continuar.md`, na branch dela.
- A campanha exportada leva os segredos do mestre em texto aberto (C6 do `plano.md`, ainda por fazer).
