/* Dados e resultados. Código puro: roda no navegador (window.RPG) e no Node (require). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RPG = Object.assign(root.RPG || {}, factory());
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const OUT_TXT = { full: 'Sucesso pleno', cost: 'Sucesso com custo', fail: 'Falha' };

  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  // Fonte de aleatoriedade do navegador/Node, sem viés (rejeita o resto da divisão).
  // Devolve uma função n => inteiro de 1 a n.
  function fonteSegura() {
    const c = (typeof crypto !== 'undefined' && crypto) || globalThis.crypto;
    return function (n) {
      const a = new Uint32Array(1);
      const lim = Math.floor(4294967296 / n) * n;
      let x;
      do { c.getRandomValues(a); x = a[0]; } while (x >= lim);
      return (x % n) + 1;
    };
  }

  // 10 ou mais: pleno; 7 a 9: custo; 6 ou menos: falha.
  function resultadoDe(total) { return total >= 10 ? 'full' : total >= 7 ? 'cost' : 'fail'; }

  // Teste: 2d6 mais o atributo. `fonte` existe para os testes poderem fixar os dados.
  function rolarTeste(mod, fonte) {
    fonte = fonte || fonteSegura();
    const dice = [fonte(6), fonte(6)];
    const total = dice[0] + dice[1] + mod;
    return { dice, total, out: resultadoDe(total) };
  }

  function respostaOraculo(d) { return d <= 2 ? 'não' : d <= 4 ? 'sim, mas com complicação' : 'sim'; }
  function oraculo(fonte) {
    fonte = fonte || fonteSegura();
    const d = fonte(6);
    return { d, r: respostaOraculo(d) };
  }

  // Dados soltos: de 1 a 10 dados, de 2 a 100 lados.
  function rolarDados(count, sides, fonte) {
    fonte = fonte || fonteSegura();
    const n = clamp(parseInt(count) || 1, 1, 10);
    const l = clamp(parseInt(sides) || 6, 2, 100);
    const dice = Array.from({ length: n }, () => fonte(l));
    return { count: n, sides: l, dice, sum: dice.reduce((a, b) => a + b, 0) };
  }

  return { OUT_TXT, clamp, fonteSegura, resultadoDe, rolarTeste, respostaOraculo, oraculo, rolarDados };
});
