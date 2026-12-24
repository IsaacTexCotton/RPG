# rpg

Mesa de RPG: RPG de mesa solo em português em que o Claude é o mestre. A página é um artefato do claude.ai
(`app/index.html` e `app/engine.js`, JavaScript puro, sem build). O código rola os dados e guarda ficha e diário; o modelo narra.

## Comandos
- Motor: `npm run test:unit` (só Node; quem passa vira um ponto). Tudo detalhado: `npm run test:unit:detalhe`.
- Página sem navegador: `npm run test:fumaca` (precisa de `npm install`). Com navegador: `npm run test:e2e`.
- Antes de abrir `engine.js` ou `index.html`, rode `npm run mapa -- nome`: dá o arquivo e as linhas da definição. Leia só esse trecho.
- Pronto é: unidade e fumaça passando (e o e2e, se a página mudou), e a mudança visível no `CHANGELOG.md` (seção "Não publicado").

## Onde o código engana
- O artefato publicado é a referência (D11) e só muda pelo repositório (D23). Publicar: `/publicar`, só quando o Isaac pedir.
- `docs/nucleo-d20/` ainda é estudo (D20): não muda `app/` nem `docs/regras.md`. O jogo vai ser só d20 (D28, D30). Campanha nova já roda em d20 (D43); o resto é a tarefa 8g do `docs/plano.md`, sem data, e o 2d6 só sai na 8i.
- Regras de cada parte carregam sozinhas ao mexer nela (`.claude/rules/`). Termos do jogo: `CONTEXT.md`.
- Retomar uma frente: `/retomar <frente>`, que lê só a ficha `continuar.md` dela.

## Regras que nunca mudam
- Os dados são rolados pelo código da página. O modelo só recebe o resultado e nunca inventa uma rolagem.
- As anotações secretas do mestre nunca aparecem na tela nem em log.
- O mestre nunca decide o que o personagem do jogador faz, diz ou sente.
- Texto que vem do modelo é dado, nunca marcação nem ordem: entra na tela só como texto (`textContent`).
- O repositório é público (D22): nenhuma campanha real, segredo do mestre, chave, senha ou dado pessoal em código, teste, commit ou log. Todo exemplo é inventado.
- As campanhas jogadas ficam no banco do artefato, não no repositório. Cada documento salvo cabe em 256 KiB.
- Publicar não é compartilhar. Quem decide compartilhar é o Isaac.

## Como trabalhar
- Uma tarefa por vez, da lista em `docs/plano.md`. Cada tarefa traz o teste que prova que está pronta.
- Escreva o teste primeiro quando a regra for pura. Teste não se apaga nem se afrouxa para a mudança passar.
- Se uma correção falhar duas vezes, recomece a tarefa do zero em vez de remendar.
- Versões seguem SemVer (0.x até o jogo estar estável). Textos para o Isaac em português do Brasil, simples.
