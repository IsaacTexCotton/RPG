/* Estado da campanha. Código puro: nada de tela, rede ou relógio escondido. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./dados.js'));
  else root.RPG = Object.assign(root.RPG || {}, factory(root.RPG));
})(typeof self !== 'undefined' ? self : this, function (dados) {
  'use strict';
  const clamp = dados.clamp;

  const STATS = ['Corpo', 'Mente', 'Lábia', 'Furtividade'];
  const LIMITE_LOG = 48;   // passou disso, as cenas mais antigas viram resumo
  const LOTE_RESUMO = 24;
  const MAX_BYTES = 200 * 1024; // folga abaixo dos 256 KiB de um documento

  function novaCampanha(f, agora) {
    const stats = {};
    STATS.forEach(n => { stats[n] = 0; });
    stats[f.top] = 2;
    stats[f.second] = 1;
    return {
      v: 1, rev: 0, created: agora != null ? agora : Date.now(),
      title: f.title || 'Campanha sem nome', genre: f.genre, tone: f.tone, limits: f.limits || '',
      hero: { name: f.name, concept: f.concept, stats, hp: 6, hpMax: 6, items: [], bond: '' },
      location: '', clocks: [], secrets: '',
      diary: { summary: '', facts: [], npcs: [], threads: [] },
      log: [], turn: 0, settings: { manual: false, tier: 'default' },
    };
  }

  // Completa um documento salvo por uma versão antiga ou incompleto.
  function normalizar(S) {
    S.hero = S.hero || {}; S.hero.stats = S.hero.stats || {};
    STATS.forEach(n => { if (typeof S.hero.stats[n] !== 'number') S.hero.stats[n] = 0; });
    S.hero.items = S.hero.items || []; S.clocks = S.clocks || []; S.log = S.log || [];
    S.diary = S.diary || {};
    S.diary.facts = S.diary.facts || []; S.diary.npcs = S.diary.npcs || [];
    S.diary.threads = S.diary.threads || []; S.diary.summary = S.diary.summary || '';
    S.settings = S.settings || { manual: false, tier: 'default' };
    S.secrets = S.secrets || '';
    return S;
  }

  // Aplica o que o mestre pediu em update_state. Muda S e devolve:
  //  visiveis: linhas para mostrar na tela; zerou: vida em 0; aviso e retorno: o que o mestre recebe de volta.
  function atualizar(S, i) {
    i = i || {};
    const hero = S.hero, visiveis = [];
    if (Number.isFinite(i.hp_delta) && i.hp_delta) {
      const d = Math.trunc(i.hp_delta);
      hero.hp = clamp(hero.hp + d, 0, hero.hpMax);
      if (d) visiveis.push('Vida ' + (d > 0 ? '+' : '−') + Math.abs(d));
    }
    (Array.isArray(i.add_items) ? i.add_items : []).slice(0, 5).forEach(x => {
      x = String(x).trim().slice(0, 80);
      if (x && hero.items.length < 30) { hero.items.push(x); visiveis.push('Item: ' + x); }
    });
    (Array.isArray(i.remove_items) ? i.remove_items : []).slice(0, 5).forEach(x => {
      x = String(x).trim().toLowerCase();
      if (!x) return;
      const k = hero.items.findIndex(it => it.toLowerCase().includes(x) || x.includes(it.toLowerCase()));
      if (k >= 0) { visiveis.push('Perdeu: ' + hero.items[k]); hero.items.splice(k, 1); }
    });
    if (typeof i.location === 'string' && i.location.trim()) S.location = i.location.trim().slice(0, 100);
    if (typeof i.bond === 'string' && i.bond.trim()) hero.bond = i.bond.trim().slice(0, 200);

    let completo = null;
    if (i.clock && i.clock.name) {
      const nm = String(i.clock.name).trim().slice(0, 60);
      const max = clamp(parseInt(i.clock.max) || 6, 2, 12);
      let c = S.clocks.find(x => x.name.toLowerCase() === nm.toLowerCase());
      if (!c) { if (S.clocks.length >= 8) S.clocks.shift(); c = { name: nm, value: 0, max }; S.clocks.push(c); }
      if (i.clock.max) c.max = max;
      const antes = c.value;
      c.value = clamp(parseInt(i.clock.value) || 0, 0, c.max);
      if (c.value !== antes) visiveis.push('Relógio “' + c.name + '” ' + c.value + '/' + c.max);
      if (c.value >= c.max) completo = c.name;
    }
    if (typeof i.remove_clock === 'string' && i.remove_clock.trim()) {
      const k = S.clocks.findIndex(x => x.name.toLowerCase() === i.remove_clock.trim().toLowerCase());
      if (k >= 0) S.clocks.splice(k, 1);
    }
    if (typeof i.fact === 'string' && i.fact.trim()) {
      S.diary.facts.push(i.fact.trim().slice(0, 300));
      if (S.diary.facts.length > 60) S.diary.facts.shift();
    }
    if (i.npc && i.npc.name) {
      const nm = String(i.npc.name).trim().slice(0, 60), note = String(i.npc.note || '').trim().slice(0, 300);
      const n = S.diary.npcs.find(x => x.name.toLowerCase() === nm.toLowerCase());
      if (n) n.note = note;
      else { S.diary.npcs.push({ name: nm, note }); if (S.diary.npcs.length > 40) S.diary.npcs.shift(); }
    }
    if (typeof i.thread === 'string' && i.thread.trim()) {
      S.diary.threads.push(i.thread.trim().slice(0, 200));
      if (S.diary.threads.length > 20) S.diary.threads.shift();
    }
    if (typeof i.close_thread === 'string' && i.close_thread.trim()) {
      const q = i.close_thread.trim().toLowerCase();
      const k = S.diary.threads.findIndex(t => t.toLowerCase().includes(q) || q.includes(t.toLowerCase()));
      if (k >= 0) S.diary.threads.splice(k, 1);
    }

    const zerou = hero.hp === 0;
    const aviso = completo
      ? 'O relógio “' + completo + '” está completo: a consequência acontece agora.'
      : (zerou ? 'O herói caiu: narre as consequências (morte, captura ou inconsciência, conforme a cena).' : undefined);
    return {
      visiveis, zerou, aviso,
      retorno: { ok: true, vida: hero.hp, itens: hero.items, local: S.location, relogios: S.clocks, aviso },
    };
  }

  // Anotações secretas do mestre: até 6000 caracteres por chamada e 9000 no total.
  function gravarSegredos(S, i) {
    const t = String((i && i.text) || '').slice(0, 6000);
    if (i && i.mode === 'append') S.secrets = (S.secrets ? S.secrets + '\n' : '') + t;
    else S.secrets = t;
    S.secrets = S.secrets.slice(-9000);
  }

  // Resumo das cenas antigas.
  const precisaComprimir = S => S.log.length > LIMITE_LOG;
  const antigas = S => S.log.slice(0, LOTE_RESUMO);
  function aplicarResumo(S, ids, texto) {
    const t = String(texto || '').trim();
    if (!t) return false;
    S.diary.summary = t.slice(0, 2500);
    S.log = S.log.filter(e => !ids.includes(e.id));
    return true;
  }

  // Tamanho em bytes do documento salvo (UTF-8).
  const tamanhoBytes = S => new TextEncoder().encode(JSON.stringify(S)).length;

  // Rede de segurança: se o documento passar do limite, descarta as cenas mais antigas
  // (mantendo ao menos 4). Devolve quantas descartou.
  function aparar(S, max) {
    max = max || MAX_BYTES;
    let tirou = 0;
    while (S.log.length > 4 && tamanhoBytes(S) > max) { S.log.shift(); tirou++; }
    return tirou;
  }

  return { STATS, LIMITE_LOG, LOTE_RESUMO, MAX_BYTES, novaCampanha, normalizar, atualizar, gravarSegredos,
    precisaComprimir, antigas, aplicarResumo, tamanhoBytes, aparar };
});
