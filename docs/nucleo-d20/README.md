# Núcleo d20 coringa

Estudo do sistema de regras que vai substituir o 2d6 na Mesa de RPG (D30): um núcleo d20 fixo, mais uma ficha de módulo de uma página por cenário. Objetivo do Isaac: "o melhor núcleo possível" para que o Claude mestre qualquer cenário sem quebrar nada e com progressão satisfatória.

**Estado: o d20 será o único sistema do jogo (D28 e D30 em `../decisoes.md`), mas a troca no app ainda não tem data.** Até lá o núcleo continua em estudo, o 2d6 (`../regras.md`, v0.2) segue no jogo e nada aqui mexe em `app/engine.js`. O 2d6 só sai depois que o d20 for aprovado em 3 sessões de teste.

## Arquivos
| Arquivo | Conteúdo |
|---|---|
| `nucleo-d20.md` | As regras (revisões 18 e 19, corrigidas a partir da 17 do claude.ai), com o teste de estresse do mundo cósmico e o registro de revisões |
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
| Risco declarado antes do dado; Determinação; ferimentos; última chance | Ainda não tem. O risco antes do dado e a Determinação vão para o d20 (D30), mas a regra ainda não foi desenhada (tarefa 8f do plano). Ferimentos e última chance: em aberto, para decidir com o Isaac se vão para o d20 |
| Módulo de poder: energia, usos, custo pessoal | Reserva única de energia, renomeada pelo módulo; habilidades em blocos |
| Módulo de progressão: níveis, marcos | Pontos de Evolução por sessão e avanço de Tier por Marco |
| Módulo de letalidade (vida 6, 4 ou 6) | Vida por Tier (25 a 469) e a linha "quanto a morte e a falha doem" da ficha de módulo |
| Fatos, fios abertos, relógios, diário | Livro de consequências com regra do eco |

Decidido (D28 e D30): o d20 será o único sistema; o 2d6 sai quando o d20 for aprovado em 3 sessões de teste jogadas em d20. Continua em aberto, para decidir com o Isaac: o que acontece com as campanhas já começadas no 2d6, e se ferimentos e última chance vão para o d20. Pôr o d20 no `engine.js`, testá-lo e tirar o 2d6 são as tarefas 8g, 8h e 8i do plano.
