# Plano do repositório `rpg`

Estado em 2026-12-18. Marque cada tarefa quando o teste dela passar.

| Fase | Tarefa | Teste que prova que está pronta | Estado |
|---|---|---|---|
| 0. Criar | Repositório privado, README, CLAUDE.md, CHANGELOG, .gitignore, docs | Clone limpo abre e o README tem os comandos | feito |
| 1. Importar | Página v1 em `app/` e teste e2e em `testes/e2e/` | `node testes/e2e/jogo.test.js` passa (33 checagens) | feito |
| 2. Núcleo | Separar dados, resultado 2d6, atualização de estado e montagem do prompt em `app/nucleo/` | `npm run test:unit`: 43 testes (limites 6/7/9/10, vida entre 0 e 6, relógios, itens, tamanho do documento); e2e continua passando | feito |
| 3. Segurança | Checagem de segredos no repositório | Falha se achar chave ou senha | a fazer |
| 4. CI | Workflow que roda unitários e e2e no pull request e na `main` | Pull request verde | a fazer |
| 5. Playtest | 3 sessões reais com o mestre de verdade, anotadas em `docs/playtest.md` | Lista de falhas e de ajustes | a fazer |
| 6. Melhorias | Priorizadas pelo playtest: exportar e importar campanha, tabelas de oráculo, combate, várias campanhas, voz | Um teste por melhoria | a fazer |
| 7. Qualidade do mestre | Checklist fixo para rodar a cada mudança no prompt | Chama `roll_check` antes de narrar, não revela segredo, não decide pelo jogador | a fazer |

## Riscos
- O mestre de verdade ainda não foi jogado: o e2e usa um Claude simulado. A fase 5 é onde isso aparece.
- A tela e o salvamento (`index.html`, ~660 linhas) ainda não têm teste de unidade; só o e2e com Claude simulado.
- A página em `app/` já usa o núcleo em arquivos separados, mas o artefato publicado ainda é a versão de arquivo único (0.1.0). Republicar exige subir os 5 arquivos (`docs/publicar.md`).
- Publicar depende de uma sessão do Claude (`docs/publicar.md`); não há comando de terminal para isso.

## Ordem sugerida
2 e 3 primeiro (dão rede de segurança), depois 4, depois jogar (5) antes de inventar melhorias (6).
