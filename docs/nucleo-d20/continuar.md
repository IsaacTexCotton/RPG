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
Medição (scripts descartáveis fora do repositório; o Isaac pediu mais fórmulas):
- % do Dano base, só no crítico, 1x por luta, na falha, sorteado e números x5: nenhuma passou em todos os Tiers.
  Números x5 não resolve, então não é só arredondamento (leitura minha: o que conta é mudar os golpes para derrubar).
- **Tabela por Tier passa nos Tiers 6 a 10** (bônus de dano em todo acerto, Força 3/4/5): T6 +1/+2/+3, T7 +1/+2/+4,
  T8 +2/+4/+8, T9 +2/+4/+10, T10 +3/+5/+12. Vale +2 a +3, +7 a +10,5 e +11,5 a +13 pontos (sementes 7, 18, 99).
- Nas lutas (5 encontros, Tiers 6 a 10, 3 sementes), herói só de Força fica nas faixas. Força e Vigor no teto passam
  da folga em 1 célula (2 padrões 1 abaixo, T6: 79,3%); o chefe fica em 72% a 75,5%.
- **Tiers 1 a 5 sem solução:** +1 de dano já vale +5 a +11. Falta medir o orçamento completo.
Pesquisa: 13th Age multiplica o atributo no dano por faixa de nível; Pathfinder 2e e Daggerheart crescem o dano por dados.

Falta desenhar os poderes de cada base (ideias: o escudo do Guardião cobre o companheiro; curar o outro e atacar no mesmo
turno; mais dano do aliado em alvo sob Controle). Agilidade segue sem ser atributo de ataque (D29).

## Depois
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- Aprovar a Força com a tabela acima. Criar o atributo muda a D29: registrar em `decisoes.md` se ele aprovar.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
