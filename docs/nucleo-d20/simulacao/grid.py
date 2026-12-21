import random, math, statistics, itertools
def d20(): return random.randint(1,20)
def grau(total, dif, nat):
    g = 3 if total >= dif+10 else 2 if total >= dif else 0 if total <= dif-10 else 1
    if nat == 20: g = min(3, g+1)
    if nat == 1: g = max(0, g-1)
    return g

def pm(P): return 1 + 0.25*(P-1)          # multiplicador de Potencia (1.0 a 2.0)
def pmax(t): return min(5, t+1)

def mk(t, g, k, c):
    base = 5*(g**(t-1))
    P = pmax(t)
    return dict(t=t, base=base, P=P,
                hp=c*base*pm(P) + 10,
                en=10*t+4,
                atk=min(8, 3+t) + k*(t-1),
                dfn=10 + min(6, 2+t) + k*(t-1))

def dmg(x, ab, crit):
    d = x['base']*pm(x['P']) if ab else x['base']
    d = math.ceil(d)
    return d*2 if crit else d

def duel(lo, hi, gap_eff):
    lo, hi = dict(lo), dict(hi)
    order = [lo, hi] if random.random() < .5 else [hi, lo]
    rounds = 0
    for r in range(80):
        rounds += 1
        for atk, dfn in ((order[0], order[1]), (order[1], order[0])):
            low = atk is lo and gap_eff > 0
            cost = 2*atk['P']
            use = atk['en'] >= cost
            if use: atk['en'] -= cost
            n1, n2 = d20(), d20()
            nat = min(n1, n2) if (low and gap_eff == 2) else n1
            gr = grau(nat + atk['atk'], dfn['dfn'], nat)
            if gr >= 2 and not (low and gap_eff >= 3):
                dd = dmg(atk, use, gr == 3)
                if low and gap_eff == 2: dd = max(1, dd//2)
                dfn['hp'] -= dd
            if dfn['hp'] <= 0:
                return rounds, atk is lo
    return rounds, False

def low_win(tl, th, g, k, c, trucos=0, n=3000):
    eff = max(0, (th-tl) - trucos)
    w = sum(duel(mk(tl,g,k,c), mk(th-trucos,g,k,c) if trucos else mk(th,g,k,c), eff)[1] for _ in range(n))
    return 100*w/n

def same(t, g, k, c, n=2000):
    rs = [duel(mk(t,g,k,c), mk(t,g,k,c), 0)[0] for _ in range(n)]
    return statistics.mean(rs), 100*sum(3<=r<=6 for r in rs)/n

random.seed(5)
print("g=cresc/Tier  k=bonus/Tier  c=Vida/dano-hab | T1-T1 rod (%3-6) | T10-T10 rod | T1>T2  T2>T3  T1>T3  T1>T4 | T1>T4+2Tr T1>T3+2Tr")
for g, k, c in itertools.product((1.2,1.3,1.4),(2,3),(4,)):
    r1 = same(1,g,k,c); r10 = same(10,g,k,c,600)
    row = (low_win(1,2,g,k,c), low_win(2,3,g,k,c), low_win(1,3,g,k,c), low_win(1,4,g,k,c),
           low_win(1,4,g,k,c,2), low_win(1,3,g,k,c,2))
    print(f"g={g} k={k} c={c} | {r1[0]:.1f} ({r1[1]:.0f}%) | {r10[0]:.1f} | " + "  ".join(f"{x:5.1f}%" for x in row[:4]) + f" | {row[4]:5.1f}%   {row[5]:5.1f}%")
