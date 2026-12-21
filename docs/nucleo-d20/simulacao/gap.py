import random, math
def d20(): return random.randint(1,20)
def grau(total, dif, nat):
    g = 3 if total >= dif+10 else 2 if total >= dif else 0 if total <= dif-10 else 1
    if nat == 20: g = min(3, g+1)
    if nat == 1: g = max(0, g-1)
    return g
def mk(t, k):
    pmax = min(5, t+1)
    return dict(t=t, hp=15*t+10, en=10*t+4, atk=4+k*(t-1), dfn=13+k*(t-1), base=5*t, P=pmax)
def dmg(c, ability, crit):
    d = c['base']*(0.5+0.5*c['P']) if ability else c['base']
    d = math.ceil(d)
    return d*2 if crit else d
def duel(lo, hi, gap):
    lo, hi = dict(lo), dict(hi)
    for r in range(40):
        for atk, dfn, low_side in ((lo,hi,True),(hi,lo,False)):
            cost = 2*atk['P']
            use = atk['en'] >= cost
            if use: atk['en'] -= cost
            n1, n2 = d20(), d20()
            nat = n1
            if low_side and gap == 2: nat = min(n1,n2)
            g = grau(nat + atk['atk'], dfn['dfn'], nat)
            if g >= 2:
                if low_side and gap >= 3: continue
                dd = dmg(atk, use, g==3)
                if low_side and gap == 2: dd = max(1, dd//2)
                dfn['hp'] -= dd
            if dfn['hp'] <= 0:
                return low_side
    return False
random.seed(7)
for k in (2,1):
    out = []
    for lo_t, hi_t in ((1,2),(1,3),(1,4),(2,3)):
        gap = hi_t-lo_t
        w = sum(duel(mk(lo_t,k), mk(hi_t,k), gap) for _ in range(8000))
        out.append(f"T{lo_t} vs T{hi_t}: {100*w/8000:.1f}%")
    print(f"bonus/tier={k}:", " | ".join(out))
