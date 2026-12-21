# Simulações do núcleo d20

Scripts em Python 3 puro (só biblioteca padrão). Rode **de dentro desta pasta**, porque um script lê o outro pelo nome do arquivo.

```bash
cd docs/nucleo-d20/simulacao
python3 audit.py     # diferença de Tier 3+, solo contra grupo, Controle, escudo, PE
python3 audit2.py    # solo contra grupo com a regra de diferença, variantes do escudo, PE por campanha
python3 cosmic2.py   # calibragem do mundo cósmico (Tiers 6 a 10)
```

| Arquivo | O que faz |
|---|---|
| `opt1.py` | Tabelas do núcleo (Dano base, Vida, multiplicador de Potência, graus) e o duelo básico. Base dos outros. |
| `cosmic.py` | Mundo cósmico: uso de energia, Dificuldade por Tier e diferença de Tier nos Tiers altos. |
| `cosmic2.py` | Calibra o crescimento do Dano nos Tiers altos (1,2 / 1,3 / 1,4 por Tier). |
| `audit.py`, `audit2.py` | Auditoria de 21/12/2026 (ver `../auditoria-2026-12-21.md`). |
| `combat.py`, `gap.py`, `variants.py`, `grid.py`, `grid2.py` | Primeiras calibragens do núcleo (curva de Tier, Truque, custos). Mantidos como histórico. |

Regras:
- Os números das tabelas do núcleo (`../nucleo-d20.md`) e os dos scripts precisam bater. Mudou uma tabela, rode o script e atualize os dois.
- Resultados são de simulação, não de jogo. Sempre registrar as suposições no relatório.
