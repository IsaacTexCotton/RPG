# d20 no jogo: continuar

Atualizada em 2026-12-23. Branch `claude/wonderful-heisenberg-r6g79s`, commit `4dd2ba7` (antes desta ficha). A `main` (`a376d11`) não tem a 0.2.0.

## Estado conferido
- **A 0.2.0 no ar (`1798069696-aade`) não funciona: o mestre recusa toda jogada (`invalid_request`).** Visto pelo Isaac em 24/12.
- Causa: esquema do `update_state` com 4248 bytes, acima do limite de 4 KB. Corrigido nesta branch (3860 bytes, D45), **ainda não no ar**.
- `npm test` com a correção e o simulado impondo os limites: unidade 85, fumaça 76 checagens, e2e 79 checagens.
- Não conferido: se há outro motivo de recusa na plataforma real (limite de quantidade de ferramentas não é documentado).
- A campanha antiga em 2d6 foi apagada do banco a pedido do Isaac. A cópia de antes da conversão ficou (menu do jogo).

## Ler, nesta ordem
1. `docs/decisoes.md` (D43 e D44) e `docs/regras.md`, seção "Campanha em d20"
2. `docs/superpowers/specs/2026-12-23-d20-planejamento-inicial.md`, o que o Isaac quer jogar

## Próxima tarefa
Com o ok do Isaac, atualizar o artefato com a correção (0.2.1, `/publicar`). Pronto: a abertura de uma campanha nova
termina no jogo de verdade. Depois, o teste dele: 5 jogadas no celular, "Como foi a sessão" após recarregar, 1 no PC.

## Depois
- Juntar a branch na `main` (o Isaac preferiu deixar por enquanto).
- Jogar uma ou duas sessões antes de mexer nos números do crítico.
- Barra de vida do inimigo.

## Não tocar
- `docs/nucleo-d20/` (outra frente).
- O caminho 2d6: campanha sem `system` joga como antes.

## Pendências com o Isaac
- Escala até o cósmico, classes, poderes e ofícios: conversa à parte.
- A campanha exportada leva os segredos do mestre em texto aberto (C6 do `plano.md`): o Isaac deixou para depois.
