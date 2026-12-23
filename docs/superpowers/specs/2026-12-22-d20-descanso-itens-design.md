# Núcleo d20: descanso, itens e queda (tarefa 4 / 8d), desenho

Situação: **aprovado pelo Isaac em 22/12/2026 e implementado** (rev. 24 do núcleo). Depois da simulação ele decidiu mais duas coisas: o herói atrás soma 2 pontos também nos Tiers 1 a 3, e a meta de 2 a 4 habilidades por luta vale para quem ataca. Na revisão do texto, ele pediu o efeito de proteção contra um tipo de dano (+2 de Defesa; ver `nucleo-d20.md`, Tipos de dano e proteção). Os números que valem são os do `nucleo-d20.md`; os deste desenho são do rascunho.

## Para que serve

Dizer quantas lutas o herói aguenta por descanso, dar ao jogo itens clássicos (arma, armadura, poção) com efeitos variados e dizer o que acontece quando o herói cai.

**Fora desta tarefa:** classes com poderes próprios (a próxima), equipe com curandeiro (junto das classes), o motor do app (8g) e módulos.
**Seria fracasso:** item que só muda número, herói equipado que nunca se sente mais forte, ou queda sem consequência.

## Decisões do Isaac

1. 4 lutas Normais por descanso longo.
2. Respiro generoso: devolve 75% da Vida e toda a Reserva.
3. Arma dá dano, armadura dá Defesa, poções têm efeitos; qualquer objeto pode ter efeitos.
4. Itens comuns e raros são trocados; o lendário é único e cresce, despertando por feitos próprios dele.
5. Consumíveis: mochila com 3 lugares.
6. O equipamento do herói é prêmio: os encontros não sobem por causa dele.
7. Os inimigos crescem com o tempo usando itens; todo inimigo capaz de usar item usa.
8. O uso de itens depende da classe, dos atributos e das perícias.
9. Classes completas, desenhadas depois desta tarefa.
10. Última chance só depois do combate, com atributo e perícia, e consequências variadas (braço, sentidos, medo, traumas ou nenhuma).
11. Na queda, um último ato ou resistir com Vigor ou Presença.
12. Começo sem Tier 0.
13. A poção do inimigo conta nos pontos do encontro.

## Regras

Onde está **(proposta)**, a ideia foi minha; o Isaac aprovou junto com o desenho em 22/12/2026.

### Descanso
- Entre dois descansos longos há **3 respiros**. Cada um devolve **75% da Vida máxima e a Reserva inteira** (troca os 25% de Reserva de hoje). Um respiro cabe entre uma luta e a seguinte; cai a regra de um por cena **(proposta)**.
- O descanso longo não muda (Vida e Reserva inteiras e 1 de Determinação), mas cobra: cada relógio de perigo avança 1 e uma facção age, como no jogo de hoje **(proposta)**.
- Reserva ou Vida sacrificada num Truque só volta no descanso longo **(proposta)**.
- O mestre planeja até **4 lutas Normais** por descanso longo.

### Queda e última chance
- Com 0 de Vida o herói cai. Nada é rolado durante o combate; sozinho, o combate acaba ali.
- **Último ato:** no momento da queda, o jogador pode escolher uma ação que sai como sucesso crítico. Depois dela, o herói morre.
- **Resistir:** sem último ato, depois do combate o jogador rola d20 + **Vigor ou Presença** (à escolha) + perícia + bônus de Tier, contra a dificuldade Difícil do Tier. Sem Determinação **(proposta)**.
- O código sorteia onde pegou: **corpo, sentidos, mente ou laços**. O mestre narra a sequela dentro disso.

| Resultado | O que acontece |
|---|---|
| Falha crítica | morte |
| Falha | sequela permanente: −1 num atributo ligado à área, com um motivo na história **(proposta)** |
| Sucesso | sequela passageira: sai no próximo descanso longo **(proposta)** |
| Sucesso crítico | sem sequela |

- Quem sobrevive acorda com 1 de Vida **(proposta)**.

### Itens
| Grau | Arma: soma ao Dano base | Armadura: Defesa passiva | Efeitos | Perícia pedida |
|---|---|---|---|---|
| Comum | ⌈10%⌉ | +1 | 0 | nenhuma |
| Raro | ⌈20%⌉ | +2 | 1 | 2 |
| Lendário | ⌈30%⌉ | +3 | até 3 | 2 |

- A porcentagem é do Dano base de quem usa, somada antes dos multiplicadores. No Tier 1, comum e raro dão o mesmo +1.
- Só a arma dá dano e só a armadura dá Defesa. A Defesa da armadura entra no teto de ±4 e não reduz o déficit. A arma não aumenta cura nem escudo.
- A arma é de Vigor, Mente ou Presença, e o dano extra só vale em ataques com esse atributo.
- **O custo de arma e armadura é a limitação** (checklist anti-quebra): uma de cada, presa a um atributo, com Perícia pedida.
- A Perícia pedida é a de ataque (arma), a de defesa (armadura) ou a do tema do item. Sem ela, o item vale os números de comum e não tem efeitos **(proposta)**.
- Ativos ao mesmo tempo: arma, armadura e **3 itens de efeito**. Os efeitos da arma e da armadura não contam entre os 3. A troca é no descanso.

### Efeitos
- Efeito que mexe na luta é montado com os **blocos de habilidade** e custa Reserva (2 × Potência, até a Potência máxima do Tier). Usar é a habilidade do turno. Não ocupa Espaço.
- Efeito só de história não tem custo nem número, e **não vale como Truque**.
- Efeito fora dos blocos (turno extra, por exemplo) só entra num módulo depois de medido.
- Famílias de exemplo: mover, perceber, controlar, proteger e curar, dobrar uma regra, social.

### Lendário
Tem nome, e é único. **Um teste falho nunca o tira do herói.**

| Estado | Números | Efeitos | Como chega |
|---|---|---|---|
| Adormecido | de raro | 1 | ao ser achado |
| Desperto | de lendário | 2 | um feito que o jogador conhece |
| Exaltado | de lendário | 3 | um segundo feito, maior |

A Perícia pedida é 2 nos três estados. Os feitos ficam no Livro de consequências.

### Consumíveis
- Mochila com **3 lugares**, um consumível em cada. Usar gasta a Ação e o item some.
- A poção de cura devolve **50% da Vida máxima**.
- Outros efeitos seguem os blocos, na Potência máxima do Tier, sem custo de Reserva.

### Começo do herói
- Arma e armadura do grau do padrão do Tier (comum no Tier 1) e **1 poção de cura**.
- Sem inimigos de Tier 0. As primeiras lutas de um herói novo são de capangas **(proposta)**; a regra do herói abaixo do teto já manda montar lutas mais leves.

### Inimigos equipados
Todo inimigo capaz de usar item usa arma, armadura e poção (bicho sem mãos não usa). Outros efeitos de item no inimigo esperam medição.

| Tiers | Capanga e padrão | Elite | Chefe |
|---|---|---|---|
| 1 a 3 | comum | comum | comum |
| 4 a 6 | comum | raro | raro |
| 7 a 10 | raro | raro | lendário se tiver nome; senão, raro |

- Arma e armadura do inimigo **não** entram nos pontos do encontro.
- **Cada inimigo com poção soma 3 pontos.** Capanga não leva poção **(proposta)**.
- **Herói atrás:** se o equipamento dos inimigos é 1 ou 2 graus melhor que o dele, some 2 pontos; 3 graus, 4 pontos, em todos os Tiers (o desenho aprovado somava 1 nos Tiers 1 a 3). Vale o grau mais alto entre os inimigos e o mais baixo entre a arma e a armadura do herói **(proposta, não medida)**.
- **Saque (proposta, não contestada):** o que o inimigo carregava pode ser do herói, inclusive a poção que ele não bebeu. O código rola o que aparece.

## O que você aprova sabendo

- **Com os dois lados equipados, o herói fica de pé após 4 lutas em 34% a 42%** dos casos (sem poção do herói). A conta que levou às 4 lutas dava perto de 50%, sem item. Poções do herói sobem esse número.
- **Bicho sem item é bem mais fácil que gente equipada:** com par raro, 71% a 79% contra 34% a 36% em 4 lutas.
- **O começo ainda é duro:** com par comum e 1 poção, o herói recém-criado vence 83% da primeira luta contra um padrão e 20% de 4 seguidas.

## O que já foi medido (rascunho, a refazer em `simulacao/tarefa4.py`)

Herói de referência, política única, 1500 a 8000 casos por célula. Poção usada com menos de 40% da Vida.

- **De pé após 1 / 3 / 4 / 6 lutas Normais, sem item** (Tiers 1 a 10): 83% a 86% / 57% a 60% / 47% a 50% / 0% a 1%. Com 2 testes arriscados antes de cada luta: 82% a 84% / 53% a 56% / 40% a 44% / 0%.
- **Determinação** no começo do ciclo 2, 1 ou 0 (4 lutas, 2 testes em cada): 39% a 43%, 36% a 39%, 30% a 36%.
- **Reserva:** o herói que ataca usa 2,0 a 3,8 habilidades por luta. O que só usa Controle chega a 5,1 contra o chefe.
- **Só o herói com par, 4 lutas:** comum 63% a 67%, raro 71% a 79%, lendário 86% a 88%. Poções de cura com o herói **sem** arma e armadura (1, 2, 3 poções): 65% a 67%, 78% a 79%, 88% a 89%.
- **Os dois lados com par, 4 lutas:** comum 40% a 42% (Tiers 1 a 6), raro 34% a 36% (Tiers 7, 8 e 10).
- **Mesmo grau dos dois lados** (Tiers 4, 7, 10): os grupos ficam na faixa da tabela ou a 1 ponto dela.
- **Herói atrás** (12 encontros, Tiers 4, 5, 7, 10, somando 2 ou 4): 65% a 96% na faixa; no máximo 6% mais duros.
- **Inimigo com 1 poção** (Tiers 1, 4, 7, 10; 1 luta): padrão 61% a 65% (+3 = Difícil), chefe 39% a 41% (Mortal), elite 24% a 34% (Mortal), padrão + 2 capangas 42% a 48% (Mortal). Os quatro caem na faixa que o +3 prevê.
- **Começo** (1ª luta / 4 lutas contra 1 padrão equipado): Tier 1, nada 48% / 4%, par 61% / 12%, par + 1 poção 83% / 20%. Tier 7: 57% / 8%, 78% / 36%, 91% / 49%.
- **Última chance** (conta exata, Tiers 1 a 10):

| Herói | Morre | Permanente | Passageira | Sem sequela |
|---|---|---|---|---|
| Sem atributo nem perícia | 35% a 55% | 40% a 45% | até 15% | até 5% |
| Típico | 15% a 20% | 45% | 30% a 35% | 5% |
| No teto | 5% | 40% a 45% | 45% a 50% | 5% |

## Achado aberto

Herói que **só ataca com o golpe básico** e gasta a Reserva em defesa, cura ou Controle vence duelos (57% a 93% contra 1 padrão), mas vence menos grupos do que a tabela promete: 26% a 55% contra 1 padrão + 2 capangas (faixa de 50% a 75%). Fica para a tarefa das classes. O robô do teste é simples (nunca usa habilidade de ataque), então é o pior caso.

## Não medido

Efeitos de item, consumíveis que não curam, poção em mais de um inimigo, inimigos com grau diferente entre si, herói com arma e armadura de graus diferentes, último ato, sequelas acumuladas em muitas lutas, perícia e atributo como requisito.

## Fica com quem executar

- Provas em `simulacao/tarefa4.py` e linhas novas em `regras.py` (veja falhar primeiro), com a Determinação, os testes de risco e a última chance.
- Critérios: 1, 3, 4 e 6 lutas; 2 a 4 habilidades por luta; mesmo grau mantém a faixa (folga de 3 pontos); herói atrás com no máximo 6% mais duro; cada inimigo com poção cai na faixa dos pontos com +3. Os demais números são relatados, sem passa ou falha.
- Para o motor (8g): item em campos fechados, com o código calculando os números, e limite de itens guardados (a ficha salva cabe em 256 KiB).
- Texto no `nucleo-d20.md` (rev. 24), checklist anti-quebra, `README.md` das simulações, `CHANGELOG.md`, `plano.md` (8d feita; tarefa nova das classes), `decisoes.md` e `continuar.md`.
- `app/`, `testes/` e `docs/regras.md` não mudam.
