# Núcleo d20: continuar

Atualizada em 2026-12-23. Branch `claude/quirky-edison-6a9ga1`, no commit "Núcleo d20: orçamento com dano automático (em andamento)".

## Estado conferido
- Plano 1 aprovado, execução com subagentes: `docs/superpowers/plans/2026-12-23-d20-forca-dano-automatico.md`.
- Tarefas 1 a 4 prontas e revisadas (`0b4788f`, `c1a9ffd`, `b0371cd`, `80ea512`). Decisões: D37 e D38.
- `npm run test:unit` passou. Fluxo do GitHub verde (12 de 12) até `80ea512`.
- Tarefa 5 **em andamento, reprovando**: feita e salva, mas com critérios vermelhos. O fluxo do GitHub vai falhar neste
  commit. `regras.py` passa 83/83.
- `capangas.py` com a grade ampliada (4516 células): tabela sem erro nas sementes 18, 1 e 2. Capanga do mesmo Tier 1
  sozinho e ½ com forte; 1 abaixo ½ e ¼; 2 abaixo 0; o 1º da luta não conta; ½ do 9º em diante; limites como antes,
  mais 24 capangas 1 abaixo (D38).
- Segundo o relatório da tarefa (sementes 18 / 1 / 2): `tarefa3` 14, 16, 15 de 19; `atributos` 14, 13, 13 de 14;
  `tarefa4` 6 de 7; `tarefa2` 21 de 21 e `pe_altos` 2 de 2.
- Reprovam 3 contraprovas de regra antiga (`tarefa3` D, H e J: 6 capangas sem desvantagem ou sem Área, e a horda) e
  4 casos por pouco: acerto do déficit 80 a 82% (pede 85), herói atrás 8,5 a 9,3% mais duro (limite 6), Vigor no Tier 4
  95,0 a 95,1% (pede menos de 95) e uma composição de dois fortes com 46,9% (pede 47).

## Próxima tarefa
Fechar a Tarefa 5: ver o teste de dois ajustes numa cópia (déficit menos 1; herói atrás +3/+5), levar ao Isaac os
critérios que sobrarem e só então ajustá-los. Prova: `regras.py` e os cinco scripts nas sementes 18, 1 e 2.

## Depois
- Revisão da Tarefa 5.
- Tarefa 6: `nucleo-d20.md` rev. 25 (regra 7 = 3 pontos, criação com 10 pontos, capangas), `CHANGELOG.md`, plano, D39.
- Revisão final do ramo inteiro.
- Plano 2: companheiro, dupla no orçamento, temperamento. Plano 3: classes e afinidade.
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- O que fazer com os critérios que reprovam na Tarefa 5 (lista acima).
- Força 4 no Tier 10: ficou +6 (com +5 o ponto somava 1,4 a 1,5; mínimo 1,5). Pode voltar, se ele quiser.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
