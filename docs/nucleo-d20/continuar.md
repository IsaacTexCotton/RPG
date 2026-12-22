# Núcleo d20: continuar

Atualizada em 2026-12-22. Branch `claude/tender-thompson-b07qq2`, commit `5cfa51b` (mais o commit que corrigiu esta ficha).

## Estado conferido
- Núcleo na **revisão 23** (`nucleo-d20.md`). Tarefas 1, 2, 3, 3b e 3c feitas. Nada entrou no motor.
- Tarefa 4: **desenho aprovado pelo Isaac**, em `docs/superpowers/specs/2026-12-22-d20-descanso-itens-design.md`. **Nada implementado**: a regra, `regras.py` e as simulações estão como antes. Depois de aprovar, o Isaac disse "ainda não implemente".
- Rodado agora: `npm run test:unit` passa; `regras.py` 31/31. A branch está à frente da `main` e nada da `main` falta nela.
- Não conferido neste commit: os outros scripts de simulação (nenhum `.py` mudou) e a rodada completa do GitHub.
- Os números do desenho vêm de rascunhos fora do repositório, que se perdem com o chat: refazer tudo em `simulacao/tarefa4.py`.

## Próxima tarefa
**4 (8d no plano): escrever o desenho aprovado.** Só começar com o ok do Isaac. Leia antes a seção "Para a tarefa 4" no fim de `auditoria-2026-12-21.md`. Primeiro `regras.py` (veja falhar), depois `tarefa4.py`, depois o texto. A lista do que mudar está em "Fica com quem executar", no desenho.
Prova: os critérios dessa mesma seção, com `regras.py`, as simulações e `npm run test:unit` passando. A auditoria e o `plano.md` também se atualizam.

Suposições dos rascunhos (lidas no código deles):
- 4 lutas com até 3 respiros (75% da Vida, Reserva inteira); Vida e Reserva passam de uma luta para a outra.
- Herói de referência, política `heroi_grupo` (mira a maior ameaça e usa Área). Mirar o padrão antes dos capangas dá número falso.
- "Começo" no Tier 1 usa déficit 1+1. Determinação 2 no início; teste arriscado com o ataque do personagem típico.
- Última chance, herói "típico": atributo + perícia = 4 + min(4, Tier − 1).
- Poção de cura (50% da Vida) usada com menos de 40% da Vida, no lugar da Ação.
- Armadura soma na Defesa. A arma somou na base, o que **contraria o desenho** em dois pontos; em `tarefa4.py`, fazer pelo desenho:
  - aumentou também escudo e cura (no lado do ataque não muda nada; muda o escudo do chefe);
  - no capanga, somou % do golpe forte e não do Dano base (medido: até 1 ponto, e 4 em 6 capangas no Tier 10).

## Depois
- Classes completas com poderes próprios, equipe com curandeiro e os heróis que não vencem atacando (achado aberto no desenho).
- 5 (8e): módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 6 (8g, 8h, 8i): levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- Ok para implementar a tarefa 4. As linhas marcadas "(proposta)" no desenho foram aprovadas junto com ele.
- O critério "2 a 4 habilidades por luta" não passa para quem só usa Controle (chegou a 5,1). Decidir se vale só para quem ataca.
- O que fazer com as campanhas já começadas no 2d6 (decisão 6; antes da 8i).
- Ferimentos no d20 (parte da decisão 7; a última chance já está decidida no desenho).
- Herdadas da ficha anterior, sem conferir no claude.ai: o documento "Núcleo d20 coringa" está na revisão 17 (atualizar); o documento "Módulo Hunter x Hunter" foi criado por engano (perguntar se pode apagar e mover a seção genérica "Configuração de campanha" para o núcleo).
