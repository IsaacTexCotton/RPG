# Como publicar a página

Publicar aqui não é compartilhar: o artefato nasce privado, só o Isaac vê.

## Estado atual
- Artefato: "Mesa de RPG", versão 0.1.0, privado.
- Endereço: https://claude.ai/artifact/RyD5cbskW6d5aMw71UqycY
- Identificador do artefato: `ca346c59-d9e5-4629-82f0-63149ff19a9d`
- Permissões declaradas: `sample` (chamar o Claude), `db` (salvar), `user` (identificar quem joga).

## Passos (por uma sessão do Claude com as ferramentas de artefato)
1. Rodar os testes: `npm test` (unidade e e2e).
2. Subir a versão no `CHANGELOG.md` e em `package.json`.
3. Publicar sobre o artefato existente (identificador acima) todos os arquivos da página, cada um com o caminho que a página espera:
   `app/index.html` como `index.html`, e `app/nucleo/dados.js`, `estado.js`, `prompt.js`, `formato.js` como `nucleo/dados.js` etc.
   Esquecer um deles deixa a página sem o núcleo e ela não abre. Depois, conferir que as permissões continuam declaradas.
4. Se a mudança usa uma permissão nova, declará-la **antes** de publicar; se tira uma, publicar **antes** de declarar.
5. Abrir o endereço no celular e no PC e jogar uma jogada.

## Cuidados
- Dados salvos ficam no banco do artefato e sobrevivem a novas versões; mudar o formato do estado exige converter o antigo (campo `v` em `campanha`).
- Compartilhar o artefato é decisão do Isaac, feita no menu de compartilhar do claude.ai.
