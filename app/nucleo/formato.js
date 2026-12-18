/* Formatação do texto do mestre. Código puro: só separa em partes; quem desenha na tela
   usa sempre textContent, então HTML vindo do modelo nunca vira marcação. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RPG = Object.assign(root.RPG || {}, factory());
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // **negrito** e *itálico*; o resto é texto.
  function tokensInline(str) {
    str = String(str == null ? '' : str);
    const re = /(\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
    const out = [];
    let ultimo = 0, m;
    while ((m = re.exec(str))) {
      if (m.index > ultimo) out.push({ tipo: 'texto', texto: str.slice(ultimo, m.index) });
      const tok = m[0];
      out.push({ tipo: tok.startsWith('**') ? 'negrito' : 'italico', texto: tok.replace(/^\*+|\*+$/g, '') });
      ultimo = m.index + tok.length;
    }
    if (ultimo < str.length) out.push({ tipo: 'texto', texto: str.slice(ultimo) });
    return out;
  }

  // Parágrafos separados por linha em branco; dentro de cada um, uma lista de linhas.
  function paragrafos(text) {
    return String(text || '').split(/\n{2,}/).map(p => p.trim()).filter(Boolean).map(p => p.split('\n'));
  }

  return { tokensInline, paragrafos };
});
