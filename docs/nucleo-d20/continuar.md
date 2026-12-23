# Núcleo d20: continuar

Atualizada em 2026-12-23. Branch `claude/quirky-edison-6a9ga1`, commit `ef57740` (mais o commit do plano, que traz esta ficha).

## Estado conferido
- A revisão 24 está na `main` (`f404525`); nada novo na `main` desde então. `npm run test:unit` passou (67 pontos).
- Nenhum script nem o app mudaram: a branch só tem documentos. Não conferido: o fluxo "Simulações do núcleo d20" no GitHub.

## Próxima tarefa
8d2: classes, companheiro, Força e dano automático. Prova: a do desenho (seção "Prova").
- Desenho **aprovado** (D35, D36): `docs/superpowers/specs/2026-12-23-d20-classes-companheiro-design.md`.
- Plano 1 de 3 escrito, **à espera do Isaac**: `docs/superpowers/plans/2026-12-23-d20-forca-dano-automatico.md`
  (Força e dano automático, 6 tarefas). Falta ele aprovar o plano e escolher como executar. Nada foi programado.

Antes de executar, o Isaac precisa saber de duas coisas que estão no plano:
- A Força soma no Dano base, antes do multiplicador de Potência (o texto do desenho e a D35 foram corrigidos).
- Nos Tiers 1 a 4 só o 1º ponto de Força vale (+1); o 2º degrau já passaria de um +1 no ataque ou não muda nada.
  Medido com script descartável, sem dano automático.

## Depois
- Plano 2: companheiro, dupla no orçamento, temperamento. Plano 3: classes e afinidade.
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- Aprovar o plano 1 e escolher a execução.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
