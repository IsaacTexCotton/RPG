# Mudanças

## Não publicado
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
