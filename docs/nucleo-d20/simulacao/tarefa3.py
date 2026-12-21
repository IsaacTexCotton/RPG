"""Tarefa 3 (continuar.md): criaturas e grupo para o jogo solo.

Critério da tabela: simular 1 herói contra 1, 2, 3 e 6 inimigos por papel, e a dificuldade que o orçamento de ameaça
dá (Fácil, Normal, Difícil) cair na faixa de vitória do núcleo. Também mede: criatura acima do Tier do herói, multidões
de Tier baixo, o chefe e sua ação extra, o Controle em grupo e o herói abaixo do teto.

Herói de referência: o montado ao máximo (escolha do Isaac em 21/12/2026). Faixas de vitória (confirmadas
pelo Isaac em 21/12/2026): Fácil 92% ou mais, Normal 75% a 92%, Difícil 50% a 75%, Mortal abaixo de 50%. Folga de 3 pontos para o
ruído de sorteio: com 1500 lutas, 2 desvios dão 2,6 pontos perto de 50%.

Rodar de dentro de simulacao/:  python3 tarefa3.py [semente]     (cerca de 2 minutos)
"""
import random, statistics, sys
from turnos import *

confere_tabelas()
SEMENTE = int(sys.argv[1]) if len(sys.argv) > 1 else 18
random.seed(SEMENTE)
T = Teste()
N = 1500
TOL = 3            # 2 desvios com 1500 lutas perto de 50% = 2,6 pontos
TIERS = (1, 2, 3, 4, 6, 8, 10)
IDX = {n: i for i, n in enumerate(NOMES)}

def monta(t, comp):
    """comp = [(papel, Tiers abaixo do herói, quantidade)]; devolve a lista de criaturas."""
    L = []
    for papel, abaixo, n in comp: L += [criatura(t - abaixo, papel) for _ in range(n)]
    return L

def pts(t, comp): return pontos(t, [(p, t - a) for p, a, n in comp for _ in range(n)])

def na_faixa(v, nome, tol=TOL):
    lo, hi = FAIXAS[nome]
    return lo - tol <= v < hi + tol if nome != 'Fácil' else v >= lo - tol

def categoria_real(v):
    return next(n for n in NOMES if FAIXAS[n][0] <= v < FAIXAS[n][1] or (n == 'Fácil' and v >= 92))

def valida(t, comp):
    return all(1 <= t - a <= 10 for _, a, _ in comp)

def descreve(comp):
    rot = {0: '', 1: ' (1 Tier abaixo)', 2: ' (2 Tiers abaixo)', 3: ' (3 Tiers abaixo)', -1: ' (1 Tier acima)'}
    return ' + '.join(f"{n} {p}{rot[a]}" for p, a, n in comp)

def mede(t, comp, n=N, heroi=None, pol_h=heroi_grupo):
    h = heroi or (lambda: heroi_ref(t))
    return vit_grupo(h, lambda: monta(t, comp), n, pol_h=pol_h)

# ----------------------------------------------------------------- A) herói de referência
random.seed(SEMENTE * 1000 + 1)
print("=== A) Herói de referência contra 1 criatura padrão do mesmo Tier (por que 'montado ao máximo') ===")
print("Tier | ataque e Defesa da referência acima do típico | típico | meio-termo | referência (montado ao máximo)")
ref = {}
for t in TIERS:
    ga = 2 * teto_ap(t) - (4 + min(4, t - 1)); gd = 2 * teto_ap(t) - (3 + min(4, t - 1))
    xs = [mede(t, [('padrao', 0, 1)], 1500, heroi=lambda d=d: heroi_ref(t, *d))[0] for d in ((ga, gd), ((ga + 1) // 2, gd // 2), (0, 0))]
    ref[t] = xs[2]
    print(f"  {t:2d} | +{ga} / +{gd}                                        | {xs[0]:5.1f}% | {xs[1]:5.1f}%     | {xs[2]:5.1f}%")
T.ok(all(na_faixa(v, 'Normal') for v in ref.values()), f"1 criatura padrão do mesmo Tier é Normal para a referência em todos os Tiers ({min(ref.values()):.1f}% a {max(ref.values()):.1f}%)")

# ----------------------------------------------------------------- B) teste da tabela: 1, 2, 3 e 6 por papel
random.seed(SEMENTE * 1000 + 2)
print(f"\n=== B) Herói contra 1, 2, 3 e 6 inimigos por papel ({N} lutas por célula) ===")
print("Pontos do orçamento: " + ", ".join(f"{p} {'mesmo Tier' if d == 0 else f'{d} abaixo'} = {v}" for (p, d), v in PONTOS.items()))
print(f"Dificuldade pelos pontos: Fácil até {LIMITES[0]}, Normal até {LIMITES[1]}, Difícil até {LIMITES[2]}, Mortal acima")
print("Nos Tiers 2 e 3 vale a exceção do núcleo: a luta pode sair um degrau mais fácil que a tabela.")
falhas_b = []; contagem = {n: 0 for n in NOMES}; excecoes = []
for papel in ('capanga', 'padrao', 'elite', 'chefe'):
    for abaixo in (0, 1, 2):
        for qt in (1, 2, 3, 6):
            comp = [(papel, abaixo, qt)]
            linha = []
            for t in TIERS:
                if not valida(t, comp): continue
                v = mede(t, comp)[0]
                pedida = dificuldade(pts(t, comp))
                ok = na_faixa(v, pedida)
                if not ok and t in (2, 3) and IDX[pedida] > 0 and na_faixa(v, NOMES[IDX[pedida] - 1]):
                    ok = True; excecoes.append((t, descreve(comp), v, pedida))
                if not ok: falhas_b.append((t, descreve(comp), v, pedida))
                contagem[pedida] += 1
                linha.append(f"T{t}:{v:5.1f}{'' if ok else '!'}")
            print(f"  {descreve(comp):28s} {pts(10, comp):4} pts = {dificuldade(pts(10, comp)):7s} | " + " ".join(linha))
for f in falhas_b: print(f"  FORA DA FAIXA: Tier {f[0]}, {f[1]}: {f[2]:.1f}% (tabela: {f[3]})")
for e in excecoes: print(f"  exceção dos Tiers 2 e 3: Tier {e[0]}, {e[1]}: {e[2]:.1f}% (tabela: {e[3]}, saiu um degrau mais fácil)")
print("  células por dificuldade pedida: " + ", ".join(f"{n} {c}" for n, c in contagem.items()))
T.ok(not falhas_b, f"todas as {sum(contagem.values())} células caem na faixa da dificuldade que o orçamento dá (folga de {TOL} pontos)")
T.ok(all(contagem[n] > 0 for n in ('Fácil', 'Normal', 'Difícil')), "o teste cobre as três dificuldades pedidas (Fácil, Normal e Difícil)")

# ----------------------------------------------------------------- C) receitas: cada dificuldade com 1, 2, 3 e 6 inimigos
random.seed(SEMENTE * 1000 + 3)
print(f"\n=== C) Encontros montados pelo orçamento para cada dificuldade pedida, com 1, 2, 3 e 6 inimigos ({N} lutas) ===")
RECEITAS = {
    'Fácil':   ([('padrao', 1, 1)], [('capanga', 0, 2)], [('capanga', 0, 3)], [('capanga', 0, 6)]),
    'Normal':  ([('padrao', 0, 1)], [('elite', 1, 1), ('capanga', 0, 1)], [('elite', 1, 1), ('capanga', 0, 2)],
                [('padrao', 1, 1), ('capanga', 0, 3), ('capanga', 1, 2)]),
    'Difícil': ([('chefe', 0, 1)], [('padrao', 1, 2)], [('padrao', 0, 1), ('capanga', 0, 2)],
                [('padrao', 0, 1), ('capanga', 1, 5)]),
}
falhas_c = []
for pedida, lista in RECEITAS.items():
    for comp in lista:
        assert dificuldade(pts(10, comp)) == pedida, (comp, pts(10, comp))
        linha = []
        for t in TIERS:
            if t in (2, 3) or not valida(t, comp): continue          # Tiers 2 e 3: ver a exceção
            v = mede(t, comp)[0]; ok = na_faixa(v, pedida)
            if not ok: falhas_c.append((t, descreve(comp), v, pedida))
            linha.append(f"T{t}:{v:5.1f}{'' if ok else '!'}")
        qt = sum(n for _, _, n in comp)
        print(f"  {pedida:7s} {qt} inimigo(s): {descreve(comp):58s} {pts(10, comp):4} pts | " + " ".join(linha))
for f in falhas_c: print(f"  FORA DA FAIXA: Tier {f[0]}, {f[1]}: {f[2]:.1f}% (pedida: {f[3]})")
T.ok(not falhas_c, "cada dificuldade pedida, montada pelo orçamento com 1, 2, 3 e 6 inimigos, cai na sua faixa (Tiers 1 e 4 a 10)")

print("\nCombinações e limites (mesma regra de pontos):")
MISTURAS = [[('capanga', 0, 9)], [('capanga', 0, 12)], [('chefe', 0, 1), ('capanga', 0, 2)], [('elite', 0, 1), ('capanga', 0, 2)],
            [('padrao', 0, 1), ('padrao', 1, 1)], [('padrao', 0, 1), ('padrao', 2, 3)],
            [('elite', 0, 1), ('padrao', 2, 2)], [('padrao', 2, 12)], [('capanga', 1, 12)]]
falhas_m = []
for comp in MISTURAS:
    linha = []
    for t in TIERS:
        if t in (2, 3) or not valida(t, comp): continue
        v = mede(t, comp)[0]; pedida = dificuldade(pts(t, comp)); ok = na_faixa(v, pedida)
        if not ok: falhas_m.append((t, descreve(comp), v, pedida))
        linha.append(f"T{t}:{v:5.1f}{'' if ok else '!'}")
    print(f"  {descreve(comp):50s} {pts(10, comp):5} pts = {dificuldade(pts(10, comp)):7s} | " + " ".join(linha))
for f in falhas_m: print(f"  FORA DA FAIXA: Tier {f[0]}, {f[1]}: {f[2]:.1f}% (tabela: {f[3]})")
T.ok(not falhas_m, "as combinações de papéis e Tiers também caem na faixa (até 12 capangas e 12 criaturas 2 Tiers abaixo)")
divisa = [mede(t, [('chefe', 1, 1), ('padrao', 1, 1)])[0] for t in (4, 6, 8, 10)]
print("  na divisa: 1 chefe + 1 padrão, ambos 1 Tier abaixo (14 pts, o topo do Difícil), Tiers 4/6/8/10: " + " ".join(f"{v:5.1f}" for v in divisa))
T.ok(all(44 <= v <= 56 for v in divisa), f"no topo do Difícil (14 pontos) com duas criaturas fortes a luta fica na divisa com o Mortal ({min(divisa):.1f}% a {max(divisa):.1f}%), como o núcleo avisa")

# ----------------------------------------------------------------- D) acima do herói e multidões de Tier baixo
random.seed(SEMENTE * 1000 + 4)
print(f"\n=== D) Criatura acima do Tier do herói e multidões de Tier baixo ===")
acima = {}
for papel in ('padrao', 'elite', 'chefe'):
    acima[papel] = [mede(t, [(papel, -1, 1)])[0] for t in (1, 2, 4, 6, 8, 9)]
    print(f"  1 {papel} 1 Tier acima, Tiers 1/2/4/6/8/9: " + " ".join(f"{v:5.1f}" for v in acima[papel]))
cap_acima = [mede(t, [('capanga', -1, 1)])[0] for t in (1, 4, 9)]
print(f"  contraprova: 1 capanga 1 Tier acima (Tiers 1/4/9): " + " ".join(f"{v:5.1f}" for v in cap_acima) + "  -> por isso não existe capanga acima do herói")
T.ok(max(max(v) for v in acima.values()) < 50, f"qualquer padrão, elite ou chefe acima do Tier do herói é Mortal (maior: {max(max(v) for v in acima.values()):.1f}%)")
t3 = [mede(t, [('padrao', 3, 6)], 500) for t in (4, 7, 10)]
print("  6 padrões 3 Tiers abaixo (Tiers 4/7/10): vitória " + " ".join(f"{x[0]:5.1f}%" for x in t3) + ", Vida que sobra " + " ".join(f"{100 * x[2]:4.0f}%" for x in t3))
T.ok(all(x[0] == 100 and x[2] == 1.0 for x in t3), "criaturas 3 Tiers abaixo não causam dano nenhum (0 pontos no orçamento)")
mult = {t: [mede(t, [('padrao', 2, n)], 800)[0] for n in (12, 20, 30)] for t in (4, 7, 10)}
for t, xs in mult.items(): print(f"  Tier {t:2d}: 12 / 20 / 30 padrões 2 Tiers abaixo: " + " / ".join(f"{v:5.1f}%" for v in xs))
v20 = [xs[1] for xs in mult.values()]
T.ok(all(xs[0] >= 92 - TOL for xs in mult.values()) and max(v20) - min(v20) > 25,
     f"até 12 criaturas 2 Tiers abaixo a luta é Fácil; com 20 a vitória depende do Tier ({min(v20):.1f}% a {max(v20):.1f}%): por isso o núcleo limita a multidão a 12 por luta")

# ----------------------------------------------------------------- E) chefe e ação extra
random.seed(SEMENTE * 1000 + 5)
print(f"\n=== E) Chefe: ação extra no fim da rodada que não causa dano (escudo) ===")
def chefe_var(t, extra, vida=1.2):
    c = criatura(t, 'chefe'); c['hp'] = c['hpmax'] = round(vida * criatura(t, 'padrao')['hpmax']); c['pol_extra'] = extra
    return c
def vit_chefe(t, extra, vida=1.2, n=N):
    return vit_grupo(lambda: heroi_ref(t), lambda: [chefe_var(t, extra, vida)], n)
def extra_ctrl(me, ot):
    for cond in ('Atordoado', 'Preso', 'Desorientado', 'Lento'):
        P = CONDICOES[cond][0]
        if P <= me['P'] and cond not in ot['cond'] and cond not in ot['imune'] and me['en'] - custo(P) >= 1:
            return dict(tipo='controle', P=P, cond=cond)
    return dict(tipo='nada')
ch = {t: vit_chefe(t, extra_escudo) for t in TIERS}
print("  chefe do núcleo (Vida 1,2 x, Reserva 2 x, ação extra = escudo): " + " ".join(f"T{t}: {x[0]:4.1f}% ({x[1]:.1f} rodadas)" for t, x in ch.items()))
sem = {t: vit_chefe(t, acao_nada)[0] for t in (4, 7, 10)}
dano = {t: vit_chefe(t, atq_max)[0] for t in (4, 7, 10)}
ctrl = {t: vit_chefe(t, extra_ctrl)[0] for t in (4, 7, 10)}
print("  mesma Vida, sem ação extra:            " + " ".join(f"T{t}: {v:4.1f}%" for t, v in sem.items()))
print("  ação extra que causa dano (contraprova):     " + " ".join(f"T{t}: {v:4.1f}%" for t, v in dano.items()))
print("  ação extra de Controle no herói (contraprova): " + " ".join(f"T{t}: {v:4.1f}%" for t, v in ctrl.items()))
T.ok(all(x[1] > statistics.mean([duelo2(novo(t), novo(t), pol_atq, pol_atq)[1] for _ in range(300)]) for t, x in ch.items() if t >= 4),
     "a luta contra o chefe dura mais que um duelo entre iguais (Tiers 4 a 10)")
T.ok(max(dano.values()) < 50 and max(ctrl.values()) < 50,
     f"ação extra que causa dano ({max(dano.values()):.1f}%) ou que aplica Controle ({max(ctrl.values()):.1f}%) deixa o chefe Mortal: por isso a ação extra não ataca")
REG['atordoado_tira_extra'] = True
at2 = {t: max(vit_grupo(lambda: heroi_ref(t), lambda: [criatura(t, 'chefe')], N, pol_h=heroi_controle('Atordoado', 5, k))[0] for k in (1, 2)) for t in (4, 7, 10)}
REG['atordoado_tira_extra'] = False
at1 = {t: max(vit_grupo(lambda: heroi_ref(t), lambda: [criatura(t, 'chefe')], N, pol_h=heroi_controle('Atordoado', 5, k))[0] for k in (1, 2)) for t in (4, 7, 10)}
print("  herói atordoa o chefe (só a ação principal se perde): " + " ".join(f"T{t}: {v:4.1f}%" for t, v in at1.items()))
print("  contraprova, se o Atordoado tirasse as duas ações:   " + " ".join(f"T{t}: {v:4.1f}%" for t, v in at2.items()))

# ----------------------------------------------------------------- F) Controle em grupo
random.seed(SEMENTE * 1000 + 6)
print(f"\n=== F) Controle em grupo (no duelo: 45% a 53%). Melhor de 1 ou 2 tentativas na abertura ===")
CENAS = {'1 chefe': [('chefe', 0, 1)], '1 elite + 2 capangas': [('elite', 0, 1), ('capanga', 0, 2)],
         '2 padrões 1 abaixo': [('padrao', 1, 2)], '1 padrão': [('padrao', 0, 1)]}
ganho_h = []; perda_i = []
def inim_ctrl(cond, P):
    def pol(me, h):
        if cond not in h['cond'] and cond not in h['imune'] and me['en'] - custo(P) >= 1:
            return dict(tipo='controle', P=P, cond=cond)
        return atq_max(me, h)
    return pol
for nome, comp in CENAS.items():
    for t in (4, 10):
        base = mede(t, comp)[0]
        h = []; i = []
        for cond in ('Lento', 'Desorientado', 'Preso', 'Atordoado'):
            P = CONDICOES[cond][0]
            v = max(mede(t, comp, pol_h=heroi_controle(cond, P, k))[0] for k in (1, 2)); h.append(v); ganho_h.append(v - base)
            if P <= pmax(t - max(a for _, a, _ in comp)):
                def com(c, pol): c['pol'] = pol; return c
                w = vit_grupo(lambda: heroi_ref(t), lambda: [com(c, inim_ctrl(cond, P)) if c['papel'] != 'capanga' else c for c in monta(t, comp)], N)[0]
                i.append(w); perda_i.append(base - w)
            else: i.append(None)
        print(f"  T{t:2d} {nome:22s} sem Controle {base:5.1f}% | herói usa L/D/P/A: " + " ".join(f"{v:5.1f}" for v in h)
              + " | inimigos usam no herói: " + " ".join('  -  ' if w is None else f"{w:5.1f}" for w in i))
print(f"  maior ganho do herói com Controle: {max(ganho_h):+.1f} pontos; maior ganho dos inimigos (vitória do herói que cai): {max(perda_i):+.1f} pontos")
T.ok(max(ganho_h) < 25 and max(perda_i) < 25, f"em grupo, o Controle de nenhum lado muda a vitória em uma faixa inteira (25 pontos): herói {max(ganho_h):+.1f}, inimigos {max(perda_i):+.1f}")

# ----------------------------------------------------------------- G) herói abaixo do teto
random.seed(SEMENTE * 1000 + 7)
print(f"\n=== G) Herói abaixo do teto: déficit = pontos de ataque + Defesa abaixo da referência ===")
AMOSTRA = [[('padrao', 0, 1)], [('chefe', 0, 1)], [('padrao', 1, 2)], [('capanga', 0, 9)], [('capanga', 0, 6)]]
ok2 = True; ok3 = True; ok5 = True
for (da, dd) in ((1, 1), (1, 2), (2, 3)):
    dfc = da + dd; passos = 0 if dfc <= 2 else 1 if dfc <= 5 else 2
    for comp in AMOSTRA:
        linha = []
        for t in (4, 7, 10):
            v = mede(t, comp, heroi=lambda: heroi_ref(t, da, dd))[0]
            alvo = NOMES[min(3, IDX[dificuldade(pts(t, comp))] + passos)]
            real = categoria_real(v)
            bate = na_faixa(v, alvo)
            if dfc == 2: ok2 &= bate or na_faixa(v, NOMES[min(3, IDX[alvo] + 1)])
            elif dfc == 3: ok3 &= bate
            else: ok5 &= bate or (IDX[real] == IDX[alvo] + 1) or na_faixa(v, NOMES[min(3, IDX[alvo] + 1)])
            linha.append(f"T{t}:{v:5.1f} ({real})")
        print(f"  déficit {dfc} (ataque -{da}, Defesa -{dd}): {descreve(comp):26s} tabela {dificuldade(pts(10, comp)):7s} -> com a regra {NOMES[min(3, IDX[dificuldade(pts(10, comp))] + passos)]:7s} | " + " ".join(linha))
T.ok(ok2, "déficit de 2: a tabela vale, e a luta sai no máximo um degrau mais difícil")
T.ok(ok3, "déficit de 3: a regra 'um degrau mais difícil' acerta a faixa")
T.ok(ok5, "déficit de 5 (o típico nos Tiers 5 a 10): a luta fica entre um e dois degraus mais difícil, nunca mais")

T.fim()
