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
async function jogar(P, texto, onCard) {
  P.$('#input').value = texto; click(P, P.$('#b-send'));
  await sleep(50);
  await until(() => {
    if (onCard) onCard();
    else { const a = btn(P, '#log-col', 'Aceitar'); if (a) click(P, a); }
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
  P.$('#f-kind').value = 'heroica'; P.$('#f-kind').dispatchEvent(new P.w.Event('change'));
  confere(P.$('#f-power').value === 'energy' && P.$('#f-ename').value === 'mana', 'trocar o tipo de mundo troca os módulos');
  P.$('#f-wants').value = 'salvar a vila';
  click(P, P.$('#b-start'));
  await until(() => P.$$('.gm').length >= 1 && !busy(P), 8000, 'abertura');
  const S1 = P.S();
  confere(S1.rules.power === 'energy' && S1.rules.progression === 'levels', 'campanha nasce com os módulos escolhidos');
  confere(pips(P) === 6 && P.$('#hp .det').textContent === '◆◆◆', 'cabeçalho mostra vida 6 e Determinação 3');
  confere(P.$('#sheet').textContent.includes('Faísca') && P.$('#sheet').textContent.includes('Achar a água'), 'habilidade e missão iniciais aparecem na ficha');
  confere(P.w.__prompts[0].includes('O que ele quer no fim: salvar a vila'), 'perguntas do herói vão ao mestre na abertura');

  // 2. Jogada comum: cartão com risco; Determinação oferecida só se não for sucesso pleno
  await jogar(P, 'Eu rastejo até a porta.');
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

  // 4. Desesperado: rolar, e gastar Determinação se puder
  P.w.eval("S.diceQueue=[{sides:6,value:1},{sides:6,value:2}]");
  const det0 = P.S().hero.det;
  await jogar(P, 'DESESPERADO pulo', () => { const r = btn(P, '#log-col', 'Rolar 2d6'); if (r) click(P, r); const g = btn(P, '#log-col', 'Gastar 1 Determinação'); if (g) click(P, g); });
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
  click(P, btn(P, '#dlg-box', 'Pedir 3 sugestões'));
  await until(() => btn(P, '#dlg-box', 'Muralha'), 3000, 'sugestões');
  click(P, btn(P, '#dlg-box', 'Muralha'));
  click(P, btn(P, '#dlg-box', 'Aplicar'));
  confere(P.S().hero.abilities.some(a => a.name === 'Muralha') && P.$('#dlg').classList.contains('hidden'), 'habilidade sugerida pelo mestre entra na ficha');

  // 7. Morte e outro herói (letalidade dramática, dados 1 e 1)
  P.w.eval("S.rules.lethality='dramatic'; S.diceQueue=[{sides:6,value:1},{sides:6,value:1}]");
  await jogar(P, 'MORTE');
  confere(P.S().hero.dead === true && P.$$('.roll').at(-1).textContent.includes('Última chance'), 'vida zerada rola a última chance; na dramática, 2 é morte');
  confere(!P.$('#endbox').classList.contains('hidden') && P.$('#compose-row').classList.contains('hidden'), 'herói morto troca a caixa de ação pelo fim');
  click(P, btn(P, '#endbox', 'Criar outro herói'));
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
  const velha = { v: 2, rev: 3, created: 5, turn: 29, title: 'Entregas da meia-noite', genre: 'Uma Janela de Sistema aparece para um entregador', tone: 'Sombrio', reviewed: true,
    hero: { name: 'Davi', concept: 'entregador', stats: { Corpo: 1, Mente: 2 }, hp: 5, hpMax: 6, items: ['bicicleta'] }, log: [{ id: 'a', kind: 'gm', text: 'O beco cheira a óleo.' }], diary: { npcs: [{ id: 3, name: 'Marta' }] } };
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
  console.log(`fumaça: ${checagens} checagens, ` + (falhas ? falhas + ' falha(s)' : 'tudo certo'));
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
