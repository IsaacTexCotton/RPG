# Núcleo d20: continuar

Atualizada em 2026-12-22. Branch `claude/tender-thompson-b07qq2`, a partir do commit `2d6dc0b` (o trabalho está no commit seguinte, o desta ficha).

## Estado conferido
- Núcleo ainda na **revisão 23** (`nucleo-d20.md`). Nada entrou no motor do app.
- Tarefa 4 (8d), parte de código **feita** em `simulacao/`: regras em `turnos.py`, 22 verificações novas em `regras.py` (vistas falhar antes), `tarefa4.py` (suposições no topo dele). **Texto não escrito.**
- Rodado agora: `regras.py` 53/53; `tarefa4.py` semente 18: **5 de 6 critérios** (cerca de 100 s com 4 núcleos).
- `tarefa1`, `tarefa2`, `tarefa3`, `atributos` e `pe_altos`: saída idêntica à de antes da mudança no motor. `npm run test:unit` passou antes da mudança (nada de `app/` mudou).
- Não conferido: outras sementes e a rodada completa do GitHub. `tarefa4.py` ainda não está no fluxo nem no README.

## O critério que reprova
Herói atrás nos Tiers 1 a 3 (regra: +1 ponto): 2 de 29 lutas mais duras que a tabela (6,9%; limite 6%). São 1 padrão + 2 capangas com par comum contra herói sem item: com 24 000 lutas, T2 47,0% (na divisa de 47%) e T3 43,0%.
Somando +2 (como nos Tiers 4 a 10): 0 mais duras; 10 um degrau mais fáceis (com +1: 4); nenhuma dois degraus.

## Próxima tarefa
Aplicar a decisão do Isaac sobre o critério acima (primeiro `regras.py`, depois `pontos` e `tarefa4.py`) e **escrever o texto**: `nucleo-d20.md` rev. 24, checklist anti-quebra, README das simulações (e o fluxo do GitHub), `CHANGELOG.md`, `plano.md` (8d feita; tarefa nova das classes), `decisoes.md`, auditoria e esta ficha.
Prova: `regras.py`, `tarefa4.py` e `npm run test:unit` passando.

## Para escrever no texto (simulado, semente 18)
- Sem item, 1 / 3 / 4 / 6 lutas Normais: 84% a 85% / 55% a 59% / 46% a 49% / até 1%. Só a primeira tem critério: o desenho não fixa número para as outras.
- Os dois lados com o par do Tier, 4 lutas: 34% a 43%. Só o herói: comum 62% a 69%, raro 73% a 81%, lendário 86% a 89%.
- Habilidades por luta de quem ataca: 2,9 a 4,0 (no limite de cima). Só Controle: 2,7 a 5,2 (relatado; Isaac aceitou).
- Herói sem habilidade de ataque, 1 padrão + 2 capangas: defesa 32% a 43%, cura 31% a 56%, Controle 22% a 32% (achado aberto, classes).
- Herói atrás, Tiers 4 a 10: 4,4% mais duras, quase todas em 1 elite 1 abaixo + 1 capanga (Normal que sai 55% a 68%).
- Suposição minha, a registrar: a Defesa da armadura não soma na Resistência a Controle.

## Depois
- Classes completas com poderes próprios, equipe com curandeiro e os heróis que não vencem atacando.
- 5 (8e): módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 6 (8g, 8h, 8i): levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- A regra do herói atrás nos Tiers 1 a 3 (acima).
- O que fazer com as campanhas já começadas no 2d6 (decisão 6; antes da 8i). Ferimentos no d20 (parte da decisão 7).
- Herdadas, sem conferir no claude.ai: o documento "Núcleo d20 coringa" está na revisão 17 (atualizar); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção genérica "Configuração de campanha" para o núcleo).
