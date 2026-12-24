'use strict';
// Teste de ponta a ponta da página, com Claude simulado, em tela de celular e de PC.
// Uso: node testes/e2e/jogo.test.js   (sai com código 1 se algo falhar)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { instalar } = require('./mock-claude');

const PAGINA = 'file://' + path.resolve(__dirname, '../../app/index.html');
const SAIDA = path.resolve(__dirname, 'saida');
const DOC = 'data/users/u1/campanha';
const TELAS = [
  { nome: 'celular', viewport: { width: 390, height: 780 } },
  { nome: 'pc', viewport: { width: 1280, height: 800 } },
];

// Só as falhas aparecem; DETALHE=1 mostra também as checagens que passaram.
const DETALHE = process.env.DETALHE === '1';
let falhas = 0, checagens = 0, telaAtual = '';
function confere(ok, msg) {
  checagens++;
  if (!ok || DETALHE) console.log((ok ? 'ok   ' : 'FALHA') + ' ' + (telaAtual ? '[' + telaAtual + '] ' : '') + msg);
  if (!ok) falhas++;
}
// A jogada acabou quando não há botão Parar nem "pensando". Toca para rolar e, se o jogo oferecer Determinação, aceita o resultado.
async function esperaParar(page) {
  await page.waitForTimeout(150);
  for (let i = 0; i < 400; i++) {
    for (const texto of ['Rolar d20', 'Aceitar']) {
      const b = page.locator('#log-col button', { hasText: texto });
      if (await b.count()) await b.first().click();
    }
    if (await page.evaluate(() => !document.querySelector('#b-stop:not(.hidden)') && !document.querySelector('.thinking'))) break;
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(250);
}
async function jogar(page, texto) {
  await page.fill('#input', texto);
  await page.click('#b-send');
  await esperaParar(page);
}
const salvo = (page, chave = DOC) => page.evaluate(k => window.__store[k], chave);
async function esperaSalvar(page, cond) {
  await page.waitForFunction(([k, c]) => { const d = window.__store[k]; return d && new Function('d', 'return ' + c)(d); }, [DOC, cond], { timeout: 8000 });
}
const pips = page => page.locator('.pip.on').count();
async function abreMenu(page) { await page.click('#b-menu'); await page.waitForSelector('#menu:not(.hidden)'); }
const botaoMenu = (page, texto) => page.locator('#menu-box button', { hasText: texto });

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const browser = await chromium.launch();
  for (const tela of TELAS) {
    telaAtual = tela.nome;
    if (DETALHE) console.log('\n== ' + tela.nome + ' ==');
    const page = await (await browser.newContext({ viewport: tela.viewport })).newPage();
    const erros = [];
    page.on('pageerror', e => erros.push('pageerror: ' + e.message));
    page.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
    await page.addInitScript(instalar);

    await page.goto(PAGINA);
    await page.waitForSelector('#s-setup:not(.hidden)');
    await page.screenshot({ path: path.join(SAIDA, tela.nome + '-setup.png') });

    // Sessão zero e abertura
    await page.click('#presets .chip:nth-child(2)');
    await page.selectOption('#f-kind', 'heroica');   // vida 6, como nos testes de antes da etapa 2
    await page.click('#b-start');
    await page.waitForFunction(() => document.querySelectorAll('.gm').length >= 1);
    await esperaParar(page);
    confere(await pips(page) === 6, 'vida começa em 6');
    confere((await page.textContent('#sheet')).includes('Poço seco de Santa Rita'), 'local definido pelo mestre aparece na ficha');
    confere((await page.textContent('#sheet')).includes('facão'), 'itens do mestre aparecem na ficha');

    // Jogada com teste, oráculo e dano. O cartão espera o toque, já com a Dificuldade.
    await page.fill('#input', 'Eu rastejo até a porta dos fundos da casa do prefeito.');
    await page.click('#b-send');
    const rolar = page.locator('#log-col button', { hasText: 'Rolar d20' });
    await rolar.waitFor();
    confere(await page.locator('.roll .dc').textContent() === 'Dificuldade Normal (10)' && await page.locator('.roll .die').count() === 0, 'o cartão mostra a Dificuldade antes do dado');
    confere(await rolar.isVisible() && await rolar.evaluate(b => { const r = b.getBoundingClientRect(); return r.height >= 30 && r.right <= innerWidth; }), 'o botão de rolar cabe na tela e dá para tocar');
    await page.screenshot({ path: path.join(SAIDA, tela.nome + '-toque.png') });
    await esperaParar(page);
    confere(await page.locator('.roll').count() === 1, 'cartão de rolagem aparece');
    const dados1 = await page.$$eval('.roll .die', n => n.map(x => Number(x.textContent)));
    confere(dados1.length === 1 && dados1.every(v => v >= 1 && v <= 20), 'um d20, entre 1 e 20');
    confere(await pips(page) === 4, 'vida cai de 6 para 4');
    confere((await page.textContent('#diary')).includes('Prefeito Valdemar'), 'NPC vai para o diário');
    confere((await page.textContent('#diary')).includes('Lembra: Viu o herói entrar pela porta dos fundos.'), 'lembrança do NPC aparece no diário');
    await page.screenshot({ path: path.join(SAIDA, tela.nome + '-jogo.png') });

    // Segredo fora da tela, mas presente no prompt seguinte
    const corpo = await page.evaluate(() => document.body.innerText);
    confere(!corpo.includes('vendeu a água'), 'segredo do mestre não aparece na tela');
    const ultimoPrompt = await page.evaluate(() => window.__prompts[window.__prompts.length - 1]);
    confere(ultimoPrompt.includes('vendeu a água'), 'segredo é enviado ao mestre no prompt');
    confere(!(ultimoPrompt.split('=== AGORA ===')[1] || '').includes('vendeu a água'), 'segredo fica fora do trecho da jogada');

    // Salvamento no documento principal
    await esperaSalvar(page, 'd.hero.hp===4');
    const doc = await salvo(page);
    confere(doc.v === 2 && doc.hero.hp === 4 && doc.secrets.includes('prefeito') && doc.rev >= 1, 'campanha salva no documento principal (vida 4, segredos, revisão)');
    confere(JSON.stringify(doc).length < 256 * 1024, 'documento salvo cabe em 256 KiB');
    confere(await page.locator('#syncwarn.hidden').count() === 1, 'sem aviso de falha ao salvar');

    // Conversa fora do personagem não gasta a jogada
    const turnoAntes = (await salvo(page)).turn;
    await jogar(page, '((o relógio da seca avança sozinho?))');
    confere(await page.locator('.oocgm').count() === 1, 'resposta fora do personagem aparece em caixa própria');
    confere(await page.locator('.roll').count() === 1 && await pips(page) === 4, 'conversa fora do personagem não rola dados nem mexe na vida');
    await esperaSalvar(page, 'd.log.some(e=>e.kind==="oocgm")');
    confere((await salvo(page)).turn === turnoAntes, 'conversa fora do personagem não conta como turno');

    // Falha do mestre: a jogada volta, os dados já rolados ficam guardados
    await jogar(page, 'FALHA forçar a porta');
    confere(await page.locator('#err:not(.hidden)').count() === 1, 'erro do mestre aparece');
    confere((await page.inputValue('#input')) === 'FALHA forçar a porta', 'texto da jogada volta para a caixa');
    confere(await page.locator('.roll').count() === 1, 'a jogada que falhou sai do registro');
    await esperaSalvar(page, 'd.diceQueue.length===1');
    const fila = (await salvo(page)).diceQueue.map(x => x.value);
    await page.fill('#input', 'Entro pela porta dos fundos.');
    await page.click('#b-send'); await esperaParar(page);
    const dados2 = await page.$$eval('.roll .die', n => n.map(x => Number(x.textContent)));
    confere(dados2.slice(-1).join() === fila.join(), 'refazer a jogada usa os mesmos dados já rolados (sem rolar de novo para escolher)');
    confere(await pips(page) === 2, 'vida cai de 4 para 2 na jogada refeita');

    // Resposta maliciosa do mestre vira texto
    await jogar(page, 'XSS');
    confere(await page.evaluate(() => window.__xss) === undefined, 'HTML do mestre não executa script');
    confere(await page.locator('.gm img, .gm script').count() === 0, 'HTML do mestre não cria elementos');
    confere((await page.textContent('#log-col')).includes('<img src=x'), 'HTML do mestre aparece como texto');

    // Registro da sessão: cabe na tela e dá para copiar
    await abreMenu(page);
    await botaoMenu(page, 'Como foi a sessão').click();
    await page.waitForSelector('#session-report');
    confere((await page.inputValue('#session-report')).includes('Jogadas: 3 · Erros: 1'), 'registro da sessão conta as jogadas e o erro');
    confere(await page.locator('#menu-box').evaluate(b => b.scrollWidth <= b.clientWidth), 'o registro cabe na largura da janela');
    await page.screenshot({ path: path.join(SAIDA, tela.nome + '-sessao.png') });
    await botaoMenu(page, 'Voltar').click();
    await botaoMenu(page, 'Fechar').click();

    // Desfazer a última jogada
    const gmAntes = await page.locator('.gm').count();
    await abreMenu(page);
    confere(await botaoMenu(page, 'Desfazer última jogada').count() === 1, 'menu oferece desfazer');
    await botaoMenu(page, 'Desfazer última jogada').click();
    confere(await page.locator('.gm').count() === gmAntes - 1, 'desfazer tira a resposta do mestre');
    confere((await page.inputValue('#input')) === 'XSS', 'desfazer devolve o texto à caixa');
    await page.fill('#input', '');

    // Recarregar abre a mesma campanha
    await esperaSalvar(page, 'd.hero.hp===2');
    const logAntes = await page.locator('#log-col > *').count();
    await page.reload();
    await page.waitForSelector('#s-game:not(.hidden)');
    confere(await pips(page) === 2 && await page.locator('#log-col > *').count() === logAntes, 'recarregar reabre a campanha como estava');
    confere(await page.locator('#review:not(.hidden)').count() === 0, 'campanha nova não pede revisão do diário');

    // Exportar
    await abreMenu(page); await botaoMenu(page, 'Exportar campanha').click();
    await page.waitForFunction(() => window.__downloads.length === 1);
    const exp = await page.evaluate(() => window.__downloads[0]);
    const json = JSON.parse(exp.data);
    confere(/^mesa-de-rpg-.*\.json$/.test(exp.filename) && json.app === 'mesa-de-rpg' && json.campanha.hero.hp === 2, 'exportar gera arquivo com a campanha');

    // Outro aparelho avançou a campanha: esta página adota a versão mais nova
    const base = await salvo(page);
    await page.evaluate(([k, d]) => window.__remoto(k, d), [DOC, { ...base, rev: base.rev + 5, by: 'outro-aparelho', hero: { ...base.hero, hp: 1 } }]);
    await page.waitForFunction(() => document.querySelectorAll('.pip.on').length === 1, null, { timeout: 5000 });
    confere((await page.textContent('#notice')).includes('outro aparelho'), 'campanha avançada em outro aparelho é adotada, com aviso');

    // Painéis no celular
    if (tela.nome === 'celular') {
      await page.click('#b-sheet');
      await page.waitForTimeout(400);
      const x = await page.evaluate(() => document.querySelector('#sheet').getBoundingClientRect().left);
      confere(x >= 0, 'painel da ficha abre no celular');
      await page.click('#sheet .close');
    }

    // Arquivo do diário: o item e o botão cabem na tela e respondem ao toque
    await page.evaluate(() => { Engine.applyUpdate(S, { fact: 'Um fato comprido o bastante para quebrar em várias linhas no painel estreito do diário, sem estourar a largura.' });
      Engine.applyUpdate(S, { remove_facts: [S.diary.facts.at(-1).id] }); renderSide(); });
    if (tela.nome === 'celular') await page.click('#b-diary');
    await page.click('#diary details summary');
    const trazer = page.locator('#diary details button', { hasText: 'Trazer de volta' }).first();
    await trazer.scrollIntoViewIfNeeded(); await page.waitForTimeout(400);
    confere(await trazer.evaluate(b => { const r = b.getBoundingClientRect(), p = document.querySelector('#diary'); return r.height >= 30 && r.left >= 0 && r.right <= innerWidth && p.scrollWidth <= p.clientWidth; }), 'item do arquivo e botão cabem na tela');
    await page.screenshot({ path: path.join(SAIDA, tela.nome + '-arquivo.png') });
    await trazer.click();
    confere((await page.textContent('#diary ul.plain')).includes('Um fato comprido'), 'tocar em Trazer de volta devolve o fato');
    if (tela.nome === 'celular') await page.click('#diary .close');

    // Nova campanha guarda a atual; dá para reabrir
    await abreMenu(page);
    await botaoMenu(page, 'Nova campanha').click();
    await botaoMenu(page, 'Toque de novo').click();
    await page.waitForSelector('#s-setup:not(.hidden)');
    const guardadas = await page.evaluate(() => Object.keys(window.__store).filter(k => k.startsWith('data/users/u1/campanha/guardadas/')));
    confere(guardadas.length === 1, 'nova campanha guarda a anterior em vez de apagar');
    await abreMenu(page);
    await botaoMenu(page, 'Campanhas guardadas').click();
    await page.locator('#saved-list button', { hasText: 'Abrir' }).first().click();
    await page.waitForSelector('#s-game:not(.hidden)');
    confere(await pips(page) === 1, 'campanha guardada reabre com o estado dela');

    confere(erros.length === 0, 'sem erros no console' + (erros.length ? ': ' + erros.join(' | ') : ''));
    await page.context().close();
  }
  await browser.close();
  console.log(`e2e: ${checagens} checagens, ` + (falhas ? falhas + ' falha(s)' : 'tudo certo'));
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
