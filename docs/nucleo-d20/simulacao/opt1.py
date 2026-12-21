import random, math, statistics
def d20(): return random.randint(1,20)
def grau(total, dif, nat):
    g = 3 if total >= dif+10 else 2 if total >= dif else 0 if total <= dif-10 else 1
    if nat == 20: g = min(3, g+1)
    if nat == 1: g = max(0, g-1)
    return g
def mult(P): return 1 + 0.25*(P-1)
def pmax(t): return min(5, t+1)
G, K = 1.2, 1
BASE = {t: math.ceil(5*G**(t-1) - 1e-9) if False else round(5*G**(t-1)) for t in range(1,11)}
VIDA = {t: round(3.2*BASE[t]*mult(pmax(t))) + 1 for t in range(1,11)}   # + 2*Vigor(2)=4 na ficha
def mk(t):
    p = min(4, t-1)   # evolucao de atributo/pericia
    return dict(t=t, base=BASE[t], P=pmax(t), hp=VIDA[t]+4, en=10*t+4,
                atk=4+p+K*(t-1), dfn=13+p+K*(t-1))
def dmg(x, ab, crit):
    d = math.ceil(x['base']*mult(x['P'])) if ab else x['base']
    return d*2 if crit else d
def duel(lo, hi, gap, trucos, tb):
    lo, hi = dict(lo), dict(hi)
    eff = max(0, gap - trucos)
    order = [lo, hi] if random.random() < .5 else [hi, lo]
    for r in range(1, 80):
        for atk, dfn in ((order[0], order[1]), (order[1], order[0])):
            low = atk is lo and eff > 0
            cost = 2*atk['P']; use = atk['en'] >= cost
            if use: atk['en'] -= cost
            n1, n2 = d20(), d20()
            nat = min(n1, n2) if (low and eff == 2) else n1
            bonus = tb*trucos if atk is lo else 0
            gr = grau(nat + atk['atk'] + bonus, dfn['dfn'], nat)
            if gr >= 2 and not (low and eff >= 3):
                dd = dmg(atk, use, gr == 3)
                if low and eff == 2: dd = max(1, dd//2)
                dfn['hp'] -= dd
            if dfn['hp'] <= 0: return r, atk is lo
    return 80, False
def lw(tl, th, trucos, tb, n=4000):
    return 100*sum(duel(mk(tl), mk(th), th-tl, trucos, tb)[1] for _ in range(n))/n
random.seed(21)
print("Tabela: Tier | Dano base | Vida base (+2 x Vigor)")
for t in range(1,11): print(f"  {t:2d} | {BASE[t]:3d} | {VIDA[t]:3d}")
rs=[duel(mk(1),mk(1),0,0,0)[0] for _ in range(6000)]
print("T1-T1:", round(statistics.mean(rs),2), "rodadas;", round(100*sum(3<=r<=6 for r in rs)/len(rs)),"% em 3-6")
rs=[duel(mk(10),mk(10),0,0,0)[0] for _ in range(3000)]
print("T10-T10:", round(statistics.mean(rs),2), "rodadas;", round(100*sum(3<=r<=6 for r in rs)/len(rs)),"% em 3-6")
for tb in (4,5,6):
    print(f"\nTruque = +{tb} no teste e -1 na diferenca efetiva")
    for tl,th in ((1,2),(2,3),(1,3),(1,4)):
        print(f"  T{tl} > T{th}: " + "  ".join(f"{n} Truque(s): {lw(tl,th,n,tb):5.1f}%" for n in (0,1,2)))
