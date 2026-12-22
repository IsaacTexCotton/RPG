# Núcleo d20: descanso e itens (tarefa 4 / 8d), desenho

Situação: **revisado por um revisor independente; ainda não pode virar regra** (ver "Pendências da revisão"). Nada mudou no `nucleo-d20.md` nem nas simulações.

## Para que serve

Dizer quantas lutas o herói aguenta por descanso e dar ao jogo itens clássicos (arma, armadura, poção) com efeitos muito variados, que o jogador sinta na mesa.

**Fora desta tarefa:** classes com poderes próprios (decidido; viram a próxima tarefa), o motor do app (8g) e módulos.
**Seria fracasso:** item que só muda número, ou herói equipado que nunca se sente mais forte.

## Decisões do Isaac

1. 4 lutas Normais por descanso longo.
2. Respiro generoso: devolve 75% da Vida e toda a Reserva.
3. Arma dá dano, armadura dá Defesa, poções têm efeitos; qualquer objeto pode ter efeitos.
4. Itens comuns e raros são trocados; o lendário é único e cresce.
5. O lendário desperta por feitos próprios dele.
6. Consumíveis: mochila com 3 lugares.
7. O equipamento do herói é prêmio: os encontros não sobem por causa dele.
8. Os inimigos crescem com o tempo usando itens; todo inimigo capaz de usar item usa.
9. O uso de itens depende da classe, dos atributos e das perícias.
10. Classes completas, desenhadas depois desta tarefa.

## Caminhos considerados

| Pergunta | Caminhos | Escolha e motivo |
|---|---|---|
| Recuperação entre lutas | respiro devolve 75% da Vida e toda a Reserva; 50% e toda; 50% e 25% | o primeiro: cada luta continua na dificuldade da tabela |
| Itens | grau com propriedades; todo item cresce; os dois | os dois: achado frequente e item único |
| Encontros | sempre sobem; nunca; só nas lutas importantes | nunca: o item é prêmio |

## Regras propostas

### Descanso
- Entre dois descansos longos há **3 respiros**. Cada um devolve **75% da Vida máxima e a Reserva inteira** (troca os 25% de Reserva de hoje). Continua no máximo um por cena.
- O descanso longo não muda: Vida e Reserva inteiras e 1 ponto de Determinação.
- O mestre planeja até **4 lutas Normais** por descanso longo.

### Itens
| Grau | Arma: soma ao Dano base dos ataques | Armadura: Defesa passiva | Efeitos | Perícia pedida |
|---|---|---|---|---|
| Comum | ⌈10% do Dano base⌉ | +1 | 0 | nenhuma |
| Raro | ⌈20%⌉ | +2 | 1 | 2 |
| Lendário | ⌈30%⌉ | +3 | até 3 | ver estados |

- Só a arma dá dano e só a armadura dá Defesa. A Defesa da armadura entra no teto de ±4. A arma não aumenta cura nem escudo.
- A perícia pedida é a de ataque (arma), a de defesa (armadura) ou a do tema do item (os outros).
- A arma é de Vigor, Mente ou Presença, e o dano extra só vale em ataques com esse atributo.
- Ativos ao mesmo tempo: arma, armadura e **3 itens de efeito**. A troca é no descanso.
- Por causa do arredondamento, no Tier 1 a arma comum e a rara dão o mesmo +1.

### Efeitos
- Efeito que mexe na luta é montado com os **blocos de habilidade** e custa Reserva (2 × Potência), como uma habilidade. Usar é a habilidade do turno. O item dá uma opção a mais, não mais combustível, e não ocupa Espaço.
- Efeito só de história não tem custo nem número.
- Efeito fora dos blocos (turno extra, por exemplo) só entra num módulo depois de medido.
- Famílias de exemplo: mover, perceber, controlar, proteger e curar, dobrar uma regra, social.

### Lendário
| Estado | Números | Efeitos | Perícia | Como chega |
|---|---|---|---|---|
| Adormecido | de raro | 1 | 2 | ao ser achado |
| Desperto | de lendário | 2 | 4 | um feito que o jogador conhece |
| Exaltado | de lendário | 3 | 4 | um segundo feito, maior |

Os feitos ficam no Livro de consequências.

### Consumíveis
- Mochila com **3 lugares**, um consumível em cada. Usar gasta a Ação e o item some.
- A poção de cura devolve **50% da Vida máxima** (bem mais que a habilidade de cura).
- Outros efeitos seguem os blocos, na Potência máxima do Tier, sem custo de Reserva.

### Inimigos equipados
Todo inimigo capaz de usar item usa (bicho sem mãos não usa). Arma e armadura dele não entram nos pontos do encontro.

| Tiers | Capanga e padrão | Elite | Chefe |
|---|---|---|---|
| 1 a 3 | comum | comum | comum |
| 4 a 6 | comum | raro | raro |
| 7 a 10 | raro | raro | lendário |

**Herói atrás** (medida só nos Tiers 4 a 10; nos Tiers 1 a 3, somar 1 acerta mais que somar 2): se o equipamento dos inimigos é 1 ou 2 graus melhor que o dele, some **2 pontos** ao encontro; 3 graus (nada contra lendário), **4 pontos**. Se a arma e a armadura do herói têm graus diferentes, vale o menor (suposição, não medida). O que o inimigo usa pode virar saque.

## O que já foi medido (rascunho, a refazer em `simulacao/tarefa4.py`)

Herói de referência, política única, 1500 a 4000 casos por célula. Poção usada com menos de 40% da Vida.

- **De pé após 1 / 3 / 4 / 6 lutas Normais** (Tiers 1 a 10): 83% a 86% / 57% a 60% / 47% a 50% / 0% a 1%. Com 2 testes arriscados antes de cada luta: 82% a 84% / 53% a 56% / 40% a 44% / 0%.
- **Determinação** no começo do ciclo 2, 1 ou 0 (4 lutas, 2 testes em cada): 39% a 43%, 36% a 39%, 30% a 36%.
- **Reserva:** o herói que ataca usa 2,0 a 3,8 habilidades por luta (critério: 2 a 4). O que só usa Controle chega a 5,1 contra o chefe, porque o Lento é barato.
- **Par de arma e armadura, 4 lutas, contra inimigo sem item:** comum 63% a 67%, raro 71% a 79%, lendário 86% a 88%. As poções abaixo também foram medidas contra inimigo sem item.
- **Os dois lados equipados, 4 lutas** (o caso comum contra quem usa item): comum 40% a 42% (Tiers 1 a 6), raro 34% a 36% (Tiers 7, 8 e 10); sem item de nenhum lado, 46% a 49%.
- **Mesmo grau dos dois lados** (Tiers 4, 7, 10): os grupos medidos ficam na faixa da tabela ou a 1 ponto dela.
- **Herói atrás com a regra acima** (12 encontros, Tiers 4, 5, 7, 10): 65% a 96% na faixa; no máximo 6% mais duros que a tabela.
- **Poções de cura, 4 lutas:** 1, 2 e 3 poções dão 65% a 67%, 78% a 79% e 88% a 89%.

## Problema achado, não resolvido aqui

Herói que **só ataca com o golpe básico** e gasta a Reserva em defesa, cura ou Controle vence duelos (57% a 93% contra 1 padrão), mas vence menos grupos do que a tabela promete: 26% a 55% contra 1 padrão + 2 capangas, um encontro Difícil (faixa de 50% a 75%). O número de 1% a 13% que estava aqui era erro do robô, que deixava os capangas vivos.

Proposta: registrar como achado aberto e resolver na tarefa das classes, que é onde esses heróis ganham poderes. O robô do teste é simples (nunca usa habilidade de ataque), então é o pior caso.

## Pendências da revisão (22/12/2026)

Três decisões do Isaac:
1. O que acontece quando o herói cai com 0 de Vida. Hoje não há regra, e com 4 lutas por descanso ele chega ao fim em menos da metade das vezes.
2. Com que equipamento o herói começa. Um herói recém-criado, sem item, contra um padrão com par comum vence perto da metade (pela tabela, o encontro é Mortal).
3. O que o inimigo leva além de arma e armadura, o que se pode tomar dele, e se o lendário é um só.

Correções a propor junto:
- Lendário não se perde num teste falho, e o requisito de Perícia não sobe ao despertar (no Tier 1 o teto é 3, e o lendário desperto pediria 4).
- O checklist "todo ganho de poder cobra um custo" precisa valer para arma e armadura.
- Item não conta como Truque permanente; Reserva ou Vida sacrificada por um Truque só volta no descanso longo.
- Descanso longo precisa de um freio; "um respiro por cena" precisa dizer o que é uma cena.
- Para o motor: item em campos fechados, com o código calculando os números, e limite de itens guardados (a ficha salva cabe em 256 KiB).
- Definir: Potência do efeito de item, Tier que dá o 10/20/30%, bônus antes do multiplicador, o que ocorre sem a Perícia, grau em encontro misto.

## Não medido

Efeitos de item, consumíveis que não curam, inimigos com grau diferente entre si, herói com arma e armadura de graus diferentes, perícia e atributo como requisito (são texto de regra).

## Fica com quem executar

- Provas em `simulacao/tarefa4.py` e linhas novas em `regras.py` (veja falhar primeiro), com a Determinação e os testes de risco.
- Critérios: 1, 3, 4 e 6 lutas; 2 a 4 habilidades por luta; mesmo grau mantém a faixa (folga de 3 pontos); herói atrás com no máximo 6% mais duro. Os demais números são relatados, sem passa ou falha.
- Texto no `nucleo-d20.md` (rev. 24), checklist anti-quebra, `README.md` das simulações, `CHANGELOG.md`, `plano.md` (8d feita; tarefa nova das classes), `decisoes.md` e `continuar.md`.
- `app/`, `testes/` e `docs/regras.md` não mudam.
