# Mudanças

## Não publicado
- A página passou a aceitar o módulo de outro modo de jogo (pasta `lancer/`). Sem o módulo, nada muda.

## [0.3.0] - 2026-12-24
- **O que sai do diário não se perde mais (D47).** Fatos, fios, pessoas e lembranças que saem vão para o **Arquivo**, no fim do diário, com o botão "Trazer de volta". O mestre lê uma parte dele quando tem a ver com a cena. Os resumos antigos também ficam lá, só para você ler. O que já foi apagado antes desta versão não volta. **Depois de atualizar, feche as abas antigas do jogo em todos os aparelhos:** uma página antiga ainda apaga sem guardar.
- **Exportar e Copiar o diário levam o Arquivo.** Se ele não puder ser lido, a exportação para e avisa, em vez de sair pela metade; a cópia sai e avisa que falta parte.
- **Corrigido (defeito antigo):** quando outro aparelho salvava no meio de um salvamento daqui, a jogada deste aparelho sumia sem cópia. Agora ela fica em Campanhas guardadas.

## [0.2.4] - 2026-12-24
- **A consequência do cartão também fica quando o dano é um contador, um item ou um ferimento com nome.** Antes o registro que o mestre lê dizia só o dano.

## [0.2.3] - 2026-12-24
- **A consequência mostrada no cartão agora vale.** O mestre recebia "invente uma complicação real" no lugar do que tinha declarado antes do dado, e o fato da falha crítica saía sem dizer o que houve.

## [0.2.2] - 2026-12-24
- **Fugir agora resolve (d20, D46).** Fuga, perseguição e outros objetivos longos têm um contador que o jogador vê; cheio, acabou, e a ameaça não volta sem um motivo novo.

## [0.2.1] - 2026-12-24
- **O mestre volta a responder.** Na 0.2.0 toda jogada e a abertura eram recusadas (`invalid_request`): a ferramenta `update_state` passou do limite de 4 KB da plataforma. As descrições dela ficaram mais curtas, sem mudar regra. Se o pedido for recusado de novo, o aviso mostra o detalhe.

## [0.2.0] - 2026-12-23
- **Demora no toque não derruba mais a jogada.** As esperas de um mesmo teste (rolar, Determinação, última chance) somam no máximo 130 s.
- **Campanha nova em d20 (D43).** d20 + atributo (+4 e +2, até +5) contra a Dificuldade 5, 10, 15 ou 20, mostrada no cartão antes do toque em "Rolar d20". Sucesso e falha críticos, última chance, oráculo e dados soltos em d20. Numa falha crítica não há oferta de Determinação (D44). Campanhas já começadas seguem em 2d6.
- **Registro da sessão.** Menu "Como foi a sessão": nota, frase e um relatório para copiar, sem história, nomes ou segredos.
- **Núcleo d20, revisão 25 (Força e dano automático contra capangas; só estudo, o motor e a página não mudaram).** A Força é o quinto atributo e ataca no lugar do Vigor, com dano a mais por Tier; a criação passa a 10 pontos de atributo. No fim do turno do herói cai 1 capanga sem rolagem. Orçamento de ameaça refeito: capanga vale 1 ou ½ numa luta só de capangas e ½ ou ¼ ao lado de inimigo forte, o 1º da luta não conta e há no máximo 24 capangas 1 Tier abaixo; herói com tudo no teto tira 3 pontos; herói com equipamento pior soma 3 ou 5. Medição em `simulacao/` (`capangas.py` é novo). Companheiro e classes ainda não entraram (D35 a D40).
- **Núcleo d20, revisão 24 (descanso, itens e queda; só estudo, o motor e a página não mudaram).** 3 respiros de 75% da Vida e a Reserva inteira e até 4 lutas Normais por descanso longo; arma, armadura e itens de efeito em três graus, com lendário que desperta; mochila de 3 lugares e poção de cura; inimigos equipados (poção soma 3 pontos; herói com equipamento pior soma 2 ou 4); todo ataque tem um tipo de dano, e um efeito de item dá +2 de Defesa contra um tipo; último ato e última chance ao cair. Medição em `simulacao/tarefa4.py` (D32 a D34).
- **Núcleo d20, revisão 23 (risco antes do dado e Determinação; só estudo, o motor e a página não mudaram).** Em todo teste que não é ataque nem resistência a Controle, o mestre declara o risco e a consequência antes do dado. Nos riscos arriscado e desesperado há "sucesso com custo" (passar por menos de 5) e a Determinação sobe um degrau (máximo 3, 2 ou 1). O Esforço fica nos ataques e no risco controlado (D31). Medição exata em `simulacao/risco.py`.
- **Simulações do núcleo d20 mais rápidas (só ferramenta; regras, números, motor e página não mudaram).** A primeira etapa fez os cinco scripts darem a mesma saída em 53% a 72% do tempo de antes; depois dela, o item abaixo mudou os números de dois blocos do `tarefa3.py` e deixou o `atributos.py` mais lento (cerca de 28 s, contra 23 s antes). O novo `simulacao/regras.py` confere em menos de 1 s que as regras do orçamento de ameaça continuam escritas como foram decididas, inclusive três correções que o `tarefa3.py` não percebia se fossem desfeitas (herói sem Área, limite da horda e falta de Defesa).
- **Rodada completa do núcleo d20 no GitHub.** Os blocos do chefe e do Controle em grupo do `tarefa3.py` usam todos os núcleos (os números deles mudaram só por sorteio e o `nucleo-d20.md` foi atualizado), a contraprova de Controle do chefe passou de 6000 para 24 000 lutas, com o mesmo limite, o critério do 4º e do 5º ponto de Presença (`atributos.py`) passou a medir com 48 000 lutas, também com o mesmo limite de 1,5, e um fluxo novo roda as 11 sementes em paralelo quando um script muda.
- **Núcleo d20, revisão 22 (atributos; só documentação, o motor e a página não mudaram).** Escolha do Isaac (D29), integrada às tarefas 1 a 3 em `docs/nucleo-d20/nucleo-d20.md`, com `simulacao/atributos.py` (12 critérios) e `tarefa3.py` refeito (19 critérios):
  - Cada atributo tem um papel na luta: Vigor dá Vida, Mente dá Reserva, Presença dá Esforço (+1 por ponto acima de 2, somado uma vez por luta depois de ver um teste que falhou; era 1d6 por dado até a escolha do Isaac em 22/12), Agilidade dá Defesa e iniciativa. Só contam os pontos acima de 2, então o personagem típico não muda e `tarefa1.py` e `tarefa2.py` dão a mesma saída.
  - Custo crescente: Atributo custa 3 × o valor novo, Perícia o valor novo. Sempre sobra o que comprar no Tier 10, e sai o corte de PE da revisão 20 (D26).
  - Criaturas recalibradas (D27 revista): padrão e elite atacam com −1; capanga 2 Tiers abaixo ao lado de inimigo que não é capanga, do mesmo Tier ou 1 abaixo, vale ½ e fica no máximo 2 (correção da revisão independente: antes, ao lado de inimigo 1 Tier abaixo, valia 0 e uma luta Difícil saía Mortal); o herói abaixo do teto soma o déficit inteiro a partir de 2, perdendo junto o papel do atributo. As simulações passam a usar a iniciativa d20 + Agilidade.
  - Segunda revisão independente (22/12): o orçamento supõe uma habilidade em Área que alcança todos (sem ela, no máximo 3 capangas sozinhos ou 2 ao lado de outro inimigo); no Tier 5, 2 inimigos 1 abaixo somam 1 ponto; herói com Vigor, Mente e Presença no teto tira 2 pontos; numa luta só de capangas, o 9º do mesmo Tier em diante vale ½ (todos valem 1 se falta Defesa ao herói) e há no máximo 4 capangas 2 abaixo junto de capangas mais fortes. A Área não é exigida na criação (decisão do Isaac: nem todo herói vai ser de ataque); o herói de Mente sem Área fica como limite conhecido. `tarefa3.py` roda todos os Tiers de 1 a 10 (19 critérios).
  - Os heróis de referência que atacam por Vigor, Mente e Presença caem na faixa pedida e jogam diferente; sem os papéis eles seriam o mesmo herói.
- **Núcleo d20, revisão 21 (tarefa 3; só documentação, o motor e a página não mudaram).** Criaturas e grupo para o jogo solo, em `docs/nucleo-d20/nucleo-d20.md`, com `simulacao/tarefa3.py` (14 critérios, passa com 10 sementes). Refeita depois de uma revisão independente, que achou 2 furos graves (multidões de elites 2 Tiers abaixo baratas demais; desvantagem do capanga escondida) e 5 menores:
  - Herói de referência: o montado ao máximo (escolha do Isaac, D27). Criatura padrão = a referência com ataque −2 e Defesa −3, com tabela por Tier.
  - Papéis: capanga (cai com 1 acerto e ataca sempre com desvantagem), padrão, elite (Vida × 1,5) e chefe (Vida × 1,2, Reserva × 2 e uma ação extra por rodada que não causa dano). Criatura 2 Tiers abaixo do herói é sempre capanga.
  - Orçamento de ameaça: padrão 10, elite e chefe 13 pontos, menos para quem está 1 Tier abaixo; capanga vale 1 numa luta só de capangas e ¾ ao lado de outro inimigo. Fácil até 7, Normal até 10, Difícil até 13 (faixas confirmadas pelo Isaac). Das 300 células do teste (1, 2, 3 e 6 inimigos de cada papel), nenhuma sai mais difícil que a tabela.
  - Herói abaixo do teto: o déficit de ataque + Defesa, quando é 2 ou mais, soma aos pontos. Controle em grupo medido: o herói ganha no máximo 5,5 pontos.
  - O motor de simulação (`turnos.py`) ganhou a luta de 1 contra vários; `tarefa1.py`, `tarefa2.py` e `pe_altos.py` dão a mesma saída de antes, e os testes do 2d6 passam.
- **Núcleo d20, revisão 20 (PE dos Tiers 9 e 10; só documentação).** Regra nova, escolhida entre cinco medidas em `simulacao/pe_altos.py`: o PE da sessão nunca passa do que ainda dá para comprar. Com 4 PE por sessão, 2 sessões do Tier 9 e 4 do Tier 10 saem sem PE; a recompensa delas fica para a tarefa 4. O teto de Atributo e Perícia não sobe (subir deixaria o herói vencendo 95% a 99% contra a criatura típica). Achado novo: o herói com tudo comprado no teto atual já vence a criatura típica do mesmo Tier em 84% a 85% das lutas; a tarefa 3 precisa escolher o herói de referência.
- **Núcleo d20, revisão 19 (tarefa 2; só documentação, o motor e a página não mudaram).** Escreve o que faltava em `docs/nucleo-d20/nucleo-d20.md`, com `simulacao/tarefa2.py` (21 critérios, passa com 8 sementes):
  - Turno e ação (1 Ação, 1 Movimento, ações livres, sem reações) e o valor de +1 no d20 (+5 pontos de acerto, +5 de crítico, cerca de +14% de dano).
  - Controle: 4 condições com número (Lento, Desorientado, Preso, Atordoado), teste do alvo, teto de duração (3 turnos; 2 para a que tira a Ação) e imunidade na cena. Quem usa Controle vence 45% a 53% de um atacante puro.
  - Cura = ⌈Dano base × Potência ÷ 3⌉ (a fórmula antiga curava demais na Potência 1: 74% a 78%). Esgotamento: cada ponto de energia faltante custa ⌈10% do Dano base⌉ de Vida. Assinatura: uma por vez, fora dos Espaços, sem desconto de custo.
  - Empilhamento: bônus circunstanciais entre −4 e +4 (Truque de fora). Precisão passa a +2 por +2 de custo, uma vez por habilidade (a antiga vencia 63%).
  - A rev. 18 continua valendo no motor novo: luta entre iguais de 5,4 a 6,7 rodadas, escudista 41% a 46%.
- **Núcleo d20, revisão 18 (tarefa 1; só documentação, o motor e a página não mudaram).** Corrige as falhas 1, 2 e 4 da auditoria, com `docs/nucleo-d20/simulacao/tarefa1.py` (14 critérios, passa com 4 sementes):
  - Escudo some no início do próximo turno do dono e vale 1,5 × o ataque: o escudista vence 42% a 45% (antes 62% a 66%).
  - Avanço de Tier: 30 PE gastos **ou** 8 sessões no Tier; o Tier 9 ao 10 deixa de travar.
  - Multiplicador de Potência = 1 + 0,25 × Potência (Potência 1 = ×1,25): Potência 1 vence o ataque básico 65% a 76% das vezes (antes, 50%). A Vida base por Tier foi recalculada (25 a 469) para manter a luta entre iguais em 5,0 a 6,5 rodadas.
  - Achado novo, aberto: nos Tiers 9 e 10 faltam compras para os PE (32 PE por Tier, 22 e 15 com uso). Ver `auditoria-2026-12-21.md`, achado 5.
- Revisão do motor salva em `docs/revisao-2026-12-21.md`; plano com as etapas F, a publicação e as decisões em aberto.
- **Correção C4 da revisão de memória:** as respostas sobre o herói por dentro (quem importa, o que teme perder, o que quer no fim) vão ao mestre em toda jogada, e não só na abertura. As mudanças na ficha (itens, vida, ferimentos, missões, relógios) entram nas cenas que o mestre lê e no material do resumo, que agora pede para preservar itens ganhos e perdidos e missões. 2 testes novos do motor (61 no total) e 1 checagem nova no teste de fumaça.
- **Correção C3 da revisão de memória:** quando o relógio do prazo de uma missão completa, a missão falha na hora, o diário registra a falha e a consequência, e o mestre recebe a ordem de narrá-la. Missão cumprida com recompensa abre o fio "Recompensa devida ao herói" até ela ser entregue. Tirar o relógio de prazo deixa a missão sem prazo, e o mestre vê quanto falta (ex.: 1/3). Quando a mesma ação completa um relógio e abre a última chance, o mestre recebe os dois avisos. 4 testes novos do motor (59 no total) e 3 checagens novas no teste de fumaça.
- **Correção C2 da revisão de memória:** cada NPC agora tem lembranças do que o herói fez (promessa, dívida, ofensa, favor), com o turno, que só crescem e aparecem no diário. A nota, o desejo e o olhar antigos de um NPC viram lembrança sozinhos quando o mestre os troca. Com 8 lembranças, o mestre junta as antigas numa só em vez de apagar. Juntar dois NPCs na revisão mantém as lembranças dos dois. 4 testes novos do motor (55 no total) e uma checagem nova no e2e.
- **Correção C1 da revisão de memória:** os fatos que o próprio jogo registra (missão cumprida ou falhada, marco, sequela, perda grave, relógio completo, última chance, morte do herói) não somem mais quando o diário tem 60 fatos e não são mais cortados no meio. Acima do limite, o mestre é avisado em toda jogada. Marco, motivo da sequela e perda grave acima de 200 caracteres voltam ao mestre com aviso, sem nada aplicado pela metade. 4 testes novos (51 no total).
- **Núcleo d20 coringa (estudo, só documentação; o motor e a página não mudaram)** em `docs/nucleo-d20/`.
  - `nucleo-d20.md`: regras exportadas do claude.ai (revisão 17), com o teste de estresse do mundo cósmico (Tiers 6 a 10).
  - `auditoria-2026-12-21.md`: cruzamento com o relatório de sistemas de alta escalabilidade; 4 falhas confirmadas por simulação (escudo sem duração, avanço de Tier que trava no Tier 9, jogador solo perde para 2 inimigos iguais, ataque de Potência 1 igual ao básico) e 8 regras que faltam.
  - `simulacao/`: scripts Python que reproduzem os números; `continuar.md`: ordem das tarefas e prompt para retomar.
  - Decisões D20 e D21; fase 8 no `docs/plano.md`.
- **Etapa 2: núcleo de risco e módulos** (publicada no artefato nesta versão, junto com as correções C1 a C4).
  - O mestre declara o risco (controlado, arriscado, desesperado) e a consequência antes do dado; o cartão mostra os dois, e o código aplica o dano.
  - Risco desesperado para a jogada: Rolar 2d6 ou Mudar de ideia (a ação volta para a caixa).
  - Determinação: depois do dado, gastar 1 sobe o resultado um nível.
  - Ferimentos com nome (−1 no atributo; com 3 abertos, o próximo zera a vida), descanso (recupera, mas os relógios andam), última chance rolada pelo código, sequela, perda grave, epílogo e outro herói no mesmo mundo.
  - Módulos na Sessão Zero: letalidade (heroica, dramática, brutal), poder (nenhum, energia, usos, custo pessoal, livre com preço, energia e custo pessoal) e progressão (níveis e missões, marcos, nenhuma), com sugestão por gênero. Ferramenta nova `use_power`.
  - Melhorias escolhidas na ficha: +1 em atributo, habilidade nova (o mestre sugere três) ou +1 na reserva.
  - Sessão Zero com três perguntas sobre o herói e o campo "só acontece fora de cena".
  - Campanha antiga: janela "Regras novas para esta campanha", com proposta do mestre e cópia guardada antes.
  - Testes: 19 testes novos do motor (47 no total) e teste de fumaça da página com jsdom (`npm run test:fumaca`, 31 checagens). O e2e com navegador foi ajustado, mas não rodou aqui (sem Chromium nesta sessão).
- Repositório criado com a documentação base (`CLAUDE.md`, `README.md`, `docs/`).
- Página v1 importada em `app/index.html` e teste de ponta a ponta com Claude simulado.
- Repositório alinhado com a **versão nova do artefato** (`1797624667-891a`): a página agora é `app/index.html` + `app/engine.js`.
  Trouxe: salvamento com revisão e adoção da campanha mais nova de outro aparelho, desfazer a última jogada, campanhas guardadas
  (nova campanha não apaga a anterior), exportar e importar campanha, revisão do diário, ferramenta `fix_diary`, dicas de narração
  (parágrafos demais, mesma pergunta, cena parada), dados já rolados que sobrevivem a uma jogada que falhou, qualidade do mestre
  (rápido, equilibrado, mais profundo), rolar os dados com o toque.
- Os 43 testes do núcleo antigo (`app/nucleo/`) foram trocados por 28 testes do motor novo (`testes/unitarios/motor.test.js`).
  Quebrando o motor de propósito em 4 pontos, cada quebra foi pega por um teste.
- O Claude simulado do e2e foi reescrito: o antigo não tinha `get` nem `collection`, e a página nova não salvava a campanha com ele
  (o teste antigo passava por acaso, lendo só o documento `espelho`). O e2e agora confere o documento certo e cobre recarregar, desfazer,
  falha do mestre, conversa fora do personagem, exportar, outro aparelho e campanhas guardadas.
- Sai a proteção `aparar` (200 KiB) do núcleo antigo: o artefato novo controla o tamanho só pelo resumo automático (veja D10).

## [0.1.0] - 2026-12-18
- Primeira versão da Mesa de RPG como artefato: sessão zero, mestre com 5 ferramentas (teste 2d6, dados soltos,
  oráculo, atualização de estado, segredos), ficha, diário, salvamento na conta, resumo automático das cenas antigas.
  Testada só com um Claude simulado; ainda não jogada com o mestre de verdade.
