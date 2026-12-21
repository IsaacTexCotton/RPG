import random, statistics, math

def d20(): return random.randint(1, 20)

def make(vigor=2, mente=2, atk=2+2, defense_attr=2, defense_skill=1, tier=1):
    return dict(
        tier=tier,
        hp=15*tier + 5*vigor,
        en=10*tier + 2*mente,
        atk=atk + 5*(tier-1),
        dfn=10 + defense_attr + defense_skill + 5*(tier-1),
        base=5*tier,
    )

def attack_dmg(base, potencia, grau):
    dmg = base * (0.5 + 0.5*potencia) if potencia else base
    dmg = math.ceil(dmg)
    return dmg*2 if grau == 'crit' else dmg

def grau(total, dif, nat):
    g = 1  # 0 falha crit,1 falha,2 sucesso,3 crit
    g = 3 if total >= dif+10 else 2 if total >= dif else 0 if total <= dif-10 else 1
    if nat == 20: g = min(3, g+1)
    if nat == 1: g = max(0, g-1)
    return g

def fight(a, b, ability_cost=4, P=2):
    rounds = 0
    first = random.choice([0, 1])
    fighters = [dict(a), dict(b)]
    while True:
        rounds += 1
        for i in (first, 1-first):
            me, foe = fighters[i], fighters[1-i]
            use = me['en'] >= ability_cost
            nat = d20()
            total = nat + me['atk']
            g = grau(total, foe['dfn'], nat)
            if g >= 2:
                if use:
                    me['en'] -= ability_cost
                    dmg = attack_dmg(me['base'], P, 'crit' if g == 3 else 'ok')
                else:
                    dmg = attack_dmg(me['base'], 0, 'crit' if g == 3 else 'ok')
                foe['hp'] -= dmg
            elif use and g <= 1:
                me['en'] -= ability_cost  # habilidade gasta mesmo errando
            if foe['hp'] <= 0:
                return rounds, i

random.seed(42)
N = 20000
res = [fight(make(), make())[0] for _ in range(N)]
print("Mesmo Tier, atacante +4, defesa 13, Vida 25, ability P2 custo 4")
print("media rodadas:", round(statistics.mean(res),2), "mediana:", statistics.median(res))
print("p10/p90:", sorted(res)[int(N*.1)], sorted(res)[int(N*.9)])
print("% entre 3 e 6:", round(100*sum(3<=r<=6 for r in res)/N,1))
print("% <=2:", round(100*sum(r<=2 for r in res)/N,1), " % >=9:", round(100*sum(r>=9 for r in res)/N,1))

# Teste de gap de tier: T1 vs T4 sem truques (dano 0) e T1 vs T3 (gap 2: desv + dano metade)
def gap_test(t_low, t_high, trials=5000):
    wins = 0
    for _ in range(trials):
        lo, hi = make(tier=t_low), make(tier=t_high)
        gap = t_high - t_low
        # regra do doc: gap>=3 -> lado menor causa 0 dano
        lo_hp, hi_hp = lo['hp'], hi['hp']
        for r in range(30):
            if gap < 3:
                nat = max(d20(), d20()) if gap == 0 else (min(d20(), d20()) if gap == 2 else d20())
                g = grau(nat + lo['atk'], hi['dfn'], nat)
                if g >= 2:
                    dmg = attack_dmg(lo['base'], 0, 'crit' if g == 3 else 'ok')
                    if gap == 2: dmg = max(1, dmg//2)
                    hi_hp -= dmg
            nat = d20()
            g = grau(nat + hi['atk'], lo['dfn'], nat)
            if g >= 2:
                lo_hp -= attack_dmg(hi['base'], 0, 'crit' if g == 3 else 'ok')
            if hi_hp <= 0: wins += 1; break
            if lo_hp <= 0: break
    return round(100*wins/trials,1)
for lo,hi in [(1,2),(1,3),(1,4)]:
    print(f"Tier {lo} vence Tier {hi} sem truques:", gap_test(lo,hi), "%")
