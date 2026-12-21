'use strict';
// Mapa do código: lista as definições de topo do motor e do script da página, com as linhas onde ficam.
// Serve para a sessão ler só o trecho que vai mudar, em vez do arquivo inteiro.
// Uso: npm run mapa            (tudo)
//      npm run mapa -- texto   (só as definições cujo nome contém "texto", com o intervalo de linhas)
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(__dirname, '..');
// Recuo das definições de topo: 2 espaços dentro do IIFE do motor; 0 no script da página.
const ARQUIVOS = [
  { nome: 'app/engine.js', recuo: 2 },
  { nome: 'app/index.html', recuo: 0, soScript: true },
];
const NOME = '[A-Za-z_$][\\w$]*';

function definicoes(texto, recuo, soScript) {
  const linhas = texto.split('\n');
  const funcao = new RegExp(`^ {${recuo}}(?:async\\s+)?function\\s*\\*?\\s*(${NOME})`);
  const constante = new RegExp(`^ {${recuo}}(?:const|let)\\s+(${NOME})\\s*=`);
  const achadas = [];
  let dentro = !soScript;
  linhas.forEach((l, i) => {
    if (soScript) {
      if (/<script>/.test(l)) { dentro = true; return; }
      if (/<\/script>/.test(l)) { dentro = false; return; }
    }
    if (!dentro) return;
    const m = l.match(funcao) || l.match(constante);
    if (m) achadas.push({ nome: m[1], inicio: i + 1 });
  });
  achadas.forEach((d, k) => { d.fim = k + 1 < achadas.length ? achadas[k + 1].inicio - 1 : linhas.length; });
  return { total: linhas.length, achadas };
}

function mapa(filtro) {
  const saida = [];
  for (const a of ARQUIVOS) {
    const { total, achadas } = definicoes(fs.readFileSync(path.join(RAIZ, a.nome), 'utf8'), a.recuo, a.soScript);
    if (filtro) {
      const f = filtro.toLowerCase();
      achadas.filter(d => d.nome.toLowerCase().includes(f))
        .forEach(d => saida.push(`${a.nome}:${d.inicio}-${d.fim} ${d.nome}`));
      continue;
    }
    saida.push(`${a.nome} (${total} linhas, ${achadas.length} definições)`);
    let linha = ' ';
    for (const d of achadas) {
      const item = ` ${d.inicio} ${d.nome}`;
      if (linha.length + item.length > 110) { saida.push(linha); linha = ' '; }
      linha += item;
    }
    if (linha.trim()) saida.push(linha);
  }
  if (filtro && !saida.length) saida.push(`Nenhuma definição com "${filtro}".`);
  return saida.join('\n');
}

if (require.main === module) console.log(mapa(process.argv[2]));
module.exports = { mapa, definicoes };
