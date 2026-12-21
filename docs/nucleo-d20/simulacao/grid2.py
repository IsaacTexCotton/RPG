import random, math, statistics, itertools
def d20(): return random.randint(1,20)
def grau(total, dif, nat):
    g = 3 if total >= dif+10 else 2 if total >= dif else 0 if total <= dif-10 else 1
    if nat == 20: g = min(3, g+1)
    if nat == 1: g = max(0, g-1)
    return g
def pm(P): return 1 + 0.25*(P-1)
def pmax(t): return min(5, t+1)

def mk(t, g, k, prog, c=3.2):
    base = 5*(g**(t-1)); P = pmax(t)
    p = (min(4, t-1) if prog else 0)
    return dict(t=t, base=base, P=P, hp=c*base*pm(P)+5, en=10*t+4,
                atk=4+p+k*(t-1), dfn=13+p+k*(t-1))

def dmg(x, ab, crit):
    d = math.ceil(x['base']*pm(x['P']) if ab else x['base'])
    return d*2 if crit else d

def duel(lo, hi, gap):
    lo, hi = dict(lo), dict(hi)
    order = [lo, hi] if random.random() < .5 else [hi, lo]
    for r in range(1, 80):
        for atk, dfn in ((order[0], order[1]), (order[1], order[0])):
            low = atk is lo and gap > 0
            cost = 2*atk['P']; use = atk['en'] >= cost
            if use: atk['en'] -= cost
            n1, n2 = d20(), d20()
            nat = min(n1, n2) if (low and gap == 2) else n1
            gr = grau(nat + atk['atk'], dfn['dfn'], nat)
            if gr >= 2 and not (low and gap >= 3):
                dd = dmg(atk, use, gr == 3)
                if low and gap == 2: dd = max(1, dd//2)
                dfn['hp'] -= dd
            if dfn['hp'] <= 0: return r, atk is lo
    return 80, False

def lw(tl, th, g, k, prog, n=2500):
    gap = th - tl
    return 100*sum(duel(mk(tl,g,k,prog), mk(th,g,k,prog), gap)[1] for _ in range(n))/n
def same(t, g, k, prog, n=1500):
    rs = [duel(mk(t,g,k,prog), mk(t,g,k,prog), 0)[0] for _ in range(n)]
    return statistics.mean(rs), 100*sum(3<=r<=6 for r in rs)/n

random.seed(3)
print("prog g    k | T1-T1 rod(%3-6) T10-T10 | T1>T2  T2>T3  T1>T3  T1>T4")
for prog, g, k in itertools.product((0,1),(1.1,1.2,1.3),(0,1,2)):
    a = same(1,g,k,prog); b = same(10,g,k,prog,500)
    r = [lw(1,2,g,k,prog), lw(2,3,g,k,prog), lw(1,3,g,k,prog), lw(1,4,g,k,prog)]
    print(f" {prog}  {g}  {k} | {a[0]:4.1f} ({a[1]:3.0f}%)    {b[0]:4.1f}   | " + "  ".join(f"{x:5.1f}%" for x in r))
