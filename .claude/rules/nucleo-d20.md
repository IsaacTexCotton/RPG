---
paths:
  - "docs/nucleo-d20/**"
---
Os scripts rodam de dentro de `docs/nucleo-d20/simulacao/`.

**A cada mudança (rodada rápida):** `python3 regras.py` e a semente 18 dos scripts afetados.

| Mudou | Rode |
|---|---|
| Só o orçamento (`pontos`, `PONTOS`, `CAPANGA`, `LIMITES`) | `tarefa3.py`, `tarefa4.py` |
| Faixas de vitória (`FAIXAS`) | `tarefa3.py`, `atributos.py`, `tarefa4.py` |
| Motor ou fichas (o resto de `turnos.py`) | `tarefa3.py`, `tarefa2.py`, `atributos.py`, `pe_altos.py`, `tarefa4.py` |
| `base.py` | `tarefa1.py`, `tarefa2.py`, `tarefa3.py`, `atributos.py`, `pe_altos.py`, `tarefa4.py` |
| Risco e Determinação (`risco.py`) | `risco.py` |
| Um script | ele mesmo |
| Na dúvida | os seis |

**Antes de juntar na main (rodada completa):** o fluxo "Simulações do núcleo d20" do GitHub, com 11 sementes. Só vale verde no commit que vai ser juntado. Ele roda sozinho no push que muda um `.py` da pasta ou o próprio fluxo. Se o último commit não tiver execução (só texto mudou), dispare à mão em Actions, "Run workflow" (o botão existe depois que o fluxo está na main).

- Regra nova ou furo corrigido: primeiro a verificação em `regras.py` (veja falhar), depois a simulação.
- Reprovou: leia a célula que falhou. Não troque a semente nem afrouxe o critério.
- Rodada rápida verde não quer dizer pronto.
- Condição não é a única coisa que muda um ataque? Reveja o atalho de "sem condição" em `rolar_ataque` e `turno`.
- Nenhuma rodada acha uma combinação de inimigos que não está no teste.
