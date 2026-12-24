# d20 no jogo: continuar

Atualizada em 2026-12-23. Branch `claude/wonderful-heisenberg-r6g79s`, commit `4dd2ba7` (antes desta ficha). A `main` (`a376d11`) não tem a 0.2.0.

## Estado conferido
- A 0.2.1 está no ar: versão `1798071555-a577`, byte a byte igual a `app/` (sha256 conferido), mesmas 4 permissões, privada.
- Ela corrige a 0.2.0, que recusava toda jogada (`invalid_request`): esquema do `update_state` acima de 4 KB (D45).
- `npm test` antes de atualizar: unidade 85, fumaça 76 checagens, e2e 79 checagens, com o simulado impondo os limites.
- **Não conferido: se o mestre responde de verdade na plataforma.** Falta o Isaac testar.
- A campanha antiga em 2d6 foi apagada do banco a pedido do Isaac. A cópia de antes da conversão ficou (menu do jogo).

## Ler, nesta ordem
1. `docs/decisoes.md` (D43 e D44) e `docs/regras.md`, seção "Campanha em d20"
2. `docs/superpowers/specs/2026-12-23-d20-planejamento-inicial.md`, o que o Isaac quer jogar

## Próxima tarefa
Teste do Isaac no jogo de verdade: recarregar, a abertura termina (ou "Tentar de novo"), 5 jogadas no celular,
"Como foi a sessão" após recarregar e 1 jogada no PC. Se vier `invalid_request`, o aviso mostra o "Detalhe": pedir a
frase exata, reproduzir no simulado e corrigir com teste.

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
