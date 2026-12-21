import random, math, statistics
src = open('audit.py').read().split("# ---------- A)")[0]
exec(src)

# B corrigido: aplica a regra de diferenca de Tier aos inimigos de Tier menor
def solo2(pc, foes, area=False):
    pc=dict(pc); foes=[dict(f) for f in foes]
    for r in range(1,60):
        alive=[f for f in foes if f['hp']>0]
        use = pc['en']>=pc['cost']+(1 if area else 0)
        if use: pc['en']-=pc['cost']+(1 if area else 0)
        for f in (alive if (area and use) else alive[:1]):
            nat=d20(); gr=grau(nat+pc['atk'],f['dfn'],nat)
            if gr>=2:
                d=math.ceil(pc['base']*mult(pc['P'])) if use else pc['base']
                if area and use: d=math.ceil(d/2)
                f['hp']-= d*2 if gr==3 else d
        alive=[f for f in foes if f['hp']>0]
        if not alive: return True
        for f in alive:
            gap=pc['t']-f['t']
            if gap>=3: continue
            n1,n2=d20(),d20(); nat=min(n1,n2) if gap==2 else n1
            gr=grau(nat+f['atk'],pc['dfn'],nat)
            if gr>=2:
                d=f['base']*2 if gr==3 else f['base']
                if gap==2: d=max(1,d//2)
                pc['hp']-=d
        if pc['hp']<=0: return False
    return False
random.seed(5)
print("B) Solo contra grupo, COM a regra de diferenca de Tier (vitoria do PC)")
for t in (4,7):
    print(f" Tier {t}:")
    for label,foes in (("1 igual",[mkc(t,RES)]),("2 iguais",[mkc(t,RES)]*2),
                       ("2 de Tier-1",[mkc(t-1,RES)]*2),("4 de Tier-1",[mkc(t-1,RES)]*4),
                       ("6 de Tier-2",[mkc(t-2,RES)]*6),("20 de Tier-2",[mkc(t-2,RES)]*20),
                       ("50 de Tier-3",[mkc(t-3,RES)]*50)):
        w=100*sum(solo2(mkc(t,RES),foes) for _ in range(2000))/2000
        wa=100*sum(solo2(mkc(t,RES),foes,True) for _ in range(2000))/2000
        print(f"   {label:<13} sem Area {w:5.1f}%   com Area {wa:5.1f}%")

# D) variantes de escudo
def shieldduel2(a,b,mode,frac=1.0):
    a,b=dict(a),dict(b); a['sh']=0;b['sh']=0
    order=[a,b] if random.random()<.5 else [b,a]
    for r in range(1,120):
        for atk,dfn in ((order[0],order[1]),(order[1],order[0])):
            if mode=='expira' and atk['sh']>0 and atk is a: atk['sh']=0   # escudo some no inicio do proximo turno do dono
            if atk is a and atk['sh']<=0 and atk['en']>=atk['cost']:
                atk['en']-=atk['cost']; atk['sh']=math.ceil(frac*atk['base']*mult(atk['P'])); continue
            use=atk['en']>=atk['cost']
            if use: atk['en']-=atk['cost']
            nat=d20(); gr=grau(nat+atk['atk'],dfn['dfn'],nat)
            if gr>=2:
                d=math.ceil(atk['base']*mult(atk['P'])) if use else atk['base']
                if gr==3: d*=2
                ab=min(dfn['sh'],d); dfn['sh']-=ab; dfn['hp']-=d-ab
            if dfn['hp']<=0: return atk is a, r
    return None,120
random.seed(6)
print("\nD) Escudista contra quem so ataca; variantes da regra de Defesa")
for label,mode,frac in (("como esta (escudo fica ate acabar)",'fica',1.0),
                        ("escudo expira no proximo turno do dono",'expira',1.0),
                        ("escudo fica, mas absorve 50%",'fica',0.5)):
    for t in (1,6):
        rs=[shieldduel2(mkc(t,RES),mkc(t,RES),mode,frac) for _ in range(4000)]
        print(f"  {label:<40} T{t}: vence {100*sum(1 for x in rs if x[0])/4000:4.1f}%, duracao {statistics.mean(x[1] for x in rs):.1f} rod")

# E) campanha cosmica: acumulo de PE x o que ha para comprar
def stock(t):
    cap=min(5,2+t); attr=(4*cap-8)*4; skill=(8*cap-6)*2
    slots=t*3; pot=(3+t)*(min(5,t+1)-1)*3-9
    return attr+skill+slots+pot
print("\nE) PE acumulado (4 PE/sessao, 8 sessoes por Tier) x PE compraveis")
for start in (1,6):
    spent = 0 if start==1 else 30*(start-1); earned_extra=0
    print(f" Campanha comecando no Tier {start}:")
    for t in range(start,11):
        earn=32
        room_before=stock(t)-spent
        spent_t=min(earn,room_before)
        print(f"   Tier {t}: ganha {earn} PE, tem {room_before:3d} para comprar -> gasta {spent_t:2d}"+("  <- PE sobrando sem uso" if spent_t<earn else ""))
        spent+=spent_t
