# Núcleo d20: continuar

Atualizada em 2026-12-22. Branch `claude/tender-thompson-b07qq2`, a partir do commit `3545c03` (o trabalho está no commit seguinte, o desta ficha).

## Estado conferido
- Núcleo na **revisão 24** (`nucleo-d20.md`): tarefa 4 (8d) com código e texto feitos, incluindo a proteção contra um tipo de dano (D34). Nada entrou no motor do app.
- Rodado agora: `regras.py` 57/57; `tarefa4.py` semente 18, 7 de 7 critérios; `tarefa1`, `tarefa2`, `tarefa3`, `atributos` e `pe_altos` com a mesma saída de antes da tarefa 4.
- Fluxo "Simulações do núcleo d20" do GitHub (11 sementes, inclui o `tarefa4.py`) verde no commit `4e44429`, o último que mudou `.py`.
- Critérios com menos folga: herói atrás, Tiers 4 a 10 (4,4% a 5,2%; limite 6%) e habilidades por luta (máximo 4,0).
- Achado relatado, sem critério: contra chefe e grupo, o par raro com proteção transforma luta Difícil em quase Normal (melhor caso).

## Próxima tarefa
Esperar a revisão do Isaac e aplicar o que ele pedir. Antes de juntar na `main`, o fluxo precisa estar verde no commit que vai ser juntado (se o último só mudar texto, disparar à mão em Actions).
Prova: revisão aprovada e fluxo verde nesse commit.

## Depois
- 8d2: classes completas com poderes próprios, equipe com curandeiro e os heróis que não vencem atacando (achado aberto).
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- Revisar a revisão 24. Suposições minhas: armadura e proteção não somam na Resistência a Controle (o Isaac não contestou); inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- Mudei também a tabela de `.claude/rules/nucleo-d20.md` para incluir o `tarefa4.py`.
- O que fazer com as campanhas já começadas no 2d6 (decisão 6; antes da 8i). Ferimentos no d20 (decisão 7).
- Herdadas, sem conferir no claude.ai: o documento "Núcleo d20 coringa" está na revisão 17 (atualizar); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção genérica "Configuração de campanha" para o núcleo).
