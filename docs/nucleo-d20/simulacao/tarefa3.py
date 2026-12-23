"""Tarefa 3 (continuar.md): criaturas e grupo para o jogo solo (revisão 21, refeita depois da revisão independente;
refeita de novo na revisão 22 com os papéis dos atributos: ver atributos.py).

Critério da tabela: simular 1 herói contra 1, 2, 3 e 6 inimigos por papel, e a dificuldade que o orçamento de ameaça
dá (Fácil, Normal, Difícil) cair na faixa de vitória do núcleo. Também mede: combinações no topo de cada faixa,
criatura acima do Tier do herói, multidões de Tier baixo, o chefe e sua ação extra, o Controle em grupo e o herói
abaixo do teto.

Herói de referência: o montado ao máximo para a luta, que ataca pelo Vigor (D27, revista pela D29 na rev. 22). Faixas de vitória (confirmadas pelo Isaac em
21/12/2026): Fácil 92% ou mais, Normal 75% a 92%, Difícil 50% a 75%, Mortal abaixo de 50%. Folga de 3 pontos para o
ruído de sorteio: com 1500 lutas, 2 desvios dão 2,6 pontos perto de 50%.

Uma célula "erra para o lado seguro" quando a luta sai um degrau mais fácil que a tabela (o mestre esperava pior).
O que nunca pode acontecer é a luta sair mais difícil que a tabela.

Rodar de dentro de simulacao/:  python3 tarefa3.py [semente] [F|V|M|P]     (cerca de 70 a 90 segundos com 4 núcleos; usa todos os que houver)
Com F, M ou P, tudo roda com a referência que ataca pela Força, pela Mente ou pela Presença (as criaturas continuam as mesmas).
"""
import random, statistics, sys, os, zlib
from multiprocessing import Pool
from turnos import *

confere_tabelas()
SEMENTE = int(sys.argv[1]) if len(sys.argv) > 1 else 18
REG['ataque_ref'] = sys.argv[2] if len(sys.argv) > 2 else 'V'   # rev. 22 e 25: 'F', 'M' ou 'P' roda tudo com a referência que ataca pela Força, Mente ou Presença
random.seed(SEMENTE)
T = Teste()
N = 1500
TOL = 3            # 2 desvios com 1500 lutas perto de 50% = 2,6 pontos
N_PRECISO = 6000   # rev. 22: lutas por célula nas contraprovas do limite de capangas e da ação extra do chefe, e no herói com tudo no teto
N_CHEFE_CTRL = 24000   # a ação extra de Controle fica em 48,4% no Tier 4, perto do limite de 50%: com 6000 lutas reprovava por sorteio
N_BORDA, MARGEM = 24000, 2   # D39: no C, célula a até 2 pontos de um limite é medida de novo com mais lutas (com 1500 reprovava por sorteio)
TIERS = (1, 2, 3, 4, 5, 6, 7, 8, 9, 10)   # rev. 22 (revisão de 22/12): todos os Tiers
IDX = {n: i for i, n in enumerate(NOMES)}

def monta(t, comp):
    """comp = [(papel, Tiers abaixo do herói, quantidade)]; Tiers abaixo negativo = acima do herói."""
    return [criatura(t - a, p) for p, a, n in comp for _ in range(n)]

def pts(t, comp, deficit=0, falta_defesa=False): return pontos(t, [(p, t - a) for p, a, n in comp for _ in range(n)], deficit, falta_defesa=falta_defesa)

def valida(t, comp): return all(1 <= t - a <= 10 for _, a, _ in comp)

def na_faixa(v, nome, tol=TOL):
    lo, hi = FAIXAS[nome]
    return v >= lo - tol if nome == 'Fácil' else lo - tol <= v < hi + tol

def julga(v, pedida):
    """'ok' se cai na faixa; 'seguro' se sai um degrau mais fácil; 'ERRO' se sai mais difícil ou dois degraus mais fácil."""
    if na_faixa(v, pedida): return 'ok'
    if IDX[pedida] > 0 and na_faixa(v, NOMES[IDX[pedida] - 1]): return 'seguro'
    return 'ERRO'

def descreve(comp):
    rot = {0: '', 1: ' 1 abaixo', 2: ' 2 abaixo', 3: ' 3 abaixo', -1: ' 1 acima'}
    return ' + '.join(f"{n} {p}{rot[a]}" for p, a, n in comp)

def _job(args):
    comp, t, n, deficit, semente = args
    random.seed(semente)
    return vit_grupo(lambda: heroi_ref(t, *deficit), lambda: monta(t, comp), n)

def mede_lote(lista, n=N, bloco=0):
    """lista de (comp, t) ou (comp, t, (déficit de ataque, déficit de Defesa)). Cada célula tem semente própria, então o
    resultado não depende da ordem nem de quantos núcleos rodam."""
    jobs = []
    for item in lista:
        comp, t = item[0], item[1]; d = item[2] if len(item) > 2 else (0, 0)
        jobs.append((comp, t, n, d, zlib.crc32(repr((SEMENTE, bloco, comp, t, d)).encode())))
    with Pool(os.cpu_count() or 1) as p: res = p.map(_job, jobs, chunksize=2)
    return {(tuple(it[0]), it[1], tuple(it[2]) if len(it) > 2 else (0, 0)): r for it, r in zip(lista, res)}

POLS = {'sem': heroi_sem_area, 'p1': heroi_so_area1}

def _job_pol(args):
    comp, t, modo, n, semente = args
    random.seed(semente)
    if modo == 'tudo':
        cap = teto_ap(t); ref = REG['ataque_ref']; extra = dict(F=cap, P=cap)   # o atributo de ataque já está no teto
        if ref != 'V': extra['V'] = cap
        if ref != 'M': extra['M'] = cap
        return vit_grupo(lambda: aplica_atributos(heroi_ref(t), t, **extra), lambda: monta(t, comp), n)[0]
    return vit_grupo(lambda: heroi_ref(t), lambda: monta(t, comp), n, pol_h=POLS[modo])[0]

def mede_pol(lista, n=N, bloco=0):
    """lista de (comp, t, modo): 'sem' = herói sem Área; 'p1' = só uma Área na Potência 1; 'tudo' = Força, Vigor, Mente
    e Presença também no teto. Devolve {(comp, t, modo): % de vitória}."""
    jobs = [(c, t, m, n, zlib.crc32(repr((SEMENTE, bloco, c, t, m)).encode())) for c, t, m in lista]
    with Pool(os.cpu_count() or 1) as p: res = p.map(_job_pol, jobs, chunksize=2)
    return {(c, t, m): r for (c, t, m), r in zip(lista, res)}

# ---------- blocos E e F: chefe e Controle. Cada célula é (Tier, composição, variante, lutas) ----------
def extra_ctrl(me, ot):
    for cond in ('Atordoado', 'Preso', 'Desorientado', 'Lento'):
        P = CONDICOES[cond][0]
        if P <= me['P'] and cond not in ot['cond'] and cond not in ot['imune'] and me['en'] - custo(P) >= 1:
            return dict(tipo='controle', P=P, cond=cond)
    return dict(tipo='nada')

def inim_ctrl(cond, P):
    def pol(me, h):
        if cond not in h['cond'] and cond not in h['imune'] and me['en'] - custo(P) >= 1:
            return dict(tipo='controle', P=P, cond=cond)
        return atq_max(me, h)
    return pol

EXTRAS = {'escudo': extra_escudo, 'nada': acao_nada, 'dano': atq_max, 'ctrl': extra_ctrl}   # ação extra do chefe

def _job_ef(args):
    """variantes: ('base',); ('extra', nome em EXTRAS); ('atordoa_chefe', tira as duas ações?, tentativas);
    ('heroi_ctrl', condição, tentativas); ('inim_ctrl', condição)."""
    t, comp, var, n, semente = args
    random.seed(semente)
    tipo = var[0]; kw = {}
    ini = lambda: monta(t, comp)
    REG['atordoado_tira_extra'] = tipo == 'atordoa_chefe' and var[1]
    if tipo == 'extra':
        def ini():
            c = criatura(t, 'chefe'); c['pol_extra'] = EXTRAS[var[1]]; return [c]
    elif tipo == 'atordoa_chefe':
        kw['pol_h'] = heroi_controle('Atordoado', 5, var[2])
    elif tipo == 'heroi_ctrl':
        kw['pol_h'] = heroi_controle(var[1], CONDICOES[var[1]][0], var[2])
    elif tipo == 'inim_ctrl':
        P = CONDICOES[var[1]][0]
        def ini():
            L = monta(t, comp)
            for c in L:
                if c['papel'] != 'capanga': c['pol'] = inim_ctrl(var[1], P)
            return L
    r = vit_grupo(lambda: heroi_ref(t), ini, n, **kw)
    REG['atordoado_tira_extra'] = False
    return r

def mede_ef(lista):
    """lista de (t, comp, variante, lutas). Semente por célula, como nos outros blocos. Devolve {(t, comp, variante): (% de vitória, rodadas, sobra)}."""
    jobs = [(t, c, v, n, zlib.crc32(repr((SEMENTE, 'ef', t, c, v)).encode())) for t, c, v, n in lista]
    with Pool(os.cpu_count() or 1) as p: res = p.map(_job_ef, jobs, chunksize=1)
    return {(t, c, v): r for (t, c, v, n), r in zip(lista, res)}

def mede_borda(res, celulas):
    """celulas = (comp, t, faixa pedida). Se o julgamento muda com MARGEM pontos para cima ou para baixo, mede a célula de
    novo com N_BORDA lutas (semente própria, de SEMENTE e da célula) e troca o valor em res. Devolve quantas mediu."""
    perto = []
    for c, t, ped in celulas:
        v = res[(c, t, (0, 0))][0]
        if julga(v - MARGEM, ped) != julga(v + MARGEM, ped): perto.append((c, t))
    res.update(mede_lote(perto, n=N_BORDA, bloco='borda'))
    return len(perto)

def linha(comp, res, tiers):
    """Julga cada Tier. Nos Tiers 2 e 3 a regra do núcleo aceita um degrau mais fácil."""
    out = []; st = []
    for t in tiers:
        if (comp, t, (0, 0)) not in res: continue
        v = res[(comp, t, (0, 0))][0]
        j = julga(v, dificuldade(pts(t, comp)))
        if t in (2, 3) and j == 'seguro': j = 'ok'
        st.append((t, v, j)); out.append(f"T{t}:{v:5.1f}{'' if j == 'ok' else '~' if j == 'seguro' else '!'}")
    return out, st

if __name__ == '__main__':
    # ------------------------------------------------------------- A) herói de referência
    print("=== A) Herói de referência contra 1 criatura padrão do mesmo Tier (por que 'montado ao máximo') ===")
    print("Tier | ataque e Defesa da referência acima do típico | típico | meio-termo | referência (montado ao máximo)")
    def gaps(t): return 2 * teto_ap(t) - (4 + min(4, t - 1)), 2 * teto_ap(t) - (3 + min(4, t - 1))
    def builds(t):
        ga, gd = gaps(t); return ((ga, gd), ((ga + 1) // 2, gd // 2), (0, 0))
    res = mede_lote([((('padrao', 0, 1),), t, d) for t in TIERS for d in builds(t)], bloco=1)
    ref = {}
    for t in TIERS:
        xs = [res[((('padrao', 0, 1),), t, d)][0] for d in builds(t)]; ref[t] = xs[2]; ga, gd = gaps(t)
        print(f"  {t:2d} | +{ga} / +{gd}                                        | {xs[0]:5.1f}% | {xs[1]:5.1f}%     | {xs[2]:5.1f}%")
    T.ok(all(na_faixa(v, 'Normal') for v in ref.values()), f"1 criatura padrão do mesmo Tier é Normal para a referência em todos os Tiers ({min(ref.values()):.1f}% a {max(ref.values()):.1f}%)")

    # ------------------------------------------------------------- B) teste da tabela: 1, 2, 3 e 6 por papel
    print(f"\n=== B) Herói contra 1, 2, 3 e 6 inimigos por papel ({N} lutas por célula). ~ = um degrau mais fácil que a tabela; ! = erro ===")
    print("Pontos: " + ", ".join(f"{p} {'mesmo Tier' if d == 0 else f'{d} abaixo'} = {v}" for (p, d), v in PONTOS.items())
          + "; capanga (só capangas / com inimigo que não é capanga): " + ", ".join(f"{d} abaixo = {a} / {b}" for d, (a, b) in CAPANGA.items()))
    print(f"Dificuldade: Fácil até {LIMITES[0]}, Normal até {LIMITES[1]}, Difícil até {LIMITES[2]}, Mortal acima. Nos Tiers 2 e 3 a tabela pode sair um degrau mais fácil (regra do núcleo).")
    comps_b = []
    for a in (0, 1, 2):
        for n in (1, 2, 3, 4, 6, 8, 10, 12): comps_b.append((('capanga', a, n),))
    for p in ('padrao', 'elite', 'chefe'):
        for a in (0, 1):
            for n in (1, 2, 3, 6): comps_b.append(((p, a, n),))
    res = mede_lote([(c, t) for c in comps_b for t in TIERS if valida(t, c)], bloco=2)
    cont = {k: {'ok': 0, 'seguro': 0, 'ERRO': 0} for k in NOMES}; erros_b = []
    for c in comps_b:
        out, st = linha(c, res, TIERS); ped = dificuldade(pts(10, c))
        for t, v, j in st:
            cont[ped][j] += 1
            if j == 'ERRO': erros_b.append((t, descreve(c), v, ped))
        print(f"  {descreve(c):18s} {pts(10, c):5} pts = {ped:7s} | " + " ".join(out))
    for e in erros_b: print(f"  ERRO: Tier {e[0]}, {e[1]}: {e[2]:.1f}% (tabela: {e[3]})")
    exc = [(t, descreve(c), res[(c, t, (0, 0))][0]) for c in comps_b for t in (2, 3)
           if (c, t, (0, 0)) in res and julga(res[(c, t, (0, 0))][0], dificuldade(pts(t, c))) == 'seguro']
    for e in exc: print(f"  exceção dos Tiers 2 e 3: Tier {e[0]}, {e[1]}: {e[2]:.1f}% (um degrau mais fácil que a tabela)")
    total_b = sum(sum(x.values()) for x in cont.values()); seguro_b = sum(x['seguro'] for x in cont.values())
    print("  por dificuldade pedida (na faixa / um degrau mais fácil / erro): " + ", ".join(f"{k} {x['ok']}/{x['seguro']}/{x['ERRO']}" for k, x in cont.items()))
    T.ok(not erros_b, f"nenhuma das {total_b} células sai mais difícil que a tabela nem dois degraus mais fácil")
    T.ok(seguro_b <= 0.03 * total_b, f"{total_b - seguro_b - len(exc)} de {total_b} células caem na faixa exata; {seguro_b} saem um degrau mais fácil nos Tiers 1 e 4 a 10 (limite: 3%) e {len(exc)} pela exceção dos Tiers 2 e 3")
    T.ok(all(cont[n]['ok'] >= 10 for n in ('Fácil', 'Normal', 'Difícil')), "o teste cobre as três dificuldades pedidas com pelo menos 10 células na faixa cada: " + ", ".join(f"{n} {cont[n]['ok']}" for n in ('Fácil', 'Normal', 'Difícil')))

    # ------------------------------------------------------------- C) receitas e topo de cada faixa
    print(f"\n=== C) Encontros montados pelo orçamento: cada dificuldade com 1, 2, 3 e 6 inimigos, e combinações no topo de cada faixa ===")
    RECEITAS = {
        'Fácil':   [(('padrao', 1, 1),), (('capanga', 0, 2),), (('capanga', 0, 3),), (('capanga', 0, 6),)],
        'Normal':  [(('padrao', 0, 1),), (('padrao', 0, 1), ('capanga', 0, 1)), (('elite', 1, 1), ('capanga', 0, 2)),
                    (('elite', 1, 1), ('capanga', 0, 3), ('capanga', 1, 2))],
        'Difícil': [(('chefe', 0, 1),), (('padrao', 1, 2),), (('padrao', 0, 1), ('capanga', 0, 2)),
                    (('padrao', 0, 1), ('capanga', 1, 5))],
    }
    TOPO = {   # composições mistas perto do limite de cima de cada faixa (7, 10 e 13 pontos) e logo acima do Difícil.
        # 8d2: o capanga passou a valer menos; as composições que desceram de faixa continuam no teste, no rótulo novo.
        # As de muitos capangas (16 ou mais) guardam o furo que a primeira grade do capangas.py não via.
        'Fácil':   [(('capanga', 0, 7),), (('elite', 1, 1),), (('padrao', 1, 1), ('capanga', 0, 1)), (('capanga', 0, 7), ('capanga', 2, LIMITE_HORDA_2)),
                    (('padrao', 1, 1), ('capanga', 1, 2)), (('capanga', 1, 14),), (('padrao', 1, 1), ('capanga', 2, LIMITE_CAPANGA_2)),
                    (('elite', 1, 1), ('capanga', 2, LIMITE_CAPANGA_2)), (('elite', 1, 1), ('capanga', 0, 1))],
        'Normal':  [(('capanga', 0, 10),), (('padrao', 1, 1), ('capanga', 0, 5)), (('elite', 1, 1), ('capanga', 0, 4)),
                    (('chefe', 1, 1),), (('chefe', 1, 1), ('capanga', 0, 2)), (('elite', 1, 1), ('capanga', 0, 3), ('capanga', 1, 1)),
                    (('capanga', 1, 20),), (('padrao', 1, 1), ('capanga', 1, 8)),
                    (('chefe', 1, 1), ('capanga', 2, LIMITE_CAPANGA_2)), (('capanga', 0, 13),), (('padrao', 0, 1), ('capanga', 2, LIMITE_CAPANGA_2)),
                    (('chefe', 1, 1), ('capanga', 0, 4)), (('elite', 1, 1), ('capanga', 0, 3), ('capanga', 1, 3)),
                    (('padrao', 1, 1), ('capanga', 0, 3), ('capanga', 1, 2))],
        'Difícil': [(('elite', 0, 1),), (('padrao', 0, 1), ('capanga', 0, 4)), (('elite', 1, 1), ('padrao', 1, 1)),
                    (('padrao', 1, 2), ('capanga', 0, 1)), (('elite', 1, 1), ('capanga', 0, 8)),
                    (('padrao', 0, 1), ('capanga', 0, 5)), (('chefe', 0, 1), ('capanga', 0, 1)),
                    (('elite', 0, 1), ('capanga', 2, LIMITE_CAPANGA_2)), (('chefe', 0, 1), ('capanga', 2, LIMITE_CAPANGA_2)),
                    (('elite', 1, 1), ('padrao', 1, 1), ('capanga', 2, LIMITE_CAPANGA_2)), (('elite', 1, 1), ('padrao', 1, 1), ('capanga', 2, 1)),
                    (('capanga', 0, 19),), (('elite', 1, 1), ('capanga', 0, 8), ('capanga', 1, 8))],
        'Mortal':  [(('elite', 1, 2),), (('padrao', 0, 1), ('padrao', 1, 1)), (('elite', 1, 1), ('chefe', 1, 1)), (('padrao', 1, 3),),
                    (('chefe', 1, 1), ('padrao', 1, 1)), (('capanga', 0, 21),), (('padrao', 1, 1), ('capanga', 0, 16)),
                    (('elite', 1, 1), ('capanga', 0, 25)), (('chefe', 1, 1), ('capanga', 0, 13)),
                    (('padrao', 0, 1), ('capanga', 0, 16)), (('chefe', 0, 1), ('capanga', 0, 4))],
    }
    todas = [c for v in RECEITAS.values() for c in v] + [c for v in TOPO.values() for c in v]
    tc = (1, 4, 5, 6, 7, 8, 9, 10)
    res = mede_lote([(c, t) for c in todas for t in tc if valida(t, c)], bloco=3)
    nb = mede_borda(res, [(c, t, dificuldade(pts(t, c))) for c in todas for t in tc if valida(t, c)])
    print(f"  {nb} células a até {MARGEM} pontos de um limite medidas de novo com {N_BORDA} lutas")
    erros_c = []; seg_c = 0; tot_c = 0
    for titulo, grupo in (("receitas", RECEITAS), ("topo das faixas", TOPO)):
        print(f"  -- {titulo}")
        for ped, lista_ in grupo.items():
            for c in lista_:
                assert dificuldade(pts(10, c)) == ped, (c, pts(10, c))
                out, st = linha(c, res, tc)
                for t, v, j in st:
                    tot_c += 1; seg_c += j == 'seguro'
                    if j == 'ERRO' or (titulo == 'receitas' and j != 'ok'): erros_c.append((t, descreve(c), v, ped))
                qt = sum(n for _, _, n in c)
                print(f"  {ped:7s} {qt:2d} inim.: {descreve(c):52s} {pts(10, c):5} pts | " + " ".join(out))
    for e in erros_c: print(f"  FORA: Tier {e[0]}, {e[1]}: {e[2]:.1f}% (tabela: {e[3]})")
    T.ok(not erros_c, f"as 12 receitas caem na faixa pedida e as {len(todas) - 12} combinações do topo nunca saem mais difíceis que a tabela (Tiers 1 e 4 a 10; {seg_c} de {tot_c} células um degrau mais fáceis)")

    # ------------------------------------------------------------- D) acima do herói, capangas e multidões
    print(f"\n=== D) Criatura acima do Tier do herói, o capanga e multidões de Tier baixo ===")
    lista = [(((p, -1, 1),), t) for p in ('padrao', 'elite', 'chefe', 'capanga') for t in (1, 2, 4, 6, 8, 9)]
    lista += [((('padrao', 3, 6),), t) for t in (4, 7, 10)]
    MULT = ((2, (12, 20, 30)), (1, (16, 20, 24)), (0, (12, 14, 16)))
    lista += [((('capanga', a, n),), t) for a, ns in MULT for n in ns for t in (4, 7, 10)]
    res = mede_lote(lista, bloco=4)
    # rev. 22: as lutas que provam o limite de capangas medem com 6000 lutas (erro de cerca de ±1,3 ponto), porque a
    # diferença que o critério pede (5 pontos) fica perto do ruído de 1500 lutas
    lista_lim = [(((x, 0, 1), ('capanga', 2, n)), t) for x in ('padrao', 'chefe') for n in (LIMITE_CAPANGA_2, 8, 12) for t in (4, 7, 10)]
    res.update(mede_lote(lista_lim, n=N_PRECISO, bloco=4))
    g = lambda c, t: res[(c, t, (0, 0))]
    acima = {p: [g(((p, -1, 1),), t)[0] for t in (1, 2, 4, 6, 8, 9)] for p in ('padrao', 'elite', 'chefe', 'capanga')}
    for p, xs in acima.items(): print(f"  1 {p:7s} 1 Tier acima, Tiers 1/2/4/6/8/9: " + " ".join(f"{v:5.1f}" for v in xs))
    mx = max(max(acima[p]) for p in ('padrao', 'elite', 'chefe'))
    T.ok(mx < 50, f"padrão, elite ou chefe acima do Tier do herói é Mortal (maior: {mx:.1f}%); capanga acima não existe ({min(acima['capanga']):.1f}% a {max(acima['capanga']):.1f}%: não ameaça)")
    t3 = [g((('padrao', 3, 6),), t) for t in (4, 7, 10)]
    print("  6 padrões 3 Tiers abaixo (Tiers 4/7/10): Vida que sobra " + " ".join(f"{100 * x[2]:4.0f}%" for x in t3))
    T.ok(all(x[0] == 100 and x[2] == 1.0 for x in t3), "criaturas 3 Tiers abaixo não causam dano nenhum (0 pontos)")
    mult_ok = True
    for a, ns in MULT:
        for n in ns:
            c = (('capanga', a, n),); xs = [g(c, t)[0] for t in (4, 7, 10)]; ped = dificuldade(pts(10, c))
            js = [julga(v, ped) for v in xs]; mult_ok &= 'ERRO' not in js
            print(f"  {n:2d} capangas{'' if a == 0 else f' {a} abaixo'}: {pts(10, c):5} pts = {ped:7s} | " + " ".join(f"T{t}:{v:5.1f}{'' if j == 'ok' else '~' if j == 'seguro' else '!'}" for t, v, j in zip((4, 7, 10), xs, js)))
    T.ok(mult_ok, "multidões de capangas (até 30 de 2 abaixo, 24 de 1 abaixo, 16 do mesmo Tier) nunca saem mais difíceis que a tabela")
    lim = {}
    for x in ('padrao', 'chefe'):
        for n in (LIMITE_CAPANGA_2, 8, 12):
            c = ((x, 0, 1), ('capanga', 2, n)); lim[(x, n)] = [g(c, t)[0] for t in (4, 7, 10)]
            print(f"  1 {x:6s} + {n:2d} capangas 2 abaixo ({'dentro do limite de ' + str(LIMITE_CAPANGA_2) if n <= LIMITE_CAPANGA_2 else 'fora do limite'}): " + " ".join(f"T{t}:{v:5.1f}" for t, v in zip((4, 7, 10), lim[(x, n)])))
    L2 = LIMITE_CAPANGA_2
    T.ok(min(lim[('chefe', 12)]) < min(lim[('chefe', L2)]) - 5, f"junto de um chefe do mesmo Tier, capangas 2 abaixo pesam além de {L2} ({min(lim[('chefe', L2)]):.1f}% com {L2}, {min(lim[('chefe', 12)]):.1f}% com 12): por isso o limite de {L2}")
    random.seed(SEMENTE * 1000 + 4)
    def sem_desv(t):
        L = [criatura(t, 'capanga') for _ in range(6)]
        for c in L: c['desv_sempre'] = False; c['en'] = 999
        return L
    xd = {t: vit_grupo(lambda: heroi_ref(t), lambda: sem_desv(t), N)[0] for t in (4, 10)}
    print("  contraprova: 6 capangas SEM a desvantagem (Tiers 4/10): " + " ".join(f"{v:5.1f}" for v in xd.values()) + " -> a desvantagem é parte do papel")
    T.ok(max(xd.values()) < FAIXAS['Fácil'][0] - TOL, f"sem a desvantagem, 6 capangas deixariam de ser Fácil ({max(xd.values()):.1f}%): a ficha do capanga diz que ele ataca com desvantagem")

    # ------------------------------------------------------------- E) chefe e ação extra
    print(f"\n=== E) Chefe: ação extra no fim da rodada que não causa dano (escudo) ===")
    chefe = (('chefe', 0, 1),)
    res = mede_ef([(t, chefe, ('extra', 'escudo'), N) for t in TIERS]
                  + [(t, chefe, ('extra', e), n) for e, n in (('nada', N_PRECISO), ('dano', N_PRECISO), ('ctrl', N_CHEFE_CTRL)) for t in (4, 7, 10)]
                  + [(t, chefe, ('atordoa_chefe', duas, k), N) for duas in (False, True) for t in (4, 7, 10) for k in (1, 2)])
    ch = {t: res[(t, chefe, ('extra', 'escudo'))] for t in TIERS}
    print("  chefe do núcleo (Vida 1,2 x, Reserva 2 x, ação extra = escudo): " + " ".join(f"T{t}: {x[0]:4.1f}% ({x[1]:.1f} rodadas)" for t, x in ch.items()))
    sem, dano, ctrl = ({t: res[(t, chefe, ('extra', e))][0] for t in (4, 7, 10)} for e in ('nada', 'dano', 'ctrl'))
    print("  mesma Vida, sem ação extra:                    " + " ".join(f"T{t}: {v:4.1f}%" for t, v in sem.items()))
    print("  ação extra que causa dano (contraprova):       " + " ".join(f"T{t}: {v:4.1f}%" for t, v in dano.items()))
    print("  ação extra de Controle no herói (contraprova): " + " ".join(f"T{t}: {v:4.1f}%" for t, v in ctrl.items()))
    random.seed(SEMENTE * 1000 + 5)
    duelo_r = {t: statistics.mean([duelo2(novo(t), novo(t), pol_atq, pol_atq)[1] for _ in range(300)]) for t in TIERS if t >= 4}
    T.ok(all(ch[t][1] > duelo_r[t] for t in duelo_r), "a luta contra o chefe dura mais que um duelo entre iguais (Tiers 4 a 10)")
    T.ok(max(dano.values()) < 50 and max(ctrl.values()) < 50,
         f"ação extra que causa dano ({max(dano.values()):.1f}%) ou que aplica Controle ({max(ctrl.values()):.1f}%) deixa o chefe Mortal: por isso a ação extra não ataca")
    at1, at2 = ({t: max(res[(t, chefe, ('atordoa_chefe', duas, k))][0] for k in (1, 2)) for t in (4, 7, 10)} for duas in (False, True))
    print("  herói atordoa o chefe (só a ação principal se perde): " + " ".join(f"T{t}: {v:4.1f}%" for t, v in at1.items()))
    print("  contraprova, se o Atordoado tirasse as duas ações:   " + " ".join(f"T{t}: {v:4.1f}%" for t, v in at2.items()))

    # ------------------------------------------------------------- F) Controle em grupo
    print(f"\n=== F) Controle em grupo (no duelo: 45% a 53%). Melhor de 1 ou 2 tentativas na abertura ===")
    CENAS = {'1 chefe': (('chefe', 0, 1),), '1 elite + 2 capangas': (('elite', 0, 1), ('capanga', 0, 2)),
             '2 padrões 1 abaixo': (('padrao', 1, 2),), '1 padrão': (('padrao', 0, 1),)}
    ganho_h = []; perda_i = []
    conds = ('Lento', 'Desorientado', 'Preso', 'Atordoado')
    lista = []
    for comp in CENAS.values():
        for t in (4, 10):
            lista.append((t, comp, ('base',), N))
            for cond in conds:
                lista += [(t, comp, ('heroi_ctrl', cond, k), N) for k in (1, 2)]
                if CONDICOES[cond][0] <= pmax(t - max(a for _, a, _ in comp)): lista.append((t, comp, ('inim_ctrl', cond), N))
    res = mede_ef(lista)
    for nome, comp in CENAS.items():
        for t in (4, 10):
            base = res[(t, comp, ('base',))][0]
            h = []; i = []
            for cond in conds:
                v = max(res[(t, comp, ('heroi_ctrl', cond, k))][0] for k in (1, 2))
                h.append(v); ganho_h.append(v - base)
                w = res.get((t, comp, ('inim_ctrl', cond)))
                if w is not None: i.append(w[0]); perda_i.append(base - w[0])
                else: i.append(None)
            print(f"  T{t:2d} {nome:22s} sem Controle {base:5.1f}% | herói usa L/D/P/A: " + " ".join(f"{v:5.1f}" for v in h)
                  + " | inimigos usam no herói: " + " ".join('  -  ' if w is None else f"{w:5.1f}" for w in i))
    print(f"  maior ganho do herói com Controle: {max(ganho_h):+.1f} pontos; maior ganho dos inimigos (vitória do herói que cai): {max(perda_i):+.1f} pontos")
    T.ok(max(ganho_h) < 25 and max(perda_i) < 25, f"em grupo, o Controle de nenhum lado muda a vitória em uma faixa inteira (25 pontos): herói {max(ganho_h):+.1f}, inimigos {max(perda_i):+.1f}")

    # ------------------------------------------------------------- G) herói abaixo do teto
    print(f"\n=== G) Herói abaixo do teto: déficit = pontos de ataque + Defesa abaixo da referência; com déficit 2 ou mais, some o déficit aos pontos ===")
    print("  (o déficit sai do atributo, então o herói perde junto o papel dele: Vida, Reserva ou Esforço, e a iniciativa)")
    AMOSTRA = [(('capanga', 0, 4),), (('capanga', 0, 6),), (('padrao', 1, 1),), (('capanga', 0, 8),), (('padrao', 0, 1),), (('capanga', 0, 10),),
               (('elite', 1, 1), ('capanga', 0, 2)), (('padrao', 1, 2),), (('padrao', 0, 1), ('capanga', 0, 2)), (('chefe', 0, 1),),
               (('elite', 0, 1),), (('padrao', 1, 1), ('capanga', 0, 3)), (('capanga', 0, 12),), (('padrao', 1, 1), ('capanga', 0, 1)),
               (('elite', 1, 1), ('padrao', 1, 1))]
    DEF = ((1, 0), (0, 1), (0, 2), (0, 3), (1, 1), (2, 1), (1, 2), (2, 2), (2, 3), (3, 3))   # (0, 2) e (0, 3): segunda rodada da revisão
    res = mede_lote([(c, t, d) for c in AMOSTRA for t in (4, 5, 7, 9, 10) for d in DEF], n=1000, bloco=7)
    por = {}
    for (c, t, d), r in res.items():
        dd = sum(d); j = julga(r[0], dificuldade(pts(t, c, dd, d[1] > 0)))
        por.setdefault(dd, {'ok': 0, 'seguro': 0, 'ERRO': 0})[j] += 1
    for dd, x in sorted(por.items()):
        print(f"  déficit {dd}: na faixa {x['ok']}, um degrau mais fácil {x['seguro']}, erro {x['ERRO']} (de {sum(x.values())})")
    tot = sum(sum(x.values()) for x in por.values()); ok = sum(x['ok'] for x in por.values()); err = sum(x['ERRO'] for x in por.values())
    T.ok(ok >= 0.78 * tot and err <= 0.06 * tot, f"a regra do déficit acerta a faixa em {ok} de {tot} casos ({100 * ok / tot:.0f}%) e sai mais difícil que a tabela em {err} ({100 * err / tot:.0f}%; limite 6%)")

    # ------------------------------------------------------------- H) habilidade em Área (revisão de 22/12)
    print(f"\n=== H) Habilidade em Área: o orçamento supõe que a referência tem uma, que alcança todos os inimigos ===")
    AREA = [(('capanga', 0, 2),), (('capanga', 0, 3),), (('capanga', 1, 3),), (('capanga', 2, 3),), (('capanga', 0, 2), ('capanga', 1, 1)),
            (('padrao', 0, 1), ('capanga', 0, 2)), (('padrao', 0, 1), ('capanga', 1, 2)), (('padrao', 0, 1), ('capanga', 2, 2)),
            (('padrao', 1, 1), ('capanga', 0, 2)), (('elite', 1, 1), ('capanga', 0, 2)), (('chefe', 1, 1), ('capanga', 0, 2)),
            (('padrao', 1, 1), ('capanga', 1, 2)), (('elite', 0, 1), ('capanga', 0, 1)), (('padrao', 1, 2), ('capanga', 0, 1))]
    CONTRA = [(('capanga', 0, 4),), (('capanga', 0, 6),), (('elite', 1, 1), ('capanga', 0, 4))]
    TA = (4, 6, 8, 10)
    res_h = mede_pol([(c, t, 'sem') for c in AREA + CONTRA for t in TA] + [(c, t, 'p1') for c in AREA + CONTRA for t in TA], bloco=8)
    erros_h = []; seg_h = 0
    for c in AREA:
        ped = dificuldade(pontos(10, [(p, 10 - a) for p, a, n in c for _ in range(n)], area=False))
        xs = [res_h[(c, t, 'sem')] for t in TA]; js = [julga(v, ped) for v in xs]; seg_h += js.count('seguro')
        erros_h += [(t, descreve(c), v, ped) for t, v, j in zip(TA, xs, js) if j == 'ERRO']
        print(f"  sem Área: {descreve(c):40s} {pts(10, c):5} pts = {ped:7s} | " + " ".join(f"T{t}:{v:5.1f}{'' if j == 'ok' else '~' if j == 'seguro' else '!'}" for t, v, j in zip(TA, xs, js)))
    for e in erros_h: print(f"  ERRO: Tier {e[0]}, {e[1]}: {e[2]:.1f}% (tabela: {e[3]})")
    T.ok(not erros_h, f"herói sem Área, dentro do limite ({LIMITE_SEM_AREA[0]} capangas numa luta só de capangas, {LIMITE_SEM_AREA[1]} com outro inimigo): nenhuma de {len(AREA) * len(TA)} células sai mais difícil que a tabela ({seg_h} um degrau mais fáceis)")
    fora = {descreve(c): [res_h[(c, t, 'sem')] for t in TA] for c in CONTRA}
    for k, xs in fora.items(): print(f"  contraprova sem Área, fora do limite: {k:32s} ({pts(10, [x for x in CONTRA if descreve(x) == k][0])} pts) | " + " ".join(f"T{t}:{v:5.1f}" for t, v in zip(TA, xs)))
    seis = fora[descreve((('capanga', 0, 6),))]
    T.ok(max(seis) < FAIXAS['Fácil'][0] - TOL, f"sem Área, 6 capangas ({pts(10, (('capanga', 0, 6),)):g} pontos, Fácil para quem tem Área) saem de Fácil: o herói fica em {min(seis):.1f}% a {max(seis):.1f}%: por isso o limite")
    erros_p1 = []
    for c in AREA + CONTRA:
        ped = dificuldade(pts(10, c)); xs = [res_h[(c, t, 'p1')] for t in TA]
        erros_p1 += [(t, descreve(c), v, ped) for t, v in zip(TA, xs) if julga(v, ped) == 'ERRO']
    for e in erros_p1: print(f"  ERRO só com Área na Potência 1: Tier {e[0]}, {e[1]}: {e[2]:.1f}% (tabela: {e[3]})")
    T.ok(not erros_p1, f"uma habilidade em Área na Potência 1 basta: com só ela, nenhuma de {len(AREA + CONTRA) * len(TA)} células sai mais difícil que a tabela")

    # ------------------------------------------------------------- I) herói com tudo no teto (revisão de 22/12)
    print(f"\n=== I) Herói com Força, Vigor, Mente e Presença também no teto: tire {REG['desconto_tudo_no_teto']} pontos do encontro ({N_PRECISO} lutas por célula) ===")
    TUDO = [(('padrao', 0, 1),), (('elite', 1, 1), ('capanga', 0, 2)), (('padrao', 1, 2),), (('padrao', 0, 1), ('capanga', 0, 2)),
            (('padrao', 0, 1), ('capanga', 0, 4)), (('elite', 0, 1),), (('chefe', 0, 1),), (('elite', 1, 1), ('padrao', 1, 1)),
            (('capanga', 0, 10),), (('padrao', 0, 1), ('capanga', 0, 5)), (('padrao', 0, 1), ('padrao', 1, 1)), (('elite', 1, 2),),
            (('chefe', 1, 1), ('padrao', 1, 1)), (('chefe', 0, 1), ('capanga', 0, 2)), (('elite', 0, 1), ('capanga', 0, 2)),
            (('padrao', 1, 3),), (('padrao', 1, 1), ('capanga', 0, 5)), (('elite', 1, 1), ('capanga', 0, 4))]
    TT = (6, 8, 10)
    res_t = mede_pol([(c, t, 'tudo') for c in TUDO for t in TT], n=N_PRECISO, bloco=9)   # N_PRECISO porque há célula perto do piso (1 padrão + 1 padrão 1 abaixo: 50,5% no Tier 10, semente 18)
    cont_t = {False: {'ok': 0, 'seguro': 0, 'ERRO': 0}, True: {'ok': 0, 'seguro': 0, 'ERRO': 0}}; erros_t = []
    for c in TUDO:
        inim_ = [(p, 10 - a) for p, a, n in c for _ in range(n)]
        ped = dificuldade(pontos(10, inim_, tudo_no_teto=True)); ped0 = dificuldade(pontos(10, inim_))
        xs = [res_t[(c, t, 'tudo')] for t in TT]
        for v in xs:
            cont_t[True][julga(v, ped)] += 1; cont_t[False][julga(v, ped0)] += 1
        erros_t += [(t, descreve(c), v, ped) for t, v in zip(TT, xs) if julga(v, ped) == 'ERRO']
        print(f"  {descreve(c):40s} {ped0:7s} -> {ped:7s} | " + " ".join(f"T{t}:{v:5.1f}" for t, v in zip(TT, xs)))
    tot_t = len(TUDO) * len(TT)
    print(f"  sem o desconto: na faixa {cont_t[False]['ok']}, um degrau mais fácil {cont_t[False]['seguro']}, erro {cont_t[False]['ERRO']} (de {tot_t})")
    print(f"  com o desconto: na faixa {cont_t[True]['ok']}, um degrau mais fácil {cont_t[True]['seguro']}, erro {cont_t[True]['ERRO']} (de {tot_t})")
    T.ok(not erros_t and cont_t[True]['ok'] >= 0.85 * tot_t, f"com Força, Vigor, Mente e Presença no teto e {REG['desconto_tudo_no_teto']} pontos a menos, {cont_t[True]['ok']} de {tot_t} células caem na faixa e nenhuma sai mais difícil (sem o desconto: {cont_t[False]['ok']} na faixa)")

    # ------------------------------------------------------------- J) horda só de capangas (revisão de 22/12)
    HORDA = (('capanga', 0, 7), ('capanga', 2, 30))
    res_j = mede_lote([(HORDA, t) for t in (4, 7, 10)], bloco=10)
    xs = [res_j[(HORDA, t, (0, 0))][0] for t in (4, 7, 10)]
    print(f"\n=== J) Horda só de capangas: 7 capangas + 30 capangas 2 abaixo (seriam 6 pontos, Fácil, sem o limite de {LIMITE_HORDA_2}) ===")
    print("  " + " ".join(f"T{t}:{v:5.1f}" for t, v in zip((4, 7, 10), xs)))
    # Só informação (D39): com o dano automático a horda já nem sempre sai mais difícil que Fácil; o limite fica.
    print(f"  sem o limite de {LIMITE_HORDA_2} capangas 2 abaixo, o herói vence de {min(xs):.1f}% a {max(xs):.1f}% (informação, não é critério)")

    T.fim()
