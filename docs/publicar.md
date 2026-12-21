# Como publicar a página

Publicar aqui não é compartilhar: o artefato nasce privado, só o Isaac vê.

## Estado atual
- Artefato: "Mesa de RPG", privado. Versão ao vivo conferida: `1797624667-891a` (dois arquivos: `index.html` e `engine.js`), idêntica a `app/` (sha256 do `engine.js` começa com `db5fd81e`, o do `index.html` com `1b8f4b5e`).
- Endereço: https://claude.ai/artifact/RyD5cbskW6d5aMw71UqycY
- Identificador do artefato: `ca346c59-d9e5-4629-82f0-63149ff19a9d`
- Permissões declaradas (conferido ao vivo): `sample` (chamar o Claude), `db` (salvar), `user` (identificar quem joga), `downloads` (exportar a campanha; sem ela, a página copia o texto).

## Passos
Use a skill `/publicar` (`.claude/skills/publicar/SKILL.md`). Ela confere a versão ao vivo pelo número antes de ler qualquer arquivo e atualiza o estado acima depois de publicar.

## Cuidados
- Dados salvos ficam no banco do artefato e sobrevivem a novas versões; mudar o formato do estado exige converter o antigo (campo `v` em `campanha`).
- Compartilhar o artefato é decisão do Isaac, feita no menu de compartilhar do claude.ai.
