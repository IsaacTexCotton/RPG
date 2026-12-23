# d20 no jogo: continuar

Atualizada em 2026-12-23. Branch `claude/wonderful-heisenberg-r6g79s`, commit `bb73e8f` (antes desta ficha). Base: `main` `a376d11`.

## Estado conferido
- Etapa 1 programada e revisada por um agente independente; os 4 achados sérios corrigidos.
- Depois da revisão, por decisão do Isaac: sem Determinação na falha crítica (D44) e três falhas pequenas corrigidas
  (vida perdida, banco do registro travado, aviso do dado trocado). Essas mudanças não passaram por revisão independente.
- Rodado em `bb73e8f` com `npm test`: unidade 85, fumaça 72 checagens, e2e 79 checagens (celular e PC, Claude simulado).
- **Não publicado.** Não testado na plataforma real nem com o mestre de verdade.

## Ler, nesta ordem
1. `docs/decisoes.md` (D43 e D44) e `docs/regras.md`, seção "Campanha em d20"
2. `docs/superpowers/specs/2026-12-23-d20-planejamento-inicial.md`, o que o Isaac quer jogar

## Próxima tarefa
Publicar quando o Isaac pedir (`/publicar`): antes, fechar abas antigas do jogo; depois, 5 jogadas com toque no
celular. Pronto: o cartão mostra a Dificuldade, e "Como foi a sessão" mostra a contagem certa depois de recarregar.

## Depois
- Jogar uma ou duas sessões antes de mexer nos números do crítico.
- Barra de vida do inimigo.

## Não tocar
- `docs/nucleo-d20/` (outra frente).
- O caminho 2d6: campanha sem `system` joga como antes.

## Pendências com o Isaac
- Escala até o cósmico, classes, poderes e ofícios: conversa à parte.
- Achado não corrigido (já existe na versão publicada): a plataforma corta uma ferramenta em 150 s, e duas esperas
  seguidas (rolar, 90 s; Determinação, 90 s) podem passar disso se o jogador demorar nas duas.
- A campanha exportada leva os segredos do mestre em texto aberto (C6 do `plano.md`): o Isaac deixou para depois.
