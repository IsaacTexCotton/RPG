# Núcleo d20: continuar

Atualizada em 2026-12-23. Branch `claude/clever-rubin-ujjx6b`, criada da `main` no commit `a376d11` (merge do PR 11, plano 1).

## Estado conferido
- O plano 2 da 8d2 está escrito, mas **não aprovado**: o Isaac pediu mudanças (abaixo): `docs/superpowers/plans/2026-12-23-d20-companheiro-dupla.md`. Nada dele foi programado, e os testes escritos nele não foram rodados (só conferi que são Python válido).
- Rodado agora: `npm run test:unit` passou; `python3 regras.py` 83/83.
- Não rodados agora (nenhum `.py` mudou): `tarefa3.py`, `tarefa4.py`, `tarefa2.py`, `atributos.py`, `pe_altos.py`, `capangas.py` e o fluxo do GitHub.
- Os números da dupla citados no plano vêm de um script descartável, fora do repositório (companheiro que só ataca, sem classe). Quem vale é a medição das tarefas 3 e 4 do plano.

## Próxima tarefa
Fechar com o Isaac o "bot" (companheiro e inimigos) e reescrever o plano 2. Pronto é: o desenho atualizado e o plano novo aprovados por ele.
Respostas dele aos 8 valores do plano (23/12/2026):
1. A ficha do companheiro pode ser variada.
3. Cura e escudo no aliado dependem da classe e da habilidade que a pessoa tem.
4. Sistema simples; quanto mais inteligente, melhor o bot (não confirmado: entendi que vale para inimigos e companheiro).
5. Cada um tem a sua iniciativa; o herói não é o foco do mundo.
7. Os três temperamentos são simples demais (muda o desenho aprovado).
2. As habilidades dependem de uma reserva do personagem (estamina, mana, poder divino...), só as necessárias. Proposta feita, sem resposta: Estamina, Mana e Vontade, pela classe, com os mesmos números de hoje.
6. Perguntou o porquê e a origem do capanga grátis. Respondido (D36 e a tabela do desenho); falta ele dizer se mantém.
8. Orçamento da dupla: "faça o melhor" (a forma fica com o Claude; os números saem da medição).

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
- O bot (inteligência + 3 traços), os nomes das reservas e manter ou não o capanga grátis (ver Próxima tarefa).
- Força 4 no Tier 10 ficou +6 (ele tinha aprovado +5 primeiro; com +5 o ponto somava 1,4 a 1,5). Pode voltar, se ele quiser.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
