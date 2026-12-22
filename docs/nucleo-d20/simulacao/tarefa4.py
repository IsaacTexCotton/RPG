"""Tarefa 4 (8d no plano, rev. 24): descanso, itens e queda.
Desenho aprovado: docs/superpowers/specs/2026-12-22-d20-descanso-itens-design.md.

Passa ou falha (escritos antes de rodar):
  A. 1 luta Normal, sem item, cai na faixa Normal. As chances depois de 3, 4 e 6 lutas são só relatadas: o desenho
     não fixa um número para elas.
  C. O herói que ataca usa de 2 a 4 habilidades por luta, nas lutas Normais e Difíceis com um inimigo que não é
     capanga (o herói que não ataca é relatado; escolha do Isaac).
  F. Os dois lados com o mesmo grau: cada luta fica na faixa dos pontos.
  G. Herói atrás: no máximo 6% das lutas saem mais duras que a tabela.
  H. Um inimigo com poção: a luta fica na faixa dos pontos com +3.
  J. Com a proteção contra o tipo do golpe inimigo, a luta contra 1 padrão continua na faixa Normal (o efeito ajuda
     sem decidir). Escrito depois de um rascunho que mediu a mesma coisa.
Folga de 3 pontos, como no tarefa3.py; nos Tiers 2 e 3, F e H aceitam um degrau mais fácil (regra do núcleo).

Suposições:
- Herói de referência (ataque pelo Vigor), com a arma do atributo dele e a Perícia pedida. Grau 0 a 3 = nenhum, comum,
  raro, lendário. Arma e armadura do herói no mesmo grau.
- "Luta Normal" do ciclo = 1 criatura padrão do mesmo Tier. Um respiro antes da 2ª, da 3ª e da 4ª luta. Perder é parar.
- Os testes arriscados antes de cada luta são do próprio Tier, dificuldade Normal, com o ataque do personagem típico;
  a Determinação só é gasta quando evita Vida e não volta no respiro.
- Poção usada com menos de 40% da Vida, no lugar da Ação, pelo herói e pelos inimigos. A mochila não se reabastece.
- Nos inimigos equipados das partes F e G todos usam o mesmo grau (o mais alto conta).
- O herói que não ataca com habilidade bate com o golpe básico (capangas primeiro) e gasta a Reserva num só tipo de coisa.
- "Começo": no Tier 1 o herói tem 1 ponto de ataque e 1 de Defesa abaixo da referência; no Tier 7, a referência.
- Não medido: efeitos de item, consumíveis que não curam, último ato, sequelas acumuladas, arma e armadura de graus
  diferentes no herói, inimigos de graus diferentes entre si, Perícia e atributo como requisito.

Rodar de dentro de simulacao/:  python3 tarefa4.py [semente]
"""
import os, random, sys, zlib
from multiprocessing import Pool
from turnos import *
import risco as R
from tarefa3 import monta, descreve, julga, na_faixa

confere_tabelas()
SEMENTE = int(sys.argv[1]) if len(sys.argv) > 1 else 18
REG['ataque_ref'] = 'V'
TOL = 3
N = 3000          # ciclos ou lutas por célula
N_ATRAS = 1500
TIERS = tuple(range(1, 11))
MARCOS = (1, 3, 4, 6)
PADRAO = (('padrao', 0, 1),)
CHEFE = (('chefe', 0, 1),)
ELITE = (('elite', 0, 1),)
DOIS_1AB = (('padrao', 1, 2),)
COM_CAPANGAS = (('padrao', 0, 1), ('capanga', 0, 2))
ELITE_CAPANGAS = (('elite', 1, 1), ('capanga', 0, 2))
CINCO_1AB = (('padrao', 0, 1), ('capanga', 1, 5))
SEM_ITEM = (0, 0, 0, 0, 0)                 # herói: (arma, armadura, poções, déficit de ataque, déficit de Defesa)
def par(g, pocoes=0, deficit=(0, 0)): return (g, g, pocoes) + deficit

TIPO = 'fogo'                              # o tipo de todo golpe inimigo na parte J (nome de exemplo)

def ficha_heroi(t, h):
    arma, armadura, pocoes, da, dd, *protege = h    # 6º item opcional: tipo de dano protegido
    return equipar(heroi_ref(t, da, dd), arma, armadura, pocoes, protege)

def inimigos(t, comp, grau=0, pocoes=0):
    """grau: 0 a 3 para todos, ou 'tabela' (grau_inimigo). pocoes: quantos inimigos que não são capanga levam 1."""
    lista = monta(t, comp)
    for i, c in enumerate(lista):
        g = grau_inimigo(c['t'], c['papel']) if grau == 'tabela' else grau
        leva = 1 if pocoes > 0 and c['papel'] != 'capanga' else 0
        pocoes -= leva
        c = equipar(c, g, g, leva)
        c['tipo_dano'] = TIPO
        if leva: c['pol'] = com_pocao(c.get('pol', atq_max))
        lista[i] = c
    return lista

# ---------- heróis que não atacam com habilidade (relatados) ----------
def basico(me, vivos): return heroi_grupo(dict(me, en=0), vivos)      # sem Reserva: golpe básico na maior ameaça

def so_defesa(me, vivos):
    if me['turns'] % 2 == 1 and me['en'] - custo(me['P']) >= 1: return dict(tipo='escudo', P=me['P'], alvo=0)
    return basico(me, vivos)

def so_cura(me, vivos):
    if me['hpmax'] - me['hp'] >= valor_cura(me, me['P']) and me['en'] - custo(me['P']) >= 1:
        return dict(tipo='cura', P=me['P'], alvo=0)
    return basico(me, vivos)

def so_controle(me, vivos):
    alvos = [i for i, c in enumerate(vivos) if c.get('papel') != 'capanga']
    if alvos and len(alvos) == len(vivos):                          # primeiro derruba os capangas
        i = max(alvos, key=lambda i: (vivos[i].get('acoes', 1), vivos[i]['hpmax']))
        for cond in ('Atordoado', 'Preso', 'Desorientado', 'Lento'):
            P = CONDICOES[cond][0]
            if (P <= me['P'] and cond not in vivos[i]['cond'] and cond not in vivos[i]['imune']
                    and me['en'] - custo(P) >= 1):
                return dict(tipo='controle', P=P, cond=cond, alvo=i)
    return basico(me, vivos)

POLS = {'ataca': heroi_grupo, 'defesa': so_defesa, 'cura': so_cura, 'controle': so_controle}

# ---------- um ciclo entre descansos longos ----------
def ciclo(t, heroi, lista, testes=0, det=2):
    """Luta até 6 vezes seguidas. Devolve quantas lutas o herói venceu antes de cair."""
    h = dict(heroi)
    pol = com_pocao(heroi_grupo)
    bonus, dif = personagem(t)['atk'], DIF_NORMAL[t]
    for i in range(max(MARCOS)):
        if 0 < i <= RESPIROS: respiro(h, heroi)
        for _ in range(testes):
            nat = d20(); g = R.grau_risco(nat + bonus, dif, nat, 'arriscado')
            subiu, sobra = R.determinacao(g, 'arriscado', det)
            if R.dano(subiu, 'arriscado', t) < R.dano(g, 'arriscado', t): g, det = subiu, sobra
            h['hp'] -= R.dano(g, 'arriscado', t)
            if h['hp'] <= 0: return i
        h.update(cond={}, imune=set(), usos=set(), sh=0, turns=0, casts=0, esforco_usado=False)
        if not luta(h, lista, pol, copia=False)[0]: return i
    return max(MARCOS)

def _job(args):
    chave, semente = args
    random.seed(semente)
    if chave[0] == 'ciclo':                 # ('ciclo', t, comp, herói, grau dos inimigos, testes, Determinação)
        _, t, comp, h, grau, testes, det = chave
        heroi, lista = ficha_heroi(t, h), inimigos(t, comp, grau)
        venceu = [ciclo(t, heroi, lista, testes, det) for _ in range(N)]
        return tuple(100 * sum(1 for v in venceu if v >= m) / N for m in MARCOS)
    _, t, comp, h, grau, pocoes, modo, n = chave   # 'luta': (% de vitória, habilidades por luta)
    heroi, lista = ficha_heroi(t, h), inimigos(t, comp, grau, pocoes)
    pol = com_pocao(POLS[modo])
    vitorias = usos = 0
    for _ in range(n):
        eu = dict(heroi)
        vitorias += luta(eu, lista, pol, copia=False)[0]
        usos += eu['casts']
    return 100 * vitorias / n, usos / n

def medir(chaves):
    chaves = list(dict.fromkeys(chaves))
    jobs = [(c, zlib.crc32(repr((SEMENTE, c)).encode())) for c in chaves]
    with Pool(os.cpu_count() or 1) as p: res = p.map(_job, jobs, chunksize=1)
    return dict(zip(chaves, res))

def ciclos(t, h=SEM_ITEM, grau=0, testes=0, det=2, comp=PADRAO): return ('ciclo', t, comp, h, grau, testes, det)
def uma(t, comp, h=SEM_ITEM, grau=0, pocoes=0, modo='ataca', n=N): return ('luta', t, comp, h, grau, pocoes, modo, n)

def valida(t, comp): return all(1 <= t - a <= 10 for _, a, _ in comp)
def faixa_dos_pontos(t, comp, **kw):
    return dificuldade(pontos(t, [(p, t - a) for p, a, n in comp for _ in range(n)], **kw))
def cabe(v, nome, t):
    j = julga(v, nome)
    return j == 'ok' or (t in (2, 3) and j == 'seguro')
def mais_dura(v, nome): return nome != 'Mortal' and v < FAIXAS[nome][0] - TOL

def intervalo(xs): return f"{min(xs):.0f}% a {max(xs):.0f}%"
def linha(rotulo, xs): print(f"  {rotulo:34s}" + " ".join(f"{x:5.1f}" for x in xs))
CABECALHO = "  " + " " * 34 + " ".join(f"{'T' + str(t):>5}" for t in TIERS)

def main():
    T = Teste()
    print(f"Semente {SEMENTE}, {N} casos por célula.")

    # ---------------------------------------------------------------- A) lutas por descanso, sem item
    print("\n=== A) De pé depois de N lutas Normais, sem item ===")
    res = medir([ciclos(t, testes=k) for t in TIERS for k in (0, 2)])
    print(CABECALHO)
    for k in (0, 2):
        for i, m in enumerate(MARCOS):
            linha(f"{m} luta(s), {k} testes antes de cada", [res[ciclos(t, testes=k)][i] for t in TIERS])
    um = [res[ciclos(t)][0] for t in TIERS]
    T.ok(all(na_faixa(v, 'Normal') for v in um), f"1 luta Normal fica na faixa Normal em todos os Tiers ({intervalo(um)})")

    print("\n=== B) Determinação no começo do ciclo: 4 lutas, 2 testes arriscados antes de cada ===")
    res = medir([ciclos(t, testes=2, det=d) for t in TIERS for d in (2, 1, 0)])
    print(CABECALHO)
    for d in (2, 1, 0): linha(f"Determinação {d}", [res[ciclos(t, testes=2, det=d)][2] for t in TIERS])

    # ---------------------------------------------------------------- C) Reserva: habilidades por luta
    print("\n=== C) Habilidades por luta (herói que ataca) ===")
    CENAS = (PADRAO, CHEFE, ELITE, DOIS_1AB, COM_CAPANGAS, ELITE_CAPANGAS)
    res = medir([uma(t, c) for c in CENAS for t in TIERS if valida(t, c)])
    print(CABECALHO)
    usos = []
    for c in CENAS:
        xs = {t: res[uma(t, c)][1] for t in TIERS if valida(t, c)}
        usos += xs.values()
        print(f"  {descreve(c):34s}" + " ".join(f"{xs[t]:5.1f}" if t in xs else "    -" for t in TIERS))
    T.ok(min(usos) >= 2 and max(usos) <= 4, f"o herói que ataca usa 2 a 4 habilidades por luta ({min(usos):.1f} a {max(usos):.1f})")

    print("\n--- Herói que não usa habilidade de ataque: relatado, sem passa ou falha ---")
    modos = ('defesa', 'cura', 'controle')
    CENAS_R = (PADRAO, CHEFE, COM_CAPANGAS)
    res = medir([uma(t, c, modo=m) for m in modos for c in CENAS_R for t in TIERS])
    for i, rotulo in ((0, "% de vitória"), (1, "habilidades por luta")):
        print(f"  {rotulo}\n" + CABECALHO)
        for m in modos:
            for c in CENAS_R: linha(f"só {m}: {descreve(c)}", [res[uma(t, c, modo=m)][i] for t in TIERS])

    # ---------------------------------------------------------------- D) itens no ciclo de 4 lutas
    print("\n=== D) De pé depois de 4 lutas contra 1 padrão: itens (relatado) ===")
    linhas = [(f"só o herói com par {GRAUS[g]}", lambda t, g=g: ciclos(t, par(g))) for g in (1, 2, 3)]
    linhas += [(f"sem arma e armadura, {n} poção(ões)", lambda t, n=n: ciclos(t, (0, 0, n, 0, 0))) for n in (1, 2, 3)]
    linhas += [("dois lados, par do padrão do Tier", lambda t: ciclos(t, par(grau_padrao(t)), grau_padrao(t))),
               ("idem, herói com 1 poção", lambda t: ciclos(t, par(grau_padrao(t), 1), grau_padrao(t))),
               ("inimigo com par, herói sem item", lambda t: ciclos(t, SEM_ITEM, grau_padrao(t)))]
    res = medir([f(t) for _, f in linhas for t in TIERS])
    print(CABECALHO)
    for rotulo, f in linhas: linha(rotulo, [res[f(t)][2] for t in TIERS])

    # ---------------------------------------------------------------- E) começo do herói
    print("\n=== E) Começo do herói contra 1 padrão equipado: 1ª luta / 4 lutas (relatado) ===")
    for t, deficit in ((1, (1, 1)), (7, (0, 0))):
        g = grau_padrao(t)
        casos = (("nada", (0, 0, 0) + deficit), ("par", par(g, 0, deficit)), ("par + 1 poção", par(g, 1, deficit)))
        res = medir([ciclos(t, h, g) for _, h in casos])
        print(f"  Tier {t}: " + " | ".join(f"{nome} {res[ciclos(t, h, g)][0]:.0f}% / {res[ciclos(t, h, g)][2]:.0f}%" for nome, h in casos))

    # ---------------------------------------------------------------- F) mesmo grau dos dois lados
    print("\n=== F) Mesmo grau dos dois lados, 1 luta (entre parênteses, sem item) ===")
    GRUPOS = (PADRAO, CHEFE, DOIS_1AB, COM_CAPANGAS, ELITE_CAPANGAS, CINCO_1AB)
    res = medir([uma(t, c, par(g), g) for c in GRUPOS for t in TIERS for g in (0, 1, 2, 3) if valida(t, c)])
    fora = []; total = 0
    for c in GRUPOS:
        for g in (1, 2, 3):
            xs = {t: res[uma(t, c, par(g), g)][0] for t in TIERS if valida(t, c)}
            for t, v in xs.items():
                total += 1
                if not cabe(v, faixa_dos_pontos(t, c), t):
                    fora.append((t, c, g, v, res[uma(t, c, par(0), 0)][0], faixa_dos_pontos(t, c)))
            print(f"  {descreve(c):30s} {GRAUS[g]:9s}" + " ".join(f"{xs[t]:5.1f}" if t in xs else "    -" for t in TIERS))
    for t, c, g, v, base, nome in fora: print(f"  FORA: T{t} {descreve(c)}, {GRAUS[g]}: {v:.1f}% (sem item {base:.1f}%; tabela: {nome})")
    T.ok(not fora, f"mesmo grau dos dois lados mantém a faixa: {total - len(fora)} de {total} lutas")

    # ---------------------------------------------------------------- G) herói atrás
    print("\n=== G) Herói atrás: inimigos com equipamento melhor, pontos somados ===")
    DOZE = (PADRAO, CHEFE, DOIS_1AB, COM_CAPANGAS, (('elite', 1, 1), ('capanga', 0, 1)), ELITE_CAPANGAS,
            (('padrao', 1, 1), ('capanga', 0, 3), ('capanga', 1, 2)), CINCO_1AB, (('padrao', 1, 1),),
            (('capanga', 0, 3),), (('capanga', 0, 6),), (('elite', 1, 1),))
    PARES = ((1, 0), (2, 0), (3, 0), (2, 1), (3, 1), (3, 2))       # (grau dos inimigos, grau do herói)
    grupos = (("Tiers 4 a 10", tuple(range(4, 11)), PARES), ("Tiers 1 a 3", (1, 2, 3), ((1, 0),)))
    for rotulo, tiers, pares in grupos:
        casos = [(t, c, gi, gh) for c in DOZE for t in tiers for gi, gh in pares if valida(t, c)]
        res = medir([uma(t, c, par(gh), gi, n=N_ATRAS) for t, c, gi, gh in casos])
        conta = {'ok': 0, 'seguro': 0, 'ERRO': 0}; duras = []
        for t, c, gi, gh in casos:
            v = res[uma(t, c, par(gh), gi, n=N_ATRAS)][0]
            nome = faixa_dos_pontos(t, c, atras=graus_atras((gi,), gh, gh))
            conta[julga(v, nome)] += 1
            if mais_dura(v, nome): duras.append((t, c, gi, gh, v, nome))
        for t, c, gi, gh, v, nome in duras:
            print(f"  mais dura: T{t} {descreve(c)}, inimigo {GRAUS[gi]} x herói {GRAUS[gh]}: {v:.1f}% (tabela: {nome})")
        print(f"  {rotulo}: na faixa {conta['ok']}, um degrau mais fácil {conta['seguro']}, outras {conta['ERRO']} (de {len(casos)})")
        T.ok(len(duras) <= 0.06 * len(casos),
             f"herói atrás, {rotulo}: {len(duras)} de {len(casos)} lutas mais duras que a tabela ({100 * len(duras) / len(casos):.1f}%; limite 6%)")

    # ---------------------------------------------------------------- H) inimigo com poção
    print("\n=== H) 1 inimigo com poção de cura (+3 pontos), 1 luta ===")
    COM_P = (PADRAO, CHEFE, ELITE, COM_CAPANGAS)
    res = medir([uma(t, c, pocoes=p) for c in COM_P for t in TIERS for p in (0, 1)])
    print(CABECALHO)
    fora = []
    for c in COM_P:
        for p in (0, 1): linha(f"{descreve(c)}, {p} poção", [res[uma(t, c, pocoes=p)][0] for t in TIERS])
        for t in TIERS:
            v, nome = res[uma(t, c, pocoes=1)][0], faixa_dos_pontos(t, c, pocoes=1)
            if not cabe(v, nome, t): fora.append((t, c, v, nome))
    for t, c, v, nome in fora: print(f"  FORA: T{t} {descreve(c)}: {v:.1f}% (tabela com +3: {nome})")
    T.ok(not fora, f"um inimigo com poção cai na faixa dos pontos com +3: {len(COM_P) * len(TIERS) - len(fora)} de {len(COM_P) * len(TIERS)} lutas")
    res = medir([uma(t, DOIS_1AB, pocoes=2) for t in TIERS if t >= 2])
    xs = {t: res[uma(t, DOIS_1AB, pocoes=2)][0] for t in TIERS if t >= 2}
    print("  relatado, 2 padrões 1 abaixo, os dois com poção (+6): "
          + " ".join(f"T{t}:{v:.0f}% ({faixa_dos_pontos(t, DOIS_1AB, pocoes=2)})" for t, v in xs.items()))

    # ---------------------------------------------------------------- J) proteção contra um tipo
    print(f"\n=== J) Efeito de proteção (+{PROTECAO} de Defesa), todos os golpes do inimigo do tipo (o melhor caso) ===")
    CENAS_J = (PADRAO, CHEFE, COM_CAPANGAS)
    res = medir([uma(t, c, h, g) for c in CENAS_J for t in TIERS for g in (2, 3) for h in (par(g), par(g) + (TIPO,))])
    print(CABECALHO)
    for c in CENAS_J:
        for g in (2, 3):
            linha(f"{descreve(c)}, {GRAUS[g]}", [res[uma(t, c, par(g), g)][0] for t in TIERS])
            linha("  idem, com a proteção", [res[uma(t, c, par(g) + (TIPO,), g)][0] for t in TIERS])
    xs = [res[uma(t, PADRAO, par(g) + (TIPO,), g)][0] for t in TIERS for g in (2, 3)]
    T.ok(all(na_faixa(v, 'Normal') for v in xs), f"com a proteção, 1 padrão continua na faixa Normal ({intervalo(xs)})")

    # ---------------------------------------------------------------- I) última chance
    print("\n=== I) Última chance, conta exata: % morte / permanente / passageira / sem sequela ===")
    for nome, bonus in (("sem atributo nem perícia", lambda t: t - 1),
                        ("típico", lambda t: personagem(t)['atk']),
                        ("no teto", lambda t: 2 * teto_ap(t) + t - 1)):
        d = [ultima_chance(bonus(t), t) for t in TIERS]
        print(f"  {nome:26s}" + " | ".join(
            f"{('morte', 'permanente', 'passageira', 'sem sequela')[i]} {min(x[i] for x in d)} a {max(x[i] for x in d)}" for i in range(4)))

    T.fim()

if __name__ == '__main__': main()
