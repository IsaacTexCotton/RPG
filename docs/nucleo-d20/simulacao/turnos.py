"""Motor de turnos da rev. 18 em diante: condições, Controle, cura, Esgotamento, bônus com teto.

Usa as tabelas e o personagem de base.py. Duelo 1 contra 1 (grupos entram na tarefa 3).
Ação = dicionário: {'tipo': 'atq'|'escudo'|'controle'|'cura'|'vida', 'P': Potência, ...}
"""
import math, random
from base import *

# Regras da tarefa 2 (valores calibrados em tarefa2.py; mudar aqui muda o núcleo).
CONDICOES = {            # nome: (Potência mínima, duração em turnos do alvo, efeitos)
    'Lento':        (1, 3, dict(atk=-2, dfn=-2)),
    'Desorientado': (2, 3, dict(desv=True)),
    'Preso':        (3, 3, dict(atk=-2, dfn=-3)),
    'Atordoado':    (5, 2, dict(dfn=-4, perde_acao=True)),
}
REG.update(
    cura_c=1/3,           # cura = ceil(cura_c x Dano base x Potência): rende o mesmo por ponto de energia em toda Potência
    teto_bonus=4,         # teto (e piso) da soma de bônus e penalidades circunstanciais por teste; o Truque fica de fora
    vida_por_energia=0.1, # 1 ponto de energia pago em Vida = ceil(Dano base x isto)
    precisao_bonus=2,     # bônus no acerto por aprimoramento Precisão
    precisao_custo=2,     # custo extra por aprimoramento Precisão
    esgotamento=True,     # Reserva em 0 = desvantagem
    dc_controle=lambda t, P: DIF_NORMAL[t] + P + 1,   # Dificuldade do Controle = Normal do Tier do conjurador + Potência + 1
)

def novo(t):
    c = personagem(t)
    c.update(cond={}, imune=set(), precisao=0, usos=set())
    return c

def efeito_cond(c):
    """Soma os efeitos das condições ativas de c."""
    e = dict(atk=0, dfn=0, desv=False, perde_acao=False)
    for nome in c['cond']:
        f = CONDICOES[nome][2]
        e['atk'] += f.get('atk', 0); e['dfn'] += f.get('dfn', 0)
        e['desv'] |= f.get('desv', False); e['perde_acao'] |= f.get('perde_acao', False)
    return e

def teto(x):
    t = REG['teto_bonus']
    return x if t is None else max(-t, min(t, x))

def rolar_ataque(me, ot, extra=0, truque=0, desv_extra=False, vant=False):
    """Um ataque: d20 + ataque + bônus circunstanciais (com teto) + Truque (fora do teto) contra a Defesa passiva base."""
    em, eo = efeito_cond(me), efeito_cond(ot)
    circ = teto(extra + em['atk'] - eo['dfn']) + truque  # eo['dfn'] é negativo: ajuda quem ataca
    desv = desv_extra or em['desv'] or (REG['esgotamento'] and me['en'] <= 0)
    n1, n2 = d20(), d20()
    if vant and not desv: nat = max(n1, n2)
    elif desv and not vant: nat = min(n1, n2)
    else: nat = n1
    return nat, grau(nat + me['atk'] + circ, ot['dfn'], nat)

def valor_cura(me, P):
    if REG.get('cura_modo') == 'mult': return golpe(me['base'], P)      # fórmula da rev. 17 (contraprova)
    return math.ceil(REG['cura_c'] * me['base'] * P - 1e-9)

def pagar(me, custo_en):
    """Paga energia; o que faltar sai da Vida (Esgotamento). Devolve False se não puder pagar."""
    falta = max(0, custo_en - max(0, me['en']))
    if falta:
        vida = math.ceil(me['base'] * REG['vida_por_energia']) * falta
        if me['hp'] - vida < 1: return False
        me['hp'] -= vida
    me['en'] = max(0, me['en'] - custo_en)
    return True

def executar(me, ot, a):
    tipo, P = a['tipo'], a.get('P', 0)
    if tipo in ('escudo', 'controle', 'cura') or P > 0:
        c = max(1, custo(P) + a.get('precisao', 0) * REG['precisao_custo'] + a.get('ajuste_custo', 0))
        uso = a.get('uso')
        if uso is not None:
            if uso in me['usos']: tipo, P, a, c = 'atq', 0, dict(tipo='atq', P=0), 0
            else: me['usos'].add(uso)
        if a.get('vida'):
            if not pagar(me, c): tipo, P, a = 'atq', 0, dict(tipo='atq', P=0)
        else:
            me['en'] -= c
        me['casts'] += 1
    if tipo == 'escudo':
        me['sh'] = math.ceil(golpe(me['base'], P) * REG['escudo_k'] - 1e-9)
    elif tipo == 'cura':
        me['hp'] = min(me['hpmax'], me['hp'] + valor_cura(me, P))
    elif tipo == 'controle':
        cond = a['cond']
        if cond in ot['imune'] or cond in ot['cond']: return
        dc = REG['dc_controle'](me['t'], P)
        nat = d20()
        sv = nat + (ot['dfn'] - 10)
        resiste = nat == 20 or (nat != 1 and sv >= dc)
        if not resiste: ot['cond'][cond] = CONDICOES[cond][1]
    else:
        nat, gr = rolar_ataque(me, ot, extra=a.get('precisao', 0) * REG['precisao_bonus'], truque=a.get('truque', 0))
        if gr >= 2:
            d = golpe(me['base'], P) * (2 if gr == 3 else 1)
            ab = min(ot['sh'], d); ot['sh'] -= ab; ot['hp'] -= d - ab
            if a.get('leve') and 'Lento' not in ot['imune']:      # efeito extra: condição leve, sem teste
                ot['cond'].setdefault('Lento', 1)

def turno(me, ot, pol):
    me['turns'] += 1
    if REG['escudo'] == 'expira': me['sh'] = 0
    acao = pol(me, ot)
    if not efeito_cond(me)['perde_acao']:
        executar(me, ot, acao)
    for nome in list(me['cond']):                         # fim do turno: conta a duração
        me['cond'][nome] -= 1
        if me['cond'][nome] <= 0: del me['cond'][nome]; me['imune'].add(nome)
    return ot['hp'] <= 0

def duelo2(a, b, pol_a, pol_b, max_rod=120):
    a, b = dict(a), dict(b)
    a['cond'], b['cond'] = dict(a['cond']), dict(b['cond'])
    a['imune'], b['imune'] = set(a['imune']), set(b['imune'])
    ordem = [(a, b, pol_a, 'a'), (b, a, pol_b, 'b')]
    if random.random() < .5: ordem.reverse()
    for r in range(1, max_rod + 1):
        for me, ot, pol, nome in ordem:
            if turno(me, ot, pol): return nome, r
    return None, max_rod

def vit2(t, pol_a, pol_b, n=6000, ajusta_a=None, ajusta_b=None):
    ga = ajusta_a or (lambda c: c); gb = ajusta_b or (lambda c: c)
    r = [duelo2(ga(novo(t)), gb(novo(t)), pol_a, pol_b)[0] for _ in range(n)]
    return 100 * sum(1 for x in r if x == 'a') / n

# ---------- políticas ----------
def atq_max(me, ot):
    """Habilidade mais forte enquanto sobrar ao menos 1 ponto (gastar o último é cair em Esgotamento)."""
    P = me['P']
    return dict(tipo='atq', P=P) if me['en'] - custo(P) >= 1 else dict(tipo='atq', P=0)

def pol_atq(me, ot): return atq_max(me, ot)

def faz_controle(cond, P, tentativas=1):
    """Tenta o Controle até 'tentativas' vezes seguidas (para ao pegar); depois ataca com a maior Potência."""
    def pol(me, ot):
        if (me['turns'] <= tentativas and cond not in ot['cond'] and cond not in ot['imune']
                and me['en'] - custo(P) >= 1):
            return dict(tipo='controle', P=P, cond=cond)
        return atq_max(me, ot)
    return pol

def faz_cura(P, quando):
    """Cura quando o que falta de Vida é pelo menos 'quando' x a cura; senão ataca."""
    def pol(me, ot):
        v = valor_cura(me, P)
        if me['hpmax'] - me['hp'] >= quando * v and me['en'] - custo(P) >= 1:
            return dict(tipo='cura', P=P)
        return atq_max(me, ot)
    return pol
