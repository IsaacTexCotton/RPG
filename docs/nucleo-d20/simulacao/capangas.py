"""8d2: quantos pontos do orçamento de ameaça vale um capanga com o dano automático ligado (herói de referência sozinho).

Mede cada composição (só capangas, um ou dois inimigos fortes + capangas) uma vez (Tiers 1, 4, 6, 8 e 10) e depois testa sobre essas vitórias todas as tabelas de pontos
candidatas, sem lutar de novo: troca os globais do orçamento em turnos.py e chama pontos(). Não muda turnos.py. Desde a
Tarefa 5 o dano automático vale por padrão e a "tabela de hoje" é a vencedora.

Escolha do candidato, nesta ordem: menos células com julga() = 'ERRO' (mais difíceis que a tabela, ou dois degraus mais
fáceis), depois menos células fora do orçamento (pontos() = None; não contam como erro nem como seguro), depois menos
células um degrau mais fáceis. Empate: fica o primeiro na ordem das listas abaixo.

Rodar de dentro de simulacao/:  python3 capangas.py [semente]     (usa todos os núcleos que houver)
"""
import os, random, sys, zlib
from contextlib import contextmanager
from itertools import combinations_with_replacement, product
from multiprocessing import Pool
import turnos
from turnos import REG, Teste, criatura, heroi_grupo, heroi_ref, heroi_sem_area, vit_grupo
from tarefa3 import N, SEMENTE, descreve, julga, monta

TIERS = (1, 4, 6, 8, 10)
AREAS = (2, 3)                    # as duas políticas de Área: REG['area_capangas']
FORTES = [(p, a) for p in ('padrao', 'elite', 'chefe') for a in (0, 1)]
SO_CAPANGAS = (1, 2, 3, 4, 6, 8, 10, 12, 16, 17, 18, 19, 20, 21, 24, 30)
COM_FORTE = (1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 16, 20, 25)
COM_DOIS = (1, 2, 3, 4, 8)        # capangas junto de dois inimigos fortes
MAX_SEM_AREA = 8
TIPOS = ('só capangas', 'forte + capangas', 'sem Área, só capangas', 'sem Área, forte + capangas')
PEDIDAS = turnos.NOMES

# ---------- a grade: célula = (comp, Tier, modo); comp = ((papel, Tiers abaixo do herói, quantidade), ...) ----------
def composicoes():
    """[(comp, modo)]; modo 'area' = heroi_grupo, 'sem' = heroi_sem_area."""
    so = [(('capanga', a, n),) for a in (0, 1, 2) for n in SO_CAPANGAS]
    com = [((p, a, 1), ('capanga', b, n)) for p, a in FORTES for b in (0, 1, 2) for n in COM_FORTE]
    pares = [((p, a, 2),) if (p, a) == (q, b) else ((p, a, 1), (q, b, 1))
             for (p, a), (q, b) in combinations_with_replacement(FORTES, 2)]
    com += [par + (('capanga', b, n),) for par in pares for b in (0, 1, 2) for n in COM_DOIS]
    return [(c, 'area') for c in so + com] + [(c, 'sem') for c in so + com if c[-1][2] <= MAX_SEM_AREA]

def celulas(): return [(c, t, m) for c, m in composicoes() for t in TIERS if all(t - a >= 1 for _, a, _ in c)]

def inimigos(t, comp): return [(p, t - a) for p, a, n in comp for _ in range(n)]

def tipo(comp, modo): return TIPOS[2 * (modo == 'sem') + (len(comp) > 1)]

# ---------- medição ----------
def _job(args):
    comp, t, modo, area_capangas, semente = args
    REG.update(dano_automatico=True, area_capangas=area_capangas)   # liga só no processo da luta
    random.seed(semente)
    pol = heroi_grupo if modo == 'area' else heroi_sem_area
    return vit_grupo(lambda: heroi_ref(t), lambda: monta(t, comp), N, pol_h=pol)[0]

def _mede(pool, lista, area_capangas):
    """Semente própria por célula; as duas políticas de Área usam a mesma, para a comparação ter menos ruído."""
    jobs = [(c, t, m, area_capangas, zlib.crc32(repr((SEMENTE, 'capangas', c, t, m)).encode())) for c, t, m in lista]
    return dict(zip(lista, pool.map(_job, jobs, chunksize=2)))

def mede():
    """Devolve {área: {célula com Área: vitória}} e {célula sem Área: vitória} (a política sem Área não muda com a área)."""
    cels = celulas()
    with Pool(os.cpu_count() or 1) as pool:
        com = {k: _mede(pool, [c for c in cels if c[2] == 'area'], k) for k in AREAS}
        sem = _mede(pool, [c for c in cels if c[2] == 'sem'], AREAS[0])
    return com, sem

# ---------- candidatos ----------
ATUAL = dict(cap0=turnos.CAPANGA[0], cap1=turnos.CAPANGA[1], primeiro=turnos.CAPANGA_LIVRE, cheios=turnos.CAPANGA_CHEIOS,
             sem_area=turnos.LIMITE_SEM_AREA, cap2=turnos.LIMITE_CAPANGA_2, horda2=turnos.LIMITE_HORDA_2)

def candidatos():
    cap0 = [(a, b) for a in (1, 0.75, 0.5, 0.25) for b in (0.75, 0.5, 0.25, 0) if b <= a]   # (só capangas, com forte)
    cap1 = [(c, d) for c in (0.5, 0.25, 0) for d in (0.5, 0.25, 0) if d <= c]
    eixos = (cap0, cap1, (False, True), (8, 12, 99), ((3, 2), (6, 4), (99, 99)), (2, 4), (4, 8))
    return [dict(zip(ATUAL, v)) for v in product(*eixos)]

@contextmanager
def tabela(c):
    """Troca os globais do orçamento em turnos.py e desfaz na saída."""
    nomes = ('CAPANGA', 'CAPANGA_CHEIOS', 'LIMITE_SEM_AREA', 'LIMITE_CAPANGA_2', 'LIMITE_HORDA_2', 'CAPANGA_LIVRE')
    antes = {n: getattr(turnos, n) for n in nomes}
    turnos.CAPANGA = {0: c['cap0'], 1: c['cap1'], 2: (0, 0)}
    turnos.CAPANGA_CHEIOS, turnos.LIMITE_SEM_AREA = c['cheios'], c['sem_area']
    turnos.LIMITE_CAPANGA_2, turnos.LIMITE_HORDA_2 = c['cap2'], c['horda2']
    turnos.CAPANGA_LIVRE = c['primeiro']
    try: yield
    finally:
        for n, v in antes.items(): setattr(turnos, n, v)

def soma(cel):
    """Pontos da célula com a tabela ligada (chamar dentro de 'with tabela(c)'). None = fora do orçamento."""
    comp, t, modo = cel
    return turnos.pontos(t, inimigos(t, comp), area=modo == 'area')

def pontua(c, cels, juizo):
    """{célula: (pontos, dificuldade pedida, veredito)}; veredito: 'ok', 'seguro', 'ERRO' ou 'fora'.
    juizo[célula][dificuldade] = julga(vitória, dificuldade), já calculado."""
    out = {}
    with tabela(c):
        for cel in cels:
            s = soma(cel)
            if s is None: out[cel] = (None, None, 'fora')
            else:
                d = turnos.dificuldade(s); out[cel] = (s, d, juizo[cel][d])
    return out

def contagem(p):
    """(erro, fora do orçamento, um degrau mais fácil): a ordem de escolha."""
    v = [x[2] for x in p.values()]
    return v.count('ERRO'), v.count('fora'), v.count('seguro')

def mais_dificil(v, pedida): return v < turnos.FAIXAS[pedida][0]     # separa os dois tipos de 'ERRO' no relatório

def escreve(c):
    return (f"CAPANGA 0: {c['cap0']}, 1: {c['cap1']} | 1º não conta: {'sim' if c['primeiro'] else 'não'} | cheios {c['cheios']}"
            f" | sem Área {c['sem_area']} | cap2 {c['cap2']} | horda2 {c['horda2']}")

if __name__ == '__main__':
    T = Teste()
    assert REG['ataque_ref'] == 'V', "o herói de medida é o de hoje; não passe M nem P"
    cels = celulas()
    print(f"=== Pontos do capanga com dano automático (semente {SEMENTE}, {N} lutas por célula, {len(cels)} células) ===", flush=True)
    com, sem = mede()

    media = {k: sum(v.values()) / len(v) for k, v in com.items()}
    area = max(AREAS, key=media.get)
    for k in AREAS:
        print(f"  Área na Potência 1 a partir de {k} capangas: vitória média {media[k]:.2f}% ({len(com[k])} células){' <- fica' if k == area else ''}")
    vit = {**com[area], **sem}
    juizo = {cel: {d: julga(v, d) for d in PEDIDAS} for cel, v in vit.items()}

    # sanidade: a pontuação sem lutas, com os valores de hoje, dá o mesmo que pontos() dá sem nada trocado
    de_hoje = {(c, t, m): turnos.pontos(t, inimigos(t, c), area=m == 'area') for c, t, m in cels}
    hoje = pontua(ATUAL, cels, juizo)
    T.ok(all(hoje[k][0] == de_hoje[k] for k in cels), "com os valores de hoje, a pontuação daqui é igual à de pontos()")
    e, f, s = contagem(hoje)
    print(f"  tabela de hoje: {e} ERRO, {f} fora do orçamento, {s} um degrau mais fácil")

    todos = candidatos()
    nota = [contagem(pontua(c, cels, juizo)) for c in todos]
    ordem = sorted(range(len(todos)), key=lambda i: nota[i])
    print(f"\n=== Os 5 melhores de {len(todos)} candidatos (ERRO, fora, um degrau mais fácil) ===")
    for i in ordem[:5]: print(f"  {nota[i]} {escreve(todos[i])}")
    melhor = todos[ordem[0]]
    print(f"  empatados com o 1º: {sum(n == nota[ordem[0]] for n in nota)}; candidatos sem nenhum ERRO: {sum(n[0] == 0 for n in nota)}")
    print(f"\n  melhor: {melhor}")

    p = pontua(melhor, cels, juizo)
    print("\n=== Do melhor, por tipo de composição: na faixa / um degrau mais fácil / ERRO / fora do orçamento ===")
    for nome in TIPOS:
        v = [x[2] for (c, _, m), x in p.items() if tipo(c, m) == nome]
        print(f"  {nome:28s} {v.count('ok'):4d} / {v.count('seguro'):4d} / {v.count('ERRO'):4d} / {v.count('fora'):4d}  (de {len(v)})")
    print("=== Do melhor, por dificuldade pedida: na faixa / um degrau mais fácil / ERRO ===")
    for d in PEDIDAS:
        v = [x[2] for x in p.values() if x[1] == d]
        print(f"  {d:8s} {v.count('ok'):4d} / {v.count('seguro'):4d} / {v.count('ERRO'):4d}  (de {len(v)})")

    erros = [(k, x) for k, x in p.items() if x[2] == 'ERRO']
    print(f"\n=== Do melhor, as {len(erros)} células com ERRO ===")
    for (c, t, m), (pts_, d, _) in erros:
        v = vit[(c, t, m)]
        print(f"  Tier {t:2d} {'sem Área ' if m == 'sem' else ''}{descreve(c)}: {v:.1f}% (tabela: {d}, {pts_} pts; "
              f"{'mais difícil' if mais_dificil(v, d) else 'dois degraus ou mais fácil'})")
    T.ok(not erros, "o melhor candidato não tem célula com ERRO")
    T.ok(contagem(hoje)[0] == 0, "a tabela de hoje (a adotada em turnos.py) não tem célula com ERRO")
    T.fim()
