# Decisões

| Nº | Decisão | Motivo |
|---|---|---|
| D1 | Repositório privado | Mesmo critério do `itau-avisos`; campanhas e ideias são do Isaac. |
| D2 | Artefato do claude.ai, não app com chave de API | Roda no celular e no PC sem instalar nada e sem custo de API à parte. A pesquisa não achou artefato pronto que sirva (`pesquisa.md`). |
| D3 | JavaScript puro, sem build | A plataforma carrega a página e arquivos próprios por caminho relativo; um núcleo em JS puro roda no Node para teste. |
| D4 | Dados rolados pelo código; o modelo só recebe o resultado | Mestres de IA tendem a ser complacentes e a inventar rolagens favoráveis. |
| D5 | Segredos do mestre ficam num campo que a tela nunca mostra, enviado ao modelo a cada jogada | Resolve o limite do chat comum. Quem inspecionar o navegador ainda poderia ver; é aceitável para jogo solo. |
| D6 | Estado numa `campanha` em `data/users/<id>/`, privada até do dono, com `desfazer`, `espelho`, `campanha-v1` e a subcoleção `guardadas` | Sincroniza celular e PC; o log antigo vira resumo para caber em 256 KiB; nenhuma campanha é apagada ao trocar. |
| D7 | Sistema 2d6 + atributo (10+ pleno, 7–9 custo, 6− falha), vida 6, relógios de perigo, oráculo d6 | Simples, jogável no celular, falha avança o mundo (`regras.md`). |
| D8 | Sem licença por enquanto | Privado, todos os direitos reservados. Rever se o repositório for aberto. |
| D9 | O motor fica em `app/engine.js`, um script clássico que vale no navegador (`Engine`) e no Node (`require`) | A plataforma serve a página e seus arquivos por caminho relativo, então o motor precisa morar ao lado do `index.html`; sem build. Substitui a divisão em quatro arquivos de `app/nucleo/`. |
| D10 | (substituída pela D11) Rede de segurança de tamanho `aparar`, 200 KiB | Existia no núcleo antigo. O artefato novo não a tem; o tamanho fica por conta do resumo automático, dos limites por campo e das dicas de 180 palavras. Risco aberto no `plano.md`. |
| D11 | O artefato publicado é a referência; o repositório o espelha | O Isaac alterou o artefato fora do repositório (dois arquivos, salvamento com revisão, desfazer, campanhas guardadas, exportar e importar). Antes de mexer, ler a versão ao vivo; nunca republicar por cima sem ler (`publicar.md`). |
| D12 | Etapa 2: núcleo de risco fixo e três módulos (letalidade, poder, progressão) escolhidos na Sessão Zero | Caminho B escolhido pelo Isaac em 18/12/2026 (desenho "Mesa de RPG: desenho do motor para qualquer campanha"). O código aplica o dano declarado antes do dado, para o mestre não suavizar a falha. Valores de vida, Determinação, energia, XP e descanso são ponto de partida, a ajustar no playtest. |
| D13 | O save continua `v: 2`; os campos novos (`rules`, `inner`, `veils` e os da ficha) são opcionais | A página publicada hoje ainda abre e grava uma campanha da etapa 2 sem quebrar (guarda os campos que não conhece). Campanha sem `rules` joga só com o núcleo até o jogador aplicar as regras novas, com cópia guardada antes. |
| D14 | O mestre só cria habilidades na abertura e na conversão | Evita poder de graça no meio do jogo; depois, habilidade nova vem da melhoria que o jogador escolhe. |
| D15 | Teste de fumaça da página com jsdom (`testes/fumaca/`) além do e2e com navegador | Roda sem navegador; cobre os fluxos da etapa 2. O layout e o celular continuam sendo do e2e. |
| D16 | Fatos registrados pelo motor nunca são descartados nem cortados; o limite de 60 fatos vale só para o mestre | Revisão de 21/12/2026 (etapa C1): com a lista cheia, "Missão cumprida", "Marco" e a última chance sumiam sem aviso, e o fato de missão falhada era cortado no meio. Texto do mestre que viraria fato longo demais (marco, sequela, perda grave) é recusado com aviso, como já acontecia com `fact`. |
