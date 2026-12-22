"""Base das simulações do núcleo d20 a partir da revisão 18.

Um módulo só, sem exec encadeado. As tabelas são as do nucleo-d20.md (copiadas aqui);
`confere_tabelas()` falha se a tabela do documento e a fórmula divergirem.
Os scripts antigos (audit.py, audit2.py, opt1.py...) ficam como estavam: medem a revisão 17.

Suposições do personagem típico (as mesmas da auditoria de 21/12/2026):
  Atributo + Perícia de ataque = 4 + evolução + Bônus de Tier; evolução = min(4, Tier-1)
  Defesa passiva = 13 + evolução + Bônus de Tier; Vigor 2 (Vida = tabela + 4)
  Reserva = 6 x Potência máxima + 4; custo da habilidade = 2 x Potência.
"""
import random, math, statistics

_bits = random.getrandbits
def d20():
    r = _bits(5)
    while r >= 20: r = _bits(5)
    return r + 1

def grau(total, dif, nat):
    g = 3 if total >= dif + 10 else 2 if total >= dif else 0 if total <= dif - 10 else 1
    if nat == 20: g = min(3, g + 1)
    if nat == 1: g = max(0, g - 1)
    return g            # 0 falha crítica, 1 falha, 2 sucesso, 3 crítico

DANO = {1: 5, 2: 6, 3: 7, 4: 9, 5: 12, 6: 17, 7: 24, 8: 33, 9: 46, 10: 65}
VIDA_REV17 = {1: 21, 2: 30, 3: 40, 4: 59, 5: 78, 6: 110, 7: 155, 8: 212, 9: 295, 10: 417}
VIDA = {1: 25, 2: 35, 3: 46, 4: 66, 5: 87, 6: 123, 7: 174, 8: 239, 9: 332, 10: 469}   # rev. 18
DIF_NORMAL = {1: 12, 2: 15, 3: 17, 4: 19, 5: 20, 6: 21, 7: 22, 8: 23, 9: 24, 10: 25}

def pmax(t): return min(5, t + 1)

def mult_rev17(P): return 1 + 0.25 * (P - 1)     # Potência 1 = x1,00 (igual ao básico)
def mult_rev18(P): return 1 + 0.25 * P           # Potência 1 = x1,25

# Regras ativas. Troque com `with regras(...)`.
REV18 = dict(mult=mult_rev18, escudo='expira', escudo_k=1.5, vida=VIDA)
REV17 = dict(mult=mult_rev17, escudo='fica', escudo_k=1.0, vida=VIDA_REV17)
REG = dict(REV18)

class regras:
    def __init__(self, **kw): self.kw = kw
    def __enter__(self): self.old = dict(REG); REG.update(self.kw)
    def __exit__(self, *a): REG.clear(); REG.update(self.old)

def mult(P): return REG['mult'](P)

_golpes = {}
def golpe(base, P):
    """Dano de um golpe: P=0 é o ataque básico (x1); P>=1 é habilidade. Arredonda para cima."""
    if P == 0: return base
    k = (REG['mult'], base, P)
    v = _golpes.get(k)
    if v is None: v = _golpes[k] = math.ceil(base * mult(P) - 1e-9)
    return v

def reserva(t): return 6 * pmax(t) + 4

def personagem(t):
    p = min(4, t - 1)
    P = pmax(t)
    return dict(t=t, base=DANO[t], P=P, hp=REG['vida'][t] + 4, hpmax=REG['vida'][t] + 4, en=reserva(t),
                atk=4 + p + (t - 1), dfn=13 + p + (t - 1), sh=0, casts=0, turns=0)

def custo(P): return 2 * P

# ---------- Políticas (decidem a ação do turno) ----------
def pol_basico(me, ot): return ('atq', 0)
def pol_max(me, ot):                       # usa a habilidade mais forte enquanto tiver energia
    return ('atq', me['P']) if me['en'] >= custo(me['P']) else ('atq', 0)
def pol_p1(me, ot):                        # só gasta com a habilidade de Potência 1
    return ('atq', 1) if me['en'] >= custo(1) else ('atq', 0)
def pol_melhor_disponivel(me, ot):         # gasta a maior Potência que a energia paga (usa a energia toda)
    for P in range(me['P'], 0, -1):
        if me['en'] >= custo(P): return ('atq', P)
    return ('atq', 0)
def pol_escudo_primeiro(me, ot):           # escudo todo turno enquanto tiver energia
    if REG['escudo'] == 'fica' and me['sh'] > 0: return pol_max(me, ot)   # regra antiga: só renova quando acaba
    return ('escudo', me['P']) if me['en'] >= custo(me['P']) else ('atq', 0)
def pol_escudo_alternado(me, ot):          # escudo, golpe forte, escudo, ...
    if me['turns'] % 2 == 0 and me['en'] >= custo(me['P']): return ('escudo', me['P'])
    return pol_max(me, ot)
def pol_escudo_se_ferido(me, ot):          # escudo só com menos de 60% da Vida
    if me['hp'] < 0.6 * me['hpmax'] and me['en'] >= custo(me['P']): return ('escudo', me['P'])
    return pol_max(me, ot)

def agir(me, ot, acao):
    """Executa uma ação de ataque ou escudo. Devolve True se o alvo caiu."""
    me['turns'] += 1
    if REG['escudo'] == 'expira': me['sh'] = 0      # o escudo some no início do próximo turno do dono
    tipo, P = acao
    if tipo == 'escudo':
        me['en'] -= custo(P); me['casts'] += 1
        me['sh'] = math.ceil(golpe(me['base'], P) * REG['escudo_k'] - 1e-9)
        return False
    if P > 0: me['en'] -= custo(P); me['casts'] += 1
    nat = d20()
    gr = grau(nat + me['atk'], ot['dfn'], nat)
    if gr >= 2:
        d = golpe(me['base'], P) * (2 if gr == 3 else 1)
        ab = min(ot['sh'], d); ot['sh'] -= ab; ot['hp'] -= d - ab
    return ot['hp'] <= 0

def duelo(a, b, pol_a, pol_b, max_rod=120):
    """Devolve (vencedor 'a'|'b'|None, rodadas). Iniciativa sorteada."""
    a, b = dict(a), dict(b)
    ordem = [(a, b, pol_a, 'a'), (b, a, pol_b, 'b')]
    if random.random() < .5: ordem.reverse()
    for r in range(1, max_rod + 1):
        for me, ot, pol, nome in ordem:
            if agir(me, ot, pol(me, ot)): return nome, r
    return None, max_rod

def vitoria(t, pol_a, pol_b, n=10000, tb=None):
    """% de vitórias de 'a' contra 'b', ambos do Tier t (empates contam como não vitória)."""
    rs = [duelo(personagem(t), personagem(t), pol_a, pol_b)[0] for _ in range(n)]
    return 100 * sum(1 for x in rs if x == 'a') / n

def confere_tabelas():
    """As tabelas do documento têm de bater com as fórmulas do núcleo:
    Dano = 20% por Tier até o 4 e 40% depois; Vida = 3,2 golpes da habilidade mais forte + 1."""
    for t in range(1, 11):
        b = max(1, round(5 * (1.2 ** (min(t, 4) - 1)) * (1.4 ** max(t - 4, 0))))
        assert b == DANO[t], ('Dano', t, b, DANO[t])
        v17 = round(3.2 * b * mult_rev17(pmax(t))) + 1
        v18 = round(3.2 * b * mult_rev18(pmax(t))) + 1
        assert v17 == VIDA_REV17[t], ('Vida rev17', t, v17, VIDA_REV17[t])
        assert v18 == VIDA[t], ('Vida rev18', t, v18, VIDA[t])
    return True

class Teste:
    """Coleta PASSA/FALHA e dá o código de saída."""
    def __init__(self): self.falhas = 0; self.total = 0
    def ok(self, condicao, texto):
        self.total += 1
        if not condicao: self.falhas += 1
        print(f"  [{'PASSA' if condicao else 'FALHA'}] {texto}")
    def fim(self):
        print(f"\n{self.total - self.falhas}/{self.total} critérios passam.")
        raise SystemExit(1 if self.falhas else 0)
