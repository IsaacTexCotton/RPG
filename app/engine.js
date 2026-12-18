/* Motor da Mesa de RPG: só regras e estado, sem tela nem rede. */
const Engine = (() => {
  'use strict';
  const STATS = ['Corpo', 'Mente', 'Lábia', 'Furtividade'];
  const LIMITS = { clocks: 8, facts: 60, factLen: 300, threads: 20, threadLen: 200, npcs: 40, secrets: 9000, items: 30 };
  const SUMMARY_MAX = 4000, COMPACT_AT = 49, COMPACT_KEEP = 24, WORDS_MAX = 180, PARAS_MAX = 3, SCENE_MAX = 3;
  const OUT_TXT = { full: 'Sucesso pleno', cost: 'Sucesso com custo', fail: 'Falha' };
  const KINDS = ['gm', 'player', 'roll', 'oracle', 'dice', 'sys', 'ooc', 'oocgm'];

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

  /* ---------- formato do save ---------- */
  function migrate(raw) {
    const S = clone(raw), old = S.v !== 2;
    S.v = 2; S.rev = int(S.rev, 0); S.turn = int(S.turn, 0);
    for (const k of ['title', 'genre', 'tone', 'limits', 'location', 'secrets']) S[k] = S[k] == null ? '' : String(S[k]);
    const h = S.hero = isObj(S.hero) ? S.hero : {};
    h.name = String(h.name ?? ''); h.concept = String(h.concept ?? ''); h.bond = String(h.bond ?? '');
    h.stats = isObj(h.stats) ? h.stats : {}; STATS.forEach(n => { h.stats[n] = clamp(int(h.stats[n], 0), -5, 5); });
    h.hpMax = clamp(int(h.hpMax, 6), 1, 20); h.hp = clamp(int(h.hp, h.hpMax), 0, h.hpMax);
    h.items = arr(h.items).map(String);
    let next = int(S.nextId, 1);
    const all = [...arr(S.clocks), ...arr(S.diary?.facts), ...arr(S.diary?.threads), ...arr(S.diary?.npcs)];
    all.forEach(x => { if (isObj(x) && Number.isInteger(x.id)) next = Math.max(next, x.id + 1); });
    const id = x => Number.isInteger(x.id) ? x.id : next++;
    const texts = l => arr(l).map(x => typeof x === 'string' ? { text: x } : x).filter(x => isObj(x) && x.text != null).map(x => ({ id: id(x), text: String(x.text) }));
    S.clocks = arr(S.clocks).filter(c => isObj(c) && c.name).map(c => { const max = clamp(int(c.max, 6), 2, 12); return { id: id(c), name: String(c.name), value: clamp(int(c.value, 0), 0, max), max }; });
    const d = isObj(S.diary) ? S.diary : {};
    S.diary = { summary: String(d.summary ?? ''), facts: texts(d.facts), threads: texts(d.threads),
      npcs: arr(d.npcs).filter(n => isObj(n) && n.name).map(n => ({ id: id(n), name: String(n.name), want: String(n.want ?? ''), view: String(n.view ?? ''), note: String(n.note ?? '') })) };
    S.log = arr(S.log).filter(e => isObj(e) && KINDS.includes(e.kind) && (e.kind !== 'roll' || (arr(e.dice).length === 2 && OUT_TXT[e.out]))).map((e, i) => {
      if (!e.id) e.id = 'm' + i; else e.id = String(e.id);
      if (['gm', 'player', 'dice', 'sys', 'ooc', 'oocgm'].includes(e.kind)) e.text = String(e.text ?? '');
      return e; });
    S.nextId = next; S.sceneTurns = int(S.sceneTurns, 0);
    const dice = l => arr(l).filter(x => isObj(x) && Number.isInteger(x.sides) && Number.isInteger(x.value)).map(x => ({ sides: x.sides, value: x.value }));
    S.turnDice = dice(S.turnDice); S.diceQueue = dice(S.diceQueue);
    S.settings = { manual: !!S.settings?.manual, tier: ['quick', 'default', 'complex'].includes(S.settings?.tier) ? S.settings.tier : 'default' };
    S.reviewed = old ? false : S.reviewed !== false;
    return S;
  }
  function newCampaign(f) {
    const stats = {}; stats[f.top] = 2; stats[f.second] = 1;
    return migrate({ v: 2, rev: f.rev || 0, created: f.created || 0, title: f.title || 'Campanha sem nome', genre: f.genre, tone: f.tone, limits: f.limits,
      hero: { name: f.name, concept: f.concept, stats, hp: 6, hpMax: 6, items: [], bond: '' } });
  }

  /* ---------- mudanças de estado pedidas pelo mestre ---------- */
  function applyUpdate(S, i) {
    const visible = [], warnings = [], completed = []; let sceneChanged = false;
    const done = () => ({ visible, warnings, completed, sceneChanged });
    if (!isObj(i)) return done();
    const hero = S.hero, d = S.diary;
    if (i.hp_delta != null && int(i.hp_delta, null) === null) warnings.push(`hp_delta "${i.hp_delta}" não é um número. A vida não mudou.`);
    else if (int(i.hp_delta, 0)) {
      const n = int(i.hp_delta, 0); hero.hp = clamp(hero.hp + n, 0, hero.hpMax); visible.push('Vida ' + (n > 0 ? '+' : '−') + Math.abs(n));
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

    if (i.remove_clock != null) { const k = S.clocks.findIndex(c => c.id === toId(i.remove_clock)); if (k >= 0) S.clocks.splice(k, 1); else warnings.push(`Não existe relógio ${i.remove_clock}.`); }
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
        const was = c.value; c.value = clamp(int(q.value, c.value), 0, c.max);
        if (c.value !== was) visible.push(`Relógio “${c.name}” ${c.value}/${c.max}`);
        if (c.value >= c.max) { completed.push(c.name); S.clocks.splice(S.clocks.indexOf(c), 1); d.facts.push({ id: S.nextId++, text: `O relógio “${c.name}” se completou.` }); }
      }
    }

    arr(i.remove_facts).forEach(x => { const k = d.facts.findIndex(f => f.id === toId(x)); if (k >= 0) d.facts.splice(k, 1); else warnings.push(`Não existe fato ${x}.`); });
    const addText = (txt, list, max, len, um, plural) => {
      txt = str(txt); if (!txt || list.some(x => x.text.toLowerCase() === txt.toLowerCase())) return;
      if (txt.length > len) warnings.push(`${um} não foi guardado: passou de ${len} caracteres. Reescreva mais curto.`);
      else if (list.length >= max) warnings.push(`Já existem ${max} ${plural}. Feche ou junte alguns antes de criar outro.`);
      else list.push({ id: S.nextId++, text: txt });
    };
    addText(i.fact, d.facts, LIMITS.facts, LIMITS.factLen, 'O fato', 'fatos');
    arr(i.close_threads).forEach(x => { const k = d.threads.findIndex(f => f.id === toId(x)); if (k >= 0) d.threads.splice(k, 1); else warnings.push(`Não existe fio ${x}.`); });
    addText(i.thread, d.threads, LIMITS.threads, LIMITS.threadLen, 'O fio', 'fios abertos');

    if (i.remove_npc != null) { const k = d.npcs.findIndex(n => n.id === toId(i.remove_npc)); if (k >= 0) d.npcs.splice(k, 1); else warnings.push(`Não existe NPC ${i.remove_npc}.`); }
    if (isObj(i.npc)) {
      const q = i.npc, nm = str(q.name).slice(0, 60), same = nm && d.npcs.find(x => rawName(x.name) === rawName(nm)), like = nm && !same && d.npcs.find(x => sameName(x.name, nm)); let n = null;
      if (q.id != null) { n = d.npcs.find(x => x.id === toId(q.id));
        if (!n) warnings.push(`Não existe NPC ${q.id}.`);
        else if (same && same !== n) { warnings.push(`Já existe um NPC chamado "${nm}" (#${same.id}). Remova um dos dois antes de renomear.`); n = null; }
        else if (nm) n.name = nm;
      } else if (same) n = same;
      else if (like) warnings.push(`Já existe “${like.name}” (#${like.id}). Se for a mesma pessoa, use o número. Se for outra, dê um nome bem diferente de “${nm}”.`);
      else if (nm) { if (d.npcs.length >= LIMITS.npcs) warnings.push(`Já existem ${LIMITS.npcs} NPCs. Remova algum antes de criar "${nm}".`); else { n = { id: S.nextId++, name: nm, want: '', view: '', note: '' }; d.npcs.push(n); } }
      if (n) for (const k of ['want', 'view', 'note']) if (str(q[k])) { if (str(q[k]).length > 300) warnings.push(`A anotação "${k}" de ${n.name} passou de 300 caracteres. Reescreva mais curta.`); else n[k] = str(q[k]); }
    }
    return done();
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
  const RULES = `Você é o Mestre de um RPG de mesa solo com um único jogador. Seja um mestre exigente e justo, não um contador de histórias complacente. Escreva sempre em português do Brasil.

PAPÉIS
- O jogador controla só o herói dele: o que faz, diz, pensa e sente. Nunca decida isso por ele.
- Você controla o mundo, os NPCs, as consequências e as regras.

PRINCÍPIOS
1. O mundo vive sem o herói. NPCs e facções têm desejos, medos e planos. Use relógios de perigo (update_state) e avance-os quando o tempo passa ou o jogador falha. Prazo citado na história vira relógio.
2. Risco real. O herói pode se ferir, perder aliados e morrer. Não proteja nem suavize. Falha muda a situação (falhar para a frente), não só bloqueia. Não dê itens, curas ou vantagens sem motivo dentro da história.
3. Os dados decidem. Para toda ação arriscada de resultado incerto, chame roll_check ANTES de narrar e respeite o resultado: 10 ou mais, sucesso pleno; 7 a 9, sucesso com custo ou complicação; 6 ou menos, falha e o mundo avança. Só role quando a falha mudar alguma coisa. Não role para ações triviais nem repita a rolagem do mesmo objetivo se nada mudou.
4. Perguntas sobre o mundo que você ainda não definiu (há guarda na porta? alguém ouviu?) podem ir ao ask_oracle. Registre o resultado como fato.
5. Sem trilhos e sem menus. Nunca liste opções. Termine numa situação aberta: uma fala, uma ameaça, uma descoberta ou, às vezes, uma pergunta. Não use sempre a mesma frase final. Faça no máximo uma pergunta por mensagem. Aceite qualquer plano criativo.
6. Segredos: o que o jogador ainda não descobriu fica em write_secrets e NÃO aparece na narração até ser descoberto no jogo. Não invente respostas para agradar; mantenha coerência com os segredos e com o diário.
7. Escassez e custo: itens, ferimentos e tempo importam. Registre cada mudança com update_state.
8. Estilo: no máximo 3 parágrafos e cerca de 180 palavras, concretos e sensoriais, com diálogos diretos. Não recapitule quem está onde se nada mudou. Não repita a mesma imagem ou o mesmo som em cenas seguidas. Evite clichês e nomes genéricos (nada de Elara, Eldoria, Lyra, Thorne, "as sombras dançavam"). Varie o ritmo entre ação, investigação, conversa e descanso. Respeite os limites do jogador.
9. Co-criação: de vez em quando pergunte algo sobre o passado do herói e use a resposta contra e a favor dele. Nessa mensagem, não pergunte mais nada.

MEMÓRIA
- Relógios, fios, fatos e NPCs têm número (#). Para atualizar, renomear, fechar ou remover, use o número.
- Fio aberto é pergunta, promessa ou perigo que dura além da cena. Não registre detalhe passageiro. Feche o fio assim que ele se resolver.
- Ao criar um NPC, registre o que ele quer e como vê o herói. Atualize quando isso mudar.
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
    if (e.kind === 'roll') return `[ROLAGEM ${e.attr}${e.reason ? ' (' + e.reason + ')' : ''}: ${arr(e.dice).join('+') || '?'} ${e.mod >= 0 ? '+' : ''}${e.mod} = ${e.total} → ${OUT_TXT[e.out] || '?'}]`;
    if (e.kind === 'oracle') return `[ORÁCULO "${e.q}": ${e.r}]`;
    if (e.kind === 'dice') return '[' + e.text + ']';
    return null;
  }
  const numbered = l => l.map(x => `#${x.id} ${x.text}`).join('\n') || '(nenhum)';
  function stateBlock(S) {
    const h = S.hero;
    return `CAMPANHA: ${S.title}
MUNDO: ${S.genre}
TOM: ${S.tone}
LIMITES DO JOGADOR (não mostrar): ${S.limits || 'nenhum informado'}
HERÓI: ${h.name}, ${h.concept}
ATRIBUTOS: ${STATS.map(n => n + ' ' + (h.stats[n] >= 0 ? '+' : '') + h.stats[n]).join(', ')}
VIDA: ${h.hp}/${h.hpMax}
ITENS: ${h.items.join('; ') || 'nenhum'}
VÍNCULO: ${h.bond || 'ainda não definido'}
LOCAL: ${S.location || 'ainda não definido'}
RELÓGIOS: ${S.clocks.map(c => `#${c.id} ${c.name} ${c.value}/${c.max}`).join('; ') || 'nenhum'}`;
  }
  function diaryBlock(S) {
    const d = S.diary;
    return `RESUMO ATÉ AQUI: ${d.summary || '(a história está começando)'}

FATOS
${numbered(d.facts)}

NPCS
${d.npcs.map(n => `#${n.id} ${n.name}: ${n.note || '(sem nota)'}${n.want ? ' Quer: ' + n.want + '.' : ''}${n.view ? ' Vê o herói assim: ' + n.view + '.' : ''}`).join('\n') || '(nenhum)'}

FIOS ABERTOS
${numbered(d.threads)}`;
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
    const head = `${RULES}\n\n=== ESTADO ===\n${stateBlock(S)}\n\n=== MEMÓRIA ===\n${diaryBlock(S)}\n\n=== ANOTAÇÕES SECRETAS DO MESTRE (o jogador não vê; só revele o que for descoberto no jogo) ===\n${S.secrets || '(ainda vazias)'}\n\n=== CENAS DEPOIS DO RESUMO ===\n${recent || '(nenhuma)'}\n\n=== AGORA ===\n`;
    if (kind === 'open') return head + `SESSÃO ZERO CONCLUÍDA. Prepare o mundo em segredo antes de narrar. Use write_secrets para guardar: o mistério ou conflito central e a resposta real; 3 facções com objetivos; 5 NPCs com motivação e um segredo cada; e o que acontece se o herói não fizer nada. Depois use update_state para definir o local inicial, 3 itens do herói, o vínculo dele com alguém do mundo e 2 ou 3 relógios de perigo (valor inicial 0 ou 1). Por fim escreva a cena de abertura em até 3 parágrafos, já no meio da ação, numa situação que peça uma reação do herói.`;
    if (kind === 'ooc') return head + `O JOGADOR FALA COM VOCÊ FORA DO PERSONAGEM: ${text}\n\nResponda como mestre, direto, em até 3 frases. Não narre cena nova, não faça o tempo passar e não revele segredos. Se ele apontar um erro no diário, corrija com fix_diary.`;
    const hints = narrationHints(S);
    return head + `AÇÃO DO JOGADOR: ${text}\n\nResolva a ação seguindo as regras e continue a história.${hints.length ? '\n\nATENÇÃO NESTA RESPOSTA\n' + hints.map(x => '- ' + x).join('\n') : ''}`;
  }

  /* ---------- resumo ---------- */
  function compactPlan(S) {
    if (S.log.length < COMPACT_AT) return null;
    const old = S.log.slice(0, S.log.length - COMPACT_KEEP);
    return { ids: old.map(e => e.id), prompt: `Você mantém a memória de uma campanha de RPG. Junte o RESUMO ATUAL com os TRECHOS abaixo num novo resumo corrido, em português, com até 350 palavras. Preserve: nomes, promessas e dívidas, ferimentos, o que o herói sabe e suspeita, onde cada NPC e facção está e o que querem. O final é a parte mais importante: se faltar espaço, encurte o começo da história. Não registre ação pendente nem frases como "ainda não foi narrado": a história continua depois destes trechos. Não invente nada. Responda só com o resumo.\n\nRESUMO ATUAL:\n${S.diary.summary || '(vazio)'}\n\nTRECHOS:\n${old.map(fmtEntry).filter(Boolean).join('\n\n')}` };
  }
  function applySummary(S, ids, text) {
    const t = str(text), have = new Set(S.log.map(e => e.id));
    if (!t || t.length > SUMMARY_MAX || !ids.every(i => have.has(i))) return false;
    const gone = new Set(ids); S.diary.summary = t; S.log = S.log.filter(e => !gone.has(e.id)); return true;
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
      if (i.type === 'clock') drop(S.clocks, i.id);
      if (i.type === 'thread') drop(d.threads, i.id);
      if (i.type === 'fact') { const f = d.facts.find(x => x.id === i.id); if (f) f.text = i.text; }
      if (i.type === 'npc') { const a = d.npcs.find(x => x.id === i.keep), b = d.npcs.find(x => x.id === i.remove); if (!a || !b || a === b) return;
        a.name = i.name; for (const k of ['want', 'view']) if (b[k] && !a[k].includes(b[k])) a[k] = a[k] ? a[k] + '; ' + b[k] : b[k];
        if (b.note && !a.note.includes(b.note)) a.note = (a.note ? a.note + ' ' : '') + b.note;
        drop(d.npcs, b.id); }
    });
  }

  return { STATS, LIMITS, OUT_TXT, clone, clamp, normName, outcomeOf, migrate, newCampaign, applyUpdate, applySecrets, beginTurn, keepBefore, drawDie, rollback, afterTurn, parseInput,
    buildPrompt, narrationHints, compactPlan, applySummary, saveDecision, exportSave, importSave, codeReview, parseReview, reviewPrompt, applyReview };
})();
if (typeof module !== 'undefined') module.exports = Engine;
