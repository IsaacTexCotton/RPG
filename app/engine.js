/* Motor da Mesa de RPG: só regras e estado, sem tela nem rede. */
const Engine = (() => {
  'use strict';
  const STATS = ['Corpo', 'Mente', 'Lábia', 'Furtividade'];
  const LIMITS = { clocks: 8, facts: 60, factLen: 300, threads: 20, threadLen: 200, npcs: 40, secrets: 9000, items: 30, npcMemory: 8, npcMemoryLen: 200, archiveBudget: 6000, archivePage: 150000 };
  const SUMMARY_MAX = 4000, COMPACT_AT = 49, COMPACT_KEEP = 24, WORDS_MAX = 180, PARAS_MAX = 3, SCENE_MAX = 3;
  const OUT_TXT = { full: 'Sucesso pleno', cost: 'Sucesso com custo', fail: 'Falha' };
  const KINDS = ['gm', 'player', 'roll', 'oracle', 'dice', 'sys', 'ooc', 'oocgm'];
  const MOD_LIMITS = { abilities: 8, missions: 6, wounds: 3, level: 10, xpPerLevel: 5, statMax: 3, statMin: -3, poolMax: 12, textMax: 200 };

  /* ---------- núcleo de risco e módulos da campanha ---------- */
  const RISKS = { controlled: 'Controlado', risky: 'Arriscado', desperate: 'Desesperado' };
  const HARMS = ['complication', 'hp', 'wound', 'clock', 'item', 'capture'];
  const LETHALITY = {
    heroic: { label: 'Heroica', hp: 6, det: 3, last: { full: 'escape', cost: 'sequel', fail: 'loss' } },
    dramatic: { label: 'Dramática', hp: 6, det: 2, last: { full: 'escape', cost: 'sequel', fail: 'death' } },
    brutal: { label: 'Brutal', hp: 4, det: 1, last: { full: 'sequel', cost: 'death', fail: 'death' } } };
  const POWER = { none: 'Nenhum', energy: 'Energia', uses: 'Usos por descanso', personal: 'Custo pessoal', free: 'Livre com preço', mixed: 'Energia e custo pessoal' };
  const PROGRESSION = { levels: 'Níveis e missões', milestones: 'Marcos', none: 'Nenhuma' };
  const LAST_TXT = { escape: 'Escapa por pouco', sequel: 'Sobrevive com sequela', loss: 'Perda grave, sem morte', death: 'Morte' };
  // Sugestão por gênero (docs/regras.md). O jogador pode trocar qualquer módulo na Sessão Zero.
  const GENRES = [
    { key: 'sombria', label: 'Fantasia sombria', power: 'uses', progression: 'milestones', lethality: 'dramatic' },
    { key: 'heroica', label: 'Aventura e fantasia heroica', power: 'energy', energyName: 'mana', progression: 'levels', lethality: 'heroic' },
    { key: 'terror', label: 'Terror e investigação', power: 'personal', personalName: 'sanidade', progression: 'none', lethality: 'brutal' },
    { key: 'noir', label: 'Noir e suspense realista', power: 'none', progression: 'milestones', lethality: 'dramatic' },
    { key: 'super', label: 'Super-herói e anime', power: 'energy', energyName: 'energia', progression: 'levels', lethality: 'heroic' },
    { key: 'oculto', label: 'Ocultismo urbano', power: 'free', progression: 'milestones', lethality: 'dramatic' },
    { key: 'sistema', label: 'Sistema ou Janela', power: 'mixed', energyName: 'energia', personalName: 'memória', progression: 'levels', lethality: 'dramatic' }];
  // Campanha que ainda não escolheu os módulos: só o núcleo, sem poderes nem progressão.
  const LEGACY = { genre: '', lethality: 'heroic', power: 'none', progression: 'none', energyName: 'energia', personalName: 'sanidade' };
  const hasEnergy = r => r.power === 'energy' || r.power === 'mixed';
  const hasPersonal = r => r.power === 'personal' || r.power === 'mixed';
  const rulesOf = S => S.rules || LEGACY;
  function normRules(r) {
    if (!isObj(r)) return null;
    const g = GENRES.find(x => x.key === r.genre);
    return { genre: g ? g.key : '', lethality: LETHALITY[r.lethality] ? r.lethality : 'dramatic', power: POWER[r.power] ? r.power : 'none',
      progression: PROGRESSION[r.progression] ? r.progression : 'none',
      energyName: (str(r.energyName) || 'energia').slice(0, 30), personalName: (str(r.personalName) || 'sanidade').slice(0, 30) };
  }
  function rulesFor(key) { const g = GENRES.find(x => x.key === key) || GENRES[1]; return normRules({ ...g, genre: g.key }); }
  // Gênero sugerido pelo texto do mundo, para a conversão de uma campanha antiga.
  function guessGenre(text) {
    const t = normName(text);
    const tests = [['sistema', /sistema|janela|status|isekai|level|nivel/], ['terror', /terror|horror|assombr|investiga/], ['super', /super.?heroi|anime|poderes/],
      ['oculto', /ocult|magia urbana|bruxa|demon/], ['noir', /noir|detetive|policial|crime/], ['sombria', /sombri|dark/]];
    const hit = tests.find(([, re]) => re.test(t)); return hit ? hit[0] : 'heroica';
  }
  const statOf = (S, n) => S.hero.stats[n] - arr(S.hero.wounds).filter(w => w.stat === n).length;
  // A marca system: 'd20' escolhe o dado da campanha. Sem ela, 2d6 (D43).
  const isD20 = S => S.system === 'd20';
  const statMax = S => isD20(S) ? 5 : MOD_LIMITS.statMax;

  const clone = o => JSON.parse(JSON.stringify(o));
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const str = x => typeof x === 'string' ? x.trim() : '';
  const arr = x => Array.isArray(x) ? x : [];
  const int = (x, d) => { const n = parseInt(x, 10); return Number.isFinite(n) ? n : d; };
  const toId = x => int(String(x ?? '').replace('#', ''), 0);
  const normName = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/\([^)]*\)?/g, ' ').replace(/\s+/g, ' ').replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
  const rawName = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const sameName = (a, b) => rawName(a) === rawName(b) || (normName(a) !== '' && normName(a) === normName(b));
  const outcomeOf = t => t >= 10 ? 'full' : t >= 7 ? 'cost' : 'fail';
  // Fato que o próprio motor registra (missão, marco, relógio, última chance, morte): sempre guardado e inteiro,
  // mesmo acima do limite de fatos. Só o mestre é barrado pelo limite; o prompt avisa quando passa (diaryBlock).
  const sentence = s => { const t = String(s).trim(); return /[.!?…]$/.test(t) ? t : t + '.'; };
  function engineFact(S, text) { S.diary.facts.push({ id: S.nextId++, text: sentence(text), mark: true }); }

  /* ---------- arquivo do diário ---------- */
  // O que sai dos fatos, fios, pessoas e lembranças não é apagado. S.archive é a lista dos identificadores que valem
  // para esta versão da campanha (vai no save); S.diary.archive é o conteúdo, que a página guarda em documentos à parte.
  // Os ajudantes ficam num objeto só, para o mapa do código caber no limite.
  const filing = {
    kinds: ['fact', 'thread', 'npc', 'memory', 'summary'],
    wasNamed: 'Antes se chamava: ',
    keep(S, e) {
      const uid = `a${S.turn}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      S.archive.push(uid); S.diary.archive.push({ uid, turn: S.turn, place: S.location, ...e });
    },
    text(S, kind, x, why) { filing.keep(S, { kind, id: x.id, text: x.text, why, ...(x.mark && { mark: true }) }); },
    npc(S, n, why) {
      const text = [n.name + (n.note ? ': ' + n.note : ''), n.want && 'Quer: ' + n.want, n.view && 'Vê o herói assim: ' + n.view,
        arr(n.memory).length && 'Lembra: ' + n.memory.map(m => sentence(m.text)).join(' ')].filter(Boolean).map(sentence).join(' ');
      filing.keep(S, { kind: 'npc', id: n.id, text, why, npc: clone(n) });
    },
    // Nome trocado vira lembrança. Só maiúscula ou acento diferente não conta (quem chama confere).
    renamed(S, n, old) {
      if (!Array.isArray(n.memory)) n.memory = [];
      const text = filing.wasNamed + old;
      if (!n.memory.some(m => m.text === text)) n.memory.push({ id: S.nextId++, t: S.turn, text });
    },
    npcOf: (n, id) => ({ id: id(n), name: String(n.name), want: String(n.want ?? ''), view: String(n.view ?? ''), note: String(n.note ?? ''),
      memory: arr(n.memory).filter(m => isObj(m) && m.text != null).map(m => ({ id: id(m), t: int(m.t, 0), text: String(m.text) })) }),
    // Entrada que veio de um arquivo importado ou do banco: o que não dá para ler fica de fora.
    entry(e) {
      if (!isObj(e) || typeof e.uid !== 'string' || !filing.kinds.includes(e.kind) || typeof e.text !== 'string') return null;
      const o = { ...e, turn: int(e.turn, 0), place: String(e.place ?? ''), why: ['done', 'error', 'merged'].includes(e.why) ? e.why : 'done' };
      if (e.kind === 'npc') { if (!isObj(e.npc) || !str(e.npc.name)) return null; o.npc = filing.npcOf(e.npc, x => int(x.id, 0)); }
      if (e.kind === 'memory') { o.npcName = String(e.npcName ?? ''); o.t = int(e.t, 0); }
      return o;
    },
  };
  // Devolve ao diário, mesmo com a lista cheia (o mestre é avisado para enxugar). Número em uso: ganha outro.
  function unarchive(S, uid) {
    const d = S.diary, e = d.archive.find(x => x.uid === uid), no = erro => ({ ok: false, erro });
    if (!e || !S.archive.includes(uid)) return no('Este item não está mais no arquivo.');
    const free = (list, id) => { const k = Number.isInteger(id) && id > 0 && !list.some(x => x.id === id) ? id : S.nextId++; S.nextId = Math.max(S.nextId, k + 1); return k; };
    if (e.kind === 'fact') d.facts.push({ id: free(d.facts, e.id), text: e.text, ...(e.mark && { mark: true }) });
    else if (e.kind === 'thread') d.threads.push({ id: free(d.threads, e.id), text: e.text });
    else if (e.kind === 'npc') {
      const twin = d.npcs.find(x => sameName(x.name, e.npc.name));
      if (twin) return no(`Já existe alguém chamado “${twin.name}” no diário.`);
      d.npcs.push({ ...clone(e.npc), id: free(d.npcs, e.npc.id) });
    } else if (e.kind === 'memory') {
      const n = d.npcs.find(x => x.id === e.npcId) || d.npcs.find(x => sameName(x.name, e.npcName)) || d.npcs.find(x => x.memory.some(m => m.text === filing.wasNamed + e.npcName));
      if (!n) return no(`Esta lembrança é de ${e.npcName}, que não está no diário. Traga a pessoa de volta primeiro.`);
      n.memory.push({ id: free(n.memory, e.id), t: e.t, text: e.text }); n.memory.sort((a, b) => a.t - b.t);
    } else return no('Este item é só para ler.');
    S.archive = S.archive.filter(x => x !== uid); d.archive = d.archive.filter(x => x.uid !== uid);
    return { ok: true };
  }
  // Põe no diário o conteúdo da lista que já se conhece. Nunca mexe na lista: o que falta pode chegar depois.
  function fillArchive(S, mapa) {
    const tem = new Map(S.diary.archive.map(e => [e.uid, e]));
    S.diary.archive = S.archive.map(u => mapa.get(u) || tem.get(u)).filter(Boolean);
    return S;
  }
  function archivePages(lista, maxBytes = LIMITS.archivePage) {
    const enc = new TextEncoder(), size = x => enc.encode(JSON.stringify(x)).length, out = []; let used = 0;
    for (const e of lista) {
      const n = size(e) + 1;
      if (!out.length || used + n > maxBytes) { out.push([]); used = size({ itens: [] }); }
      out[out.length - 1].push(e); used += n;
    }
    return out;
  }

  /* ---------- formato do save ---------- */
  function migrate(raw) {
    const S = clone(raw), old = S.v !== 2;
    S.v = 2; S.rev = int(S.rev, 0); S.turn = int(S.turn, 0);
    if (!isD20(S)) delete S.system;
    for (const k of ['title', 'genre', 'tone', 'limits', 'location', 'secrets']) S[k] = S[k] == null ? '' : String(S[k]);
    const h = S.hero = isObj(S.hero) ? S.hero : {};
    h.name = String(h.name ?? ''); h.concept = String(h.concept ?? ''); h.bond = String(h.bond ?? '');
    h.stats = isObj(h.stats) ? h.stats : {}; STATS.forEach(n => { h.stats[n] = clamp(int(h.stats[n], 0), -5, 5); });
    h.hpMax = clamp(int(h.hpMax, 6), 1, 20); h.hp = clamp(int(h.hp, h.hpMax), 0, h.hpMax);
    h.items = arr(h.items).map(String);
    let next = int(S.nextId, 1);
    const all = [...arr(S.clocks), ...arr(S.diary?.facts), ...arr(S.diary?.threads), ...arr(S.diary?.npcs), ...arr(S.diary?.npcs).flatMap(n => isObj(n) ? arr(n.memory) : []), ...arr(h.wounds), ...arr(h.abilities), ...arr(h.missions)];
    all.forEach(x => { if (isObj(x) && Number.isInteger(x.id)) next = Math.max(next, x.id + 1); });
    const id = x => Number.isInteger(x.id) ? x.id : next++;
    const texts = l => arr(l).map(x => typeof x === 'string' ? { text: x } : x).filter(x => isObj(x) && x.text != null).map(x => ({ id: id(x), text: String(x.text), ...(x.mark && { mark: true }) }));
    S.clocks = arr(S.clocks).filter(c => isObj(c) && c.name).map(c => { const max = clamp(int(c.max, 6), 2, 12); return { id: id(c), name: String(c.name), value: clamp(int(c.value, 0), 0, max), max }; });
    const d = isObj(S.diary) ? S.diary : {};
    S.diary = { summary: String(d.summary ?? ''), facts: texts(d.facts), threads: texts(d.threads),
      npcs: arr(d.npcs).filter(n => isObj(n) && n.name).map(n => filing.npcOf(n, id)), archive: arr(d.archive).map(filing.entry).filter(Boolean) };
    S.archive = [...new Set(arr(S.archive).filter(x => typeof x === 'string' && x))];
    S.log = arr(S.log).filter(e => isObj(e) && KINDS.includes(e.kind) && (e.kind !== 'roll' || (arr(e.dice).length === (e.sides === 20 ? 1 : 2) && OUT_TXT[e.out]))).map((e, i) => {
      if (!e.id) e.id = 'm' + i; else e.id = String(e.id);
      if (['gm', 'player', 'dice', 'sys', 'ooc', 'oocgm'].includes(e.kind)) e.text = String(e.text ?? '');
      return e; });
    fillModules(S, id);
    S.nextId = next; S.sceneTurns = int(S.sceneTurns, 0);
    const dice = l => arr(l).filter(x => isObj(x) && Number.isInteger(x.sides) && Number.isInteger(x.value)).map(x => ({ sides: x.sides, value: x.value }));
    S.turnDice = dice(S.turnDice); S.diceQueue = dice(S.diceQueue);
    S.settings = { manual: !!S.settings?.manual, tier: ['quick', 'default', 'complex'].includes(S.settings?.tier) ? S.settings.tier : 'default' };
    S.reviewed = old ? false : S.reviewed !== false;
    return S;
  }
  // Ficha e regras dos módulos. Campos que a página antiga não conhece são guardados sem mudar nada nela.
  function fillModules(S, id) {
    S.rules = normRules(S.rules);
    const R = rulesOf(S), L = LETHALITY[R.lethality], h = S.hero, inner = isObj(S.inner) ? S.inner : {};
    S.inner = { matters: String(inner.matters ?? ''), fears: String(inner.fears ?? ''), wants: String(inner.wants ?? '') };
    S.veils = String(S.veils ?? '');
    if (S.rules) { h.hpMax = L.hp; h.hp = clamp(h.hp, 0, h.hpMax); }
    h.detMax = S.rules ? L.det : 0; h.det = clamp(int(h.det, h.detMax), 0, h.detMax);
    h.wounds = arr(h.wounds).filter(w => isObj(w) && w.name && STATS.includes(w.stat)).slice(0, MOD_LIMITS.wounds)
      .map(w => ({ id: id(w), name: String(w.name).slice(0, 60), stat: w.stat, grave: !!w.grave }));
    h.energyMax = hasEnergy(R) ? clamp(int(h.energyMax, 6), 1, MOD_LIMITS.poolMax) : 0; h.energy = clamp(int(h.energy, h.energyMax), 0, h.energyMax);
    h.personalMax = hasPersonal(R) ? clamp(int(h.personalMax, 6), 1, MOD_LIMITS.poolMax) : 0; h.personal = clamp(int(h.personal, h.personalMax), 0, h.personalMax);
    h.abilities = arr(h.abilities).filter(a => isObj(a) && a.name).slice(0, MOD_LIMITS.abilities)
      .map(a => ({ id: id(a), name: String(a.name).slice(0, 60), effect: String(a.effect ?? '').slice(0, 200), cost: clamp(int(a.cost, 1), 1, 3), used: !!a.used }));
    h.level = clamp(int(h.level, 1), 1, MOD_LIMITS.level); h.xp = clamp(int(h.xp, 0), 0, MOD_LIMITS.xpPerLevel - 1);
    h.advances = clamp(int(h.advances, 0), 0, 20);
    h.missions = arr(h.missions).filter(m => isObj(m) && m.goal).slice(0, MOD_LIMITS.missions)
      .map(m => ({ id: id(m), goal: String(m.goal).slice(0, 160), reward: String(m.reward ?? '').slice(0, 160), failure: String(m.failure ?? '').slice(0, 160), clock: Number.isInteger(m.clock) ? m.clock : null }));
    h.sequels = arr(h.sequels).filter(x => isObj(x) && STATS.includes(x.stat)).map(x => ({ stat: x.stat, text: String(x.text ?? '').slice(0, 200) }));
    h.debtClock = Number.isInteger(h.debtClock) ? h.debtClock : null;
    for (const k of ['dead', 'pendingSequel', 'pendingLoss']) h[k] = !!h[k];
  }
  function heroFrom(f, rules, system) {
    const d20 = system === 'd20', stats = {}; stats[f.top] = d20 ? 4 : 2; stats[f.second] = d20 ? 2 : 1;
    const L = LETHALITY[(rules || LEGACY).lethality];
    return { name: f.name, concept: f.concept, stats, hp: L.hp, hpMax: L.hp, items: [], bond: '' };
  }
  const innerFrom = f => ({ matters: str(f.matters).slice(0, 200), fears: str(f.fears).slice(0, 200), wants: str(f.wants).slice(0, 200) });
  function newCampaign(f) {
    const rules = normRules(f.rules) || rulesFor('heroica');
    return migrate({ v: 2, rev: f.rev || 0, created: f.created || 0, title: f.title || 'Campanha sem nome', genre: f.genre, tone: f.tone, limits: f.limits,
      veils: str(f.veils).slice(0, 300), inner: innerFrom(f), rules, hero: heroFrom(f, rules, f.system), system: f.system });
  }
  // Herói morto: outro herói no mesmo mundo, com diário, NPCs, relógios e segredos mantidos.
  function newHero(S, f) {
    const old = S.hero, N = clone(S);
    engineFact(N, `${old.name} morreu`);
    N.hero = heroFrom(f, N.rules, N.system); N.inner = innerFrom(f); N.sceneTurns = 0;
    return migrate(N);
  }
  // Campanha antiga ganha módulos. A cópia de antes fica guardada pela página.
  function convertRules(S, rules, proposal) {
    const N = clone(S), r = normRules(rules); if (!r) return null;
    N.rules = r; const h = N.hero;
    for (const k of ['det', 'detMax', 'energy', 'energyMax', 'personal', 'personalMax', 'level', 'xp', 'advances']) delete h[k];
    const M = migrate(N), p = isObj(proposal) ? proposal : {};
    arr(p.abilities).slice(0, MOD_LIMITS.abilities).forEach(a => { if (isObj(a) && str(a.name) && M.rules.power !== 'none')
      M.hero.abilities.push({ id: M.nextId++, name: str(a.name).slice(0, 60), effect: str(a.effect).slice(0, 200), cost: clamp(int(a.cost, 1), 1, 3), used: false }); });
    if (hasPersonal(M.rules)) M.hero.personal = clamp(M.hero.personalMax - clamp(int(p.lost, 0), 0, M.hero.personalMax - 1), 1, M.hero.personalMax);
    M.hero.abilities = M.hero.abilities.slice(0, MOD_LIMITS.abilities);
    return M;
  }

  /* ---------- mudanças de estado pedidas pelo mestre ---------- */
  function applyUpdate(S, i, opts = {}) {
    const visible = [], warnings = [], completed = [], orders = []; let sceneChanged = false, hurt = 0;
    const done = () => ({ visible, warnings, completed, orders, sceneChanged, hurt });
    if (!isObj(i)) return done();
    const hero = S.hero, d = S.diary;
    if (i.hp_delta != null && int(i.hp_delta, null) === null) warnings.push(`hp_delta "${i.hp_delta}" não é um número. A vida não mudou.`);
    else if (int(i.hp_delta, 0)) {
      const n = int(i.hp_delta, 0), antes = hero.hp; hero.hp = clamp(hero.hp + n, 0, hero.hpMax); hurt += Math.max(0, antes - hero.hp); visible.push('Vida ' + (n > 0 ? '+' : '−') + Math.abs(n));
    }
    for (const k of ['add_items', 'remove_items']) if (arr(i[k]).length > 10) warnings.push(`${k}: só os 10 primeiros foram aplicados.`);
    arr(i.add_items).slice(0, 10).forEach(x => { x = str(x).slice(0, 80); if (!x) return;
      if (hero.items.length >= LIMITS.items) warnings.push(`O herói já carrega ${LIMITS.items} itens. Remova algum antes de dar "${x}".`);
      else { hero.items.push(x); visible.push('Item: ' + x); } });
    arr(i.remove_items).slice(0, 10).forEach(x => { x = str(x).toLowerCase(); if (!x) return;
      const k = hero.items.findIndex(it => it.toLowerCase().includes(x) || x.includes(it.toLowerCase()));
      if (k >= 0) visible.push('Perdeu: ' + hero.items.splice(k, 1)[0]); else warnings.push(`O herói não tem o item "${x}".`); });
    if (str(i.location)) { const l = str(i.location).slice(0, 100); if (normName(l) !== normName(S.location)) sceneChanged = true; S.location = l; }
    if (i.scene_changed === true) sceneChanged = true;
    if (str(i.bond)) hero.bond = str(i.bond).slice(0, 200);

    if (i.remove_clock != null) { const k = S.clocks.findIndex(c => c.id === toId(i.remove_clock)); if (k >= 0) unlinkClock(S, S.clocks.splice(k, 1)[0].id); else warnings.push(`Não existe relógio ${i.remove_clock}.`); }
    if (isObj(i.clock)) {
      const q = i.clock, nm = str(q.name).slice(0, 60); let c = null, ok = true;
      if (q.id != null) { c = S.clocks.find(x => x.id === toId(q.id)); if (!c) { ok = false; warnings.push(`Não existe relógio ${q.id}.`); } }
      else if (nm) c = S.clocks.find(x => sameName(x.name, nm)); else ok = false;
      if (ok && !c) {
        if (S.clocks.length >= LIMITS.clocks) { ok = false; warnings.push(`Já existem ${LIMITS.clocks} relógios. Remova ou junte um antes de criar "${nm}".`); }
        else { c = { id: S.nextId++, name: nm, value: 0, max: clamp(int(q.max, 6), 2, 12) }; S.clocks.push(c); }
      }
      if (ok) {
        if (q.id != null && nm) c.name = nm;
        if (q.max != null) c.max = clamp(int(q.max, c.max), 2, 12);
        setClock(S, c, int(q.value, c.value), visible, completed, orders);
      }
    }

    const why = opts.fix ? 'error' : 'done';
    arr(i.remove_facts).forEach(x => { const k = d.facts.findIndex(f => f.id === toId(x)); if (k >= 0) filing.text(S, 'fact', d.facts.splice(k, 1)[0], why); else warnings.push(`Não existe fato ${x}.`); });
    const addText = (txt, list, max, len, um, plural) => {
      txt = str(txt); if (!txt || list.some(x => x.text.toLowerCase() === txt.toLowerCase())) return;
      if (txt.length > len) warnings.push(`${um} não foi guardado: passou de ${len} caracteres. Reescreva mais curto.`);
      else if (list.length >= max) warnings.push(`Já existem ${max} ${plural}. Feche ou junte alguns antes de criar outro.`);
      else list.push({ id: S.nextId++, text: txt });
    };
    addText(i.fact, d.facts, LIMITS.facts, LIMITS.factLen, 'O fato', 'fatos');
    arr(i.close_threads).forEach(x => { const k = d.threads.findIndex(f => f.id === toId(x)); if (k >= 0) filing.text(S, 'thread', d.threads.splice(k, 1)[0], why); else warnings.push(`Não existe fio ${x}.`); });
    addText(i.thread, d.threads, LIMITS.threads, LIMITS.threadLen, 'O fio', 'fios abertos');

    if (i.remove_npc != null) { const k = d.npcs.findIndex(n => n.id === toId(i.remove_npc)); if (k >= 0) filing.npc(S, d.npcs.splice(k, 1)[0], why); else warnings.push(`Não existe NPC ${i.remove_npc}.`); }
    if (isObj(i.npc)) {
      const q = i.npc, nm = str(q.name).slice(0, 60), same = nm && d.npcs.find(x => rawName(x.name) === rawName(nm)), like = nm && !same && d.npcs.find(x => sameName(x.name, nm)); let n = null;
      if (q.id != null) { n = d.npcs.find(x => x.id === toId(q.id));
        if (!n) warnings.push(`Não existe NPC ${q.id}.`);
        else if (same && same !== n) { warnings.push(`Já existe um NPC chamado "${nm}" (#${same.id}). Remova um dos dois antes de renomear.`); n = null; }
        else if (nm) { if (!opts.fix && rawName(n.name) !== rawName(nm)) filing.renamed(S, n, n.name); n.name = nm; }
      } else if (same) n = same;
      else if (like) warnings.push(`Já existe “${like.name}” (#${like.id}). Se for a mesma pessoa, use o número. Se for outra, dê um nome bem diferente de “${nm}”.`);
      else if (nm) { if (d.npcs.length >= LIMITS.npcs) warnings.push(`Já existem ${LIMITS.npcs} NPCs. Remova algum antes de criar "${nm}".`); else { n = { id: S.nextId++, name: nm, want: '', view: '', note: '' }; d.npcs.push(n); } }
      if (n) applyNpc(S, n, q, opts, warnings);
    }
    hurt += applyModules(S, i, opts, visible, warnings, completed, orders);
    return done();
  }
  // NPC: a nota, o desejo e o olhar podem mudar, mas o que valia antes vira lembrança; lembranças só crescem.
  // No limite, o mestre junta as antigas (merge_memories + remember) em vez de apagar. Correção pelo fix_diary não vira lembrança.
  const NPC_PREV = { note: 'Antes: ', want: 'Antes queria: ', view: 'Antes via o herói assim: ' };
  function applyNpc(S, n, q, opts, warnings) {
    if (!Array.isArray(n.memory)) n.memory = [];
    const keep = (text, t = S.turn) => ({ id: S.nextId++, t, text }), max = LIMITS.npcMemory, len = LIMITS.npcMemoryLen;
    for (const k of ['note', 'want', 'view']) { const v = str(q[k]); if (!v) continue;
      if (v.length > 300) { warnings.push(`A anotação "${k}" de ${n.name} passou de 300 caracteres. Reescreva mais curta.`); continue; }
      const old = n[k]; if (!opts.fix && old && old !== v && !v.includes(old)) n.memory.push(keep(NPC_PREV[k] + old));
      n[k] = v; }
    const rem = str(q.remember), merge = arr(q.merge_memories).map(toId);
    const long = () => warnings.push(`A lembrança de ${n.name} passou de ${len} caracteres e não foi guardada. Reescreva mais curta.`);
    if (merge.length) {
      const miss = merge.filter(x => !n.memory.some(m => m.id === x));
      if (!rem) warnings.push(`Para juntar lembranças de ${n.name}, mande também remember com o texto que as resume. Nada mudou.`);
      else if (miss.length) warnings.push(`${n.name} não tem as lembranças ${miss.map(x => '#' + x).join(', ')}. Nada mudou.`);
      else if (rem.length > len) long();
      else { const at = n.memory.findIndex(m => merge.includes(m.id)), t = n.memory[at].t;
        n.memory.filter(m => merge.includes(m.id)).forEach(m => filing.keep(S, { kind: 'memory', id: m.id, text: m.text, why: opts.fix ? 'error' : 'merged', npcId: n.id, npcName: n.name, t: m.t }));
        n.memory = n.memory.filter(m => !merge.includes(m.id)); n.memory.splice(at, 0, keep(rem, t)); }
    } else if (rem) {
      if (rem.length > len) long();
      else if (n.memory.some(m => m.text.toLowerCase() === rem.toLowerCase())) return;
      else if (n.memory.length >= max) warnings.push(`${n.name} já tem ${max} lembranças. Junte as antigas com merge_memories (números) e remember (o texto que as resume) antes de guardar outra.`);
      else n.memory.push(keep(rem));
    }
  }
  // Relógio completo sai da lista; se era o prazo de uma missão, a missão falha agora (orders: o que o mestre narra).
  function setClock(S, c, value, visible, completed, orders) {
    const was = c.value; c.value = clamp(value, 0, c.max);
    if (c.value !== was) visible.push(`Relógio “${c.name}” ${c.value}/${c.max}`);
    if (c.value >= c.max) { completed.push(c.name); S.clocks.splice(S.clocks.indexOf(c), 1);
      engineFact(S, `O relógio “${c.name}” se completou`);
      const m = S.hero.missions.find(x => x.clock === c.id); unlinkClock(S, c.id);
      if (m) endMission(S, m, 'deadline', visible, orders); }
  }
  // Relógio que saiu da lista: missão e dívida deixam de apontar para ele.
  function unlinkClock(S, id) { S.hero.missions.forEach(m => { if (m.clock === id) m.clock = null; }); if (S.hero.debtClock === id) S.hero.debtClock = null; }
  // Fio que o próprio motor abre (recompensa devida): sempre guardado e inteiro, como os fatos do motor.
  function engineThread(S, text) { const t = { id: S.nextId++, text: sentence(text) }; S.diary.threads.push(t); return t; }
  // Missão encerrada: cumprida (won), falhada pelo mestre (lost) ou pelo prazo (deadline). Nada some sem registro.
  function endMission(S, m, how, visible, orders) {
    const h = S.hero, k = h.missions.indexOf(m); if (k >= 0) h.missions.splice(k, 1);
    const c = S.clocks.findIndex(x => x.id === m.clock); if (c >= 0) S.clocks.splice(c, 1);
    if (how === 'won') {
      engineFact(S, `Missão cumprida: ${m.reward ? sentence(m.goal) + ' Recompensa: ' + m.reward : m.goal}`); visible.push('Missão cumprida: ' + m.goal);
      if (m.reward) { const t = engineThread(S, `Recompensa devida ao herói: ${m.reward} (missão: ${m.goal})`);
        orders.push(`A recompensa prometida ficou como fio aberto #${t.id}: entregue-a na história e feche o fio quando o herói a receber.`); }
      return;
    }
    const late = how === 'deadline';
    engineFact(S, `Missão falhou${late ? ' (o prazo acabou)' : ''}: ${m.failure ? sentence(m.goal) + ' Consequência: ' + m.failure : m.goal}`);
    visible.push('Missão falhou: ' + m.goal + (late ? ' (o prazo acabou)' : ''));
    if (late) orders.push(`A missão “${m.goal}” falhou porque o prazo acabou${m.failure ? ': ' + sentence(m.failure) : '.'} Narre essa consequência agora.`);
  }
  // O que a página conta ao mestre depois de uma ferramenta: relógios completos e consequências a narrar.
  function happened(r) {
    const p = []; if (arr(r && r.completed).length) p.push(`O relógio “${r.completed.join('”, “')}” se completou e já saiu da lista: a consequência acontece agora.`);
    return p.concat(arr(r && r.orders)).join(' ');
  }
  function addWound(S, w, visible, warnings) {
    const hero = S.hero, name = str(w && w.name).slice(0, 60) || 'Ferimento', stat = STATS.includes(w && w.stat) ? w.stat : null;
    if (!stat) { warnings.push(`Ferimento "${name}" sem atributo válido (${STATS.join(', ')}). Não foi guardado.`); return; }
    if (hero.wounds.length >= MOD_LIMITS.wounds) { hero.hp = 0; visible.push(`${name}: com ${MOD_LIMITS.wounds} ferimentos abertos, a vida zerou`); return; }
    hero.wounds.push({ id: S.nextId++, name, stat, grave: !!w.grave }); visible.push(`Ferimento ${w.grave ? 'grave' : 'leve'}: ${name} (${stat} −1)`);
  }
  function gainXp(S, n, visible) {
    const h = S.hero; h.xp += n; visible.push(`XP +${n}`);
    while (h.xp >= MOD_LIMITS.xpPerLevel && h.level < MOD_LIMITS.level) { h.xp -= MOD_LIMITS.xpPerLevel; h.level++; h.advances++; visible.push(`Nível ${h.level}: escolha uma melhoria na ficha`); }
    h.xp = Math.min(h.xp, MOD_LIMITS.xpPerLevel - 1);
  }
  // Descanso: recupera, mas o mundo anda (docs/regras.md).
  function rest(S, visible, completed, orders) {
    const h = S.hero, R = rulesOf(S); visible.push('Descanso');
    if (h.hp < h.hpMax) { const n = Math.min(2, h.hpMax - h.hp); h.hp += n; visible.push('Vida +' + n); }
    if (h.det < h.detMax) { h.det++; visible.push('Determinação +1'); }
    const light = h.wounds.filter(w => !w.grave); if (light.length) { h.wounds = h.wounds.filter(w => w.grave); visible.push('Curou: ' + light.map(w => w.name).join(', ')); }
    if (hasEnergy(R) && h.energy < h.energyMax) { h.energy = h.energyMax; visible.push(`${R.energyName} cheia`); }
    if (h.abilities.some(a => a.used)) { h.abilities.forEach(a => { a.used = false; }); visible.push('Habilidades de volta'); }
    [...S.clocks].filter(c => c.id !== h.debtClock).forEach(c => setClock(S, c, c.value + 1, visible, completed, orders));
  }
  function applyModules(S, i, opts, visible, warnings, completed, orders) {
    const h = S.hero, R = rulesOf(S);
    const fact = t => engineFact(S, t), tooLong = (t, what) => { if (t.length <= MOD_LIMITS.textMax) return false;
      warnings.push(`${what} passou de ${MOD_LIMITS.textMax} caracteres e não foi aplicado. Reescreva mais curto.`); return true; };
    let hurt = 0; // vida que um ferimento a mais tirou
    if (isObj(i.wound)) { const antes = h.hp; addWound(S, i.wound, visible, warnings); hurt = antes - h.hp; }
    arr(i.heal_wounds).forEach(x => { const k = h.wounds.findIndex(w => w.id === toId(x)); if (k >= 0) visible.push('Curou: ' + h.wounds.splice(k, 1)[0].name); else warnings.push(`Não existe ferimento ${x}.`); });
    if (i.rest === true) rest(S, visible, completed, orders);
    if (isObj(i.xp)) { if (R.progression !== 'levels') warnings.push('Esta campanha não usa XP.'); else gainXp(S, clamp(int(i.xp.amount, 1), 1, 3), visible); }
    if (isObj(i.mission)) {
      const m = i.mission, goal = str(m.goal).slice(0, 160);
      if (R.progression !== 'levels') warnings.push('Esta campanha não usa missões. Use um fio aberto.');
      else if (!goal) warnings.push('Missão sem objetivo.');
      else if (h.missions.length >= MOD_LIMITS.missions) warnings.push(`Já existem ${MOD_LIMITS.missions} missões. Cumpra ou encerre alguma antes.`);
      else if (h.missions.some(x => sameName(x.goal, goal))) warnings.push('Essa missão já existe.');
      else { let clock = null; const dl = int(m.deadline, 0);
        if (dl) { if (S.clocks.length >= LIMITS.clocks) warnings.push('Sem espaço para o relógio de prazo da missão.'); else { const c = { id: S.nextId++, name: ('Prazo: ' + goal).slice(0, 60), value: 0, max: clamp(dl, 2, 12) }; S.clocks.push(c); clock = c.id; } }
        h.missions.push({ id: S.nextId++, goal, reward: str(m.reward).slice(0, 160), failure: str(m.failure).slice(0, 160), clock }); visible.push('Missão: ' + goal); }
    }
    const close = (x, how) => { const m = h.missions.find(m => m.id === toId(x)); if (!m) { warnings.push(`Não existe missão ${x}.`); return false; }
      endMission(S, m, how, visible, orders); return true; };
    if (i.complete_mission != null && close(i.complete_mission, 'won') && R.progression === 'levels') gainXp(S, clamp(int(i.mission_xp, 1), 1, 3), visible);
    if (i.fail_mission != null) close(i.fail_mission, 'lost');
    if (str(i.milestone)) { const t = str(i.milestone);
      if (R.progression !== 'milestones') warnings.push('Esta campanha não usa marcos.');
      else if (!tooLong(t, 'O marco')) { h.advances++; fact('Marco: ' + t); visible.push('Marco alcançado: escolha uma melhoria na ficha'); } }
    if (isObj(i.sequel)) { const st = i.sequel.stat, t = str(i.sequel.reason);
      if (!h.pendingSequel) warnings.push('Não há sequela pendente.');
      else if (!STATS.includes(st)) warnings.push(`Sequela precisa de um atributo: ${STATS.join(', ')}.`);
      else if (!tooLong(t, 'O motivo da sequela')) { h.stats[st] = Math.max(MOD_LIMITS.statMin, h.stats[st] - 1); h.sequels.push({ stat: st, text: t }); h.pendingSequel = false;
        fact(`Sequela de ${h.name}: ${st} −1${t ? ' (' + t + ')' : ''}`); visible.push(`Sequela: ${st} −1 para sempre`); } }
    if (str(i.grave_loss)) { const t = str(i.grave_loss);
      if (!h.pendingLoss) warnings.push('Não há perda grave pendente.');
      else if (!tooLong(t, 'A perda grave')) { h.pendingLoss = false; fact('Perda grave: ' + t); visible.push('Perda grave: ' + t.slice(0, 80)); } }
    if (arr(i.add_abilities).length) {
      if (!opts.setup) warnings.push('Habilidade nova só vem de uma melhoria que o jogador escolhe na ficha.');
      else if (R.power === 'none') warnings.push('Esta campanha não tem poderes.');
      else arr(i.add_abilities).slice(0, 3).forEach(a => { const nm = str(a && a.name).slice(0, 60); if (!nm) return;
        if (h.abilities.length >= MOD_LIMITS.abilities) warnings.push(`O limite é de ${MOD_LIMITS.abilities} habilidades.`);
        else if (h.abilities.some(x => sameName(x.name, nm))) warnings.push(`A habilidade "${nm}" já existe.`);
        else { h.abilities.push({ id: S.nextId++, name: nm, effect: str(a.effect).slice(0, 200), cost: clamp(int(a.cost, 1), 1, 3), used: false }); visible.push('Habilidade: ' + nm); } });
    }
    return hurt;
  }

  /* ---------- teste com risco declarado ---------- */
  // Dano que o código aplica, pelo risco, pelo resultado e pelo tipo declarado antes do dado.
  const HARM_TABLE = {
    fail: { controlled: { clock: ['clock', 1] }, risky: { hp: ['hp', 1], wound: ['wound', false], clock: ['clock', 2], item: ['item'] },
      desperate: { hp: ['hp', 2], wound: ['wound', true], clock: ['clock', 3], capture: ['capture'], item: ['item'] } },
    cost: { controlled: {}, risky: { clock: ['clock', 1] }, desperate: { hp: ['hp', 1], wound: ['wound', false], clock: ['clock', 2] } } };
  function consequenceOf(risk, out, harm) {
    if (out === 'full') return null;
    const c = ((HARM_TABLE[out] || {})[RISKS[risk] ? risk : 'risky'] || {})[harm];
    return c ? { kind: c[0], n: c[1] } : { kind: 'complication' };
  }
  const canPush = (S, e) => !!S.rules && !e.last && !e.pushed && e.out !== 'full' && e.crit !== 'fail' && !(isD20(S) && e.risk === 'controlled') && S.hero.det > 0 && !S.hero.dead;
  // Um grau acima: falha vira custo; custo vira sucesso. Falha crítica não tem Determinação (D44).
  const pushedGrade = e => ({ out: e.out === 'fail' ? 'cost' : 'full', crit: null });
  const gradeBefore = e => ({ out: e.pushed, crit: null });
  function pushCheck(S, e) {
    if (!canPush(S, e)) return false;
    S.hero.det--; e.pushed = e.out;
    const g = pushedGrade(e); e.out = g.out; if (isD20(S)) e.crit = g.crit;
    return true;
  }
  function applyCheck(S, e) {
    const c = consequenceOf(e.risk, e.out, e.harm), visible = [], warnings = [], completed = [], orders = [], h = S.hero, hp = h.hp;
    const done = (kind, text) => ({ kind, text, visible, warnings, completed, orders, hurt: Math.max(0, hp - h.hp) });
    const what = str(e.consequence || e.stakes); // a página guarda no cartão como stakes
    const porque = what ? ': ' + what : ''; // todo dano repete o que foi declarado: o registro do mestre só guarda este texto
    if (e.crit === 'fail') engineFact(S, `Falha crítica de ${h.name}${what ? ': ' + what.slice(0, MOD_LIMITS.textMax) : ''}`);
    if (!c) return done('none', 'Sucesso pleno: nenhuma consequência.');
    if (c.kind === 'hp') { const n = Math.min(c.n, h.hp); h.hp -= n; visible.push('Vida −' + c.n); return done('hp', `O herói perdeu ${c.n} de vida${porque}.`); }
    if (c.kind === 'wound') { const before = h.wounds.length; addWound(S, { name: e.wound || what || 'Ferimento', stat: STATS.includes(e.wound_stat) ? e.wound_stat : STATS.includes(e.attr) ? e.attr : 'Corpo', grave: c.n }, visible, warnings);
      return done('wound', h.wounds.length > before ? `Ferimento ${c.n ? 'grave' : 'leve'}: ${h.wounds.at(-1).name}${e.wound ? porque : ''}.` : `Ferimento demais: a vida do herói zerou${porque}.`); }
    if (c.kind === 'clock') { const cl = S.clocks.find(x => x.id === toId(e.clock));
      if (cl) { setClock(S, cl, cl.value + c.n, visible, completed, orders); return done('clock', `O relógio “${cl.name}” avançou ${c.n}${porque}.`); }
      warnings.push(`O relógio ${e.clock ?? ''} não existe; a consequência virou complicação.`); }
    if (c.kind === 'item') { const x = str(e.item).toLowerCase(), k = x ? h.items.findIndex(it => it.toLowerCase().includes(x) || x.includes(it.toLowerCase())) : -1;
      if (k >= 0) { const it = h.items.splice(k, 1)[0]; visible.push('Perdeu: ' + it); return done('item', `O herói perdeu ${it}${porque}.`); }
      warnings.push(`O herói não tem o item "${e.item ?? ''}"; a consequência virou complicação.`); }
    if (c.kind === 'capture') return done('capture', `Captura: ${what || 'o herói é capturado'}. Narre agora.`);
    return done('complication', `${e.out === 'cost' && e.risk !== 'desperate' ? 'Complicação pequena' : 'Complicação'}: ${what || 'invente uma complicação real'}. Narre agora.`);
  }
  // Vida (ou custo pessoal) zerada abre a última chance: o dado da campanha, sem atributo e sem Determinação.
  function downed(S) {
    const h = S.hero; if (h.dead) return null;
    if (h.hp <= 0) return 'hp';
    if (hasPersonal(rulesOf(S)) && h.personalMax && h.personal <= 0) return 'personal';
    return null;
  }
  function lastChance(S, dice, by) {
    const h = S.hero, total = isD20(S) ? dice[0] : dice[0] + dice[1];
    const out = !isD20(S) ? outcomeOf(total) : total >= 17 ? 'full' : total >= 9 ? 'cost' : 'fail', res = LETHALITY[rulesOf(S).lethality].last[out];
    const back = () => { if (by === 'personal') h.personal = 1; else h.hp = 1; };
    if (res === 'death') h.dead = true; else back();
    if (res === 'sequel') h.pendingSequel = true;
    if (res === 'loss') h.pendingLoss = true;
    engineFact(S, `Última chance de ${h.name}: ${LAST_TXT[res].toLowerCase()}`);
    return { total, out, res, text: LAST_TXT[res] };
  }
  const LAST_ORDER = { escape: 'O herói escapa por pouco, com 1 de vida. Narre como.', sequel: 'O herói sobrevive com 1 de vida, mas com sequela: aplique agora update_state.sequel com o atributo e o motivo.',
    loss: 'O herói não morre, mas sofre uma perda grave (um aliado, algo precioso, a liberdade). Narre e registre com update_state.grave_loss.',
    death: 'O herói morreu. Não salve o herói. Escreva agora um epílogo de até 3 parágrafos: o que a morte muda no mundo e quem lembra dele. Não pergunte o que ele faz.' };

  /* ---------- o teste em d20 ---------- */
  // Dificuldade por nível; nesta etapa só o nível 1 existe.
  const DIFFICULTY = { 1: { easy: 5, normal: 10, hard: 15, extreme: 20 } };
  const DIFFICULTY_TXT = { easy: 'Fácil', normal: 'Normal', hard: 'Difícil', extreme: 'Extremo' };
  const difficultyKey = k => Object.hasOwn(DIFFICULTY[1], k) ? k : 'normal';
  const difficultyOf = k => DIFFICULTY[1][difficultyKey(k)];
  // d20 + atributo contra a Dificuldade. 20 natural sobe um grau e 1 natural desce um; o controlado não tem custo.
  const D20_GRADES = [['fail', 'fail'], ['fail', null], ['cost', null], ['full', null], ['full', 'success']];
  function d20Check(die, mod, dc, risk) {
    const total = die + mod, over = total - dc, ladder = risk === 'controlled' ? D20_GRADES.filter(([o]) => o !== 'cost') : D20_GRADES;
    const out = over < 0 ? 'fail' : over < 5 && risk !== 'controlled' ? 'cost' : 'full';
    const crit = over <= -10 ? 'fail' : over >= 10 ? 'success' : null;
    const at = ladder.findIndex(([o, c]) => o === out && c === crit), [o, c] = ladder[clamp(at + (die === 20 ? 1 : die === 1 ? -1 : 0), 0, ladder.length - 1)];
    return { total, out: o, crit: c };
  }
  const outLabel = e => e.crit === 'success' ? 'Sucesso crítico' : e.crit === 'fail' ? 'Falha crítica' : OUT_TXT[e.out];

  const oracleSides = S => isD20(S) ? 20 : 6;
  function oracleAnswer(S, die) {
    const [no, mid] = isD20(S) ? [7, 13] : [2, 4];
    return die <= no ? 'não' : die <= mid ? 'sim, mas com complicação' : 'sim';
  }
  // Em d20 nenhum d6 aparece: o dado solto padrão vira d20.
  const freeSides = (S, sides) => isD20(S) && sides === 6 ? 20 : sides;

  /* ---------- poderes ---------- */
  function usePower(S, i) {
    const R = rulesOf(S), h = S.hero, visible = [], warnings = [], completed = [], orders = [];
    const out = (ok, text) => ({ ok, text, visible, warnings, completed, orders });
    if (R.power === 'none') { warnings.push('Esta campanha não tem poderes.'); return out(false); }
    if (R.power === 'free') {
      const eff = str(i.effect).slice(0, 160), price = str(i.price).slice(0, 160);
      if (!eff || !price) { warnings.push('No poder livre, diga o efeito (effect) e o preço (price) antes do teste.'); return out(false); }
      let c = S.clocks.find(x => x.id === h.debtClock);
      if (!c) { if (S.clocks.length >= LIMITS.clocks) { warnings.push('Sem espaço para o relógio da dívida. Remova ou junte um relógio.'); return out(false); }
        c = { id: S.nextId++, name: 'Dívida do poder', value: 0, max: 6 }; S.clocks.push(c); h.debtClock = c.id; }
      visible.push(`Poder: ${eff} · preço: ${price}`); setClock(S, c, c.value + 1, visible, completed, orders);
      return out(true, completed.length ? 'A dívida se completou: cobre o preço maior agora.' : `A dívida está em ${c.value}/${c.max}.`);
    }
    const a = h.abilities.find(x => x.id === toId(i.ability)) || h.abilities.find(x => sameName(x.name, i.ability));
    if (!a) { warnings.push(`O herói não tem a habilidade "${i.ability ?? ''}". Habilidades: ${h.abilities.map(x => '#' + x.id + ' ' + x.name).join(', ') || 'nenhuma'}.`); return out(false); }
    const payPersonal = () => { h.personal = Math.max(0, h.personal - 1); visible.push(`${a.name}: ${R.personalName} −1`); return out(true, `Custou 1 de ${R.personalName} (${h.personal}/${h.personalMax}).`); };
    if (R.power === 'uses') { if (a.used) { warnings.push(`${a.name} já foi usada. Volta ao descansar.`); return out(false); } a.used = true; visible.push(`${a.name}: usada até descansar`); return out(true, 'Usada até o próximo descanso.'); }
    if (R.power === 'personal') return payPersonal();
    if (h.energy >= a.cost) { h.energy -= a.cost; visible.push(`${a.name}: ${R.energyName} −${a.cost}`); return out(true, `Custou ${a.cost} de ${R.energyName} (${h.energy}/${h.energyMax}).`); }
    if (R.power === 'mixed') return payPersonal();
    warnings.push(`Sem ${R.energyName} para ${a.name} (precisa de ${a.cost}, tem ${h.energy}). Só volta ao descansar.`); return out(false);
  }

  /* ---------- melhorias escolhidas pelo jogador ---------- */
  function applyAdvance(S, c) {
    const h = S.hero, R = rulesOf(S);
    if (h.advances < 1) return { ok: false, erro: 'Não há melhoria para escolher agora.' };
    if (c.type === 'stat') { if (!STATS.includes(c.stat)) return { ok: false, erro: 'Escolha um atributo.' };
      if (h.stats[c.stat] >= statMax(S)) return { ok: false, erro: `${c.stat} já está no máximo (+${statMax(S)}).` }; h.stats[c.stat]++; }
    else if (c.type === 'ability') { const nm = str(c.name).slice(0, 60);
      if (R.power === 'none') return { ok: false, erro: 'Esta campanha não tem poderes.' };
      if (!nm || !str(c.effect)) return { ok: false, erro: 'Dê nome e efeito à habilidade.' };
      if (h.abilities.length >= MOD_LIMITS.abilities) return { ok: false, erro: `O limite é de ${MOD_LIMITS.abilities} habilidades.` };
      if (h.abilities.some(x => sameName(x.name, nm))) return { ok: false, erro: 'Essa habilidade já existe.' };
      h.abilities.push({ id: S.nextId++, name: nm, effect: str(c.effect).slice(0, 200), cost: clamp(int(c.cost, 1), 1, 3), used: false }); }
    else if (c.type === 'pool') {
      if (hasEnergy(R)) { if (h.energyMax >= MOD_LIMITS.poolMax) return { ok: false, erro: 'A reserva já está no máximo.' }; h.energyMax++; h.energy++; }
      else if (hasPersonal(R)) { if (h.personalMax >= MOD_LIMITS.poolMax) return { ok: false, erro: 'A reserva já está no máximo.' }; h.personalMax++; h.personal++; }
      else return { ok: false, erro: 'Esta campanha não tem reserva de poder.' }; }
    else return { ok: false, erro: 'Escolha uma melhoria.' };
    h.advances--; return { ok: true };
  }
  function applySecrets(S, i) {
    const t = str(i?.text), next = i?.mode === 'append' && S.secrets ? S.secrets + '\n' + t : t;
    if (!t) return { ok: false, warnings: ['Nenhum texto recebido.'] };
    if (next.length > LIMITS.secrets) return { ok: false, warnings: [`Os segredos passariam de ${LIMITS.secrets} caracteres. Reescreva tudo mais curto com mode "replace", sem perder o conflito central.`] };
    S.secrets = next; return { ok: true, warnings: [] };
  }

  /* ---------- turno e dados ---------- */
  // Conversa fora do personagem (talk) não encerra a jogada anterior: os dados dela continuam anotados.
  function beginTurn(S, talk) { const before = clone(S); if (!talk) S.turnDice = []; return before; }
  function keepBefore(before, current) { const R = clone(before); R.rev = Math.max(before.rev, current.rev); R.settings = clone(current.settings); return R; }
  function drawDie(S, sides, rnd) {
    const k = S.diceQueue.findIndex(d => d.sides === sides), value = k >= 0 ? S.diceQueue.splice(k, 1)[0].value : rnd(sides);
    S.turnDice.push({ sides, value }); return value;
  }
  function rollback(before, current) {
    const R = keepBefore(before, current); R.diceQueue = clone([...current.turnDice, ...current.diceQueue]); R.turnDice = []; return R;
  }
  function afterTurn(S, o) { S.turn++; S.sceneTurns = o && o.sceneChanged ? 0 : S.sceneTurns + 1; }
  function parseInput(text) {
    const t = String(text).trim(); if (!t.startsWith('((')) return { kind: 'turn', text: t };
    let depth = 0, end = -1;
    for (let k = 0; k < t.length && end < 0; k++) { if (t[k] === '(') depth++; if (t[k] === ')' && --depth === 0) end = k + 1; }
    if (end > 0 && t.slice(end).replace(/^\)+/, '').trim()) return { kind: 'turn', text: t };
    let body = t.slice(2); for (let k = 0; k < (end > 0 ? 2 : depth === 1 ? 1 : 0); k++) body = body.replace(/\)$/, '');
    return { kind: 'ooc', text: body.trim() };
  }

  /* ---------- o que o mestre lê ---------- */
  // A regra 3 muda com o dado da campanha; o resto é igual.
  const RULE3_2D6 = '3. Os dados decidem, e o risco vem antes do dado. Para toda ação arriscada de resultado incerto, chame roll_check ANTES de narrar, declarando o risco (controlled, risky ou desperate), a consequência em palavras (consequence) e o tipo de dano (harm). Escolha o risco pela situação, não pela vontade de ajudar: desperate é quando dar errado custa muito. O código aplica o dano conforme o risco e o resultado; não aplique de novo com update_state. Respeite o resultado final que a ferramenta devolver: 10 ou mais, sucesso pleno; 7 a 9, sucesso com custo ou complicação; 6 ou menos, falha e o mundo avança. O jogador pode gastar Determinação para subir o resultado um nível. Só role quando a falha mudar alguma coisa. Uma tentativa, um teste: não role para ações triviais nem repita a rolagem do mesmo objetivo na cena se nada mudou.';
  const RULE3_D20 = '3. Os dados decidem, e o risco vem antes do dado. Para toda ação arriscada de resultado incerto, chame roll_check ANTES de narrar, declarando a Dificuldade (difficulty: easy Fácil 5, normal Normal 10, hard Difícil 15, extreme Extremo 20), o risco (controlled, risky ou desperate), a consequência em palavras (consequence) e o tipo de dano (harm). Escolha a Dificuldade e o risco pela situação, não pela vontade de ajudar: desperate é quando dar errado custa muito. O código rola d20 + atributo e aplica o dano conforme o risco e o resultado; não aplique de novo com update_state. Respeite o resultado final que a ferramenta devolver: sucesso crítico (dê um benefício a mais na narração), sucesso pleno, sucesso com custo ou complicação, falha (o mundo avança) ou falha crítica (o código já a registra como fato). O jogador pode gastar Determinação para subir o resultado um grau. Só role quando a falha mudar alguma coisa. Uma tentativa, um teste: não role para ações triviais nem repita a rolagem do mesmo objetivo na cena se nada mudou. Em luta, cada ataque é um teste novo (atacar outra vez não é repetir o mesmo teste) e a consequência declarada é a resposta do inimigo. Conte o progresso num relógio da luta (inimigo fraco 2 partes, forte 4, chefe 6): avance 1 no sucesso ou no sucesso com custo, 2 no sucesso crítico, nada na falha. Nunca use harm clock nesse relógio; se a luta acabar antes de ele encher, retire-o com remove_clock. Fuga, perseguição e outro objetivo que pede mais de um acerto também têm um relógio de progresso, que o jogador vê (ex.: “Fuga”): 2 partes se é simples, 4 se é difícil, 6 se é muito difícil. Avance como na luta (1 no sucesso ou no sucesso com custo, 2 no sucesso crítico, nada na falha, nunca por harm clock), e cada nova manobra é um teste novo. Quando encher, o herói conseguiu: a perseguição ou o obstáculo acabou. Registre em fact, tire com remove_clock o relógio de perigo ligado a ele, e não o traga de volta sem um motivo novo, com sinais que o jogador possa notar antes. Nunca desfaça um sucesso só para manter a tensão.';
  const RULES = `Você é o Mestre de um RPG de mesa solo com um único jogador. Seja um mestre exigente e justo, não um contador de histórias complacente. Escreva sempre em português do Brasil.

PAPÉIS
- O jogador controla só o herói dele: o que faz, diz, pensa e sente. Nunca decida isso por ele.
- Você controla o mundo, os NPCs, as consequências e as regras.

PRINCÍPIOS
1. O mundo vive sem o herói. NPCs e facções têm desejos, medos e planos. Use relógios de perigo (update_state) e avance-os quando o tempo passa ou o jogador falha. Prazo citado na história vira relógio.
2. Risco real. O herói pode se ferir, perder aliados e morrer. Não proteja nem suavize. Falha muda a situação (falhar para a frente), não só bloqueia. Não dê itens, curas ou vantagens sem motivo dentro da história.
${RULE3_2D6}
4. Perguntas sobre o mundo que você ainda não definiu (há guarda na porta? alguém ouviu?) podem ir ao ask_oracle. Registre o resultado como fato.
5. Sem trilhos e sem menus. Nunca liste opções. Termine numa situação aberta: uma fala, uma ameaça, uma descoberta ou, às vezes, uma pergunta. Não use sempre a mesma frase final. Faça no máximo uma pergunta por mensagem. Aceite qualquer plano criativo.
6. Segredos: o que o jogador ainda não descobriu fica em write_secrets e NÃO aparece na narração até ser descoberto no jogo. Não invente respostas para agradar; mantenha coerência com os segredos e com o diário.
7. Escassez e custo: itens, ferimentos e tempo importam. Registre cada mudança com update_state. Ferimento tem nome e atributo. Descanso (rest) recupera o herói, mas cada relógio avança 1 e uma facção age: narre o que ela fez.
8. Estilo: no máximo 3 parágrafos e cerca de 180 palavras, concretos e sensoriais, com diálogos diretos. Não recapitule quem está onde se nada mudou. Não repita a mesma imagem ou o mesmo som em cenas seguidas. Evite clichês e nomes genéricos (nada de Elara, Eldoria, Lyra, Thorne, "as sombras dançavam"). Varie o ritmo entre ação, investigação, conversa e descanso. Respeite os limites do jogador.
9. Co-criação: de vez em quando pergunte algo sobre o passado do herói e use a resposta contra e a favor dele. Nessa mensagem, não pergunte mais nada.

MEMÓRIA
- Relógios, fios, fatos e NPCs têm número (#). Para atualizar, renomear, fechar ou remover, use o número.
- Fio aberto é pergunta, promessa ou perigo que dura além da cena. Não registre detalhe passageiro. Feche o fio assim que ele se resolver.
- Ao criar um NPC, registre o que ele quer e como vê o herói. Atualize quando isso mudar.
- Quando um NPC vê, descobre ou passa a cobrar algo que o herói fez (promessa, dívida, ofensa, favor), registre em npc.remember: ele nunca esquece. A nota (note) diz quem ele é; nota, desejo e olhar antigos viram lembrança sozinhos. As lembranças aparecem no diário do jogador: segredo vai em write_secrets.
- Se uma ferramenta devolver avisos, corrija antes de narrar.

FERRAMENTAS
- Chame TODAS as ferramentas antes de escrever. Sua resposta final de texto é só a narração: sem fichas, sem listas, sem status e sem repetir os números dos dados (a tela já mostra tudo isso).
- Quando a história mudar de lugar, de tempo ou de quem está em cena, marque scene_changed.
- Trechos FORA DO PERSONAGEM são conversa entre jogador e mestre. Não aconteceram na história.
- Formatação permitida: parágrafos e *itálico* ou **negrito** com moderação.`;

  function fmtEntry(e) {
    if (e.kind === 'gm') return 'MESTRE: ' + e.text;
    if (e.kind === 'player') return 'JOGADOR: ' + e.text;
    if (e.kind === 'ooc') return '[FORA DO PERSONAGEM, jogador: ' + e.text + ']';
    if (e.kind === 'oocgm') return '[FORA DO PERSONAGEM, mestre: ' + e.text + ']';
    if (e.kind === 'roll') return `[ROLAGEM ${e.attr}${e.reason ? ' (' + e.reason + ')' : ''}${RISKS[e.risk] ? ', risco ' + RISKS[e.risk].toLowerCase() : ''}: ${e.sides === 20 ? 'd20 ' : ''}${arr(e.dice).join('+') || '?'} ${e.mod >= 0 ? '+' : ''}${e.mod} = ${e.total}${e.dc ? ' contra ' + e.dc : ''} → ${outLabel(e) || '?'}${e.pushed ? ' (com Determinação; era ' + outLabel(gradeBefore(e)) + ')' : ''}${e.lastText ? ': ' + e.lastText : ''}${e.applied ? '. ' + e.applied : ''}]`;
    if (e.kind === 'oracle') return `[ORÁCULO "${e.q}": ${e.r}]`;
    if (e.kind === 'dice') return '[' + e.text + ']';
    if (e.kind === 'sys') return '[MUDANÇA NA FICHA: ' + e.text + ']';
    return null;
  }
  const numbered = l => l.map(x => `#${x.id} ${x.text}`).join('\n') || '(nenhum)';
  // inner: as respostas do herói por dentro vão em toda jogada; na abertura e no herói novo, o innerBlock já as traz com as instruções.
  function stateBlock(S, inner = true) {
    const h = S.hero;
    return `CAMPANHA: ${S.title}
MUNDO: ${S.genre}
TOM: ${S.tone}
LIMITES DO JOGADOR (não mostrar): ${S.limits || 'nenhum informado'}
SÓ FORA DE CENA (pode existir na história, mas não é mostrado): ${S.veils || 'nada informado'}
HERÓI: ${h.name}, ${h.concept}
ATRIBUTOS: ${STATS.map(n => { const e = statOf(S, n); return n + ' ' + sign(e) + (e !== h.stats[n] ? ` (base ${sign(h.stats[n])})` : ''); }).join(', ')}
VIDA: ${h.hp}/${h.hpMax}
${moduleState(S)}
ITENS: ${h.items.join('; ') || 'nenhum'}
VÍNCULO: ${h.bond || 'ainda não definido'}${inner ? innerLine(S) : ''}
LOCAL: ${S.location || 'ainda não definido'}
RELÓGIOS: ${S.clocks.map(c => `#${c.id} ${c.name} ${c.value}/${c.max}`).join('; ') || 'nenhum'}`;
  }
  function innerLine(S) {
    const i = S.inner || {}, l = [['importa', i.matters], ['teme perder', i.fears], ['quer no fim', i.wants]].filter(([, a]) => str(a));
    return l.length ? '\nO HERÓI POR DENTRO (respostas do jogador; use contra e a favor dele): ' + l.map(([q, a]) => `${q}: ${str(a)}`).join(' · ') : '';
  }
  const sign = n => (n >= 0 ? '+' : '') + n;
  const deadline = (S, m) => { const c = S.clocks.find(x => x.id === m.clock); return c ? ` | prazo: relógio #${c.id} ${c.value}/${c.max}` : ''; };
  function moduleState(S) {
    const h = S.hero, R = rulesOf(S), l = [];
    if (S.rules) l.push(`DETERMINAÇÃO: ${h.det}/${h.detMax}`);
    l.push('FERIMENTOS: ' + (h.wounds.map(w => `#${w.id} ${w.name} (${w.stat} −1, ${w.grave ? 'grave' : 'leve'})`).join('; ') || 'nenhum'));
    if (hasEnergy(R)) l.push(`${R.energyName.toUpperCase()}: ${h.energy}/${h.energyMax}`);
    if (hasPersonal(R)) l.push(`${R.personalName.toUpperCase()} (custo pessoal): ${h.personal}/${h.personalMax}`);
    if (R.power !== 'none' && R.power !== 'free') l.push('HABILIDADES: ' + (h.abilities.map(a => `#${a.id} ${a.name}: ${a.effect}${hasEnergy(R) ? ` (custa ${a.cost})` : ''}${a.used ? ' [usada]' : ''}`).join('; ') || 'nenhuma'));
    if (R.progression === 'levels') {
      l.push(`NÍVEL ${h.level}, XP ${h.xp}/${MOD_LIMITS.xpPerLevel}`);
      l.push('MISSÕES: ' + (h.missions.map(m => `#${m.id} ${m.goal}${m.reward ? ' | recompensa: ' + m.reward : ''}${m.failure ? ' | se falhar: ' + m.failure : ''}${deadline(S, m)}`).join('; ') || 'nenhuma'));
    }
    if (h.sequels.length) l.push('SEQUELAS: ' + h.sequels.map(x => `${x.stat} −1 (${x.text || 'sem motivo anotado'})`).join('; '));
    if (h.dead) l.push('O HERÓI ESTÁ MORTO.');
    if (h.pendingSequel) l.push('PENDENTE: aplicar a sequela com update_state.sequel.');
    if (h.pendingLoss) l.push('PENDENTE: narrar e registrar a perda grave com update_state.grave_loss.');
    return l.join('\n');
  }
  // O que cada módulo significa para o mestre. Só entra o que está ativo.
  function moduleRules(S) {
    const R = rulesOf(S), L = LETHALITY[R.lethality];
    if (!S.rules) return 'REGRAS DESTA CAMPANHA: só o núcleo (risco, ferimentos, descanso, última chance). Sem poderes, sem progressão e sem Determinação até o jogador escolher os módulos.';
    const p = {
      none: 'Não há poderes: o herói é uma pessoa comum em perigo.',
      energy: `Poder por ${R.energyName}: cada habilidade custa de 1 a 3 pontos de uma reserva. Sem ${R.energyName}, não usa até descansar. Antes de narrar um poder, chame use_power com o número da habilidade.`,
      uses: 'Poder por usos: cada habilidade funciona uma vez e volta ao descansar. Antes de narrar um poder, chame use_power com o número da habilidade.',
      personal: `Poder com custo pessoal: cada uso custa 1 de ${R.personalName}, que não volta com descanso, só por algo que aconteça na história. Cada ponto perdido deixa marca na narração. Antes de narrar um poder, chame use_power.`,
      free: 'Poder livre com preço: o jogador descreve o efeito e você diz o preço ANTES do teste. Depois chame use_power com effect e price; a dívida vira um relógio e, quando completa, cobra caro.',
      mixed: `Poder por ${R.energyName} e ${R.personalName}: cada habilidade custa ${R.energyName}; quando ela acaba, cada uso custa 1 de ${R.personalName}, que não volta com descanso. Antes de narrar um poder, chame use_power.` }[R.power];
    const g = {
      levels: 'Progressão por níveis e missões: missão cumprida dá 1 a 3 XP (complete_mission com mission_xp) e descoberta importante dá 1 (xp). A cada 5 XP o herói sobe de nível e o jogador escolhe a melhoria. Missão tem objetivo, recompensa, consequência de falhar e prazo opcional (mission).',
      milestones: 'Progressão por marcos: ao fechar um arco da história, registre milestone; o jogador escolhe a melhoria.',
      none: 'Sem progressão: o herói muda por itens, vínculos e cicatrizes.' }[R.progression];
    return `REGRAS DESTA CAMPANHA
- Letalidade ${L.label.toLowerCase()}: vida ${L.hp}, Determinação ${L.det}. Vida zerada abre a última chance, rolada pelo código.
- ${p}
- ${g}
- Você não cria habilidades no meio do jogo: elas vêm das melhorias que o jogador escolhe.`;
  }
  function innerBlock(S) {
    const i = S.inner, l = [['Quem ainda importa para o herói', i.matters], ['O que ele teme perder', i.fears], ['O que ele quer no fim', i.wants]];
    return 'O HERÓI POR DENTRO (respostas do jogador; em branco, você decide em segredo):\n' + l.map(([q, a]) => `- ${q}: ${a || '(em branco)'}`).join('\n')
      + '\nTransforme isso em vínculo, ameaça e objetivo, e use nos segredos' + (rulesOf(S).progression === 'levels' ? ' e nas missões.' : '.');
  }
  const abilityAsk = S => { const R = rulesOf(S); return S.rules && R.power !== 'none' && R.power !== 'free' ? ', 2 habilidades iniciais (add_abilities) com nome, efeito curto' + (hasEnergy(R) ? ' e custo de 1 a 3' : '') + ', ligadas ao conceito do herói' : ''; };
  function diaryBlock(S) {
    const d = S.diary, over = d.facts.length > LIMITS.facts ? ` (${d.facts.length}, acima do limite de ${LIMITS.facts}: junte ou remova os superados com remove_facts)` : '';
    return `RESUMO ATÉ AQUI: ${d.summary || '(a história está começando)'}

FATOS${over}
${numbered(d.facts)}

NPCS${d.npcs.length > LIMITS.npcs ? ` (${d.npcs.length}, acima do limite de ${LIMITS.npcs}: tire com remove_npc quem não volta)` : ''}
${d.npcs.map(n => `#${n.id} ${n.name}: ${n.note || '(sem nota)'}${n.want ? ' Quer: ' + n.want + '.' : ''}${n.view ? ' Vê o herói assim: ' + n.view + '.' : ''}${npcMemory(n)}`).join('\n') || '(nenhum)'}

FIOS ABERTOS${d.threads.length > LIMITS.threads ? ` (${d.threads.length}, acima do limite de ${LIMITS.threads}: feche os resolvidos com close_threads)` : ''}
${numbered(d.threads)}`;
  }
  function npcMemory(n) {
    const l = arr(n.memory); if (!l.length) return '';
    return ' Lembra: ' + l.map(m => `#${m.id} ${m.text} (turno ${m.t})`).join('; ')
      + (l.length > LIMITS.npcMemory ? ` [${l.length} lembranças, acima de ${LIMITS.npcMemory}: junte as antigas com merge_memories]` : '');
  }
  // O mestre lê o arquivo dentro de um limite. Cabendo tudo, vai tudo. Senão: o que cita nomes da cena, depois o que é
  // do mesmo lugar, depois marcos do jogo, depois o mais novo.
  function archiveBlock(S, text, budget = LIMITS.archiveBudget) {
    const words = t => String(t ?? '').normalize('NFC').match(/[\p{L}\p{N}]+/gu) || [];
    const line = e => `- [saiu no turno ${e.turn}] ${e.kind === 'thread' ? 'fio encerrado: ' : e.kind === 'npc' ? 'pessoa: ' : e.kind === 'memory' ? `lembrança de ${e.npcName} (turno ${e.t}): ` : ''}${e.text.replace(/\s+/g, ' ')}`;
    const list = S.diary.archive.filter(e => e.why !== 'error' && e.kind !== 'summary').map((e, i) => ({ e, i, line: line(e) }));
    if (!list.length) return '';
    const byTurn = (a, b) => a.e.turn - b.e.turn || a.i - b.i;
    const block = (chosen, left) => ['ARQUIVO (coisas encerradas ou guardadas; use como lembrança e não reabra sem motivo novo)',
      ...chosen.sort(byTurn).map(x => x.line), ...(left ? [`(há mais ${left} no arquivo)`] : [])].join('\n');
    const all = block([...list], 0); if (all.length <= budget) return all;
    // Nomes da cena: palavras com maiúscula no texto do jogador, nas 2 últimas falas do mestre e no lugar, mais os nomes de pessoas citadas ali.
    const notAName = new Set(['voce', 'quando', 'como', 'onde', 'que', 'uma', 'ele', 'ela', 'mas', 'sem', 'por', 'dona', 'seu', 'sua']);
    const isKey = k => k.length >= 3 && !notAName.has(k);
    const raw = [text, ...S.log.filter(e => e.kind === 'gm').slice(-2).map(e => e.text), S.location].join('\n'), scene = words(raw);
    // Maiúscula só por abrir a frase não faz nome, se a mesma palavra aparece em minúscula em outro ponto ("Não", "Depois").
    const mid = new Set(words(raw.replace(/(^|[.!?…:\n"“—–])[\s([*_-]*\p{Lu}[\p{L}\p{N}]*/gu, '$1 ')).map(normName));
    const lower = new Set([...scene, ...list.flatMap(x => words(x.e.text))].filter(w => /^\p{Ll}/u.test(w)).map(normName));
    const said = new Set(scene.map(normName)), keys = new Set(scene.filter(w => /^\p{Lu}/u.test(w)).map(normName).filter(k => isKey(k) && (mid.has(k) || !lower.has(k))));
    for (const name of [...S.diary.npcs.map(n => n.name), ...S.diary.archive.map(e => e.npc ? e.npc.name : e.npcName)]) {
      const k = words(name).map(normName).filter(isKey); if (k.some(w => said.has(w))) k.forEach(w => keys.add(w));
    }
    const here = normName(S.location);
    for (const x of list) {
      const has = new Set(words(x.line.slice(x.line.indexOf('] ') + 2)).map(normName));
      x.score = 10 * [...keys].filter(k => has.has(k)).length + (here && normName(x.e.place) === here ? 5 : 0) + (x.e.mark ? 3 : 0);
    }
    const chosen = []; let used = block([], list.length).length;
    for (const x of [...list].sort((a, b) => b.score - a.score || byTurn(b, a))) if (used + x.line.length + 1 <= budget) { chosen.push(x); used += x.line.length + 1; }
    return chosen.length ? block(chosen, list.length - chosen.length) : '';
  }
  const ASKS = /o que voc[êe] (faz|vai fazer)\s*\?[\s*_"”')]*$/i;
  function narrationHints(S) {
    const out = [], gm = S.log.filter(e => e.kind === 'gm').slice(-2), last = gm.at(-1);
    if (last) {
      const words = last.text.split(/\s+/).filter(Boolean).length, paras = last.text.split(/\n{2,}/).filter(p => p.trim()).length;
      if (words > WORDS_MAX || paras > PARAS_MAX) out.push(`Sua última narração teve ${words} palavras e ${paras} parágrafos. Agora escreva no máximo ${PARAS_MAX} parágrafos e cerca de ${WORDS_MAX} palavras.`);
      if (gm.length === 2 && gm.every(e => ASKS.test(e.text.trim()))) out.push('Suas duas últimas cenas terminaram com a mesma pergunta. Termine esta de outro jeito: com uma fala, uma ameaça ou uma descoberta.');
    }
    if (S.sceneTurns >= SCENE_MAX) out.push(`A cena está parada há ${S.sceneTurns} turnos. Mude algo agora: o lugar, o tempo ou quem está em cena. Marque scene_changed.`);
    return out;
  }
  function buildPrompt(S, kind, text) {
    const recent = S.log.map(fmtEntry).filter(Boolean).join('\n\n');
    const rules = isD20(S) ? RULES.replace(RULE3_2D6, () => RULE3_D20) : RULES;
    const filed = archiveBlock(S, text);
    const head = `${rules}\n\n${moduleRules(S)}\n\n=== ESTADO ===\n${stateBlock(S, kind !== 'open' && kind !== 'hero')}\n\n=== MEMÓRIA ===\n${diaryBlock(S)}${filed ? '\n\n' + filed : ''}\n\n=== ANOTAÇÕES SECRETAS DO MESTRE (o jogador não vê; só revele o que for descoberto no jogo) ===\n${S.secrets || '(ainda vazias)'}\n\n=== CENAS DEPOIS DO RESUMO ===\n${recent || '(nenhuma)'}\n\n=== AGORA ===\n`;
    if (kind === 'hero') return head + `O HERÓI ANTERIOR MORREU. O jogador criou outro herói neste mesmo mundo: ${S.hero.name}, ${S.hero.concept}.\n${innerBlock(S)}\nAtualize os segredos com write_secrets se o novo herói muda algo. Com update_state, defina o local inicial, 3 itens do herói e o vínculo dele com alguém do mundo${abilityAsk(S)}. Escreva a cena de entrada em até 3 parágrafos, depois do que aconteceu, numa situação que peça uma reação do herói.`;
    if (kind === 'open') return head + `${innerBlock(S)}\n\nSESSÃO ZERO CONCLUÍDA. Prepare o mundo em segredo antes de narrar. Use write_secrets para guardar: o mistério ou conflito central e a resposta real; 3 facções com objetivos; 5 NPCs com motivação e um segredo cada; e o que acontece se o herói não fizer nada. Depois use update_state para definir o local inicial, 3 itens do herói, o vínculo dele com alguém do mundo e 2 ou 3 relógios de perigo (valor inicial 0 ou 1)${abilityAsk(S)}${rulesOf(S).progression === 'levels' ? ', e 1 missão inicial (mission) ligada ao que o herói quer' : ''}. Por fim escreva a cena de abertura em até 3 parágrafos, já no meio da ação, numa situação que peça uma reação do herói.`;
    if (kind === 'ooc') return head + `O JOGADOR FALA COM VOCÊ FORA DO PERSONAGEM: ${text}\n\nResponda como mestre, direto, em até 3 frases. Não narre cena nova, não faça o tempo passar e não revele segredos. Se ele apontar um erro no diário, corrija com fix_diary.`;
    const hints = narrationHints(S);
    return head + `AÇÃO DO JOGADOR: ${text}\n\nResolva a ação seguindo as regras e continue a história.${hints.length ? '\n\nATENÇÃO NESTA RESPOSTA\n' + hints.map(x => '- ' + x).join('\n') : ''}`;
  }

  /* ---------- conversão e sugestões de habilidade ---------- */
  function conversionPrompt(S, rules) {
    const R = normRules(rules), T = { ...S, rules: R };
    return `Uma campanha de RPG em andamento vai ganhar regras novas. Leia o que já aconteceu e proponha a ficha nova do herói, sem inventar fatos. Responda só com JSON, sem texto em volta, no formato:
{"habilidades":[{"name":"nome","effect":"efeito em até 20 palavras","cost":1}],"perdidos":0,"motivo":"uma frase para o jogador"}
- habilidades: até 4, só poderes ou técnicas que o herói JÁ mostrou na história. cost de 1 a 3 pelo tamanho do efeito.${R.power === 'none' || R.power === 'free' ? ' Nesta campanha, deixe a lista vazia.' : ''}
- perdidos: ${hasPersonal(R) ? `quantos pontos de ${R.personalName} (de 6) o herói já perdeu pelo que aconteceu. Zero se nada indica perda. No máximo 5.` : '0.'}
- motivo: explique em uma frase de onde veio a proposta. Não revele segredos.

${moduleRules(T)}

${stateBlock(T)}

${diaryBlock(S)}

CENAS:
${S.log.map(fmtEntry).filter(Boolean).slice(-30).join('\n\n')}`;
  }
  function parseConversion(raw) {
    const o = isObj(raw) ? raw : {};
    const abilities = arr(o.habilidades).filter(a => isObj(a) && str(a.name)).slice(0, 4)
      .map(a => ({ name: str(a.name).slice(0, 60), effect: str(a.effect).slice(0, 200), cost: clamp(int(a.cost, 1), 1, 3) }));
    return { abilities, lost: clamp(int(o.perdidos, 0), 0, 5), reason: str(o.motivo).slice(0, 300) };
  }
  function abilityPrompt(S) {
    return `Você é o mestre de uma campanha de RPG. O herói ganhou uma melhoria e pode aprender uma habilidade nova. Sugira 3 habilidades ligadas ao que aconteceu no jogo, diferentes das que ele já tem. Responda só com JSON, sem texto em volta: {"habilidades":[{"name":"nome","effect":"efeito em até 20 palavras","cost":1}]}. cost de 1 a 3 pelo tamanho do efeito. Não revele segredos.

${moduleRules(S)}

${stateBlock(S)}

${diaryBlock(S)}`;
  }
  const parseAbilities = raw => parseConversion(raw).abilities.slice(0, 3);

  /* ---------- resumo ---------- */
  function compactPlan(S) {
    if (S.log.length < COMPACT_AT) return null;
    const old = S.log.slice(0, S.log.length - COMPACT_KEEP);
    return { ids: old.map(e => e.id), prompt: `Você mantém a memória de uma campanha de RPG. Junte o RESUMO ATUAL com os TRECHOS abaixo num novo resumo corrido, em português, com até 350 palavras. Preserve: nomes, promessas e dívidas, ferimentos, itens ganhos e perdidos, missões, o que o herói sabe e suspeita, onde cada NPC e facção está e o que querem. O final é a parte mais importante: se faltar espaço, encurte o começo da história. Não registre ação pendente nem frases como "ainda não foi narrado": a história continua depois destes trechos. Não invente nada. Responda só com o resumo.\n\nRESUMO ATUAL:\n${S.diary.summary || '(vazio)'}\n\nTRECHOS:\n${old.map(fmtEntry).filter(Boolean).join('\n\n')}` };
  }
  function applySummary(S, ids, text) {
    const t = str(text), have = new Set(S.log.map(e => e.id));
    if (!t || t.length > SUMMARY_MAX || !ids.every(i => have.has(i))) return false;
    // O resumo que sai é guardado só para o jogador ler: não vai ao mestre nem volta para o diário.
    if (S.diary.summary) filing.keep(S, { kind: 'summary', text: S.diary.summary, why: 'done' });
    const gone = new Set(ids); S.diary.summary = t; S.log = S.log.filter(e => !gone.has(e.id)); return true;
  }

  /* ---------- registro da sessão ---------- */
  // Um documento por sessão, fora da campanha: só contagens e o que o jogador escreveu. Nada da história.
  const SESSION_GAP = 3 * 3600e3, NOTE_MAX = 200;
  const newSession = (now, { system } = {}) => ({ v: 1, start: now, last: now, system: system === 'd20' ? 'd20' : '', turns: 0, errors: 0, rolls: {}, det: 0, hpLost: 0, score: null, note: '' });
  // lastTurn guarda o que a última jogada somou, para o Desfazer tirar (o dado volta para a fila e seria contado de novo).
  // hurt: a vida que o dano tirou na jogada. Cura e última chance não abatem.
  function recordTurn(rec, { entries, hurt, now, id }) {
    const t = rec.lastTurn = { id, rolls: {}, det: 0, hpLost: hurt || 0 };
    for (const e of entries) { if (e.kind !== 'roll' || !e.out) continue;
      const k = (e.last ? 'last' : Object.hasOwn(RISKS, e.risk) ? e.risk : 'risky') + ':' + outLabel(e);
      t.rolls[k] = (t.rolls[k] || 0) + 1; if (e.pushed) t.det++; }
    rec.turns++; rec.last = now; rec.hpLost += t.hpLost; rec.det += t.det;
    for (const [k, n] of Object.entries(t.rolls)) rec.rolls[k] = (rec.rolls[k] || 0) + n;
  }
  function unrecordTurn(rec, id) {
    const t = rec.lastTurn; if (!t || t.id !== id) return;
    rec.turns--; rec.det -= t.det; rec.hpLost -= t.hpLost;
    for (const [k, n] of Object.entries(t.rolls)) { rec.rolls[k] -= n; if (rec.rolls[k] <= 0) delete rec.rolls[k]; }
    delete rec.lastTurn;
  }
  function recordError(rec, now) { rec.errors++; rec.last = now; }
  // Mais de 3 horas parado, outro dado (system, quando informado) ou um registro que não dá para ler: começa outra sessão.
  const sessionExpired = (rec, now, system) => !isObj(rec) || rec.v !== 1 || !isObj(rec.rolls) || now - rec.last > SESSION_GAP || (system !== undefined && rec.system !== system);
  function reportText(rec, { device, tier }) {
    const tests = Object.entries(rec.rolls).map(([k, n]) => { const [risk, label] = k.split(':'); return `- ${risk === 'last' ? 'Última chance' : RISKS[risk]} — ${label}: ${n}`; }).sort();
    return [`Registro da sessão (${rec.system === 'd20' ? 'd20' : '2d6'})`,
      `Aparelho: ${device} · Qualidade do mestre: ${tier} · Duração: ${Math.round((rec.last - rec.start) / 60000)} min`,
      `Jogadas: ${rec.turns} · Erros: ${rec.errors} · Determinação gasta: ${rec.det} · Vida perdida: ${rec.hpLost}`,
      'Testes:', ...(tests.length ? tests : ['- nenhum']),
      `Nota: ${rec.score ? rec.score + ' de 5' : 'sem nota'}`,
      `Frase: ${str(rec.note).slice(0, NOTE_MAX) || 'nenhuma'}`].join('\n');
  }

  /* ---------- save ---------- */
  const saveDecision = (local, remote) => remote && remote.v === 2 && remote.rev > local.rev && !(remote.by && remote.by === local.by) ? 'reload' : 'write';
  const exportSave = S => JSON.stringify({ app: 'mesa-de-rpg', formato: 2, campanha: S }, null, 1);
  function importSave(text) {
    let o; try { o = JSON.parse(text); } catch (_) { return { ok: false, erro: 'Este arquivo está corrompido ou não é uma campanha exportada.' }; }
    const c = isObj(o) && o.app === 'mesa-de-rpg' ? o.campanha : null;
    if (!isObj(c)) return { ok: false, erro: 'Este arquivo não é uma campanha da Mesa de RPG.' };
    if (!isObj(c.hero) || !str(c.hero.name) || !Array.isArray(c.log)) return { ok: false, erro: 'A campanha deste arquivo está incompleta: falta o herói ou a história.' };
    return { ok: true, S: migrate(c) };
  }

  /* ---------- revisão do diário ---------- */
  function codeReview(S) {
    const out = [], seen = new Map();
    const order = [...S.clocks].sort((a, b) => (b.value >= b.max) - (a.value >= a.max) || b.value - a.value);
    order.forEach(c => { const k = normName(c.name) || rawName(c.name), first = seen.get(k);
      if (c.value >= c.max) out.push({ type: 'clock', id: c.id, reason: 'Já se completou.' });
      else if (first) out.push({ type: 'clock', id: c.id, reason: `Repete o relógio “${first.name}”.` });
      if (!first) seen.set(k, c); });
    return out.sort((a, b) => S.clocks.findIndex(c => c.id === a.id) - S.clocks.findIndex(c => c.id === b.id));
  }
  function parseReview(S, raw) {
    const has = (l, id) => l.some(x => x.id === id), d = S.diary, out = [];
    arr(isObj(raw) ? raw.itens : raw).forEach(x => { if (!isObj(x)) return; const reason = str(x.reason).slice(0, 200);
      if (x.type === 'thread' && has(d.threads, x.id)) out.push({ type: 'thread', id: x.id, reason });
      if (x.type === 'npc' && x.keep !== x.remove && has(d.npcs, x.keep) && has(d.npcs, x.remove) && str(x.name)) out.push({ type: 'npc', keep: x.keep, remove: x.remove, name: str(x.name).slice(0, 60), reason });
      if (x.type === 'fact' && has(d.facts, x.id) && str(x.text) && str(x.text).length <= LIMITS.factLen) out.push({ type: 'fact', id: x.id, text: str(x.text), reason }); });
    return out;
  }
  function reviewPrompt(S) {
    return `Você revisa o diário de uma campanha de RPG para tirar o que venceu. Responda só com JSON, no formato {"itens":[...]}, sem texto em volta.
Itens possíveis:
{"type":"thread","id":número,"reason":"por que este fio já venceu ou se resolveu"}
{"type":"npc","keep":número,"remove":número,"name":"nome certo","reason":"por que são a mesma pessoa"}
{"type":"fact","id":número,"text":"fato completo, até 300 caracteres","reason":"estava cortado no meio"}
Só proponha o que os textos abaixo provam. Na dúvida, deixe de fora. Para fato cortado, só complete se a continuação estiver nas cenas; não invente. O campo reason aparece para o jogador: não revele segredos nele.

${diaryBlock(S)}

ANOTAÇÕES SECRETAS:
${S.secrets || '(vazias)'}

CENAS:
${S.log.map(fmtEntry).filter(Boolean).join('\n\n')}`;
  }
  function applyReview(S, items) {
    const d = S.diary, drop = (l, id) => { const k = l.findIndex(x => x.id === id); if (k >= 0) l.splice(k, 1); };
    items.forEach(i => {
      if (i.type === 'clock') { drop(S.clocks, i.id); unlinkClock(S, i.id); }
      if (i.type === 'thread') { const t = d.threads.find(x => x.id === i.id); if (t) { filing.text(S, 'thread', t, 'done'); drop(d.threads, t.id); } }
      if (i.type === 'fact') { const f = d.facts.find(x => x.id === i.id); if (f && f.text !== i.text) { filing.text(S, 'fact', f, 'merged'); f.text = i.text; } }
      if (i.type === 'npc') { const a = d.npcs.find(x => x.id === i.keep), b = d.npcs.find(x => x.id === i.remove); if (!a || !b || a === b) return;
        for (const old of [a.name, b.name]) if (rawName(old) !== rawName(i.name)) filing.renamed(S, a, old);
        a.name = i.name; for (const k of ['want', 'view']) if (b[k] && !a[k].includes(b[k])) a[k] = a[k] ? a[k] + '; ' + b[k] : b[k];
        if (b.note && !a.note.includes(b.note)) a.note = (a.note ? a.note + ' ' : '') + b.note;
        a.memory = [...arr(a.memory), ...arr(b.memory)].sort((x, y) => x.t - y.t);
        drop(d.npcs, b.id); }
    });
  }

  return { STATS, LIMITS, MOD_LIMITS, OUT_TXT, RISKS, HARMS, LETHALITY, POWER, PROGRESSION, GENRES, LAST_TXT, LAST_ORDER,
    clone, clamp, normName, outcomeOf, migrate, newCampaign, applyUpdate, unarchive, fillArchive, archivePages, archiveBlock, applySecrets, beginTurn, keepBefore, drawDie, rollback, afterTurn, parseInput,
    buildPrompt, narrationHints, compactPlan, applySummary, saveDecision, exportSave, importSave, codeReview, parseReview, reviewPrompt, applyReview,
    isD20, statMax, newSession, recordTurn, unrecordTurn, recordError, sessionExpired, reportText, NOTE_MAX, oracleSides, oracleAnswer, freeSides, pushedGrade, gradeBefore, DIFFICULTY, DIFFICULTY_TXT, difficultyKey, difficultyOf, d20Check, outLabel, normRules, rulesFor, rulesOf, guessGenre, hasEnergy, hasPersonal, statOf, newHero, convertRules, consequenceOf, canPush, pushCheck, applyCheck,
    downed, lastChance, usePower, happened, applyAdvance, conversionPrompt, parseConversion, abilityPrompt, parseAbilities, moduleRules };
})();
if (typeof module !== 'undefined') module.exports = Engine;
