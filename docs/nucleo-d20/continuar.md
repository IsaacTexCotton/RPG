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

Decidido pelo Isaac: os heróis de defesa, cura e Controle **podem contar com a equipe** (não precisam vencer sozinhos).
Com isso, classes e equipe vão no mesmo desenho, e os heróis de suporte são medidos com companheiro.

Decidido pelo Isaac: o companheiro **age sozinho** (sem ordens do jogador), e os NPCs precisam ser **realistas**.

O que é realista para o Isaac: **personalidade e vontade**, além de um **nível de afinidade** que sobe e desce conforme
as ações do jogador com o companheiro.
Aproveitar: o jogo 2d6 já guarda, por NPC, nota, desejo, olhar sobre o herói e lembranças (D17; `docs/regras.md`).

A afinidade muda **a história e a atitude na luta**, sem bônus de número (decidido pelo Isaac).

Resumo do companheiro apresentado, à espera de correção. São propostas minhas, ainda sem aprovação:
- O código escolhe a ação (classe, personalidade, vontade e afinidade) e rola; o mestre narra e dá a voz. Dá para simular.
- **Cinco níveis de afinidade (decidido pelo Isaac).** O mestre sugere subir ou descer, o código aplica.
- Nomes e atitudes (proposta): Hostil (vai embora; pode voltar como inimigo); Desconfiado (cuida de si primeiro);
  Neutro (faz o papel da classe); Amigo (protege o herói e se arrisca); Devotado (põe-se na frente do golpe que derrubaria
  o herói, e pode morrer: medir, porque salva o herói). Ninguém vai embora nem trai no meio de uma luta.
- Um companheiro por vez. Cai e pode morrer pela mesma regra de queda do herói.

Proposta apresentada (classes, ainda sem aprovação):
- Quatro classes: Atacante, Guardião, Curandeiro e Controlador (o módulo troca os nomes). O suporte é o Curandeiro.
- Cada classe: 1 poder próprio (regra que os blocos não compram), habilidades iniciais e um uso fora da luta.
- Poderes pensados quando a meta era vencer sozinho (rever com equipe): o escudo do Guardião devolve parte do dano;
  o Curandeiro cura e ataca no mesmo turno; o Controlador causa mais dano em alvo com a condição dele.
  O poder do Atacante é pequeno, porque o orçamento foi medido nele.
- O núcleo não tem efeito que fortaleça um aliado; se houver classe assim, entra no desenho da equipe.

## Depois
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- O resumo do companheiro e a proposta de classes acima.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (decisão 6; antes da 8i). Ferimentos no d20 (decisão 7).
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
