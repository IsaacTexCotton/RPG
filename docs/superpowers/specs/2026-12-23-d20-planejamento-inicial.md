# d20 no jogo: planejamento inicial

Situação: **base aceita pelo Isaac em 23/12/2026**. Nada programado. Junta dois estudos de subagentes (etapas e registro de
sessões) e a revisão deles. Corrige o desenho `2026-12-23-d20-no-jogo-design.md` onde os dois discordarem.

## Etapas

| Etapa | O que o jogador ganha | Pronto quando | Fica de fora |
|---|---|---|---|
| 0. Teste do toque (só publicando) | saber se o jogo para, espera o toque e o mestre continua, numas 5 jogadas descartáveis | funciona no celular | qualquer mudança |
| 1. d20 | campanha nova toda em d20, rolando com toque (ligado de fábrica), com registro mínimo da sessão | testes de grau, 20 e 1; página em d20 sem "d6"; testes do 2d6 passam | ficha de inimigo |
| **Primeira sessão** | 30 minutos | nota e frase guardadas | |
| 2. Barra de vida do inimigo | a luta tem fim, marcado pelo código | só ataque enche; descanso não mexe; sobrevive a recarregar | turno do inimigo |
| 3. Habilidade que pesa | escolher entre atacar simples e gastar energia | gasta e só enche extra se acertar | Potência 1 a 5, Controle, Área |
| 4. Vários inimigos | lutar contra um grupo | luta com 3 termina certo | companheiro, classes, itens |

## Registro da sessão (etapa 1)
- Um documento por sessão, fora da campanha: `data/users/<id>/registro/sessoes/<sessão>`. A página antiga não mexe nele.
- O código conta testes por risco e resultado, Determinação usada, vida perdida e erros. O jogador dá uma nota de 1 a 5 e
  uma frase opcional. Botão **Copiar relatório**, para colar na conversa com o Claude.
- O relatório não leva história, nomes, mundo, ações nem segredos.
- Depois, se fizer falta: marcas sobre o mestre e tempo de resposta.

## Perguntas, respondidas: o Isaac aceitou as quatro recomendações
1. Dificuldade Normal 12 (falha 35 a 55 em 100) ou 10 (25 a 45)? Hoje é 17 a 42. **Recomendado: 10** (Fácil 5,
   Difícil 15, Extremo 20).
2. Tocar para rolar em todo teste? **Recomendado: sim.**
3. Primeira sessão sem barra de vida do inimigo? **Recomendado: sim.** Até a etapa 2 o mestre conta o progresso.
4. O inimigo rola o próprio dado? **Recomendado: não no começo** (errou, apanhou).

Ferimento continua em −1 até alguém jogar.

## Erros do desenho da etapa A (conferir no plano de implementação)
- Inimigo como relógio não serve: a marca se perde ao carregar a campanha, o mestre ainda muda o valor, o descanso o
  avança e não há como dizer quem foi atacado.
- O prompt manda não repetir teste do mesmo objetivo, o que briga com atacar várias vezes.
- "O cartão mostra antes do dado" só vale no desesperado ou com o toque ligado.
- Falha crítica e sucesso crítico não têm efeito definido; o código só conhece três resultados.
- A lista de textos e números em 2d6 a trocar está incompleta (inclui criação, máximo +3 e última chance).
- A última chance sem bônus contraria a D32: registrar como provisória.

## Jeito de trabalhar (proposta; muda a D21 só para o app)
Por etapa: meia página de desenho, testes, uma revisão, publicar quando o Isaac pedir, jogar. Congelar o estudo d20:
dele se aproveitam regras e números, não os programas.

## Risco que já existe
A campanha exportada leva os segredos do mestre em texto aberto (tarefa C6 do `plano.md`). Não usar esse arquivo para
análise.

## O que o Isaac quer jogar (em construção)
- Começar fraco e terminar em nível cósmico, planetário (inimigos com a velocidade da luz). Escala muito boa.
- Muitas classes, com poderes diversos, criativos e gostosos de usar.
- Não só combate. Exemplo: já jogou de ferreiro, e o ofício tinha muita coisa dentro.
- Do ferreiro, a parte boa era criar itens e aprender o ofício. Vale como exemplo: classes diferentes assim são legais de jogar.
- O que mais irrita numa mesa: o mestre decidir pelo jogador e as ações não terem consequência.
- Por enquanto as sessões são curtas, de teste.

O que isso muda: a etapa 1 pode ser enxuta, mas já precisa nascer com Tier, mesmo que só o Tier 1 apareça. Vida 6 e
atributo até +5 não têm para onde crescer. O estudo d20 já cobre os Tiers 1 a 10; ofício não aparece em lugar nenhum.

Escala até o cósmico, classes, poderes e ofícios: planejamento à parte, em outra conversa.
