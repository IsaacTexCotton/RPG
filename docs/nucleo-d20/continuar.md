# Núcleo d20: continuar

Atualizada em 2026-12-22. Branch `claude/tender-thompson-b07qq2`, a partir do commit `d04d0f3` (o trabalho está no commit seguinte, o desta ficha).

## Estado conferido
- Núcleo na **revisão 24** (`nucleo-d20.md`): tarefa 4 (8d) com código e texto feitos. Nada entrou no motor do app.
- Rodado agora: `npm run test:unit` passa; `regras.py` 53/53; `tarefa3.py` semente 18 com a saída idêntica à de antes da tarefa.
- `tarefa4.py`: 6 de 6 critérios nas sementes 18 e 1. **As outras sementes (2 a 10) ainda estavam rodando** no commit: não conferidas.
- `tarefa1`, `tarefa2`, `atributos` e `pe_altos`: idênticos com o motor novo (rodados antes de mudar só a regra do herói atrás, que não os afeta).
- Não conferido: a rodada completa do GitHub (agora inclui o `tarefa4.py`).
- Decisões novas do Isaac (D33): herói atrás soma 2 pontos em todos os Tiers; a meta de 2 a 4 habilidades vale para quem ataca.

## Próxima tarefa
Conferir as sementes 2 a 10 do `tarefa4.py` (no fluxo "Simulações do núcleo d20" do GitHub ou rodando aqui). Se algum critério reprovar, ler a célula e levar ao Isaac, sem trocar semente nem afrouxar o critério.
Prova: as 11 sementes passando no commit que for para a `main`.

## Depois
- 8d2: classes completas com poderes próprios, equipe com curandeiro e os heróis que não vencem atacando (achado aberto).
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- Revisar a revisão 24. Suposição minha a confirmar: a Defesa da armadura não soma na Resistência a Controle.
- Mudei também a tabela de `.claude/rules/nucleo-d20.md` para incluir o `tarefa4.py`.
- O que fazer com as campanhas já começadas no 2d6 (decisão 6; antes da 8i). Ferimentos no d20 (decisão 7).
- Herdadas, sem conferir no claude.ai: o documento "Núcleo d20 coringa" está na revisão 17 (atualizar); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção genérica "Configuração de campanha" para o núcleo).
