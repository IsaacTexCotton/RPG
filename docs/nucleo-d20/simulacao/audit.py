import random, math, statistics
src = open('cosmic.py').read().split("random.seed(33)")[0]
exec(src)
def setcurve(g_hi):
    global BASE, VIDA
    BASE = {t: max(1, round(5*(1.2**(min(t,4)-1))*(g_hi**max(t-4,0)))) for t in range(1,11)}
    VIDA = {t: round(3.2*BASE[t]*mult(pmax(t)))+1 for t in range(1,11)}
setcurve(1.4)
RES = lambda t: 6*pmax(t)+4

# ---------- A) Diferenca de Tier 3+ com Truques, regra LITERAL do documento ----------
def duel_gap(lo, hi, gap, trucos, tb=5):
    lo, hi = dict(lo), dict(hi)
    eff = max(0, gap - trucos)
    order = [lo, hi] if random.random()<.5 else [hi, lo]
    for r in range(1, 80):
        for atk, dfn in ((order[0], order[1]), (order[1], order[0])):
            low = atk is lo and eff > 0
            use = atk['en'] >= atk['cost']
            if use: atk['en'] -= atk['cost']
            n1, n2 = d20(), d20()
            nat = min(n1,n2) if (low and eff==2) else n1
            bonus = tb*trucos if atk is lo else 0
            gr = grau(nat+atk['atk']+bonus, dfn['dfn'], nat)
            if gr>=2 and not (low and eff>=3):
                d = math.ceil(atk['base']*mult(atk['P'])) if use else atk['base']
                if gr==3: d*=2
                if low and eff==2: d=max(1,d//2)
                dfn['hp'] -= d
            if dfn['hp']<=0: return atk is lo
    return False
random.seed(1)
print("A) Lado menor vence (regra literal: cada Truque reduz a diferenca em 1)")
for tl, th in ((6,9),(5,9),(4,8),(3,7)):
    row=[100*sum(duel_gap(mkc(tl,RES),mkc(th,RES),th-tl,n) for _ in range(3000))/3000 for n in (0,1,2)]
    print(f"  T{tl}>T{th} (dif {th-tl}): "+"  ".join(f"{n}Tq {x:4.1f}%" for n,x in zip((0,1,2),row)))

# ---------- B) Solo contra grupo ----------
def solo(pc, foes, area=False):
    pc=dict(pc); foes=[dict(f) for f in foes]
    for r in range(1,60):
        # turno do PC (simplificado: PC age primeiro)
        alive=[f for f in foes if f['hp']>0]
        use = pc['en']>=pc['cost']+(1 if area else 0)
        if use: pc['en']-=pc['cost']+(1 if area else 0)
        targets = alive if (area and use) else alive[:1]
        for f in targets:
            nat=d20(); gr=grau(nat+pc['atk'],f['dfn'],nat)
            if gr>=2:
                d = math.ceil(pc['base']*mult(pc['P'])) if use else pc['base']
                if area and use: d=math.ceil(d/2)
                f['hp'] -= d*2 if gr==3 else d
        alive=[f for f in foes if f['hp']>0]
        if not alive: return True, r
        for f in alive:
            nat=d20(); gr=grau(nat+f['atk'],pc['dfn'],nat)
            if gr>=2:
                pc['hp'] -= f['base']*2 if gr==3 else f['base']
        if pc['hp']<=0: return False, r
    return False, 60
random.seed(2)
print("\nB) Personagem solo contra grupo (vitoria do PC, sem Truques)")
for t in (1,4,7):
    print(f" Tier {t}:")
    for label, foes in (("1 igual",[mkc(t,RES)]),
                        ("2 iguais",[mkc(t,RES) for _ in range(2)]),
                        ("3 iguais",[mkc(t,RES) for _ in range(3)]),
                        ("4 de Tier-1",[mkc(max(1,t-1),RES) for _ in range(4)]) if t>1 else ("-",[mkc(t,RES)]),
                        ("6 de Tier-1",[mkc(max(1,t-1),RES) for _ in range(6)]) if t>1 else ("-",[mkc(t,RES)]),
                        ("6 de Tier-2",[mkc(max(1,t-2),RES) for _ in range(6)]) if t>2 else ("-",[mkc(t,RES)])):
        w=sum(solo(mkc(t,RES),foes)[0] for _ in range(3000))/30
        wa=sum(solo(mkc(t,RES),foes,area=True)[0] for _ in range(3000))/30
        print(f"   {label:<12} sem Area {w:5.1f}%   com Area {wa:5.1f}%")

# ---------- C) Controle: atordoar por Potencia rodadas, resistido por teste ----------
DCN = {1:12,2:15,3:17,4:19,5:20,6:21,7:22,8:23,9:24,10:25}
def stunduel(a, b, Pstun):
    a,b=dict(a),dict(b); a['stun']=0; b['stun']=0
    order=[a,b] if random.random()<.5 else [b,a]
    for r in range(1,80):
        for atk,dfn in ((order[0],order[1]),(order[1],order[0])):
            if atk['stun']>0: atk['stun']-=1; continue
            if atk is a and dfn['stun']==0 and a['en']>=2*Pstun:
                a['en']-=2*Pstun
                save = d20()+dfn['dfn']-10      # resistencia = defesa-10 (atributo+pericia+bonus)
                if save < DCN[a['t']]:          # falha -> atordoado P rodadas
                    dfn['stun']=Pstun
                continue
            use=atk['en']>=atk['cost']
            if use: atk['en']-=atk['cost']
            nat=d20(); gr=grau(nat+atk['atk'],dfn['dfn'],nat)
            if gr>=2:
                d=math.ceil(atk['base']*mult(atk['P'])) if use else atk['base']
                dfn['hp']-= d*2 if gr==3 else d
            if dfn['hp']<=0: return atk is a
    return False
random.seed(3)
print("\nC) Quem tem UMA habilidade de Controle (atordoa Potencia rodadas) contra igual sem Controle")
for t in (1,3,6):
    for Ps in (2,3,5):
        if Ps>pmax(t): continue
        w=100*sum(stunduel(mkc(t,RES),mkc(t,RES),Ps) for _ in range(4000))/4000
        print(f"  Tier {t}, Potencia {Ps}: vence {w:4.1f}%  (50% = equilibrado)")

# ---------- D) Escudo (Defesa) vs so atacar ----------
def shieldduel(a,b):
    a,b=dict(a),dict(b); a['sh']=0;b['sh']=0
    order=[a,b] if random.random()<.5 else [b,a]
    for r in range(1,120):
        for atk,dfn in ((order[0],order[1]),(order[1],order[0])):
            if atk is a and atk['sh']<=0 and atk['en']>=atk['cost']:
                atk['en']-=atk['cost']; atk['sh']=math.ceil(atk['base']*mult(atk['P'])); continue
            use=atk['en']>=atk['cost']
            if use: atk['en']-=atk['cost']
            nat=d20(); gr=grau(nat+atk['atk'],dfn['dfn'],nat)
            if gr>=2:
                d=math.ceil(atk['base']*mult(atk['P'])) if use else atk['base']
                if gr==3: d*=2
                ab=min(dfn['sh'],d); dfn['sh']-=ab; dfn['hp']-=d-ab
            if dfn['hp']<=0: return atk is a, r
    return None, 120
random.seed(4)
print("\nD) Estrategia 'escudo primeiro' contra 'so ataca' (mesmo Tier)")
for t in (1,4,8):
    rs=[shieldduel(mkc(t,RES),mkc(t,RES)) for _ in range(4000)]
    print(f"  Tier {t}: escudista vence {100*sum(1 for x in rs if x[0])/4000:4.1f}%, empate/travado {100*sum(1 for x in rs if x[0] is None)/4000:3.1f}%, duracao {statistics.mean(x[1] for x in rs):.1f} rod")

# ---------- E) PE: o que existe para comprar vs. o que o avanco exige ----------
print("\nE) PE disponiveis para gastar por Tier (8 pericias; 4 atributos; criacao distribui 8/6 pontos)")
def stock(t):
    cap=min(5,2+t)
    attr=(4*cap-8)*4
    skill=(8*cap-6)*2
    slots=(3+t-3)*3            # habilidades novas alem das 3 iniciais
    pot=(3+t)*(min(5,t+1)-1)*3 # cada habilidade ate Potencia maxima, a partir de Potencia 1 ... (iniciais ja com 2)
    pot-=3*3                   # 3 iniciais ja comecam em Potencia 2
    return attr+skill+slots+pot
for t in (1,2,3,4,5,6,8,10): print(f"  Tier {t}: ate {stock(t)} PE compraveis no total (acumulado)")
print("  Exigido para avancar: 30 PE gastos em CADA Tier (acumulado 30*(T-1) ao chegar em T).")
for start in (1,6):
    spent = 30*(start-1) if start>1 else 0
    print(f"  Comeca no Tier {start}: gasta {spent} PE na criacao;")
    for t in range(start,10):
        room = stock(t)-spent
        print(f"     no Tier {t}: sobra para comprar {room:4d} PE (precisa de 30 para avancar)")
        if room<30: print("     -> TRAVA: nao ha o que comprar"); break
        spent+=30
