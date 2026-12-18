# Mudanças

## Não publicado
- Repositório criado com a documentação base (`CLAUDE.md`, `README.md`, `docs/`).
- Página v1 importada em `app/index.html` e teste de ponta a ponta com Claude simulado.
- Regras separadas da tela em `app/nucleo/` (dados, estado, prompt, formato), com 43 testes de unidade. A página usa o núcleo e se comporta igual.
- Proteção de tamanho: se o documento salvo passar de 200 KiB, as cenas mais antigas são descartadas (mantendo ao menos 4), para nunca estourar o limite de 256 KiB do banco.

## [0.1.0] - 2026-12-18
- Primeira versão da Mesa de RPG como artefato: sessão zero, mestre com 5 ferramentas (teste 2d6, dados soltos,
  oráculo, atualização de estado, segredos), ficha, diário, salvamento na conta, resumo automático das cenas antigas.
  Testada só com um Claude simulado; ainda não jogada com o mestre de verdade.
