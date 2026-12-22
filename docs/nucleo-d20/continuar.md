# Núcleo d20: continuar

Atualizada em 2026-12-22. Branch `claude/tender-thompson-b07qq2`, commit `7b42ec4` (mais o commit desta ficha).

## Estado conferido
- Núcleo na **revisão 23** (`nucleo-d20.md`). Tarefas 1, 2, 3, 3b e 3c feitas. Nada entrou no motor.
- Tarefa 4: **desenho aprovado pelo Isaac**, em `docs/superpowers/specs/2026-12-22-d20-descanso-itens-design.md`. **Nada implementado**: a regra, `regras.py` e as simulações estão como antes. O Isaac pediu para não implementar neste chat.
- Rodado agora: `npm run test:unit` passa; `regras.py` 31/31. A branch está à frente da `main` e nada da `main` falta nela.
- Não conferido neste commit: os outros scripts de simulação (nenhum `.py` mudou) e a rodada completa do GitHub.
- Os números do desenho vêm de rascunhos fora do repositório, que se perdem com o chat: refazer tudo em `simulacao/tarefa4.py`.

## Próxima tarefa
**4 (8d no plano): escrever o desenho aprovado.** Só começar com o ok do Isaac. Primeiro `regras.py` (veja falhar), depois `tarefa4.py`, depois o texto. A lista do que mudar está em "Fica com quem executar", no desenho.
Prova: os critérios dessa mesma seção, com as sementes rodando e os testes passando.

Suposições dos rascunhos, para os números baterem:
- 4 lutas com até 3 respiros (75% da Vida, Reserva inteira); Vida e Reserva passam de uma luta para a outra.
- O herói ataca o inimigo de maior ameaça (`heroi_grupo`). Mirar o padrão antes dos capangas dá número falso.
- Poção de cura (50% da Vida) usada com menos de 40% da Vida, no lugar da Ação.
- Arma: soma ⌈% do Dano base⌉ à base; armadura: soma na Defesa.

## Depois
- Classes completas com poderes próprios, equipe com curandeiro e os heróis que não vencem atacando (achado aberto no desenho).
- 5 (8e): módulo cósmico completo, sem obra existente, e uma cena de exemplo.
- 6 (8g, 8h, 8i): levar o d20 ao app, só quando o Isaac mandar (D28, D30).

## Não tocar
- `app/`, `testes/` e `docs/regras.md` (o jogo atual é 2d6).
- Não criar módulo de obra existente. Foco: mundo cósmico (Tiers 6 a 10), jogo solo.

## Pendências com o Isaac
- Ok para implementar a tarefa 4. As linhas marcadas "(proposta)" no desenho foram aprovadas junto com ele.
- O que fazer com as campanhas já começadas no 2d6 (decisão 6; antes da 8i).
- Ferimentos no d20 (parte da decisão 7; a última chance já está decidida no desenho).
- O documento "Núcleo d20 coringa" do claude.ai está na revisão 17; atualizar.
- Documento "Módulo Hunter x Hunter" criado por engano: perguntar se pode apagar.
