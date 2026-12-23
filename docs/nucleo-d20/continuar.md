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

**Força é o 5º atributo (D35, aprovado):** ataca no lugar do Vigor (atacam: Força, Mente, Presença; defendem: Vigor,
Agilidade). Dano a mais por acerto, Força 3/4/5: T6 +1/+2/+3, T7 +1/+2/+4, T8 +2/+4/+8, T9 +2/+4/+10, T10 +3/+5/+12.
Medido com script descartável (sementes 7, 18, 99; 5 encontros): herói de Força nas faixas; Força e Vigor no teto passam
da folga em 1 célula. Falta levar à `simulacao/` (verificação em `regras.py` primeiro) e ao `nucleo-d20.md`.
Tiers 1 a 5: sem valores (+1 de dano já vale +5 a +11 pontos); decidir na medição completa.

Aberto agora: confirmar as 5 classes base, uma por atributo, e o poder de cada uma (proposta, a medir): Guerreiro
(Força) ataca de novo ao derrubar; Guardião (Vigor) cobre o companheiro com o escudo; Batedor (Agilidade) tem vantagem
contra quem ainda não agiu; Estudioso (Mente) faz o alvo sob Controle levar mais dano do companheiro; Líder
(Presença) cura o companheiro e ainda ataca no mesmo turno.

Ele perguntou por que o Líder cura (escolha minha). Sugestão dada: o Líder ganha um poder de comando (o companheiro
age de novo), e a cura vira variante (Curandeiro em Presença, Médico em Mente).
Agilidade segue sem ser atributo de ataque (D29).

## Depois
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- As 5 classes base e os poderes, acima.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (antes da 8i). Ferimentos no d20.
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
