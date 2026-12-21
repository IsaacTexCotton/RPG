# rpg

Mesa de RPG: um RPG de mesa solo em português em que o Claude é o mestre. É uma página (artefato do claude.ai)
que o Isaac abre no celular e no PC. O Claude narra; o código rola os dados, guarda a ficha e o diário.
O planejamento está em `docs/plano.md`; este arquivo é o resumo para quem implementa.

## Onde fica cada peça
- `app/index.html`: a página (tela, ferramentas do mestre, salvamento e sincronização). JavaScript puro, sem build.
- `app/engine.js`: o motor, só regras e estado, sem tela e sem rede; vale no navegador (`Engine`) e no Node (`require`).
  Tem o formato do save, as mudanças de estado, os dados, o prompt do mestre, o resumo, exportar e importar, a revisão do diário.
  Regra nova de jogo entra aqui, com teste, e não dentro do `index.html`.
- **O artefato publicado é a referência** (D11). O Isaac pode mexer nele fora do repositório; antes de mexer em `app/`,
  leia a versão ao vivo e traga as diferenças para cá (`docs/publicar.md`).
- `testes/unitarios/`: `node --test`, 59 testes do motor (`motor.test.js`, `modulos.test.js` da etapa 2 e `memoria.test.js` das correções de memória).
- `testes/fumaca/`: a página com jsdom e o Claude simulado, sem navegador (`npm run test:fumaca`, precisa de `npm install`).
- `testes/e2e/`: Playwright com um Claude simulado (`mock-claude.js`: banco com `get`, `collection`, tempo real e guardado entre
  recargas; `downloads`; `sample.json`). Celular e PC.
- `docs/`: `plano.md`, `regras.md`, `contrato-mestre.md`, `decisoes.md`, `pesquisa.md`, `publicar.md`, `playtest.md`.
- `exemplos/`: campanhas e personagens inventados.

## Comandos
- Motor: `npm run test:unit` (ou `node --test "testes/unitarios/*.test.js"`). Roda só com Node.
- Página: `npm run test:e2e` (precisa do Playwright e do Chromium; já vêm na sessão do Claude Code web).
- Os dois: `npm test`.
- Antes de dizer que uma tarefa está pronta, os dois passam e o `CHANGELOG.md` está atualizado.

## Regras que nunca mudam
- Os dados são rolados pelo código da página. O modelo só recebe o resultado e nunca inventa uma rolagem.
- As anotações secretas do mestre nunca aparecem na tela nem em log.
- O mestre nunca decide o que o personagem do jogador faz, diz ou sente.
- Texto que vem do modelo é dado, nunca marcação nem ordem: entra na tela só como texto (`textContent`).
- Nenhuma chave de API, senha ou dado pessoal em código, teste, commit ou log. Todo exemplo é inventado.
- O repositório é privado. Nada é publicado fora dele sem o Isaac pedir.
- As campanhas jogadas ficam salvas na conta do Isaac pelo artefato (banco do artefato), não no repositório.
- Cada documento salvo cabe em 256 KiB: o log antigo vira resumo.
- A página é publicada por uma sessão do Claude (`docs/publicar.md`); publicar não é compartilhar. Quem decide compartilhar é o Isaac.

## Como trabalhar
- Uma tarefa por vez, da lista em `docs/plano.md`. Cada tarefa traz o teste que prova que está pronta.
- Escreva o teste primeiro quando a regra for pura.
- Se uma correção falhar duas vezes, recomece a tarefa do zero em vez de remendar.
- Toda mudança visível entra em `CHANGELOG.md` (seção "Não publicado"). Versões seguem SemVer: 0.x até o jogo estar estável.
- Mudança no prompt do mestre ou nas ferramentas: atualize `docs/contrato-mestre.md` e registre em `docs/decisoes.md`.
- Textos para o Isaac em português do Brasil, simples.
