# Núcleo d20 coringa

Estudo de um segundo sistema de regras para a Mesa de RPG: um núcleo d20 fixo, mais uma ficha de módulo de uma página por cenário. Objetivo do Isaac: "o melhor núcleo possível" para que o Claude mestre qualquer cenário sem quebrar nada e com progressão satisfatória.

**Estado: estudo. Não substitui `../regras.md` (2d6, v0.2) e não mexe em `app/engine.js`.** Quem decide se o d20 entra no jogo é o Isaac (ver D20 em `../decisoes.md`).

## Arquivos
| Arquivo | Conteúdo |
|---|---|
| `nucleo-d20.md` | As regras (revisões 18 a 22, corrigidas a partir da 17 do claude.ai), com o teste de estresse do mundo cósmico e o registro de revisões |
| `auditoria-2026-12-21.md` | O que está falho: 4 falhas com número, regras que faltam, checklist do relatório |
| `simulacao/` | Scripts Python que sustentam os números das tabelas e da auditoria |
| `continuar.md` | Onde paramos, ordem das tarefas e o prompt para retomar |

## Combinado com o Isaac (não mudar sem ele pedir)
- Os nomes de cenários que ele citou (Hunter x Hunter, Solo Leveling, Dragon Ball, Naruto) eram **só exemplos**. Nada do núcleo nem de módulo de teste se baseia neles; não criar módulo de obra existente sem pedido.
- Parâmetros de campanha (modo, letalidade, Tier inicial, foco) dependem de **como o jogador pedir**; não ficam fixos num módulo.
- Foco atual: um **mundo cósmico** abstrato (Tiers 6 a 10), sem cenário real.
- Núcleo primeiro, módulos depois.

## Como o núcleo d20 se liga ao jogo atual
| Jogo atual (v0.2) | Núcleo d20 |
|---|---|
| 2d6 + atributo; 10+ pleno, 7–9 custo, 6− falha | d20 + Atributo + Perícia + Bônus de Tier contra Dificuldade; quatro graus |
| Risco declarado antes do dado; Determinação; ferimentos; última chance | Não tem. É a maior diferença a decidir |
| Módulo de poder: energia, usos, custo pessoal | Reserva única de energia, renomeada pelo módulo; habilidades em blocos |
| Módulo de progressão: níveis, marcos | Pontos de Evolução por sessão e avanço de Tier por Marco |
| Módulo de letalidade (vida 6, 4 ou 6) | Vida por Tier (25 a 469) e a linha "quanto a morte e a falha doem" da ficha de módulo |
| Fatos, fios abertos, relógios, diário | Livro de consequências com regra do eco |

Pergunta aberta: o d20 **substitui** o 2d6 ou entra como **segundo conjunto de regras** escolhido na Sessão Zero? Isso muda o `engine.js` e os testes; só decidir com o Isaac.
