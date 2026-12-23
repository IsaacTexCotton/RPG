"""Motor de turnos da rev. 18 em diante: condições, Controle, cura, Esgotamento, bônus com teto.

Usa as tabelas e o personagem de base.py. Duelo 1 contra 1 (grupos entram na tarefa 3).
Ação = dicionário: {'tipo': 'atq'|'escudo'|'controle'|'cura'|'vida', 'P': Potência, ...}
"""
import math, random, statistics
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

_SEM_COND = dict(atk=0, dfn=0, desv=False, perde_acao=False)
def efeito_cond(c):
    """Soma os efeitos das condições ativas de c."""
    if not c['cond']: return _SEM_COND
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
    arm = ot.get('armadura', 0)                          # rev. 24: Defesa da armadura, dentro do teto de bônus
    if 'protege' in ot and me.get('tipo_dano') in ot['protege']: arm += PROTECAO   # rev. 24: efeito contra um tipo
    if me['cond'] or ot['cond']:
        em, eo = efeito_cond(me), efeito_cond(ot)
        circ = teto(extra + em['atk'] - eo['dfn'] - arm) + truque  # eo['dfn'] é negativo: ajuda quem ataca
        desv = desv_extra or em['desv'] or (REG['esgotamento'] and me['en'] <= 0)
    else:
        circ = (teto(extra - arm) if extra or arm else 0) + truque
        desv = desv_extra or (REG['esgotamento'] and me['en'] <= 0)
    if ot['t'] - me['t'] >= 2: desv = True               # regra de diferença de Tier (só em grupo: no duelo os Tiers são iguais)
    if me.get('desv_sempre'): desv = True                # capanga: ataca sempre com desvantagem (tarefa 3)
    n1, n2 = d20(), d20()
    if vant and not desv: nat = max(n1, n2)
    elif desv and not vant: nat = min(n1, n2)
    else: nat = n1
    total = nat + me['atk'] + circ
    g = grau(total, ot['dfn'], nat)
    # Esforço (rev. 22, bônus fixo escolhido pelo Isaac em 22/12/2026): 1 vez por luta, depois de ver um ataque que falhou,
    # soma o Esforço (Presença - 2: +1, +2 ou +3), fora do teto de bônus. Política das simulações: usa na primeira falha
    # que o bônus vira acerto, e nunca num 1 natural.
    if g < 2 and nat != 1 and me.get('esforco', 0) > 0 and not me.get('esforco_usado') and ot['dfn'] - total <= me['esforco']:
        me['esforco_usado'] = True; total += me['esforco']; g = grau(total, ot['dfn'], nat)
    return nat, g

def dano_dif(me, ot, d):
    """Regra de diferença de Tier: com 2 Tiers a menos, o dano cai pela metade (para cima, mínimo 1)."""
    return max(1, math.ceil(d / 2 - 1e-9)) if ot['t'] - me['t'] == 2 else d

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
    if tipo == 'nada': return                             # ação extra de chefe sem uso (tarefa 3)
    if tipo == 'pocao':                                   # rev. 24: gasta a Ação e a poção; não é habilidade
        me['pocoes'] -= 1
        me['hp'] = min(me['hpmax'], me['hp'] + math.ceil(POCAO_CURA * me['hpmax'] - 1e-9))
        return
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
        dif = ot['t'] - me['t']
        if dif >= 3: return                                # diferença de 3 Tiers ou mais: o Controle falha sozinho
        nat = max(d20(), d20()) if dif == 2 else d20()     # diferença de 2: o alvo resiste com vantagem
        sv = nat + (ot['dfn'] - 10)
        resiste = nat == 20 or (nat != 1 and sv >= dc)
        if not resiste: ot['cond'][cond] = CONDICOES[cond][1]
    else:
        nat, gr = rolar_ataque(me, ot, extra=a.get('precisao', 0) * REG['precisao_bonus'], truque=a.get('truque', 0))
        if gr >= 2 and ot['t'] - me['t'] < 3:              # diferença de 3 Tiers ou mais: o ataque não causa dano
            d = dano_dif(me, ot, golpe(me['base'] + me.get('arma', 0) + me.get('forca', 0), P) * (2 if gr == 3 else 1))
            ab = min(ot['sh'], d); ot['sh'] -= ab; ot['hp'] -= d - ab
            if a.get('leve') and 'Lento' not in ot['imune']:      # efeito extra: condição leve, sem teste
                ot['cond'].setdefault('Lento', 1)

def turno(me, ot, pol):
    me['turns'] += 1
    if REG['escudo'] == 'expira': me['sh'] = 0
    acao = pol(me, ot)
    if not me['cond']:
        executar(me, ot, acao)
        return ot['hp'] <= 0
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
    a['usos'], b['usos'] = set(a['usos']), set(b['usos'])
    ordem = [(a, b, pol_a, 'a'), (b, a, pol_b, 'b')]
    if random.random() < .5: ordem.reverse()
    for r in range(1, max_rod + 1):
        for me, ot, pol, nome in ordem:
            if turno(me, ot, pol): return nome, r
    return None, max_rod

def vit2(t, pol_a, pol_b, n=6000, ajusta_a=None, ajusta_b=None):
    ga = ajusta_a or (lambda c: c); gb = ajusta_b or (lambda c: c)
    a, b = ga(novo(t)), gb(novo(t))
    r = [duelo2(a, b, pol_a, pol_b)[0] for _ in range(n)]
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

# ======================================================================================================
# Luta em grupo (tarefa 3): 1 herói contra vários inimigos. Nada acima desta linha mudou; duelo2 e vit2
# continuam iguais (tarefa1.py e tarefa2.py provam).
#
# Suposições do motor de grupo:
#  - Iniciativa: o herói rola sozinho e cada papel de inimigo rola uma vez (os do mesmo papel agem juntos).
#    Com Agilidade igual, a ordem entre o herói e os grupos é sorteada por igual.
#  - Ação extra do chefe: um turno a mais no fim de cada rodada. Esse turno extra não conta a duração das
#    condições (só o turno principal conta) e o Atordoado tira só a Ação do turno principal.
#  - Área: uma rolagem de ataque por alvo, metade do dano (para cima), custo +1. O crítico dobra a metade.
#  - Capanga: cai com qualquer acerto (Vida 1), não tem Reserva e só faz o ataque básico.
#  - Os inimigos atacam sempre o herói, com a política que receberem (padrão: atq_max).
#  - Dano automático (8d2, ligado por padrão): no fim do turno principal do herói cai 1 capanga, sem rolagem nem custo
#    (capanga_que_cai); herói que perdeu a Ação não derruba.
# ======================================================================================================

REG.update(dano_automatico=True, area_capangas=2)    # area_capangas: capangas (sem o que vai cair) para valer a Área

def capanga_que_cai(me, vivos):
    """Dano automático (8d2): o capanga vivo de Tier mais alto que está menos de 3 Tiers acima do herói, ou None
    (também None se a regra estiver desligada). Só vale quem tem ficha de capanga, não a criatura padrão 2 Tiers abaixo."""
    if not REG['dano_automatico']: return None
    podem = (c for c in vivos if c['hp'] > 0 and c.get('papel') == 'capanga' and c['t'] - me['t'] < 3)
    return max(podem, key=lambda c: c['t'], default=None)

def miras(me, vivos):
    """Índices em que o herói mira: todos, menos o capanga que já vai cair, se há outro inimigo vivo."""
    cai = capanga_que_cai(me, vivos)
    return [i for i, c in enumerate(vivos) if c is not cai or len(vivos) == 1]

def area(me, alvos, P, extra_custo=0):
    """Ataque em Área: paga custo(P) + 1 e rola contra cada alvo vivo. Devolve quantos caíram."""
    me['en'] -= max(1, custo(P) + 1 + extra_custo); me['casts'] += 1
    caidos = 0
    for ot in alvos:
        if ot['hp'] <= 0: continue
        nat, gr = rolar_ataque(me, ot)
        if gr >= 2 and ot['t'] - me['t'] < 3:
            d = dano_dif(me, ot, math.ceil(golpe(me['base'] + me.get('arma', 0) + me.get('forca', 0), P) / 2 - 1e-9) * (2 if gr == 3 else 1))
            ab = min(ot['sh'], d); ot['sh'] -= ab; ot['hp'] -= d - ab
            caidos += ot['hp'] <= 0
    return caidos

def turno_grupo(me, alvo, pol, inimigos=None, principal=True):
    """Um turno. Herói: pol(me, inimigos_vivos) devolve a ação com 'alvo' (índice na lista de vivos) ou 'area'.
    Inimigo: pol(me, heroi) como no duelo. Turno extra de chefe: principal=False."""
    if principal:
        me['turns'] += 1
        if REG['escudo'] == 'expira': me['sh'] = 0
    perde = efeito_cond(me)['perde_acao'] and (principal or REG.get('atordoado_tira_extra', False))
    if inimigos is not None:                          # turno do herói
        vivos = [c for c in inimigos if c['hp'] > 0]
        if vivos and not perde:
            a = pol(me, vivos)
            if a.get('area'):
                area(me, vivos, a.get('P', 0), a.get('ajuste_custo', 0))
            else:
                executar(me, vivos[a.get('alvo', 0)], a)
            if principal:                             # dano automático (8d2): no fim do turno do herói
                cai = capanga_que_cai(me, inimigos)
                if cai: cai['hp'] = 0
    elif not perde:
        executar(me, alvo, pol(me, alvo))
    if principal:
        for nome in list(me['cond']):
            me['cond'][nome] -= 1
            if me['cond'][nome] <= 0: del me['cond'][nome]; me['imune'].add(nome)

def luta(heroi, inimigos, pol_h, pol_i=None, max_rod=200, copia=True):
    """1 herói contra a lista de inimigos. Devolve (herói venceu?, rodadas, fração da Vida do herói que sobrou).
    pol_i: política de todos os inimigos, ou None para usar a de cada um (chave 'pol', padrão atq_max).
    copia=False: a própria ficha do herói é alterada, para a Vida e a Reserva passarem à luta seguinte (tarefa 4)."""
    h = dict(heroi) if copia else heroi; h['cond'] = dict(h['cond']); h['imune'] = set(h['imune']); h['usos'] = set(h['usos'])
    ins = []
    for c in inimigos:
        c = dict(c); c['cond'] = dict(c['cond']); c['imune'] = set(c['imune']); c['usos'] = set(c['usos'])
        ins.append(c)
    grupos = {}
    for c in ins: grupos.setdefault(c.get('papel', 'padrao'), []).append(c)
    ordem = [('h', None)] + [('g', g) for g in grupos.values()]
    random.shuffle(ordem)
    if REG.get('iniciativa_agi') and 'agi' in h and all('agi' in g[0] for g in grupos.values()):
        # rev. 22: iniciativa = d20 + Agilidade, uma rolagem para o herói e uma por papel; empate vai para mais Agilidade
        agi = lambda q: h['agi'] if q[0] == 'h' else q[1][0]['agi']
        ordem.sort(key=lambda q: (d20() + agi(q), agi(q), random.random()), reverse=True)
    extras = [c for c in ins if c.get('acoes', 1) > 1]
    for r in range(1, max_rod + 1):
        for quem, g in ordem:
            if quem == 'h':
                turno_grupo(h, None, pol_h, inimigos=ins)
                if all(c['hp'] <= 0 for c in ins): return True, r, h['hp'] / h['hpmax']
            else:
                for c in g:
                    if c['hp'] > 0:
                        turno_grupo(c, h, pol_i or c.get('pol', atq_max))
                        if h['hp'] <= 0: return False, r, 0.0
        for c in extras:                                # ações extras do chefe, no fim da rodada
            for _ in range(c['acoes'] - 1):
                if c['hp'] > 0:
                    turno_grupo(c, h, c.get('pol_extra') or pol_i or c.get('pol', atq_max), principal=False)
                    if h['hp'] <= 0: return False, r, 0.0
    return False, max_rod, h['hp'] / h['hpmax']

# ---------- política do herói em grupo ----------
def heroi_grupo(me, vivos):
    """Política sensata do herói sozinho:
    - se o único inimigo vivo é o capanga que vai cair de graça: só o ataque básico;
    - REG['area_capangas'] ou mais capangas vivos, sem contar o que vai cair de graça: Área na Potência 1 (o capanga cai
      com qualquer acerto);
    - 3 ou mais inimigos vivos, sem contar o que vai cair de graça: Área na Potência máxima;
    - senão: habilidade mais forte no inimigo cuja ameaça (golpe forte dele, cortado pela regra de diferença de Tier)
      o golpe do herói mais reduz: ameaça x a fração da Vida restante que um golpe tira (no máximo 1).
    Nunca gasta o último ponto de energia."""
    cai = capanga_que_cai(me, vivos) is not None
    if cai and len(vivos) == 1: return dict(tipo='atq', P=0, alvo=0)
    capangas = sum(1 for c in vivos if c.get('papel') == 'capanga') - cai
    if capangas >= REG['area_capangas'] and me['en'] - (custo(1) + 1) >= 1: return dict(area=True, P=1)
    if len(vivos) - cai >= 3 and me['en'] - (custo(me['P']) + 1) >= 1: return dict(area=True, P=me['P'])
    def ameaca(c):
        dif = me['t'] - c['t']
        f = 0 if dif >= 3 else 0.25 if dif == 2 else 1
        meu = golpe(me['base'] + me.get('arma', 0) + me.get('forca', 0), me['P'] if me['en'] - custo(me['P']) >= 1 else 0)
        meu = max(1, math.ceil(meu / 2)) if c['t'] - me['t'] == 2 else meu
        arma = c.get('arma', 0)
        forte = c['base'] + arma if c.get('papel') == 'capanga' else golpe(c['base'] + arma, c['P'])
        return f * forte * c.get('acoes', 1) * min(1.0, meu / max(1, c['hp']))
    alvo = max(miras(me, vivos), key=lambda i: ameaca(vivos[i]))
    a = atq_max(me, vivos[alvo]); a['alvo'] = alvo
    return a

def heroi_sem_area(me, vivos):
    """Rev. 22 (revisão de 22/12): herói sem habilidade em Área. Mira como heroi_grupo; num capanga usa o ataque
    básico (o capanga cai com qualquer acerto, e assim a energia fica para os outros)."""
    if len(vivos) == 1:
        a = dict(tipo='atq', P=0) if capanga_que_cai(me, vivos) else atq_max(me, vivos[0]); a['alvo'] = 0; return a
    def ameaca(c):
        dif = me['t'] - c['t']
        f = 0 if dif >= 3 else 0.25 if dif == 2 else 1
        meu = golpe(me['base'] + me.get('arma', 0) + me.get('forca', 0), me['P'] if me['en'] - custo(me['P']) >= 1 else 0)
        meu = max(1, math.ceil(meu / 2)) if c['t'] - me['t'] == 2 else meu
        arma = c.get('arma', 0)
        forte = c['base'] + arma if c.get('papel') == 'capanga' else golpe(c['base'] + arma, c['P'])
        return f * forte * c.get('acoes', 1) * min(1.0, meu / max(1, c['hp']))
    alvo = max(miras(me, vivos), key=lambda i: ameaca(vivos[i]))
    a = dict(tipo='atq', P=0) if vivos[alvo].get('papel') == 'capanga' else atq_max(me, vivos[alvo]); a['alvo'] = alvo
    return a

def heroi_so_area1(me, vivos):
    """Rev. 22 (revisão de 22/12): herói com uma só habilidade em Área, na Potência 1."""
    # 2 capangas fixo, de propósito: não desconta o que vai cair de graça nem segue REG['area_capangas'] (é o herói de contraprova).
    capangas = sum(1 for c in vivos if c.get('papel') == 'capanga')
    if capangas >= 2 and me['en'] - (custo(1) + 1) >= 1: return dict(area=True, P=1)
    return heroi_sem_area(me, vivos) if capangas else heroi_grupo(me, [c for c in vivos])

def heroi_controle(cond, P, tentativas=2):
    """Herói que abre com Controle no inimigo mais perigoso que não é capanga (até 'tentativas' turnos), depois heroi_grupo."""
    def pol(me, vivos):
        alvos = [i for i, c in enumerate(vivos) if c.get('papel') != 'capanga']
        if alvos and me['turns'] <= tentativas and me['en'] - custo(P) >= 1:
            i = max(alvos, key=lambda i: (vivos[i].get('acoes', 1), vivos[i]['hpmax']))
            c = vivos[i]
            if cond not in c['cond'] and cond not in c['imune']:
                return dict(tipo='controle', P=P, cond=cond, alvo=i)
        return heroi_grupo(me, vivos)
    return pol

def vit_grupo(heroi_fn, inimigos_fn, n=3000, pol_h=heroi_grupo, pol_i=None):
    """% de vitória do herói, rodadas médias e Vida média que sobra nas vitórias.
    heroi_fn e inimigos_fn são chamadas uma só vez, e todas as lutas usam as mesmas fichas: não sorteie nada nelas."""
    v = 0; rods = []; sobra = []
    heroi, inimigos = heroi_fn(), inimigos_fn()
    for _ in range(n):
        ok, r, f = luta(heroi, inimigos, pol_h, pol_i)
        v += ok; rods.append(r)
        if ok: sobra.append(f)
    return 100 * v / n, sum(rods) / n, (math.fsum(sobra) / len(sobra) if sobra else 0.0)

# ---------- herói de referência e criaturas (tarefa 3) ----------
# Herói de referência (escolha do Isaac em 21/12/2026): o montado ao máximo, com Atributo e Perícia de ataque e de
# defesa no teto do Tier (menor entre 5 e 2 + Tier). Vida, Reserva e Vigor iguais aos do típico.
def teto_ap(t): return min(5, 2 + t)

# ---------- atributos (rev. 22): papéis na luta e custo crescente ----------
# Força, Vigor, Agilidade, Mente e Presença. O ataque usa o atributo da habilidade (Força, Mente ou Presença; 'V' continua
# existindo porque a criatura é montada sobre ele); a Defesa passiva e a iniciativa usam a Agilidade.
# Só os pontos acima de 2 dão papel (2 ou menos = como antes da rev. 22):
#   Força:    Dano base + DANO_FORCA do Tier (8d2): entra antes do multiplicador, só no dano (não na cura nem no escudo)
#   Vigor:    Vida    + (Vigor - 2) x Bônus de Vigor do Tier (ceil(kv x Dano base))
#   Mente:    Reserva + (Mente - 2) x km x Potência máxima
#   Presença: Esforço = Presença - 2 (+1, +2 ou +3), somado 1 vez por luta a um ataque que falhou
REG.update(atributos=True, iniciativa_agi=True, kv=0.25, km=1.0, ataque_ref='V')   # ataque_ref: atributo de ataque do herói de referência

def bonus_vigor(t): return math.ceil(REG['kv'] * DANO[t] - 1e-9)

DANO_FORCA = {       # Tier: quanto a Força 3, 4 ou 5 soma ao Dano base
    1: (1, 1, 1), 2: (1, 1, 1), 3: (1, 1, 1), 4: (1, 1, 1),   # até o Tier 4 só o 1º ponto vale
    5: (1, 2, 3), 6: (1, 2, 3), 7: (1, 2, 4), 8: (2, 4, 8), 9: (2, 4, 10), 10: (3, 6, 12),
}

def bonus_forca(t, forca):
    """Dano da Força no Tier t: só o que passa de 2 conta, limitado ao teto do Tier."""
    n = min(forca, teto_ap(t)) - 2
    return DANO_FORCA[t][n - 1] if n > 0 else 0

def aplica_atributos(c, t, F=2, V=2, M=2, P=2, esforco=True):
    """Soma à ficha c os papéis de Força, Vigor, Mente e Presença (só o que passa de 2, limitado ao teto do Tier)."""
    if not REG['atributos']: return c
    if F > 2: c['forca'] = bonus_forca(t, F)          # só grava acima de 2: outra chamada com o padrão não apaga
    cap = teto_ap(t); V, M, P = (max(0, min(x, cap) - 2) for x in (V, M, P))
    c['hp'] = c['hpmax'] = c['hpmax'] + V * bonus_vigor(t)
    c['en'] += round(M * REG['km'] * pmax(t))
    c['esforco'] = P if esforco else 0
    return c

def heroi_ref(t, deficit_atk=0, deficit_dfn=0, ataque=None):
    """Herói de referência do Tier t: Atributo e Perícia de ataque e de defesa (Agilidade) no teto do Tier; os outros
    atributos em 2 ou menos (não contam). ataque = 'F', 'V', 'M' ou 'P': o atributo da habilidade de ataque, que também dá
    o papel dele (sem ataque: REG['ataque_ref'], 'V' por padrão). deficit_*: pontos a menos que a referência.
    Rev. 22 (revisão de 22/12): o déficit sai do atributo (o caso mais duro e o mais comum, porque o atributo custa o
    triplo da Perícia), então o herói abaixo do teto perde junto o papel dele: dano, Vida, Reserva ou Esforço, e a iniciativa."""
    ataque = ataque or REG['ataque_ref']
    c = novo(t); ev = min(4, t - 1); cap = teto_ap(t)
    c['atk'] += 2 * cap - (4 + ev) - deficit_atk      # o típico tem Atributo + Perícia de ataque = 4 + evolução
    c['dfn'] += 2 * cap - (3 + ev) - deficit_dfn      # e Atributo + Perícia de defesa = 3 + evolução
    c['agi'] = cap - deficit_dfn
    a = cap - deficit_atk
    return aplica_atributos(c, t, F=a if ataque == 'F' else 2, V=a if ataque == 'V' else 2,
                            M=a if ataque == 'M' else 2, P=a if ataque == 'P' else 2)

def ataque_basico(me, ot): return dict(tipo='atq', P=0)
def acao_nada(me, ot): return dict(tipo='nada')
def extra_escudo(me, ot):
    """Ação extra do chefe: escudo da Potência máxima se a energia der (sem gastar o último ponto); senão nada."""
    P = me['P']
    return dict(tipo='escudo', P=P) if me['en'] - custo(P) >= 1 else dict(tipo='nada')

PAPEIS = {          # valores calibrados em tarefa3.py; mudar aqui muda o núcleo
    # rev. 22: com os papéis dos atributos o herói ficou mais forte contra grupos; padrão e elite passaram de ataque -2
    # para -1. O chefe e o capanga continuam com -2 (o chefe com -1 ficava na divisa do Mortal).
    'padrao':  dict(atk=-1, dfn=-3, vida=1.0, reserva=1.0),           # herói de referência com ataque -1 e Defesa -3
    'capanga': dict(atk=-2, dfn=-3, vida=0,   reserva=0),             # cai com qualquer acerto; golpe forte sem custo, sempre com desvantagem
    'elite':   dict(atk=-1, dfn=-3, vida=1.5, reserva=1.0),
    'chefe':   dict(atk=-2, dfn=-3, vida=1.2, reserva=2.0, acoes=2, extra=extra_escudo),
}

def criatura(t, papel='padrao'):
    """Criatura do Tier t no papel pedido, montada sobre o herói de referência do mesmo Tier que ataca pelo Vigor
    (Vida dele, sem Esforço). Defesa -3 = Agilidade -2 e Perícia -1, então a Agilidade é a do teto - 2."""
    f = PAPEIS[papel]
    c = heroi_ref(t, ataque='V'); c['atk'] += f['atk']; c['dfn'] += f['dfn']; c['papel'] = papel
    c['esforco'] = 0; c['agi'] = teto_ap(t) - 2
    if papel == 'capanga':
        c['hp'] = c['hpmax'] = 1; c['en'] = 0; c['pol'] = ataque_basico; c['desv_sempre'] = True
        c['base'] = golpe(c['base'], c['P'])                  # o ataque básico do capanga causa o dano do golpe forte
    else:
        c['hp'] = c['hpmax'] = round(f['vida'] * c['hpmax']); c['en'] = round(f['reserva'] * c['en'])
    if f.get('acoes', 1) > 1: c['acoes'] = f['acoes']; c['pol_extra'] = f['extra']
    return c

# Orçamento de ameaça (revisão 21, refeito depois da revisão independente).
# Criatura 2 ou mais Tiers abaixo do herói é sempre capanga. Criatura acima do herói fica fora do orçamento (Mortal).
PONTOS = {          # (papel, Tiers abaixo do herói): pontos
    ('padrao', 0): 10, ('padrao', 1): 6,
    ('elite', 0): 13,  ('elite', 1): 7,
    ('chefe', 0): 13,  ('chefe', 1): 8,
}
CAPANGA = {         # Tiers abaixo: (pontos se a luta só tem capangas, pontos se há também um inimigo que não é capanga)
    0: (1, 0.5), 1: (0.5, 0.25), 2: (0, 0),          # 8d2: medidos com o dano automático (capangas.py)
}
LIMITE_CAPANGA_2 = 2    # rev. 22: capangas 2 Tiers abaixo junto de inimigo forte (não capanga, do mesmo Tier ou 1 abaixo): no máximo 2
CAPANGA_2_COM_FORTE = 0     # D38: capanga 2 abaixo junto de inimigo forte vale 0 (até a rev. 24 valia ½)
LIMITE_CAPANGA_1 = 24       # D38: luta sem inimigo forte: no máximo 24 capangas 1 Tier abaixo
CAPANGA_LIVRE = True        # 8d2: ligado, o 1º capanga da luta não conta (sai da soma o que mais soma)
LIMITES = (7, 10, 13)   # Fácil até 7; Normal acima de 7 até 10; Difícil acima de 10 até 13; Mortal acima de 13
FAIXAS = {'Fácil': (92, 100), 'Normal': (75, 92), 'Difícil': (50, 75), 'Mortal': (0, 50)}   # % de vitória do herói de referência
NOMES = ('Fácil', 'Normal', 'Difícil', 'Mortal')

LIMITE_SEM_AREA = (3, 2)  # rev. 22 (revisão de 22/12): herói sem Área: no máximo 3 capangas numa luta só de capangas, 2 com outro inimigo
CAPANGA_CHEIOS = 8        # rev. 22 (revisão de 22/12): numa luta só de capangas, do 9º capanga do mesmo Tier em diante cada um vale ½.
                          # Com CAPANGA_LIVRE (8d2) o 1º da luta vale 0: do 2º ao 8º valem 1 (8 do mesmo Tier somam 7; 12 somam 9)
LIMITE_HORDA_2 = 4        # rev. 22 (revisão de 22/12): luta só de capangas: no máximo 4 capangas 2 abaixo junto de capangas mais fortes
                          # (com 10, o herói que ataca pela Mente vencia 87% a 90% de 7 capangas + 10, abaixo do Fácil)
REG.update(deficit_inteiro=True, tier5_mais1=True, desconto_tudo_no_teto=3)

def pontos(t_heroi, inimigos, deficit=0, area=True, tudo_no_teto=False, falta_defesa=False, pocoes=0, atras=0):
    """Soma do orçamento. inimigos = [(papel, Tier), ...].
    Devolve None se alguma criatura está acima do herói (fora do orçamento) ou se a luta passa de um limite de capangas.
    Capangas (8d2): cada um soma CAPANGA; com CAPANGA_LIVRE, o 1º capanga da luta não conta (sai o que mais soma). Numa luta
    sem inimigo forte, do 9º capanga do mesmo Tier em diante (contando o que não conta) cada um vale ½ a menos.
    deficit: pontos de ataque + Defesa que o herói tem a menos que a referência.
    area: o herói tem habilidade em Área que alcança todos os inimigos (a referência tem). Sem ela, valem LIMITE_SEM_AREA.
    tudo_no_teto: Força, Vigor, Mente e Presença também no teto (além da Agilidade): tira REG['desconto_tudo_no_teto'] pontos,
    menos numa luta só de capangas.
    falta_defesa: o herói tem Defesa abaixo da referência; então não há o ½ do 9º em diante: cada capanga do mesmo Tier
    vale 1 (o 1º da luta continua sem contar).
    pocoes: inimigos que levam poção de cura (rev. 24). atras: graus que o equipamento dos inimigos está à frente
    do equipamento do herói (ver graus_atras)."""
    forte = any(p != 'capanga' and t_heroi - t < 2 for p, t in inimigos)
    s = 0; maior = 0                              # maior: o que o capanga que mais soma põe na conta
    for papel, t in inimigos:
        d = t_heroi - t
        if d < 0: return None
        if d >= 3: continue
        if papel == 'capanga' or d == 2:
            s += CAPANGA[d][1 if forte else 0]
            maior = max(maior, CAPANGA[d][1 if forte else 0] + (CAPANGA_2_COM_FORTE if forte and d == 2 else 0))
        else: s += PONTOS[(papel, d)]
    n2 = sum(1 for p, t in inimigos if t_heroi - t == 2)
    ncap = sum(1 for p, t in inimigos if (p == 'capanga' or t_heroi - t == 2) and t_heroi - t < 3)
    if forte and n2 > LIMITE_CAPANGA_2:            # rev. 22: o limite vale também com o inimigo forte 1 Tier abaixo
        return None
    if not forte and n2 > LIMITE_HORDA_2 and ncap > n2:   # horda de capangas 2 abaixo junto de capangas mais fortes
        return None
    if not forte and sum(1 for p, t in inimigos if t_heroi - t == 1) > LIMITE_CAPANGA_1:   # D38
        return None
    if not area and ncap > LIMITE_SEM_AREA[1 if forte else 0]:
        return None
    if forte: s += CAPANGA_2_COM_FORTE * n2       # rev. 22: soma dos capangas 2 abaixo dentro do limite (D38: 0)
    if CAPANGA_LIVRE: s -= maior
    if not forte and not falta_defesa:             # rev. 22 e 8d2: numa luta só de capangas, do 9º capanga do mesmo
        n0 = sum(1 for p, t in inimigos if t_heroi - t == 0)   # Tier (CAPANGA_CHEIOS) em diante cada um vale ½ a menos
        s -= 0.5 * max(0, n0 - CAPANGA_CHEIOS)
    if REG['tier5_mais1'] and t_heroi == 5 and sum(1 for p, t in inimigos if p != 'capanga' and t_heroi - t == 1) >= 2:
        s += 1                                     # rev. 22 (revisão de 22/12): no Tier 5, 2 inimigos 1 abaixo pesam mais
    if tudo_no_teto and forte: s -= REG['desconto_tudo_no_teto']   # numa luta só de capangas o ½ do 9º em diante já desconta
    s += PONTOS_POCAO * pocoes
    if atras > 0: s += 5 if atras >= 3 else 3      # D39
    if REG['deficit_inteiro']: return s + (deficit if deficit >= 2 else 0)   # rev. 21 e rev. 22 (revisão de 22/12)
    return s + max(0, deficit - 1)      # contraprova: o déficit menos 1

def dificuldade(s):
    if s is None: return 'Mortal'
    return NOMES[0 if s <= LIMITES[0] else 1 if s <= LIMITES[1] else 2 if s <= LIMITES[2] else 3]

# ======================================================================================================
# Descanso, itens e queda (tarefa 4, rev. 24). Tudo zerado por padrão: ficha sem item luta como antes.
# ======================================================================================================
LUTAS_POR_DESCANSO, RESPIROS = 4, 3
RESPIRO_VIDA = 0.75          # da Vida máxima; a Reserva volta inteira

def respiro(h, ficha):
    """ficha: a do herói descansado (dá a Reserva cheia)."""
    h['hp'] = min(h['hpmax'], h['hp'] + math.ceil(RESPIRO_VIDA * h['hpmax'] - 1e-9))
    h['en'] = ficha['en']

GRAUS = ('nenhum', 'comum', 'raro', 'lendário')     # o grau de um item é o índice: 0 a 3
ARMA_PCT = (0, 10, 20, 30)                          # % do Dano base de quem usa
ARMADURA_DEF = (0, 1, 2, 3)
PERICIA_PEDIDA = (0, 0, 2, 2)
MOCHILA, POCAO_CURA, POCAO_ABAIXO, PONTOS_POCAO = 3, 0.5, 0.4, 3   # POCAO_ABAIXO é política das simulações

def dano_arma(t, grau, de='V', ataque='V'):
    """Quanto a arma soma ao Dano base. de: atributo da arma; ataque: atributo do ataque."""
    return math.ceil(DANO[t] * ARMA_PCT[grau] / 100 - 1e-9) if de == ataque else 0

def grau_valendo(grau, pericia): return grau if pericia >= PERICIA_PEDIDA[grau] else min(grau, 1)

def numeros_lendario(feitos): return 2 if feitos == 0 else 3       # adormecido: números de raro

def efeitos(grau, pericia, feitos=0):
    """Quantos efeitos o item tem. feitos: só para o lendário (0 adormecido, 1 desperto, 2 exaltado)."""
    if pericia < PERICIA_PEDIDA[grau] or grau < 2: return 0
    return 1 if grau == 2 else 1 + min(2, feitos)

PROTECAO = 2   # Defesa a mais contra o tipo de dano do efeito; dois do mesmo tipo não somam

def equipar(c, arma=0, armadura=0, pocoes=0, protege=()):
    """Cópia da ficha com arma e armadura dos graus dados, poções na mochila e os tipos de dano protegidos."""
    c = dict(c)
    e = dano_arma(c['t'], arma)
    if c.get('papel') == 'capanga':          # a base do capanga já é o golpe forte: a arma entra antes do multiplicador
        P = pmax(c['t']); e = golpe(DANO[c['t']] + e, P) - golpe(DANO[c['t']], P)
    c.update(arma=e, armadura=ARMADURA_DEF[armadura], pocoes=min(MOCHILA, pocoes))
    if protege: c['protege'] = tuple(protege)
    return c

def com_pocao(pol):
    """Política que bebe a poção com menos de 40% da Vida; senão faz o que pol faria. Vale para herói e inimigo."""
    def p(me, x):
        if me.get('pocoes') and me['hp'] < POCAO_ABAIXO * me['hpmax']: return dict(tipo='pocao')
        return pol(me, x)
    return p

def grau_padrao(t): return 1 if t <= 6 else 2            # grau do padrão do Tier: o do herói que começa

def grau_inimigo(t, papel, nome=False):
    """Grau da arma e da armadura de um inimigo que usa item."""
    if t <= 3: return 1
    if t <= 6: return 2 if papel in ('elite', 'chefe') else 1
    return 3 if papel == 'chefe' and nome else 2

def graus_atras(graus_inimigos, arma, armadura): return max(0, max(graus_inimigos) - min(arma, armadura))

AREAS_SEQUELA = ('corpo', 'sentidos', 'mente', 'laços')

def ultima_chance(bonus, t):
    """Conta exata do teste de resistir: d20 + bonus contra a dificuldade Difícil do Tier.
    Devolve % de [morte, sequela permanente, sequela passageira, sem sequela]."""
    r = [0] * 4
    for nat in range(1, 21): r[grau(nat + bonus, DIF_NORMAL[t] + 5, nat)] += 5
    return r
