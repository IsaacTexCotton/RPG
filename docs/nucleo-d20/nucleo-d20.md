# Núcleo d20 coringa

> Exportado do documento "Núcleo d20 coringa" do claude.ai (revisão 17) em 21/12/2026 e corrigido aqui nas **revisões 18 a 25** (ver "Registro de revisões" no fim). A versão deste arquivo vale como referência no repositório; o documento ao vivo do claude.ai ainda está na revisão 17 e precisa ser atualizado pelo Isaac. Os números vêm de `simulacao/` (`base.py`, `turnos.py`, `tarefa1.py`, `tarefa2.py`, `tarefa3.py`, `atributos.py`, `risco.py`, `tarefa4.py`, `capangas.py`).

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
- **Defesa passiva** de um personagem ou criatura = 10 + Agilidade + Perícia + Bônus de Tier. Quem ataca faz uma só rolagem contra esse número; o defensor não rola.

**Atributos e seus papéis** (revisões 22 e 25, escolhas do Isaac). Os cinco atributos são Força, Vigor, Agilidade, Mente e Presença; o módulo pode renomeá-los, mas não mudar o papel. Além de somar no teste, cada um mexe em uma coisa da luta:

| Atributo | Soma no teste de | Papel na luta |
|---|---|---|
| Força | Ataque da habilidade que usa Força; testes de força | Cada ponto **acima de 2** aumenta o dano: soma ao Dano base o valor da tabela abaixo |
| Vigor | Testes de resistência física (não é atributo de ataque) | Cada ponto **acima de 2** soma o Bônus de Vigor do Tier à Vida (tabela em Tiers de poder) |
| Agilidade | Defesa passiva; testes de reflexo e precisão | Iniciativa (d20 + Agilidade) |
| Mente | Ataque da habilidade que usa Mente; testes de conhecimento e percepção | Cada ponto **acima de 2** soma a Potência máxima do Tier à Reserva |
| Presença | Ataque da habilidade que usa Presença; testes sociais e de vontade | Esforço = pontos acima de 2 (Presença 3 dá +1; Presença 4, +2; Presença 5, +3), uma vez por luta ou cena |

- Cada habilidade de ataque diz qual atributo usa: Força, Mente ou Presença. A Agilidade nunca é atributo de ataque, porque já dá a Defesa; o Vigor deixou de ser na revisão 25, quando a Força entrou no lugar dele (D35).
- Pontos em 2 ou menos não tiram nada: com tudo em 2, o personagem é igual ao das revisões 18 a 21.

**Dano da Força** (revisão 25). Só contam os pontos acima de 2, até o teto do Tier.

| Tier | Força 3 | Força 4 | Força 5 |
|---|---|---|---|
| 1 | +1 | (acima do teto) | (acima do teto) |
| 2 | +1 | +1 | (acima do teto) |
| 3 e 4 | +1 | +1 | +1 |
| 5 e 6 | +1 | +2 | +3 |
| 7 | +1 | +2 | +4 |
| 8 | +2 | +4 | +8 |
| 9 | +2 | +4 | +10 |
| 10 | +3 | +6 | +12 |

- O valor entra no Dano base **antes do multiplicador de Potência**, junto com o da arma: cresce com a Potência, vale metade na Área e dobra no crítico. Não aumenta cura nem escudo. Se esse dano também soma em ataques de outro atributo (Mente, Presença ou o Vigor do herói de medida) ainda não está decidido: decide-se com as classes. Hoje as simulações somam em todo ataque de quem tem a Força.
- Até o Tier 4 só o 1º ponto conta: Força 4 e 5 não somam mais nada ali.
- A criatura padrão não muda de números.
- Medição (`atributos.py`, parte G, semente 18; média de 6 lutas diferentes, 4 no Tier 1): o ponto da Força 3 soma de +4,6 a +6,2 pontos de vitória nos Tiers 1 a 4; nos Tiers 5 a 10, cada um dos três soma de +1,7 a +4,6 (para comparar, +1 no ataque nas mesmas lutas dos Tiers 5 a 10: +5,5 a +6,4). Nas 11 sementes, o menor ganho dos Tiers 5 a 10 é +1,6 (o mínimo pedido é 1,5: folga pequena). A Força é provada pela média das lutas porque, contra uma ficha só, o ganho vem em degraus (D37).
- Medição de Vigor, Mente e Presença (`atributos.py`, contra uma cópia de si mesmo, 50% = igual): o 3º ponto (o primeiro acima de 2) vale de +2,5 a +6,4 pontos de vitória (Vigor +2,5 a +3,0; Mente +3,0 a +6,4 quando a sobra de Reserva vai numa habilidade menor; Presença +5,5 a +6,2), e 3 pontos acima de 2 valem de +6,0 a +12,9. Os pontos seguintes não valem todos o mesmo: nos Tiers 8 a 10, o 5º ponto de Vigor e o 4º de Mente quase não mudam a luta (de −0,7 a +0,7 ponto, medido pela revisão independente de 22/12; no Tier 10, o 5º de Vigor vale +0,1). Quem gasta 15 PE nesses pontos compra Vida ou Reserva fora da luta, mas quase nada para vencer. Na Presença, todo ponto conta: com 3, 4 e 5 ela vale +5,5 a +6,2, +8,0 a +10,5 e +12,7 a +12,9. Para comparar: +1 no ataque vale +13; +1 na Defesa, +6,5 a +7,4. Sem os papéis, Vigor e Mente acima de 2 quase não mudavam a luta (+2 de Vida por ponto é 0,4% da Vida no Tier 10).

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

**Esforço** (revisão 22; bônus fixo escolhido pelo Isaac em 22/12/2026). Uma vez por luta ou cena, depois de ver que um teste próprio de ataque, ou um teste de risco controlado (ver Risco antes do dado), falhou, o personagem soma o Esforço ao total: +1 com Presença 3, +2 com Presença 4 e +3 com Presença 5 (os pontos acima de 2). O mestre diz por quanto o teste falhou, e o jogador decide se usa o Esforço; se não usar, não perde. Ele não vale em testes de resistência nem muda a Defesa, e o 1 natural continua falha. Medição (`atributos.py`, parte F): contra a criatura padrão, o acerto do herói de referência na luta passa de 70% a 71% para 74% a 75% com +1, 77% a 78% com +2 e 80% com +3, e o crítico não muda (20%). Antes era 1d6 por dado, com 1 dado na Presença 3 ou 4 e 2 na Presença 5: o 4º ponto não dava nada na luta e o 3º dava demais (+10 a +11 pontos de vitória, contra +2,5 a +3,5 do Vigor).

**Iniciativa e arredondamento.** Em combate, cada um rola d20 + Agilidade. Age primeiro quem tem o maior total, e o empate vai para quem tem mais Agilidade. Toda conta de dano ou cura arredonda para cima.

**Turno e ação.** Uma rodada é a vez de cada participante, na ordem da iniciativa. No seu turno, o personagem tem:

- **1 Ação:** atacar, usar uma habilidade (só uma por turno), fazer um teste de Perícia, ajudar alguém ou preparar algo. Uma habilidade com a limitação Preparo gasta a Ação do turno anterior.
- **1 Movimento:** até 10 m, ou o que a habilidade de Movimento der. Não vira Ação e não se guarda para o turno seguinte.
- **Ações livres:** falar uma frase, soltar ou sacar um objeto, um gesto simples. O mestre recusa o que for uma Ação disfarçada.
- **Não há reações.** A Defesa passiva é a reação de quem é atacado.
- **Capangas** (revisão 25): no fim do turno do herói cai 1 capanga sem rolagem (ver Criaturas e encontros).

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
5. O **Esforço** fica fora do teto: é um bônus somado depois de ver o resultado, uma vez por luta ou cena.
6. Sem o teto, atordoar o alvo (+4 na Defesa dele) e usar Precisão (+2) dava 56% a 58% de vitória contra quem só ataca; com o teto, 51% a 53%.

**Efeito dos graus**

- **Sucesso crítico:** o efeito dobra (dano ×2, ou um benefício extra à escolha do mestre).
- **Sucesso:** a ação funciona como descrito.
- **Falha:** a ação não funciona e o mestre impõe um custo ou complicação leve.
- **Falha crítica:** a ação falha e o mestre impõe uma consequência séria, registrada no Livro de consequências.

## Risco antes do dado e Determinação

Revisão 23 (D30 e D31). Vale em todo teste que **não é ataque nem resistência a Controle**, dentro ou fora de luta. Antes do dado, o mestre declara o **risco** (controlado, arriscado ou desesperado) e a **consequência**. No desesperado, o jogador pode mudar de ideia antes de rolar.

**Graus.** No risco controlado, os graus são os do Teste básico. No arriscado e no desesperado há cinco degraus: falha crítica, falha, **sucesso com custo**, sucesso e sucesso crítico. Sucesso com custo é passar por menos de 5 (do total igual à Dificuldade até Dificuldade + 4): a ação funciona e a consequência anunciada para o custo acontece. O 20 natural sobe um degrau e o 1 natural desce um.

**Consequências** (o dano usa o Dano base do Tier do desafio; o mestre escolhe o tipo, o tamanho vem da tabela):

| Risco | Na falha | No sucesso com custo |
|---|---|---|
| Controlado | Complicação leve ou 1 segmento de relógio | (não existe) |
| Arriscado | 1 × Dano base, 2 segmentos ou perda de item | 1 segmento ou complicação |
| Desesperado | 2 × Dano base, 3 segmentos ou captura | 1 × Dano base ou 2 segmentos |

- **Falha crítica:** a consequência da falha e um registro no Livro de consequências. O registro fica mesmo que a Determinação suba o grau.
- Com 0 de Vida vale a regra de Queda e última chance. Ferimentos não fazem parte do núcleo (em aberto).

**Determinação.** Só em risco arriscado ou desesperado. Depois do dado, 1 ponto sobe um degrau: no máximo um por teste, e nunca acima de sucesso. O máximo vem da linha "Quanto a morte e a falha doem" da ficha de módulo: **leve 3, normal 2 (o padrão), brutal 1**. Um descanso longo devolve 1 ponto; o respiro não devolve.

**Determinação e Esforço** nunca valem no mesmo teste: o Esforço fica nos ataques e nos testes de risco controlado.

**Medição** (`risco.py`, conta exata; herói típico contra desafio do próprio Tier, dificuldade Normal):

| Tiers | Chance de passar | Falha crítica / falha / custo / sucesso / crítico (risco alto) |
|---|---|---|
| 1 e 5 a 10 | 65% | 5 / 30 / 25 / 25 / 15 |
| 2 a 4 | 60% | 5 / 35 / 25 / 25 / 10 |

Vida perdida por teste, em % da Vida cheia, sem e com 1 ponto de Determinação:

| Dificuldade | Arriscado | Desesperado |
|---|---|---|
| Normal | 4,6 a 6,2 → 0,6 a 0,9 | 12,5 a 16,4 → 5,3 a 6,9 |
| Difícil | 7,9 a 10,3 → 2,0 a 3,1 | 19,1 a 25,0 → 9,9 a 13,1 |
| Extremo | 11,2 a 14,7 → 5,3 a 6,9 | 23,7 a 31,0 → 16,5 a 21,6 |

Nenhum teste do próprio Tier leva o herói de Vida cheia a 0. Um ponto de Determinação corta mais da metade da perda no teste Normal, então é forte: os máximos (3, 2, 1) são ponto de partida, a ajustar no jogo.

Suposições: herói típico (tudo em 2, como na tarefa 2); o ponto é gasto só quando evita Vida ou custo; relógios, itens e captura não entram na conta. Com 2 testes arriscados antes de cada uma das 4 lutas de um descanso (`tarefa4.py`), o herói fica de pé no fim em 39% a 44% dos casos começando com 2 de Determinação (34% a 41% com 1; 30% a 36% sem nenhuma; 46% a 49% sem os testes). Não foi medido: desafio de Tier diferente do herói e várias tentativas seguidas.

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

**Fórmulas:** o Dano base cresce 20% por Tier até o Tier 4 e 40% por Tier a partir do Tier 5, como na tabela; a partir do Tier 4 a Potência máxima pára de subir, e a curva mais forte compensa isso. Vida = Vida base da tabela + 4 + (Vigor − 2) × Bônus de Vigor, contando só o Vigor acima de 2 (com Vigor 2 ou menos, Vida base + 4, como nas revisões 18 a 21). Bônus de Vigor = ⌈0,25 × Dano base⌉: 2, 2, 2, 3, 3, 5, 6, 9, 12 e 17 do Tier 1 ao 10. A Vida base é 3,2 × (Dano base × Multiplicador da Potência máxima do Tier) + 1, arredondada: um personagem aguenta cerca de 3 golpes da habilidade mais forte de um igual. Se o multiplicador mudar, a Vida base se recalcula (foi o que a revisão 18 fez). O módulo escolhe em que faixa de Tiers o cenário existe (por exemplo, só os Tiers 1 a 3, ou só os 6 a 10).

**Regra de diferença de Tier**

| Diferença entre atacante e alvo | Efeito para o lado de Tier menor | Chance de vencer em combate direto |
|---|---|---|
| 0 | Normal | Cerca de 50% |
| 1 | Normal nas regras; o Tier maior tem +1 de bônus, mais dano e mais Vida | 3% a 5% sem Truque, 20% a 30% com 1 Truque, 45% a 55% com 2 (medido na rev. 18: 3% a 4%, 24% a 29% e 47% a 51%; exceção: Tier 3 contra 4, com 2%, 17% e 41%) |
| 2 | Desvantagem nos ataques e dano pela metade (mínimo 1) | 0% sem Truque; 0% a 1% com 1; até 6% com 2 Truques |
| 3 ou mais | Ataques e testes opostos falham sozinhos e não causam dano | 0%; só se vence mudando a situação |

**Truques.** Cada Truque dá +5 no teste do lado de Tier menor e reduz em 1 a diferença usada na tabela acima (só para desvantagem, dano pela metade e bloqueio). O mestre aceita como Truque: usar o terreno, um plano preparado, uma regra do mundo do módulo, ou um sacrifício real (gastar toda a Reserva de energia ou perder metade da Vida, que só voltam no descanso longo). O máximo é 2 Truques por confronto, e cada Truque só vale uma vez.

**Exemplo.** Um Tier 1 contra um Tier 2 vence 3% das vezes sem Truques, 24% com um Truque e 48% com dois. Contra um Tier 4 (diferença 3), nem dois Truques resolvem no combate direto. A vitória exige mudar a situação: fugir, selar o inimigo, convencê-lo ou usar uma regra do mundo definida no módulo.

## Reserva de energia

Todo poder especial gasta de uma única reserva, que cada módulo renomeia e descreve; o núcleo só fixa os números.

- **Reserva máxima** = 6 × Potência máxima do Tier + 4, mais a Potência máxima para cada ponto de Mente acima de 2. Com Mente 2 ou menos: 16 no Tier 1, 22 no Tier 2, 28 no Tier 3 e 34 do Tier 4 em diante, o bastante para cerca de 3 usos da habilidade mais forte por luta. Com Mente no teto: 18, 28, 40 e 49, sempre 4 usos (medido em `atributos.py`). Antes da revisão 22 a fórmula somava "o Atributo de Energia"; as simulações sempre usaram + 4. **Valor da energia:** em qualquer Potência, cada ponto gasto rende +0,125 × Dano base de dano a mais que o ataque básico. Por isso nenhuma Potência é a escolha óbvia só por eficiência, e gastar a energia toda cedo (maior Potência que ela paga) vence só 50% a 54% contra usar apenas a Potência máxima.
- **Custo de uma habilidade** = 2 × Potência da habilidade, ajustado por aprimoramentos e limitações (mínimo 1).
- **Ataques e ações comuns** (sem habilidade) não gastam energia.

**Recuperação**

| Descanso | Recupera |
|---|---|
| Respiro (alguns minutos, entre uma luta e a seguinte; no máximo 3 entre dois descansos longos) | 75% da Vida máxima e a Reserva inteira |
| Descanso longo (noite ou equivalente) | Reserva e Vida por inteiro, e 1 de Determinação |

O módulo pode trocar essa tabela (por exemplo, a energia só volta com uma condição do mundo), desde que a recuperação continue limitada.

**Lutas por descanso** (revisão 24). O mestre planeja até **4 lutas Normais** por descanso longo, com um respiro entre uma e a seguinte. O descanso longo cobra: cada relógio de perigo avança 1 e uma facção age. Reserva ou Vida sacrificada num Truque só volta no descanso longo.

| Lutas Normais seguidas (1 criatura padrão), sem item | 1 | 3 | 4 | 6 |
|---|---|---|---|---|
| Herói de referência de pé no fim | 84% a 85% | 55% a 59% | 46% a 49% | até 1% |

O herói que ataca usa de 2,9 a 3,0 habilidades por luta (`tarefa4.py`, lutas Normais e Difíceis), e o que só usa Controle chega a 5,2. **A meta de 2 a 4 vale para quem ataca** (decisão do Isaac, 22/12/2026); o herói de Controle fica para as classes.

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
| Ataque | Causa dano | Dano base (já com a Força e a arma) × Multiplicador de Potência |
| Defesa | Escudo que absorve dano | 1,5 × o dano do Ataque da mesma Potência, sem contar a Força e a arma. O escudo some **no início do próximo turno de quem o criou**; o que não foi absorvido até lá se perde, e o dano que passa do escudo vai para a Vida. Um escudo novo substitui o anterior |
| Movimento | Desloca ou dá acesso a um tipo de movimento | 10 m × Potência extras, ou um modo especial |
| Controle | Impõe uma condição da lista (Lento, Desorientado, Preso, Atordoado) | A Potência mínima, a duração e o teste do alvo estão em "Controle e condições" |
| Utilidade | Efeito narrativo limitado (detectar, ocultar, curar) | Potência define alcance e duração; cura = ⌈Dano base × Potência ÷ 3⌉ (ver Cura) |

**Multiplicador de Potência** = 1 + 0,25 × Potência. Potência 1 = ×1,25; 2 = ×1,50; 3 = ×1,75; 4 = ×2,00; 5 = ×2,25. O ataque básico é ×1,00 e não gasta energia, então toda habilidade de ataque, mesmo de Potência 1, causa mais dano que ele (de 25% a 40% mais, já arredondado para cima).

**Aprimoramentos** (cada um soma +1 ao custo, exceto a Precisão)

| Aprimoramento | Efeito |
|---|---|
| Área | Atinge todos num raio curto; o dano cai pela metade. O orçamento de ameaça supõe que a Área alcança todos os inimigos da luta; quando não alcança, vale o limite de capangas do herói sem Área (regra 6 do orçamento) |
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

- **Teste do alvo.** O alvo rola d20 + Resistência, onde Resistência = Defesa passiva − 10 (Agilidade + Perícia + Bônus de Tier). A Dificuldade é a Dificuldade Normal do Tier de quem usa o Controle + Potência usada + 1. Um 20 natural resiste sempre; um 1 natural nunca resiste. Se o alvo passa, nada acontece e a energia está gasta.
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

Nenhuma passa de 55% (o maior valor em 8 sementes foi 53,1%), e nenhuma Potência acima do mínimo passa de 55% (maior: 54,1%, dentro do erro de amostragem de cerca de ±1 ponto). Chance de o Controle pegar entre iguais (Tiers 4, 7 e 10): Lento 50% a 55%, Desorientado 55% a 60%, Preso 60% a 65%, Atordoado 70% a 75%: quanto mais cara a condição, mais segura. Com o conjurador 1 Tier abaixo: 45%, 50%, 55% e 65%; com 2 abaixo (alvo com vantagem): 16%, 20%, 25% e 36%. Em grupo, no jogo solo, o Controle rende pouco contra um inimigo só (no máximo +3,6 pontos contra o chefe) e mais contra elite com capangas, até +11,7, porque os capangas caem de graça (ver Criaturas e encontros).

### Cura

- **Cura = ⌈Dano base × Potência ÷ 3⌉**, gasta a Ação, não passa da Vida máxima e não levanta quem chegou a 0 (ver Queda e última chance). A Força não aumenta a cura. Diferente do ataque, a cura não tem um "básico grátis" para comparar; por isso ela é proporcional à Potência (mesmo rendimento por ponto de energia em qualquer Potência) e não ao Multiplicador. Com o Multiplicador, a cura de Potência 1 rendia demais (74% a 78% de vitória nos Tiers 4 e 10; `tarefa2.py` refaz essa conta).
- A cura de Potência máxima é menor que o golpe forte do inimigo em todos os Tiers (por exemplo, 15 contra 21 no Tier 4 e 109 contra 147 no Tier 10).
- Quem cura (a melhor de três políticas) contra quem só ataca: Potência máxima 41,8% (Tier 1), 43,0% (Tier 2), 51,0% (Tier 4), 51,6% (Tier 7) e 49,8% (Tier 10); o maior valor em 8 sementes foi 51,9%. Cura de Potência 1 rende só 16% a 27%: vale a Potência máxima. Nos Tiers 1 e 2 a cura é mais fraca por causa do arredondamento do Dano base 5 e 6.

## Criação e progressão

O personagem melhora em dois ritmos: um ganho pequeno a cada sessão e um salto de Tier raro e dramático.

**Criação**

- **Atributos:** Força, Vigor, Agilidade, Mente e Presença (papéis em Teste básico). Distribua 10 pontos, com no máximo +3 em cada (eram 8 pontos com quatro atributos).
- **Perícias:** a lista vem do módulo. Distribua 6 pontos, com no máximo +2 em cada.
- **Habilidades:** 3 habilidades de Potência até 2, montadas pelas regras de blocos.
- **Tier inicial:** o que o módulo definir (normalmente 1).
- **Equipamento:** arma e armadura do grau do padrão do Tier (comum até o Tier 6, raro do 7 em diante; ver Itens) e **1 poção de cura**.
- **Primeiras lutas:** não há inimigo de Tier 0, e as primeiras lutas de um herói novo são de capangas.

**Criação em Tier superior.** Se a campanha começa no Tier N maior que 1, o personagem recebe 30 × (N − 1) PE para gastar na criação. Valem os tetos de Atributo e Perícia, os Espaços de habilidade e a Potência máxima do Tier; Vida e Reserva saem das tabelas.

**Ritmo curto: Pontos de Evolução (PE)**

Cada sessão dá 3 PE, mais 1 PE por objetivo pessoal cumprido, com máximo de 5 PE por sessão.

| Compra | Custo |
|---|---|
| Atributo +1 | 3 × o valor novo (de 2 para 3: 9 PE; de 4 para 5: 15 PE) |
| Perícia +1 | o valor novo (de 2 para 3: 3 PE; de 4 para 5: 5 PE) |
| Nova habilidade (se houver espaço) | 3 PE |
| Potência +1 em uma habilidade | 3 PE |

O teto de Atributo e de Perícia é o menor valor entre 5 e (2 + Tier).

**Custo crescente** (revisão 22, escolha do Isaac). Subir Atributo e Perícia fica mais caro a cada ponto, então ninguém compra tudo o que existe até o Tier 10. Mas o que pesa na luta (os 5 atributos, as 2 Perícias de ataque e defesa e 1 habilidade na Potência máxima) custa 207 PE para quem começa com atributos 3, 3, 2, 1 e 1 (conta pelas fórmulas de custo), e com 4 PE por sessão o herói tem 224 ao entrar no Tier 8: a partir daí os heróis podem ficar iguais na luta, e o que sobra para comprar são as outras Perícias e habilidades. Esse herói com tudo no teto usa o desconto do orçamento (regra 7 em Criaturas e encontros). Manter os heróis diferentes até o Tier 10 pediria um teto para a soma dos atributos, que é decisão do Isaac. Medição (`atributos.py`, 8 sessões por Tier): o que há para comprar no Tier 10 passa de 305 (custo plano) para 462 PE, e no fim do Tier 10 ainda sobram de 62 a 222 PE de compras (3, 4 ou 5 PE por sessão, começando no Tier 1 ou no 6). Por isso saiu a regra da revisão 20 ("o PE da sessão nunca passa do que ainda dá para comprar"): toda sessão volta a dar PE. O teto de Atributo e Perícia continua 5.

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

## Itens e consumíveis

Revisão 24. Arma dá dano, armadura dá Defesa, poções têm efeitos, e qualquer objeto pode ter efeitos. Item comum e item raro se trocam; o lendário é único e cresce. **O equipamento do herói é prêmio: os encontros não sobem por causa dele.**

| Grau | Arma: soma ao Dano base | Armadura: Defesa passiva | Efeitos | Perícia pedida |
|---|---|---|---|---|
| Comum | 10% | +1 | 0 | nenhuma |
| Raro | 20% | +2 | 1 | 2 |
| Lendário | 30% | +3 | até 3 | 2 |

- A porcentagem é do Dano base de quem usa, arredondada para cima e somada **antes dos multiplicadores**. No Tier 1, comum e raro dão o mesmo +1.
- Só a arma dá dano e só a armadura dá Defesa (a exceção é o efeito de proteção contra um tipo de dano, abaixo). A arma não aumenta cura nem escudo. A Defesa da armadura entra no teto de ±4, não reduz o déficit do orçamento e não soma na Resistência a Controle.
- A arma é de Força, Mente ou Presença, e o dano extra só vale em ataques com esse atributo. O dano da arma e o da Força somam.
- **O custo da arma e da armadura é a limitação:** uma de cada, presa a um atributo, com Perícia pedida.
- A Perícia pedida é a de ataque (arma), a de defesa (armadura) ou a do tema do item. Sem ela, o item vale os números de comum e não tem efeitos.
- Ativos ao mesmo tempo: a arma, a armadura e **3 itens de efeito** (os efeitos da arma e da armadura não contam entre os 3). A troca é no descanso.

**Efeitos**

- Efeito que mexe na luta é montado com os blocos de habilidade e custa Reserva (2 × Potência, até a Potência máxima do Tier). Usar é a habilidade do turno. Não ocupa Espaço.
- Efeito só de história não tem custo nem número, e **não vale como Truque**.
- Efeito fora dos blocos (um turno extra, por exemplo) só entra num módulo depois de medido.
- Famílias de exemplo: mover, perceber, controlar, proteger e curar, dobrar uma regra, social.

**Tipos de dano e proteção.** Todo ataque tem um tipo (cortante, contundente, fogo, por exemplo), e a lista vem do módulo. O ataque básico usa o tipo da arma; o tipo de uma habilidade de ataque é escolhido quando ela é montada.

- Uma armadura ou outro item de efeito pode ter **proteção contra um tipo: +2 de Defesa** contra ataques daquele tipo.
- Conta como um dos efeitos do item (raro 1, lendário até 3), pede a mesma Perícia e não gasta Reserva.
- Entra no teto de ±4 junto com a armadura, não soma na Resistência a Controle, e dois efeitos contra o mesmo tipo não somam.
- Inimigos não usam este efeito (ainda não foi medido nos pontos do encontro).

Medição (`tarefa4.py`, o melhor caso: todo golpe do inimigo é do tipo; herói e inimigo com o mesmo par; Tiers 1 a 10):

| Luta | Par raro: sem / com proteção | Par lendário: sem / com proteção |
|---|---|---|
| 1 padrão | 77% a 80% / 86% a 88% | 74% a 75% / 79% a 83% |
| 1 chefe | 56% a 67% / 74% a 81% | 57% a 66% / 63% a 74% |
| 1 padrão + 2 capangas | 63% a 68% / 78% a 81% | 61% a 64% / 69% a 74% |

Contra 1 padrão a luta continua Normal. Contra chefe e grupo, o par raro com proteção transforma uma luta Difícil em Normal ou quase; como o equipamento do herói é prêmio, o encontro não sobe. No lendário o ganho é menor, porque o teto de ±4 corta um ponto. Metade do dano, em vez da Defesa, foi medida num rascunho e descartada: o herói vencia 95% a 99%.

**Lendário.** Tem nome e é único. **Um teste falho nunca o tira do herói.** A Perícia pedida é 2 nos três estados, e os feitos ficam no Livro de consequências.

| Estado | Números | Efeitos | Como chega |
|---|---|---|---|
| Adormecido | de raro | 1 | ao ser achado |
| Desperto | de lendário | 2 | um feito próprio dele, que o jogador conhece |
| Exaltado | de lendário | 3 | um segundo feito, maior |

**Consumíveis.** A mochila tem **3 lugares**, um consumível em cada. Usar gasta a Ação e o item some. A poção de cura devolve **50% da Vida máxima**. Outros efeitos seguem os blocos, na Potência máxima do Tier, sem custo de Reserva.

**Medição** (`tarefa4.py`, herói de pé depois de 4 lutas contra 1 padrão, Tiers 1 a 10; sem item: 46% a 49%):

| Situação | De pé após 4 lutas |
|---|---|
| Só o herói com par comum / raro / lendário | 62% a 69% / 73% a 81% / 86% a 89% |
| Sem arma e armadura, 1 / 2 / 3 poções | 63% a 67% / 77% a 81% / 87% a 89% |
| Os dois lados com o par do padrão do Tier | 34% a 43% |
| Idem, herói com 1 poção | 48% a 64% |
| Inimigo com o par, herói sem item | 7% a 24% |

O começo é duro. Contra um padrão equipado, o herói recém-criado (par comum e 1 poção, Tier 1) vence 83% da primeira luta e 21% de 4 seguidas; sem nada, 47% e 4%. No Tier 7: 91% e 50%; sem nada, 56% e 8%.

Suposições: herói de referência com a arma do atributo dele e a Perícia pedida, arma e armadura do mesmo grau; poção usada com menos de 40% da Vida; no "começo" do Tier 1, o herói tem 1 ponto de ataque e 1 de Defesa a menos. **Não medido:** efeitos de item, consumíveis que não curam, arma e armadura de graus diferentes, Perícia e atributo como requisito.

## Queda e última chance

Revisão 24. Com 0 de Vida o herói cai. Nada é rolado durante o combate; sozinho, o combate acaba ali.

- **Último ato:** no momento da queda, o jogador pode escolher uma ação que sai como sucesso crítico. Depois dela, o herói morre.
- **Resistir:** sem último ato, depois do combate o jogador rola d20 + **Vigor ou Presença** (à escolha) + Perícia + Bônus de Tier, contra a dificuldade Difícil do Tier. Sem Determinação.
- O código sorteia onde pegou: **corpo, sentidos, mente ou laços**. O mestre narra a sequela dentro disso.
- Quem sobrevive acorda com 1 de Vida.

| Resultado | O que acontece |
|---|---|
| Falha crítica | Morte |
| Falha | Sequela permanente: −1 num atributo ligado à área, com um motivo na história |
| Sucesso | Sequela passageira: sai no próximo descanso longo |
| Sucesso crítico | Sem sequela |

Conta exata, Tiers 1 a 10 (`tarefa4.py`), em %:

| Herói | Morte | Permanente | Passageira | Sem sequela |
|---|---|---|---|---|
| Sem atributo nem perícia | 35 a 55 | 40 a 45 | 0 a 15 | 0 a 5 |
| Típico | 15 a 20 | 45 | 30 a 35 | 5 |
| No teto | 5 | 40 a 45 | 45 a 50 | 5 |

Não medido: o último ato e as sequelas acumuladas em muitas lutas.

## Criaturas e encontros (jogo solo)

O herói luta sozinho contra grupos; o orçamento de ameaça diz quantos inimigos cabem numa luta para ela sair Fácil, Normal ou Difícil. Os números vêm de `simulacao/tarefa3.py`, `simulacao/atributos.py` e `simulacao/capangas.py` (semente 18; revisão 25).

**Herói de referência.** As criaturas são calibradas contra o herói **montado ao máximo para a luta**: Atributo de ataque, Agilidade e as duas Perícias (de ataque e de defesa) no teto do Tier (o menor valor entre 5 e 2 + Tier), a habilidade de ataque na Potência máxima, **uma habilidade em Área** (a Potência 1 basta) e os outros atributos em 2 ou menos. Escolha do Isaac (21/12/2026, D27, revista na revisão 22 com os papéis dos atributos, D29). Como o atributo de ataque está no teto, ele dá o papel dele. A referência usada para calibrar continua a que ataca pelo **Vigor** (mais Vida), mesmo o Vigor não sendo mais atributo de ataque de personagem: é uma régua, não uma ficha que o jogador monta (D37). As que atacam pela **Força** (mais dano), pela **Mente** (mais Reserva) e pela **Presença** (Esforço +3) ficam na mesma faixa (ver abaixo). Com o custo crescente, chegar à referência custa 87 PE a partir do Tier 4 (com o custo plano, as mesmas compras custavam 37); um personagem criado no Tier 4 ou acima já a paga com o PE de criação, e quem está abaixo dela usa a regra do déficit. Contra uma criatura padrão do mesmo Tier, a referência vence 82% a 85% em todos os Tiers; o personagem típico das simulações antigas vence 11% a 37%.

**Criatura padrão** = a referência que ataca pelo Vigor, do mesmo Tier, com **ataque −1 e Defesa −3** (Agilidade 2 e Perícia de defesa 1 abaixo do teto), com as mesmas habilidades (Potência máxima do Tier) e a mesma Vida e Reserva, e sem Esforço.

| Tier | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Herói de referência: bônus de ataque / Defesa passiva | +6 / 16 | +9 / 19 | +12 / 22 | +13 / 23 | +14 / 24 | +15 / 25 | +16 / 26 | +17 / 27 | +18 / 28 | +19 / 29 |
| Criatura padrão: bônus de ataque / Defesa passiva | +5 / 13 | +8 / 16 | +11 / 19 | +12 / 20 | +13 / 21 | +14 / 22 | +15 / 23 | +16 / 24 | +17 / 25 | +18 / 26 |
| Vida (padrão e referência pelo Vigor) | 31 | 43 | 56 | 79 | 100 | 142 | 196 | 270 | 372 | 524 |
| Golpe forte (Dano base × Multiplicador da Potência máxima) | 8 | 11 | 14 | 21 | 27 | 39 | 54 | 75 | 104 | 147 |
| Reserva (padrão) | 16 | 22 | 28 | 34 | 34 | 34 | 34 | 34 | 34 | 34 |

**As quatro referências** (`atributos.py`, parte B, semente 18, 2000 lutas por célula, Tiers 4, 6, 8 e 10): todas caem na faixa pedida.

| Encontro | Ataque pela Força | Ataque pelo Vigor | Ataque pela Mente | Ataque pela Presença |
|---|---|---|---|---|
| 1 padrão (Normal) | 81% a 86%, 4,4 a 5,3 rodadas | 83% a 85%, 5,7 a 6,1 rodadas | 81% a 84%, 5,0 a 5,2 rodadas | 83% a 84%, 4,8 a 5,1 rodadas |
| 1 chefe (Difícil) | 63% a 69%, 7,5 a 8,8 rodadas | 61% a 66%, 9,2 a 10,1 rodadas | 58% a 60%, 8,3 a 9,1 rodadas | 60% a 61%, 8,2 a 9,0 rodadas |
| 1 padrão + 2 capangas (Difícil) | 64% a 68% | 64% a 69% | 65% a 67% | 64% a 65% |
| 1 elite 1 abaixo + 2 capangas (Normal) | 89% a 93% | 92% a 95% | 90% a 93% | 90% a 93% |

A última linha fica no limite do Normal. O teto do Normal é 92%, e o teste dá 3 pontos de folga (até 95%): a referência de Vigor vence 94,8% no Tier 4 (medido com 100000 lutas). Sem os papéis, os heróis de Vigor, Mente e Presença seriam o mesmo (contra o chefe no Tier 10: 60,4%, 61,1% e 62,5%). Com eles, o de Vigor aguenta mais e demora mais; contra o chefe, o mais rápido termina 1,0 a 1,2 rodada antes. Rodar o `tarefa3.py` inteiro com a referência de Mente ou de Presença foi feito só na revisão 22, antes do dano automático; não foi refeito, e os números de lá não valem mais. Por isso, quando as regras do orçamento dizem que nenhuma luta sai mais difícil que a tabela, é com o herói de medida (ataque pelo Vigor). Para Mente e Presença há um limite conhecido e aceito (regra 2 do orçamento).

**Papéis.** Cada papel muda a criatura padrão assim (vitória do herói de referência contra o papel sozinho, Tiers 1 a 10):

| Papel | O que muda | Vitória sozinho |
|---|---|---|
| Capanga | Cai com qualquer acerto, e 1 por turno do herói cai sem rolagem (ver Dano automático). Sem Reserva: só faz o ataque básico, com o dano do golpe forte e **sempre com desvantagem**. Ataque −2 (e não −1) | 98% a 100% (de 1 a 6 capangas) |
| Padrão | Nada | 83% a 86% |
| Elite | Vida × 1,5 | 56% a 62% |
| Chefe | Vida × 1,2, Reserva × 2, uma ação extra por rodada e ataque −2 (e não −1) | 57% a 68% |

- **Dano automático** (revisão 25, D36 e D38). No fim do turno do herói, **1 capanga cai** sem rolagem nem custo, e o jogador escolhe qual (a simulação derruba o de Tier mais alto). É só do lado do herói. Herói que perdeu a Ação (Atordoado) não derruba. Capanga 3 Tiers ou mais acima do herói não cai. Quem está 2 Tiers ou mais abaixo do herói usa a ficha de capanga e também cai de graça.
- A desvantagem do capanga é parte do papel. Sem ela, 6 capangas dariam 82% a 83% de vitória (Tiers 4 e 10), fora do Fácil, e não 98%.
- **Criatura 2 Tiers ou mais abaixo do herói é sempre capanga:** usa a ficha de capanga, qualquer que fosse o papel dela. O orçamento foi medido assim. Uma multidão de elites ou chefes 2 Tiers abaixo era barata demais no orçamento: com 12 elites 2 abaixo, o herói vencia só 45% a 54% das lutas (revisão 21).
- **Criatura 3 Tiers ou mais abaixo** não causa dano (regra de diferença): 6 padrões 3 abaixo deixam o herói com 100% da Vida.
- Por que padrão e elite atacam com −1 e o chefe com −2 (medido na revisão 22): com os papéis dos atributos o herói ficou mais forte contra grupos (2 padrões 1 Tier abaixo passaram de 70% para 76% a 80% de vitória, saindo do Difícil). Com −1, voltam a 69% a 75%. O chefe com −1 ficava na divisa do Mortal (49% a 58%), então ele continua com −2.

**Ação extra do chefe.** No fim de cada rodada, o chefe faz mais uma ação, que **não causa dano nem impõe condição**: escudo, Movimento ou uma ordem (chamar capangas só vale se eles já estiverem no orçamento). Esse turno extra não conta a duração das condições, e o Atordoado tira só a Ação do turno principal.

- A ação extra mexe pouco na vitória (sem ela, 61% a 65%; com o escudo, 57% a 68%). Ela existe para o chefe não ficar parado quando é atordoado e para a luta ter movimento: dura 8 a 10 rodadas, contra 5 a 7 de um duelo.
- Se a ação extra causasse dano, o chefe ficaria Mortal (30% a 32%); se impusesse Controle no herói, também ficaria Mortal (45% a 48%; o maior valor em 11 sementes foi 49,2%, com 24 000 lutas por célula). Por isso ela não ataca.

**Orçamento de ameaça.** Some os pontos de cada inimigo, pelo papel e por quantos Tiers ele está abaixo do herói. Chame de **inimigo forte** o que não é capanga e está no mesmo Tier do herói ou 1 abaixo.

| Papel | Mesmo Tier | 1 abaixo | 2 abaixo |
|---|---|---|---|
| Padrão | 10 | 6 | usa a ficha de capanga |
| Elite | 13 | 7 | usa a ficha de capanga |
| Chefe | 13 | 8 | usa a ficha de capanga |
| Capanga, numa luta sem inimigo forte | 1; ½ do 9º em diante (ver regra 8) | ½; no máximo 24 | 0; no máximo 4 junto de capangas mais fortes (ver regra 8) |
| Capanga, numa luta com inimigo forte | ½ | ¼ | 0; no máximo 2 |

**O 1º capanga da luta não conta** (revisão 25): tire da soma o capanga que mais soma. Exemplos: 1 padrão + 1 capanga = 10; 1 padrão + 3 capangas = 11; 3 capangas sozinhos = 2.

| Dificuldade | Pontos | Vitória do herói de referência |
|---|---|---|
| Fácil | até 7 | 92% ou mais |
| Normal | mais de 7 até 10 | 75% a 92% |
| Difícil | mais de 10 até 13 | 50% a 75% |
| Mortal | mais de 13 | menos de 50% |

Por que o capanga vale diferente sozinho e acompanhado: sozinhos, os capangas caem em grupo com um ataque em Área; ao lado de um inimigo forte, cada um é um golpe a mais por rodada. Um padrão sozinho dá 83% a 86% de vitória; com 2 capangas ao lado, 67% a 69%.

**Exemplos medidos** (`tarefa3.py`, parte C, semente 18; Tiers 1 e 4 a 10, os que cabem; 1500 lutas por célula, 24000 perto de um limite):

| Pedido | 1 inimigo | 2 inimigos | 3 inimigos | 6 inimigos |
|---|---|---|---|---|
| Fácil | 1 padrão 1 abaixo (6 pts): 98,7% a 99,9% | 2 capangas (1): 99,9% a 100% | 3 capangas (2): 99,7% a 100% | 6 capangas (5): 98% a 99% |
| Normal | 1 padrão (10): 83% a 86% | 1 padrão + 1 capanga (10): 81% a 84% | 1 elite 1 abaixo + 2 capangas (7½): 90% a 95% | 1 elite 1 abaixo + 3 capangas + 2 capangas 1 abaixo (8½): 86% a 92% |
| Difícil | 1 chefe (13): 57% a 66% | 2 padrões 1 abaixo (12): 61% a 75% | 1 padrão + 2 capangas (10½): 67% a 69% | 1 padrão + 5 capangas 1 abaixo (11): 73% a 76% |

Na linha do Normal, alguns valores passam de 92%, o teto do Normal: o teste dá 3 pontos de folga (até 95%), para o ruído do sorteio.

**Regras do orçamento**

1. **Acima do herói não entra no orçamento: é Mortal.** Contra um padrão 1 Tier acima o herói vence 4% a 36%; contra elite e chefe, 0% a 12%. Vencer exige Truques ou mudar a situação (regra de diferença de Tier). Não existe capanga acima do herói: contra um capanga 1 Tier acima o herói vence 100% das vezes, então ele não seria ameaça.
2. **Multidões** (revisão 25). Capangas 2 Tiers abaixo não ameaçam sozinhos (30 deles: 100%). Junto de um inimigo forte, valem 0 (antes ½) e ficam no máximo 2: um padrão com 2 (10 pontos, Normal) vence 81% a 85%; um chefe com 2 (13, Difícil), 59% a 66%; um elite 1 abaixo e um padrão 1 abaixo com 2 (13, Difícil), 48% a 55% fora do Tier 5, na divisa do Mortal. Esses números são com o herói de medida (ataque pelo Vigor). **Limite conhecido, aceito pelo Isaac em 23/12/2026 (D41):** nessa última luta, quem ataca pela Mente ou pela Presença vence só cerca de 43% a 48%; com só 1 capanga 2 Tiers abaixo, todos os heróis de referência vencem 48,7% ou mais. Passar do limite pesa mais do que o orçamento conta: com 12, o padrão cai para 75% a 81% e o chefe para 51% a 59% (Tiers 4, 7 e 10). Numa luta sem inimigo forte entram **no máximo 24 capangas 1 Tier abaixo** (24 deles: 11½ pontos, Difícil, 86% a 88%, um degrau mais fácil); com 30, o herói vencia 78%, em cima do corte (D38).
3. **Tiers 2 e 3.** A tabela erra para o lado seguro: a luta pode sair um degrau mais fácil, sobretudo com inimigos 1 Tier abaixo (2 padrões 1 abaixo: 77% a 90%, Normal em vez de Difícil). Nesses Tiers o teto de Atributo e Perícia ainda sobe 1 por Tier, então a referência se afasta mais de quem está abaixo.
4. **Herói abaixo do teto.** Déficit = (ataque da referência − ataque do herói) + (Defesa da referência − Defesa do herói). **Com déficit 2 ou mais, some o déficit inteiro** aos pontos do encontro (déficit 1 não muda nada; déficit 3 soma 3). Medido com o déficit saindo do atributo, que é o caso mais duro: o herói perde junto o papel dele (Vida, Reserva ou Esforço) e a iniciativa. Com déficits de 1 a 6 em 15 encontros e 5 Tiers (4, 5, 7, 9 e 10), incluindo só Defesa a menos: nas 11 sementes, 596 a 613 de 750 casos na faixa (79,5% a 81,7%) e só 19 a 27 (2,5% a 3,6%) mais duros que a tabela; o erro costuma ser para o lado fácil. Com o dano automático o acerto pedido ao teste passou de 85% para 78% (D39).
5. **Tier 5.** Com 2 ou mais inimigos que não são capangas 1 Tier abaixo, some 1 ponto. No Tier 5 a criatura 1 abaixo (Tier 4) já tem Atributo e Perícia no teto, e a diferença de Vida e dano entre os Tiers 4 e 5 é a menor da tabela: 1 elite 1 abaixo + 1 padrão 1 abaixo vence 48,5% no Tier 5, contra 55% a 60% nos outros Tiers. Com o ponto a mais (14, Mortal) a luta cai na faixa.
6. **Habilidade em Área.** O orçamento supõe que o herói tem uma habilidade em Área que alcança todos os inimigos. Sem ela, ou se o terreno espalha os inimigos e a Área não alcança todos, a luta pode ter **no máximo 3 capangas numa luta sem inimigo forte, ou 2 ao lado de inimigo forte** (contando os capangas 2 Tiers abaixo). Sem Área, 6 capangas (5 pontos, Fácil) deixam o herói em 83% a 85%, e 1 elite 1 abaixo + 4 capangas (8½, Normal) em 74% a 80%: a primeira já sai de Fácil. Dentro do limite, nenhuma de 56 lutas medidas sai mais difícil que a tabela para quem ataca pelo Vigor (3 um degrau mais fáceis), e com só uma Área na Potência 1 nenhuma de 68. **O Isaac decidiu em 22/12/2026 não exigir habilidade em Área na criação, porque nem todo herói vai ser de ataque.** O herói de Mente ou de Presença sem Área achava 2 lutas Difíceis mais duras que o Difícil na revisão 22; isso é de antes do dano automático e não foi medido de novo.
7. **Herói com tudo no teto** (revisão 25). Se Força, Vigor, Mente e Presença também estão no teto (além da Agilidade), **tire 3 pontos** do encontro (antes da Força eram 2), menos numa luta sem inimigo forte. Sem o desconto, esse herói acha 43 de 54 lutas um degrau mais fáceis (1 padrão: 94% a 97%; 1 padrão + 2 capangas: 84% a 87%); com ele, 54 de 54 caem na faixa (6000 lutas por célula; 54 de 54 também nas outras 10 sementes). A luta mais apertada é 1 padrão + 1 padrão 1 abaixo, que com o desconto fica Difícil: 50,5% no Tier 10, na divisa do Mortal. Com só um atributo a mais no teto, além do de ataque, não há desconto: uma revisão mediu 90 lutas assim, nenhuma mais difícil que a tabela e 6 um degrau mais fáceis.
8. **Hordas só de capangas.** Numa luta sem inimigo forte, do 9º capanga do mesmo Tier em diante cada um vale ½ (12 capangas: 9 pontos, Normal, 83% a 88%; 16: 11, Difícil, 74% a 77%). **Se falta Defesa ao herói** (Defesa abaixo da referência), não há esse ½: cada capanga do mesmo Tier vale 1, menos o 1º (medido na revisão 22, antes do dano automático: com o ½, 12 capangas contra um herói com 3 pontos a menos de Defesa davam 41% a 47%). Capangas 2 Tiers abaixo junto de capangas mais fortes ficam no máximo 4: 7 capangas + 4 deles vencem 96% a 98%. Sem o limite, 7 capangas + 30 deles venceriam 90% a 94%, já abaixo do Fácil em alguns Tiers; o limite fica, mas deixou de ser critério de teste (D39).

9. **Poção no inimigo** (revisão 24). Cada inimigo com poção de cura **soma 3 pontos**. Capanga não leva poção. Com 1 inimigo com poção (Tiers 1 a 10), a vitória cai na faixa dos pontos: padrão 65% a 68% (Difícil), chefe 35% a 43%, elite 23% a 29% e padrão + 2 capangas 46% a 49% (Mortal). Com poção em mais de um inimigo a soma erra para o lado fácil: 2 padrões 1 abaixo com poção (Mortal pela tabela), o herói ainda vence 36% a 76%.
10. **Herói atrás** (revisões 24 e 25). Se o equipamento dos inimigos é 1 ou 2 graus melhor que o do herói, **some 3 pontos**; 3 graus, 5 pontos (D39; antes 2 e 4, que com o dano automático deixavam 9% das lutas mais duras que a tabela). Vale o grau mais alto entre os inimigos e o mais baixo entre a arma e a armadura do herói. Do Tier 4 ao 10, só 1 de 504 lutas medidas sai mais dura que a tabela (0,2%; limite 6%); nos Tiers 1 a 3, nenhuma de 29.

**Inimigos equipados** (revisão 24). Todo inimigo capaz de usar item usa arma, armadura e poção (bicho sem mãos não usa). Arma e armadura do inimigo **não** entram nos pontos. O que ele carregava pode ser do herói, inclusive a poção que não bebeu: o código rola o que aparece.

| Tiers | Capanga e padrão | Elite | Chefe |
|---|---|---|---|
| 1 a 3 | comum | comum | comum |
| 4 a 6 | comum | raro | raro |
| 7 a 10 | raro | raro | lendário se tiver nome; senão, raro |

Com os dois lados no mesmo grau, as 171 lutas medidas (6 encontros, 3 graus, Tiers 1 a 10) ficam na faixa da tabela, com a folga de sempre nos Tiers 2 e 3.

**Controle em grupo** (no duelo: 45% a 53%). No jogo solo, a Ação do herói é o recurso mais caro:

- O herói que abre com Controle ganha no máximo 11,7 pontos (Lento contra 1 elite + 2 capangas, Tier 4; os capangas caem de graça, então a Ação gasta no Controle custa menos). Contra o chefe o maior ganho é 3,6; contra 1 padrão, 0,6; contra 2 padrões 1 abaixo ele só perde (até 9,4 pontos).
- Inimigos que usam Controle no herói quase sempre o ajudam (gastam a Ação deles). A exceção é um grupo tentando Atordoar: 2 padrões 1 Tier abaixo tiram até 19 pontos (69% para 50%).
- Nenhum lado muda a vitória numa faixa inteira (25 pontos).

**Suposições das medições:** o herói ataca em Área (metade do dano, custo +1, uma rolagem por alvo, todos os inimigos vivos ao alcance) quando há 2 capangas ou 3 inimigos vivos, sem contar o capanga que vai cair de graça (o herói sem Área da regra 6 derruba capangas com o ataque básico); se o único inimigo vivo é o capanga que vai cair, usa o ataque básico; senão usa a habilidade mais forte no inimigo cujo golpe ele mais reduz (golpe forte do inimigo × fração da Vida dele que um golpe do herói tira); ninguém gasta o último ponto de energia; o Esforço é usado na primeira falha que ele vira acerto; a iniciativa é d20 + Agilidade, uma rolagem para o herói e uma por papel de inimigo (os do mesmo papel agem juntos); a regra de diferença de Tier vale em grupo (2 abaixo: desvantagem e metade do dano; 3 ou mais: sem dano e Controle falha). A Área que alcança todos e a política única do herói podem favorecer o herói; um jogador que joga pior acha as lutas mais duras.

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
| Nomes dos cinco atributos no cenário (os papéis não mudam) |  |
| Regra de recuperação da energia (se diferente da padrão) |  |
| Faixa de Tiers (mínimo, inicial e teto) |  |
| Lista de Perícias |  |
| Efeitos e habilidades permitidos |  |
| Tipos de dano (de ataques, armas e proteções) |  |
| Efeitos proibidos |  |
| Limitações extras do mundo |  |
| Marco de avanço de cada Tier |  |
| Quanto a morte e a falha doem (leve, normal ou brutal: Determinação 3, 2 ou 1) |  |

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
- A Reserva de energia cobre 2 a 4 habilidades por cena, nem 1, nem 10 (medido no herói que ataca).
- Toda luta é montada pelo orçamento de ameaça; criatura acima do Tier do herói só com Truque ou mudança de situação.
- Criatura 2 Tiers ou mais abaixo do herói usa a ficha de capanga, qualquer que fosse o papel dela; a ação extra do chefe não causa dano nem impõe condição.
- No fim do turno do herói cai 1 capanga, sem rolagem; só o lado do herói tem isso.
- Numa luta sem inimigo forte há no máximo 24 capangas 1 Tier abaixo.
- Atributos: só os pontos acima de 2 dão papel, Agilidade e Vigor nunca são atributo de ataque, o dano da Força segue a tabela do Tier, e o custo crescente vale (ninguém compra tudo o que existe; o herói com tudo da luta no teto usa o desconto de 3 pontos).
- O herói tem uma habilidade em Área que alcança todos os inimigos; senão, a luta respeita o limite de capangas do herói sem Área.
- Entre dois descansos longos há no máximo 3 respiros e 4 lutas Normais.
- Cada herói usa 1 arma, 1 armadura e até 3 itens de efeito; arma e armadura presas a um atributo e a uma Perícia.
- Efeito de item que mexe na luta usa os blocos e paga Reserva (a exceção medida é a proteção contra um tipo); efeito fora dos blocos só depois de medido.
- O módulo lista os tipos de dano, e todo ataque tem um.
- Inimigo com poção soma 3 pontos, e equipamento melhor que o do herói soma 3 ou 5.
- Cada Tier tem um Marco de avanço claro, que o jogador conhece.
- Existem de 3 a 5 regras especiais do mundo, e nenhuma muda as fórmulas do núcleo.
- A lista de efeitos proibidos está preenchida.
- O Livro de consequências está aberto com o resumo de 5 linhas.

**Teste rápido de calibragem.** Simule um combate entre dois personagens do mesmo Tier. Ele deve durar cerca de 5 rodadas (de 3 a 7); na simulação da revisão 19 (com Esgotamento e a política "nunca gastar o último ponto") a média foi de 5,4 rodadas no Tier 1, 6,7 no Tier 3 (o maior valor) e 5,6 no Tier 10. Se terminar em 2 rodadas, aumente a Vida do módulo ou reduza o Dano. Se passar de 8, faça o contrário.

## Teste de estresse: mundo cósmico (Tiers 6 a 10)

O primeiro teste de estresse levou o núcleo ao extremo de poder alto e achou quatro falhas, todas corrigidas acima; o teste usa um módulo abstrato, sem cenário real.

| Falha encontrada | Medição | Correção |
|---|---|---|
| A energia deixava de limitar | Com Reserva de 10 × Tier + 4, o personagem usava habilidade em 96% a 100% dos turnos do Tier 6 em diante | Reserva = 6 × Potência máxima + 4 (+ Mente acima de 2, desde a revisão 22); agora 47% a 56% dos turnos do Tier 2 ao 10 (77% no Tier 1, que tem Reserva de 16 e custo 4) |
| Desafios do mesmo Tier ficavam triviais | Chance de passar no Normal subia de 75% (Tier 1) para 95% (Tier 6 em diante) | Dificuldade Normal tabelada por Tier; agora 65% / 40% / 15% (Normal / Difícil / Extremo) em todos os Tiers |
| A diferença de Tier ficava mais fraca nos Tiers altos | Tier 7 contra Tier 8: 14% sem Truque e 50% com 1 Truque, contra 3% e 22% nos Tiers baixos | Crescimento de 40% por Tier a partir do Tier 5; agora 4% e 29% (revisão 18) |
| Faltava regra de criação em Tier alto | Um personagem inicial no Tier 6 não tinha como ser montado | PE iniciais = 30 × (Tier inicial − 1) |

**O que se manteve:** a luta entre iguais dura de 5,6 a 6,1 rodadas do Tier 4 ao 10, e a diferença de 3 Tiers ou mais continua em 0% no combate direto, mesmo com 2 Truques (0,0% a 0,1% nas simulações da revisão 18).

**Limites do teste:** ataque, escudo, Controle, cura, Esgotamento e Assinatura foram medidos em duelo (revisões 18 e 19); criaturas e grupos, na revisão 21 (1 herói contra até 30 inimigos); os papéis dos atributos e o custo crescente, na revisão 22; a Força e o dano automático, na revisão 25. Os testes fora do combate usam um personagem típico e não um jogo real.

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

**Revisão 20 (21/12/2026, achado 5 da auditoria; substituída pelo custo crescente na revisão 22).** Regra nova: o PE da sessão nunca passa do que ainda dá para comprar (opção C de `simulacao/pe_altos.py`, escolhida pelo Isaac entre cinco medidas). Nenhum PE fica sem uso. Custo medido: com 4 PE por sessão, começando no Tier 1, 2 sessões do Tier 9 e 4 do Tier 10 saem sem PE; com 5 PE por sessão, a reserva de compras já acaba no Tier 8 (5 sessões sem PE por Tier a partir dele). Com 3 PE por sessão nenhuma sessão fica sem PE. A opção de subir o teto de Atributo e Perícia (6 e 7) foi medida e descartada: herói a 95% e 99% de vitória contra o típico.


**Revisão 21 (21/12/2026, tarefa 3 de `continuar.md`; refeita depois da revisão independente).** Escreve "Criaturas e encontros (jogo solo)": herói de referência, criatura padrão por Tier, quatro papéis, ação extra do chefe, orçamento de ameaça, multidões de Tier baixo, herói abaixo do teto e Controle em grupo. Prova: `python3 tarefa3.py` em `simulacao/`, 14 critérios, passa com as sementes 1 a 7, 18, 99 e 123 (1500 lutas por célula, cerca de 1 minuto com 4 núcleos). Os números do texto são da semente 18. Critério da tabela: 1 herói contra 1, 2, 3 e 6 inimigos de cada papel (e de 1 a 12 capangas), no mesmo Tier e abaixo, em 300 células nos Tiers 1, 2, 3, 4, 6, 8 e 10: nenhuma sai mais difícil que a tabela; 287 caem na faixa exata, 4 saem um degrau mais fáceis (1 chefe 1 Tier abaixo, 97% a 98%, contado como Normal) e 9 saem um degrau mais fáceis pela exceção dos Tiers 2 e 3. Folga de 3 pontos para o sorteio (2 desvios com 1500 lutas dão 2,6). Também passam: as 12 receitas de Fácil, Normal e Difícil com 1, 2, 3 e 6 inimigos (todas na faixa exata) e 32 combinações no topo de cada faixa (7, 10 e 13 pontos) e logo acima do Difícil, que nunca saem mais difíceis que a tabela (6 de 189 células um degrau mais fáceis).

| Regra nova | Decisão | Medição |
|---|---|---|
| Herói de referência | Montado ao máximo (escolha do Isaac) | Contra 1 padrão do mesmo Tier: 84% a 88%; o típico: 15% a 51% |
| Criatura padrão | Referência com ataque −2 e Defesa −3 | 1 padrão: 84% a 88% em todos os Tiers. O chefe varia mais entre Tiers (57% nos Tiers 1 e 2, 68% a 69% nos Tiers 3 e 4) |
| Papéis | Capanga (cai com 1 acerto, ataca com desvantagem), padrão, elite (Vida × 1,5), chefe (Vida × 1,2, Reserva × 2, ação extra) | Sozinhos: 95% a 100%, 84% a 88%, 61% a 71% e 57% a 69% |
| Ação extra do chefe | No fim da rodada, sem dano e sem condição | Com dano: 36% a 41%; com Controle: 40% a 47% |
| Orçamento | Pontos por papel e Tiers abaixo; capanga vale diferente sozinho e acompanhado; Fácil até 7, Normal até 10, Difícil até 13 | 300 células, 12 receitas e 32 combinações; nenhuma sai mais difícil que a tabela |
| Multidões | 2 Tiers abaixo vira capanga (0 ponto); no máximo 4 junto de inimigo do mesmo Tier (na rev. 22: ½ cada e no máximo 2, também com inimigo 1 abaixo); 3 abaixo não causa dano | 30 capangas 2 abaixo: 100%; chefe + 4: 51% a 56%; chefe + 12: 44% a 54% |
| Herói abaixo do teto | Déficit de 2 ou mais soma aos pontos | 298 de 336 casos na faixa; 3 mais difíceis que a tabela |

**O que a revisão independente achou e o que mudou** (cada achado conferido rodando antes de corrigir):

| Achado | Conferido | Mudança |
|---|---|---|
| 1. Elite e chefe 2 Tiers abaixo valiam ½ ponto: 12 elites (6 pontos, Fácil) venciam o herói | Sim: 12 elites 2 abaixo, 45% (Tier 7) e 54% (Tier 10); 1 padrão + 8 padrões 2 abaixo, 26% a 27% | Criatura 2 abaixo é sempre capanga; no máximo 4 delas junto de inimigo do mesmo Tier |
| 2. O capanga atacava com desvantagem sem a ficha dizer | Sim: vinha da Reserva 0 (Esgotamento). Sem ela, 6 capangas: 64% a 66% | A ficha diz "sempre com desvantagem", e o código marca isso no capanga em vez de depender da Reserva |
| 3. O teste cobria pouco o Normal e o Difícil | Sim: 7 células de Normal e 20 de Difícil | 23 e 27 células na faixa exata, mais 12 receitas e 32 combinações no topo das faixas |
| 4. O topo das faixas vazava | Sim: 8 capangas (8 pontos, Fácil) davam 89% a 90%; chefe + padrão 1 abaixo, 48% a 52% | Fácil até 7 e Difícil até 13; elite e chefe valem 13; chefe 1 abaixo vale 8; capanga acompanhado vale diferente; a regra "monte pelo meio da faixa" saiu |
| 5. A regra do herói abaixo do teto era vaga | Sim: déficit 2 saía um degrau mais difícil em 7 de 15 casos | Regra nova (déficit de 2 ou mais soma aos pontos), medida com déficits 1 a 6 |
| 6. A busca em grade citada não tinha script | Sim | A frase saiu; os valores foram ajustados medindo, e a prova é o `tarefa3.py` |
| 7. Contradições no texto | Sim, as cinco | Corrigidas: contagem de células, capanga 2 abaixo, Tiers dos exemplos, Reserva (nota abaixo da tabela de criaturas) e o parágrafo das faixas |

Também mudou a política do herói: antes ele atacava o inimigo com mais golpe forte por ponto de Vida restante, o que o fazia gastar Ações em capangas 2 Tiers abaixo, que quase não ferem. Agora ele ataca quem tem o golpe que ele mais reduz.

Faixas de vitória: as que propus primeiro (Fácil 95% ou mais, Normal 80% a 90%, Difícil 55% a 70%) tinham buracos (90% a 95% e 70% a 80%), e uma luta que caísse neles ficaria sem dificuldade. Usei faixas contíguas com os mesmos centros: Fácil 92% ou mais, Normal 75% a 92%, Difícil 50% a 75%, Mortal abaixo de 50%. **O Isaac confirmou essas faixas em 21/12/2026.**

Regressão: o motor de grupo foi acrescentado no fim de `turnos.py`. A regra de diferença de Tier entrou no ataque, no dano e no Controle só quando os Tiers diferem; a desvantagem do capanga e a ação "nada" do chefe só existem nas criaturas da tarefa 3. `tarefa1.py`, `tarefa2.py` e `pe_altos.py` dão a mesma saída, número por número, de antes da tarefa 3 (semente 18), e `npm run test:unit` (o jogo 2d6) passa.

Suposições: as da seção "Criaturas e encontros"; o herói de referência tem Vigor 2 e Reserva = 6 × Potência máxima + 4, como o típico; Truques não entram nas lutas de grupo.

Limites conhecidos: (1) a política do herói é uma só, e a Área alcança todos os inimigos vivos; um jogador que joga pior, ou um terreno que espalha os inimigos, deixa as lutas mais duras. (2) Uma luta por vez, com Vida e Reserva cheias: lutas seguidas sem descanso são a tarefa 4. (3) Nos Tiers 2 e 3 a tabela sai um degrau mais fácil em 9 das 300 células (semente 18). (4) O Controle do herói em grupo foi medido só na abertura da luta (1 ou 2 tentativas). (5) Mais de 13 capangas do mesmo Tier saem um degrau mais fáceis que a tabela (14 capangas: 66% a 70%, contados como Mortal).

**Revisão 22 (21/12/2026, atributos; integrada às tarefas 1 a 3).** O Isaac escolheu, entre 10 opções medidas, dar a cada atributo um papel na luta e fazer o custo de compra crescer (D29), e pediu que isso entrasse nas tarefas anteriores como se o núcleo tivesse nascido assim. Prova: `python3 atributos.py` (12 critérios, passa com as sementes 1 a 7, 11, 18, 99 e 123; 6000 lutas por célula no valor de um ponto, 3000 no Esforço e 2000 nas lutas, cerca de 1 minuto) e `python3 tarefa3.py` (19 critérios, refeito com as regras novas e com todos os Tiers de 1 a 10; passa com as sementes 1 a 7, 11, 18, 99 e 123). `tarefa1.py` e `tarefa2.py` dão exatamente a mesma saída: o personagem típico tem tudo em 2, então os papéis não mudam nada nele.

| Regra | Decisão | Medição |
|---|---|---|
| Papéis dos atributos | Vigor dá Vida (Bônus de Vigor = ⌈0,25 × Dano base⌉ por ponto acima de 2), Mente dá Reserva (Potência máxima por ponto acima de 2), Presença dá Esforço (+1 por ponto acima de 2, uma vez por luta), Agilidade dá Defesa e iniciativa. O ataque usa Vigor, Mente ou Presença | Cada ponto acima de 2: +2,5 a +6,4 pontos; 3 pontos: +6,0 a +12,9; +1 no ataque: +13 |
| Esforço | +1, +2 ou +3 (Presença 3, 4 ou 5) somado uma vez por luta depois de ver um teste próprio que falhou; fora do teto de ±4. Era 1d6 por dado (escolha do Isaac em 22/12/2026) | Acerto de 70% para 74%, 77% a 78% e 80%; crítico igual (20%). Presença 3, 4 e 5 valem +6, +8 a +10 e +13 pontos |
| Custo crescente | Atributo: 3 × o valor novo; Perícia: o valor novo | Sobram de 26 a 186 PE de compras no fim do Tier 10 (antes: faltavam compras com 4 ou 5 PE por sessão) |
| Corte de PE da revisão 20 | Sai | Não é mais preciso: sempre há o que comprar |
| Herói de referência | Ataque, Agilidade e as duas Perícias no teto; os outros atributos em 2 ou menos; calibrado com o que ataca pelo Vigor | Mente e Presença na mesma faixa; contra o chefe, terminam 1,0 a 1,3 rodada antes um do outro; com elas, o `tarefa3.py` não acha célula mais difícil que a tabela |
| Criatura padrão | Ataque −1 (era −2); capanga e chefe continuam com −2 | 1 padrão: 82% a 86%; 2 padrões 1 abaixo: 69% a 75% (com −2, 76% a 80%) |
| Capanga 2 abaixo ao lado de inimigo que não é capanga, do mesmo Tier ou 1 abaixo | Vale ½ ponto (era 0) e fica no máximo 2 (era 4, e só com inimigo do mesmo Tier) | Chefe + 2: 14 pontos, Mortal (51% a 61%, um degrau mais fácil); elite 1 abaixo + padrão 1 abaixo + 2: 14 pontos, 42% a 54% |
| Herói abaixo do teto | Com déficit 2 ou mais, soma o déficit inteiro, como na rev. 21; o déficit sai do atributo e leva junto o papel dele | 674 de 750 casos na faixa (90%), 11 (1%) mais difíceis que a tabela |
| Iniciativa nas simulações | d20 + Agilidade, como a regra já dizia (antes as simulações sorteavam a ordem) | O herói, com Agilidade 2 acima da criatura, age primeiro em 62% das lutas |

Tabela do `tarefa3.py` com as regras novas, em todos os Tiers de 1 a 10 (semente 18): nenhuma das 444 células sai mais difícil que a tabela; 431 caem na faixa exata, 7 saem um degrau mais fáceis e 6 pela exceção dos Tiers 2 e 3; as 12 receitas caem na faixa exata e as 37 combinações do topo nunca saem mais difíceis (45 de 356 células um degrau mais fáceis).

**Correções da revisão independente da revisão 22** (22/12/2026, aprovadas pelo Isaac; cada achado conferido rodando antes de corrigir):

| Achado | Conferido | Mudança |
|---|---|---|
| 1. Capangas 2 abaixo só valiam ½ (e tinham limite) ao lado de inimigo do mesmo Tier; ao lado de inimigo 1 Tier abaixo valiam 0 | Sim: elite 1 abaixo + padrão 1 abaixo é Difícil (13 pontos, 58% a 60%); com 12 capangas 2 abaixo continuava 13 pontos e saía 36% a 46%, Mortal | O ½ e o limite valem também com inimigo 1 Tier abaixo, e o limite caiu de 4 para 2: com 4, a diferença para 12 capangas ao lado do chefe era de só 5 a 6 pontos, perto do sorteio |
| 2. Dois critérios do `tarefa3.py` tinham sido afrouxados para passar | Sim | Voltaram à forma original e o núcleo passa neles: ao lado do chefe, 2 capangas dão 52% a 54% e 12 dão 43% a 45% (10 sementes); a ação extra de Controle deixa o chefe abaixo de 50% sem folga (48% a 49,5%). As duas contraprovas usam 6000 lutas por célula em vez de 1500: o limite é o mesmo, a medida fica mais precisa. A margem do Controle é fina (0,5 ponto na pior semente) |
| 3. Textos desatualizados e números sem script | Sim | Controle em grupo +4,6 (e não +5,5); a criatura tem Agilidade 2 e Perícia 1 abaixo; o ganho do Esforço está em `atributos.py` (parte F) e as referências de Mente e de Presença rodam no `tarefa3.py` |

Os pontos de equilíbrio que a revisão também apontou: o Isaac escolheu em 22/12/2026 trocar os dados de Esforço pelo bônus fixo, porque o 3º ponto de Presença valia +10 a +11 (o de Vigor, +2,5 a +3,5) e o 4º não dava nada na luta. Agora o 3º vale +5,5 a +6,2 e todo ponto conta. O Vigor não mudou. Atributo abaixo de 2 continua sem custo na luta, porque fora dela já piora os testes daquele atributo.

**Correções da segunda revisão independente** (22/12/2026, sobre o commit 2e0d01e; o Isaac mandou corrigir na branch; cada achado conferido com medições próprias antes de mudar, e cada furo entrou num teste do `tarefa3.py` que o pegaria):

| Achado | Conferido | Mudança |
|---|---|---|
| 1. Grave: o orçamento só valia para herói com habilidade em Área, e a regra não dizia | Sim: sem Área, 6 capangas (Fácil) 24% a 25%; 1 elite 1 abaixo + 4 capangas (Normal) 29% a 37%. Com a Área pegando só 4 por vez, 1 padrão 1 abaixo + 5 capangas (Normal) 69% a 76% e 14 capangas 1 abaixo (Fácil) 41% a 60% | A referência tem uma Área (Potência 1 basta) que alcança todos; sem ela, ou com a Área sem alcançar todos, no máximo 3 capangas sozinhos ou 2 ao lado de outro inimigo (regra 6). Teste H: herói sem Área dentro do limite e só com a Área na Potência 1 |
| 2. A regra do herói abaixo do teto errava para o lado perigoso quando o déficit sai do atributo | Sim: com o papel perdido junto, 7% a 8% dos casos mais difíceis (3 sementes) | Volta a regra da rev. 21 (déficit inteiro, a partir de 2): 1% a 3% mais difíceis, 90% a 92% na faixa. O teste G agora tira o papel do atributo junto com o déficit e roda nos Tiers 4, 5, 7, 9 e 10 |
| 3. O Tier 5 não era testado e tinha luta Difícil saindo Mortal | Sim: 1 elite 1 abaixo + 1 padrão 1 abaixo, 48% no Tier 5 (57% a 62% nos Tiers 4, 6 e 7); 2 padrões 1 abaixo + 2 capangas 1 abaixo, 45% | No Tier 5, 2 inimigos que não são capangas 1 abaixo somam 1 ponto (regra 5), medido antes de adotar. O teste roda todos os Tiers de 1 a 10 |
| 4. Depois do Tier 7 dá para comprar tudo o que pesa na luta, e os heróis voltam a ficar iguais | Sim: tudo da luta no teto custa 171 PE, e o herói tem 192 ao entrar no Tier 7; com tudo em 5, 20 de 54 lutas saem um degrau mais fáceis | Só o ajuste de dificuldade: 2 pontos a menos, fora de luta só de capangas (regra 7); 54 de 54 na faixa (teste I, com 6000 lutas por célula, porque 1 chefe 1 abaixo + 1 padrão 1 abaixo fica em 49% no Tier 8 e com 1500 lutas o sorteio o jogava abaixo do piso em metade das sementes). A frase do custo crescente foi corrigida. Um teto para a soma dos atributos fica para o Isaac decidir |
| 5. Horda só de capangas sem limite | Sim: 7 capangas + 30 capangas 2 abaixo (7 pontos, Fácil) 84% a 92% | No máximo 4 capangas 2 abaixo junto de capangas mais fortes (regra 8; teste J). O revisor propôs 10, mas com 10 quem ataca pela Mente vence só 87% a 90% |
| Textos 6 a 10 | Sim | Valor de cada ponto além do 3º, como usar o Esforço (o mestre diz por quanto faltou), 87 PE contra 37 (e não 28), contagem de critérios no `plano.md`, comentário do chefe no `turnos.py` |

**Segunda rodada da revisão** (22/12/2026, sobre o commit 1b6bbef; veredito: pode juntar, com ressalva):

- O ½ do 9º capanga errava para o lado perigoso quando falta Defesa ao herói: com 3 pontos a menos de Defesa, 12 capangas davam 41% a 47% (tabela: Difícil). Agora, se falta Defesa, todos os capangas valem 1 (regra 8), e o teste G mede também só Defesa a menos (déficits de Defesa 2 e 3).
- A tabela do orçamento aponta para a regra 8 na linha do capanga.
- Regra 6: a frase sobre a Área na Potência 1 estava errada (o robô do teste só usava a Área com 2 capangas vivos). O Isaac decidiu não exigir Área na criação, porque nem todo herói vai ser de ataque; o herói de Mente sem Área fica como limite conhecido, com os números do revisor.
- Para a tarefa 4: o orçamento foi medido só com heróis que vencem atacando; faltam heróis de defesa, cura e Controle.

Um ajuste a mais, que nenhum revisor pediu: com os Tiers 5, 7 e 9 no teste, 15 de 444 células saíam um degrau mais fáceis (limite: 3%), 8 delas de 12 capangas do mesmo Tier (12 pontos, Difícil, mas 79% a 82%). Em vez de afrouxar o critério, a regra 8 faz o 9º capanga do mesmo Tier em diante valer ½ numa luta só de capangas: 12 capangas passam a 10 pontos (Normal) e o limite conhecido "mais de 13 capangas saem um degrau mais fáceis" some (14 capangas: 11 pontos, Difícil, 73% a 75%). Esse desconto não se soma ao da regra 7: numa luta só de capangas, o herói com tudo no teto não tira os 2 pontos (com eles, 10 capangas saíam Fácil e o herói vencia 88% a 91%).

Suposições: as da seção "Criaturas e encontros"; o valor de um ponto de Mente foi medido com o herói gastando a sobra de Reserva numa habilidade menor (a política das outras simulações só usa a Potência máxima, e com ela o primeiro ponto de Mente vale 0); a Presença usa o Esforço só nos ataques.

Limites conhecidos: (1) Controle e cura (tarefa 2) foram medidos com o personagem típico, que tem tudo em 2; com os papéis, um herói de Vigor alto aguenta mais Controle e cura menos em proporção, e isso não foi medido. (2) O Esforço em testes de Perícia fora da luta não foi simulado. (3) Nos Tiers 1 a 3 o custo crescente deixa o herói real abaixo da referência por mais tempo, e a regra do déficit cobre isso.

**Revisão 23 (22/12/2026, risco antes do dado e Determinação; tarefa 3c).** Decisões do Isaac (D30, D31): Determinação e Esforço separados por tipo de teste; Determinação e sucesso com custo só nos riscos arriscado e desesperado. Regra na seção "Risco antes do dado e Determinação"; o Esforço passa a valer nos ataques e nos testes de risco controlado. O motor de lutas não muda, porque os ataques não mudam. Verificações: 8 critérios novos em `regras.py` e 5 em `risco.py`.

**Revisão 24 (22/12/2026, descanso, itens e queda; tarefa 4).** Desenho aprovado pelo Isaac (`../superpowers/specs/2026-12-22-d20-descanso-itens-design.md`), com duas decisões depois da simulação: a meta de 2 a 4 habilidades vale para quem ataca, e o herói atrás soma 2 pontos em todos os Tiers. Uma terceira decisão veio na revisão do texto: efeito de proteção contra um tipo de dano. Prova: `python3 tarefa4.py` em `simulacao/` (7 critérios) e 26 verificações novas em `regras.py`. Sem item, o motor dá as mesmas saídas de antes (`tarefa1.py`, `tarefa2.py`, `tarefa3.py`, `atributos.py`, `pe_altos.py`).

| Regra nova | Decisão |
|---|---|
| Descanso | 3 respiros de 75% da Vida e a Reserva inteira (antes: 25% da Reserva, um por cena); o descanso longo cobra relógios e uma facção; 4 lutas Normais |
| Itens | Comum, raro e lendário; arma dá dano, armadura dá Defesa; efeitos pelos blocos; lendário que desperta |
| Tipos de dano | Todo ataque tem um tipo, listado no módulo; um efeito de item dá +2 de Defesa contra um tipo |
| Consumíveis | Mochila de 3 lugares; poção de cura de 50% da Vida |
| Inimigos | Usam arma, armadura e poção; poção soma 3 pontos; herói atrás soma 2 ou 4 |
| Queda | Último ato ou resistir com Vigor ou Presença; sequela em corpo, sentidos, mente ou laços |

Achado aberto: o herói que só ataca com o golpe básico e gasta a Reserva em defesa, cura ou Controle vence duelos contra 1 padrão (52% a 92%), mas vence menos grupos do que a tabela promete (1 padrão + 2 capangas, faixa de 50% a 75%: 32% a 43% só com defesa, 31% a 56% só com cura, 22% a 32% só com Controle). O robô do teste é simples (nunca usa habilidade de ataque), então é o pior caso. Fica para a tarefa das classes.

**Revisão 25 (23/12/2026, Força e dano automático contra capangas; plano 1 de 3 da tarefa 8d2).** Decisões do Isaac (D35 a D39), sobre o desenho `../superpowers/specs/2026-12-23-d20-classes-companheiro-design.md`. Companheiro, classes e afinidade, do mesmo desenho, ainda não entraram. Prova: `regras.py` (83 verificações); `tarefa3.py` (18 critérios), `atributos.py` (14) e `tarefa4.py` (7), que passam nas sementes 18 e 1 a 10; `tarefa2.py` (21) e `pe_altos.py` (2), rodados nas sementes 18, 1 e 2; `capangas.py`, nas sementes 18, 1 e 2: das 4516 células medidas, 1756 ficam fora do orçamento e não são julgadas; nas 2760 dentro dele, com o herói de Vigor, nenhuma sai mais difícil que a tabela escolhida (nem dois degraus mais fácil).

| Regra | Decisão | Medição |
|---|---|---|
| Força | Quinto atributo, ataca no lugar do Vigor; dano da tabela no Dano base; criação com 10 pontos | Nos Tiers 5 a 10 cada ponto soma +1,6 a +4,8 (11 sementes, média das lutas); nos Tiers 1 a 4 só o 1º ponto, +4,6 a +6,8 |
| Dano automático | 1 capanga cai por turno do herói, sem rolagem | Muda os pontos de todo encontro com capangas |
| Pontos do capanga | Sem inimigo forte: 1 e ½ (2 abaixo: 0); com inimigo forte: ½, ¼ e 0; o 1º da luta não conta; no máximo 24 capangas 1 abaixo (D38) | `tarefa3.py`, com o herói de Vigor: nenhuma de 444 células mais difícil que a tabela |
| Regra 7 (tudo no teto) | Tira 3 pontos (antes 2) | 54 de 54 na faixa |
| Herói atrás | Soma 3 ou 5 (antes 2 ou 4) (D39) | 1 de 504 lutas mais dura (0,2%) |
| Testes | Déficit pede 78% de acerto; contraprovas sem desvantagem e sem Área pedem só sair de Fácil; a da horda sem limite saiu (D39) | Déficit: 79,5% a 81,7% nas 11 sementes |

Herói que não usa habilidade de ataque (`tarefa4.py`, só relatado; semente 18): 1 padrão + 2 capangas dá 66% a 76% só com defesa, 65% a 88% só com cura e 39% a 53% só com Controle (faixa do Difícil: 50% a 75%). O de Controle continua para as classes.

Limites conhecidos: (1) a vitória do herói de Vigor em 1 elite 1 abaixo + 2 capangas no Tier 4 fica a 0,2 a 0,3 ponto do limite do teste para o Normal, 95% (100000 lutas). (2) A Força tem folga pequena no menor ganho (+1,6, mínimo 1,5). (3) O orçamento é para o herói sozinho; a dupla com companheiro é o plano 2. (4) Aceito pelo Isaac em 23/12/2026 (D41), sem mudar regra nem código: 1 elite 1 Tier abaixo + 1 padrão 1 Tier abaixo + 2 capangas 2 Tiers abaixo custa 13 pontos (Difícil; no Tier 5, 14 pela regra 5), mas o herói de Mente ou de Presença vence só cerca de 43% a 48%. Com 12000 lutas por célula, nos Tiers 4, 6, 8 e 10: Mente 42,9% / 47,8% / 43,8% / 45,0%; Presença 42,7% / 47,9% / 43,7% / 44,8%; Vigor 48,6% a 54,7%; Força 48,7% a 55,6%. Com só 1 capanga 2 abaixo, todos vencem 48,7% ou mais. A revisão final mediu, nos Tiers 4, 7 e 10, as lutas com Área de preço até Difícil para Força, Mente e Presença (1503 células): essa foi a única falha de peso. Duas outras ficam na divisa no Tier 4: Presença contra 2 padrões 1 abaixo + 3 capangas (46,5%) e Força contra padrão + elite 1 abaixo + 1 capanga (46,9%). (5) Se a Força soma em ataques de outro atributo está por decidir (com as classes); hoje as simulações somam.
