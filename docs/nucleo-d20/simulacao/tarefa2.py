"""Tarefa 2 (continuar.md): turno e ação, Controle e condições, cura, Esgotamento, Assinatura, empilhamento de bônus.

Critério da tabela: nenhum efeito vence mais de 55% sozinho contra um personagem sem ele (Controle e cura em especial).
Também confere que as regras novas não quebram a tarefa 1 (calibragem de rodadas e escudo) e mede o piso (efeito que
perde demais não serve para nada).

Rodar de dentro de simulacao/:  python3 tarefa2.py [semente]     (cerca de 3 minutos)
"""
import random, math, statistics, sys
import turnos
from turnos import *

confere_tabelas()
SEMENTE = int(sys.argv[1]) if len(sys.argv) > 1 else 18
random.seed(SEMENTE)
T = Teste()
N = 6000
TIERS = (1, 2, 4, 7, 10)

def pol_sensato(me, ot):                   # igual ao atacante puro, só renomeado para ler melhor nas tabelas
    return atq_max(me, ot)

# ----------------------------------------------------------------- A) valor de +1
random.seed(SEMENTE * 1000 + 1)
print("=== A) Valor de +1 no d20 (ataque típico: ataque 9 abaixo da Defesa) — conta exata, sem sorteio ===")
def esperado(b):
    h = c = 0
    for nat in range(1, 21):
        g = grau(nat - 9 + b, 0, nat); h += g >= 2; c += g == 3
    return 100 * h / 20, 100 * c / 20, ((h - c) + 2 * c) / 20
print("  bônus | acerta | crítico | dano esperado (x golpe) | relativo a 0")
ref = esperado(0)[2]
for b in (-4, -2, 0, 1, 2, 4, 5, 8):
    h, c, e = esperado(b)
    print(f"  {b:+3d}   | {h:4.0f}% | {c:4.0f}%  | {e:4.2f}                    | x{e/ref:4.2f}")
h1, c1, e1 = esperado(1); h0, c0, e0 = esperado(0)
T.ok(abs((h1 - h0) - 5) < 1e-9 and abs((c1 - c0) - 5) < 1e-9 and 1.12 <= e1 / e0 <= 1.16,
     f"+1 no d20 = +5 pontos de acerto e +5 de crítico = +{100*(e1/e0-1):.0f}% de dano esperado")

# ----------------------------------------------------------------- B) Controle
random.seed(SEMENTE * 1000 + 2)
print(f"\n=== B) Controle: quem usa o Controle (e depois ataca) contra quem só ataca; {N} lutas por célula ===")
print("Condição (Potência mínima, turnos do alvo, efeito)   | melhor política por Tier: " + " ".join(f"T{t:<4d}" for t in TIERS))
ctrl_max = 0; ctrl_min = 100; ctrl_linhas = {}
for cond, (pmin, dur, ef) in CONDICOES.items():
    linha = []
    for t in TIERS:
        if pmin > pmax(t): linha.append("  -  "); continue
        r = max(vit2(t, faz_controle(cond, pmin, k), pol_atq, N) for k in (1, 2))
        ctrl_max = max(ctrl_max, r); ctrl_min = min(ctrl_min, r); linha.append(f"{r:5.1f}")
    ctrl_linhas[cond] = linha
    print(f"  {cond:13s} P{pmin}, {dur} turnos, {str(ef):42s} | " + " ".join(linha))
T.ok(ctrl_max <= 55, f"nenhuma condição, na Potência mínima, vence mais de 55% (maior: {ctrl_max:.1f}%)")
T.ok(ctrl_min >= 42, f"nenhuma condição é inútil: todas vencem pelo menos 42% (menor: {ctrl_min:.1f}%)")

print("\nPotência acima do mínimo (gasta mais energia; a Dificuldade sobe 1 por ponto): maior vitória por condição")
acima_max = 0
for cond, (pmin, dur, ef) in CONDICOES.items():
    for t in (4, 10):
        rs = {P: max(vit2(t, faz_controle(cond, P, k), pol_atq, 4000) for k in (1, 2)) for P in range(pmin, pmax(t) + 1)}
        acima_max = max(acima_max, max(rs.values()))
        print(f"  {cond:13s} T{t:2d}: " + "  ".join(f"P{P}: {v:4.1f}" for P, v in rs.items()))
T.ok(acima_max <= 55, f"nenhuma Potência de Controle, mínima ou acima, passa de 55% (maior: {acima_max:.1f}%)")

print("\nChance de o Controle pegar (conta exata: o alvo falha na resistência), conjurador de Tier c contra alvo de Tier g, Potência mínima")
def chance(c, g, P, vant):
    res = 3 + min(4, g - 1) + (g - 1); dc = DIF_NORMAL[c] + P + 1
    tot = fail = 0
    for n1 in range(1, 21):
        for n2 in range(1, 21):
            nat = max(n1, n2) if vant else n1
            tot += 1; fail += not (nat == 20 or (nat != 1 and nat + res >= dc))
    return 100 * fail / tot
print("  Tier do conjurador / alvo | Lento P1 | Desorientado P2 | Preso P3 | Atordoado P5   (alvo com vantagem na resistência: diferença 2)")
for c, g in ((4, 4), (7, 7), (10, 10), (4, 5), (7, 8), (4, 6), (7, 9)):
    vant = (g - c) == 2
    x = [chance(c, g, P, vant) for P in (1, 2, 3, 5) if P <= pmax(c)]
    print(f"  {c:2d} / {g:2d} (dif {g-c}){'  com vantagem' if vant else '             '} | " + " | ".join(f"{v:5.1f}%" for v in x))
ordem_ok = True
for t in (4, 7, 10):
    xs = [chance(t, t, P, False) for P in (1, 2, 3, 5)]
    ordem_ok &= all(xs[i] < xs[i + 1] for i in range(3)) and min(xs) >= 45
T.ok(ordem_ok, "entre iguais, quanto mais cara a condição (Potência 1, 2, 3, 5), mais segura: de 50% a 75% de chance de pegar, nunca abaixo de 45%")
T.ok(all(chance(t, t + 2, 1, True) <= 40 and chance(t, t + 2, 5, True) <= 40 for t in (4, 7)),
     "com 2 Tiers de diferença (alvo com vantagem), até o Atordoado pega no máximo 40%; com 3 ou mais não pega (regra de diferença)")

# ----------------------------------------------------------------- C) Cura
random.seed(SEMENTE * 1000 + 3)
print(f"\n=== C) Cura = Dano base x Potência ÷ 3 (para cima); quem cura (quando falta Vida) contra quem só ataca; {N} lutas ===")
q_all = (0.5, 1.0, 1.5)
cura_max = 0; cura_min = 100
for t in (1, 2, 4, 7, 10):
    linha = []
    for P in sorted({1, 2, 3, pmax(t)}):
        if P > pmax(t): continue
        v, q = max((vit2(t, faz_cura(P, q), pol_atq, N), q) for q in q_all)
        linha.append((P, v, q)); cura_max = max(cura_max, v)
        if P == pmax(t): cura_min = min(cura_min, v)
    heal = valor_cura(personagem(t), pmax(t)); inim = golpe(DANO[t], pmax(t))
    print(f"  Tier {t:2d}: " + "  ".join(f"P{P}: {v:4.1f}% (limiar {q})" for P, v, q in linha) + f"   | cura de Potência máxima {heal} contra golpe forte inimigo {inim} e Vida {VIDA[t]+4}")
REG['cura_modo'] = 'mult'
x_antiga = {t: max(vit2(t, faz_cura(1, q), pol_atq, 4000) for q in q_all) for t in (4, 10)}
REG['cura_modo'] = None
print("  Contraprova: cura de Potência 1 com a fórmula antiga (Dano base × Multiplicador): " + " ".join(f"T{t}: {v:4.1f}%" for t, v in x_antiga.items()))
T.ok(max(x_antiga.values()) > 55, f"com o Multiplicador, a cura de Potência 1 passava de 55% ({max(x_antiga.values()):.1f}%): a mudança era necessária")
T.ok(cura_max <= 55, f"nenhuma Potência de cura vence mais de 55% (maior: {cura_max:.1f}%)")
T.ok(cura_min >= 40, f"a cura de Potência máxima vale usar: vence pelo menos 40% (menor: {cura_min:.1f}%; Tiers 1 e 2 são os mais fracos, por causa do arredondamento do Dano base 5 e 6)")
T.ok(all(valor_cura(personagem(t), pmax(t)) < golpe(DANO[t], pmax(t)) for t in range(1, 11)),
     "a cura de Potência máxima é menor que o golpe forte do inimigo, em todos os Tiers")

# ----------------------------------------------------------------- D) Esgotamento
random.seed(SEMENTE * 1000 + 4)
print(f"\n=== D) Esgotamento ({N} lutas) ===")
def zera(c): c = dict(c); c['en'] = 0; return c
x0 = [vit2(t, pol_atq, pol_atq, N, ajusta_a=zera) for t in (1, 4, 10)]
print("  Começar a luta com Reserva 0 (desvantagem em tudo) contra quem tem a Reserva cheia: " + " ".join(f"T{t}: {v:4.1f}%" for t, v in zip((1, 4, 10), x0)))
def pol_vida_sempre(me, ot):
    P = me['P']
    return dict(tipo='atq', P=P) if me['en'] >= custo(P) else dict(tipo='atq', P=P, vida=True)
def pol_vida_fim(me, ot):
    P = me['P']
    if me['en'] >= custo(P) + 1: return dict(tipo='atq', P=P)
    if ot['hp'] <= 2 * golpe(me['base'], P): return dict(tipo='atq', P=P, vida=True)
    return dict(tipo='atq', P=0)
vmax = 0
for nome, pol in (("paga com Vida sempre que falta energia", pol_vida_sempre), ("paga com Vida só quando o alvo está a 2 golpes de cair", pol_vida_fim)):
    xs = [vit2(t, pol, pol_atq, N) for t in (1, 4, 10)]; vmax = max(vmax, max(xs))
    print(f"  {nome:55s} " + " ".join(f"T{t}: {v:4.1f}%" for t, v in zip((1, 4, 10), xs)))
pct = [100 * math.ceil(DANO[t] * REG['vida_por_energia']) * custo(pmax(t)) / (VIDA[t] + 4) for t in range(1, 11)]
print("  Vida paga por uma habilidade de Potência máxima, em % da Vida (Tiers 1 a 10): " + " ".join(f"{p:.0f}%" for p in pct))
T.ok(vmax <= 55, f"pagar a energia com Vida não passa de 55% (maior: {vmax:.1f}%)")
T.ok(max(pct) <= 25 and min(pct) >= 10, f"uma habilidade de Potência máxima paga com Vida custa de {min(pct):.0f}% a {max(pct):.0f}% da Vida em todos os Tiers")

# ----------------------------------------------------------------- E) Assinatura e Efeito extra
random.seed(SEMENTE * 1000 + 5)
print(f"\n=== E) Assinatura e Efeito extra ({N} lutas) ===")
def pol_ass(me, ot):
    P = me['P']
    if 'ass' not in me['usos'] and me['en'] - custo(P) >= 1: return dict(tipo='atq', P=P, uso='ass')
    return atq_max(me, ot)
xa = [vit2(t, pol_ass, pol_atq, N) for t in (1, 2, 4, 10)]
print("  Assinatura (Potência máxima, Uso único, sem desconto de custo) contra quem não a tem: " + " ".join(f"T{t}: {v:4.1f}%" for t, v in zip((1, 2, 4, 10), xa)))
T.ok(all(45 <= v <= 55 for v in xa), f"a Assinatura não desequilibra: {min(xa):.1f}% a {max(xa):.1f}%")
def pol_ass_desc(me, ot):
    P = me['P']
    if 'ass' not in me['usos'] and me['en'] - (custo(P) - 1) >= 1: return dict(tipo='atq', P=P, ajuste_custo=-1, uso='ass')
    return atq_max(me, ot)
x_desc = vit2(1, pol_ass_desc, pol_atq, 20000)
print(f"  Contraprova: Assinatura COM o desconto de -1 no custo, Tier 1 (20000 lutas): {x_desc:4.1f}%")
T.ok(x_desc > max(xa) + 3, f"com o desconto de custo a Assinatura subia para {x_desc:.1f}% no Tier 1 (sem desconto: no máximo {max(xa):.1f}%)")
def pol_leve(me, ot):
    P = me['P']
    if me['en'] - (custo(P) + 1) >= 1: return dict(tipo='atq', P=P, ajuste_custo=1, leve=True)
    return atq_max(me, ot)
xl = [vit2(t, pol_leve, pol_atq, N) for t in (1, 4, 10)]
print("  Efeito extra (ataque forte + Lento de 1 turno, custo +1) contra o ataque forte simples: " + " ".join(f"T{t}: {v:4.1f}%" for t, v in zip((1, 4, 10), xl)))
T.ok(max(xl) <= 55, f"o Efeito extra não passa de 55% (maior: {max(xl):.1f}%)")

# ----------------------------------------------------------------- F) Empilhamento
random.seed(SEMENTE * 1000 + 6)
print(f"\n=== F) Empilhamento de bônus ({N} lutas) ===")
def atq_prec(me, ot):
    P = me['P']
    if me['en'] - (custo(P) + REG['precisao_custo']) >= 1: return dict(tipo='atq', P=P, precisao=1)
    return atq_max(me, ot)
def combo_atord(me, ot):
    if me['turns'] <= 2 and 'Atordoado' not in ot['cond'] and 'Atordoado' not in ot['imune'] and me['en'] - custo(5) >= 1:
        return dict(tipo='controle', P=5, cond='Atordoado')
    return atq_prec(me, ot)
def combo_lento_preso(me, ot):
    for cond, P in (('Lento', 1), ('Preso', 3)):
        if cond not in ot['cond'] and cond not in ot['imune'] and me['turns'] <= 3 and me['en'] - custo(P) >= 1:
            return dict(tipo='controle', P=P, cond=cond)
    return atq_prec(me, ot)
pols = (("Precisão (+2 acerto, custo +2, uma vez)", atq_prec), ("Atordoado + Precisão", combo_atord), ("Lento + Preso + Precisão", combo_lento_preso))
res_sem = {}; res_com = {}
for rotulo, teto_ in (("sem teto", None), ("teto de ±4", 4)):
    REG['teto_bonus'] = teto_
    for nome, pol in pols:
        xs = [vit2(t, pol, pol_atq, N) for t in (4, 7, 10)]
        (res_sem if teto_ is None else res_com)[nome] = xs
        print(f"  {rotulo:11s} {nome:40s} " + " ".join(f"T{t}: {v:4.1f}%" for t, v in zip((4, 7, 10), xs)))
REG['teto_bonus'] = 4
T.ok(max(max(v) for v in res_com.values()) <= 55, f"com o teto de ±4 nenhuma combinação passa de 55% (maior: {max(max(v) for v in res_com.values()):.1f}%)")
T.ok(max(res_sem["Atordoado + Precisão"]) > 55, f"sem o teto, Atordoado + Precisão passa de 55% (maior: {max(res_sem['Atordoado + Precisão']):.1f}%): o teto é necessário")
xp = [vit2(t, atq_prec, pol_atq, N) for t in (1, 2, 4, 10)]
print("  Precisão sozinha, Tiers 1/2/4/10: " + " ".join(f"{v:4.1f}%" for v in xp))
T.ok(all(45 <= v <= 55 for v in xp), f"Precisão (+2 por +2 de custo, uma vez) fica entre {min(xp):.1f}% e {max(xp):.1f}%")
# a versão antiga da Precisão (+2 por +1 de custo, até 2 vezes) como contraprova
REG['precisao_custo'] = 1
def atq_prec1(me, ot):
    P = me['P']
    if me['en'] - (custo(P) + 1) >= 1: return dict(tipo='atq', P=P, precisao=1)
    return atq_max(me, ot)
xo = [vit2(t, atq_prec1, pol_atq, N) for t in (1, 4, 10)]
REG['precisao_custo'] = 2
print("  Precisão da rev. 17 (+2 por +1 de custo), Tiers 1/4/10: " + " ".join(f"{v:4.1f}%" for v in xo))
T.ok(max(xo) > 55, f"a Precisão da rev. 17 passava de 55% ({max(xo):.1f}%): a mudança era necessária")

# ----------------------------------------------------------------- G) a tarefa 1 continua valendo no motor novo
random.seed(SEMENTE * 1000 + 7)
print(f"\n=== G) Regressão: o motor novo (com Esgotamento e política sensata) mantém a calibragem da tarefa 1 ===")
rod = {}
for t in range(1, 11):
    rs = [duelo2(novo(t), novo(t), pol_atq, pol_atq)[1] for _ in range(3000)]
    rod[t] = statistics.mean(rs)
print("  rodadas entre iguais por Tier: " + " ".join(f"T{t}: {v:.2f}" for t, v in rod.items()))
T.ok(all(3 <= v <= 7 for v in rod.values()), f"luta entre iguais de 3 a 7 rodadas em todos os Tiers ({min(rod.values()):.2f} a {max(rod.values()):.2f})")
def pol_escudo(me, ot):
    P = me['P']
    return dict(tipo='escudo', P=P) if me['en'] - custo(P) >= 1 else atq_max(me, ot)
xe = {t: vit2(t, pol_escudo, pol_atq, 5000) for t in (1, 4, 10)}
print("  escudista (escudo primeiro) contra quem só ataca: " + " ".join(f"T{t}: {v:4.1f}%" for t, v in xe.items()))
T.ok(all(40 <= v <= 50 for v in xe.values()), "o escudista continua entre 40% e 50% no motor novo")

T.fim()
