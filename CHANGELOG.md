# Mudanças

## Não publicado
- **Núcleo d20 coringa (estudo, só documentação; o motor e a página não mudaram)** em `docs/nucleo-d20/`.
  - `nucleo-d20.md`: regras exportadas do claude.ai (revisão 17), com o teste de estresse do mundo cósmico (Tiers 6 a 10).
  - `auditoria-2026-12-21.md`: cruzamento com o relatório de sistemas de alta escalabilidade; 4 falhas confirmadas por simulação (escudo sem duração, avanço de Tier que trava no Tier 9, jogador solo perde para 2 inimigos iguais, ataque de Potência 1 igual ao básico) e 8 regras que faltam.
  - `simulacao/`: scripts Python que reproduzem os números; `continuar.md`: ordem das tarefas e prompt para retomar.
  - Decisões D16 e D17; fase 8 no `docs/plano.md`.
- **Etapa 2: núcleo de risco e módulos** (branch `claude/etapa2-modulos`, ainda não publicada no artefato).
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
