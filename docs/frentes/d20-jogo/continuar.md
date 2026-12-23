# d20 no jogo: continuar

Atualizada em 2026-12-23. Branch `claude/wonderful-heisenberg-r6g79s`, commit `4dd2ba7` (antes desta ficha). A `main` (`a376d11`) não tem a 0.2.0.

## Estado conferido
- A 0.2.0 está no ar: versão `1798069696-aade`, byte a byte igual a `app/` (sha256 conferido), mesmas 4 permissões, privada.
- Ela leva o d20 (etapa 1), o registro da sessão, a Etapa 2 e as correções de memória C1 a C4, nenhuma antes no ar.
- `npm test` antes de publicar: unidade 85, fumaça 73 checagens, e2e 79 checagens (celular e PC, Claude simulado).
- **Nada foi testado na plataforma real nem com o mestre de verdade.**
- A revisão independente cobriu a etapa 1; o que veio depois (D44, três falhas pequenas, teto de 130 s) não foi revisado.
- A campanha antiga em 2d6 foi apagada do banco a pedido do Isaac. A cópia de antes da conversão ficou (menu do jogo).

## Ler, nesta ordem
1. `docs/decisoes.md` (D43 e D44) e `docs/regras.md`, seção "Campanha em d20"
2. `docs/superpowers/specs/2026-12-23-d20-planejamento-inicial.md`, o que o Isaac quer jogar

## Próxima tarefa
Teste do Isaac no jogo de verdade, com as abas antigas fechadas: campanha nova, 5 jogadas no celular e uma no PC.
Pronto: o cartão mostra a Dificuldade antes do toque, e "Como foi a sessão", depois de recarregar, conta da 2ª jogada
em diante. O que falhar vira correção com teste.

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
