# Núcleo d20: continuar

Atualizada em 2026-12-23. Branch `claude/quirky-edison-6a9ga1`, commit `f404525` (a `main` de onde a branch parte).

## Estado conferido
- A revisão 24 está na `main` (merge do PR 10, `f404525`). `npm run test:unit` passou (67 pontos).
- Só esta ficha mudou na branch. Não conferido: o fluxo "Simulações do núcleo d20" no GitHub; revisão 24 sem revisão independente.

## Próxima tarefa
8d2: classes completas com poderes próprios, equipe com curandeiro e os heróis que não vencem atacando.
Prova: desenho aprovado pelo Isaac; heróis de defesa, cura e Controle medidos contra as faixas do orçamento.
Situação: desenho em andamento (skill `brainstorming`); **nada escrito em `superpowers/specs/` nem programado**.

Decidido pelo Isaac:
- Heróis de defesa, cura e Controle podem contar com a equipe. Companheiro age sozinho, com personalidade, vontade e
  afinidade em **5 níveis**: Hostil (vai embora; pode voltar como inimigo), Desconfiado (cuida de si), Neutro (faz o papel
  da classe), Amigo (protege e se arrisca), Devotado (entra na frente do golpe que derrubaria o herói; medir).
- A afinidade muda a história e a atitude na luta, sem bônus de número. Ninguém vai embora nem trai no meio de uma luta.
- Classes base que dão origem a várias variantes com várias evoluções (o "5 classes" que ele disse antes foi engano).

Proposto, mostrado e não contestado (confirmar no desenho): o código escolhe a ação do companheiro e rola, o mestre narra
(dá para simular); o mestre sugere subir ou descer a afinidade, o código aplica; um companheiro por vez; cai e pode morrer
pela regra do herói; primeiro a estrutura e as bases, depois variantes e evoluções, uma base por vez.
O jogo 2d6 já guarda nota, desejo, olhar e lembranças por NPC (D17): aproveitar.

Aberto agora: **Força como 5º atributo?** O Isaac quer comparar: Vigor = vida e resistência; Força = testes de força e
mais dano. Sugestão dada: criar, com Força no lugar do Vigor como atributo de ataque (atacam: Força, Mente, Presença;
defendem: Vigor, Agilidade) e uma classe base por atributo (Guerreiro, Guardião, Batedor, Estudioso, Líder).
Análise rápida (script descartável fora do repositório, semente 18, 3 encontros):
- 1º ponto de Força como +% de Dano base (Tiers 4/6/10, pontos de vitória): 5% dá +8,5/+3/+2,8; 10% dá +9,4/+9,5/+7,9.
  Vigor +2,5/+3/+2,5; Mente +3/+5/+6,4; Presença +5,5/+6/+6,2; +1 no ataque +13.
- Nos Tiers 1 e 2 dá +8 a +11 com qualquer %: o arredondamento faz +1 de dano valer 17% a 20%. Falta outra fórmula.
- Herói só de Força (5%) fica na faixa, salvo o chefe no Tier 3 (81%). Força e Vigor no teto saem da faixa (chefe até 89%
  com 10% e 15%): a regra 7 do orçamento precisa ser refeita.

Falta desenhar os poderes de cada base (ideias: o escudo do Guardião cobre o companheiro; curar o outro e atacar no mesmo
turno; mais dano do aliado em alvo sob Controle). Agilidade segue sem ser atributo de ataque (D29).

## Depois
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- A Força, acima. Criar o atributo muda a D29: registrar em `decisoes.md` se ele aprovar.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
