# Mesa de RPG: vocabulário

Os termos do jogo, o que significam e onde ficam no estado da campanha (`S`, montado em `app/engine.js`).
As regras completas estão em `docs/regras.md`; este arquivo é só o vocabulário.

## Jogo

**Mestre**: o Claude narrando. Recebe o resultado dos dados, nunca rola de cabeça.
_Evitar_: IA, narrador (quando se fala do papel no jogo)

**Herói**: o personagem do jogador. Em `S.hero`.
_Evitar_: personagem (sozinho, pode ser NPC), jogador (é a pessoa)

**Teste**: em campanha d20, d20 + atributo contra a **Dificuldade** (`DIFFICULTY`); em campanha 2d6, 2d6 + atributo (10+ sucesso pleno, 7 a 9 com custo, 6 ou menos falha). Graus em `docs/regras.md`.
_Evitar_: rolagem (rolagem também é dado solto e oráculo)

**Risco**: controlado, arriscado ou desesperado, declarado pelo mestre antes do dado junto com a consequência. Tabela em `RISKS`.

**Consequência**: o dano declarado antes do dado (complicação, vida, ferimento, relógio, item, captura) e aplicado pelo código. Tipos em `HARMS`.
_Evitar_: dano (dano é só a perda de vida)

**Determinação**: pontos que sobem um teste em um nível depois do dado. Em `S.hero.det` e `S.hero.detMax`.

**Ferimento**: tira 1 de um atributo enquanto aberto; leve sai no descanso, grave exige tratamento. Em `S.hero.wounds`.

**Sequela**: perda permanente de 1 ponto num atributo, com motivo. Em `S.hero.sequels`.

**Última chance**: o dado da campanha, sem atributo, quando a vida zera; o resultado segue a letalidade. Textos em `LAST_TXT`.

**Descanso**: recupera vida, Determinação, ferimentos leves e poder; em troca, os relógios avançam.

**Herói por dentro**: o que importa, o que teme perder e o que quer no fim. Em `S.inner` (`matters`, `fears`, `wants`).

**Limites**: o que não aparece no jogo ou só acontece fora de cena. Em `S.veils`.

## Mundo e memória

**Relógio**: barra de 2 a 12 segmentos que avança com o tempo ou a falha; completo, a consequência acontece. Em `S.clocks`.
_Evitar_: contador, timer

**Fio**: assunto aberto da história que ainda vai voltar. Em `S.diary.threads`.
_Evitar_: pendência, gancho

**Fato**: algo que aconteceu e não pode ser esquecido. Em `S.diary.facts`. **Fato do motor** é o que o próprio jogo registra (missão cumprida ou falhada, marco, sequela, perda grave, relógio completo, última chance, morte): nunca é cortado nem descartado (D16).

**NPC**: pessoa do mundo, com nota, desejo e olhar sobre o herói. Em `S.diary.npcs`.

**Lembrança**: o que o herói fez a um NPC (promessa, dívida, ofensa, favor), com o turno. Só cresce (D17). Em `memory` de cada NPC.

**Missão**: objetivo com recompensa, consequência de falhar e prazo opcional num relógio. Em `S.hero.missions`.

**Resumo**: o texto que substitui o log antigo para o documento caber em 256 KiB. Em `S.diary.summary`.

**Segredos do mestre**: anotações que a tela nunca mostra. Em `S.secrets`.

**Oráculo**: pergunta de sim ou não ao mundo, respondida com 1d20 (1d6 em campanha 2d6).

**Registro da sessão**: contagem de jogadas, testes e erros, com nota e frase do jogador, fora da campanha (`data/users/<id>/registro`).

## Campanha

**Campanha**: um mundo e seu herói, salvos no banco do artefato (D6). Formato `v: 2` (D13).

**Sessão Zero**: a abertura, em que o jogador escolhe o mundo, os módulos e responde o herói por dentro.

**Módulo**: uma escolha de regras da Sessão Zero: letalidade (`LETHALITY`), poder (`POWER`) ou progressão (`PROGRESSION`). Em `S.rules`.
_Evitar_: modo, configuração

**Marco**: o fechamento de um arco, que dá uma melhoria no módulo de progressão por marcos.

**Núcleo**: as regras fixas, iguais em toda campanha (teste, risco, ferimentos, última chance). A Determinação vale em toda campanha com as regras da etapa 2; uma campanha antiga que ainda não aplicou as regras novas joga sem ela.
_Evitar_: núcleo d20 (é o estudo em `docs/nucleo-d20/`; do d20, o jogo só tem a etapa 1, D43)

**Tier**: escala de poder do estudo d20 (1 a 10). Não existe no jogo atual.
