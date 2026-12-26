---
name: publicar
description: Publica a página do jogo (app/) sobre o artefato "Mesa de RPG" do claude.ai. Só quando o Isaac pedir.
disable-model-invocation: true
---
Publicar não é compartilhar: o artefato continua privado. Compartilhar é decisão do Isaac.
O identificador do artefato, a última versão conferida e os sha256 estão em `docs/publicar.md`.

1. Rode `npm run test:unit` e `npm run test:fumaca`; se mexeu em layout, `npm run test:e2e`. Tudo passa antes de seguir.
2. Confira a versão ao vivo **sem ler os arquivos**: `get_artifact` com o identificador. Se `version` for igual à
   "Versão ao vivo conferida" de `docs/publicar.md`, o artefato não mudou por fora: siga para o passo 3.
   Se for outra, leia `index.html` e `engine.js` ao vivo e compare o sha256 com o de `docs/publicar.md`.
   - Iguais: só o módulo mudou (pasta `lancer/`, publicada pelo repositório dele). Siga para o passo 3.
   - Diferentes: alguém mexeu fora do repositório (a D23 diz que não deveria): traga as diferenças para `app/`
     num commit separado, conte ao Isaac e só então siga.
3. Suba a versão no `CHANGELOG.md` e no `package.json`.
4. Permissão nova: declare **antes** de publicar. Permissão retirada: publique **antes** de tirar.
5. Publique sobre o mesmo identificador os dois arquivos: `app/index.html` como `index.html` e `app/engine.js` como `engine.js`.
   Sem o `engine.js` a página não abre. Use o modo padrão (`patch`), que mantém os outros arquivos, e
   **não publique `app/lancer/`**: o daqui é vazio e apagaria o módulo.
6. Confira que as permissões continuam declaradas. Atualize em `docs/publicar.md` a versão nova e os 8 primeiros
   caracteres do sha256 de cada arquivo (`sha256sum app/index.html app/engine.js`).
7. Peça ao Isaac para abrir no celular e no PC e fazer uma jogada.

Dados salvos ficam no banco do artefato e sobrevivem a versões novas; mudar o formato do estado exige converter o antigo.
