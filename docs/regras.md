# Regras do jogo (v0.2: núcleo fixo + módulos)

Campanha **nova** joga em d20 (abaixo, "Campanha em d20"). Campanha começada antes segue em 2d6, como descrito no resto deste arquivo.

## Personagem
- Quatro atributos: Corpo, Mente, Lábia, Furtividade. Um vale +2, outro +1, os dois restantes 0. Máximo +3 com melhorias.
- Vida e Determinação vêm do módulo de letalidade. Vida zerada abre a última chance (abaixo).
- Itens (até 30), um vínculo com alguém do mundo, e o local atual.
- O herói por dentro (opcional, na Sessão Zero): quem ainda importa para ele, o que teme perder, o que quer no fim. Em branco, o mestre decide em segredo. As respostas dadas vão ao mestre em toda jogada, não só na abertura.
- Limites: o que não aparece no jogo, e o que só acontece fora de cena.

## Teste
Role 2d6 e some o atributo.

| Total | Resultado |
|---|---|
| 10 ou mais | Sucesso pleno |
| 7 a 9 | Sucesso com custo ou complicação |
| 6 ou menos | Falha, e o mundo avança |

O mestre só pede teste quando a falha muda alguma coisa. Uma tentativa, um teste: repetir o mesmo objetivo na cena exige que algo tenha mudado.
Com "Eu mesmo toco para rolar os dados" ligado, a rolagem espera o toque do jogador (ou 90 s). As esperas de um mesmo teste (rolar, Determinação, última chance) somam no máximo 130 s, porque a plataforma corta a ferramenta em 150 s.

### Risco antes do dado (núcleo, igual em toda campanha)
1. O mestre declara o risco e a consequência antes do dado. Os dois aparecem no cartão do teste.
2. Risco desesperado: o jogo para e o jogador escolhe entre **Rolar 2d6** e **Mudar de ideia**. Mudar de ideia desfaz a jogada e devolve a ação para a caixa de texto. Sem resposta em 2 minutos, a jogada também é desfeita.
3. O código aplica a consequência declarada; o mestre não consegue esquecer ou suavizar a falha.
4. Depois do dado, se o resultado não for sucesso pleno, o jogador pode gastar 1 Determinação para subir um nível (ou aceitar; sem toque em 90 s, aceita). Nunca na última chance nem numa falha crítica.

| Risco | Na falha | No sucesso com custo |
|---|---|---|
| Controlado | Complicação ou 1 segmento de relógio | Complicação pequena |
| Arriscado | 1 de vida, ferimento leve, 2 segmentos ou perda de item | 1 segmento ou complicação |
| Desesperado | 2 de vida, ferimento grave, 3 segmentos ou captura | 1 de vida, ferimento leve ou 2 segmentos |

O mestre escolhe o tipo de dano (`harm`); o tamanho vem da tabela. Dano que não cabe no nível vira complicação.

### Ferimentos, descanso e morte
- **Ferimento** tem nome e tira 1 de um atributo enquanto estiver aberto. O leve sai com descanso; o grave exige tratamento e tempo. Com 3 ferimentos abertos, o próximo zera a vida.
- **Descanso** recupera 2 de vida, 1 Determinação, os ferimentos leves, a energia e os usos de habilidade. Em troca, cada relógio de perigo avança 1 (menos o da dívida de poder) e uma facção age.
- **Vida zerada** abre a última chance: 2d6 sem atributo e sem Determinação, rolados pelo código. O resultado segue a letalidade.
- **Se o herói morrer**, o mestre escreve um epílogo. Depois, o jogador pode criar outro herói no mesmo mundo, com diário, NPCs, relógios e segredos mantidos, ou encerrar pela opção Nova campanha.

## Campanha em d20
Vale para toda campanha criada a partir da D43. O que não está aqui (vida, dano, ferimentos, descanso, morte, módulos, relógios e memória) é igual ao 2d6.

- **Atributos:** um vale +4, outro +2, os outros 0. Melhorias levam até +5.
- **Teste:** d20 + atributo contra a Dificuldade, declarada pelo mestre antes do dado.

| Dificuldade | Fácil | Normal | Difícil | Extremo |
|---|---|---|---|---|
| Número a alcançar | 5 | 10 | 15 | 20 |

Sem Dificuldade declarada, vale Normal.

| Total comparado à Dificuldade | Resultado |
|---|---|
| 10 ou mais acima | Sucesso crítico: o mestre dá um benefício a mais |
| 5 ou mais acima (no controlado, qualquer valor que alcance) | Sucesso pleno |
| Alcança e passa por menos de 5 (só arriscado e desesperado) | Sucesso com custo |
| Abaixo | Falha |
| 10 ou mais abaixo | Falha crítica: a consequência da falha, e um fato no diário |

20 natural sobe um grau; 1 natural desce um.

- **Toque:** o cartão mostra Dificuldade, risco e consequência e espera o toque em **Rolar d20** (ligado de fábrica; sem toque em 90 s, rola sozinho; no desesperado, sem resposta em 2 minutos, a jogada é desfeita).
- **Determinação:** só no arriscado e no desesperado; sobe um grau, nunca acima de sucesso pleno. Numa falha crítica não é oferecida (D44).
- **Luta:** cada ataque é um teste; a consequência declarada é a resposta do inimigo. O mestre conta o progresso num relógio (fraco 2, forte 4, chefe 6; 1 no sucesso ou no custo, 2 no crítico, nada na falha).
- **Fuga e outros objetivos longos (D46):** o mestre conta o progresso num relógio que o jogador vê (simples 2, difícil 4, muito difícil 6; mesma contagem da luta). Cheio, o herói conseguiu: o relógio de perigo daquilo sai, e a ameaça só volta por um motivo novo, com sinais antes. Quem cumpre isso é o mestre; o código não confere.
- **Última chance:** d20 sem bônus e sem Determinação. 17 ou mais usa a coluna "10+" da letalidade, 9 a 16 a "7 a 9", 8 ou menos a "6 ou menos".
- **Oráculo:** d20. 1 a 7 não; 8 a 13 sim, mas com complicação; 14 a 20 sim.
- **Dados soltos:** d20 por padrão; pedido de d6 vira d20.

## Registro da sessão
Por fora da campanha, o jogo conta jogadas, testes por risco e resultado, Determinação gasta, vida perdida e erros. No menu, "Como foi a sessão" pede uma nota de 1 a 5 e uma frase (opcional) e copia um relatório, sem história, nomes ou segredos. Jogada desfeita ou interrompida não conta. A vida perdida é a soma do dano sofrido; cura e última chance não abatem. Sem servidor, as contagens esperam na página aberta e entram quando ele volta; se a página fechar antes, se perdem. Depois de 3 horas parado, ou ao trocar entre campanha 2d6 e d20, começa outra sessão; a anterior fica guardada.

## Módulos (escolhidos na Sessão Zero)

### Letalidade
| Nível | Vida | Determinação | Última chance: 10+ | 7 a 9 | 6 ou menos |
|---|---|---|---|---|---|
| Heroica | 6 | 3 | Escapa com 1 de vida | Sobrevive com sequela | Perda grave, sem morte |
| Dramática | 6 | 2 | Escapa com 1 de vida | Sobrevive com sequela | Morre |
| Brutal | 4 | 1 | Sobrevive com sequela | Morre | Morre |

Sequela é a perda permanente de 1 ponto em um atributo, com um motivo na história (o mestre escolhe e registra). Na última chance, 6 ou menos sai em 15 de 36 combinações (42%).

### Poder (o nome do recurso é livre: mana, chakra, fé, bateria)
| Tipo | Como se paga | Quando acaba |
|---|---|---|
| Nenhum | Não há poderes | – |
| Energia | 1 a 3 pontos por uso, de uma reserva de 6 | Não usa até descansar |
| Usos por descanso | Cada habilidade funciona uma vez | Volta ao descansar |
| Custo pessoal | 1 ponto de sanidade, memória ou humanidade, de 6 | Não volta com descanso; em 0, abre a última chance |
| Livre com preço | O jogador descreve o efeito e o mestre diz o preço antes do teste | Não acaba; a dívida vira um relógio de 6 |
| Energia e custo pessoal | Energia; quando ela acaba, o custo pessoal paga | Como os dois |

Cada habilidade tem nome, efeito e custo na ficha. Limite: 8. O mestre só cria habilidades na abertura (e na conversão); depois, elas vêm das melhorias.

### Progressão
| Tipo | Como o herói cresce |
|---|---|
| Níveis e missões | Missão cumprida dá 1 a 3 XP; descoberta importante dá 1. A cada 5 XP, um nível, até o 10 |
| Marcos | Uma melhoria ao fechar cada arco da história |
| Nenhuma | O herói muda por itens, vínculos e cicatrizes |

Ao subir de nível ou fechar um marco, o jogador escolhe na ficha: +1 em um atributo (máximo +3), uma habilidade nova (o mestre sugere três, ou o jogador descreve a sua) ou +1 na reserva de poder. Missão tem objetivo, recompensa, consequência de falhar e prazo opcional em relógio (até 6 missões). Quando o relógio do prazo completa, a missão falha sozinha: o diário registra a falha e a consequência, e o mestre narra o que acontece. Missão cumprida com recompensa abre um fio "Recompensa devida ao herói" que só fecha quando o herói a recebe na história (esse fio entra mesmo com 20 fios abertos; acima de 20, o mestre é avisado em toda jogada).

### Sugestão por gênero
| Gênero | Poder | Progressão | Letalidade |
|---|---|---|---|
| Fantasia sombria | Usos por descanso | Marcos | Dramática |
| Aventura e fantasia heroica | Energia (mana) | Níveis e missões | Heroica |
| Terror e investigação | Custo pessoal (sanidade) | Nenhuma | Brutal |
| Noir e suspense realista | Nenhum | Marcos | Dramática |
| Super-herói e anime | Energia | Níveis e missões | Heroica |
| Ocultismo urbano | Livre com preço | Marcos | Dramática |
| Sistema ou Janela | Energia e custo pessoal (memória) | Níveis e missões | Dramática |

A ficha mostra só os módulos ativos.

## Campanha de antes da etapa 2
Ao abrir, a página oferece "Regras novas para esta campanha": sugere o gênero pelo texto do mundo, o mestre propõe as habilidades que o herói já mostrou e quanto do custo pessoal já perdeu, e o jogador confirma ou desmarca. Antes de aplicar, uma cópia vai para Campanhas guardadas. O herói começa no nível 1; vida, turno, diário e história ficam iguais. "Agora não" mantém só o núcleo (sem Determinação, poderes nem progressão) e a pergunta volta na próxima abertura ou pelo menu.

## Oráculo
Pergunta de sim ou não sobre algo que o mundo ainda não definiu. Role 1d6: 1–2 não; 3–4 sim, mas com complicação; 5–6 sim.

## Relógios de perigo
Barras de 2 a 12 segmentos (padrão 6). Avançam quando o tempo passa ou o jogador falha. Completo: a consequência acontece agora.

## Dados soltos
O mestre pode rolar `NdX` (até 10 dados, 2 a 100 lados) para dano ou tabelas. Sempre pela ferramenta, nunca de cabeça.

## Memória
O mestre registra fatos, pessoas e fios abertos. Com 49 entradas no log, tudo menos as 24 mais novas vira um resumo de até 350 palavras (até 4000 caracteres). Limites: 60 fatos, 20 fios abertos, 40 NPCs, 8 relógios.
Os fatos que o próprio jogo registra (missão cumprida ou falhada, marco, sequela, perda grave, relógio completo, última chance, morte do herói) são sempre guardados e inteiros, mesmo acima de 60. Acima do limite, o mestre é avisado em toda jogada e não cria fato novo até juntar ou remover os superados. Marco, motivo da sequela e perda grave têm até 200 caracteres: mais que isso, o mestre recebe um aviso e reescreve, e nada é aplicado pela metade.
Cada NPC tem lembranças do que o herói fez (promessa, dívida, ofensa, favor), com o turno, que aparecem no diário. Elas só crescem: quando o mestre troca a nota, o desejo ou o olhar de um NPC, o texto anterior vira lembrança sozinho. Com 8 lembranças, o mestre junta as antigas numa só antes de guardar outra. As mudanças na ficha (itens, vida, ferimentos, missões, relógios) entram nas cenas que o mestre lê e no material do resumo, que deve preservar itens ganhos e perdidos e missões. Corrigir um erro do diário fora do personagem não vira lembrança.

### Arquivo
Fato removido, fio fechado, pessoa removida, lembranças juntadas e o que o Revisar diário troca não são apagados: vão para o Arquivo. Trocar o nome de uma pessoa deixa o nome antigo como lembrança dela. O que foi tirado ao corrigir um erro fora do personagem fica marcado como erro. O mestre lê o Arquivo dentro de um limite de 6.000 caracteres e nunca lê o que era erro; relógios e cenas antigas não entram no Arquivo. Quando a conversa é resumida, o resumo anterior vai para o Arquivo só para o jogador ler: o mestre não o recebe e ele não se traz de volta. Trazer de volta recoloca o item no diário mesmo com a lista cheia; só recusa pessoa de nome que já existe e lembrança de quem não está no diário.
