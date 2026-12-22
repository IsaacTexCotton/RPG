"""Verificações diretas das regras do orçamento de ameaça e das garantias do motor. Sem simulação: leva menos de 1 s.

Cada número vem do nucleo-d20.md ("Criaturas e grupo"). Elas provam que a regra continua escrita como foi decidida;
quem prova que a regra é boa é o tarefa3.py. Regra nova ou furo corrigido ganha uma linha aqui antes da simulação.

Rodar de dentro de simulacao/:  python3 regras.py
"""
import copy, random
import turnos
from turnos import *
import risco as R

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
T.ok(heroi_ref(6, 2, 0, ataque='M')['en'] < heroi_ref(6, ataque='M')['en'], "o herói de Mente com déficit perde a Reserva junto")
T.ok(heroi_ref(6, 2, 0, ataque='P')['esforco'] == heroi_ref(6, ataque='P')['esforco'] - 2, "o herói de Presença com déficit perde o Esforço junto")
T.ok(heroi_ref(6, 0, 2)['agi'] == teto_ap(6) - 2, "o déficit de Defesa sai da Agilidade (iniciativa junto)")

print("\n=== Garantias do motor ===")
random.seed(1); a = [d20() for _ in range(2000)]
random.seed(1); b = [random.randint(1, 20) for _ in range(2000)]
T.ok(a == b, "d20() sorteia a mesma sequência que random.randint(1, 20)")

def usa_assinatura(me, ot): return dict(tipo='atq', P=1, uso='assinatura')
def usa_assinatura_grupo(me, vivos): return dict(tipo='atq', P=1, uso='assinatura', alvo=0)

# As fichas são montadas uma vez por célula e reaproveitadas: nenhuma luta pode alterar a original. Os dois lados usam
# Controle, metade das lutas para na 1ª rodada (as condições ainda estão ativas) e a conferência é depois de cada luta.
def intacto(lutar, fichas, n=100):
    antes = copy.deepcopy(fichas)
    for i in range(n):
        lutar(1 if i % 2 else 200)
        if fichas != antes: return False
    return True

random.seed(2)
heroi = heroi_ref(7)
inimigos = [criatura(7, 'chefe'), criatura(7), criatura(7, 'capanga')]
inimigos[0]['pol'] = faz_controle('Lento', 1, 99)
inimigos[1]['pol'] = usa_assinatura
T.ok(all(intacto(lambda r: luta(heroi, inimigos, pol, max_rod=r), (heroi, inimigos))
         for pol in (heroi_grupo, heroi_controle('Atordoado', 5), heroi_controle('Lento', 1, 9), usa_assinatura_grupo)),
     "uma luta em grupo não altera as fichas originais")
a, b = novo(7), novo(7)
T.ok(all(intacto(lambda r: duelo2(a, b, pol, pol, max_rod=r), (a, b))
         for pol in (pol_atq, faz_controle('Preso', 3, 9), usa_assinatura)),
     "um duelo não altera as fichas originais")

# O atalho de "sem condição" vale só quando nenhum dos dois tem condição: a do alvo também conta.
me, ot = novo(7), novo(7); ot['dfn'] = me['atk'] + 12
sorteio = turnos.d20; turnos.d20 = lambda: 10
sem = rolar_ataque(me, ot)[1]; ot['cond'] = {'Preso': 3}; com = rolar_ataque(me, ot)[1]
turnos.d20 = sorteio
T.ok((sem, com) == (1, 2), "a condição do alvo conta mesmo quando quem ataca não tem nenhuma")

print("\n=== Risco antes do dado e Determinação ===")
g = R.grau_risco
T.ok([g(x, 20, 10, 'arriscado') for x in (10, 19, 20, 24, 25, 30)] == [R.FC, R.F, R.CUSTO, R.CUSTO, R.S, R.CRIT],
     "risco alto: passar por menos de 5 é sucesso com custo")
T.ok([g(x, 20, 10, 'controlado') for x in (10, 19, 20, 30)] == [R.FC, R.F, R.S, R.CRIT], "risco controlado não tem custo")
T.ok(g(19, 20, 20, 'desesperado') == R.CUSTO and g(19, 20, 20, 'controlado') == R.S
     and g(20, 20, 1, 'arriscado') == R.F and g(30, 20, 20, 'arriscado') == R.CRIT, "20 sobe e 1 desce um degrau")
T.ok([R.determinacao(x, 'arriscado', 2) for x in (R.FC, R.F, R.CUSTO, R.S, R.CRIT)]
     == [(R.F, 1), (R.CUSTO, 1), (R.S, 1), (R.S, 2), (R.CRIT, 2)], "Determinação sobe um degrau, nunca acima de sucesso")
T.ok(R.determinacao(R.F, 'controlado', 2) == (R.F, 2) and R.determinacao(R.F, 'arriscado', 0) == (R.F, 0),
     "Determinação só em risco alto e com ponto")
T.ok([R.vale_esforco(x) for x in (None,) + R.RISCOS] == [True, True, False, False], "Esforço: ataque e risco controlado")
T.ok([[R.dano(x, r, 4) for x in (R.FC, R.F, R.CUSTO, R.S, R.CRIT)] for r in R.RISCOS]
     == [[0] * 5, [9, 9, 0, 0, 0], [18, 18, 9, 0, 0]], "Vida perdida por risco, no Dano base do Tier do desafio")
T.ok(R.DET_MAX == {'leve': 3, 'normal': 2, 'brutal': 1} and R.descanso_longo(0, 2) == 1
     and R.descanso_longo(2, 2) == 2, "Determinação máxima e o que o descanso longo devolve")

T.fim()
