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

// memoria: duas páginas com o mesmo objeto enxergam o mesmo banco.
async function abrir(store, memoria = {}, antes) {
  const erros = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) erros.push(e.message); });
  vc.on('error', e => erros.push(String(e)));
  const dom = await JSDOM.fromFile(PAGE, { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, url: 'file://' + PAGE, virtualConsole: vc,
    beforeParse(w) {
      Object.defineProperty(w, 'crypto', { value: webcrypto });
      w.TextEncoder = TextEncoder;   // o jsdom não traz; o navegador traz
      w.Element.prototype.scrollTo = function () {};
      w.matchMedia = () => ({ matches: true });
      const mem = memoria; Object.defineProperty(w, 'localStorage', { value: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } } });
      if (store) w.localStorage.setItem('__mock_db', JSON.stringify(store));
      w.eval('(' + instalar.toString() + ')()');
      if (antes) antes(w);   // ganchos que precisam valer desde a abertura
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
  // Lugar do módulo de outro modo de jogo: vazio neste repositório, então nada aparece.
  click(P, P.$('#b-menu'));
  confere(!P.$('#m-modo'), 'sem módulo, o menu não oferece outro modo');
  let abriu = 0;
  P.w.ModoExtra = { nome: 'Outro modo', abrir: () => { abriu++; } };
  click(P, P.$('#b-menu'));
  confere(P.$('#m-modo') && P.$('#m-modo').textContent === 'Outro modo', 'com módulo, o menu oferece o modo pelo nome dele');
  click(P, P.$('#m-modo'));
  confere(abriu === 1 && P.$('#menu').classList.contains('hidden'), 'tocar abre o modo e fecha o menu');
  delete P.w.ModoExtra;
  confere(P.$$('script[src]').some(s => s.getAttribute('src') === 'lancer/entrada.js'), 'a página carrega o lugar do módulo');
  confere(P.erros.length === 0, 'o lugar do módulo carrega sem erro' + (P.erros.length ? ': ' + P.erros.join(' | ') : ''));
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
  await arquivoDoDiario();
  console.log(`fumaça: ${checagens} checagens, ` + (falhas ? falhas + ' falha(s)' : 'tudo certo'));
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });

/* ---------- arquivo do diário ---------- */
async function arquivoDoDiario() {
  const E = require(path.join(REPO, 'app/engine.js'));
  const CAMP = 'data/users/u1/campanha';
  const campanha = (title = 'A seca') => {
    const C = E.newCampaign({ title, genre: 'Sertão', tone: 'Sombrio', name: 'Odair', concept: 'radialista', top: 'Mente', second: 'Lábia', created: title.length, rules: E.rulesFor('heroica') });
    C.log.push({ id: 'g1', kind: 'gm', text: 'O poço está seco.' });
    for (const f of ['Primeiro segredo do poço.', 'Segundo segredo do poço.', 'Terceiro segredo do poço.']) E.applyUpdate(C, { fact: f });
    return C;
  };
  const jogo = async (store, memoria) => {
    const P = await abrir(store, memoria);
    await until(() => P.S() && !P.$('#s-game').classList.contains('hidden'), 8000, 'abrir campanha');
    return P;
  };
  const banco = P => JSON.parse(P.w.localStorage.getItem('__mock_db'));
  const doArquivo = P => Object.entries(banco(P)).filter(([k]) => k.startsWith(CAMP + '/arquivo/')).flatMap(([, v]) => v.itens);
  const textosNoBanco = P => doArquivo(P).map(e => e.text);
  const textos = P => P.S().diary.archive.map(e => e.text);
  const salvar = async P => { await P.w.eval('dirty = true; flush()'); await sleep(60); };
  const tirar = (P, n = 0) => P.w.eval(`Engine.applyUpdate(S, { remove_facts: [S.diary.facts[${n}].id] })`);
  const semErros = (P, onde) => confere(P.erros.length === 0, onde + ': sem erros na página ' + P.erros.join(' | '));
  const menu = (P, txt) => { click(P, P.$('#b-menu')); click(P, btn(P, '#menu-box', txt)); };
  // O mestre faz uma mudança no diário e, se pedido, a jogada falha depois dela.
  const mestre = (P, mudancas, falhar) => P.w.eval(`ctx.sample = async (i, o) => { for (const m of ${JSON.stringify(mudancas)}) {
    const x = typeof m === 'function' ? m() : m; if (x.fecharUltimoFio) delete x.fecharUltimoFio, x.close_threads = [S.diary.threads.at(-1).id];
    await o.tools.find(t => t.name === 'update_state').execute(x); }
    if (${!!falhar}) throw { code: 'sampling_disabled' }; return { text: 'Feito.' }; };`);

  // Gravar e reabrir
  let P = await jogo({ [CAMP]: campanha() });
  tirar(P); await salvar(P);
  confere(banco(P)[CAMP].archive.length === 1 && !('archive' in banco(P)[CAMP].diary), 'a campanha salva só a lista do arquivo, sem o conteúdo');
  confere(textosNoBanco(P).join() === 'Primeiro segredo do poço.', 'o conteúdo vai para um documento do arquivo');
  semErros(P, 'gravar o arquivo'); const gravado = banco(P); P.w.close();
  P = await jogo(gravado);
  await until(() => textos(P).length === 1, 5000, 'carregar o arquivo');
  confere(textos(P)[0] === 'Primeiro segredo do poço.', 'reabrindo, o arquivo volta');
  semErros(P, 'reabrir'); P.w.close();

  // Duas páginas no mesmo banco, e adoção do que a outra gravou
  const mem = {};
  P = await jogo({ [CAMP]: campanha() }, mem);
  const Q = await jogo(null, mem);
  tirar(P, 0); await salvar(P);
  tirar(Q, 1); Q.w.eval('baseRev = 99; S.rev = 99; highRev = 99'); await salvar(Q);
  confere(['Primeiro segredo do poço.', 'Segundo segredo do poço.'].every(t => textosNoBanco(P).includes(t)), 'duas páginas: os dois textos continuam nos documentos');
  P.w.eval(`__remoto('${CAMP}', ${JSON.stringify(banco(Q)[CAMP])})`);
  await until(() => textos(P).includes('Segundo segredo do poço.'), 5000, 'adotar o arquivamento da outra página');
  confere(true, 'o que a outra página arquivou aparece sem recarregar');
  semErros(P, 'duas páginas'); P.w.close(); Q.w.close();

  // Gravação do arquivo falha: a campanha espera
  P = await jogo({ [CAMP]: campanha() });
  await sleep(100); const antes = JSON.stringify(banco(P)[CAMP]);
  P.w.__falhar = '/arquivo/'; tirar(P); await salvar(P);
  confere(JSON.stringify(banco(P)[CAMP]) === antes && P.w.eval('dirty') === true, 'sem gravar o arquivo, a campanha não é gravada e continua pendente');
  P.w.__falhar = null; await salvar(P);
  confere(banco(P)[CAMP].archive.length === 1 && doArquivo(P).length === 1, 'quando volta, grava uma vez só, sem duplicar');

  // Documento do arquivo sumido: a lista não encolhe
  const semDoc = banco(P); Object.keys(semDoc).filter(k => k.includes('/arquivo/')).forEach(k => delete semDoc[k]); P.w.close();
  P = await jogo(semDoc); await sleep(200); await salvar(P);
  confere(banco(P)[CAMP].archive.length === 1, 'sem o conteúdo, a lista da campanha continua inteira');
  // ...e exportar avisa o que falta
  menu(P, 'Exportar'); await until(() => P.w.__downloads.length === 1, 5000, 'exportar incompleto');
  confere(P.$('#notice').textContent.includes('1 item do arquivo não foi encontrado'), 'exportação incompleta avisa quantos faltam: ' + P.$('#notice').textContent);
  // ...e copiar também
  Object.defineProperty(P.w.navigator, 'clipboard', { value: { writeText: async t => { P.w.__copiado = t; } } });
  menu(P, 'Copiar o diário'); await until(() => P.w.__copiado, 5000, 'copiar incompleto'); await sleep(50);
  confere(P.$('#notice').textContent.includes('Diário copiado. 1 item do arquivo não foi encontrado.'), 'cópia incompleta avisa quantos faltam: ' + P.$('#notice').textContent);
  semErros(P, 'arquivo sumido'); P.w.close();

  // Leitura do arquivo travada: a jogada acontece depois do limite, e um segundo envio é recusado
  P = await abrir({ ...gravado }, {}, w => { w.__pendurar = '/arquivo'; });
  await until(() => P.S() && !P.$('#s-game').classList.contains('hidden'), 8000, 'abrir com o arquivo travado');
  let pedidos = 0; P.w.__conta = () => pedidos++;
  P.w.eval("ctx.sample = async () => { __conta(); return { text: 'O vento sopra.' }; };");
  P.$('#input').value = 'olho em volta'; click(P, P.$('#b-send')); await sleep(100);
  P.$('#input').value = 'de novo'; click(P, P.$('#b-send')); await sleep(100);
  confere(P.$('#input').value === 'de novo' && pedidos === 0, 'enquanto espera o arquivo, a página está ocupada');
  await until(() => pedidos === 1 && P.$$('.gm').at(-1).textContent.includes('vento'), 12000, 'jogada com o arquivo travado');
  confere(banco(P)[CAMP].archive.length === 1, 'jogar sem o arquivo carregado não perde a lista');
  menu(P, 'Exportar'); await until(() => /carregar o arquivo/.test(P.$('#err').textContent), 12000, 'exportar travado');
  confere(P.w.__downloads.length === 0, 'sem ler o arquivo, não exporta pela metade');
  Object.defineProperty(P.w.navigator, 'clipboard', { value: { writeText: async t => { P.w.__copiado = t; } } });
  menu(P, 'Copiar o diário'); await until(() => P.w.__copiado, 12000, 'copiar travado'); await sleep(50);
  confere(P.$('#notice').textContent.includes('sem parte do Arquivo, que não carregou'), 'sem ler o arquivo, a cópia sai e avisa que falta: ' + P.$('#notice').textContent);
  semErros(P, 'arquivo travado'); P.w.close();

  // Jogada que falha depois de arquivar, e Desfazer
  P = await jogo({ [CAMP]: campanha() });
  tirar(P, 0); await salvar(P);
  mestre(P, [{ remove_facts: [P.S().diary.facts[0].id] }], true);
  await jogar(P, 'eu espero');
  confere(textos(P).join() === 'Primeiro segredo do poço.' && P.S().archive.length === 1, 'jogada que falhou não deixa nada no arquivo: ' + textos(P));
  mestre(P, [{ thread: 'Fio que nasce e morre na jogada' }, { fecharUltimoFio: true }]);
  await jogar(P, 'eu espero');
  confere(textos(P).length === 2, 'fio criado e fechado na jogada está no arquivo');
  menu(P, 'Desfazer'); await sleep(200);
  confere(textos(P).join() === 'Primeiro segredo do poço.' && banco(P)[CAMP].archive.length === 1, 'desfeito, o fio não reaparece no arquivo: ' + textos(P));
  confere(!('archive' in banco(P)['data/users/u1/espelho'].diary), 'a cópia espelho não leva o conteúdo');
  semErros(P, 'falha e desfazer');

  // Exportar leva o arquivo; importar em banco vazio mostra de novo
  menu(P, 'Exportar'); await until(() => P.w.__downloads.length === 1, 5000, 'exportar');
  const arquivo = P.w.__downloads[0].data; P.w.close();
  confere(arquivo.includes('Primeiro segredo do poço.'), 'a exportação leva o conteúdo arquivado');
  P = await abrir(); await until(() => !P.$('#s-setup').classList.contains('hidden'), 8000, 'setup');
  P.w.__arquivo = arquivo; P.w.eval('importGame({ text: async () => window.__arquivo })');
  await until(() => P.S() && textosNoBanco(P).length === 1, 5000, 'importar');
  const importado = banco(P); P.w.close();
  P = await jogo(importado); await until(() => textos(P).length === 1, 5000, 'reabrir importada');
  confere(textos(P)[0] === 'Primeiro segredo do poço.', 'importada e reaberta, o arquivo aparece');

  // Outra campanha não vê o arquivo da anterior; a guardada continua com o dela
  P.w.__nova = campanha('Outra história'); await P.w.eval('replaceWith(async () => Engine.migrate(window.__nova), "Outra.")'); await sleep(300);
  confere(P.S().title === 'Outra história' && textos(P).length === 0 && P.S().archive.length === 0, 'outra campanha não mostra o arquivo da anterior');
  const guardada = () => Object.entries(banco(P)).find(([k, v]) => k.includes('/guardadas/') && v.titulo === 'A seca')[1];
  confere(!('archive' in guardada().S.diary) && guardada().S.archive.length === 1, 'a campanha guardada leva só a lista');
  P.w.__velha = guardada(); await P.w.eval('openSaved(window.__velha)'); await until(() => textos(P).length === 1, 5000, 'reabrir guardada');
  confere(textos(P)[0] === 'Primeiro segredo do poço.', 'reabrindo a guardada, o arquivo aparece');
  semErros(P, 'trocar de campanha'); P.w.close();

  // Arquivo que não grava não se perde ao trocar de campanha
  P = await jogo({ [CAMP]: campanha() }); await sleep(100);
  P.w.__falhar = '/arquivo/'; tirar(P);
  P.w.__nova = campanha('Outra história'); await P.w.eval('replaceWith(async () => Engine.migrate(window.__nova), "Outra.")'); await sleep(200);
  const semFalha = banco(P); P.w.close();
  P = await jogo(semFalha); await sleep(200);
  P.w.__velha = Object.entries(banco(P)).find(([k]) => k.includes('/guardadas/'))[1];
  await P.w.eval('openSaved(window.__velha)'); await until(() => textos(P).length === 1, 5000, 'guardada com conteúdo');
  await salvar(P);
  confere(textosNoBanco(P).join() === 'Primeiro segredo do poço.', 'o texto que não tinha sido gravado vai junto e é gravado depois');
  semErros(P, 'trocar sem gravar'); P.w.close();

  // Outro aparelho grava enquanto o arquivo está sendo gravado
  P = await jogo({ [CAMP]: campanha() }); await sleep(100);
  P.w.__atrasar = { trecho: '/arquivo/', ms: 200 };
  tirar(P); const gravando = P.w.eval('dirty = true; flush()'); await sleep(50);
  const outro = banco(P)[CAMP]; outro.rev += 10; outro.by = 'outro'; outro.location = 'Feira';
  // grava sem avisar esta página, como um aviso do servidor que atrasa
  P.w.localStorage.setItem('__mock_db', JSON.stringify({ ...banco(P), [CAMP]: outro }));
  await gravando; await sleep(300);
  confere(banco(P)[CAMP].location === 'Feira' && P.S().location === 'Feira', 'a jogada do outro aparelho não é sobrescrita');
  const guardadas = Object.entries(banco(P)).filter(([k]) => k.startsWith(CAMP + '/guardadas/')).map(([, v]) => v);
  confere(guardadas.some(g => g.S.archive.length === 1), 'o que não tinha sido salvo aqui fica em Campanhas guardadas');

  // Duas gravações do arquivo pedidas juntas: a primeira demora mais que a segunda
  P.w.__atrasar = { trecho: '/arquivo/', ms: 200 };
  const um = `{ uid: 'u-um', kind: 'fact', text: 'Texto um.', turn: 0, place: '', why: 'done' }`;
  await P.w.eval(`(async () => { arq.cache.set('u-um', ${um}); const a = arq.write(); await wait(30); __atrasar.ms = 1;
    arq.cache.set('u-dois', { ...${um}, uid: 'u-dois', text: 'Texto dois.' }); await Promise.all([a, arq.write()]); await wait(300); })()`);
  confere(textosNoBanco(P).includes('Texto um.') && textosNoBanco(P).includes('Texto dois.'), 'duas gravações juntas: os dois textos ficam');
  // Arquivo grande divide em documentos, e nada muda de documento
  P.w.__atrasar = null;
  const onde = () => new Map(Object.entries(banco(P)).filter(([k]) => k.includes('/arquivo/')).flatMap(([k, v]) => v.itens.map(e => [e.uid, k])));
  const antesOnde = onde();
  await P.w.eval(`(() => { for (let k = 0; k < 600; k++) arq.cache.set('g' + k, { uid: 'g' + k, kind: 'fact', text: 'x'.repeat(400), turn: 0, place: '', why: 'done' }); return arq.write(); })()`);
  const docs = Object.entries(banco(P)).filter(([k]) => k.includes('/arquivo/'));
  confere(docs.length > 1 && docs.every(([, v]) => new TextEncoder().encode(JSON.stringify(v)).length <= E.LIMITS.archivePage), 'arquivo grande vai para vários documentos, cada um dentro do limite');
  confere([...antesOnde].every(([u, k]) => onde().get(u) === k) && doArquivo(P).length === new Set(doArquivo(P).map(e => e.uid)).size, 'nenhuma entrada muda de documento nem se repete');
  semErros(P, 'gravações'); P.w.close();

  // O jogador vê o arquivo e traz de volta
  P = await jogo({ [CAMP]: campanha() }); await sleep(100);
  const det = () => P.$('#diary details');
  const itens = () => P.$$('#diary details .arqv');
  confere(!det(), 'sem nada guardado, o diário não mostra o Arquivo');
  const maldoso = '<img src=x onerror="window.__xss=1">';
  P.w.eval(`Engine.applyUpdate(S, { fact: ${JSON.stringify(maldoso)} }); Engine.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id] }, { fix: true }); renderSide()`);
  tirar(P, 0); P.w.eval('renderSide()');
  confere(det() && !det().open && det().querySelector('summary').textContent === 'Arquivo (2)', 'o Arquivo aparece fechado, com a contagem');
  confere(itens()[0].textContent.includes('Primeiro segredo do poço.') && itens()[0].textContent.includes('Fato · saiu no turno 0'), 'o mais novo vem primeiro, com tipo e turno');
  confere(!P.$('#diary img') && P.w.__xss === undefined && itens()[1].textContent.includes(maldoso) && itens()[1].textContent.includes('erro corrigido'), 'texto do arquivo entra como texto, e o erro corrigido é marcado');
  det().open = true; P.w.eval('renderSide()');
  confere(det().open, 'aberto pelo jogador, continua aberto quando a tela redesenha');
  P.w.eval("window.__sample = ctx.sample; ctx.sample = (i, o) => new Promise((_, no) => o.signal.addEventListener('abort', () => no({ code: 'cancelled' })));");
  P.$('#input').value = 'espero'; click(P, P.$('#b-send')); await sleep(100);
  confere(itens().length === 2 && itens().every(i => i.querySelector('button').disabled), 'durante a jogada, Trazer de volta fica desligado');
  click(P, P.$('#b-stop')); await until(() => !busy(P), 5000, 'parar'); await sleep(50);
  confere(itens().every(i => !i.querySelector('button').disabled), 'depois da jogada, o botão volta');
  P.w.eval('undo = Engine.clone(S); undo.turn = S.turn - 1');
  click(P, btn(P, '#diary details', 'Trazer de volta'));
  confere(P.S().diary.facts.some(f => f.text === 'Primeiro segredo do poço.') && det().querySelector('summary').textContent === 'Arquivo (1)' && det().open, 'Trazer de volta recoloca o fato e a contagem cai');
  confere(P.w.eval('undo') === null, 'trazer de volta encerra o Desfazer da jogada anterior');
  await until(() => banco(P)[CAMP].archive.length === 1 && banco(P)[CAMP].diary.facts.length === 3, 5000, 'salvar a volta');
  // Recusa: pessoa de nome repetido
  P.w.eval("Engine.applyUpdate(S, { npc: { name: 'Iolanda' } }); Engine.applyUpdate(S, { remove_npc: S.diary.npcs[0].id }); Engine.applyUpdate(S, { npc: { name: 'Iolanda' } }); renderSide()");
  click(P, itens()[0].querySelector('button'));
  confere(P.$('#notice').textContent.includes('Já existe alguém chamado') && itens().length === 2, 'a recusa aparece no aviso e o item fica no arquivo');
  // Cópia do diário
  Object.defineProperty(P.w.navigator, 'clipboard', { value: { writeText: async t => { P.w.__copiado = t; } } });
  menu(P, 'Copiar o diário'); await until(() => P.w.__copiado, 5000, 'copiar'); await sleep(50);   // o aviso da cópia sai antes de a janela fechar
  confere(/\nARQUIVO\n[\s\S]*Iolanda/.test(P.w.__copiado) && P.w.__copiado.includes(maldoso), 'a cópia do diário leva o Arquivo');
  // Revisar diário diz que arquiva
  P.w.eval("Engine.applyUpdate(S, { thread: 'Achar o poço' }); openReview(); review.items = [{ i: { type: 'thread', id: S.diary.threads[0].id }, on: true }]; renderReview()");
  confere(P.$('#review-box').textContent.includes('Arquivar o fio “Achar o poço”') && P.$('#review-box').textContent.includes('vão para o Arquivo'), 'o Revisar diário fala em arquivar');
  semErros(P, 'tela do arquivo'); P.w.close();

  // Resumos antigos: só para ler
  P = await jogo({ [CAMP]: campanha() }); await sleep(100);
  P.w.eval("S.diary.summary = 'O herói chegou à vila.'; S.log.push({ id: 'r1', kind: 'gm', text: 'x' }); Engine.applySummary(S, ['r1'], 'Resumo novo.'); renderSide(); scheduleSave()");
  const resumo = P.$('#diary details .arqv');
  confere(resumo && resumo.textContent.includes('Resumo · saiu no turno 0') && resumo.textContent.includes('chegou à vila') && !resumo.querySelector('button'), 'o resumo antigo aparece no Arquivo, sem botão');
  Object.defineProperty(P.w.navigator, 'clipboard', { value: { writeText: async t => { P.w.__copiado = t; } } });
  menu(P, 'Copiar o diário'); await until(() => P.w.__copiado, 5000, 'copiar resumo'); await sleep(50);   // o aviso da cópia sai antes de a janela fechar
  confere(/ARQUIVO\n- Resumo · saiu no turno 0: O herói chegou à vila\./.test(P.w.__copiado), 'e vai na cópia do diário');
  semErros(P, 'resumo antigo'); P.w.close();
}
