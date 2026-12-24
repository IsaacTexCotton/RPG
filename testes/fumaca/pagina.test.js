'use strict';
// Teste de fumaça da página com jsdom e o Claude simulado (testes/e2e/mock-claude.js), sem navegador.
// Cobre a etapa 2: Sessão Zero com módulos, risco, Determinação, poder, descanso, melhoria, morte e novo herói, e a conversão.
// Não substitui o e2e com navegador de verdade (layout, celular, toques). Uso: npm run test:fumaca (precisa do jsdom: npm install).
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const { webcrypto } = require('crypto');
const REPO = path.resolve(__dirname, '../..');
const { instalar } = require(path.join(REPO, 'testes/e2e/mock-claude.js'));
const PAGE = path.join(REPO, 'app/index.html');

// Só as falhas aparecem; DETALHE=1 mostra também as checagens que passaram.
const DETALHE = process.env.DETALHE === '1';
let falhas = 0, checagens = 0;
const confere = (ok, msg) => { checagens++; if (!ok || DETALHE) console.log((ok ? 'ok   ' : 'FALHA') + ' ' + msg); if (!ok) falhas++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 8000, what = '') { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (_) {} await sleep(30); } throw new Error('tempo esgotado: ' + what); }

async function abrir(store) {
  const erros = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) erros.push(e.message); });
  vc.on('error', e => erros.push(String(e)));
  const dom = await JSDOM.fromFile(PAGE, { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + PAGE, virtualConsole: vc,
    beforeParse(w) {
      Object.defineProperty(w, 'crypto', { value: webcrypto });
      w.Element.prototype.scrollTo = function () {};
      w.matchMedia = () => ({ matches: true });
      const mem = {}; Object.defineProperty(w, 'localStorage', { value: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } } });
      if (store) w.localStorage.setItem('__mock_db', JSON.stringify(store));
      w.eval('(' + instalar.toString() + ')()');
    } });
  const w = dom.window, d = w.document;
  await until(() => d.readyState === 'complete', 8000, 'carregar');
  return { w, d, erros, $: s => d.querySelector(s), $$: s => [...d.querySelectorAll(s)], S: () => w.eval('S') };
}
const click = (P, el) => { if (!el) throw new Error('elemento não achado'); el.dispatchEvent(new P.w.MouseEvent('click', { bubbles: true })); };
const btn = (P, root, txt) => P.$$(root + ' button').find(b => b.textContent.includes(txt));
const busy = P => !P.$('#b-stop').classList.contains('hidden') || !!P.$('.thinking');
const tocar = (P, dado = 'd20') => { for (const t of ['Rolar ' + dado, 'Aceitar']) { const b = btn(P, '#log-col', t); if (b) click(P, b); } };
// Começa a jogada e para quando o cartão está esperando o toque.
async function ateOCartao(P, texto, dado = 'd20') {
  P.$('#input').value = texto; click(P, P.$('#b-send'));
  await until(() => btn(P, '#log-col', 'Rolar ' + dado), 8000, 'cartão ' + texto);
}
const terminar = async (P, dado = 'd20') => { await until(() => { tocar(P, dado); return !busy(P); }, 10000, 'fim da jogada'); await sleep(100); };
const ferramenta = (P, nome, arg) => P.w.eval(`${nome}(${JSON.stringify(arg)}, { signal: new AbortController().signal })`);
async function jogar(P, texto, onCard) {
  P.$('#input').value = texto; click(P, P.$('#b-send'));
  await sleep(50);
  await until(() => {
    if (onCard) onCard();
    else tocar(P);
    return !busy(P);
  }, 10000, 'jogada ' + texto);
  await sleep(100);
}
const pips = P => P.$$('.pip.on').length;

(async () => {
  // 1. Sessão Zero com módulos
  let P = await abrir();
  await until(() => !P.$('#s-setup').classList.contains('hidden'), 8000, 'setup');
  click(P, P.$$('#presets .chip')[1]);
  confere(P.$('#f-kind').value === 'terror' && P.$('#f-lethality').value === 'brutal', 'modelo de terror sugere custo pessoal, sem progressão e letalidade brutal');
  confere(P.$('#f-stats-note').textContent.includes('Vida: 4'), 'nota da ficha mostra a vida da letalidade');
  confere(P.$('label[for=f-top]').textContent === 'Ponto forte (+4)' && P.$('label[for=f-second]').textContent === 'Segundo ponto (+2)', 'a criação oferece +4 e +2');
  P.$('#f-kind').value = 'heroica'; P.$('#f-kind').dispatchEvent(new P.w.Event('change'));
  confere(P.$('#f-power').value === 'energy' && P.$('#f-ename').value === 'mana', 'trocar o tipo de mundo troca os módulos');
  // A plataforma aceita descrição de até 1 KB e esquema de até 4 KB por ferramenta; o teste deixa folga.
  const grandes = P.w.eval(`(() => { const out = [], n = s => new Blob([s]).size;
    for (const system of ['d20', '']) { S = Engine.newCampaign({ name: 'A', concept: 'b', top: 'Corpo', second: 'Mente', system, rules: Engine.rulesFor('sistema') });
      for (const t of toolsFor('turn', {}).concat(toolsFor('ooc', {}))) { const d = n(t.description), e = n(JSON.stringify(t.inputSchema));
        if (d > 1000 || e > 3900) out.push(t.name + ' descrição ' + d + ', esquema ' + e); } }
    S = null; return out.join('; '); })()`);
  confere(grandes === '', 'as ferramentas do mestre cabem nos limites da plataforma: ' + grandes);
  const aviso = P.w.eval("errText({ code: 'invalid_request', message: 'tools[4] is too large' })");
  confere(aviso.includes('tools[4] is too large'), 'na recusa do pedido, o aviso mostra o detalhe da plataforma');
  confere(!P.w.eval("errText({ code: 'rate_limited', message: 'xyz' })").includes('xyz'), 'nos outros erros o detalhe em inglês não aparece');
  P.$('#f-wants').value = 'salvar a vila';
  click(P, P.$('#b-start'));
  await until(() => P.$$('.gm').length >= 1 && !busy(P), 8000, 'abertura');
  const S1 = P.S();
  confere(S1.rules.power === 'energy' && S1.rules.progression === 'levels', 'campanha nasce com os módulos escolhidos');
  confere(S1.system === 'd20' && S1.settings.manual === true && S1.hero.stats.Corpo === 4, 'campanha nova é d20, com +4, e espera o toque');
  confere(pips(P) === 6 && P.$('#hp .det').textContent === '◆◆◆', 'cabeçalho mostra vida 6 e Determinação 3');
  confere(P.$('#sheet').textContent.includes('Faísca') && P.$('#sheet').textContent.includes('Achar a água'), 'habilidade e missão iniciais aparecem na ficha');
  confere(P.w.__prompts[0].includes('O que ele quer no fim: salvar a vila'), 'perguntas do herói vão ao mestre na abertura');

  // 2. Jogada comum: cartão com risco; Determinação oferecida só se não for sucesso pleno
  await ateOCartao(P, 'Eu rastejo até a porta.');
  confere(P.$('.roll .dc').textContent === 'Dificuldade Normal (10)' && !P.$('.roll .die'), 'o cartão mostra a Dificuldade antes do dado');
  confere(!btn(P, '#log-col', 'Rolar 2d6'), 'o botão é Rolar d20');
  await P.w.eval('dirty = true; flush()'); await sleep(50);
  let P2 = await abrir(JSON.parse(P.w.localStorage.getItem('__mock_db')));
  await until(() => P2.S() && !P2.$('#s-game').classList.contains('hidden'), 8000, 'recarregar');
  confere(!P2.S().log.some(e => e.kind === 'roll') && !P2.$('.roll'), 'recarregar com o cartão esperando não deixa rolagem pela metade');

  // Falha crítica: o botão de Determinação promete o que ela dá
  P2.w.eval("S.diceQueue=[{sides:20,value:1}]");
  await ateOCartao(P2, 'DESESPERADO pulo');
  click(P2, btn(P2, '#log-col', 'Rolar d20'));
  await until(() => !busy(P2) || btn(P2, '#log-col', 'Gastar 1 Determinação'), 8000, 'fim');
  confere(P2.$('.roll .out').textContent === 'Falha crítica' && !btn(P2, '#log-col', 'Gastar 1 Determinação') && !busy(P2), 'na falha crítica não há oferta de Determinação');
  confere(P2.$('#diary').textContent.includes('Falha crítica de'), 'a falha crítica fica registrada no diário');

  // Ferramentas em d20: dado solto, oráculo e o que o mestre pode mandar
  const solto = await ferramenta(P2, 'toolDice', { sides: 6, count: 2 });
  confere(P2.S().log.at(-1).text.startsWith('2d20:') && solto.dados.length === 2, 'pedido de d6 vira d20');
  confere(solto.lados === 20 && /d6.*d20|d20.*d6/.test(solto.aviso || ''), 'o mestre é avisado de que o dado trocado vai de 1 a 20');
  confere(!('aviso' in await ferramenta(P2, 'toolDice', { sides: 100, count: 1 })), 'sem troca, sem aviso');
  const esquema = sistema => P2.w.eval(`(() => { const era = S.system; S.system = ${JSON.stringify(sistema)}; const t = toolsFor('turn', {}); S.system = era;
    return JSON.stringify(t.filter(x => x.name === 'roll_check' || x.name === 'roll_dice').map(x => [x.description, x.inputSchema])); })()`);
  confere(esquema('d20').includes('"difficulty"') && !esquema('d20').includes('2d6'), 'em d20 o mestre declara a Dificuldade');
  confere(!esquema('').includes('difficulty') && esquema('').includes('Rola 2d6'), 'em 2d6 as ferramentas seguem como antes');
  // O que foi declarado antes do dado é o que o mestre recebe de volta e o que vai para o diário.
  P2.w.eval("S.settings.manual=false; S.hero.det=0; S.diceQueue=[{sides:20,value:1}]");
  const falhou = await ferramenta(P2, 'toolRoll', { attribute: 'Corpo', reason: 'pular o muro', risk: 'risky', consequence: 'o guarda dá o alarme', harm: 'complication' });
  confere(falhou.consequencia_aplicada.includes('o guarda dá o alarme'), 'o mestre recebe a consequência que declarou: ' + falhou.consequencia_aplicada);
  confere(P2.S().diary.facts.at(-1).text.includes('o guarda dá o alarme'), 'o fato da falha crítica diz o que aconteceu: ' + P2.S().diary.facts.at(-1).text);
  confere(P2.erros.length === 0, 'sem erros na página' + (P2.erros.length ? ': ' + P2.erros.join(' | ') : ''));
  P2.w.close();

  await terminar(P);
  confere(P.$$('.roll .die').length === 1, 'um dado só');
  confere(P.$('.oracle').textContent.includes('(d20: ') && !/d6/.test(P.$('#log-col').textContent), 'oráculo em d20 e nenhum d6 na tela');
  confere(P.$('.roll .risk') && P.$('.roll .risk').textContent === 'Risco: Arriscado', 'cartão mostra o risco');
  confere(P.$('.roll .cq').textContent === 'Se falhar: ser descoberto', 'cartão mostra a consequência');
  confere(pips(P) === 4, 'vida cai de 6 para 4');
  confere(P.w.__prompts.at(-1).includes('quer no fim: salvar a vila'), 'resposta do herói por dentro vai ao mestre também na jogada');

  // 3. Desesperado: mudar de ideia devolve a ação
  const rolls = P.$$('.roll').length;
  await jogar(P, 'DESESPERADO pulo', () => { const b = btn(P, '#log-col', 'Mudar de ideia'); if (b) click(P, b); });
  confere(P.$('#input').value === 'DESESPERADO pulo', 'mudar de ideia devolve a ação para a caixa');
  confere(P.$$('.roll').length === rolls, 'mudar de ideia não deixa cartão nem rola dado');
  confere(P.$('#notice').textContent.includes('mudou de ideia'), 'aviso de que mudou de ideia');
  confere(P.w.__prompts.at(-1).includes(' contra 10 → '), 'o mestre lê a rolagem d20 com a Dificuldade');

  // 4. Desesperado: rolar, e gastar Determinação se puder
  P.w.eval("S.diceQueue=[{sides:20,value:3}]");
  const det0 = P.S().hero.det;
  await jogar(P, 'DESESPERADO pulo', () => { const r = btn(P, '#log-col', 'Rolar d20'); if (r) click(P, r); const g = btn(P, '#log-col', 'Gastar 1 Determinação'); if (g) click(P, g); });
  const last = P.$$('.roll').at(-1);
  confere(last.textContent.includes('Risco: Desesperado'), 'teste desesperado mostra o risco');
  confere(P.S().hero.det === det0 - 1 && last.textContent.includes('1 Determinação gasta'), 'gastar Determinação desconta 1 e aparece no cartão');
  confere(P.S().hero.hp === 3, 'falha virou sucesso com custo: desesperado tira 1 de vida (4 para 3)');

  // 5. Poder e descanso
  await jogar(P, 'PODER faísca');
  confere(P.S().hero.energy === 5 && P.$('#sheet').textContent.includes('5/6'), 'usar a habilidade gasta mana');
  P.w.eval('S.clocks.find(c => c.id === S.hero.missions[0].clock).value = 5');
  await jogar(P, 'DESCANSO');
  confere(P.S().hero.hp === 5 && P.S().hero.energy === 6, 'descanso recupera vida e mana');
  confere(P.S().hero.missions.length === 0 && !P.$('#sheet').textContent.includes('Achar a água'), 'prazo vencido no descanso tira a missão da ficha');
  confere(P.$('#diary').textContent.includes('Missão falhou (o prazo acabou): Achar a água. Consequência: a vila parte.'), 'a missão falhada fica no diário');
  confere(/falhou porque o prazo acabou: a vila parte\. Narre/.test(P.w.__ultimo.aconteceu || ''), 'o mestre recebe a ordem de narrar a consequência');

  // 6. Melhoria
  P.w.eval('S.hero.advances=1; renderSide()');
  click(P, btn(P, '#sheet', 'Escolher melhoria'));
  confere(!P.$('#dlg').classList.contains('hidden'), 'janela de melhoria abre');
  confere(P.$('#dlg-box').textContent.includes('(máximo +5)') && P.$$('#dlg-box select')[0].textContent.includes('Corpo'), 'em d20 o atributo sobe até +5');
  click(P, btn(P, '#dlg-box', 'Pedir 3 sugestões'));
  await until(() => btn(P, '#dlg-box', 'Muralha'), 3000, 'sugestões');
  click(P, btn(P, '#dlg-box', 'Muralha'));
  click(P, btn(P, '#dlg-box', 'Aplicar'));
  confere(P.S().hero.abilities.some(a => a.name === 'Muralha') && P.$('#dlg').classList.contains('hidden'), 'habilidade sugerida pelo mestre entra na ficha');

  // 7. Morte e outro herói (letalidade dramática, dados 1 e 1)
  P.w.eval("S.rules.lethality='dramatic'; S.diceQueue=[{sides:20,value:5}]");
  await jogar(P, 'MORTE');
  confere(P.S().hero.dead === true && P.$$('.roll').at(-1).textContent.includes('Última chance'), 'vida zerada rola a última chance; na dramática, 5 é morte');
  confere(P.$$('.roll').at(-1).querySelectorAll('.die').length === 1 && P.$$('.roll').at(-1).textContent.includes('d20 sem atributo'), 'a última chance é um d20');
  confere(!P.$('#endbox').classList.contains('hidden') && P.$('#compose-row').classList.contains('hidden'), 'herói morto troca a caixa de ação pelo fim');
  click(P, btn(P, '#endbox', 'Criar outro herói'));
  confere(P.$('#dlg-box').textContent.includes('Ponto forte (+4)'), 'o novo herói também ganha +4');
  const ins = P.$$('#dlg-box input'); ins[0].value = 'Lia';
  P.$('#dlg-box textarea').value = 'irmã de Odair';
  click(P, btn(P, '#dlg-box', 'Começar com este herói'));
  await until(() => !busy(P) && P.S().hero.name === 'Lia' && P.$$('.gm').length > 0 && P.$$('.gm').at(-1).textContent.includes('cova'), 8000, 'novo herói');
  confere(!P.S().hero.dead && P.S().diary.facts.some(f => /morreu/.test(f.text)) && !P.$('#compose-row').classList.contains('hidden'), 'novo herói entra no mesmo mundo e o jogo continua');
  await until(() => { const st = P.w.__store['data/users/u1/campanha']; return st && st.hero.name === 'Lia' && st.rules.genre === 'heroica'; }, 5000, 'salvar');
  confere(true, 'campanha com o novo herói é salva');
  confere(P.erros.length === 0, 'sem erros na página' + (P.erros.length ? ': ' + P.erros.join(' | ') : ''));
  P.w.close();

  // 8. Campanha antiga: conversão com cópia guardada
  const velha = JSON.parse(require('fs').readFileSync(path.join(REPO, 'exemplos/campanha-antiga.json'), 'utf8'));
  P = await abrir({ 'data/users/u1/campanha': velha });
  await until(() => !P.$('#dlg').classList.contains('hidden'), 8000, 'janela de conversão');
  confere(P.$('#dlg-box').textContent.includes('Regras novas para esta campanha'), 'campanha antiga abre a janela de regras novas');
  confere(P.$$('#dlg-box select')[0].value === 'sistema', 'tipo de mundo sugerido pelo texto da campanha');
  click(P, btn(P, '#dlg-box', 'Pedir proposta'));
  await until(() => P.$('#dlg-box').textContent.includes('Passo sombrio'), 3000, 'proposta');
  click(P, btn(P, '#dlg-box', 'Aplicar regras novas'));
  await until(() => P.S().rules, 3000, 'aplicar');
  const C = P.S();
  confere(C.rules.genre === 'sistema' && C.hero.level === 1 && C.hero.personal === 4 && C.hero.abilities[0].name === 'Passo sombrio', 'conversão aplica módulos, habilidade e memória perdida da proposta');
  confere(C.turn === 29 && C.hero.hp === 5 && C.log.length === 1, 'conversão mantém turno, vida e história');
  confere(Object.keys(P.w.__store).some(k => k.includes('/guardadas/antes-das-regras-5')), 'cópia de antes fica em Campanhas guardadas');
  confere(P.erros.length === 0, 'sem erros na página' + (P.erros.length ? ': ' + P.erros.join(' | ') : ''));
  P.w.close();
  // 9. Campanha em 2d6 (sem a marca) joga como antes, também com o toque
  const curta = JSON.parse(require('fs').readFileSync(path.join(REPO, 'exemplos/campanha-curta.json'), 'utf8'));
  P = await abrir({ 'data/users/u1/campanha': { ...curta, settings: { manual: true, tier: 'default' } } });
  await until(() => P.S() && !P.$('#s-game').classList.contains('hidden'), 8000, 'abrir 2d6');
  await ateOCartao(P, 'Eu rastejo até a porta.', '2d6');
  confere(!btn(P, '#log-col', 'Rolar d20') && !P.$('.roll .dc'), 'campanha 2d6 pede 2d6, sem Dificuldade');
  await terminar(P, '2d6');
  confere(P.$$('.roll .die').length === 2 && P.$$('.oracle').at(-1).textContent.includes('(d6: ') && !('system' in P.S()), 'campanha 2d6 rola 2 dados e oráculo d6');
  confere(P.erros.length === 0, 'sem erros na página' + (P.erros.length ? ': ' + P.erros.join(' | ') : ''));
  P.w.close();
  // 10. Registro da sessão: conta por fora da campanha
  const REG = 'data/users/u1/registro';
  const registro = Q => Q.w.__store[REG];
  P = await abrir();
  await until(() => !P.$('#s-setup').classList.contains('hidden'), 8000, 'setup');
  click(P, P.$$('#presets .chip')[1]); click(P, P.$('#b-start'));
  await until(() => P.$$('.gm').length >= 1 && !busy(P), 8000, 'abertura');
  await jogar(P, 'Eu rastejo até a porta.');
  await jogar(P, 'FALHA forçar a porta');
  await until(() => registro(P) && registro(P).errors === 1, 5000, 'registro');
  confere(registro(P).turns === 1 && registro(P).errors === 1 && Object.values(registro(P).rolls).reduce((a, b) => a + b, 0) === 1, 'conta 1 jogada, 1 teste e 1 erro; a abertura não conta');
  await P.w.eval('dirty = true; flush()'); await sleep(50);
  const banco = JSON.parse(P.w.localStorage.getItem('__mock_db'));
  confere(banco['data/users/u1/campanha'].v === 2 && !Object.keys(banco['data/users/u1/campanha']).some(k => /sess|registro/i.test(k)), 'a campanha salva não ganha campo novo');
  P.w.close();
  P = await abrir(banco);
  await until(() => P.S() && !P.$('#s-game').classList.contains('hidden'), 8000, 'recarregar');
  const verSessao = async () => { click(P, P.$('#b-menu')); click(P, btn(P, '#menu-box', 'Como foi a sessão')); await until(() => P.$('#session-report'), 5000, 'relatório'); };
  await verSessao();
  const relatorio = () => P.$('#session-report').value;
  confere(P.$$('#session-box .score').length === 5 && P.$('#session-note').maxLength === 200 && P.$('#session-report').readOnly, 'o menu tem nota de 1 a 5, frase de 200 letras e o relatório só para ler');
  confere(relatorio().includes('Jogadas: 1 · Erros: 1') && relatorio().includes('d20'), 'o relatório sobrevive a recarregar');
  confere(!relatorio().includes(P.S().hero.name) && !relatorio().includes('vendeu a água') && !relatorio().includes('descoberto'), 'o relatório não leva nome, segredo nem história');
  click(P, btn(P, '#session-box', '4'));
  P.$('#session-note').value = 'o toque cansa'; P.$('#session-note').dispatchEvent(new P.w.Event('change'));
  await until(() => registro(P).score === 4 && registro(P).note === 'o toque cansa' && relatorio().includes('o toque cansa'), 5000, 'nota');
  confere(relatorio().includes('Nota: 4 de 5') && btn(P, '#session-box', '4').getAttribute('aria-pressed') === 'true', 'nota e frase entram no relatório');
  click(P, btn(P, '#menu-box', 'Voltar')); click(P, btn(P, '#menu-box', 'Fechar'));
  await jogar(P, 'Eu rastejo até a porta.');
  await until(() => registro(P).turns === 2, 5000, 'segunda jogada');
  click(P, P.$('#b-menu')); click(P, btn(P, '#menu-box', 'Desfazer última jogada'));
  await until(() => registro(P).turns === 1, 5000, 'desfazer no registro');
  confere(Object.values(registro(P).rolls).reduce((a, b) => a + b, 0) === 1 && registro(P).errors === 1, 'desfazer tira a jogada da contagem');
  // Mais de 3 horas depois: outra sessão, e a anterior fica guardada
  const antiga = registro(P).start;
  P.w.eval(`(async () => { const r = ref('registro'), d = JSON.parse(JSON.stringify((await r.get()).data())); d.last =Date.now() - 4 * 3600e3; await r.set(d); })()`);
  await until(() => registro(P).last < Date.now() - 3 * 3600e3, 5000, 'envelhecer');
  await jogar(P, 'Eu rastejo até a porta.');
  await until(() => registro(P).start !== antiga, 5000, 'sessão nova');
  confere(registro(P).turns === 1 && P.w.__store[REG + '/sessoes/' + antiga].errors === 1, 'a sessão anterior fica guardada à parte');
  // Banco do registro fora do ar: o jogo segue
  P.w.eval(`window.__docDeSempre = ctx.db.doc;
    window.__fora = { get: async () => { throw new Error('fora'); }, set: async () => { throw new Error('fora'); } };
    window.__cai = () => { ctx.db.doc = p => p.includes('/registro') ? window.__fora : window.__docDeSempre(p); };
    window.__volta = () => { ctx.db.doc = window.__docDeSempre; };`);
  P.w.eval('__cai()');
  const falas = P.$$('.gm').length;
  await jogar(P, 'Eu rastejo até a porta.');
  confere(P.$$('.gm').length === falas + 1 && P.$('#err').classList.contains('hidden'), 'falha ao salvar o registro não interrompe o jogo');
  P.w.eval('__volta()');
  click(P, P.$('#b-menu')); click(P, btn(P, '#menu-box', 'Desfazer última jogada')); await sleep(200);
  confere(registro(P).turns === 1, 'desfazer a jogada que não foi salva não tira outra');
  P.w.eval('__cai()'); await jogar(P, 'Eu rastejo até a porta.');
  P.w.eval('__volta()'); await jogar(P, 'Eu rastejo até a porta.');
  await sleep(200);
  confere(registro(P).turns === 3, 'a jogada feita com o banco fora entra quando ele volta');
  // Vida 2 -> 0 -> 1 na última chance: perdeu 2, não 1
  // As jogadas de cima tiram vida e a última chance delas é sorteada: fixa o estado para não depender do dado
  P.w.eval("Object.assign(S.hero, { hp: 2, dead: false, pendingSequel: false, pendingLoss: false }); S.rules.lethality = 'dramatic'; S.diceQueue = [{ sides: 20, value: 20 }]");
  const perdida = registro(P).hpLost;
  await jogar(P, 'MORTE');
  await until(() => registro(P).turns === 4, 5000, 'jogada da última chance');
  confere(P.S().hero.hp === 1 && registro(P).hpLost === perdida + 2, 'a vida perdida conta o que a última chance devolveu');
  // Banco que não responde nem dá erro: a tela abre assim mesmo e a fila não fica presa
  P.w.eval("window.__nunca = () => new Promise(() => {}); ctx.db.doc = p => p.includes('/registro') ? { get: window.__nunca, set: window.__nunca, collection: () => ({ doc: () => ({ set: window.__nunca }) }) } : window.__docDeSempre(p);");
  click(P, P.$('#b-menu')); click(P, btn(P, '#menu-box', 'Como foi a sessão'));
  await until(() => P.$('#session-report'), 15000, 'relatório com o banco travado');
  confere(true, 'com o banco travado, "Como foi a sessão" abre');
  click(P, btn(P, '#menu-box', 'Voltar')); click(P, btn(P, '#menu-box', 'Fechar'));
  P.w.eval('__volta()');
  await jogar(P, 'Eu rastejo até a porta.');
  await until(() => registro(P).turns === 5, 15000, 'contagem depois do banco travado');
  confere(true, 'quando o banco volta, a contagem segue');
  // Demora para rolar e de novo na Determinação: as duas esperas cabem no que a plataforma dá a uma ferramenta (150 s)
  P.w.eval(`Object.assign(S.hero, { hp: 5, det: 1, dead: false }); S.diceQueue = [{ sides: 20, value: 3 }];
    window.__esperas = []; const espera = waitForTap, agora = Date.now.bind(Date); let pulo = 0; Date.now = () => agora() + pulo;
    waitForTap = (e, tok, ms, def) => { window.__esperas.push(ms); pulo += ms; return espera(e, tok, ms, def); };`);
  await jogar(P, 'Eu rastejo até a porta.');
  const [toque, oferta] = P.w.__esperas;
  confere(toque === 90000 && oferta > 0 && toque + oferta <= 130000, 'as esperas de um teste somam no máximo 130 s (' + P.w.__esperas.join(' + ') + ')');
  confere(P.erros.length === 0, 'sem erros na página' + (P.erros.length ? ': ' + P.erros.join(' | ') : ''));
  P.w.close();
  console.log(`fumaça: ${checagens} checagens, ` + (falhas ? falhas + ' falha(s)' : 'tudo certo'));
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
