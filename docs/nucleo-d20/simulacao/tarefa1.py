"""Tarefa 1 (continuar.md): corrige as falhas 1, 2 e 4 da auditoria de 21/12/2026.

Mede a regra ANTES (revisão 17) e DEPOIS (revisão 18) e confere os critérios da tabela:
  - falha 1: escudista entre 40% e 50% contra quem só ataca (e nenhuma política de escudo passa de 55%)
  - falha 2: o avanço do Tier 9 ao 10 é possível
  - falha 4: ataque de Potência 1 melhor que o básico
  - calibragem: luta entre iguais entre 3 e 7 rodadas em todos os Tiers

Rodar de dentro de simulacao/:  python3 tarefa1.py     (cerca de 1 minuto)
"""
import random, math, statistics, sys
from base import *

SEMENTE = int(sys.argv[1]) if len(sys.argv) > 1 else 18
random.seed(SEMENTE)

confere_tabelas()
T = Teste()
N = 10000

# ---------------------------------------------------------------- falha 4
print("=== Falha 4: Potência 1 ===")
print("Dano de um golpe (já arredondado para cima): básico | Potência 1 antes (x1,00) | Potência 1 agora (x1,25) | Potência máxima agora")
todos_p1_melhor = True
for t in range(1, 11):
    with regras(**REV17): antes = golpe(DANO[t], 1)
    p1 = golpe(DANO[t], 1); pm = golpe(DANO[t], pmax(t))
    todos_p1_melhor &= p1 > DANO[t]
    print(f"  Tier {t:2d}: {DANO[t]:3d} | {antes:3d} | {p1:3d} (+{100*(p1/DANO[t]-1):.0f}%) | {pm:3d}")
T.ok(todos_p1_melhor, "Potência 1 causa mais dano que o ataque básico em todos os Tiers (depois do arredondamento)")

print("\nEnergia: ganho sobre o básico por ponto de energia gasto (em múltiplos do Dano base, sem arredondar)")
ganhos = []
for P in range(1, 6):
    with regras(**REV17): a = (mult(P) - 1) / custo(P)
    d = (mult(P) - 1) / custo(P); ganhos.append(d)
    print(f"  Potência {P}: custo {custo(P):2d}, antes {a:.3f}, agora {d:.3f}")
T.ok(max(ganhos) - min(ganhos) < 1e-9, "todas as Potências rendem o mesmo por energia (0,125 x Dano base): nenhuma é a escolha óbvia só por eficiência")

print(f"\nDuelo, mesmo Tier, {N} lutas: quem só usa a habilidade de Potência 1 (custo 2) contra quem só usa o ataque básico")
for t in (1, 4, 10):
    with regras(**REV17): antes = vitoria(t, pol_p1, pol_basico, N)
    depois = vitoria(t, pol_p1, pol_basico, N)
    print(f"  Tier {t:2d}: antes {antes:4.1f}%  depois {depois:4.1f}%")
    T.ok(52 < depois, f"Tier {t}: com Potência 1 vence mais de 52% (depois {depois:.1f}%; antes {antes:.1f}%, que é empate)")

print("\nPolíticas de energia, mesmo Tier, 10000 lutas (vitória da primeira contra a segunda):")
for t_ in (1, 4, 10):
    mix = vitoria(t_, pol_melhor_disponivel, pol_max, N)
    mx = vitoria(t_, pol_max, pol_p1, N)
    print(f"  Tier {t_:2d}: 'maior Potência que a energia paga' contra 'só a Potência máxima' {mix:4.1f}%;  'só a Potência máxima' contra 'só Potência 1' {mx:4.1f}%")
    T.ok(mix <= 55, f"Tier {t_}: gastar a energia toda (maior Potência paga) não passa de 55% contra só a Potência máxima ({mix:.1f}%)")

# ---------------------------------------------------------------- calibragem
print("\n=== Calibragem: luta entre iguais (as duas usam a habilidade mais forte enquanto têm energia) ===")
print("Tier | rodadas antes (rev.17) | rodadas depois (rev.18) | habilidade em % dos turnos depois")
rod_ok = True
for t in range(1, 11):
    with regras(**REV17):
        a = [duelo(personagem(t), personagem(t), pol_max, pol_max) for _ in range(5000)]
    with regras():
        b = [duelo(personagem(t), personagem(t), pol_max, pol_max) for _ in range(5000)]
    ra, rb = statistics.mean(x[1] for x in a), statistics.mean(x[1] for x in b)
    # uso de habilidade: contar em uma rodada de lutas separadas
    cs = ts = 0
    for _ in range(1500):
        x, y = personagem(t), personagem(t)
        ordem = [(x, y), (y, x)]
        for r in range(60):
            fim = False
            for me, ot in ordem:
                if agir(me, ot, pol_max(me, ot)): fim = True; break
            if fim: break
        cs += x['casts'] + y['casts']; ts += x['turns'] + y['turns']
    rod_ok &= 3 <= rb <= 7
    print(f"  {t:2d}  | {ra:4.2f} | {rb:4.2f} | {100*cs/ts:3.0f}%")
T.ok(rod_ok, "a luta entre iguais dura de 3 a 7 rodadas em todos os Tiers (média)")

# ---------------------------------------------------------------- falha 1
print(f"\n=== Falha 1: escudo ({N} lutas por Tier; escudista contra quem só ataca com a habilidade mais forte) ===")
print("Tier | antes (rev. 17: escudo fica até acabar) | depois (rev. 18: expira no início do próximo turno do dono; vale 1,5x o ataque) | margem de erro (2 desvios)")
escudo_ok = True
for t in range(1, 11):
    with regras(**REV17): antes = vitoria(t, pol_escudo_primeiro, pol_max, N)
    depois = vitoria(t, pol_escudo_primeiro, pol_max, N)
    err = 2 * 100 * math.sqrt(depois / 100 * (1 - depois / 100) / N)
    escudo_ok &= 40 <= depois <= 50
    print(f"  {t:2d}  | {antes:5.1f}% | {depois:5.1f}% | ±{err:.1f}")
T.ok(escudo_ok, "escudista (escudo primeiro) vence entre 40% e 50% em todos os Tiers de 1 a 10")

print("\nOutras políticas de escudo contra o mesmo atacante (a melhor não pode passar de 55%):")
melhor = 0
for nome, pol in (("escudo alternado com golpe forte", pol_escudo_alternado),
                  ("escudo só com menos de 60% da Vida", pol_escudo_se_ferido)):
    xs = [vitoria(t, pol, pol_max, 4000) for t in (1, 4, 6, 10)]
    melhor = max(melhor, max(xs))
    print(f"  {nome:<36} T1/T4/T6/T10: " + " / ".join(f"{x:4.1f}%" for x in xs))
T.ok(melhor <= 55, f"nenhuma política de escudo passa de 55% (maior: {melhor:.1f}%)")

# ---------------------------------------------------------------- diferença de Tier (tabela do núcleo)
print("\n=== Regra de diferença de Tier, com a Potência 1 nova (lado menor vence, 10000 lutas por célula) ===")
def duelo_dif(t_lo, t_hi, truques, tb=5):
    lo, hi = personagem(t_lo), personagem(t_hi)
    dif = t_hi - t_lo; ef = max(0, dif - truques)
    ordem = [(lo, hi, True), (hi, lo, False)]
    if random.random() < .5: ordem.reverse()
    for r in range(1, 90):
        for me, ot, eh_lo in ordem:
            pol = pol_max(me, ot)
            P = pol[1]
            if P: me['en'] -= custo(P)
            baixo = eh_lo and ef > 0
            n1, n2 = d20(), d20()
            nat = min(n1, n2) if (baixo and ef == 2) else n1
            bonus = tb * truques if eh_lo else 0
            gr = grau(nat + me['atk'] + bonus, ot['dfn'], nat)
            if gr >= 2 and not (baixo and ef >= 3):
                d = golpe(me['base'], P) * (2 if gr == 3 else 1)
                if baixo and ef == 2: d = max(1, d // 2)
                ot['hp'] -= d
            if ot['hp'] <= 0: return eh_lo
    return False
print("Par | rev.17: 0 / 1 / 2 Truques | rev.18: 0 / 1 / 2 Truques      (documento: dif 1 = 3-5% / 20-30% / 45-55%; dif 2 = 0% / até 7% com 2; dif 3+ = 0%)")
dif_ok = True
for tl, th in ((1, 2), (2, 3), (3, 4), (6, 7), (7, 8), (6, 8), (4, 6), (3, 6), (6, 9), (5, 9)):
    with regras(**REV17): ant = [100 * sum(duelo_dif(tl, th, n) for _ in range(10000)) / 10000 for n in (0, 1, 2)]
    xs = [100 * sum(duelo_dif(tl, th, n) for _ in range(10000)) / 10000 for n in (0, 1, 2)]
    d = th - tl
    def na_faixa(x):   # faixa do documento com 2 pontos de folga para ruído (2 desvios = cerca de 1,3 ponto)
        if d == 1: return 1 <= x[0] <= 7 and 18 <= x[1] <= 32 and 43 <= x[2] <= 57
        if d == 2: return x[0] <= 1 and x[2] <= 9
        return max(x) <= 1
    antiga = (not na_faixa(xs)) and (not na_faixa(ant))                # fora da faixa já na rev. 17
    dif_ok &= na_faixa(xs) or antiga
    nota = 'ok' if na_faixa(xs) else ('fora da faixa, já era assim na rev. 17' if antiga else 'FORA DA FAIXA')
    print(f"  T{tl}>T{th} (dif {d}) | {ant[0]:4.1f}% {ant[1]:4.1f}% {ant[2]:4.1f}% | {xs[0]:4.1f}% {xs[1]:4.1f}% {xs[2]:4.1f}%   {nota}")
T.ok(dif_ok, "a regra de diferença de Tier fica na faixa do documento (2 pontos de folga), salvo onde já saía na rev. 17")

print("\n=== Por que a Vida mudou (informativo): multiplicador novo com a Vida ANTIGA ===")
with regras(vida=VIDA_REV17):
    rs = {k: statistics.mean(duelo(personagem(k), personagem(k), pol_max, pol_max)[1] for _ in range(4000)) for k in (1, 2, 4, 8, 10)}
    print("  rodadas entre iguais: " + "  ".join(f"T{k}: {v:.2f}" for k, v in rs.items()))
    x = [100 * sum(duelo_dif(7, 8, n) for _ in range(6000)) / 6000 for n in (0, 1, 2)]
    print(f"  Tier 7 contra 8 (0 / 1 / 2 Truques): {x[0]:.1f}% / {x[1]:.1f}% / {x[2]:.1f}%   (documento: 3-5% / 20-30% / 45-55%)")

# ---------------------------------------------------------------- falha 2
print("\n=== Falha 2: avanço de Tier ===")
def estoque(t):
    """PE compráveis em total até o Tier t (mesma conta de audit2.py)."""
    cap = min(5, 2 + t)
    atributos = (4 * cap - 8) * 4              # 4 atributos de 2 (média da criação: 8 pontos) até o teto, 4 PE cada
    pericias = (8 * cap - 6) * 2               # 8 perícias, 6 pontos na criação, 2 PE cada
    espacos = 3 * t                            # (3+t) espaços, 3 habilidades iniciais, 3 PE cada
    potencia = (3 + t) * (pmax(t) - 1) * 3 - 9 # cada habilidade de Potência 1 até a máxima; as 3 iniciais já têm 2
    return atributos + pericias + espacos + potencia

def campanha(inicio, pe_sessao, regra, limite=40):
    """regra 'e' = 30 PE gastos (rev. 17); regra 'ou' = 30 PE gastos ou 8 sessões no Tier (rev. 18).
    Assume o Marco de avanço cumprido no momento em que a condição de PE/sessões fecha."""
    gasto = 0 if inicio == 1 else 30 * (inicio - 1)
    linhas = []
    for t in range(inicio, 11):
        gt = sess = sobra = 0
        while True:
            sess += 1
            g = min(pe_sessao, estoque(t) - gasto)
            gasto += g; gt += g; sobra += pe_sessao - g
            if t == 10 and sess == 8: break
            if gt >= 30 or (regra == 'ou' and sess >= 8): break
            if sess >= limite: return linhas + [(t, sess, gt, sobra, True)]
        linhas.append((t, sess, gt, sobra, False))
    return linhas

passou = True
for inicio in (1, 6):
    print(f"\n Campanha começando no Tier {inicio}")
    for pe in (3, 4, 5):
        antes = campanha(inicio, pe, 'e'); depois = campanha(inicio, pe, 'ou')
        trava = next((l[0] for l in antes if l[4]), None)
        chega = depois[-1][0] == 10 and not any(l[4] for l in depois)
        passou &= chega
        sess = [l[1] for l in depois[:-1]]
        sobra = sum(l[3] for l in depois)
        print(f"  {pe} PE por sessão: antes trava no Tier {trava if trava else 'nenhum'}; "
              f"depois chega ao Tier 10 = {chega}; sessões por Tier {min(sess)}-{max(sess)}; PE sem uso até o fim do Tier 10: {sobra}")
T.ok(passou, "o avanço do Tier 9 ao 10 é possível com 3, 4 e 5 PE por sessão, começando no Tier 1 ou no 6")
fica = campanha(1, 4, 'ou')
print("\n Detalhe (começa no Tier 1, 4 PE por sessão, regra nova): Tier | sessões | PE gastos no Tier | PE sem uso")
for t, s, g, so, tr in fica: print(f"   {t:2d} | {s:2d} | {g:2d} | {so:2d}")
sess_ok = all(l[1] <= 8 for l in fica[:-1])
T.ok(sess_ok, "nenhum Tier de 1 a 9 passa de 8 sessões (4 PE por sessão)")

T.fim()
