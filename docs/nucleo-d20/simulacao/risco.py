"""Risco declarado antes do dado e Determinação (tarefa 3c, rev. 23). Só vale nos testes que não são ataque nem
resistência a Controle; o motor das lutas (turnos.py) não muda.

Rodar de dentro de simulacao/:  python3 risco.py
"""
from base import grau, DANO, VIDA, DIF_NORMAL, personagem, Teste

RISCOS = ('controlado', 'arriscado', 'desesperado')
ALTOS = RISCOS[1:]
FC, F, CUSTO, S, CRIT = range(5)                 # a escada do risco alto; o controlado não usa CUSTO
NOMES = ('falha crítica', 'falha', 'com custo', 'sucesso', 'crítico')
DET_MAX = {'leve': 3, 'normal': 2, 'brutal': 1}  # linha "quanto a morte e a falha doem" da ficha de módulo

def grau_risco(total, dif, nat, risco):
    if risco not in ALTOS: return (FC, F, S, CRIT)[grau(total, dif, nat)]
    m = total - dif
    g = CRIT if m >= 10 else S if m >= 5 else CUSTO if m >= 0 else FC if m <= -10 else F
    if nat == 20: g = min(CRIT, g + 1)
    if nat == 1: g = max(FC, g - 1)
    return g

def determinacao(g, risco, det):
    """Gasta 1 ponto para subir um degrau. Devolve (grau, pontos que sobram)."""
    if risco in ALTOS and det > 0 and g < S: return g + 1, det - 1
    return g, det

def vale_esforco(risco):
    """risco=None é um ataque."""
    return risco is None or risco == 'controlado'

_GOLPES = {'arriscado': {FC: 1, F: 1}, 'desesperado': {FC: 2, F: 2, CUSTO: 1}}
def dano(g, risco, t):
    """Vida perdida, em Dano base do Tier t do desafio."""
    return _GOLPES.get(risco, {}).get(g, 0) * DANO[t]

def descanso_longo(det, maximo): return min(maximo, det + 1)

def distribuicao(bonus, dif, risco):
    """% de cada degrau (FC a CRIT), percorrendo as 20 faces."""
    d = [0] * 5
    for nat in range(1, 21): d[grau_risco(nat + bonus, dif, nat, risco)] += 5
    return d

def perda(bonus, dif, risco, t, det):
    """Perda de Vida esperada de um teste, em % da Vida cheia. O ponto só é gasto quando evita Vida ou custo."""
    soma = 0
    for g, p in enumerate(distribuicao(bonus, dif, risco)):
        novo_g, _ = determinacao(g, risco, det)
        soma += p / 100 * min(dano(g, risco, t), dano(novo_g, risco, t))
    return 100 * soma / (VIDA[t] + 4)

AJUSTES = (('Fácil', -5), ('Normal', 0), ('Difícil', 5), ('Extremo', 10))

if __name__ == '__main__':
    T = Teste()
    T.ok(distribuicao(4, 12, 'arriscado') == [5, 30, 25, 25, 15], "Normal no Tier 1: 40% limpo, 25% custo, 35% falha")
    T.ok(distribuicao(4, 12, 'controlado') == [5, 30, 0, 50, 15], "controlado não muda")
    T.ok(all(2 * DANO[t] < VIDA[t] + 4 for t in range(1, 11)), "um teste do próprio Tier nunca leva de Vida cheia a 0")
    somas, piora = True, False
    print("\nHerói típico, desafio do próprio Tier. Graus em % (FC/falha/custo/sucesso/crítico).")
    print("Vida = perda esperada por teste, em % da Vida cheia: sem Determinação / com 1 ponto.")
    for t in range(1, 11):
        bonus = personagem(t)['atk']
        for nome, aj in AJUSTES:
            dif = DIF_NORMAL[t] + aj
            linha = f"  T{t:<2} {nome:<8}"
            for risco in RISCOS:
                d = distribuicao(bonus, dif, risco); somas &= sum(d) == 100
                sem, com = perda(bonus, dif, risco, t, 0), perda(bonus, dif, risco, t, 1)
                piora |= com > sem
                linha += f" | {risco[:5]} {'/'.join(f'{x:.0f}' for x in d):<15}"
                if risco in ALTOS: linha += f" Vida {sem:4.1f}/{com:4.1f}"
            print(linha)
    print()
    T.ok(somas, "os graus somam 100% em todo Tier, ajuste e risco")
    T.ok(not piora, "com Determinação a perda de Vida nunca é maior")
    T.fim()
