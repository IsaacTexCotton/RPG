# Exemplos

Campanhas inventadas, pequenas, para testes e para reproduzir um erro sem abrir um save real.
Nada aqui é de uma campanha jogada (D22).

- `campanha-curta.json`: campanha da etapa 2 (regras heroicas) com um fato, um fio, um NPC, um relógio e uma missão.
- `campanha-antiga.json`: campanha de antes da etapa 2, sem `rules`; abre a janela "Regras novas para esta campanha".

Para usar num teste: `JSON.parse(fs.readFileSync('exemplos/campanha-curta.json'))` e `Engine.migrate(...)`.
