"""Verificações diretas das regras do orçamento de ameaça e das garantias do motor. Sem simulação: leva menos de 1 s.

Cada número vem do nucleo-d20.md ("Criaturas e grupo"). Elas provam que a regra continua escrita como foi decidida;
quem prova que a regra é boa é o tarefa3.py. Regra nova ou furo corrigido ganha uma linha aqui antes da simulação.

Rodar de dentro de simulacao/:  python3 regras.py
"""
import copy, random
from turnos import *

T = Teste()
C = lambda t, n: [('capanga', t)] * n     # n capangas do Tier t

print("=== Orçamento de ameaça (herói no Tier 7, salvo onde diz outro) ===")
T.ok([pontos(7, [(p, 7)]) for p in ('padrao', 'elite', 'chefe', 'capanga')] == [10, 13, 13, 1]
     and [pontos(7, [(p, 6)]) for p in ('padrao', 'elite', 'chefe', 'capanga')] == [6, 7, 8, 0.5],
     "tabela: pontos por papel no mesmo Tier e 1 abaixo")
T.ok(pontos(7, [('padrao', 7), ('capanga', 7)]) == 10.75 and pontos(7, [('padrao', 7), ('capanga', 6)]) == 10.5,
     "tabela: ao lado de outro inimigo o capanga do mesmo Tier vale ¾ e o de 1 abaixo, ½")
T.ok([dificuldade(s) for s in (7, 7.5, 10, 10.5, 13, 13.5, None)]
     == ['Fácil', 'Normal', 'Normal', 'Difícil', 'Difícil', 'Mortal', 'Mortal'],
     "limites: Fácil até 7, Normal até 10, Difícil até 13, Mortal acima")
T.ok(pontos(7, [('padrao', 8)]) is None and pontos(7, [('capanga', 8)]) is None,
     "regra 1: criatura acima do herói fica fora do orçamento (Mortal)")
T.ok(pontos(7, [('padrao', 4)] * 6) == 0 and pontos(7, [('elite', 5)] * 3) == 0,
     "criatura 3 Tiers abaixo vale 0; elite 2 abaixo é capanga (0 sem inimigo forte)")
T.ok(pontos(7, [('padrao', 7)] + C(5, 2)) == 11 and pontos(7, [('elite', 6)] + C(5, 2)) == 8,
     "regra 2: capanga 2 abaixo vale ½ ao lado de inimigo do mesmo Tier ou 1 abaixo")
T.ok(pontos(7, [('padrao', 7)] + C(5, 3)) is None and pontos(7, [('padrao', 6)] + C(5, 3)) is None,
     "regra 2: no máximo 2 capangas 2 abaixo ao lado de inimigo forte")
T.ok(pontos(7, [('padrao', 7)], 1) == 10 and pontos(7, [('padrao', 7)], 2) == 12 and pontos(7, [('padrao', 7)], 3) == 13,
     "regra 4: déficit 1 não muda nada; de 2 em diante soma inteiro")
T.ok(pontos(5, [('elite', 4), ('padrao', 4)]) == 14 and pontos(7, [('elite', 6), ('padrao', 6)]) == 13
     and pontos(5, [('padrao', 4)]) == 6,
     "regra 5: no Tier 5, 2 ou mais inimigos 1 abaixo somam 1 ponto")
T.ok(pontos(7, C(7, 3), area=False) == 3 and pontos(7, C(7, 4), area=False) is None,
     "regra 6: sem Área, no máximo 3 capangas numa luta só de capangas")
T.ok(pontos(7, [('padrao', 7)] + C(7, 2), area=False) == 11.5 and pontos(7, [('padrao', 7)] + C(7, 3), area=False) is None,
     "regra 6: sem Área, no máximo 2 capangas ao lado de outro inimigo")
T.ok(pontos(8, [('padrao', 8)], tudo_no_teto=True) == 8 and pontos(8, C(8, 7), tudo_no_teto=True) == 7,
     "regra 7: tudo no teto tira 2 pontos, menos numa luta só de capangas")
T.ok(pontos(10, C(10, 12)) == 10 and pontos(10, C(10, 8)) == 8,
     "regra 8: do 9º capanga do mesmo Tier em diante cada um vale ½")
T.ok(pontos(10, C(10, 12), 3, falta_defesa=True) == 15,
     "regra 8: se falta Defesa ao herói, todo capanga do mesmo Tier vale 1")
T.ok(pontos(7, C(7, 7) + C(5, 4)) == 7 and pontos(7, C(7, 7) + C(5, 5)) is None and pontos(7, C(5, 30)) == 0,
     "regra 8: no máximo 4 capangas 2 abaixo junto de capangas mais fortes (sozinhos não contam)")

print("\n=== Herói abaixo do teto ===")
T.ok(heroi_ref(6, 2, 0)['hpmax'] == heroi_ref(6)['hpmax'] - 2 * bonus_vigor(6),
     "o déficit de ataque sai do atributo: o herói de Vigor perde a Vida junto")
T.ok(heroi_ref(6, 0, 2)['agi'] == teto_ap(6) - 2, "o déficit de Defesa sai da Agilidade (iniciativa junto)")

print("\n=== Garantias do motor ===")
random.seed(1); a = [d20() for _ in range(2000)]
random.seed(1); b = [random.randint(1, 20) for _ in range(2000)]
T.ok(a == b, "d20() sorteia a mesma sequência que random.randint(1, 20)")

def usa_assinatura(me, ot): return dict(tipo='atq', P=1, uso='assinatura')
def usa_assinatura_grupo(me, vivos): return dict(tipo='atq', P=1, uso='assinatura', alvo=0)

# As fichas são montadas uma vez por célula e reaproveitadas: nenhuma luta pode alterar a original.
random.seed(2)
heroi = heroi_ref(7)
inimigos = [criatura(7, 'chefe'), criatura(7), criatura(7, 'capanga')]
antes = copy.deepcopy((heroi, inimigos))
for pol in (heroi_grupo, heroi_controle('Atordoado', 5), heroi_controle('Lento', 1), usa_assinatura_grupo):
    for _ in range(20): luta(heroi, inimigos, pol)
T.ok((heroi, inimigos) == antes, "uma luta em grupo não altera as fichas originais")
a, b = novo(7), novo(7); antes = copy.deepcopy((a, b))
for pol in (pol_atq, faz_controle('Preso', 3), usa_assinatura):
    for _ in range(20): duelo2(a, b, pol, pol)
T.ok((a, b) == antes, "um duelo não altera as fichas originais")

T.fim()
