'use strict';
// Claude simulado para os testes. A função `instalar` roda DENTRO da página (addInitScript),
// por isso é autocontida. Imita `claude.use('sample' | 'db' | 'user' | 'downloads')`.
// O banco guarda tudo no localStorage da página, então sobrevive a recarregar (como o real, na conta).
// Cenários pelo texto da jogada: "XSS" faz o mestre responder com HTML malicioso;
// "FALHA" faz o mestre falhar depois de rolar os dados. Etapa 2: "DESESPERADO" pede um teste desesperado,
// "PODER" usa a primeira habilidade, "DESCANSO" descansa, "MORTE" zera a vida (última chance).
// A abertura cria 1 habilidade e 1 missão; o pedido de conversão e o de sugestões têm respostas fixas.
// Ganchos de teste: window.__store (documentos), window.__prompts, window.__downloads, window.__ultimo (resposta do descanso ao mestre),
// window.__remoto(path, dados) simula outro aparelho gravando.
// Banco com defeito, por trecho do caminho: window.__falhar (set recusa), window.__pendurar (get nunca responde),
// window.__atrasar = { trecho, ms } (set demora).
function instalar() {
  const CHAVE = '__mock_db';
  const lerTudo = () => { try { return JSON.parse(localStorage.getItem(CHAVE) || '{}'); } catch (_) { return {}; } };
  const gravarTudo = o => localStorage.setItem(CHAVE, JSON.stringify(o));
  const store = new Proxy({}, {
    get: (_, k) => lerTudo()[k],
    ownKeys: () => Object.keys(lerTudo()),
    getOwnPropertyDescriptor: (_, k) => (k in lerTudo() ? { enumerable: true, configurable: true, value: lerTudo()[k] } : undefined),
  });
  const ouvintes = [];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  window.__store = store;
  window.__prompts = [];
  window.__downloads = [];

  // O db real devolve data() congelado: o simulado faz igual, para a página não escrever no que leu.
  const gelar = o => { if (o && typeof o === 'object') { Object.values(o).forEach(gelar); Object.freeze(o); } return o; };
  const copia = d => (d === undefined ? undefined : gelar(JSON.parse(JSON.stringify(d))));
  const snap = path => {
    const d = lerTudo()[path];
    return { exists: d !== undefined, data: () => copia(d), metadata: { fromCache: false, hasPendingWrites: false } };
  };
  const avisar = path => ouvintes.filter(o => o.path === path).forEach(o => setTimeout(() => o.next(snap(path)), 5));
  const trecho = (t, path) => !!t && path.includes(t);
  const pendurar = path => trecho(window.__pendurar, path) ? new Promise(() => {}) : null;
  const docRef = path => ({
    path,
    get: async () => (await pendurar(path)) || snap(path),
    set: async d => {
      if (window.__atrasar && trecho(window.__atrasar.trecho, path)) await sleep(window.__atrasar.ms);
      if (trecho(window.__falhar, path)) throw { code: 'unavailable' };
      const t = lerTudo(); t[path] = JSON.parse(JSON.stringify(d)); gravarTudo(t); avisar(path); },
    delete: async () => { const t = lerTudo(); delete t[path]; gravarTudo(t); avisar(path); },
    onSnapshot: next => {
      const o = { path, next }; ouvintes.push(o);
      setTimeout(() => next(snap(path)), 20);
      return () => { const k = ouvintes.indexOf(o); if (k >= 0) ouvintes.splice(k, 1); };
    },
    collection: nome => ({
      doc: id => docRef(path + '/' + nome + '/' + id),
      get: async () => {
        await pendurar(path + '/' + nome);
        const pre = path + '/' + nome + '/', t = lerTudo();
        return { metadata: { fromCache: false }, docs: Object.keys(t).filter(k => k.startsWith(pre) && !k.slice(pre.length).includes('/')).map(k => ({ id: k.slice(pre.length), data: () => copia(t[k]) })) };
      },
    }),
  });
  window.__remoto = (path, dados) => docRef(path).set(dados);

  // Limites das ferramentas que a plataforma real impõe: fora deles, a chamada é recusada com invalid_request.
  const bytes = s => new Blob([s]).size;
  const foraDoLimite = tools => tools.find(t => !/^[A-Za-z0-9_-]{1,128}$/.test(t.name) || bytes(t.description) > 1024
    || (t.inputSchema && bytes(JSON.stringify(t.inputSchema)) > 4096));
  const sample = async (input, opts) => {
    window.__prompts.push(input);
    const ruim = opts && opts.tools && foraDoLimite(opts.tools);
    if (ruim) throw { code: 'invalid_request', message: 'tool ' + ruim.name + ' is over the size limit' };
    if (!opts || !opts.tools) return { text: 'Resumo novo da campanha até aqui.' };
    const T = Object.fromEntries(opts.tools.map(t => [t.name, t]));
    const agora = input.split('=== AGORA ===')[1] || '';
    let texto;
    if (/SESSÃO ZERO CONCLUÍDA/.test(agora)) {
      await T.write_secrets.execute({ text: 'O prefeito vendeu a água ao inimigo.' });
      await T.update_state.execute({
        location: 'Poço seco de Santa Rita',
        add_items: ['facão', 'lanterna', 'rádio quebrado'],
        bond: 'Irmã Doralice, dona da pensão',
        clock: { name: 'A seca chega ao fim', value: 1, max: 6 },
        add_abilities: [{ name: 'Faísca', effect: 'acende o que tocar', cost: 1 }],
        mission: { goal: 'Achar a água', reward: 'a gratidão da vila', failure: 'a vila parte', deadline: 6 },
      });
      texto = 'O vento sobe do poço seco e arranha a lona da barraca. *Algo* respira lá embaixo.\n\nO rádio vibra. **Ninguém** responde.\n\nO que você faz?';
    } else if (/O HERÓI ANTERIOR MORREU/.test(agora)) {
      await T.update_state.execute({ location: 'Cemitério de Santa Rita', add_items: ['vela'] });
      texto = 'A terra ainda está mole sobre a cova. Alguém deixou flores.';
    } else if (/FORA DO PERSONAGEM/.test(agora)) {
      texto = 'Claro: o relógio só avança quando o tempo passa.';
    } else if (/XSS/.test(agora)) {
      texto = 'Cuidado: <img src=x onerror="window.__xss=1"> <script>window.__xss=2</script> fim.';
    } else if (/FALHA/.test(agora)) {
      await T.roll_check.execute({ attribute: 'Corpo', reason: 'forçar a porta', risk: 'risky', consequence: 'barulho', harm: 'complication' });
      throw { code: 'sampling_disabled' };
    } else if (/DESESPERADO/.test(agora)) {
      await T.roll_check.execute({ attribute: 'Corpo', reason: 'pular entre os telhados', risk: 'desperate', consequence: 'cair na rua', harm: 'hp' });
      texto = 'As telhas estalam sob os pés.';
    } else if (/PODER/.test(agora)) {
      const id = Number((input.match(/HABILIDADES: #(\d+)/) || [])[1]);
      const r = await T.use_power.execute({ ability: id });
      texto = r.ok ? 'A faísca pula dos dedos.' : 'Nada acontece.';
    } else if (/DESCANSO/.test(agora)) {
      window.__ultimo = await T.update_state.execute({ rest: true });
      texto = 'A noite passa devagar.';
    } else if (/MORTE/.test(agora)) {
      await T.update_state.execute({ hp_delta: -99 });
      texto = 'Tudo escurece.';
    } else {
      await T.roll_check.execute({ attribute: 'Furtividade', reason: 'entrar sem ser visto', risk: 'risky', consequence: 'ser descoberto', harm: 'complication' });
      await T.ask_oracle.execute({ question: 'Há guarda na porta?' });
      await T.update_state.execute({
        hp_delta: -2,
        fact: 'O prefeito mente.',
        npc: { name: 'Prefeito Valdemar', note: 'Nervoso, suado.', remember: 'Viu o herói entrar pela porta dos fundos.' },
        clock: { name: 'A seca chega ao fim', value: 2 },
      });
      texto = 'A porta cede sem barulho. Lá dentro, alguém conta moedas.\n\nO que você faz?';
    }
    for (let i = 10; i <= texto.length + 9; i += 10) {
      if (opts.signal && opts.signal.aborted) throw { code: 'cancelled' };
      if (opts.onText) opts.onText({ text: texto.slice(0, i), delta: '' });
      await sleep(15);
    }
    return { text: texto };
  };
  sample.json = async input => {
    window.__prompts.push(input);
    if (/vai ganhar regras novas/.test(input)) return { habilidades: [{ name: 'Passo sombrio', effect: 'some nas sombras', cost: 2 }], perdidos: 2, motivo: 'O herói já mostrou isso no beco.' };
    if (/pode aprender uma habilidade nova/.test(input)) return { habilidades: [{ name: 'Muralha', effect: 'segura um golpe', cost: 2 }, { name: 'Eco', effect: 'ouve longe', cost: 1 }, { name: 'Sopro', effect: 'apaga o fogo', cost: 1 }] };
    return { itens: [] };
  };

  const downloads = { save: async ({ filename, data }) => { window.__downloads.push({ filename, data }); } };
  window.claude = {
    use: async n => ({ sample, db: { doc: docRef }, user: { id: async () => 'u1' }, downloads })[n] || null,
  };
}
module.exports = { instalar };
