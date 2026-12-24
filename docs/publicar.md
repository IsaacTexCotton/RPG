# Como publicar a página

Publicar aqui não é compartilhar: o artefato nasce privado, só o Isaac vê.

## Estado atual
- Artefato: "Mesa de RPG", privado. Versão do jogo no ar: 0.2.3 (24/12/2026). Versão ao vivo conferida: `1798115748-e79c` (dois arquivos: `index.html` e `engine.js`), idêntica a `app/` (sha256 do `engine.js` começa com `1786d10c`, o do `index.html` com `049a063b`).
- Endereço: https://claude.ai/artifact/RyD5cbskW6d5aMw71UqycY
- Identificador do artefato: `ca346c59-d9e5-4629-82f0-63149ff19a9d`
- Permissões declaradas (conferido ao vivo): `sample` (chamar o Claude), `db` (salvar), `user` (identificar quem joga), `downloads` (exportar a campanha; sem ela, a página copia o texto).

## Passos
Use a skill `/publicar` (`.claude/skills/publicar/SKILL.md`). Ela confere a versão ao vivo pelo número antes de ler qualquer arquivo e atualiza o estado acima depois de publicar.

## Cuidados
- Dados salvos ficam no banco do artefato e sobrevivem a novas versões; mudar o formato do estado exige converter o antigo (campo `v` em `campanha`).
- Compartilhar o artefato é decisão do Isaac, feita no menu de compartilhar do claude.ai.
