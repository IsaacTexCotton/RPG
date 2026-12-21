import random, math, statistics
src = open('cosmic.py').read().split("random.seed(33)")[0]
exec(src)

def setcurve(g_hi):
    global BASE, VIDA
    BASE = {}
    for t in range(1, 11):
        b = 5 * (1.2 ** (min(t,4)-1)) * (g_hi ** max(t-4, 0))
        BASE[t] = max(1, round(b))
    VIDA = {t: round(3.2*BASE[t]*mult(pmax(t))) + 1 for t in range(1, 11)}

RES2 = lambda t: 6*pmax(t) + 2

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

random.seed(44)
for g_hi in (1.2, 1.3, 1.4):
    setcurve(g_hi)
    print(f"\n=== Crescimento do Tier 4 em diante: {g_hi} por Tier ===")
    print("Dano/Vida base:", " ".join(f"T{t}:{BASE[t]}/{VIDA[t]}" for t in (1,4,6,8,10)))
    for t in (1, 4, 8, 10):
        rs = [fight(mkc(t,RES2), mkc(t,RES2)) for _ in range(3000)]
        print(f"  mesmo Tier T{t}: {statistics.mean(x[0] for x in rs):.1f} rod, habilidade em {100*sum(x[1] for x in rs)/sum(x[2] for x in rs):.0f}% dos turnos (reserva {RES2(t)})")
    for tl, th in ((1,2),(3,4),(6,7),(7,8),(6,8),(8,10)):
        row = [100*sum(duel_gap(mkc(tl,RES2), mkc(th,RES2), th-tl, n) for _ in range(3000))/3000 for n in (0,1,2)]
        print(f"  T{tl} > T{th}: " + "  ".join(f"{n}Tq {x:4.1f}%" for n, x in zip((0,1,2), row)))
