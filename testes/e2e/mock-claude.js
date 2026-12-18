'use strict';
// Claude simulado para os testes. A função `instalar` roda DENTRO da página (addInitScript),
// por isso é autocontida. Imita `claude.use('sample' | 'db' | 'user')`.
// Cenários pelo texto da jogada: "XSS" faz o mestre responder com HTML malicioso.
function instalar() {
  const store = {};
  const listeners = [];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  window.__store = store;
  window.__prompts = [];

  const snap = (path, fromCache) => ({
    exists: !!store[path],
    data: () => store[path],
    metadata: { fromCache: !!fromCache, hasPendingWrites: false },
  });
  const docRef = path => ({
    set: async d => {
      store[path] = JSON.parse(JSON.stringify(d));
      setTimeout(() => listeners.forEach(f => f(snap(path))), 10);
    },
    delete: async () => {
      delete store[path];
      listeners.forEach(f => f(snap(path)));
    },
    onSnapshot: n => {
      listeners.push(n);
      setTimeout(() => n(snap(path)), 30);
      return () => {};
    },
  });

  const sample = async (input, opts) => {
    window.__prompts.push(input);
    if (!opts || !opts.tools) return { text: 'Resumo novo.' };
    const T = Object.fromEntries(opts.tools.map(t => [t.name, t]));
    let texto;
    if (/SESSÃO ZERO CONCLUÍDA/.test(input)) {
      await T.write_secrets.execute({ text: 'O prefeito vendeu a água ao inimigo.' });
      await T.update_state.execute({
        location: 'Poço seco de Santa Rita',
        add_items: ['facão', 'lanterna', 'rádio quebrado'],
        bond: 'Irmã Doralice, dona da pensão',
        clock: { name: 'A seca chega ao fim', value: 1, max: 6 },
      });
      texto = 'O vento sobe do poço seco e arranha a lona da barraca. *Algo* respira lá embaixo.\n\nO rádio vibra. **Ninguém** responde.\n\nO que você faz?';
    } else if (/XSS/.test(input)) {
      texto = 'Cuidado: <img src=x onerror="window.__xss=1"> <script>window.__xss=2</script> fim.';
    } else {
      await T.roll_check.execute({ attribute: 'Furtividade', reason: 'entrar sem ser visto', stakes: 'ser descoberto' });
      await T.ask_oracle.execute({ question: 'Há guarda na porta?' });
      await T.update_state.execute({
        hp_delta: -2,
        fact: 'O prefeito mente.',
        npc: { name: 'Prefeito Valdemar', note: 'Nervoso, suado.' },
        clock: { name: 'A seca chega ao fim', value: 2 },
      });
      texto = 'A porta cede sem barulho. Lá dentro, alguém conta moedas.\n\nO que você faz?';
    }
    for (let i = 10; i <= texto.length + 9; i += 10) {
      if (opts.onText) opts.onText({ text: texto.slice(0, i), delta: '' });
      await sleep(20);
    }
    return { text: texto };
  };

  window.claude = {
    use: async n => ({ sample, db: { doc: docRef }, user: { id: async () => 'u1' } })[n] || null,
  };
}
module.exports = { instalar };
