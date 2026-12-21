# Núcleo d20 coringa

> Exportado do documento "Núcleo d20 coringa" do claude.ai (revisão 17) em 21/12/2026 e corrigido aqui nas **revisões 18 a 21** (ver "Registro de revisões" no fim). A versão deste arquivo vale como referência no repositório; o documento ao vivo do claude.ai ainda está na revisão 17 e precisa ser atualizado pelo Isaac. Os números vêm de `simulacao/` (`base.py`, `turnos.py`, `tarefa1.py`, `tarefa2.py`, `tarefa3.py`).

## Visão geral e princípios

O núcleo é um conjunto fixo de regras d20 que não muda entre campanhas; cada cenário entra por um módulo de uma página, sem alterar o núcleo.

**Três camadas**

1. **Núcleo:** as regras deste documento. Não se altera durante a campanha.
2. **Módulo:** a ficha do cenário (energia, faixa de tiers, habilidades permitidas, regras do mundo).
3. **Campanha:** o estado vivo (personagens, Livro de consequências, resumo da história).

**Cinco princípios**

- **Números explícitos.** O mestre consulta tabelas, não improvisa conta.
- **Escala por tiers.** O poder cresce em degraus com regra de diferença, não em números sem teto.
- **Todo poder tem custo e limite.** Energia, espaços de habilidade e limitações impedem o acúmulo.
- **Recompensa frequente, avanço grande raro.** Algo melhora a cada sessão; o salto de tier é um evento.
- **Nada se esquece.** Decisões e promessas ficam registradas e voltam como consequência.

## Teste básico

Toda ação incerta se resolve com uma rolagem: d20 + Atributo + Perícia + Bônus de Tier, contra uma Dificuldade.

**Fórmulas**

- **Bônus de Tier** = Tier − 1.
- **Atributo** e **Perícia** vão de 0 a +5 (o teto depende do Tier, ver Progressão).
- **Dificuldade de um desafio** = Dificuldade Normal do Tier do desafio (tabela abaixo) + Ajuste.
- **Defesa passiva** de um personagem ou criatura = 10 + Atributo defensivo + Perícia + Bônus de Tier. Quem ataca faz uma só rolagem contra esse número; o defensor não rola.

| Ajuste | Valor | Quando usar |
|---|---|---|
| Fácil | −5 | Circunstância favorável, tarefa simples para o Tier |
| Normal | 0 | Desafio padrão do Tier |
| Difícil | +5 | Pressão, pouco tempo, ambiente hostil |
| Extremo | +10 | No limite do que o Tier consegue |

**Dificuldade Normal por Tier** (um personagem típico do mesmo Tier passa em cerca de 65% das vezes; no Difícil, 40%; no Extremo, 15%)

| Tier | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Dificuldade Normal | 12 | 15 | 17 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |

**Graus de resultado**

| Resultado | Grau |
|---|---|
| Total ≥ Dificuldade + 10 | Sucesso crítico |
| Total ≥ Dificuldade | Sucesso |
| Total < Dificuldade | Falha |
| Total ≤ Dificuldade − 10 | Falha crítica |

Um 20 natural sobe o grau em um nível; um 1 natural desce em um nível (nunca acima de sucesso crítico nem abaixo de falha crítica).

**Vantagem e desvantagem:** role 2d20 e use o maior (vantagem) ou o menor (desvantagem). Não acumulam: no máximo uma de cada, e uma anula a outra.

**Iniciativa e arredondamento.** Em combate, cada um rola d20 + Agilidade. Age primeiro quem tem o maior total, e o empate vai para quem tem mais Agilidade. Toda conta de dano ou cura arredonda para cima.

**Turno e ação.** Uma rodada é a vez de cada participante, na ordem da iniciativa. No seu turno, o personagem tem:

- **1 Ação:** atacar, usar uma habilidade (só uma por turno), fazer um teste de Perícia, ajudar alguém ou preparar algo. Uma habilidade com a limitação Preparo gasta a Ação do turno anterior.
- **1 Movimento:** até 10 m, ou o que a habilidade de Movimento der. Não vira Ação e não se guarda para o turno seguinte.
- **Ações livres:** falar uma frase, soltar ou sacar um objeto, um gesto simples. O mestre recusa o que for uma Ação disfarçada.
- **Não há reações.** A Defesa passiva é a reação de quem é atacado.

Toda duração em "turnos" conta os turnos de quem sofre o efeito (ver Controle e condições); o escudo conta o turno de quem o criou.

**Valor de +1.** Contra um alvo cuja Defesa passiva está 9 acima do bônus de ataque (o caso típico do mesmo Tier), cada +1 no d20 soma 5 pontos percentuais de acerto e 5 de crítico, ou seja, cerca de 14% a mais de dano esperado. Um bônus de +5 dá +71%; de +8, +107%. Por isso bônus não se acumulam livremente (regra abaixo).

| Bônus no teste | −4 | −2 | 0 | +1 | +2 | +4 | +5 | +8 |
|---|---|---|---|---|---|---|---|---|
| Acerta / crítico | 40% / 5% | 50% / 5% | 60% / 10% | 65% / 15% | 70% / 20% | 80% / 30% | 85% / 35% | 95% / 50% |
| Dano esperado (0 = 100%) | 64% | 79% | 100% | 114% | 129% | 157% | 171% | 207% |

**Empilhamento de bônus.**

1. Bônus da mesma fonte não se repetem: vale o maior.
2. Bônus e penalidades circunstanciais (Precisão, condições que mudam o ataque ou a Defesa, itens, terreno) somam, e o total por teste fica **entre −4 e +4**.
3. O **Truque** (+5 do lado de Tier menor) fica fora desse teto, porque as tabelas de diferença de Tier foram calibradas com ele.
4. Vantagem e desvantagem não somam com bônus: seguem a regra própria (uma de cada, e uma anula a outra). O Esgotamento conta como desvantagem.
5. Sem o teto, atordoar o alvo (+4 na Defesa dele) e usar Precisão (+2) dava 56% a 58% de vitória contra quem só ataca; com o teto, 51% a 53%.

**Efeito dos graus**

- **Sucesso crítico:** o efeito dobra (dano ×2, ou um benefício extra à escolha do mestre).
- **Sucesso:** a ação funciona como descrito.
- **Falha:** a ação não funciona e o mestre impõe um custo ou complicação leve.
- **Falha crítica:** a ação falha e o mestre impõe uma consequência séria, registrada no Livro de consequências.

## Tiers de poder

O Tier (1 a 10) mede a escala do que um personagem consegue afetar, e uma regra de diferença impede que um Tier baixo vença um Tier muito alto só com número.

| Tier | Alcance típico do efeito | Dano base por golpe | Vida base |
|---|---|---|---|
| 1 | Uma pessoa | 5 | 25 |
| 2 | Um grupo pequeno | 6 | 35 |
| 3 | Uma construção | 7 | 46 |
| 4 | Um quarteirão | 9 | 66 |
| 5 | Um bairro | 12 | 87 |
| 6 | Uma cidade | 17 | 123 |
| 7 | Uma região | 24 | 174 |
| 8 | Um país | 33 | 239 |
| 9 | Um continente | 46 | 332 |
| 10 | Um mundo inteiro | 65 | 469 |

**Fórmulas:** o Dano base cresce 20% por Tier até o Tier 4 e 40% por Tier a partir do Tier 5, como na tabela; a partir do Tier 4 a Potência máxima pára de subir, e a curva mais forte compensa isso. Vida = Vida base da tabela + 2 × Vigor. A Vida base é 3,2 × (Dano base × Multiplicador da Potência máxima do Tier) + 1, arredondada: um personagem aguenta cerca de 3 golpes da habilidade mais forte de um igual. Se o multiplicador mudar, a Vida base se recalcula (foi o que a revisão 18 fez). O módulo escolhe em que faixa de Tiers o cenário existe (por exemplo, só os Tiers 1 a 3, ou só os 6 a 10).

**Regra de diferença de Tier**

| Diferença entre atacante e alvo | Efeito para o lado de Tier menor | Chance de vencer em combate direto |
|---|---|---|
| 0 | Normal | Cerca de 50% |
| 1 | Normal nas regras; o Tier maior tem +1 de bônus, mais dano e mais Vida | 3% a 5% sem Truque, 20% a 30% com 1 Truque, 45% a 55% com 2 (medido na rev. 18: 3% a 4%, 24% a 29% e 47% a 51%; exceção: Tier 3 contra 4, com 2%, 17% e 41%) |
| 2 | Desvantagem nos ataques e dano pela metade (mínimo 1) | 0% sem Truque; 0% a 1% com 1; até 6% com 2 Truques |
| 3 ou mais | Ataques e testes opostos falham sozinhos e não causam dano | 0%; só se vence mudando a situação |

**Truques.** Cada Truque dá +5 no teste do lado de Tier menor e reduz em 1 a diferença usada na tabela acima (só para desvantagem, dano pela metade e bloqueio). O mestre aceita como Truque: usar o terreno, um plano preparado, uma regra do mundo do módulo, ou um sacrifício real (gastar toda a Reserva de energia ou perder metade da Vida). O máximo é 2 Truques por confronto, e cada Truque só vale uma vez.

**Exemplo.** Um Tier 1 contra um Tier 2 vence 3% das vezes sem Truques, 24% com um Truque e 48% com dois. Contra um Tier 4 (diferença 3), nem dois Truques resolvem no combate direto. A vitória exige mudar a situação: fugir, selar o inimigo, convencê-lo ou usar uma regra do mundo definida no módulo.

## Reserva de energia

Todo poder especial gasta de uma única reserva, que cada módulo renomeia e descreve; o núcleo só fixa os números.

- **Reserva máxima** = 6 × Potência máxima do Tier + Atributo de Energia (o atributo que o módulo indicar). Com Atributo 2, isso dá 14 no Tier 1, 20 no Tier 2, 26 no Tier 3 e 32 do Tier 4 em diante, o bastante para cerca de 3 usos da habilidade mais forte por luta. **Valor da energia:** em qualquer Potência, cada ponto gasto rende +0,125 × Dano base de dano a mais que o ataque básico. Por isso nenhuma Potência é a escolha óbvia só por eficiência, e gastar a energia toda cedo (maior Potência que ela paga) vence só 50% a 54% contra usar apenas a Potência máxima.
- **Custo de uma habilidade** = 2 × Potência da habilidade, ajustado por aprimoramentos e limitações (mínimo 1).
- **Ataques e ações comuns** (sem habilidade) não gastam energia.

**Recuperação**

| Descanso | Recupera |
|---|---|
| Respiro (alguns minutos, uma vez por cena) | 25% da Reserva máxima |
| Descanso longo (noite ou equivalente) | Reserva e Vida por inteiro |

O módulo pode trocar essa tabela (por exemplo, a energia só volta com uma condição do mundo), desde que a recuperação continue limitada.

**Esgotamento.** Com a Reserva em 0, o personagem tem desvantagem em todos os testes de ataque e de habilidade (a Defesa passiva não muda). Quem não gasta o último ponto de energia nunca cai nisso.

- **Pagar com Vida** (só se o módulo permitir): cada ponto de energia que falta custa ⌈10% do Dano base⌉ de Vida. Não pode deixar a Vida abaixo de 1, e cada uso vai para o Livro de consequências.
- Uma habilidade de Potência máxima paga só com Vida custa de 14% a 22% da Vida em qualquer Tier.
- Medição: quem paga com Vida vence 34% a 37% contra quem só ataca, porque a desvantagem do Esgotamento pesa mais que a Vida; é uma saída de emergência, não uma estratégia. Quem começa a luta com Reserva 0 vence 3% a 7% contra quem tem a Reserva cheia.

## Habilidades por blocos

Toda habilidade é montada com um efeito, uma Potência de 1 a 5, aprimoramentos opcionais e limitações opcionais; assim qualquer poder de qualquer cenário cabe nas mesmas regras.

**Limites por personagem**

- **Espaços de habilidade** = 3 + Tier. Trocar uma habilidade exige um descanso longo.
- **Potência máxima** = menor valor entre 5 e (Tier + 1).

**Efeitos base** (Dano base e Vida vêm da tabela de Tiers)

| Efeito | O que faz | Fórmula |
|---|---|---|
| Ataque | Causa dano | Dano base × Multiplicador de Potência |
| Defesa | Escudo que absorve dano | 1,5 × o dano do Ataque da mesma Potência. O escudo some **no início do próximo turno de quem o criou**; o que não foi absorvido até lá se perde, e o dano que passa do escudo vai para a Vida. Um escudo novo substitui o anterior |
| Movimento | Desloca ou dá acesso a um tipo de movimento | 10 m × Potência extras, ou um modo especial |
| Controle | Impõe uma condição da lista (Lento, Desorientado, Preso, Atordoado) | A Potência mínima, a duração e o teste do alvo estão em "Controle e condições" |
| Utilidade | Efeito narrativo limitado (detectar, ocultar, curar) | Potência define alcance e duração; cura = ⌈Dano base × Potência ÷ 3⌉ (ver Cura) |

**Multiplicador de Potência** = 1 + 0,25 × Potência. Potência 1 = ×1,25; 2 = ×1,50; 3 = ×1,75; 4 = ×2,00; 5 = ×2,25. O ataque básico é ×1,00 e não gasta energia, então toda habilidade de ataque, mesmo de Potência 1, causa mais dano que ele (de 25% a 40% mais, já arredondado para cima).

**Aprimoramentos** (cada um soma +1 ao custo, exceto a Precisão)

| Aprimoramento | Efeito |
|---|---|
| Área | Atinge todos num raio curto; o dano cai pela metade |
| Alcance | Dobra o alcance |
| Duração | Dobra a duração, sem passar do teto de duração das condições |
| Precisão | +2 no teste de acerto; soma **+2** ao custo e só vale uma vez por habilidade |
| Efeito extra | Se o ataque acertar, o alvo fica Lento por 1 turno, sem teste |

**Limitações** (cada uma subtrai 1 do custo, que nunca cai abaixo de 1)

| Limitação | Exige |
|---|---|
| Preparo | Uma rodada inteira de preparação antes de usar |
| Condição | Só funciona em uma circunstância clara |
| Custo real | Paga também com Vida ou com outro recurso |
| Juramento | Uma regra pessoal; quebrá-la tira a habilidade até a próxima cena importante |
| Uso único | Só uma vez por cena |

**Regras de uso**

- Uma habilidade tem no máximo 2 aprimoramentos e 2 limitações.
- A limitação precisa ser real e aplicada pelo mestre. Se ela nunca atrapalha, ela não conta.
- O teto de ±4 nos bônus circunstanciais vale para a soma de tudo que a habilidade, as condições e os itens derem no mesmo teste.
- Habilidades novas nascem do que o módulo permite; o mestre recusa efeitos fora da lista do módulo.

### Controle e condições

Controle é sempre um teste do alvo, nunca um efeito automático.

- **Condições da lista** (o módulo pode renomear, mas não mudar números ou criar outras):

| Condição | Potência mínima | Efeito no alvo | Dura (turnos do alvo) |
|---|---|---|---|
| Lento | 1 | −2 nos ataques e −2 na Defesa passiva; metade do movimento | 3 |
| Desorientado | 2 | Desvantagem nos ataques | 3 |
| Preso | 3 | Não se move; −2 nos ataques e −3 na Defesa passiva | 3 |
| Atordoado | 5 | Perde a Ação; −4 na Defesa passiva | 2 |

- **Teste do alvo.** O alvo rola d20 + Resistência, onde Resistência = Defesa passiva − 10 (Atributo defensivo + Perícia + Bônus de Tier). A Dificuldade é a Dificuldade Normal do Tier de quem usa o Controle + Potência usada + 1. Um 20 natural resiste sempre; um 1 natural nunca resiste. Se o alvo passa, nada acontece e a energia está gasta.
- **Teto de duração.** Nenhuma condição dura mais de 3 turnos do alvo, e a que tira a Ação dura no máximo 2. O aprimoramento Duração não passa disso. A contagem começa no próximo turno do alvo e a condição acaba no fim do último turno.
- **Imunidade.** Depois que uma condição acaba, o alvo fica imune a ela até o fim da cena. Uma condição que já está no alvo não é imposta de novo.
- **Potência acima do mínimo** só aumenta a Dificuldade em 1 por ponto e o custo em 2 por ponto: não muda o efeito.
- **Diferença de Tier.** Contra alvo de Tier 3 ou mais acima, o Controle falha sozinho; com 2 de diferença, o alvo resiste com vantagem.

Medições (6000 lutas por célula, 1 contra 1, quem usa o Controle e depois ataca contra quem só ataca; melhor política entre tentar 1 ou 2 vezes):

| Condição (Potência mínima) | Tier 1 | Tier 2 | Tier 4 | Tier 7 | Tier 10 |
|---|---|---|---|---|---|
| Lento (1) | 50,0% | 51,5% | 51,9% | 50,6% | 52,6% |
| Desorientado (2) | 44,7% | 47,2% | 48,0% | 45,5% | 45,8% |
| Preso (3) | — | 49,4% | 52,8% | 50,2% | 51,1% |
| Atordoado (5) | — | — | 52,5% | 51,6% | 50,7% |

Nenhuma passa de 55% (o maior valor em 8 sementes foi 53,1%), e nenhuma Potência acima do mínimo passa de 55% (maior: 54,1%, dentro do erro de amostragem de cerca de ±1 ponto). Chance de o Controle pegar entre iguais (Tiers 4, 7 e 10): Lento 50% a 55%, Desorientado 55% a 60%, Preso 60% a 65%, Atordoado 70% a 75%: quanto mais cara a condição, mais segura. Com o conjurador 1 Tier abaixo: 45%, 50%, 55% e 65%; com 2 abaixo (alvo com vantagem): 16%, 20%, 25% e 36%. Em grupo, no jogo solo, o Controle vale ainda menos para o herói (no máximo +5,5 pontos; ver Criaturas e encontros).

### Cura

- **Cura = ⌈Dano base × Potência ÷ 3⌉**, gasta a Ação, não passa da Vida máxima e não levanta quem chegou a 0 (isso é regra do módulo). Diferente do ataque, a cura não tem um "básico grátis" para comparar; por isso ela é proporcional à Potência (mesmo rendimento por ponto de energia em qualquer Potência) e não ao Multiplicador. Com o Multiplicador, a cura de Potência 1 rendia demais (74% a 78% de vitória nos Tiers 4 e 10; `tarefa2.py` refaz essa conta).
- A cura de Potência máxima é menor que o golpe forte do inimigo em todos os Tiers (por exemplo, 15 contra 21 no Tier 4 e 109 contra 147 no Tier 10).
- Quem cura (a melhor de três políticas) contra quem só ataca: Potência máxima 41,8% (Tier 1), 43,0% (Tier 2), 51,0% (Tier 4), 51,6% (Tier 7) e 49,8% (Tier 10); o maior valor em 8 sementes foi 51,9%. Cura de Potência 1 rende só 16% a 27%: vale a Potência máxima. Nos Tiers 1 e 2 a cura é mais fraca por causa do arredondamento do Dano base 5 e 6.

## Criação e progressão

O personagem melhora em dois ritmos: um ganho pequeno a cada sessão e um salto de Tier raro e dramático.

**Criação**

- **Atributos:** Vigor, Agilidade, Mente e Presença. Distribua 8 pontos, com no máximo +3 em cada. O módulo indica qual deles alimenta a Reserva de energia.
- **Perícias:** a lista vem do módulo. Distribua 6 pontos, com no máximo +2 em cada.
- **Habilidades:** 3 habilidades de Potência até 2, montadas pelas regras de blocos.
- **Tier inicial:** o que o módulo definir (normalmente 1).

**Criação em Tier superior.** Se a campanha começa no Tier N maior que 1, o personagem recebe 30 × (N − 1) PE para gastar na criação. Valem os tetos de Atributo e Perícia, os Espaços de habilidade e a Potência máxima do Tier; Vida e Reserva saem das tabelas.

**Ritmo curto: Pontos de Evolução (PE)**

Cada sessão dá 3 PE, mais 1 PE por objetivo pessoal cumprido, com máximo de 5 PE por sessão.

| Compra | Custo |
|---|---|
| Atributo +1 | 4 PE |
| Perícia +1 | 2 PE |
| Nova habilidade (se houver espaço) | 3 PE |
| Potência +1 em uma habilidade | 3 PE |

O teto de Atributo e de Perícia é o menor valor entre 5 e (2 + Tier).

**O PE da sessão nunca passa do que ainda dá para comprar.** Se o personagem tem menos PE compráveis do que o ganho da sessão, a sessão dá só o que falta (pode ser 0). Isso só aparece nos Tiers altos, onde as compras acabam: com 4 PE por sessão, começando no Tier 1, restam 22 PE para comprar no Tier 9 e 15 no Tier 10 (32 PE ganhos por Tier). O avanço de Tier não depende disso: ele fecha por 8 sessões. Nas sessões sem PE, o mestre dá a recompensa em outra forma (item, aliado, domínio, segredo; ver tarefa 4). O teto de Atributo e Perícia **não sobe** acima de 5: subir para 6 e 7 absorveria os PE, mas o herói passaria a vencer 95% a 99% contra o típico do mesmo Tier.

**Ritmo longo: avanço de Tier**

O personagem sobe de Tier quando cumpre as três condições:

1. Gastou pelo menos 30 PE no Tier atual **ou** jogou 8 sessões nele, o que vier primeiro. (O "ou" existe porque, nos Tiers altos, o que há para comprar acaba: sem ele o avanço do Tier 9 ao 10 travava.)
2. Cumpriu o **Marco de avanço** que o módulo define para aquele Tier (uma prova, um treino, uma evolução ligada à história). O jogador conhece a condição com antecedência.
3. O mestre narra a cena de avanço como o ponto alto da sessão.

**Ao avançar**

- Vida, Reserva, Espaços de habilidade e Potência máxima são recalculados pelas fórmulas.
- O personagem pode trocar até 2 habilidades.
- Ganha 1 Habilidade de Assinatura gratuita, com Potência máxima e uma limitação obrigatória que o jogador escolhe. Regras da Assinatura:
  - O personagem tem **uma por vez**: ao avançar, ele a refaz (a nova substitui a anterior, com a Potência máxima do novo Tier).
  - Ela **não ocupa Espaço de habilidade** e não custa PE; a limitação obrigatória é o preço disso e **não dá desconto de custo**.
  - Medição (Potência máxima, Uso único, sem desconto, contra quem não a tem): 50,5% a 51,2% nos Tiers 1, 2, 4 e 10. Com o desconto de −1 no custo, o Tier 1 sobe para 55% (55,0% a 55,8% em 8 sementes), no limite.

## Criaturas e encontros (jogo solo)

O herói luta sozinho contra grupos; o orçamento de ameaça diz quantos inimigos cabem numa luta para ela sair Fácil, Normal ou Difícil. Os números vêm de `simulacao/tarefa3.py`.

**Herói de referência.** As criaturas são calibradas contra o herói **montado ao máximo**: Atributo e Perícia de ataque e de defesa no teto do Tier (o menor valor entre 5 e 2 + Tier); Vida e Reserva como as de qualquer personagem. Escolha do Isaac (21/12/2026, D27). Motivo: chegar ao teto custa 28 PE até o Tier 3 (de 90 ganhos), o teto não sobe depois disso, e nos Tiers 9 e 10 as compras acabam, então todo herói termina nele. Contra uma criatura padrão do mesmo Tier, ele vence 83% a 87% em todos os Tiers; o personagem típico das simulações antigas vence 15% a 51%.

**Criatura padrão** = o herói de referência do mesmo Tier com **ataque −2 e Defesa −3**, com as mesmas habilidades (Potência máxima do Tier) e a mesma Vida e Reserva. Nos Tiers 5 a 10 ela é igual ao personagem típico.

| Tier | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Herói de referência: bônus de ataque / Defesa passiva | +6 / 16 | +9 / 19 | +12 / 22 | +13 / 23 | +14 / 24 | +15 / 25 | +16 / 26 | +17 / 27 | +18 / 28 | +19 / 29 |
| Criatura padrão: bônus de ataque / Defesa passiva | +4 / 13 | +7 / 16 | +10 / 19 | +11 / 20 | +12 / 21 | +13 / 22 | +14 / 23 | +15 / 24 | +16 / 25 | +17 / 26 |
| Vida (padrão) | 29 | 39 | 50 | 70 | 91 | 127 | 178 | 243 | 336 | 473 |
| Golpe forte (Dano base × Multiplicador da Potência máxima) | 8 | 11 | 14 | 21 | 27 | 39 | 54 | 75 | 104 | 147 |
| Reserva (padrão) | 16 | 22 | 28 | 34 | 34 | 34 | 34 | 34 | 34 | 34 |

**Papéis.** Cada papel muda a criatura padrão assim (vitória do herói de referência contra uma criatura sozinha, Tiers 1 a 10):

| Papel | O que muda | Vitória sozinho | Pontos |
|---|---|---|---|
| Capanga | Cai com qualquer acerto. Sem Reserva: só faz o ataque básico, mas com o dano do golpe forte | 94% a 100% (de 1 a 6 capangas) | 1 |
| Padrão | Nada | 83% a 87% | 10 |
| Elite | Vida × 1,5 | 63% a 70% | 14 |
| Chefe | Vida × 1,2, Reserva × 2 e uma ação extra por rodada | 54% a 72% | 14 |

**Ação extra do chefe.** No fim de cada rodada, o chefe faz mais uma ação, que **não causa dano nem impõe condição**: escudo, Movimento ou uma ordem (chamar capangas só vale se eles já estiverem no orçamento). Esse turno extra não conta a duração das condições, e o Atordoado tira só a Ação do turno principal.

- A ação extra mexe pouco na vitória (sem ela, 62% a 67%; com o escudo, 62% a 66%). Ela existe para o chefe não ficar parado quando é atordoado e para a luta ter movimento: dura 7 a 8 rodadas, contra 5 a 6 de um duelo.
- Se a ação extra causasse dano, o chefe ficaria Mortal (36% a 41%); se impusesse Controle no herói, também (40% a 47%). Por isso ela não ataca.

**Orçamento de ameaça.** Some os pontos de cada inimigo, pelo papel e por quantos Tiers ele está abaixo do herói:

| Papel | Mesmo Tier | 1 abaixo | 2 abaixo | 3 ou mais abaixo |
|---|---|---|---|---|
| Capanga | 1 | ½ | 0 | 0 |
| Padrão | 10 | 6 | ½ | 0 |
| Elite | 14 | 8 | ½ | 0 |
| Chefe | 14 | 8 | ½ | 0 |

| Dificuldade | Pontos | Vitória do herói de referência |
|---|---|---|
| Fácil | até 8 | 92% ou mais |
| Normal | 9 a 10 | 75% a 92% |
| Difícil | 11 a 14 | 50% a 75% |
| Mortal | 15 ou mais | menos de 50% |

**Exemplos medidos** (Tiers 1 e 4 a 10, 1500 lutas por célula):

| Pedido | 1 inimigo | 2 inimigos | 3 inimigos | 6 inimigos |
|---|---|---|---|---|
| Fácil | 1 padrão 1 Tier abaixo (6 pts): 99% | 2 capangas (2): 100% | 3 capangas (3): 99% | 6 capangas (6): 95% a 96% |
| Normal | 1 padrão (10): 84% a 86% | 1 elite 1 abaixo + 1 capanga (9): 89% a 92% | 1 elite 1 abaixo + 2 capangas (10): 87% a 88% | 1 padrão 1 abaixo + 3 capangas + 2 capangas 1 abaixo (10): 83% a 84% |
| Difícil | 1 chefe (14): 59% a 68% | 2 padrões 1 abaixo (12): 68% a 72% | 1 padrão + 2 capangas (12): 65% a 70% | 1 padrão + 5 capangas 1 abaixo (12,5): 58% a 61% |

**Regras do orçamento**

1. **Monte pelo meio da faixa.** No topo do Difícil (14 pontos) com duas criaturas fortes, a luta fica na divisa com o Mortal: 1 chefe e 1 padrão, ambos 1 Tier abaixo, vencem 48% a 54%.
2. **Acima do herói não entra no orçamento: é Mortal.** Um padrão 1 Tier acima vence 10% a 39%; elite e chefe, 1% a 14%. Vencer exige Truques ou mudar a situação (regra de diferença de Tier). Não existe capanga acima do herói: um capanga 1 Tier acima perde 98% a 100% das vezes e não seria ameaça.
3. **3 Tiers ou mais abaixo vale 0**: a regra de diferença impede o dano (6 padrões 3 Tiers abaixo: o herói termina com 100% da Vida).
4. **Multidões de Tier baixo.** Criaturas 2 Tiers abaixo valem ½ ponto, até **12 por luta** (12 padrões: 97% a 100%). Com 20, a vitória vai de 55% (Tiers 7 e 10) a 100% (Tier 4); com 30, de 4% a 93%. Uma multidão maior não vira luta direta: é cenário (relógio, fuga, terreno, Truque).
5. **Tiers 2 e 3.** A tabela erra para o lado seguro: a luta pode sair um degrau mais fácil, sobretudo com inimigos 1 Tier abaixo (2 padrões 1 abaixo: 88% a 89%, Normal em vez de Difícil). Nesses Tiers o teto de Atributo e Perícia ainda sobe 1 por Tier, então a referência se afasta mais de quem está abaixo.
6. **Herói abaixo do teto.** Déficit = (ataque da referência − ataque do herói) + (Defesa da referência − Defesa do herói). Déficit de 1 ou 2: a tabela vale, mas a luta pode sair um degrau mais difícil. Déficit de 3 a 5: conte um degrau mais difícil (com 3 acerta a faixa; com 5, o típico dos Tiers 5 a 10, pode sair até dois degraus). Mais de 5: conte dois degraus (o típico dos Tiers 2 a 4, com déficit de 7 a 9, vence uma padrão em 15% a 30%).

**Controle em grupo** (no duelo: 45% a 53%). No jogo solo, a Ação do herói é o recurso mais caro:

- O herói que abre com Controle ganha no máximo 5,5 pontos (Desorientado ou Atordoado no chefe). Contra elite e capangas ele perde até 17 pontos, porque a Ação valia mais derrubando capangas.
- Inimigos que usam Controle no herói quase sempre o ajudam (gastam a Ação deles). A exceção é um grupo tentando Atordoar: 2 padrões 1 Tier abaixo tiram até 14 pontos (72% para 58%).
- Nenhum lado muda a vitória numa faixa inteira (25 pontos).

**Suposições das medições:** o herói ataca em Área (metade do dano, custo +1, uma rolagem por alvo) quando há 2 capangas ou 3 inimigos vivos, e senão concentra a habilidade mais forte no inimigo com mais golpe forte por ponto de Vida restante; ninguém gasta o último ponto de energia; os inimigos do mesmo papel agem juntos na iniciativa; o capanga cai com qualquer acerto, inclusive de Área; a regra de diferença de Tier vale em grupo (2 abaixo: desvantagem e metade do dano; 3 ou mais: sem dano e Controle falha).

## Livro de consequências

O Livro é o registro obrigatório de tudo que a história deve lembrar; o mestre lê o Livro no começo de cada sessão e o atualiza no fim.

**Formato de cada entrada**

| Campo | O que registrar |
|---|---|
| Tipo | Promessa, Dívida, Inimigo, Aliado, Segredo, Decisão ou Falha crítica |
| Descrição | O que aconteceu, em uma ou duas frases, com os nomes envolvidos |
| Sessão | Em que sessão nasceu |
| Gatilho de retorno | O que faz a consequência voltar (um lugar, uma pessoa, um prazo) |
| Estado | Ativa, Resolvida ou Adormecida |

**Regras do mestre**

1. **Registrar na hora.** Toda decisão relevante, promessa feita, dívida criada, inimigo ganho e falha crítica vira uma entrada.
2. **Regra do eco.** Em cada sessão, ao menos uma entrada ativa precisa voltar, para o bem ou para o mal.
3. **Prazo de retorno.** Uma entrada ativa que não voltou em 3 sessões deve ser reativada na sessão seguinte.
4. **Coerência.** O mestre não contradiz o Livro; se precisar, explica a mudança dentro da história.
5. **Resumo de campanha.** Mantenha 5 linhas no topo do Livro: onde o grupo está, o objetivo atual, os aliados, os inimigos e a maior dívida aberta.

## Ficha de módulo (em branco)

Um módulo é esta ficha preenchida; ela cobre um cenário e não pode alterar as fórmulas do núcleo.

| Campo | Preencher |
|---|---|
| Nome do cenário e tom |  |
| Nome e natureza da energia |  |
| Atributo que alimenta a energia |  |
| Regra de recuperação da energia (se diferente da padrão) |  |
| Faixa de Tiers (mínimo, inicial e teto) |  |
| Lista de Perícias |  |
| Efeitos e habilidades permitidos |  |
| Efeitos proibidos |  |
| Limitações extras do mundo |  |
| Marco de avanço de cada Tier |  |
| Quanto a morte e a falha doem |  |

**Regras especiais do mundo** (de 3 a 5, cada uma em uma frase, sem exceções escondidas)

1. 
2. 
3. 

## Checklist anti-quebra

Antes de usar um módulo, o mestre confere cada item; qualquer “não” obriga a corrigir o módulo antes da primeira sessão.

- Com diferença de 3 Tiers ou mais, o lado menor não vence em combate direto, nem com Truques.
- Nenhuma habilidade vence todas as outras em qualquer situação.
- O Controle usa só as condições da lista, com o teto de duração e a Potência mínima do núcleo.
- Bônus circunstanciais ficam entre −4 e +4 por teste (o Truque fica de fora).
- Todo ganho de poder cobra um custo (energia, Vida, espaço ou limitação).
- A Reserva de energia cobre 2 a 4 habilidades por cena, nem 1, nem 10.
- Toda luta é montada pelo orçamento de ameaça, pelo meio da faixa pedida; criatura acima do Tier do herói só com Truque ou mudança de situação.
- Nenhuma luta direta passa de 12 criaturas de 2 Tiers abaixo; a ação extra do chefe não causa dano nem impõe condição.
- Cada Tier tem um Marco de avanço claro, que o jogador conhece.
- Existem de 3 a 5 regras especiais do mundo, e nenhuma muda as fórmulas do núcleo.
- A lista de efeitos proibidos está preenchida.
- O Livro de consequências está aberto com o resumo de 5 linhas.

**Teste rápido de calibragem.** Simule um combate entre dois personagens do mesmo Tier. Ele deve durar cerca de 5 rodadas (de 3 a 7); na simulação da revisão 19 (com Esgotamento e a política "nunca gastar o último ponto") a média foi de 5,4 rodadas no Tier 1, 6,7 no Tier 3 (o maior valor) e 5,6 no Tier 10. Se terminar em 2 rodadas, aumente a Vida do módulo ou reduza o Dano. Se passar de 8, faça o contrário.

## Teste de estresse: mundo cósmico (Tiers 6 a 10)

O primeiro teste de estresse levou o núcleo ao extremo de poder alto e achou quatro falhas, todas corrigidas acima; o teste usa um módulo abstrato, sem cenário real.

| Falha encontrada | Medição | Correção |
|---|---|---|
| A energia deixava de limitar | Com Reserva de 10 × Tier + 4, o personagem usava habilidade em 96% a 100% dos turnos do Tier 6 em diante | Reserva = 6 × Potência máxima + Atributo; agora 47% a 56% dos turnos do Tier 2 ao 10 (77% no Tier 1, que tem Reserva de 16 e custo 4) |
| Desafios do mesmo Tier ficavam triviais | Chance de passar no Normal subia de 75% (Tier 1) para 95% (Tier 6 em diante) | Dificuldade Normal tabelada por Tier; agora 65% / 40% / 15% (Normal / Difícil / Extremo) em todos os Tiers |
| A diferença de Tier ficava mais fraca nos Tiers altos | Tier 7 contra Tier 8: 14% sem Truque e 50% com 1 Truque, contra 3% e 22% nos Tiers baixos | Crescimento de 40% por Tier a partir do Tier 5; agora 4% e 29% (revisão 18) |
| Faltava regra de criação em Tier alto | Um personagem inicial no Tier 6 não tinha como ser montado | PE iniciais = 30 × (Tier inicial − 1) |

**O que se manteve:** a luta entre iguais dura de 5,6 a 6,1 rodadas do Tier 4 ao 10, e a diferença de 3 Tiers ou mais continua em 0% no combate direto, mesmo com 2 Truques (0,0% a 0,1% nas simulações da revisão 18).

**Limites do teste:** ataque, escudo, Controle, cura, Esgotamento e Assinatura foram medidos em duelo (revisões 18 e 19); criaturas e grupos, na revisão 21 (1 herói contra até 12 inimigos). Os testes fora do combate usam um personagem típico e não um jogo real.

## Registro de revisões

**Revisão 18 (21/12/2026, tarefa 1 de `continuar.md`).** Corrige as falhas 1, 2 e 4 da auditoria. Prova: `python3 tarefa1.py` em `simulacao/`, 14 critérios, passa com as sementes 1, 2, 3 e 18 (10.000 lutas por célula; erro de cerca de ±1 ponto).

| Mudança | Antes (rev. 17) | Depois (rev. 18) | Medição |
|---|---|---|---|
| Falha 1: Defesa | Escudo fica até acabar, valor igual ao ataque | Escudo some no início do próximo turno do dono e vale 1,5 × o ataque | Escudista contra quem só ataca: 62% a 66% antes; 42% a 45% depois (Tiers 1 a 10). Outras políticas de escudo: no máximo 48% |
| Falha 2: avanço de Tier | 30 PE gastos no Tier | 30 PE gastos **ou** 8 sessões no Tier | Com 4 PE por sessão, o avanço do Tier 9 ao 10 travava (restavam 22 PE compráveis); agora chega ao Tier 10 com 3, 4 e 5 PE por sessão, começando no Tier 1 ou no 6 |
| Falha 4: Potência 1 | Multiplicador 1 + 0,25 × (P − 1): Potência 1 = ×1,00, igual ao básico | 1 + 0,25 × P: Potência 1 = ×1,25 | Potência 1 contra básico: 50% antes, 65% (Tier 1) e 76% (Tiers 4 e 10) depois |
| Consequência: Vida base | 21 a 417 | 25 a 469 (3,2 golpes da Potência máxima, como antes) | Com a Vida antiga e o multiplicador novo, a luta entre iguais caía para 4,3 a 4,9 rodadas na maior parte dos Tiers e os Truques ficavam fortes demais (Tier 7 contra 8 com 1 Truque: 41%; `tarefa1.py`, bloco "Por que a Vida mudou"). Com a Vida nova: 5,0 a 6,5 rodadas |

Suposições: personagem típico (Atributo + Perícia de ataque = 4 + evolução + Bônus de Tier; Defesa passiva = 13 + evolução + Bônus de Tier; Vigor 2; Reserva = 6 × Potência máxima + 4); os dois lados usam a habilidade mais forte enquanto têm energia; o Marco de avanço é cumprido no momento em que a condição de PE ou sessões fecha; o que há para comprar é o mesmo da auditoria (8 Perícias, 4 Atributos, espaços e Potências até o teto do Tier).

Efeitos conhecidos: a luta entre iguais ficou mais longa no Tier 3 (6,5 rodadas contra 5,5), por causa do arredondamento para cima do dano na revisão 17; segue dentro de 3 a 7. Tier 3 contra 4 com 2 Truques vence 41% (a faixa de 45% a 55% não vale ali; já era 39% na revisão 17).

**Revisão 19 (21/12/2026, tarefa 2 de `continuar.md`).** Escreve turno e ação, Controle e condições, cura, Esgotamento, Assinatura e empilhamento de bônus. Prova: `python3 tarefa2.py` em `simulacao/`, 21 critérios, passa com as sementes 1 a 7 e 18 (6000 lutas por célula, cerca de 45 segundos). Critério da tabela: nenhum efeito vence mais de 55% sozinho contra um personagem sem ele. Maior valor em 8 sementes: Controle 53,1% (54,1% com Potência acima do mínimo), cura 51,9%, Efeito extra 54,3%, Precisão com teto 53,0%, pagar com Vida 37,2%; escudo 46,0% (semente 18). O Efeito extra e o Controle acima do mínimo ficam a cerca de 1 ponto do limite.

| Regra nova | Decisão | Medição |
|---|---|---|
| Turno e ação | 1 Ação, 1 Movimento, ações livres, sem reações | Regra de texto; as simulações seguem esse turno |
| Controle | 4 condições fixas, teste do alvo (Resistência contra Normal + Potência + 1), teto de 3 turnos (2 para a que tira a Ação), imunidade na cena | 45% a 53% de vitória; Potência acima do mínimo, no máximo 54,1% |
| Cura | ⌈Dano base × Potência ÷ 3⌉, e não × Multiplicador | Potência máxima 42% a 52%; com o Multiplicador, a de Potência 1 chegava a 78% |
| Esgotamento | Desvantagem em ataques e habilidades com Reserva 0; Vida paga ⌈10% do Dano base⌉ por ponto | 34% a 37% pagando com Vida; 14% a 22% da Vida por habilidade de Potência máxima |
| Assinatura | Uma por vez, fora dos Espaços, limitação sem desconto de custo | 50,5% a 51,2%; com desconto, 55% no Tier 1 |
| Precisão | +2 no acerto, custo +2, uma vez por habilidade (antes: custo +1, até 2 vezes) | 51% a 53%; a regra antiga dava 63% a 64% |
| Teto de bônus | Soma de bônus e penalidades circunstanciais entre −4 e +4; Truque de fora | Atordoado + Precisão: 56% a 58% sem teto, 51% a 53% com |
| Efeito extra | "Condição leve" = Lento por 1 turno, sem teste, se o ataque acertar | 52% a 54% |
| Valor de +1 | Escrito: +5 pontos de acerto e +5 de crítico, cerca de +14% de dano esperado | Conta exata, sem sorteio |

Regressão: com o motor novo (Esgotamento ligado), a luta entre iguais dura de 5,4 a 6,7 rodadas em todos os Tiers e o escudista vence 41,3% a 46,0%; a tarefa 1 continua valendo.

Suposições: duelo 1 contra 1 com os mesmos personagens típicos da revisão 18; o atacante usa sempre a habilidade mais forte enquanto sobra ao menos 1 ponto de energia; o Controle é tentado no primeiro turno (1 ou 2 tentativas); a cura é usada quando falta Vida pelo menos 0,5, 1 ou 1,5 vez o valor da cura (vale a melhor das três); o teste do alvo usa a Defesa passiva − 10 como Resistência.

Limites conhecidos: (1) o Controle foi medido em duelo, onde ele vale menos; em grupo o valor muda e será medido na tarefa 3. (2) Em Tier 1 a Reserva é de só 16, então a energia limita menos (77% dos turnos com habilidade). (3) A diferença de 2 Tiers para o Controle (alvo com vantagem) é só conta de chance, sem simulação de luta. (4) Os valores da cura nos Tiers 1 e 2 (42% a 43%) estão perto do piso que defini (40%; menor em 8 sementes: 41,7%).

**Revisão 20 (21/12/2026, achado 5 da auditoria).** Regra nova: o PE da sessão nunca passa do que ainda dá para comprar (opção C de `simulacao/pe_altos.py`, escolhida pelo Isaac entre cinco medidas). Nenhum PE fica sem uso. Custo medido: com 4 PE por sessão, começando no Tier 1, 2 sessões do Tier 9 e 4 do Tier 10 saem sem PE; com 5 PE por sessão, a reserva de compras já acaba no Tier 8 (5 sessões sem PE por Tier a partir dele). Com 3 PE por sessão nenhuma sessão fica sem PE. A opção de subir o teto de Atributo e Perícia (6 e 7) foi medida e descartada: herói a 95% e 99% de vitória contra o típico.


**Revisão 21 (21/12/2026, tarefa 3 de `continuar.md`).** Escreve "Criaturas e encontros (jogo solo)": herói de referência, criatura padrão por Tier, quatro papéis, ação extra do chefe, orçamento de ameaça, multidões de Tier baixo, herói abaixo do teto e Controle em grupo. Prova: `python3 tarefa3.py` em `simulacao/`, 15 critérios, passa com as sementes 1 a 7 e 18 (1500 lutas por célula, cerca de 2 minutos). Os números do texto são da semente 18. Critério da tabela: 1 herói contra 1, 2, 3 e 6 inimigos de cada papel, no mesmo Tier e 1 e 2 Tiers abaixo (288 células nos Tiers 1, 2, 3, 4, 6, 8 e 10), cai na faixa da dificuldade que o orçamento dá, com folga de 3 pontos (2 desvios com 1500 lutas dão 2,6). As receitas de Fácil, Normal e Difícil com 1, 2, 3 e 6 inimigos também caem na faixa.

| Regra nova | Decisão | Medição |
|---|---|---|
| Herói de referência | Montado ao máximo (escolha do Isaac) | Contra 1 padrão do mesmo Tier: 83% a 87%; o típico: 15% a 51% |
| Criatura padrão | Referência com ataque −2 e Defesa −3 | 1 padrão: 83% a 87% em todos os Tiers. O chefe varia mais entre Tiers (54% no Tier 2, 72% no Tier 3) |
| Papéis | Capanga (cai com 1 acerto), padrão, elite (Vida × 1,5), chefe (Vida × 1,2, Reserva × 2, ação extra) | Sozinhos: 94% a 100%, 83% a 87%, 63% a 70% e 54% a 72% |
| Ação extra do chefe | No fim da rodada, sem dano e sem condição | Com dano: 36% a 41%; com Controle: 40% a 47% |
| Orçamento | Pontos por papel e Tiers abaixo; Fácil até 8, Normal 9 a 10, Difícil 11 a 14, Mortal 15+ | 288 células e 12 receitas na faixa. Os valores saíram de uma busca em grade (2.592 combinações contra 420 lutas-tipo de 1000 lutas cada); a escolhida errava 2 das 420, ambas no Tier 3 |
| Multidões | 2 Tiers abaixo = ½ ponto, até 12 por luta; 3+ abaixo = 0 | 12: 97% a 100%; 20: 55% a 100%, dependendo do Tier; 3 abaixo: nenhum dano |
| Herói abaixo do teto | Déficit 1 a 2: pode sair um degrau mais difícil; 3 a 5: um degrau; mais de 5: dois | Déficit 3 acerta a faixa nos 15 casos; déficit 5 fica entre um e dois degraus |

Faixas de vitória: propus ao Isaac Fácil 95% ou mais, Normal 80% a 90% e Difícil 55% a 70%; ele não comentou. Essas faixas têm buracos (90% a 95% e 70% a 80%), e uma luta que caísse neles ficaria sem dificuldade. Usei faixas contíguas com os mesmos centros: Fácil 92% ou mais, Normal 75% a 92%, Difícil 50% a 75%, Mortal abaixo de 50%. **O Isaac confirmou essas faixas em 21/12/2026.**

Regressão: o motor de grupo foi acrescentado no fim de `turnos.py`. A regra de diferença de Tier entrou no ataque, no dano e no Controle só quando os Tiers diferem, e a ação "nada" só existe para o chefe. `tarefa1.py`, `tarefa2.py` e `pe_altos.py` dão a mesma saída, número por número, de antes da mudança (semente 18).

Suposições: as da seção "Criaturas e encontros"; o herói de referência tem Vigor 2 e Reserva = 6 × Potência máxima + 4, como o típico; Truques não entram nas lutas de grupo.

Limites conhecidos: (1) a política do herói é uma só (Área e alvo pela ameaça); um jogador pior ou melhor muda os números. (2) Uma luta por vez, com Vida e Reserva cheias: lutas seguidas sem descanso são a tarefa 4. (3) Nos Tiers 2 e 3 a tabela sai um degrau mais fácil em 6 das 288 células (semente 18). (4) O Controle do herói em grupo foi medido só na abertura da luta (1 ou 2 tentativas).
