"""Revisão 22: papéis dos atributos e custo crescente (escolha do Isaac em 21/12/2026, D29).

Mede o que a revisão 22 promete:
  A) cada ponto acima de 2 em Vigor, Mente ou Presença vale na luta, sem passar do valor de +1 no ataque;
  B) os heróis de referência (ataque pela Força, pelo Vigor, pela Mente ou pela Presença) ficam na faixa da dificuldade
     pedida; os de Vigor, Mente e Presença jogam de jeitos diferentes e sem os papéis eles seriam iguais (D37);
  C) a Reserva com Mente no teto paga de 2 a 4 golpes fortes por cena;
  D) duelo entre iguais com os papéis: 3 a 7 rodadas, crítico em até 25% dos ataques;
  E) custo crescente: sobra o que comprar no fim do Tier 10 em todo ritmo de PE, e a referência é alcançável;
  F) Esforço (+1, +2 ou +3, 1 vez por luta): quanto sobe o acerto do herói contra a criatura padrão, sem mudar o crítico;
  G) cada ponto de Força acima de 2 vale na média de 6 lutas (nos Tiers 1 a 4, só o 1º), sem passar do valor de +1 no ataque.
O orçamento completo (300 células, receitas, multidões, déficit) fica em tarefa3.py, que já usa as regras da rev. 22.

Rodar de dentro de simulacao/:  python3 atributos.py [semente]     (cerca de 2 min e meio com 4 núcleos; usa todos os que houver)
"""
import random, statistics, sys, math, os, zlib, multiprocessing
from turnos import *

confere_tabelas()
SEMENTE = int(sys.argv[1]) if len(sys.argv) > 1 else 18
T = Teste()
TOL = 3

def heroi(t, ataque='V', extra=None):
    """Herói de referência (ataque pelo atributo pedido) com pontos a mais num atributo que não é o de ataque."""
    c = heroi_ref(t, ataque=ataque)
    if extra: aplica_atributos(c, t, **extra)
    return c

def gasta_sobra(me, ot):
    """Habilidade mais forte que a energia paga sem gastar o último ponto (a sobra vai numa habilidade menor)."""
    for P in range(me['P'], 0, -1):
        if me['en'] - custo(P) >= 1: return dict(tipo='atq', P=P)
    return dict(tipo='atq', P=0)

def heroi_sobra(me, vivos):
    a = gasta_sobra(me, vivos[0]); a['alvo'] = 0; return a

def espelho(t, base, extra, n=6000, sobra=False):
    """Herói de referência com o ponto extra contra uma cópia dele sem o ponto (50% = igual).
    sobra=True: os dois gastam a energia que sobra numa habilidade menor (como um jogador faria)."""
    def inimigo():
        c = heroi(t, base); c['papel'] = 'padrao'
        if sobra: c['pol'] = gasta_sobra
        return [c]
    return vit_grupo(lambda: heroi(t, base, extra), inimigo, n, pol_h=heroi_sobra if sobra else heroi_grupo)[0]

# ----------------------------------------------------------------- A) valor de um ponto
random.seed(SEMENTE * 1000 + 1)
print("=== A) Valor de 1 ponto acima de 2 (herói de referência contra cópia de si mesmo; 50% = igual; 6000 lutas) ===")
valor = {}
for t in (4, 6, 10):
    linha = {}
    linha['igual'] = espelho(t, 'V', None)
    linha['ataque +1'] = vit_grupo(lambda: (lambda c: (c.update(atk=c['atk'] + 1), c)[1])(heroi(t, 'V')),
                                   lambda: [dict(heroi(t, 'V'), papel='padrao')], 6000)[0]
    linha['Defesa +1'] = vit_grupo(lambda: (lambda c: (c.update(dfn=c['dfn'] + 1), c)[1])(heroi(t, 'V')),
                                   lambda: [dict(heroi(t, 'V'), papel='padrao')], 6000)[0]
    linha['Vigor 2→3 (Vida)'] = espelho(t, 'M', dict(V=3))
    linha['Mente 2→3 (Reserva)'] = espelho(t, 'V', dict(M=3))
    linha['Mente 2→3, gastando a sobra'] = espelho(t, 'V', dict(M=3), sobra=True)
    linha['Presença 2→3 (Esforço +1)'] = espelho(t, 'V', dict(P=3))
    linha['Presença 2→4 (Esforço +2)'] = espelho(t, 'V', dict(P=4))
    linha['Vigor 2→5'] = espelho(t, 'M', dict(V=5))
    linha['Mente 2→5'] = espelho(t, 'V', dict(M=5))
    linha['Presença 2→5 (Esforço +3)'] = espelho(t, 'V', dict(P=5))
    valor[t] = linha
nomes = list(valor[4])
print("  " + " " * 34 + "".join(f"{'Tier ' + str(t):>10s}" for t in (4, 6, 10)))
for k in nomes: print(f"  {k:34s}" + "".join(f"{valor[t][k] - (50 if k != 'igual' else 0):+9.1f} " if k != 'igual' else f"{valor[t][k]:9.1f}%" for t in (4, 6, 10)))
um = [valor[t][k] - 50 for t in (4, 6, 10) for k in ('Vigor 2→3 (Vida)', 'Mente 2→3, gastando a sobra', 'Presença 2→3 (Esforço +1)')]
print("  (Mente 2→3 sozinha dá meio golpe forte de Reserva: a política das simulações só usa a Potência máxima, então o ponto")
print("   só aparece quando a sobra vai numa habilidade menor, como um jogador faria.)")
atq = [valor[t]['ataque +1'] - 50 for t in (4, 6, 10)]
tres = [valor[t][k] - 50 for t in (4, 6, 10) for k in ('Vigor 2→5', 'Mente 2→5', 'Presença 2→5 (Esforço +3)')]
T.ok(min(um) >= 1 and max(um) <= max(atq) + TOL,
     f"cada ponto acima de 2 em Vigor, Mente (gastando a sobra) ou Presença vale de {min(um):+.1f} a {max(um):+.1f} pontos: mais que nada e não mais que +1 no ataque ({min(atq):+.1f} a {max(atq):+.1f})")
T.ok(min(tres) >= 5, f"3 pontos acima de 2 em qualquer um deles valem de {min(tres):+.1f} a {max(tres):+.1f} pontos: a escolha se sente na luta")
# O passo do 4º e do 5º ponto é a diferença entre duas medidas e fica perto do limite de 1,5 (o 4º vale cerca de 4 e o 5º cerca de
# 2,9, medidos com 400 mil lutas): com as 6000 lutas da tabela, a semente 9 dava 0,9 por sorteio. Estas células são medidas à parte, com semente
# própria, para a tabela e os outros critérios não mudarem.
N_PASSO = 48000
random.seed(SEMENTE * 1000 + 11)
pres = {t: [espelho(t, 'V', dict(P=p), N_PASSO) - 50 for p in (3, 4, 5)] for t in (4, 6, 10)}
print(f"  Presença 3, 4 e 5 com {N_PASSO} lutas (Tiers 4/6/10): " + " | ".join(" ".join(f"{v:+.1f}" for v in pres[t]) for t in (4, 6, 10)))
passo = [pres[t][i + 1] - pres[t][i] for t in (4, 6, 10) for i in (0, 1)]
T.ok(min(passo) >= 1.5, f"todo ponto de Presença conta na luta: o 4º e o 5º somam de {min(passo):+.1f} a {max(passo):+.1f} pontos cada (rev. 22, Esforço fixo)")

# ----------------------------------------------------------------- B) heróis de referência
random.seed(SEMENTE * 1000 + 2)
print("\n=== B) Heróis de referência pelo atributo de ataque: vitória e rodadas (2000 lutas por célula) ===")
CENAS = {'Normal: 1 padrão (10 pts)': ('Normal', [('padrao', 0, 1)]),
         'Difícil: 1 chefe (13 pts)': ('Difícil', [('chefe', 0, 1)]),
         'Difícil: 1 padrão + 2 capangas (11,5 pts)': ('Difícil', [('padrao', 0, 1), ('capanga', 0, 2)]),
         'Normal: 1 elite 1 abaixo + 2 capangas (8,5 pts)': ('Normal', [('elite', 1, 1), ('capanga', 0, 2)])}
def monta(t, comp): return [criatura(t - a, p) for p, a, n in comp for _ in range(n)]
def faixa_ok(v, nome):
    lo, hi = FAIXAS[nome]; return lo - TOL <= v < hi + TOL
N_BORDA = 100000   # D39: célula a até 1 ponto de um limite é medida de novo (com 2000 lutas reprovava por sorteio)
def mede_borda(v, ped, t, a, comp):
    """Perto do limite, mede de novo com N_BORDA lutas e semente própria, sem mexer na sequência de sorteio do resto."""
    if faixa_ok(v - 1, ped) == faixa_ok(v + 1, ped): return v
    estado = random.getstate()
    random.seed(zlib.crc32(repr((SEMENTE, 'borda', t, a, comp)).encode()))
    novo_v = vit_grupo(lambda: heroi_ref(t, ataque=a), lambda: monta(t, comp), N_BORDA)[0]
    random.setstate(estado)
    print(f"      T{t}, ataque {a}: {v:.1f}% perto do limite; com {N_BORDA} lutas, {novo_v:.2f}%")
    return novo_v
fora = []; rods = {}
for cena, (ped, comp) in CENAS.items():
    print(f"  {cena}")
    for a, nome in (('F', 'Força'), ('V', 'Vigor'), ('M', 'Mente'), ('P', 'Presença')):
        cel = []
        for t in (4, 6, 8, 10):
            v, r, s = vit_grupo(lambda: heroi_ref(t, ataque=a), lambda: monta(t, comp), 2000)
            rods[(cena, a, t)] = r
            v = mede_borda(v, ped, t, a, comp)
            ok = faixa_ok(v, ped)
            if not ok: fora.append((cena, nome, t, v))
            cel.append(f"T{t}: {v:5.1f}% {r:4.1f}r{'' if ok else '!'}")
        print(f"    ataque pela {nome:9s} " + " | ".join(cel))
for f in fora: print(f"  FORA: {f[0]}, ataque pela {f[1]}, Tier {f[2]}: {f[3]:.1f}%")
T.ok(not fora, "os heróis de referência (ataque pela Força, pelo Vigor, pela Mente ou pela Presença) caem na faixa pedida nos Tiers 4 a 10")
dif_ch = [max(rods[('Difícil: 1 chefe (13 pts)', a, t)] for a in 'VMP') - min(rods[('Difícil: 1 chefe (13 pts)', a, t)] for a in 'VMP') for t in (4, 6, 8, 10)]
T.ok(min(dif_ch) >= 0.7, f"os heróis jogam diferente: contra o chefe, o mais rápido termina {min(dif_ch):.1f} a {max(dif_ch):.1f} rodadas antes do mais lento")
REG['atributos'] = False
iguais = [vit_grupo(lambda: heroi_ref(10, ataque=a), lambda: monta(10, [('chefe', 0, 1)]), 2000)[0] for a in 'VMP']
REG['atributos'] = True
print(f"  contraprova sem os papéis (Tier 10, chefe): Vigor {iguais[0]:.1f}%, Mente {iguais[1]:.1f}%, Presença {iguais[2]:.1f}%")
T.ok(max(iguais) - min(iguais) < 2 * TOL, "sem os papéis, os três heróis seriam o mesmo herói (diferença dentro do sorteio)")

# ----------------------------------------------------------------- C) Reserva com Mente no teto
print("\n=== C) Reserva com Mente no teto: quantos golpes da habilidade mais forte (sem gastar o último ponto) ===")
usos = {}
for t in range(1, 11):
    c = heroi_ref(t, ataque='M'); usos[t] = (c['en'] - 1) // custo(pmax(t))
print("  " + " ".join(f"T{t}: {c} ({heroi_ref(t, ataque='M')['en']})" for t, c in usos.items()))
T.ok(all(2 <= u <= 4 for u in usos.values()), f"com Mente no teto a Reserva paga de {min(usos.values())} a {max(usos.values())} golpes fortes por cena (checklist: 2 a 4)")

# ----------------------------------------------------------------- D) duelo contra a padrão e crítico
random.seed(SEMENTE * 1000 + 3)
print("\n=== D) Herói de referência contra 1 criatura padrão: rodadas e crítico do herói (2000 lutas) ===")
print("  (a calibragem de 3 a 7 rodadas entre dois personagens típicos continua em tarefa1.py: o típico tem tudo em 2)")
import turnos as _t
_r = _t.rolar_ataque
cont = dict(n=0, c=0)
def conta(me, ot, **kw):
    nat, g = _r(me, ot, **kw)
    if me.get('conta'): cont['n'] += 1; cont['c'] += g == 3
    return nat, g
_t.rolar_ataque = conta
rd = {}; cr = {}
for t in (1, 4, 6, 10):
    for a in 'VMP':
        cont.update(n=0, c=0)
        v, r, s_ = vit_grupo(lambda: dict(heroi_ref(t, ataque=a), conta=True), lambda: [criatura(t)], 2000)
        rd[(t, a)] = r; cr[(t, a)] = 100 * cont['c'] / max(1, cont['n'])
_t.rolar_ataque = _r
print("  " + " | ".join(f"T{t} {a}: {rd[(t, a)]:.1f}r, crítico {cr[(t, a)]:.0f}%" for t in (1, 4, 6, 10) for a in 'VMP'))
T.ok(all(3 <= x <= 7 for x in rd.values()), f"a luta contra a criatura padrão dura de {min(rd.values()):.1f} a {max(rd.values()):.1f} rodadas (alvo: 3 a 7)")
T.ok(max(cr.values()) <= 25, f"o crítico do herói fica em {min(cr.values()):.0f}% a {max(cr.values()):.0f}% dos ataques (até 25%)")

# ----------------------------------------------------------------- F) Esforço
random.seed(SEMENTE * 1000 + 4)
print("\n=== F) Esforço (+1, +2 ou +3, 1 vez por luta): acerto e crítico do herói de referência (ataque pelo Vigor) contra 1 criatura padrão (3000 lutas) ===")
cont2 = dict(n=0, a=0, c=0)
def conta2(me, ot, **kw):
    nat, g = _r(me, ot, **kw)
    if me.get('conta'): cont2['n'] += 1; cont2['a'] += g >= 2; cont2['c'] += g == 3
    return nat, g
_t.rolar_ataque = conta2
esf = {}
for t in (4, 6, 10):
    for d in (0, 1, 2, 3):
        cont2.update(n=0, a=0, c=0)
        vit_grupo(lambda: dict(heroi_ref(t), esforco=d, conta=True), lambda: [criatura(t)], 3000)
        esf[(t, d)] = (100 * cont2['a'] / cont2['n'], 100 * cont2['c'] / cont2['n'])
_t.rolar_ataque = _r
for t in (4, 6, 10):
    print(f"  T{t}: " + " | ".join(f"Esforço +{d}: acerto {esf[(t, d)][0]:.1f}%, crítico {esf[(t, d)][1]:.1f}%" for d in (0, 1, 2, 3)))
def faixa(xs):
    xs = [round(x) for x in xs]; return f"{min(xs)}%" if min(xs) == max(xs) else f"{min(xs)}% a {max(xs)}%"
sobe = all(esf[(t, d + 1)][0] > esf[(t, d)][0] for t in (4, 6, 10) for d in (0, 1, 2))
dcrit = [abs(esf[(t, d)][1] - esf[(t, 0)][1]) for t in (4, 6, 10) for d in (1, 2, 3)]
T.ok(sobe and max(dcrit) < 1.5,
     f"cada ponto de Presença acima de 2 sobe o acerto (sem Esforço {faixa(esf[(t, 0)][0] for t in (4, 6, 10))}; +1: {faixa(esf[(t, 1)][0] for t in (4, 6, 10))}; +2: {faixa(esf[(t, 2)][0] for t in (4, 6, 10))}; +3: {faixa(esf[(t, 3)][0] for t in (4, 6, 10))}) e não muda o crítico (diferença de até {max(dcrit):.1f} ponto)")

# ----------------------------------------------------------------- E) custo crescente
print("\n=== E) Custo crescente: Atributo custa 3 x o valor novo; Perícia, 1 x o valor novo ===")
CRIA_A = (3, 3, 2, 1, 1); CRIA_P = (2, 2, 2, 0, 0, 0, 0, 0)    # criação: 10 pontos de Atributo (até 3), 6 de Perícia (até 2)
def custo_ate(v, k): return sum(k * x for x in range(1, v + 1))
def custo_plano(v, k): return k * v
def estoque(t, cresc=True):
    cap = teto_ap(t); f = custo_ate if cresc else custo_plano
    atr = sum(f(cap, 3 if cresc else 4) - f(min(c, cap), 3 if cresc else 4) for c in CRIA_A)
    per = sum(f(cap, 1 if cresc else 2) - f(min(c, cap), 1 if cresc else 2) for c in CRIA_P)
    hab = 3 * t + (3 + t) * (pmax(t) - 1) * 3 - 9                # Espaços e Potência (como em pe_altos.py)
    return atr + per + hab
ref_pe = {}
for t in range(1, 11):
    cap = teto_ap(t)
    ref_pe[t] = 2 * (custo_ate(cap, 3) - custo_ate(3, 3)) + 2 * (custo_ate(cap, 1) - custo_ate(2, 1)) + 3 * (pmax(t) - 2)
print("  PE para chegar à referência (ataque e Agilidade no teto, as duas Perícias no teto, a habilidade de ataque na Potência máxima):")
print("  " + " ".join(f"T{t}: {v}" for t, v in ref_pe.items()))
print("  estoque de compras no Tier 10: hoje (custo plano) " + str(estoque(10, False)) + " PE; com o custo crescente " + str(estoque(10)) + " PE")
sobra = {}
for inicio in (1, 6):
    for pe in (3, 4, 5):
        ganho = (0 if inicio == 1 else 30 * (inicio - 1)) + pe * 8 * (11 - inicio)
        sobra[(inicio, pe)] = estoque(10) - ganho
print("  sobra para comprar no fim do Tier 10 (estoque - PE ganhos; 8 sessões por Tier): " +
      ", ".join(f"começa T{i} com {p} PE/sessão: {s:+d}" for (i, p), s in sobra.items()))
T.ok(min(sobra.values()) > 0, f"com o custo crescente sempre sobra o que comprar no fim do Tier 10 (de {min(sobra.values())} a {max(sobra.values())} PE), então o corte de PE da rev. 20 deixa de ser preciso")
alc = {}
for t in range(2, 11):
    acumulado = 4 * 8 * (t - 1)                                  # 4 PE por sessão começando no Tier 1, ao entrar no Tier t
    alc[t] = (acumulado, 30 * (t - 1))
pronto = min(t for t in range(2, 11) if 30 * (t - 1) >= ref_pe[t])
print("  PE ao entrar no Tier (4 PE por sessão desde o Tier 1 / criação no Tier): " + " ".join(f"T{t}: {a}/{c}" for t, (a, c) in alc.items()))
T.ok(pronto <= 5, f"um personagem criado no Tier {pronto} ou acima já paga a referência com o PE de criação (30 x (Tier - 1)); abaixo disso vale a regra do déficit")

# ----------------------------------------------------------------- G) Força (8d2)
CENAS_G = {'1 padrão': [('padrao', 0, 1)], '1 chefe': [('chefe', 0, 1)], '1 elite': [('elite', 0, 1)],
           '2 padrões 1 abaixo': [('padrao', 1, 2)], '1 padrão + 2 capangas': [('padrao', 0, 1), ('capanga', 0, 2)],
           '1 elite 1 abaixo + 2 capangas': [('elite', 1, 1), ('capanga', 0, 2)]}

def luta_g(job):
    """% de vitória do herói de referência com a Força p (e mais 'atk' no ataque). A semente é a mesma para todo p."""
    t, cena, p, atk = job
    random.seed(zlib.crc32(repr((SEMENTE, 'G', t, cena)).encode()))
    def heroi_g():
        c = heroi_ref(t); c['forca'] = bonus_forca(t, p); c['atk'] += atk
        return c
    return vit_grupo(heroi_g, lambda: monta(t, CENAS_G[cena]), 24000 if t >= 5 else 8000)[0]

print("\n=== G) Força: o que cada ponto soma na vitória, média das lutas (" + "; ".join(CENAS_G) + "), contra +1 no ataque "
      "(24000 lutas por luta nos Tiers 5 a 10 e 8000 nos Tiers 1 a 4) ===")
cenas_t = {t: [c for c, comp in CENAS_G.items() if all(t - a >= 1 for _, a, _ in comp)] for t in range(1, 11)}
variantes = {t: [(p, 0) for p in range(2, teto_ap(t) + 1)] + [(2, 1)] for t in range(1, 11)}    # (Força, ataque a mais)
jobs = [(t, c, p, atk) for t in range(1, 11) for c in cenas_t[t] for p, atk in variantes[t]]
with multiprocessing.get_context('fork').Pool(os.cpu_count() or 1) as pool:       # fork: o script roda no nível do módulo
    res_g = dict(zip(jobs, pool.map(luta_g, jobs, chunksize=1)))
passos = {}; um_atq = {}
for t in range(1, 11):
    media = {(p, atk): statistics.mean(res_g[(t, c, p, atk)] for c in cenas_t[t]) for p, atk in variantes[t]}
    passos[t] = [media[(p, 0)] - media[(p - 1, 0)] for p in range(3, teto_ap(t) + 1)]
    um_atq[t] = media[(2, 1)] - media[(2, 0)]
    print(f"  T{t:2d} ({len(cenas_t[t])} lutas): sem Força {media[(2, 0)]:5.1f}% | cada ponto (3, 4, 5) " +
          " ".join(f"{v:+5.1f}" for v in passos[t]) + f" | ataque +1 {um_atq[t]:+5.1f}")
def confere(tiers, quantos):
    """Os primeiros 'quantos' pontos de cada Tier somam pelo menos 1,5 e no máximo +1 no ataque + TOL."""
    fora = [(t, i + 3, v) for t in tiers for i, v in enumerate(passos[t][:quantos]) if not 1.5 <= v <= um_atq[t] + TOL]
    for t, p, v in fora: print(f"  FORA: Tier {t}, Força {p}: o ponto soma {v:+.2f} (de +1,5 a {um_atq[t] + TOL:+.2f})")
    xs = [v for t in tiers for v in passos[t][:quantos]]
    return not fora, min(xs), max(xs)
ok, menos, mais = confere(range(5, 11), 3)
T.ok(ok, f"nos Tiers 5 a 10 cada ponto de Força soma de {menos:+.1f} a {mais:+.1f} pontos: pelo menos 1,5 e no máximo +1 no ataque + {TOL}")
ok, menos, mais = confere(range(1, 5), 1)
T.ok(ok, f"nos Tiers 1 a 4 o 1º ponto de Força soma de {menos:+.1f} a {mais:+.1f} pontos: pelo menos 1,5 e no máximo +1 no ataque + {TOL}")

T.fim()
