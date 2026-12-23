# Núcleo d20: continuar

Atualizada em 2026-12-23. Branch `claude/quirky-edison-6a9ga1`, commit `b0371cd` (mais o desta ficha).

## Estado conferido
- Plano 1 aprovado, execução com subagentes: `docs/superpowers/plans/2026-12-23-d20-forca-dano-automatico.md`.
- Tarefa 1 (Força no motor, `0b4788f`) e Tarefa 3 (dano automático, desligado, `b0371cd`): revisadas e aprovadas.
  Com os dois, `regras.py` passou 73/73 e, na semente 18, os outros cinco scripts dão a mesma saída de antes.
- Tarefa 2 (herói de medida ataca pela Força): **reprovou e não entrou** (sementes 18, 1, 2: `atributos.py` 11/14,
  `tarefa3.py` 16/19, `tarefa4.py` 4 a 5 de 7). Para refazer, é seguir a Tarefa 2 do plano.
- Medições descartáveis (não estão no repositório):
  - O ganho da Força vem em degraus e depende da ficha do inimigo. Contra o espelho, não achei tabela de números inteiros
    que passe nos Tiers 2 a 10. A tabela aprovada foi medida contra uma só ficha.
  - Na média de 6 lutas diferentes a tabela aprovada se sustenta: Tiers 5 a 10, cada ponto +1,5 a +5 (uma célula +0,7 no
    Tier 10), contra cerca de +6 de um +1 no ataque.
  - Herói de medida com Força e Vigor no teto: forte demais, `tarefa3.py` 13/19.
- `npm run test:unit` passou depois destes commits. O fluxo do GitHub ainda não foi conferido.

## Próxima tarefa
Decisão do Isaac sobre a Força (abaixo); depois, Tarefas 4 a 6 do plano.

## Depois
- Plano 2: companheiro, dupla no orçamento, temperamento. Plano 3: classes e afinidade.
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- Força: (A, recomendada) o herói de medida continua como hoje e a Força é provada pela média de várias lutas, aceitando que o herói de Força dura quase o mesmo que os de Mente e Presença; ou (B) repensar o que a Força dá.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
