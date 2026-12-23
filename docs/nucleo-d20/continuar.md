# Núcleo d20: continuar

Atualizada em 2026-12-23. Branch `claude/clever-rubin-ujjx6b`, criada da `main` no commit `a376d11` (merge do PR 11, plano 1).

## Estado conferido
- O Isaac mandou tirar o capanga grátis (D42). Feito: revisão 26 do núcleo, orçamento da rev. 24 de volta, Força mantida. `capangas.py` apagado.
- Rodado agora, semente 18: `regras.py` 66, `tarefa1.py` 14, `tarefa2.py` 21, `tarefa3.py` 19, `tarefa4.py` 7, `atributos.py` 14, `pe_altos.py` 2, `risco.py` 5: tudo passa. `tarefa3.py` também nas sementes 1 e 2. `npm run test:unit` passou.
- A rodada de 11 sementes no GitHub roda sozinha no push; olhar o resultado antes de juntar na `main`.
- O plano 2 (`docs/superpowers/plans/2026-12-23-d20-companheiro-dupla.md`) **não foi aprovado**: não executar, reescrever.

## Próxima tarefa
Fechar com o Isaac o companheiro e reescrever o plano 2. Pronto é: o desenho atualizado e o plano novo aprovados por ele.
O que ele disse (23/12/2026):
- A ficha do companheiro pode ser variada.
- Habilidades dependem de uma reserva do personagem (estamina, mana, poder divino...), só as necessárias.
- Cura e escudo no aliado dependem da classe e da habilidade que a pessoa tem.
- "Sistema simples; quanto mais inteligente, melhor o bot" (entendi que vale para inimigos e companheiro; não confirmado).
- Cada um tem a sua iniciativa; o herói não é o foco do mundo.
- Os três temperamentos são simples demais (muda o desenho aprovado).
- Orçamento da dupla: "faça o melhor" (a forma fica com o Claude; os números saem da medição).
Propostas minhas, sem resposta dele: reservas Estamina (Guerreiro, Guardião, Batedor), Mana (Estudioso) e Vontade (Líder), com os números de hoje; bot = nível de inteligência + 3 traços (valente/medroso, protetor/egoísta, afoito/calmo).

## Depois
- Tarefas do plano 2 novo: dupla no motor, personalidade, medição do orçamento da dupla, provas e texto.
- Plano 3 da 8d2: cinco classes e afinidade. Nele se decide se a Força soma em ataques de outro atributo.
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.
- Folga pequena, a não piorar: menor ganho da Força nos Tiers 5 a 10, +1,7 (mínimo 1,5).
- Limite conhecido: sem Área, Força, Mente e Presença acham 2 lutas Difíceis um pouco mais duras (regra 6 do orçamento).

## Pendências com o Isaac
- A inteligência do bot, os traços e os nomes das reservas (ver Próxima tarefa).
- Força 4 no Tier 10 ficou +6 (ele tinha aprovado +5 primeiro; com +5 o ponto somava 1,4 a 1,5). Pode voltar, se ele quiser.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
