# Núcleo d20: continuar

Atualizada em 2026-12-23. Branch `claude/clever-rubin-ujjx6b`, criada da `main` no commit `a376d11` (merge do PR 11, plano 1).

## Estado conferido
- O plano 2 da 8d2 está escrito e **esperando a aprovação do Isaac**: `docs/superpowers/plans/2026-12-23-d20-companheiro-dupla.md`. Nada dele foi programado, e os testes escritos nele não foram rodados (só conferi que são Python válido).
- Rodado agora: `npm run test:unit` passou; `python3 regras.py` 83/83.
- Não rodados agora (nenhum `.py` mudou): `tarefa3.py`, `tarefa4.py`, `tarefa2.py`, `atributos.py`, `pe_altos.py`, `capangas.py` e o fluxo do GitHub.
- Os números da dupla citados no plano vêm de um script descartável, fora do repositório (companheiro que só ataca, sem classe). Quem vale é a medição das tarefas 3 e 4 do plano.

## Próxima tarefa
Com o plano aprovado, executar a tarefa 1 dele (dupla no motor). Pronto é: os testes novos do bloco "Dupla" passam em `regras.py` e `tarefa3.py`, `tarefa4.py` e `atributos.py` (semente 18) dão as mesmas saídas de antes.
- Sem aprovação: ajustar o plano com o que o Isaac pedir.

## Depois
- Tarefas 2 a 5 do plano 2 (temperamentos, medição do orçamento da dupla, provas, texto da revisão 26).
- Plano 3 da 8d2: cinco classes e afinidade. Nele se decide se a Força soma em ataques de outro atributo.
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.
- D41, sem mudar regra nem código: o limite conhecido de Mente e Presença (43% a 48% numa luta Difícil) fica.
- Folgas pequenas, a não piorar: Vigor no Tier 4 contra 1 elite 1 abaixo + 2 capangas (0,2 a 0,3 ponto de 95%); menor ganho da Força nos Tiers 5 a 10, +1,6 (mínimo 1,5).

## Pendências com o Isaac
- Aprovar o plano 2, em especial os 8 valores propostos: ficha do companheiro, as 2 habilidades, cura e escudo no aliado, alvo sorteado, iniciativa, capanga grátis, temperamentos e a forma do orçamento da dupla.
- Força 4 no Tier 10 ficou +6 (ele tinha aprovado +5 primeiro; com +5 o ponto somava 1,4 a 1,5). Pode voltar, se ele quiser.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
