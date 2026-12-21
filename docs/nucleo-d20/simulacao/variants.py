import random, math, statistics
def d20(): return random.randint(1,20)
def grau(total, dif, nat):
    g = 3 if total >= dif+10 else 2 if total >= dif else 0 if total <= dif-10 else 1
    if nat == 20: g = min(3, g+1)
    if nat == 1: g = max(0, g-1)
    return g

VAR = {
 "Atual (5/Tier)":      dict(k=5, dmg=lambda t:5*t,        hp=lambda t:15*t+10),
 "B  (bonus 3)":        dict(k=3, dmg=lambda t:5*t,        hp=lambda t:15*t+10),
 "A  (curva suave, 5)": dict(k=5, dmg=lambda t:5+3*(t-1),  hp=lambda t:15+8*(t-1)+10),
 "C  (curva suave, 3)": dict(k=3, dmg=lambda t:5+3*(t-1),  hp=lambda t:15+8*(t-1)+10),
 "D  (curva suave, 2)": dict(k=2, dmg=lambda t:5+3*(t-1),  hp=lambda t:15+8*(t-1)+10),
}

def mk(t, v):
    P = min(5, t+1)
    return dict(t=t, hp=v['hp'](t), en=10*t+4, P=P, base=v['dmg'](t),
                atk=min(8, 3+t) + v['k']*(t-1),
                dfn=10 + min(6, 2+t) + v['k']*(t-1))

def dmg(c, ab, crit):
    d = c['base']*(0.5+0.5*c['P']) if ab else c['base']
    d = math.ceil(d)
    return d*2 if crit else d

def duel(a, b, eff_gap, a_is_low):
    a, b = dict(a), dict(b)
    order = [a, b] if random.random() < .5 else [b, a]
    rounds = 0
    for r in range(60):
        rounds += 1
        for atk, dfn in ((order[0], order[1]), (order[1], order[0])):
            low = (atk is a) == a_is_low and eff_gap > 0
            cost = 2*atk['P']
            use = atk['en'] >= cost
            if use: atk['en'] -= cost
            n1, n2 = d20(), d20()
            nat = min(n1, n2) if (low and eff_gap == 2) else n1
            g = grau(nat + atk['atk'], dfn['dfn'], nat)
            if g >= 2 and not (low and eff_gap >= 3):
                dd = dmg(atk, use, g == 3)
                if low and eff_gap == 2: dd = max(1, dd//2)
                dfn['hp'] -= dd
            if dfn['hp'] <= 0:
                return rounds, (atk is a)
    return rounds, False

def low_win(t_lo, t_hi, v, trucos=0, n=6000):
    gap = t_hi - t_lo
    eff = max(0, gap - trucos)
    w = 0
    for _ in range(n):
        if duel(mk(t_lo, v), mk(t_hi, v), eff, True)[1]: w += 1
    return 100*w/n

random.seed(11)
print(f"{'Variante':22} {'mesmo T(3-6 rod)':>17} {'T1>T2':>7} {'T2>T3':>7} {'T1>T3':>7} {'T1>T4':>7} {'T1>T4+2Tr':>10} {'T1>T3+2Tr':>10}")
for name, v in VAR.items():
    rs = [duel(mk(1,v), mk(1,v), 0, False)[0] for _ in range(6000)]
    same = 100*sum(3<=r<=6 for r in rs)/len(rs)
    row = [low_win(1,2,v), low_win(2,3,v), low_win(1,3,v), low_win(1,4,v), low_win(1,4,v,2), low_win(1,3,v,2)]
    print(f"{name:22} {same:16.1f}% " + " ".join(f"{x:6.1f}%" for x in row[:4]) + f" {row[4]:9.1f}% {row[5]:9.1f}%")

print("\nTiers altos, mesmo Tier (rodadas medias) e T9 vs T10:")
for name, v in VAR.items():
    out=[]
    for t in (5,10):
        rs=[duel(mk(t,v), mk(t,v), 0, False)[0] for _ in range(3000)]
        out.append(f"T{t}: {statistics.mean(rs):.1f} rod")
    out.append(f"T9>T10: {low_win(9,10,v,0,3000):.1f}%")
    print(f"{name:22}", " | ".join(out))
