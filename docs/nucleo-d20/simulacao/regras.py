"""Verificações diretas das regras do orçamento de ameaça e das garantias do motor. Sem simulação: leva menos de 1 s.

Cada número vem do nucleo-d20.md ("Criaturas e grupo"). Elas provam que a regra continua escrita como foi decidida;
quem prova que a regra é boa é o tarefa3.py. Regra nova ou furo corrigido ganha uma linha aqui antes da simulação.

Rodar de dentro de simulacao/:  python3 regras.py
"""
import copy, random
import turnos
from turnos import *
import risco as R

T = Teste()
C = lambda t, n: [('capanga', t)] * n     # n capangas do Tier t

print("=== Orçamento de ameaça (herói no Tier 7, salvo onde diz outro) ===")
T.ok([pontos(7, [(p, 7)]) for p in ('padrao', 'elite', 'chefe')] == [10, 13, 13]
     and [pontos(7, [(p, 6)]) for p in ('padrao', 'elite', 'chefe')] == [6, 7, 8]
     and pontos(7, C(7, 2)) == 1 and pontos(7, C(6, 2)) == 0.5,
     "tabela: pontos por papel no mesmo Tier e 1 abaixo; numa luta só de capangas cada um depois do 1º vale 1 (mesmo Tier) ou ½ (1 abaixo)")
T.ok(CAPANGA_LIVRE and pontos(7, C(7, 1)) == 0 and pontos(7, C(6, 1)) == 0 and pontos(7, [('padrao', 7)] + C(7, 1)) == 10,
     "8d2: o 1º capanga da luta não conta")
T.ok(pontos(7, [('padrao', 7)] + C(7, 3)) == 11 and pontos(7, [('padrao', 7)] + C(6, 3)) == 10.5
     and pontos(7, [('padrao', 7)] + C(7, 1) + C(6, 1)) == 10.25,
     "tabela: ao lado de outro inimigo o capanga do mesmo Tier vale ½ e o de 1 abaixo, ¼, menos o 1º")
T.ok([dificuldade(s) for s in (7, 7.5, 10, 10.5, 13, 13.5, None)]
     == ['Fácil', 'Normal', 'Normal', 'Difícil', 'Difícil', 'Mortal', 'Mortal'],
     "limites: Fácil até 7, Normal até 10, Difícil até 13, Mortal acima")
T.ok(pontos(7, [('padrao', 8)]) is None and pontos(7, [('capanga', 8)]) is None,
     "regra 1: criatura acima do herói fica fora do orçamento (Mortal)")
T.ok(pontos(7, [('padrao', 4)] * 6) == 0 and pontos(7, [('elite', 5)] * 3) == 0,
     "criatura 3 Tiers abaixo vale 0; elite 2 abaixo é capanga (0 sem inimigo forte)")
T.ok(pontos(7, [('padrao', 7)] + C(5, 2)) == 10 and pontos(7, [('elite', 6)] + C(5, 2)) == 7,
     "regra 2 (D38): capanga 2 abaixo vale 0 ao lado de inimigo do mesmo Tier ou 1 abaixo")
T.ok(pontos(7, [('padrao', 7)] + C(5, 2)) == 10 and pontos(7, [('padrao', 7)] + C(5, 3)) is None
     and pontos(7, [('padrao', 6)] + C(5, 3)) is None,
     "regra 2: no máximo 2 capangas 2 abaixo ao lado de inimigo forte")
T.ok(pontos(7, [('padrao', 7)], 1) == 10 and pontos(7, [('padrao', 7)], 2) == 12 and pontos(7, [('padrao', 7)], 3) == 13,
     "regra 4: déficit 1 não muda nada; de 2 em diante soma inteiro")
T.ok(pontos(5, [('elite', 4), ('padrao', 4)]) == 14 and pontos(7, [('elite', 6), ('padrao', 6)]) == 13
     and pontos(5, [('padrao', 4)]) == 6,
     "regra 5: no Tier 5, 2 ou mais inimigos 1 abaixo somam 1 ponto")
T.ok(pontos(7, C(7, 3), area=False) == 2 and pontos(7, C(7, 4), area=False) is None,
     "regra 6: sem Área, no máximo 3 capangas numa luta só de capangas")
T.ok(pontos(7, [('padrao', 7)] + C(7, 2), area=False) == 10.5 and pontos(7, [('padrao', 7)] + C(7, 3), area=False) is None,
     "regra 6: sem Área, no máximo 2 capangas ao lado de outro inimigo")
T.ok(pontos(8, [('padrao', 8)], tudo_no_teto=True) == 7 and pontos(8, C(8, 7), tudo_no_teto=True) == 6,
     "regra 7: tudo no teto tira 3 pontos, menos numa luta só de capangas")
T.ok(pontos(10, C(10, 8)) == 7 and pontos(10, C(10, 12)) == 9,
     "regra 8: do 9º capanga do mesmo Tier em diante cada um vale ½")
T.ok(pontos(10, C(10, 12), 3, falta_defesa=True) == 14,
     "regra 8: se falta Defesa ao herói, todo capanga do mesmo Tier vale 1 (sem o desconto do 9º)")
T.ok(pontos(7, C(7, 7) + C(5, 4)) == 6 and pontos(7, C(7, 7) + C(5, 5)) is None and pontos(7, C(5, 30)) == 0,
     "regra 8: no máximo 4 capangas 2 abaixo junto de capangas mais fortes (sozinhos não contam)")
T.ok(pontos(7, C(6, 24)) is not None and pontos(7, C(6, 25)) is None and pontos(7, C(7, 1) + C(6, 25)) is None,
     "D38: numa luta sem inimigo forte, no máximo 24 capangas 1 Tier abaixo")
T.ok(pontos(7, [('padrao', 7)] + C(6, 30)) is not None and pontos(7, [('padrao', 6)] + C(6, 30)) is not None,
     "D38: o limite de 24 não vale com inimigo forte na luta")
def livre(ligado, inimigos):
    antes = turnos.CAPANGA_LIVRE; turnos.CAPANGA_LIVRE = ligado
    try: return pontos(7, inimigos)
    finally: turnos.CAPANGA_LIVRE = antes
misto = [('padrao', 7)] + C(7, 1) + C(6, 1)      # o que mais soma é o do mesmo Tier
T.ok([livre(False, x) - livre(True, x) for x in (C(7, 4), C(6, 4), misto)] == [CAPANGA[0][0], CAPANGA[1][0], CAPANGA[0][1]],
     "1º capanga livre: com o interruptor ligado, a soma perde o capanga que mais soma, um só")
T.ok(livre(True, [('padrao', 7)]) == livre(False, [('padrao', 7)]) and livre(True, [('elite', 5)] * 2) == 0,
     "1º capanga livre: sem capanga na conta nada muda, e a soma não fica negativa")

print("\n=== Herói abaixo do teto ===")
T.ok(heroi_ref(6, 2, 0)['hpmax'] == heroi_ref(6)['hpmax'] - 2 * bonus_vigor(6),
     "o déficit de ataque sai do atributo: o herói de Vigor perde a Vida junto")
T.ok(heroi_ref(6, 2, 0, ataque='M')['en'] < heroi_ref(6, ataque='M')['en'], "o herói de Mente com déficit perde a Reserva junto")
T.ok(heroi_ref(6, 2, 0, ataque='P')['esforco'] == heroi_ref(6, ataque='P')['esforco'] - 2, "o herói de Presença com déficit perde o Esforço junto")
T.ok((heroi_ref(6, 0, 0, 'F')['forca'], heroi_ref(6, 2, 0, 'F')['forca']) == (3, 1), "o herói de Força com déficit perde o dano junto")
T.ok(heroi_ref(6, 0, 2)['agi'] == teto_ap(6) - 2, "o déficit de Defesa sai da Agilidade (iniciativa junto)")

print("\n=== Garantias do motor ===")
random.seed(1); a = [d20() for _ in range(2000)]
random.seed(1); b = [random.randint(1, 20) for _ in range(2000)]
T.ok(a == b, "d20() sorteia a mesma sequência que random.randint(1, 20)")

def usa_assinatura(me, ot): return dict(tipo='atq', P=1, uso='assinatura')
def usa_assinatura_grupo(me, vivos): return dict(tipo='atq', P=1, uso='assinatura', alvo=0)

# As fichas são montadas uma vez por célula e reaproveitadas: nenhuma luta pode alterar a original. Os dois lados usam
# Controle, metade das lutas para na 1ª rodada (as condições ainda estão ativas) e a conferência é depois de cada luta.
def intacto(lutar, fichas, n=100):
    antes = copy.deepcopy(fichas)
    for i in range(n):
        lutar(1 if i % 2 else 200)
        if fichas != antes: return False
    return True

random.seed(2)
heroi = heroi_ref(7)
inimigos = [criatura(7, 'chefe'), criatura(7), criatura(7, 'capanga')]
inimigos[0]['pol'] = faz_controle('Lento', 1, 99)
inimigos[1]['pol'] = usa_assinatura
T.ok(all(intacto(lambda r: luta(heroi, inimigos, pol, max_rod=r), (heroi, inimigos))
         for pol in (heroi_grupo, heroi_controle('Atordoado', 5), heroi_controle('Lento', 1, 9), usa_assinatura_grupo)),
     "uma luta em grupo não altera as fichas originais")
a, b = novo(7), novo(7)
T.ok(all(intacto(lambda r: duelo2(a, b, pol, pol, max_rod=r), (a, b))
         for pol in (pol_atq, faz_controle('Preso', 3, 9), usa_assinatura)),
     "um duelo não altera as fichas originais")

# O atalho de "sem condição" vale só quando nenhum dos dois tem condição: a do alvo também conta.
me, ot = novo(7), novo(7); ot['dfn'] = me['atk'] + 12
sorteio = turnos.d20; turnos.d20 = lambda: 10
sem = rolar_ataque(me, ot)[1]; ot['cond'] = {'Preso': 3}; com = rolar_ataque(me, ot)[1]
turnos.d20 = sorteio
T.ok((sem, com) == (1, 2), "a condição do alvo conta mesmo quando quem ataca não tem nenhuma")

print("\n=== Risco antes do dado e Determinação ===")
g = R.grau_risco
T.ok([g(x, 20, 10, 'arriscado') for x in (10, 19, 20, 24, 25, 30)] == [R.FC, R.F, R.CUSTO, R.CUSTO, R.S, R.CRIT],
     "risco alto: passar por menos de 5 é sucesso com custo")
T.ok([g(x, 20, 10, 'controlado') for x in (10, 19, 20, 30)] == [R.FC, R.F, R.S, R.CRIT], "risco controlado não tem custo")
T.ok(g(19, 20, 20, 'desesperado') == R.CUSTO and g(19, 20, 20, 'controlado') == R.S
     and g(20, 20, 1, 'arriscado') == R.F and g(30, 20, 20, 'arriscado') == R.CRIT, "20 sobe e 1 desce um degrau")
T.ok([R.determinacao(x, 'arriscado', 2) for x in (R.FC, R.F, R.CUSTO, R.S, R.CRIT)]
     == [(R.F, 1), (R.CUSTO, 1), (R.S, 1), (R.S, 2), (R.CRIT, 2)], "Determinação sobe um degrau, nunca acima de sucesso")
T.ok(R.determinacao(R.F, 'controlado', 2) == (R.F, 2) and R.determinacao(R.F, 'arriscado', 0) == (R.F, 0),
     "Determinação só em risco alto e com ponto")
T.ok([R.vale_esforco(x) for x in (None,) + R.RISCOS] == [True, True, False, False], "Esforço: ataque e risco controlado")
T.ok([[R.dano(x, r, 4) for x in (R.FC, R.F, R.CUSTO, R.S, R.CRIT)] for r in R.RISCOS]
     == [[0] * 5, [9, 9, 0, 0, 0], [18, 18, 9, 0, 0]], "Vida perdida por risco, no Dano base do Tier do desafio")
T.ok(R.DET_MAX == {'leve': 3, 'normal': 2, 'brutal': 1} and R.descanso_longo(0, 2) == 1
     and R.descanso_longo(2, 2) == 2, "Determinação máxima e o que o descanso longo devolve")

def com_d20(n, f):
    """Roda f() com todo d20 do motor saindo n."""
    antigo = turnos.d20; turnos.d20 = lambda: n
    try: return f()
    finally: turnos.d20 = antigo

print("\n=== Descanso (rev. 24) ===")
ficha = heroi_ref(7); h = dict(ficha); h.update(hp=1, en=0); respiro(h, ficha)
T.ok((LUTAS_POR_DESCANSO, RESPIROS) == (4, 3) and h['hp'] == 1 + math.ceil(0.75 * ficha['hpmax']) and h['en'] == ficha['en'],
     "4 lutas e 3 respiros por descanso longo; o respiro devolve 75% da Vida máxima e a Reserva inteira")
h['hp'] = ficha['hpmax'] - 1; respiro(h, ficha)
T.ok(h['hp'] == ficha['hpmax'], "o respiro não passa da Vida máxima")

print("\n=== Arma e armadura (rev. 24) ===")
T.ok([[dano_arma(t, g) for g in range(4)] for t in (1, 7, 10)] == [[0, 1, 1, 2], [0, 3, 5, 8], [0, 7, 13, 20]],
     "arma: 10%, 20% ou 30% do Dano base de quem usa, para cima")
T.ok(dano_arma(7, 2, 'V', 'M') == 0 and dano_arma(7, 2, 'M', 'M') == 5, "arma só soma em ataque com o atributo dela")
nu = heroi_ref(7); armado = equipar(nu, arma=2)
def dano_no_alvo(atacante, em_area=False):
    ot = criatura(7); ot['dfn'] = atacante['atk'] + 8; a = dict(atacante, usos=set()); antes = ot['hp']
    com_d20(10, lambda: area(a, [ot], a['P']) if em_area else executar(a, ot, dict(tipo='atq', P=a['P'])))
    return antes - ot['hp']
T.ok((dano_no_alvo(nu), dano_no_alvo(armado), dano_no_alvo(armado, True)) == (54, 66, 33),
     "o dano da arma entra antes do multiplicador, também na Área")
def usa(c, tipo):
    a = dict(c, hp=1, usos=set()); executar(a, a, dict(tipo=tipo, P=a['P'])); return (a['sh'], a['hp'])
T.ok(all(usa(nu, x) == usa(armado, x) for x in ('escudo', 'cura')), "arma não aumenta cura nem escudo")
cap = equipar(criatura(7, 'capanga'), arma=2)
T.ok(cap['base'] + cap['arma'] == golpe(DANO[7] + 5, pmax(7)), "arma no capanga: a porcentagem é do Dano base, antes do multiplicador")

def acerta(atacante, alvo): return com_d20(10, lambda: rolar_ataque(atacante, alvo))[1] >= 2
at = novo(7); alvo = novo(7); alvo['dfn'] = at['atk'] + 9
T.ok(acerta(at, alvo) and not acerta(at, equipar(alvo, armadura=2))
     and [equipar(alvo, armadura=g)['armadura'] for g in range(4)] == [0, 1, 2, 3], "armadura: Defesa +1, +2 ou +3")
at['cond'] = {'Lento': 3}; alvo['dfn'] = at['atk'] + 6
T.ok(acerta(at, equipar(alvo, armadura=3)), "a Defesa da armadura entra no teto de ±4")
at = novo(1); alvo = equipar(novo(1), armadura=3); alvo['dfn'] = 10        # Controle P1 no Tier 1: dificuldade 14
com_d20(13, lambda: executar(at, alvo, dict(tipo='controle', P=1, cond='Lento')))
T.ok('Lento' in alvo['cond'], "a Defesa da armadura não soma na Resistência a Controle")

T.ok([grau_valendo(g, p) for g, p in ((0, 0), (1, 0), (2, 1), (2, 2), (3, 1), (3, 2))] == [0, 1, 1, 2, 1, 3],
     "sem a Perícia pedida (2 em raro e lendário) o item vale os números de comum")
T.ok([efeitos(2, 2), efeitos(1, 5), efeitos(2, 1), efeitos(3, 1)] == [1, 0, 0, 0], "efeitos: raro 1, comum 0; sem a Perícia, nenhum")
T.ok([(numeros_lendario(f), efeitos(3, 2, f)) for f in (0, 1, 2)] == [(2, 1), (3, 2), (3, 3)],
     "lendário: adormecido (números de raro, 1 efeito), desperto (2) e exaltado (3)")

print("\n=== Força (8d2) ===")
T.ok([DANO_FORCA[t] for t in range(1, 11)] == [(1, 1, 1)] * 4 + [(1, 2, 3), (1, 2, 3), (1, 2, 4), (2, 4, 8), (2, 4, 10), (3, 6, 12)],
     "tabela do dano da Força (3, 4 e 5 pontos)")
T.ok([bonus_forca(7, f) for f in (1, 2, 3, 4, 5)] == [0, 0, 1, 2, 4] and bonus_forca(1, 5) == 1,
     "só os pontos acima de 2 contam, até o teto do Tier")
f = heroi_ref(7, ataque='F')
T.ok(f['forca'] == 4 and f['hpmax'] == heroi_ref(7, ataque='M')['hpmax'], "o herói de Força ganha dano, não Vida")
T.ok((dano_no_alvo(f), dano_no_alvo(f, True)) == (63, 32), "a Força entra no Dano base: cresce com a Potência e vale metade na Área")
T.ok(dano_no_alvo(equipar(f, arma=2)) == 75, "arma e Força somam no Dano base")
T.ok(all(usa(f, x) == usa(dict(f, forca=0), x) for x in ('escudo', 'cura')), "Força não aumenta cura nem escudo")
T.ok([(c['hpmax'], c['atk'], c['dfn'], c['base'], c.get('forca', 0)) for c in (criatura(t) for t in range(1, 11))]
     == [(31, 5, 13, 5, 0), (43, 8, 16, 6, 0), (56, 11, 19, 7, 0), (79, 12, 20, 9, 0), (100, 13, 21, 12, 0),
         (142, 14, 22, 17, 0), (196, 15, 23, 24, 0), (270, 16, 24, 33, 0), (372, 17, 25, 46, 0), (524, 18, 26, 65, 0)],
     "a criatura padrão não muda de números")

print("\n=== Proteção contra um tipo de dano (rev. 24) ===")
at = novo(7); at['tipo_dano'] = 'fogo'; alvo = novo(7); prot = equipar(alvo, protege=('fogo',))
alvo['dfn'] = prot['dfn'] = at['atk'] + 9
T.ok(acerta(at, alvo) and not acerta(at, prot) and acerta(dict(at, tipo_dano='cortante'), prot),
     "o efeito dá Defesa só contra o tipo dele")
prot['dfn'] = at['atk'] + 8
T.ok(acerta(at, prot) and acerta(at, dict(prot, protege=('fogo', 'fogo'))), "são +2, e dois efeitos do mesmo tipo não somam")
forte = equipar(alvo, armadura=3, protege=('fogo',)); forte['dfn'] = at['atk'] + 6
T.ok(acerta(at, forte), "proteção e armadura juntas param no teto de ±4")
at = novo(1); at['tipo_dano'] = 'fogo'; alvo = equipar(novo(1), protege=('fogo',)); alvo['dfn'] = 10
com_d20(13, lambda: executar(at, alvo, dict(tipo='controle', P=1, cond='Lento')))
T.ok('Lento' in alvo['cond'], "a proteção não soma na Resistência a Controle")

print("\n=== Consumíveis e inimigos equipados (rev. 24) ===")
h = equipar(heroi_ref(7), pocoes=2); h['hp'] = 10; alvo = criatura(7); antes = alvo['hp']
executar(h, alvo, dict(tipo='pocao'))
T.ok((h['hp'], h['pocoes'], h['casts'], alvo['hp']) == (10 + math.ceil(0.5 * h['hpmax']), 1, 0, antes),
     "poção de cura: 50% da Vida máxima, gasta a Ação e some; não é habilidade")
T.ok(equipar(heroi_ref(7), pocoes=5)['pocoes'] == MOCHILA == 3, "a mochila tem 3 lugares")
pol = com_pocao(lambda me, x: 'atacar')
T.ok([pol(dict(pocoes=n, hp=v, hpmax=100), None) != 'atacar' for n, v in ((1, 39), (1, 40), (0, 1))] == [True, False, False],
     "nas simulações a poção é usada com menos de 40% da Vida")
T.ok([[grau_inimigo(t, p) for p in ('capanga', 'padrao', 'elite', 'chefe')] for t in (1, 3, 4, 6, 7, 10)]
     == [[1, 1, 1, 1]] * 2 + [[1, 1, 2, 2]] * 2 + [[2, 2, 2, 2]] * 2
     and grau_inimigo(7, 'chefe', nome=True) == 3 and grau_inimigo(6, 'chefe', nome=True) == 2,
     "tabela do equipamento dos inimigos por Tier e papel")
T.ok([pontos(7, [('padrao', 7)], pocoes=n) for n in (0, 1, 2)] == [10, 13, 16], "cada inimigo com poção soma 3 pontos")
T.ok(all([pontos(t, [('padrao', t)], atras=n) for n in (0, 1, 2, 3)] == [10, 12, 12, 14] for t in (1, 3, 4, 10)),
     "herói atrás: +2 (1 ou 2 graus) ou +4 (3 graus), em todos os Tiers")
T.ok([graus_atras((1, 2), 3, 1), graus_atras((3,), 0, 3), graus_atras((1,), 2, 2)] == [1, 3, 0],
     "herói atrás: o grau mais alto dos inimigos contra o mais baixo entre a arma e a armadura do herói")

print("\n=== Última chance (rev. 24) ===")
T.ok(ultima_chance(0, 1) == [35, 45, 15, 5] and ultima_chance(personagem(1)['atk'], 1) == [15, 45, 35, 5],
     "d20 contra a dificuldade Difícil do Tier: morte, sequela permanente, passageira ou nenhuma")
T.ok(AREAS_SEQUELA == ('corpo', 'sentidos', 'mente', 'laços'), "a sequela cai em corpo, sentidos, mente ou laços")

print("\n=== Dano automático contra capangas (8d2) ===")
def caem(inimigos, cond=None, t_heroi=7):
    h = dict(heroi_ref(t_heroi), cond=dict(cond or {}), imune=set(), usos=set())
    L = [dict(c, cond={}, imune=set(), usos=set()) for c in inimigos]
    turno_grupo(h, None, lambda me, vivos: dict(tipo='nada'), inimigos=L)
    return [c['hp'] <= 0 for c in L]
T.ok(REG['dano_automatico'] and caem([criatura(7, 'capanga')]) == [True], "o dano automático vale por padrão")
with regras(dano_automatico=False):
    T.ok(caem([criatura(7, 'capanga')]) == [False], "com a regra desligada ninguém cai de graça")
with regras(dano_automatico=True):
    T.ok(caem([criatura(7), criatura(6, 'capanga'), criatura(7, 'capanga')]) == [False, False, True],
         "cai 1 capanga por turno, o de Tier mais alto, sem rolagem; o padrão não")
    T.ok(caem([criatura(7, 'capanga')], cond={'Atordoado': 2}) == [False], "herói que perdeu a Ação não derruba")
    T.ok(caem([criatura(5)]) == [False], "padrão 2 Tiers abaixo não cai de graça")
    T.ok(caem([criatura(7, 'capanga')], t_heroi=4) == [False], "capanga 3 Tiers acima não cai de graça")
    T.ok(luta(heroi_ref(7), [criatura(7, 'capanga')], lambda me, vivos: dict(tipo='nada'))[:2] == (True, 1),
         "o último capanga caindo encerra a luta na 1ª rodada")

def escolha(pol, *inimigos):
    """(Área?, alvo) que a política dá ao herói do Tier 7."""
    a = pol(dict(heroi_ref(7), cond={}), list(inimigos))
    return bool(a.get('area')), a.get('alvo')
cap7, cap6 = criatura(7, 'capanga'), criatura(6, 'capanga')
fraco = dict(criatura(7), base=0)          # sem ameaça: a mira só vai para ele se o capanga que cai sair dela
MIRAS = (heroi_grupo, heroi_sem_area)
with regras(dano_automatico=False):
    T.ok([escolha(p, cap7, fraco) for p in MIRAS] == [(False, 0)] * 2 and escolha(heroi_grupo, cap7, cap6) == (True, None),
         "com a regra desligada a mira e a Área ficam como antes")
with regras(dano_automatico=True):
    T.ok([escolha(p, cap7, fraco) for p in MIRAS] == [(False, 1)] * 2 and [escolha(p, cap7) for p in MIRAS] == [(False, 0)] * 2,
         "o capanga que vai cair sai da mira quando há outro inimigo vivo")
    T.ok(escolha(heroi_grupo, cap7, cap6) == (False, 1) and escolha(heroi_grupo, cap7, cap6, cap6) == (True, None),
         "a Área na Potência 1 conta só os capangas que não vão cair de graça")

def acao(pol, *inimigos):
    """(Área?, Potência) que a política dá ao herói do Tier 7."""
    a = pol(dict(heroi_ref(7), cond={}), list(inimigos))
    return bool(a.get('area')), a.get('P')
P7 = heroi_ref(7)['P']
with regras(dano_automatico=False):
    T.ok([acao(p, cap7) for p in MIRAS] == [(False, P7)] * 2 and acao(heroi_grupo, fraco, fraco, cap7) == (True, P7),
         "com a regra desligada o capanga sozinho leva a habilidade mais forte e conta para a Área de 3 vivos")
with regras(dano_automatico=True):
    T.ok([acao(p, cap7) for p in MIRAS] == [(False, 0)] * 2,
         "se o único inimigo vivo é o capanga que vai cair, o herói só usa o ataque básico")
    T.ok(acao(heroi_grupo, fraco, fraco, cap7) == (False, P7) and acao(heroi_grupo, fraco, fraco, fraco, cap7) == (True, P7),
         "a Área de 3 ou mais vivos não conta o capanga que vai cair de graça")

T.fim()
