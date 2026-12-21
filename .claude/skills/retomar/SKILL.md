---
name: retomar
description: Retoma uma frente de trabalho do RPG pela ficha continuar.md, conferindo branch, commit e testes antes de mexer, e reescreve a ficha ao parar. Use quando o Isaac pedir para retomar ou continuar uma frente, ou disser /retomar.
argument-hint: "<frente, ex.: d20>"
---
Frente pedida: $ARGUMENTS

1. Ache a ficha em `docs/frentes/<frente>/continuar.md`. O estudo d20 ainda usa `docs/nucleo-d20/continuar.md`.
   Sem frente: liste as fichas que existem e pergunte qual.
2. Leia só a ficha e o que ela mandar ler. Não abra o plano, o histórico nem outros documentos sem motivo.
3. Confira antes de mexer: a branch e o commit da ficha existem (`git fetch`, `git log -1`), e o que mudou na `main`
   desde então (`git log --oneline <commit>..origin/main`). Diga em uma linha se algo muda a próxima tarefa.
   Ficha antiga, sem branch nem commit (como a do d20): use a `main` e o último commit que mexeu na pasta da frente
   (`git log -1 --format=%h -- <pasta>`), e grave os dois ao reescrever a ficha.
4. Rode `npm run test:unit`. Se falhar, pare e conte o que falhou.
5. Faça a próxima tarefa da ficha, uma só, até o teste dela passar.
6. Ao parar, reescreva a ficha inteira pelo modelo `docs/frentes/MODELO.md` (até 60 linhas), sobrescrevendo a anterior,
   e faça commit junto com o trabalho. Afirme só o que conferiu agora; o resto vai marcado como não conferido.
