# Núcleo d20: continuar

Atualizada em 2026-12-23. Branch `claude/quirky-edison-6a9ga1`, commit `80ea512` (mais o desta ficha).

## Estado conferido
- Plano 1 aprovado, execução com subagentes: `docs/superpowers/plans/2026-12-23-d20-forca-dano-automatico.md`.
- Tarefas 1, 2 e 3 prontas e revisadas (`0b4788f`, `c1a9ffd`, `b0371cd`). O herói de medida continua o de hoje (D37).
  Na Tarefa 2, o desconto de "tudo no teto" passou de 2 para 3 pontos (o plano previa).
- Fluxo "Simulações do núcleo d20": 12 de 12 verdes em `c1a9ffd`. Em `80ea512` ainda estava rodando: conferir.
- `npm run test:unit` passou.
- Tarefa 4 (`80ea512`, `capangas.py`): script revisado e aprovado, mas **parou pela regra do plano**. Nenhum dos 5616
  candidatos fica sem erro nas sementes 18, 1 e 2. O melhor só falha em 30 capangas 1 abaixo sozinhos: a tabela diz
  Mortal e a vitória real é 77,96% (400 mil lutas), com o corte em 78%. Nenhuma célula dele sai mais difícil que a tabela.
- Melhor candidato (ainda não aprovado): capanga do mesmo Tier ¾ sozinho e ¼ com forte; 1 abaixo ½ e ¼; o 1º capanga
  não conta; metade a partir do 13º; limite sem Área (3, 2); até 4 capangas 2 abaixo com forte; horda 2 abaixo 4.
- Testado sobre as vitórias já medidas (fora do repositório): limite de 24 capangas 1 abaixo, ou desconto a partir do
  20º, zeram os erros. Capanga 2 abaixo junto de forte valendo 0 em vez de ½ baixa de 554 para 363 (soma das 3 sementes)
  as lutas um degrau mais fáceis que a tabela, sem criar luta mais difícil.

## Próxima tarefa
Decisões do Isaac (abaixo). Depois, Tarefa 5: antes de fixar os pontos, corrigir a política do herói (capanga sozinho
que vai cair leva só ataque básico; a contagem da Área ignora o capanga que cai de graça) e rodar `capangas.py` de novo.
Prova: `regras.py` e os cinco scripts nas sementes 18, 1 e 2.

## Depois
- Tarefa 6: `nucleo-d20.md` rev. 25 (regra 7 = 3 pontos, criação com 10 pontos, capangas), `CHANGELOG.md`, plano, D38.
- Revisão final do ramo inteiro.
- Plano 2: companheiro, dupla no orçamento, temperamento. Plano 3: classes e afinidade.
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- 30 capangas fracos: limitar a 24, descontar a partir do 20º, ou aceitar o caso.
- Capanga 2 abaixo junto de forte: passa a valer 0 ou continua ½.
- Força 4 no Tier 10: ficou +6 (com +5 o ponto somava 1,4 a 1,5; mínimo 1,5). Pode voltar, se ele quiser.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
