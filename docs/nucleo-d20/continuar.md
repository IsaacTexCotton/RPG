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

Companheiro. Os cinco níveis estão aprovados; o resto foi mostrado e não contestado (confirmar no desenho escrito):
- O código escolhe a ação (classe, personalidade, vontade e afinidade) e rola; o mestre narra e dá a voz. Dá para simular.
- **Cinco níveis de afinidade (decidido pelo Isaac).** O mestre sugere subir ou descer, o código aplica.
- Nomes e atitudes (**aprovados pelo Isaac**): Hostil (vai embora; pode voltar como inimigo); Desconfiado (cuida de si primeiro);
  Neutro (faz o papel da classe); Amigo (protege o herói e se arrisca); Devotado (põe-se na frente do golpe que derrubaria
  o herói, e pode morrer: medir, porque salva o herói). Ninguém vai embora nem trai no meio de uma luta.
- Um companheiro por vez. Cai e pode morrer pela mesma regra de queda do herói.

Classes, decidido pelo Isaac: classes base que servem de origem para outras; cada base tem **várias variantes com várias
evoluções**. (O "5" foi engano dele.)
Pergunta dele: o ideal seria uma classe por atributo? Recomendei que sim; **falta confirmar**:
Vigor (Guerreiro), Agilidade (Batedor), Mente (Estudioso), Presença (Líder). Atacante, Guardião, Curandeiro e Controlador
viram variantes. A Agilidade segue sem ser atributo de ataque (D29): o Batedor ataca com um dos outros três.
Ele perguntou por que não há Força (hoje está dentro do Vigor). Opções dadas: manter (sugestão), renomear Vigor para
Força, ou um 5º atributo com papel próprio (5 classes base; refaz as medições).
Ordem proposta, ainda sem aprovação: primeiro a estrutura e as bases; depois variantes e evoluções, uma base por vez.

## Depois
- 8e: módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 8g, 8h, 8i: levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- Confirmar uma classe base por atributo, acima.
- Suposições da rev. 24 que ele pode rever: armadura e proteção não somam na Resistência a Controle; inimigos não usam a proteção; dois efeitos contra o mesmo tipo não somam.
- O que fazer com as campanhas já começadas no 2d6 (decisão 6; antes da 8i). Ferimentos no d20 (decisão 7).
- Herdadas, sem conferir no claude.ai: atualizar o documento "Núcleo d20 coringa" (está na revisão 17); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção "Configuração de campanha" para o núcleo).
