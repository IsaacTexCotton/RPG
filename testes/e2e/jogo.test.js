'use strict';
// Teste de ponta a ponta da página, com Claude simulado, em tela de celular e de PC.
// Uso: node testes/e2e/jogo.test.js   (sai com código 1 se algo falhar)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const { instalar } = require('./mock-claude');

const PAGINA = 'file://' + path.resolve(__dirname, '../../app/index.html');
const SAIDA = path.resolve(__dirname, 'saida');
const TELAS = [
  { nome: 'celular', viewport: { width: 390, height: 780 } },
  { nome: 'pc', viewport: { width: 1280, height: 800 } },
];

let falhas = 0;
function confere(ok, msg) {
  console.log((ok ? 'ok   ' : 'FALHA') + ' ' + msg);
  if (!ok) falhas++;
}
async function esperaJogadaTerminar(page, qtdGm) {
  await page.waitForFunction(
    n => document.querySelectorAll('.gm').length >= n && !document.querySelector('#b-stop:not(.hidden)'),
    qtdGm,
  );
  await page.waitForTimeout(300);
}

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const browser = await chromium.launch();
  for (const tela of TELAS) {
    console.log('\n== ' + tela.nome + ' ==');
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
    await page.click('#b-start');
    await esperaJogadaTerminar(page, 1);
    confere(await page.locator('.pip.on').count() === 6, 'vida começa em 6');
    confere((await page.textContent('#sheet')).includes('Poço seco de Santa Rita'), 'local definido pelo mestre aparece na ficha');
    confere((await page.textContent('#sheet')).includes('facão'), 'itens do mestre aparecem na ficha');

    // Uma jogada com teste, oráculo e dano
    await page.fill('#input', 'Eu rastejo até a porta dos fundos da casa do prefeito.');
    await page.click('#b-send');
    await esperaJogadaTerminar(page, 2);
    confere(await page.locator('.roll').count() === 1, 'cartão de rolagem aparece');
    const d = await page.$$eval('.roll .die', n => n.map(x => Number(x.textContent)));
    confere(d.length === 2 && d.every(v => v >= 1 && v <= 6), 'dados entre 1 e 6');
    confere(await page.locator('.pip.on').count() === 4, 'vida cai de 6 para 4');
    confere((await page.textContent('#diary')).includes('Prefeito Valdemar'), 'NPC vai para o diário');
    await page.screenshot({ path: path.join(SAIDA, tela.nome + '-jogo.png') });

    // Segredo fora da tela, mas presente no prompt seguinte
    const corpo = await page.evaluate(() => document.body.innerText);
    confere(!corpo.includes('vendeu a água'), 'segredo do mestre não aparece na tela');
    const ultimoPrompt = await page.evaluate(() => window.__prompts[window.__prompts.length - 1]);
    confere(ultimoPrompt.includes('vendeu a água'), 'segredo é enviado ao mestre no prompt');
    confere(!/AÇÃO DO JOGADOR:[\s\S]*vendeu a água/.test(ultimoPrompt.split('=== AGORA ===')[1] || ''), 'segredo fica fora do trecho da jogada');

    // Salvamento
    await page.waitForTimeout(1200);
    const salvo = await page.evaluate(() => Object.values(window.__store)[0]);
    confere(!!salvo && salvo.hero.hp === 4 && salvo.secrets.includes('prefeito'), 'campanha salva com vida 4 e segredos');
    confere(JSON.stringify(salvo).length < 256 * 1024, 'documento salvo cabe em 256 KiB');

    // Resposta maliciosa do mestre vira texto
    await page.fill('#input', 'XSS');
    await page.click('#b-send');
    await esperaJogadaTerminar(page, 3);
    const xss = await page.evaluate(() => window.__xss);
    confere(xss === undefined, 'HTML do mestre não executa script');
    confere(await page.locator('.gm img, .gm script').count() === 0, 'HTML do mestre não cria elementos');
    confere((await page.textContent('#log-col')).includes('<img src=x'), 'HTML do mestre aparece como texto');

    if (tela.nome === 'celular') {
      await page.click('#b-sheet');
      await page.waitForTimeout(400);
      const x = await page.evaluate(() => document.querySelector('#sheet').getBoundingClientRect().left);
      confere(x >= 0, 'painel da ficha abre no celular');
    }
    confere(erros.length === 0, 'sem erros no console' + (erros.length ? ': ' + erros.join(' | ') : ''));
    await page.context().close();
  }
  await browser.close();
  console.log('\n' + (falhas ? falhas + ' falha(s)' : 'tudo certo'));
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
