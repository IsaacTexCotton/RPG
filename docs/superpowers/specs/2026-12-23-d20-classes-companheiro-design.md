# Núcleo d20: Força, classes base e companheiro (tarefa 8d2), desenho

Situação: **aprovado pelo Isaac em 23/12/2026**. O plano 1 de 3 (Força e dano automático) está feito; o companheiro e as classes não foram programados. Onde está **(proposta)**, a ideia foi minha e ele aprovou
junto com o desenho.

## Para que serve

Cada jogador escolhe como joga sem ficar mais fraco por isso, anda com um companheiro que parece uma pessoa, e tem classes base que depois se abrem em variantes.

**Fora deste desenho:** as variantes e evoluções em si (uma base por vez, depois), o motor do app (8g) e módulos.
**Seria fracasso:** companheiro que parece boneco, classe que é só uma lista de habilidades, afinidade que vira número para acumular, herói de suporte que não funciona nem com equipe.

## Decisões do Isaac

1. Heróis de defesa, cura e Controle podem contar com a equipe.
2. O companheiro age sozinho e precisa ser realista: personalidade e vontade.
3. A afinidade sobe e desce com as ações do jogador, em 5 níveis.
4. A afinidade muda a história e a atitude na luta, sem bônus de número.
5. Classes base que dão origem a variantes, com evoluções.
6. A Força é o quinto atributo (D35), com a tabela de dano dos Tiers 6 a 10.
7. O Líder comanda; curar é coisa de variante e de habilidade.
8. Depois da pesquisa de sistemas (23/12/2026): dano automático contra capangas, companheiro com ficha menor e limite para
   a afinidade, novo poder do Estudioso e variantes em 3 degraus. Os detalhes marcados como **(proposta)** são meus.

## Caminhos considerados

| Assunto | Opções | Escolha |
|---|---|---|
| O que é a classe | só um pacote de habilidades (barato, sem identidade); um poder próprio | poder próprio **(proposta)** |
| O que dá a base | o papel (atacar, proteger, curar, controlar); o atributo (cada um já tem papel medido) | atributo **(proposta)** |
| Companheiro | age sozinho; aceita ordens; o jogador controla | age sozinho (Isaac) |
| Quem escolhe a ação dele | o mestre (mais solto, não dá para medir); o código, por regras | o código **(proposta)** |
| Equilíbrio entre escolhas | teto por Tier com troca de dano por acerto; os tetos de hoje | os tetos de hoje |
| Dinâmica da luta | dado que soma no ataque a cada rodada; dano automático em capangas | dano automático (Isaac) |
| Herói de apoio | duas ações por turno; falha parcial no Controle; a equipe | falha parcial no Estudioso e a equipe |

## Atributos

| Atributo | Ataca? | Papel na luta |
|---|---|---|
| Força | sim | dano a mais no Dano base (tabela abaixo); testes de força |
| Mente | sim | Reserva |
| Presença | sim | Esforço |
| Vigor | não | Vida; testes de resistência física |
| Agilidade | não | Defesa e iniciativa |

Como hoje, só os pontos acima de 2 dão papel. Cada habilidade de ataque usa Força, Mente ou Presença.

**Dano a mais**

Entra no Dano base, antes do multiplicador de Potência, como o da arma (foi assim que a tabela foi medida; o texto
anterior dizia "por acerto"). Então ele também cresce com a Potência, vale metade na Área e dobra no crítico. Não aumenta
cura nem escudo.

| Tier | Força 3 | Força 4 | Força 5 |
|---|---|---|---|
| 6 | +1 | +2 | +3 |
| 7 | +1 | +2 | +4 |
| 8 | +2 | +4 | +8 |
| 9 | +2 | +4 | +10 |
| 10 | +3 | +6 | +12 |

Tiers 1 a 5: sem valores. +1 de dano ali já vale +5 a +11 pontos de vitória; saem da medição completa.

O que a Força muda no resto:
- A criação passa de 8 para **10 pontos** de atributo, para o personagem típico continuar com 2 em tudo **(proposta)**.
- A criatura padrão **não muda de números** **(proposta)**.
- O herói de referência (a régua do orçamento) **continua o de hoje**: a medição completa não confirmou a troca para a Força
  (decisão do Isaac em 23/12/2026, D37). É uma régua, não uma ficha que o jogador monta.
- A regra 7 do orçamento (tudo no teto) e o custo crescente são medidos de novo.

## Capangas: dano automático

No fim do turno do herói, **1 capanga cai** sem rolagem nem custo. É um só por rodada para a dupla, e o jogador escolhe
qual **(proposta)**. Só o lado do herói tem isso.

Teste de partida (script descartável, sem companheiro, Tiers 6, 8 e 10; 1 padrão + 2 capangas, faixa de 50% a 75%):

| Herói | Hoje | Com dano automático |
|---|---|---|
| Atacante | 64% a 66% | 76% a 77% |
| Só defesa | 35% a 39% | 60% a 67% |
| Só cura | 51% a 52% | 81% a 82% |
| Só Controle | 24% a 28% | 40% a 47% |

Sem Área, contra 6 capangas: de 25% para 84%. Os pontos do capanga no orçamento **têm de ser medidos de novo**, e as
regras 6 e 8 do orçamento (limite de capangas sem Área e hordas) são revistas.

## Classes base

Uma por atributo; herói e companheiro usam as mesmas. "Aliado" é o outro da dupla. Todos os poderes são **(proposta)**, menos o comando do Líder, e nenhum foi medido.

| Classe | Atributo | Poder próprio | Fora da luta: vantagem em |
|---|---|---|---|
| Guerreiro | Força | ao derrubar um inimigo, faz um ataque básico em outro (1 vez por turno) | feitos de força |
| Guardião | Vigor | o escudo que cria cobre ele e o aliado: um só total para os dois | aguentar e proteger alguém |
| Batedor | Agilidade | ataca com vantagem quem ainda não agiu na luta | se esconder e achar o caminho |
| Estudioso | Mente | quando o Controle dele falha por pouco, o alvo ainda fica Lento por 1 turno | saber e decifrar |
| Líder | Presença | 1 vez por luta, no fim do turno dele, o aliado age mais uma vez | convencer e organizar |

Cada classe sugere 3 habilidades prontas, montadas pelas regras de blocos; o jogador pode trocar.

"Falhar por pouco" no poder do Estudioso: o alvo passar da Dificuldade por menos de 5; um 20 natural resiste por inteiro
**(proposta)**. É a única exceção à regra "se o alvo passa, nada acontece".

### Variantes (desenho seguinte)

Cada variante tem **3 degraus**, e cada degrau oferece 2 ou 3 opções de mesmo custo que mudam o que o personagem faz,
sem só somar números. Começa com 2 variantes por classe **(proposta)**.

## Companheiro

- **Um por vez**, do mesmo Tier do herói **(proposta)**.
- **Ficha menor que a do herói:** o poder da classe e **2 habilidades**, contra 3 ou mais do herói. O código monta atributos
  e habilidades pela classe e pelo Tier; não há compra de PE para ele **(proposta)**.
- **Evolução e itens (proposta):** sobe de Tier junto com o herói, usa o equipamento do grau padrão do Tier e o jogador
  pode lhe dar itens. A Determinação é só do herói.
- **Ficha:** nome, classe, temperamento, vontade, afinidade e lembranças. Aproveita o que o jogo já guarda por NPC (D17).
- **Temperamento**, lista fechada para o código poder agir **(proposta)**:
  - Ousado: ataca o inimigo mais perigoso e gasta energia cedo.
  - Cauteloso: se protege ou se cura antes de atacar.
  - Protetor: cuida de quem está pior.
- **Vontade:** texto livre do que ele quer. O mestre usa na história e para sugerir mudança de afinidade.
- **Na luta:** o código escolhe a ação pela classe, temperamento e afinidade, e rola. O mestre narra e dá a voz.
- **Queda:** a mesma regra do herói, sempre pelo teste de Resistir **(proposta)**.
- **Se o herói cair** e o companheiro estiver de pé e não for Hostil, a luta continua com ele. Vencendo, o herói faz o teste de Resistir; caindo o companheiro, vale a regra de hoje **(proposta)**.

### Afinidade

| Nível | Na história | Na luta |
|---|---|---|
| Hostil | rompe, vai embora e pode voltar como inimigo | se ainda estiver no grupo, só se defende |
| Desconfiado | responde seco, esconde coisas | cuida de si primeiro |
| Neutro | cumpre o combinado | faz o papel da classe |
| Amigo | confia e se abre | protege o herói e se arrisca |
| Devotado | põe o herói acima da vontade dele | entra na frente do golpe que derrubaria o herói, e pode morrer |

- Ninguém vai embora nem trai no meio de uma luta.
- Começa em Neutro e muda no máximo um nível por cena **(proposta)**.
- **A afinidade não pode virar bônus escondido:** entre Desconfiado, Neutro e Amigo a vitória muda no máximo 5 pontos
  **(proposta)**. Hostil e Devotado mudam mais, e o quanto é relatado.
- O mestre sugere subir ou descer e diz o motivo; o código aplica e guarda o motivo como lembrança **(proposta)**.

## Prova

Em `docs/nucleo-d20/simulacao/`, com as verificações novas em `regras.py` primeiro (veja falhar):

1. Cada ponto de Força acima de 2 vale na luta, sem passar de +1 no ataque, nos Tiers 6 a 10, medido na média de 6 lutas
   diferentes (contra uma só ficha o ganho vem em degraus, D37); valores dos Tiers 1 a 5 achados ou relatados como sem solução.
2. O orçamento refeito com o dano automático (pontos do capanga e regras 6 e 8), para o herói só e para a dupla: quanto
   o companheiro pesa, e as faixas de Fácil, Normal e Difícil com a dupla (folga de 3 pontos).
3. Heróis de defesa, cura e Controle, com companheiro, dentro das faixas (a prova do plano).
4. Cada classe base, como herói e como companheiro, dentro das faixas.
5. Os cinco níveis de afinidade: Desconfiado, Neutro e Amigo a no máximo 5 pontos um do outro; Devotado e Hostil relatados.
6. Quantas vezes o Devotado pode entrar na frente sem tirar a luta da faixa.

Antes de juntar na `main`: o fluxo "Simulações do núcleo d20", com 11 sementes.

## Fica com quem executar

- Os números que este desenho deixa em aberto (pontos do capanga, limite do Devotado, Força nos Tiers 1 a 5).
- A ordem dentro da tarefa: Força; depois o dano automático e a dupla no orçamento; depois as classes; depois a afinidade.
- Texto no `nucleo-d20.md` (rev. 25), checklist anti-quebra, `README.md` das simulações, `CHANGELOG.md`, `plano.md`, `decisoes.md` e `continuar.md`.
- `app/`, `testes/` e `docs/regras.md` não mudam.
