# Núcleo d20 coringa

> Exportado do documento "Núcleo d20 coringa" do claude.ai (revisão 17) em 21/12/2026. A versão deste arquivo vale como referência no repositório; antes de editar, confira se o documento ao vivo mudou.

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

**Efeito dos graus**

- **Sucesso crítico:** o efeito dobra (dano ×2, ou um benefício extra à escolha do mestre).
- **Sucesso:** a ação funciona como descrito.
- **Falha:** a ação não funciona e o mestre impõe um custo ou complicação leve.
- **Falha crítica:** a ação falha e o mestre impõe uma consequência séria, registrada no Livro de consequências.

## Tiers de poder

O Tier (1 a 10) mede a escala do que um personagem consegue afetar, e uma regra de diferença impede que um Tier baixo vença um Tier muito alto só com número.

| Tier | Alcance típico do efeito | Dano base por golpe | Vida base |
|---|---|---|---|
| 1 | Uma pessoa | 5 | 21 |
| 2 | Um grupo pequeno | 6 | 30 |
| 3 | Uma construção | 7 | 40 |
| 4 | Um quarteirão | 9 | 59 |
| 5 | Um bairro | 12 | 78 |
| 6 | Uma cidade | 17 | 110 |
| 7 | Uma região | 24 | 155 |
| 8 | Um país | 33 | 212 |
| 9 | Um continente | 46 | 295 |
| 10 | Um mundo inteiro | 65 | 417 |

**Fórmulas:** o Dano base cresce 20% por Tier até o Tier 4 e 40% por Tier a partir do Tier 5, como na tabela; a partir do Tier 4 a Potência máxima pára de subir, e a curva mais forte compensa isso. Vida = Vida base da tabela + 2 × Vigor. O módulo escolhe em que faixa de Tiers o cenário existe (por exemplo, só os Tiers 1 a 3, ou só os 6 a 10).

**Regra de diferença de Tier**

| Diferença entre atacante e alvo | Efeito para o lado de Tier menor | Chance de vencer em combate direto |
|---|---|---|
| 0 | Normal | Cerca de 50% |
| 1 | Normal nas regras; o Tier maior tem +1 de bônus, mais dano e mais Vida | 3% a 5% sem Truque, 20% a 30% com 1 Truque, 45% a 55% com 2 |
| 2 | Desvantagem nos ataques e dano pela metade (mínimo 1) | 0% sem Truque; até 7% com 2 Truques |
| 3 ou mais | Ataques e testes opostos falham sozinhos e não causam dano | 0%; só se vence mudando a situação |

**Truques.** Cada Truque dá +5 no teste do lado de Tier menor e reduz em 1 a diferença usada na tabela acima (só para desvantagem, dano pela metade e bloqueio). O mestre aceita como Truque: usar o terreno, um plano preparado, uma regra do mundo do módulo, ou um sacrifício real (gastar toda a Reserva de energia ou perder metade da Vida). O máximo é 2 Truques por confronto, e cada Truque só vale uma vez.

**Exemplo.** Um Tier 1 contra um Tier 2 vence 3% das vezes sem Truques, 22% com um Truque e 46% com dois. Contra um Tier 4 (diferença 3), nem dois Truques resolvem no combate direto. A vitória exige mudar a situação: fugir, selar o inimigo, convencê-lo ou usar uma regra do mundo definida no módulo.

## Reserva de energia

Todo poder especial gasta de uma única reserva, que cada módulo renomeia e descreve; o núcleo só fixa os números.

- **Reserva máxima** = 6 × Potência máxima do Tier + Atributo de Energia (o atributo que o módulo indicar). Com Atributo 2, isso dá 14 no Tier 1, 20 no Tier 2, 26 no Tier 3 e 32 do Tier 4 em diante, o bastante para cerca de 3 usos da habilidade mais forte por luta.
- **Custo de uma habilidade** = 2 × Potência da habilidade, ajustado por aprimoramentos e limitações (mínimo 1).
- **Ataques e ações comuns** (sem habilidade) não gastam energia.

**Recuperação**

| Descanso | Recupera |
|---|---|
| Respiro (alguns minutos, uma vez por cena) | 25% da Reserva máxima |
| Descanso longo (noite ou equivalente) | Reserva e Vida por inteiro |

O módulo pode trocar essa tabela (por exemplo, a energia só volta com uma condição do mundo), desde que a recuperação continue limitada.

**Esgotamento.** Com a Reserva em 0, o personagem tem desvantagem em todos os testes. Ele ainda pode usar uma habilidade pagando o custo em Vida, mas só se o módulo permitir, e cada uso assim vai para o Livro de consequências.

## Habilidades por blocos

Toda habilidade é montada com um efeito, uma Potência de 1 a 5, aprimoramentos opcionais e limitações opcionais; assim qualquer poder de qualquer cenário cabe nas mesmas regras.

**Limites por personagem**

- **Espaços de habilidade** = 3 + Tier. Trocar uma habilidade exige um descanso longo.
- **Potência máxima** = menor valor entre 5 e (Tier + 1).

**Efeitos base** (Dano base e Vida vêm da tabela de Tiers)

| Efeito | O que faz | Fórmula |
|---|---|---|
| Ataque | Causa dano | Dano base × Multiplicador de Potência |
| Defesa | Absorve dano antes de acabar | Mesmo valor do Ataque, como escudo |
| Movimento | Desloca ou dá acesso a um tipo de movimento | 10 m × Potência extras, ou um modo especial |
| Controle | Impõe uma condição (lento, preso, atordoado) | Dura Potência rodadas; o alvo resiste com um teste |
| Utilidade | Efeito narrativo limitado (detectar, ocultar, curar) | Potência define alcance e duração; cura = Dano base × Multiplicador de Potência |

**Multiplicador de Potência** = 1 + 0,25 × (Potência − 1). Potência 1 = ×1,00; 2 = ×1,25; 3 = ×1,50; 4 = ×1,75; 5 = ×2,00.

**Aprimoramentos** (cada um soma +1 ao custo)

| Aprimoramento | Efeito |
|---|---|
| Área | Atinge todos num raio curto; o dano cai pela metade |
| Alcance | Dobra o alcance |
| Duração | Dobra a duração |
| Precisão | +2 no teste de acerto |
| Efeito extra | Soma uma condição leve ao efeito |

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
- Habilidades novas nascem do que o módulo permite; o mestre recusa efeitos fora da lista do módulo.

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

**Ritmo longo: avanço de Tier**

O personagem sobe de Tier quando cumpre as três condições:

1. Gastou pelo menos 30 PE no Tier atual (em torno de 8 sessões).
2. Cumpriu o **Marco de avanço** que o módulo define para aquele Tier (uma prova, um treino, uma evolução ligada à história). O jogador conhece a condição com antecedência.
3. O mestre narra a cena de avanço como o ponto alto da sessão.

**Ao avançar**

- Vida, Reserva, Espaços de habilidade e Potência máxima são recalculados pelas fórmulas.
- O personagem pode trocar até 2 habilidades.
- Ganha 1 Habilidade de Assinatura gratuita, com Potência máxima e uma limitação obrigatória que o jogador escolhe.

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
- Todo ganho de poder cobra um custo (energia, Vida, espaço ou limitação).
- A Reserva de energia cobre 2 a 4 habilidades por cena, nem 1, nem 10.
- Cada Tier tem um Marco de avanço claro, que o jogador conhece.
- Existem de 3 a 5 regras especiais do mundo, e nenhuma muda as fórmulas do núcleo.
- A lista de efeitos proibidos está preenchida.
- O Livro de consequências está aberto com o resumo de 5 linhas.

**Teste rápido de calibragem.** Simule um combate entre dois personagens do mesmo Tier. Ele deve durar cerca de 5 rodadas (de 3 a 7); na simulação do núcleo a média foi de 5,3 rodadas no Tier 1 e 4,8 no Tier 10. Se terminar em 2 rodadas, aumente a Vida do módulo ou reduza o Dano. Se passar de 8, faça o contrário.

## Teste de estresse: mundo cósmico (Tiers 6 a 10)

O primeiro teste de estresse levou o núcleo ao extremo de poder alto e achou quatro falhas, todas corrigidas acima; o teste usa um módulo abstrato, sem cenário real.

| Falha encontrada | Medição | Correção |
|---|---|---|
| A energia deixava de limitar | Com Reserva de 10 × Tier + 4, o personagem usava habilidade em 96% a 100% dos turnos do Tier 6 em diante | Reserva = 6 × Potência máxima + Atributo; agora 56% a 58% dos turnos em todos os Tiers |
| Desafios do mesmo Tier ficavam triviais | Chance de passar no Normal subia de 75% (Tier 1) para 95% (Tier 6 em diante) | Dificuldade Normal tabelada por Tier; agora 65% / 40% / 15% (Normal / Difícil / Extremo) em todos os Tiers |
| A diferença de Tier ficava mais fraca nos Tiers altos | Tier 7 contra Tier 8: 14% sem Truque e 50% com 1 Truque, contra 3% e 22% nos Tiers baixos | Crescimento de 40% por Tier a partir do Tier 5; agora 5% e 31% |
| Faltava regra de criação em Tier alto | Um personagem inicial no Tier 6 não tinha como ser montado | PE iniciais = 30 × (Tier inicial − 1) |

**O que se manteve:** a luta entre iguais dura cerca de 5,5 rodadas do Tier 4 ao 10, e a diferença de 3 Tiers ou mais continua em 0% no combate direto, mesmo com 2 Truques.

**Limites do teste:** só duelos 1 contra 1, com ataque básico e habilidade de ataque. Defesa, Controle, cura, grupos e criaturas ainda não foram medidos. Os testes fora do combate usam um personagem típico e não um jogo real.
