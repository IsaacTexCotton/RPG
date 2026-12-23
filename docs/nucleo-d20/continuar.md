# Núcleo d20: continuar

Atualizada em 2026-12-23. A revisão 24 entra na `main` pelo PR 10, a partir da branch `claude/tender-thompson-b07qq2`; o trabalho novo parte da `main`.

## Estado conferido
- Núcleo na **revisão 24** (`nucleo-d20.md`): tarefa 4 (8d) com código e texto feitos, incluindo a proteção contra um tipo de dano (D34). Nada entrou no motor do app.
- Fluxo "Simulações do núcleo d20" do GitHub (11 sementes) e testes verdes no commit `7d73c79`, o último antes desta ficha. O commit desta ficha só muda texto; o fluxo é disparado à mão nele antes de juntar.
- Não houve revisão independente da revisão 24 (a do Codex não rodou: limite de uso).
- Critérios com menos folga: herói atrás, Tiers 4 a 10 (4,4% a 5,2%; limite 6%) e habilidades por luta (máximo 4,0).
- Achado relatado, sem critério: contra chefe e grupo, o par raro com proteção transforma luta Difícil em quase Normal (melhor caso).

## Próxima tarefa
8d2: classes completas com poderes próprios, equipe com curandeiro e os heróis que não vencem atacando (achado aberto). Primeiro o desenho, para o Isaac aprovar; só depois o código.
Prova: desenho aprovado pelo Isaac; heróis de defesa, cura e Controle medidos contra as faixas do orçamento.

## Depois
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- A revisão 24 entrou na `main` por ordem do Isaac. Suposições que ele pode rever: armadura e proteção não somam na Resistência a Controle (o Isaac não contestou); inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- Mudei também a tabela de `.claude/rules/nucleo-d20.md` para incluir o `tarefa4.py`.
- O que fazer com as campanhas já começadas no 2d6 (decisão 6; antes da 8i). Ferimentos no d20 (decisão 7).
- Herdadas, sem conferir no claude.ai: o documento "Núcleo d20 coringa" está na revisão 17 (atualizar); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção genérica "Configuração de campanha" para o núcleo).
