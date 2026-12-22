# Desenho: risco antes do dado e Determinação no d20 (tarefa 3c / 8f)

22/12/2026. Situação: **aprovado pelo Isaac em 22/12/2026**.

## Para quê
O d20 será o único sistema (D28). O risco anunciado antes do dado e a Determinação, que vêm do 2d6, vão para ele (D30).
Só muda o estudo em `docs/nucleo-d20/`: nada em `app/`, `testes/` ou `docs/regras.md`.

## Caminhos considerados
| Caminho | Troca | Escolha |
|---|---|---|
| A. Determinação e Esforço separados por tipo de teste | Mantém as lutas medidas; é preciso saber qual vale | **Escolhido** |
| B. Determinação substitui o Esforço | Um recurso só; muda a D29 e exige medir tudo de novo | Não |
| C. Os dois em qualquer teste | Herói bem mais forte; refazer o orçamento de ameaça | Não |

## Decidido pelo Isaac
- Determinação só em risco arriscado ou desesperado. Esforço nos ataques e no risco controlado.
- Sucesso com custo só em risco arriscado ou desesperado.

## Proposta do Claude (conferir)
**Onde vale.** Todo teste que não é ataque nem resistência a Controle, dentro ou fora de luta. Antes do dado, o mestre
declara o risco e a consequência. No desesperado, o jogador pode mudar de ideia antes de rolar.

**Graus.** No risco controlado, nada muda. No arriscado e no desesperado, a escada tem cinco degraus:
falha crítica, falha, sucesso com custo, sucesso, sucesso crítico.
Sucesso com custo é passar por menos de 5 (total de Dificuldade a Dificuldade + 4). O 20 natural sobe um degrau e o 1 desce um.
Num teste Normal (65% de passar): 40% sucesso limpo ou crítico, 25% com custo, 30% falha, 5% falha crítica.

**Determinação.** Depois do dado, 1 ponto sobe um degrau (no máximo um por teste, nunca acima de sucesso).
Máximo pela linha "quanto a morte e a falha doem" da ficha de módulo: 3 (leve), 2 (normal, o padrão) ou 1 (brutal).
Um descanso longo devolve 1; o respiro não devolve.

**Consequências** (o dano usa o Dano base do Tier do desafio):

| Risco | Na falha | No sucesso com custo |
|---|---|---|
| Controlado | Complicação leve ou 1 segmento de relógio | (não existe) |
| Arriscado | 1 × Dano base, 2 segmentos ou perda de item | 1 segmento ou complicação |
| Desesperado | 2 × Dano base, 3 segmentos ou captura | 1 × Dano base ou 2 segmentos |

- Falha crítica: a consequência da falha e um registro no Livro de consequências.
- Ferimento e última chance ficam de fora (decisão 7 do plano, em aberto). O que acontece com 0 de Vida segue o módulo.
- O Esforço passa a valer em ataques e testes de risco controlado (ajusta o texto da D29).

## Pronto quando
1. A regra está em `nucleo-d20.md` (revisão 23) e as garantias em `simulacao/regras.py`, vistas falhar antes.
2. Um script novo, `simulacao/risco.py`, mede por Tier: a distribuição dos graus, o ganho de 1 ponto de Determinação e a
   Vida perdida por teste em cada risco.
3. `tarefa1.py`, `tarefa2.py`, `tarefa3.py` e `atributos.py` passam de novo.
4. `CHANGELOG.md`, `decisoes.md`, `plano.md` e `continuar.md` atualizados.

## Fica para quem implementa
Nomes das funções, forma da saída do script e redação final do texto das regras.
