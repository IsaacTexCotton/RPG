"""Risco declarado antes do dado e Determinação (tarefa 3c, rev. 23). Só vale nos testes que não são ataque nem
resistência a Controle; o motor das lutas (turnos.py) não muda.

Rodar de dentro de simulacao/:  python3 risco.py
"""
from base import grau, DANO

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
