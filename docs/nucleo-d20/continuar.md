# Núcleo d20: continuar

Atualizada em 2026-12-23. Branch `claude/quirky-edison-6a9ga1`, commit `f404525` (a `main` de onde a branch parte).

## Estado conferido
- A revisão 24 está na `main` (merge do PR 10, `f404525`); nada mudou na pasta depois disso.
- `npm run test:unit` passou (67 pontos, sem falha). Fumaça, e2e e simulações Python não rodaram: nenhum código mudou.
- Não conferido agora: o fluxo "Simulações do núcleo d20" no GitHub. Não houve revisão independente da revisão 24.

## Próxima tarefa
8d2: classes completas com poderes próprios, equipe com curandeiro e os heróis que não vencem atacando.
Prova: desenho aprovado pelo Isaac; heróis de defesa, cura e Controle medidos contra as faixas do orçamento.

Situação: o desenho começou (skill `brainstorming`). **Nada foi aprovado nem escrito em `superpowers/specs/`.**

Pergunta feita ao Isaac, ainda sem resposta: o herói de defesa, cura ou Controle precisa vencer sozinho, ou pode contar com a equipe? (Sugestão: sozinho, porque o jogo é solo.)

Proposta apresentada:
- Quatro classes: Atacante, Guardião, Curandeiro e Controlador (o módulo troca os nomes).
- Cada classe: 1 poder próprio (regra que os blocos não compram), habilidades iniciais e um uso fora da luta.
- Guardião: o escudo devolve parte do dano absorvido. Curandeiro: curar e fazer o ataque básico no mesmo turno.
  Controlador: mais dano em alvo com a condição dele. Atacante: poder pequeno, porque o orçamento foi medido nele.
- Alternativas: classe só como pacote de habilidades (barata, não resolve o achado aberto); ajuste no núcleo
  para todos (resolve o achado, mas não cria classes).
- Equipe num segundo desenho, depois das classes: muda o orçamento de lutas inteiro.

## Depois
- Segundo desenho: equipe com curandeiro (quem decide as ações do companheiro ainda não foi discutido).
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- A pergunta e a proposta acima.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (decisão 6; antes da 8i). Ferimentos no d20 (decisão 7).
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
