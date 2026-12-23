# Núcleo d20: continuar

Atualizada em 2026-12-23. Branch `claude/quirky-edison-6a9ga1`, commit "Núcleo d20, revisão 25: Força e dano automático" (vem depois de `18dc820`).

## Estado conferido
- O plano 1 de 3 da tarefa 8d2 (Força e dano automático) está feito: `docs/superpowers/plans/2026-12-23-d20-forca-dano-automatico.md`. O núcleo está na rev. 25 (D35 a D40).
- **A tarefa 8d2 não está completa:** faltam o companheiro e as classes (planos 2 e 3).
- Rodado agora: `python3 regras.py` 83/83; `python3 tarefa3.py` (semente 18) 18/18; `npm run test:unit` passou.
- Não rodados agora (o código não mudou desde `5a528eb`, só comentários e uma mensagem): `atributos.py`, `tarefa4.py`, `tarefa2.py`, `pe_altos.py`, `capangas.py`.
- Fluxo "Simulações do núcleo d20": 12 de 12 em `success` no `5a528eb`. **No commit da revisão 25 ainda não foi conferido.**

## Próxima tarefa
Escrever o plano 2 da 8d2 (companheiro, dupla no orçamento, temperamento) e levar ao Isaac. Pronto é: o plano salvo em `docs/superpowers/plans/`, com o teste de cada passo, e aprovado por ele.
Base: `docs/superpowers/specs/2026-12-23-d20-classes-companheiro-design.md`, partes "Companheiro" e "Prova".

## Depois
- Revisão final do ramo inteiro do plano 1 (ainda pendente).
- Juntar na `main`: só com o fluxo do GitHub verde no commit que vai ser juntado **e** quando o Isaac pedir.
- Executar o plano 2; depois escrever e aprovar o plano 3 (cinco classes, afinidade).
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Vigiar
- Herói de Vigor, 1 elite 1 abaixo + 2 capangas no Tier 4: 0,2 a 0,3 ponto abaixo do limite de 95% (`atributos.py`, parte B).
- Força: o menor ganho nos Tiers 5 a 10 é +1,6 (mínimo 1,5).
- A simulação só derruba de graça quem tem ficha de capanga; o núcleo diz que criatura 2 Tiers abaixo "é sempre capanga". Vale fechar no plano 2.

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6). O plano 1 não mexeu neles.
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- Força 4 no Tier 10 ficou +6 (ele tinha aprovado +5 primeiro; com +5 o ponto somava 1,4 a 1,5). Pode voltar, se ele quiser.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
