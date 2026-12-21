# Plano do repositório `rpg`

Estado em 2026-12-21. Marque cada tarefa quando o teste dela passar.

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
| 8a. Núcleo d20 | Corrigir as falhas 1, 2 e 4 da auditoria (escudo, avanço por sessões, ataque de Potência 1) | `docs/nucleo-d20/simulacao/audit2.py`: escudista entre 40% e 50%; avanço do Tier 9 ao 10 possível; Potência 1 melhor que o ataque básico | a fazer |
| 8b. Núcleo d20 | Turno e ação, Controle e condições, cura, Esgotamento, Assinatura, empilhamento de bônus | Nenhum efeito vence mais de 55% sozinho nas simulações de Controle e cura | a fazer |
| 8c. Núcleo d20 | Criaturas e grupo para jogo solo: orçamento de ameaça, papéis, multidões, chefe | Herói contra 1, 2, 3 e 6 inimigos por papel cai na faixa de vitória da dificuldade pedida | a fazer |
| 8d. Núcleo d20 | Encontros por descanso e itens | Simulação de 1, 3 e 6 lutas por descanso; Reserva cobre 2 a 4 habilidades por cena | a fazer |
| 8e. Núcleo d20 | Módulo cósmico completo e cena de exemplo; depois decidir com o Isaac como o d20 entra no motor | Checklist anti-quebra do núcleo passa; decisão registrada em `decisoes.md` | a fazer |

## Riscos
- Etapa 2 ainda não jogada com o mestre de verdade: a pausa antes do dado (risco desesperado) e a oferta de Determinação esperam o toque do jogador dentro da resposta do mestre. Se isso estourar o tempo com frequência, a declaração do risco vira uma resposta separada (risco técnico do desenho).
- Valores dos módulos são ponto de partida (D12): ajustar no playtest.
- O mestre de verdade ainda não foi jogado: o e2e usa um Claude simulado. A fase 5 é onde isso aparece.
- A tela e o salvamento (`index.html`, ~860 linhas) não têm teste de unidade; só o e2e com Claude simulado. O banco simulado imita o real, mas o real nunca foi testado aqui (sincronização entre aparelhos, `fromCache`, limites).
- O repositório espelha o artefato ao vivo `1797624667-891a`, que o Isaac alterou fora daqui. Se ele mexer de novo, ler antes de qualquer coisa (D11).
- Sem a rede de segurança `aparar` (D10): um documento com muitas cenas longas poderia passar de 256 KiB. Hoje só o resumo (49 entradas) e as dicas de 180 palavras seguram. Decidir na fase 6 se ela volta ao motor, com teste.
- Publicar depende de uma sessão do Claude (`docs/publicar.md`); não há comando de terminal para isso.

## Ordem sugerida
2 e 3 primeiro (dão rede de segurança), depois 4, depois jogar (5) antes de inventar melhorias (6).
