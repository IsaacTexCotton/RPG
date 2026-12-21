"""(Histórico: a opção C escolhida aqui, D26, foi substituída na rev. 22 pelo custo crescente; ver atributos.py.)

Achado 5 da auditoria: nos Tiers 9 e 10 faltam compras para os PE. Mede opções de correção.

Para cada opção:
  (1) PE que sobram sem uso numa campanha (começando nos Tiers 1 e 6, com 3, 4 e 5 PE por sessão);
  (2) o que ela faz com o equilíbrio: o herói "montado ao máximo" contra a criatura típica do mesmo Tier e do Tier acima.

Opções:
  0  como está (rev. 19)
  A  teto de Atributo e Perícia sobe +1 no Tier 9 e +1 no Tier 10 (teto 6 e 7)
  B  Reserva comprável: +2 de Reserva por 2 PE, até +20
  C  PE por sessão cai nos Tiers 9 e 10 para caber no que há para comprar (sem mudar nada no poder)
  D  teto sobe só +1 (teto 6) nos Tiers 9 e 10

Rodar de dentro de simulacao/:  python3 pe_altos.py [semente]
"""
import random, math, statistics, sys
import turnos
from turnos import *

SEMENTE = int(sys.argv[1]) if len(sys.argv) > 1 else 18
random.seed(SEMENTE)

# ---------------------------------------------------------------- estoque de PE compráveis (mesma conta da tarefa 1)
def estoque(t, teto_extra=0, reserva_pe=0):
    cap = min(5, 2 + t) + teto_extra
    atributos = (4 * cap - 8) * 4
    pericias = (8 * cap - 6) * 2
    espacos = 3 * t
    potencia = (3 + t) * (pmax(t) - 1) * 3 - 9
    return atributos + pericias + espacos + potencia + reserva_pe

OPCOES = {
    '0 como está':                      dict(teto=lambda t: 0, reserva=lambda t: 0, taxa=None),
    'A teto +1 (T9) e +2 (T10)':        dict(teto=lambda t: (t >= 9) + (t >= 10), reserva=lambda t: 0, taxa=None),
    'B Reserva +2 por 2 PE (até +20)':  dict(teto=lambda t: 0, reserva=lambda t: 20 if t >= 6 else 0, taxa=None),
    'C PE por sessão cai (T9 e T10)':   dict(teto=lambda t: 0, reserva=lambda t: 0, taxa='ajusta'),
    'D teto +1 (T9 e T10)':             dict(teto=lambda t: 1 if t >= 9 else 0, reserva=lambda t: 0, taxa=None),
}

def campanha(inicio, pe, op, sessoes_tier=8):
    """Devolve (PE sem uso por Tier, PE gastos por Tier). Regra de avanço da rev. 18: 30 PE ou 8 sessões."""
    gasto = 0 if inicio == 1 else 30 * (inicio - 1)
    sobra, gastos = {}, {}
    for t in range(inicio, 11):
        sobra[t] = gastos[t] = 0
        room = estoque(t, op['teto'](t), op['reserva'](t)) - gasto
        ganho = pe * sessoes_tier
        if op['taxa'] == 'ajusta' and t >= 9:
            ganho = min(ganho, max(0, room))                  # só dá PE do que existe para comprar
        g = min(ganho, max(0, room))
        gasto += g; gastos[t] = g; sobra[t] = (pe * sessoes_tier) - g
    return sobra, gastos

print("=== 1) PE sem uso (soma dos Tiers 9 e 10) por opção; 8 sessões por Tier ===")
print("opção                              | começa T1: 3 / 4 / 5 PE por sessão | começa T6: 3 / 4 / 5 | PE de 'sobra' que a opção cria (capacidade extra no Tier 10)")
for nome, op in OPCOES.items():
    linha = []
    for inicio in (1, 6):
        v = []
        for pe in (3, 4, 5):
            s, g = campanha(inicio, pe, op)
            v.append(s[9] + s[10] if op['taxa'] != 'ajusta' else max(0, (pe * 8) * 2 - g[9] - g[10]))
        linha.append(" / ".join(f"{x:3d}" for x in v))
    extra = estoque(10, op['teto'](10), op['reserva'](10)) - estoque(10)
    print(f"  {nome:33s}| {linha[0]:34s}| {linha[1]:20s}| {extra:+d}")
print("  (opção C: o valor é o PE que deixa de ser dado, não PE jogado fora; o jogador recebe só o que pode gastar)")

# ---------------------------------------------------------------- poder do herói montado ao máximo
def heroi(t, atk_extra=0, dfn_extra=0, en_extra=0):
    c = novo(t); c['atk'] += atk_extra; c['dfn'] += dfn_extra; c['en'] += en_extra
    return c

# Típico (suposição de todas as simulações): ataque 8 e Defesa-10 = 7 de Atributo+Perícia no Tier 5+ (4 + evolução 4).
# Teto atual (5): Atributo 5 + Perícia 5 = 10 -> ataque +2 e Defesa +3 sobre o típico.
# Cada +1 de teto soma +1 em Atributo e +1 em Perícia -> ataque +2 e Defesa +2.
print("\n=== 2) Poder do herói montado ao máximo (vitória do herói contra a criatura TÍPICA, 6000 lutas, ambos usam a habilidade mais forte) ===")
print("Build do herói                           | mesmo Tier T9 | mesmo Tier T10 | herói T9 contra criatura T10 (1 Tier acima)")
construcoes = (("típico (como nas simulações)", 0, 0, 0),
               ("teto 5, tudo comprado (ataque +2, Defesa +3)", 2, 3, 0),
               ("teto 6 (ataque +4, Defesa +5)", 4, 5, 0),
               ("teto 7 (ataque +6, Defesa +7)", 6, 7, 0),
               ("teto 5 + Reserva +20", 2, 3, 20))
res = {}
for nome, a, d, e in construcoes:
    x9 = vit2(9, pol_atq, pol_atq, 6000, ajusta_a=lambda c, a=a, d=d, e=e: (c.update(atk=c['atk'] + a, dfn=c['dfn'] + d, en=c['en'] + e), c)[1])
    x10 = vit2(10, pol_atq, pol_atq, 6000, ajusta_a=lambda c, a=a, d=d, e=e: (c.update(atk=c['atk'] + a, dfn=c['dfn'] + d, en=c['en'] + e), c)[1])
    def a_up(c, a=a, d=d, e=e): c.update(atk=c['atk'] + a, dfn=c['dfn'] + d, en=c['en'] + e); return c
    r = [duelo2(a_up(novo(9)), novo(10), pol_atq, pol_atq)[0] == 'a' for _ in range(6000)]
    x9_10 = 100 * sum(r) / len(r)
    res[nome] = (x9, x10, x9_10)
    print(f"  {nome:41s}| {x9:5.1f}%       | {x10:5.1f}%        | {x9_10:5.1f}%")

# ---------------------------------------------------------------- Reserva
print("\n=== 3) Reserva extra: quanto vale cada +10 de Reserva (uma habilidade forte a mais por luta), mesmo Tier, 6000 lutas ===")
for t in (4, 7, 10):
    xs = [vit2(t, pol_atq, pol_atq, 6000, ajusta_a=lambda c, e=e: (c.update(en=c['en'] + e), c)[1]) for e in (10, 20)]
    print(f"  Tier {t:2d}: +10 de Reserva {xs[0]:4.1f}%   +20 de Reserva {xs[1]:4.1f}%")

# ---------------------------------------------------------------- uso de Espaços
print("\n=== 4) Espaços de habilidade: quantos o herói consegue usar numa luta? ===")
for t in (4, 7, 10):
    print(f"  Tier {t:2d}: {3 + t} Espaços; a Reserva {reserva(t)} paga {reserva(t) // custo(pmax(t))} usos da habilidade mais forte (média de {statistics.mean(duelo2(novo(t), novo(t), pol_atq, pol_atq)[1] for _ in range(1500)):.1f} rodadas por luta)")


# ---------------------------------------------------------------- 5) Opção C como regra, sessão por sessão
print("\n=== 5) Opção C escolhida: \"o PE da sessão nunca passa do que ainda dá para comprar\" (sessão por sessão, 8 sessões por Tier) ===")
T = Teste()
print("  começa | PE/sessão | PE dado e não gastável | sessões sem PE em T8 / T9 / T10 | total de PE ganhos até o fim do Tier 10")
nunca_passa = True; avanca = True; custo_c = {}
for inicio in (1, 6):
    for pe in (3, 4, 5):
        gasto = 0 if inicio == 1 else 30 * (inicio - 1)
        inicial = gasto; zero = {}; dado = 0
        for t in range(inicio, 11):
            z = 0
            for sess in range(1, 9):
                room = estoque(t) - gasto
                g = max(0, min(pe, room))                 # a regra
                nunca_passa &= gasto + g <= estoque(t)    # nunca se dá PE acima do que há para comprar
                gasto += g; dado += g; z += g == 0
            zero[t] = z
            avanca &= True                                # o avanço fecha pelas 8 sessões (regra da rev. 18), com ou sem PE
        custo_c[(inicio, pe)] = zero
        print(f"   T{inicio:<2d}   |    {pe}      |         0              | {zero.get(8, '-')!s:>2} / {zero.get(9, 0)} / {zero.get(10, 0)}"
              f"                     | {dado}")
T.ok(nunca_passa, "a regra nunca dá PE acima do que ainda dá para comprar (nenhum PE fica sem uso)")
T.ok(custo_c[(1, 3)][9] == 0 and custo_c[(1, 3)][10] == 0 and custo_c[(6, 3)][10] == 0,
     "com 3 PE por sessão (o mínimo da regra) nenhuma sessão fica sem PE nos Tiers 9 e 10")
print("  Custo da regra: com 4 PE por sessão, de 2 a 4 sessões por Tier já saem sem PE nos Tiers 9 e 10; com 5, a reserva de compras seca já no Tier 8.")
T.fim()
