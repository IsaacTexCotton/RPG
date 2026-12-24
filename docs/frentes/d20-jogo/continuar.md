# d20 no jogo: continuar

Atualizada em 2026-12-24. Branch `claude/wonderful-heisenberg-r6g79s`, juntada na `main` pelo PR 13 (0.2.3). Parta da `main`.

## Estado conferido
- A 0.2.3 está no ar: versão `1798115748-e79c`, sha256 igual a `app/`, mesmas 4 permissões, privada.
- `npm test` antes de atualizar: unidade e fumaça (76 checagens) e e2e (79 checagens, Claude simulado) passando.
- Sessão 1 em d20 anotada em `docs/playtest.md`: nota 3 de 5; fugir não resolvia.
- A 0.2.2 traz o relógio de fuga (D46). **Não conferido se o mestre cumpre:** só jogando se sabe.
- O Isaac ainda não jogou depois da 0.2.2 (pelo registro da sessão).
- **0.2.3 no ar (`1798115748-e79c`):** a consequência declarada antes do dado não chegava ao mestre (`stakes` x `consequence`).
  `npm test` passando, fumaça 78 checagens.

## Ler, nesta ordem
1. `docs/decisoes.md` (D43 e D44) e `docs/regras.md`, seção "Campanha em d20"
2. `docs/superpowers/specs/2026-12-23-d20-planejamento-inicial.md`, o que o Isaac quer jogar

## Próxima tarefa
Sessão 2 do Isaac. Pronto: ele foge de algo, o contador aparece na ficha, enche, e a perseguição não volta.
Anotar no `playtest.md`. Se o mestre não cumprir, pensar em o código controlar o fim do relógio.

## Depois
- Próximo envio (revisão do PR 13): com dano `clock`, `item` ou `wound` com nome, a consequência declarada não entra no registro que o mestre lê (`applyCheck`).
- O mestre quase não fecha fios abertos e registra um fato por jogada: os limites (20 e 60) chegam perto em uma sessão.
- Registro da sessão: dois aparelhos gravando no mesmo instante podem perder uma contagem, a nota ou a frase (apontado no PR 12).
- Na sessão 1, 21 de 24 testes foram "arriscado" e só 1 de vida perdida: olhar se o risco varia e se a falha pesa.
- Jogar mais uma sessão antes de mexer nos números do crítico.
- Barra de vida do inimigo.

## Não tocar
- `docs/nucleo-d20/` (outra frente).
- O caminho 2d6: campanha sem `system` joga como antes.

## Pendências com o Isaac
- Escala até o cósmico, classes, poderes e ofícios: conversa à parte.
- A campanha exportada leva os segredos do mestre em texto aberto (C6 do `plano.md`): o Isaac deixou para depois.
