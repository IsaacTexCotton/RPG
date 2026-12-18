# rpg

Mesa de RPG: um RPG de mesa solo em português em que o Claude é o mestre. É uma página (artefato do claude.ai)
que o Isaac abre no celular e no PC. O Claude narra; o código rola os dados, guarda a ficha e o diário.
O planejamento está em `docs/plano.md`; este arquivo é o resumo para quem implementa.

## Onde fica cada peça
- `app/`: a página. Hoje um `index.html` só; a fase 2 separa em arquivos pequenos (JavaScript puro, sem build).
- `nucleo/`: (fase 2) regras puras sem tela: dados, resultado 2d6, atualização de estado, montagem do prompt. Roda no Node.
- `testes/unitarios/`: (fase 2) `node --test`.
- `testes/e2e/`: Playwright com um Claude simulado (`mock-claude.js`). Celular e PC.
- `docs/`: `plano.md`, `regras.md`, `contrato-mestre.md`, `decisoes.md`, `pesquisa.md`, `publicar.md`, `playtest.md`.
- `exemplos/`: campanhas e personagens inventados.

## Comandos
- Teste da página: `node testes/e2e/jogo.test.js` (precisa do Playwright e do Chromium; já vêm na sessão do Claude Code web).
- Antes de dizer que uma tarefa está pronta, o teste passa e o `CHANGELOG.md` está atualizado.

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
