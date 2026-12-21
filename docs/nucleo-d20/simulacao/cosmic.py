import random, math, statistics
exec(open('opt1.py').read().split("random.seed(21)")[0])   # tabelas, grau(), mult(), pmax(), BASE, VIDA, dmg()

def competencia(t):          # Atributo+Pericia tipico por Tier (70% do teto, teto = 2*min(5,2+T))
    return {1:4,2:6,3:7}.get(t, 8)

def mkc(t, reserve):
    p = min(4, t-1)
    P = pmax(t)
    return dict(t=t, base=BASE[t], P=P, hp=VIDA[t]+4, en=reserve(t),
                atk=4+p+K*(t-1), dfn=13+p+K*(t-1), cost=2*P, casts=0, turns=0)

RES_OLD = lambda t: 10*t + 4
RES_NEW = lambda t: 6*pmax(t) + 4

def fight(a, b):
    a, b = dict(a), dict(b)
    order = [a, b] if random.random() < .5 else [b, a]
    for r in range(1, 80):
        for atk, dfn in ((order[0], order[1]), (order[1], order[0])):
            use = atk['en'] >= atk['cost']
            atk['turns'] += 1
            if use: atk['en'] -= atk['cost']; atk['casts'] += 1
            nat = d20()
            gr = grau(nat + atk['atk'], dfn['dfn'], nat)
            if gr >= 2:
                d = math.ceil(atk['base']*mult(atk['P'])) if use else atk['base']
                dfn['hp'] -= d*2 if gr == 3 else d
            if dfn['hp'] <= 0:
                return r, a['casts']+b['casts'], a['turns']+b['turns'], min(a['en'], b['en'])
    return 80, a['casts']+b['casts'], a['turns']+b['turns'], 0

random.seed(33)
print("1) Combate entre iguais e uso de energia (casts = % dos turnos em que usou habilidade)")
print("Tier | Reserva antiga: rod, %hab | Reserva nova: rod, %hab, reserva")
for t in (1, 3, 6, 8, 10):
    out = []
    for res in (RES_OLD, RES_NEW):
        rs = [fight(mkc(t,res), mkc(t,res)) for _ in range(4000)]
        out.append((statistics.mean(x[0] for x in rs), 100*sum(x[1] for x in rs)/sum(x[2] for x in rs)))
    print(f" T{t:<2} | {out[0][0]:.1f} rod, {out[0][1]:.0f}% | {out[1][0]:.1f} rod, {out[1][1]:.0f}% (reserva {RES_NEW(t)})")

print("\n2) Testes fora de combate: chance de sucesso de um personagem tipico contra desafio Normal / Dificil / Extremo do mesmo Tier")
def pass_rate(X, dc): return max(0, min(100, 100*(21 - (dc - X))/20))
DC_OLD = lambda t, adj: 10 + (t-1) + adj
DC_NEW = lambda t, adj: {1:12,2:15,3:17,4:19,5:20,6:21,7:22,8:23,9:24,10:25}[t] + adj
print("Tier | DC antigo (N/D/E) | DC novo (N/D/E)")
for t in (1, 2, 3, 6, 10):
    X = competencia(t) + (t-1)
    o = [pass_rate(X, DC_OLD(t,a)) for a in (0,5,10)]
    n = [pass_rate(X, DC_NEW(t,a)) for a in (0,5,10)]
    print(f" T{t:<2} | " + "/".join(f"{x:3.0f}%" for x in o) + "  | " + "/".join(f"{x:3.0f}%" for x in n))

print("\n3) Diferenca de Tier no mundo cosmico (lado menor, com 0/1/2 Truques)")
def duel_gap(lo, hi, gap, trucos, tb=5):
    lo, hi = dict(lo), dict(hi)
    eff = max(0, gap - trucos)
    order = [lo, hi] if random.random() < .5 else [hi, lo]
    for r in range(1, 80):
        for atk, dfn in ((order[0], order[1]), (order[1], order[0])):
            low = atk is lo and eff > 0
            use = atk['en'] >= atk['cost']
            if use: atk['en'] -= atk['cost']
            n1, n2 = d20(), d20()
            nat = min(n1, n2) if (low and eff == 2) else n1
            bonus = tb*trucos if atk is lo else 0
            gr = grau(nat + atk['atk'] + bonus, dfn['dfn'], nat)
            if gr >= 2 and not (low and eff >= 3):
                d = math.ceil(atk['base']*mult(atk['P'])) if use else atk['base']
                if gr == 3: d *= 2
                if low and eff == 2: d = max(1, d//2)
                dfn['hp'] -= d
            if dfn['hp'] <= 0: return atk is lo
    return False
for tl, th in ((6,7),(7,8),(6,8),(8,10),(6,10)):
    row = []
    for n in (0,1,2):
        w = sum(duel_gap(mkc(tl,RES_NEW), mkc(th,RES_NEW), th-tl, n) for _ in range(3000))
        row.append(100*w/3000)
    print(f" T{tl} > T{th}: " + "  ".join(f"{n} Truque(s) {x:4.1f}%" for n,x in zip((0,1,2),row)))
