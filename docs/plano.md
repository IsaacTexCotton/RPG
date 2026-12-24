# Plano do repositório `rpg`

Estado em 2026-12-21. A revisão completa está em `revisao-2026-12-21.md`. Marque cada tarefa quando o teste dela passar.

| Fase | Tarefa | Teste que prova que está pronta | Estado |
|---|---|---|---|
| 0. Criar | Repositório privado, README, CLAUDE.md, CHANGELOG, .gitignore, docs | Clone limpo abre e o README tem os comandos | feito |
| 1. Importar | Página v1 em `app/` e teste e2e em `testes/e2e/` | `node testes/e2e/jogo.test.js` passa (33 checagens) | feito |
| 2. Núcleo | Separar as regras da tela | `npm run test:unit` e e2e passando | feito (hoje `app/engine.js`) |
| 2b. Alinhar | Trazer para o repositório a versão nova do artefato (`engine.js` + `index.html`) e ajustar testes e docs | `npm test`: 28 testes do motor e e2e reescrito, nas duas telas; quebrar o motor de propósito faz teste falhar | feito |
| 2c. Etapa 2 | Núcleo de risco (risco antes do dado, Determinação, consequência aplicada pelo código), ferimentos, descanso, última chance, epílogo e novo herói; módulos de letalidade, poder e progressão; Sessão Zero com módulos e perguntas do herói; conversão da campanha antiga | `npm run test:unit` (47) e `npm run test:fumaca` (31) passando; e2e ajustado, a rodar num ambiente com Chromium | feito na branch `claude/etapa2-modulos`, sem publicar |
| 3. Segurança | Checagem de segredos no repositório | Falha se achar chave ou senha | a fazer |
| 4. CI | Workflow que roda unitários e e2e no pull request e na `main` | Pull request verde | a fazer |
| 5. Playtest | 3 sessões reais com o mestre de verdade, anotadas em `docs/playtest.md` | Lista de falhas e de ajustes | a fazer |
| 6. Melhorias | Priorizadas pelo playtest: exportar e importar campanha, tabelas de oráculo, combate, várias campanhas, voz | Um teste por melhoria | a fazer |
| 7. Qualidade do mestre | Checklist fixo para rodar a cada mudança no prompt | Chama `roll_check` antes de narrar, não revela segredo, não decide pelo jogador | a fazer |
| 2d. Memória | Correções da revisão de 21/12/2026, uma por vez: C1 fatos do motor sempre guardados e inteiros; C2 lembranças do NPC que só crescem; C3 prazo vencido falha a missão e a recompensa fica registrada; C4 pacto e "o herói por dentro" em todo prompt, mudanças da ficha no prompt; C5 dano fora de teste não zera a vida (é do 2d6, que vai sair pela D30: só fazer se for preciso antes disso), falha arriscada exige dano real, aviso de última chance; C6 empate entre aparelhos, segredos fora da revisão e ofuscados ao exportar; C7 resumo mais robusto; C8 número de esquema e CI | Um teste de unidade por correção (`testes/unitarios/memoria.test.js`) e `npm test` passando | C1 a C4 feitas (o pacto completo entra com a F7); C5 a C8 a fazer |
| P. Publicar | Publicar a etapa 2 com as correções e converter a OS cuduro, só com autorização do Isaac | Jogada real no celular e no PC; cópia de antes em Campanhas guardadas | a fazer |
| F1 | Registro de consequências (ato, turno, quem soube, efeito, gatilho, situação) com LEMBRETE quando o gatilho bate | Entrada do turno 5 ainda no prompt no turno 200 simulado | a fazer |
| F2 | Arquivo fora do documento principal e ferramenta de busca, se o tamanho exigir | Documento principal abaixo de 200 KiB | etapa 1 feita (D47, `superpowers/plans/2026-12-24-diario-arquivo-etapa1.md`), não publicada; a busca pelo mestre (etapa 2) só depois de jogar com a etapa 1 |
| F3 | Facções ocultas; relógios com tipo, dono e consequência; o mundo anda na troca de cena | 5 turnos parados e ao menos 1 relógio de facção andou | a fazer |
| F4 | Detectores de narração (perguntas, repetição, fechamento) | Teste com narrações de exemplo | a fazer |
| F5 | Falha repetida no mesmo objetivo avisa o mestre para oferecer outra saída | Teste de aviso | a fazer |
| F6 | Três pistas por conclusão, em campo oculto | A preparação exige 3 pistas | a fazer |
| F7 | Sessão zero em conversa (10 perguntas) e a de meio de campanha | 10 respostas guardadas no `pact` | a fazer |
| F8 | Preparação da sessão nos 8 passos, começando por revisar os personagens | O prompt de preparação traz os 8 passos | a fazer |
| F9 | Progressão escolhida e módulo Solo Leveling | Testes de preço, Rank e juros | a fazer, depende da decisão 2; é do 2d6, que vai sair (D30) |
| 8a. Núcleo d20 | Corrigir as falhas 1, 2 e 4 da auditoria (escudo, avanço por sessões, ataque de Potência 1) | `docs/nucleo-d20/simulacao/tarefa1.py` (14 critérios): escudista entre 40% e 50%; avanço do Tier 9 ao 10 possível; Potência 1 melhor que o ataque básico; luta entre iguais de 3 a 7 rodadas | **feito (rev. 18 do núcleo)**: escudista 42–45%, Potência 1 vence o básico 65–76%, Tier 10 alcançável; achado novo: PE sem uso nos Tiers 9 e 10 |
| 8b. Núcleo d20 | Turno e ação, Controle e condições, cura, Esgotamento, Assinatura, empilhamento de bônus | `docs/nucleo-d20/simulacao/tarefa2.py` (21 critérios): nenhum efeito vence mais de 55% sozinho nas simulações de Controle e cura | **feito (rev. 19 do núcleo)**: Controle 45–53%, cura 42–52%, maior valor em 8 sementes 54,3% (Efeito extra); aguarda revisão do Isaac |
| 8c. Núcleo d20 | Criaturas e grupo para jogo solo: orçamento de ameaça, papéis, multidões, chefe | `docs/nucleo-d20/simulacao/tarefa3.py` (14 critérios na rev. 21; 19 na rev. 22): herói contra 1, 2, 3 e 6 inimigos por papel cai na faixa de vitória da dificuldade pedida | **feito (rev. 21 do núcleo)**: herói de referência montado ao máximo; refeito depois da revisão independente; nenhuma das 300 células sai mais difícil que a tabela; passa com 10 sementes; refeito na rev. 22 com os atributos |
| 8c2. Núcleo d20 | Atributos com papel na luta (Vigor, Mente, Presença, Agilidade) e custo crescente, integrados às tarefas 1 a 3 (D29) | `docs/nucleo-d20/simulacao/atributos.py` (12 critérios) e `tarefa3.py` refeito (19 critérios) | **feito (rev. 22 do núcleo)**: heróis por Vigor, Mente e Presença na faixa e diferentes; sempre sobra o que comprar no Tier 10; `tarefa1.py` e `tarefa2.py` iguais |
| 8f. Núcleo d20 | Desenhar no d20 o risco declarado antes do dado e a Determinação, que vêm do 2d6 (D30). Vem antes da 8d e da 8e, porque muda o que elas medem: decidir como a Determinação convive com o Esforço (D29) | Regra escrita no `nucleo-d20.md` e medida em simulação, como pede a D21; `tarefa1.py`, `tarefa2.py`, `tarefa3.py` e `atributos.py` rodados de novo (se a 8d já estiver feita, repetir a medição dela) | **feito (rev. 23 do núcleo, D31)**: `simulacao/risco.py` (5 critérios) e 8 critérios novos em `regras.py` |
| 8d. Núcleo d20 | Encontros por descanso e itens | Simulação de 1, 3 e 6 lutas por descanso; Reserva cobre 2 a 4 habilidades por cena | **feito (rev. 24 do núcleo, D32 a D34)**: `simulacao/tarefa4.py` (7 critérios) e 26 verificações novas em `regras.py`; a meta de habilidades vale para quem ataca |
| 8d2. Núcleo d20 | Classes completas com poderes próprios, equipe com curandeiro e os heróis que não vencem atacando | Desenho aprovado pelo Isaac; heróis de defesa, cura e Controle medidos contra as faixas do orçamento | em andamento: plano 1 de 3 feito (Força e dano automático, rev. 25 do núcleo, D35 a D40); faltam o plano 2 (companheiro, dupla no orçamento, temperamento) e o plano 3 (cinco classes, afinidade) |
| 8e. Núcleo d20 | Módulo cósmico completo e cena de exemplo | Checklist anti-quebra do núcleo passa | a fazer |
| 8g. Motor | Pôr o d20 no `app/engine.js` e na página, ao lado do 2d6 (D28, D30). Proposta do revisor, ainda não decidida: a campanha guarda qual sistema usa, e campanha sem essa marca segue em 2d6 (D13). Depende da 8c, 8c2, 8f, 8d e 8e. Itens (rev. 24): campos fechados, o código calcula os números e há limite de itens guardados (a ficha salva cabe em 256 KiB) | Unidade, fumaça e e2e cobrindo o caminho d20; os testes do 2d6 continuam passando | sem data; só começa quando o Isaac mandar |
| 8g1. d20 no app, etapa 1 (D43) | Campanha nova joga em d20 com toque para rolar, e a sessão deixa um registro. Desenho e plano em `superpowers/` (2026-12-23) | `testes/unitarios/d20.test.js` e `registro.test.js`, fumaça e e2e com o caminho d20; os testes do 2d6 passando | **feito e publicado na 0.2.0 (23/12).** Falta o Isaac fazer 5 jogadas de teste do toque no celular e fechar as abas antigas em todos os aparelhos |
| 8h. Sessões de teste do d20 | Publicar com o d20 (só com o ok do Isaac) e jogar 3 sessões com o mestre de verdade, em campanha nova de d20. As sessões em 2d6 da fase 5 não contam | 3 sessões anotadas no `playtest.md` com o sistema "d20" e a linha de aprovação preenchida pelo Isaac | a fazer, depois da 8g |
| 8i. Tirar o 2d6 | Remover o 2d6 do motor, da página, do `regras.md` e do `contrato-mestre.md` (D30) | 8h aprovada; decidido o que acontece com as campanhas já começadas no 2d6; `npm test` passa só com o d20 | a fazer, depois da 8h |

## Decisões em aberto (do Isaac)
1. **Sistema de vida do núcleo**, igual nos três modelos de progressão (em discussão). Caminhos: (1) vida fixa e a ameaça cresce; (2) vida cresce com a progressão, e o dano dos inimigos junto; (3) vida fixa com a melhoria opcional "Vigor" (+1 de vida, no máximo +2) e a ameaça cresce. Recomendação: 3. A C5 espera esta decisão. É do 2d6, que vai sair (D30): só decidir se for preciso mexer nele antes disso.
2. **Quando o herói morre.** Recomendação: só numa última chance perdida (dramática e brutal); a última chance só abre por dano mostrado no cartão antes do dado ou por um custo de poder escolhido sabendo; com 1 ou 2 de vida, o cartão avisa; o mestre nunca zera a vida pela narração.
3. **Modelo de progressão.** Recomendação: B simplificado em cima do A (`revisao-2026-12-21.md`). É do 2d6, que vai sair (D30): só decidir se for preciso mexer nele antes disso.
4. **Desfazer depois de uma rolagem.** Recomendação: "modo de ferro" opcional, ligado na OS cuduro: depois do dado, desfazer só para erro do mestre, pela conversa fora do personagem, com os mesmos dados.
5. ~~**Repositório público.**~~ Decidido na D22 (público, sem licença).
6. **Campanhas já começadas no 2d6:** terminam no 2d6 ou são convertidas para o d20 (D30). Precisa estar decidido antes da 8i.
7. **Ferimentos no d20:** o 2d6 tem, o d20 não. A última chance foi para o d20 na rev. 24 (D32); falta decidir os ferimentos (D30). Na etapa 1 do app (D43) eles ficam como no 2d6; decidir antes de fechar a 8g.

## Riscos
- Uma aba aberta antes do Arquivo (0.2.4 ou mais antiga) continua apagando do diário sem guardar. Fechar as abas antigas em todos os aparelhos depois de publicar.
- O Arquivo nunca foi testado no banco de verdade: só no simulado. Conferir na primeira sessão depois de publicar.
- Uma aba aberta antes da 0.2.0 apaga do diário toda rolagem de um dado só e lê o +4 de uma campanha d20 como bônus de 2d6. Fechar as abas antigas em todos os aparelhos.
- A página anterior (`5669ea7`) remonta os NPCs só com nome, desejo, olhar e nota: se uma aba antiga gravar uma campanha nova, as lembranças dos NPCs (C2) somem. Fechar as abas antigas em todos os aparelhos.
- Etapa 2 ainda não jogada com o mestre de verdade: a pausa antes do dado (risco desesperado) e a oferta de Determinação esperam o toque do jogador dentro da resposta do mestre. Se isso estourar o tempo com frequência, a declaração do risco vira uma resposta separada (risco técnico do desenho).
- Valores dos módulos são ponto de partida (D12): ajustar no playtest.
- O mestre de verdade ainda não foi jogado: o e2e usa um Claude simulado. A fase 5 é onde isso aparece.
- A tela e o salvamento (`index.html`, ~860 linhas) não têm teste de unidade; só o e2e com Claude simulado. O banco simulado imita o real, mas o real nunca foi testado aqui (sincronização entre aparelhos, `fromCache`, limites).
- O artefato ao vivo (`1798116814-fb6c`) é igual a `app/` desta versão. Se o Isaac mexer nele fora daqui, ler antes de qualquer coisa (D11).
- Sem a rede de segurança `aparar` (D10): um documento com muitas cenas longas poderia passar de 256 KiB. Hoje só o resumo (49 entradas) e as dicas de 180 palavras seguram. Decidir na fase 6 se ela volta ao motor, com teste.
- Publicar depende de uma sessão do Claude (`docs/publicar.md`); não há comando de terminal para isso.

## Ordem sugerida
2 e 3 primeiro (dão rede de segurança), depois 4, depois jogar (5) antes de inventar melhorias (6).
