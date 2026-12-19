/* KaalChakra for rabbit r1 — data layer.
 * Same key → text storage, keys and backup format as KaalChakra 1.6.0 for Android
 * (core/Keys.kt, Checklist.kt, PlannerCalendar.kt, Period.kt, PlannerRepo.kt, Summary.kt, DecisionModels.kt, WeekPlan.kt, Backup.kt). */
'use strict';
(function (G) {
  const P = G.KCPanchang;
  const pad = n => String(n).padStart(2, '0');
  const ed = P.epochDay, fe = P.fromEpoch, plus = P.plus;
  const ymd = (y, m, d) => y + '-' + pad(m) + '-' + pad(d);
  const Y = s => +s.slice(0, 4), M = s => +s.slice(5, 7), D = s => +s.slice(8, 10);

  // ================================================================ store
  const store = new Map();             // key -> {v, ts}
  const listeners = [];
  let dirty = false, saveTimer = null;
  const LS = 'kaalchakra_store_v1';
  const Store = {
    get: k => { const e = store.get(k); return e ? e.v : null; },
    put(k, v) {
      if (v === null || v === undefined || v === '') { if (store.delete(k)) touch(); return; }
      v = String(v); const e = store.get(k);
      if (e && e.v === v) return;
      store.set(k, { v, ts: Date.now() }); touch();
    },
    prefix(p) { const out = []; for (const [k, e] of store) if (k.startsWith(p)) out.push({ key: k, value: e.v, ts: e.ts }); return out.sort((a, b) => a.key < b.key ? -1 : 1); },
    deletePrefix(p) { for (const k of [...store.keys()]) if (k.startsWith(p)) store.delete(k); touch(); },
    all() { return [...store].map(([key, e]) => ({ key, value: e.v, ts: e.ts })); },
    replaceAll(entries) { store.clear(); for (const e of entries) if (e.value !== '') store.set(e.key, { v: e.value, ts: e.ts }); touch(); },
    size: () => store.size,
    onChange: f => listeners.push(f),
    flush() { if (dirty) persist(); }
  };
  function touch() { dirty = true; clearTimeout(saveTimer); saveTimer = setTimeout(persist, 400); }
  function persist() {
    dirty = false;
    const arr = []; for (const [k, e] of store) arr.push([k, e.v, e.ts]);
    const json = JSON.stringify(arr);
    try { localStorage.setItem(LS, json); } catch (e) { }
    try {
      const cs = G.creationStorage && G.creationStorage.plain;
      if (cs) cs.setItem(LS, btoa(unescape(encodeURIComponent(json))));
    } catch (e) { }
    listeners.forEach(f => { try { f(); } catch (e) { } });
  }
  async function load() {
    let json = null;
    try {
      const cs = G.creationStorage && G.creationStorage.plain;
      if (cs) { const v = await cs.getItem(LS); if (v) { try { json = decodeURIComponent(escape(atob(v))); } catch (e) { json = v; } } }
    } catch (e) { }
    if (!json) try { json = localStorage.getItem(LS); } catch (e) { }
    if (json) try { for (const [k, v, ts] of JSON.parse(json)) store.set(k, { v, ts }); } catch (e) { }
  }

  // ================================================================ calendar (PlannerCalendar.kt)
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const FIRST_YEAR = 2026, LAST_YEAR = 2100;
  const today = () => { const d = new Date(); return ymd(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
  const dow = s => ((ed(s) % 7) + 7 + 3) % 7 + 1;            // 1 = Monday … 7 = Sunday (1970-01-01 was a Thursday)
  const lengthOfMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lengthOfYear = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 366 : 365;
  function weekOf(s) {
    const thu = plus(s, 4 - dow(s)); const y = Y(thu);
    return { year: y, week: Math.floor((ed(thu) - ed(ymd(y, 1, 1))) / 7) + 1 };
  }
  const weekCode = w => w.year + '-W' + pad(w.week);
  const parseWeek = c => { const m = /^(\d{4})-W(\d{2})$/.exec(c); return m ? { year: +m[1], week: +m[2] } : null; };
  const weeksInWeekYear = y => weekOf(ymd(y, 12, 28)).week;
  function weekMonday(w) { const j4 = ymd(w.year, 1, 4); return plus(j4, -(dow(j4) - 1) + (w.week - 1) * 7); }
  const weekDays = w => { const m = weekMonday(w); return [0, 1, 2, 3, 4, 5, 6].map(i => plus(m, i)); };
  const weekStep = (w, n) => weekOf(plus(weekMonday(w), 7 * n));
  function weeksOfPlannerYear(y) {
    const out = []; let w = weekOf(ymd(y, 1, 1)); const last = weekOf(ymd(y, 12, 31));
    for (;;) { out.push(w); if (w.year === last.year && w.week === last.week) break; w = weekStep(w, 1); }
    return out;
  }
  function monthGrid(y, m) {
    const first = ymd(y, m, 1), last = ymd(y, m, lengthOfMonth(y, m)); const rows = [];
    for (let mon = plus(first, -(dow(first) - 1)); mon <= last; mon = plus(mon, 7))
      rows.push({ week: weekOf(mon), days: [0, 1, 2, 3, 4, 5, 6].map(i => { const d = plus(mon, i); return M(d) === m && Y(d) === y ? d : null; }) });
    return rows;
  }
  const quarterOf = m => Math.floor((m - 1) / 3) + 1;
  const monthsOfQuarter = q => [(q - 1) * 3 + 1, (q - 1) * 3 + 2, (q - 1) * 3 + 3];
  const monthName = m => MONTHS[m - 1];
  const dayName = s => DAYS[dow(s) - 1];
  const dayTitle = s => dayName(s) + ', ' + D(s);
  const weekBoxTitle = s => D(s) + ', ' + dayName(s);
  const longDate = s => dayName(s) + ', ' + D(s) + ' ' + monthName(M(s)) + ' ' + Y(s);
  const shortDate = s => D(s) + ' ' + monthName(M(s)).slice(0, 3);
  const hourLabel = h => pad(h);
  function weekMonthLabel(w) {
    const d = weekDays(w).filter(x => Y(x) === w.year), a = M(d[0]), b = M(d[d.length - 1]);
    return a === b ? monthName(a) : monthName(a) + ' / ' + monthName(b);
  }

  // ================================================================ periods (Period.kt)
  const SCOPES = { W: 'Week', M: 'Month', Q: 'Quarter', Y: 'Year' };
  const Period = {
    of(scope, s) {
      if (scope === 'W') { const w = weekOf(s); return { scope, year: w.year, n: w.week }; }
      if (scope === 'M') return { scope, year: Y(s), n: M(s) };
      if (scope === 'Q') return { scope, year: Y(s), n: quarterOf(M(s)) };
      return { scope: 'Y', year: Y(s), n: 0 };
    },
    code: p => p.scope === 'W' ? p.year + '-W' + pad(p.n) : p.scope === 'M' ? p.year + '-' + pad(p.n) : p.scope === 'Q' ? p.year + '-Q' + p.n : String(p.year),
    parse(c) {
      let m;
      if ((m = /^(\d{4})-W(\d{2})$/.exec(c))) return { scope: 'W', year: +m[1], n: +m[2] };
      if ((m = /^(\d{4})-Q(\d)$/.exec(c))) return { scope: 'Q', year: +m[1], n: +m[2] };
      if ((m = /^(\d{4})-(\d{2})$/.exec(c))) return { scope: 'M', year: +m[1], n: +m[2] };
      if ((m = /^(\d{4})$/.exec(c))) return { scope: 'Y', year: +m[1], n: 0 };
      return null;
    },
    start(p) { return p.scope === 'W' ? weekMonday({ year: p.year, week: p.n }) : p.scope === 'M' ? ymd(p.year, p.n, 1) : p.scope === 'Q' ? ymd(p.year, (p.n - 1) * 3 + 1, 1) : ymd(p.year, 1, 1); },
    end(p) {
      if (p.scope === 'W') return plus(Period.start(p), 6);
      if (p.scope === 'M') return ymd(p.year, p.n, lengthOfMonth(p.year, p.n));
      if (p.scope === 'Q') { const m = p.n * 3; return ymd(p.year, m, lengthOfMonth(p.year, m)); }
      return ymd(p.year, 12, 31);
    },
    days(p) { const out = []; for (let d = Period.start(p), e = Period.end(p); d <= e; d = plus(d, 1)) out.push(d); return out; },
    contains: (p, s) => s >= Period.start(p) && s <= Period.end(p),
    label: p => p.scope === 'W' ? 'Week ' + p.n + ', ' + p.year : p.scope === 'M' ? monthName(p.n) + ' ' + p.year : p.scope === 'Q' ? 'Q' + p.n + ' ' + p.year : String(p.year),
    rangeLabel(p) { const a = Period.start(p), b = Period.end(p); return shortDate(a) + (Y(a) !== Y(b) ? ' ' + Y(a) : '') + ' – ' + shortDate(b) + ' ' + Y(b); },
    step(p, d) {
      if (p.scope === 'W') { const w = weekStep({ year: p.year, week: p.n }, d); return { scope: 'W', year: w.year, n: w.week }; }
      if (p.scope === 'M') { const t = p.year * 12 + p.n - 1 + d; return { scope: 'M', year: Math.floor(t / 12), n: ((t % 12) + 12) % 12 + 1 }; }
      if (p.scope === 'Q') { const t = p.year * 4 + p.n - 1 + d; return { scope: 'Q', year: Math.floor(t / 4), n: ((t % 4) + 4) % 4 + 1 }; }
      return { scope: 'Y', year: p.year + d, n: 0 };
    },
    widen: (p, scope) => Period.of(scope, p.scope === 'W' ? plus(Period.start(p), 3) : Period.start(p))
  };

  // ================================================================ keys (Keys.kt)
  const FMT = '|fmt';
  const Keys = {
    intent: d => `d|${d}|intent`, sched: (d, h) => `d|${d}|sched|${hourLabel(h)}`, todo: d => `d|${d}|prio`, errands: d => `d|${d}|errand`, dayNotes: d => `d|${d}|notes`,
    matrix: (d, q) => `d|${d}|pm|${q}`, shopping: d => `d|${d}|shop`, decCount: d => `d|${d}|dec|n`, dec: (d, k) => `d|${d}|dec|${k}`,
    exercise: d => `d|${d}|ex`, books: d => `d|${d}|book`, habit: (d, n) => `d|${d}|hab|${n.replace(/\|/g, '/')}`, water: d => `d|${d}|water`, sleep: d => `d|${d}|sleep`,
    steps: d => `d|${d}|steps`, mood: d => `d|${d}|mood`, energy: d => `d|${d}|energy`, meal: (d, m) => `d|${d}|meal|${m}`, expenses: d => `d|${d}|exp`, care: d => `d|${d}|care`,
    grat: d => `d|${d}|grat`, best: d => `d|${d}|best`, learn: d => `d|${d}|learn`, log: d => `d|${d}|log`, tmrw: d => `d|${d}|tmrw`, more: d => `d|${d}|more`,
    jCreated: d => `j|${d}|created`, jTitle: d => `j|${d}|title`, jMood: d => `j|${d}|mood`, jBody: d => `j|${d}|body`,
    monthCode: (y, m) => y + '-' + pad(m), monthCell: d => `m|${d.slice(0, 7)}|cell|${d}`, monthNotes: (y, m) => `m|${y}-${pad(m)}|notes`,
    weekDay: (w, d) => `w|${weekCode(w)}|day|${d}`, weekNotes: w => `w|${weekCode(w)}|notes`, quarterNotes: (y, q) => `q|${y}-Q${q}|notes`, yearNotes: y => `y|${y}|notes`,
    noteTitle: (y, n) => `n|${y}|${String(n).padStart(3, '0')}|title`, noteBody: (y, n) => `n|${y}|${String(n).padStart(3, '0')}|body`,
    ch: (p, k) => `c|${Period.code(p)}|${k}`, chCount: p => `c|${Period.code(p)}|n`,
    motto: y => `cv|${y}|motto`, sankalp: y => `cv|${y}|sankalp`, bookmark: d => `b|${d}`, setting: n => `s|${n}`,
    wp: (w, s) => `wp|${weekCode(w)}|${s}`
  };
  function isMeta(key) {
    return key.startsWith('s|') || key.startsWith('b|') || key.endsWith(FMT) || key.endsWith('|created') || key.endsWith('|c') || key.endsWith('|n') ||
      key.endsWith('|done') || key.endsWith('|m') || (key.includes('|prio|') && (key.endsWith('|q') || key.endsWith('|h'))) || key.includes('|hab|') ||
      (key.includes('|day|2') && key.startsWith('c|')) || key.includes('|ww|') || key.includes('|ws|') || key.endsWith('|won') || key.endsWith('|wcn') ||
      key.endsWith('|water') || key.endsWith('|g') || key.includes('|mealok|') || (key.endsWith('|mood') && key.startsWith('d|')) || key.endsWith('|energy');
  }

  // ================================================================ checklists (Checklist.kt)
  const L = {
    tk: (p, i) => `${p}|${i}|t`, xk: (p, i) => `${p}|${i}|x`, ck: (p, i) => `${p}|${i}|c`, qk: (p, i) => `${p}|${i}|q`, hk: (p, i) => `${p}|${i}|h`,
    rowCount(p, min = 0) {
      let hi = -1;
      for (const e of Store.prefix(p + '|')) { const n = parseInt(e.key.slice(p.length + 1).split('|')[0], 10); if (!isNaN(n) && String(n) === e.key.slice(p.length + 1).split('|')[0] && n > hi) hi = n; }
      const opened = parseInt(Store.get(p + '|n') || '0', 10) || 0;
      return Math.max(min, opened, hi + 1);
    },
    items(p, min = 0) {
      const map = new Map(); for (const e of Store.prefix(p + '|')) map.set(e.key, e.value);
      const out = [], n = L.rowCount(p, min);
      for (let i = 0; i < n; i++) {
        const q = parseInt(map.get(L.qk(p, i)), 10), h = parseInt(map.get(L.hk(p, i)), 10);
        const it = { index: i, text: map.get(L.tk(p, i)) || '', extra: map.get(L.xk(p, i)) || '', done: map.get(L.ck(p, i)) === '1',
          quadrant: q >= 1 && q <= 4 ? q : 0, hour: h >= 0 && h <= 23 ? h : -1 };
        it.isEmpty = !it.text.trim() && !it.extra.trim();
        out.push(it);
      }
      return out;
    },
    filled: p => L.items(p).filter(i => !i.isEmpty),
    setDone: (p, i, on) => Store.put(L.ck(p, i), on ? '1' : null),
    setQuadrant: (p, i, q) => Store.put(L.qk(p, i), q >= 1 && q <= 4 ? String(q) : null),
    setHour: (p, i, h) => Store.put(L.hk(p, i), h >= 0 && h <= 23 ? hourLabel(h) : null),
    addRow(p, min, max) { const n = L.rowCount(p, min); if (n >= max) return false; Store.put(p + '|n', String(n + 1)); return true; },
    firstFree(p, min, max) {
      const rows = L.items(p, min);
      const f = rows.find(r => r.isEmpty && r.quadrant === 0 && r.hour === -1);
      if (f) return f.index;
      return L.addRow(p, min, max) ? rows.length : -1;
    },
    removeRow(p, i, min) {
      const n = L.rowCount(p, min); if (i < 0 || i >= n) return;
      for (let j = i; j < n; j++) for (const s of ['t', 'x', 'c', 'q', 'h', 'g', 't|fmt', 'x|fmt']) Store.put(`${p}|${j}|${s}`, j + 1 < n ? Store.get(`${p}|${j + 1}|${s}`) : null);
      Store.put(p + '|n', n - 1 > min ? String(Math.max(min, n - 1)) : null);
    },
    append(p, items, max, keepExtra = true, keepQuadrant = false) {
      const seen = new Set(L.filled(p).map(i => i.text.trim().toLowerCase()));
      const cur = L.items(p); let slot = 0; cur.forEach((it, i) => { if (!it.isEmpty) slot = i + 1; });
      let added = 0;
      for (const it of items) {
        const k = it.text.trim().toLowerCase(); if (!k || seen.has(k) || slot >= max) continue;
        Store.put(L.tk(p, slot), it.text);
        if (keepExtra && it.extra && it.extra.trim()) Store.put(L.xk(p, slot), it.extra);
        if (keepQuadrant && it.quadrant >= 1 && it.quadrant <= 4) Store.put(L.qk(p, slot), String(it.quadrant));
        seen.add(k); slot++; added++;
      }
      if (slot > (parseInt(Store.get(p + '|n') || '0', 10) || 0)) Store.put(p + '|n', String(slot));
      return added;
    },
    clear: p => Store.deletePrefix(p + '|'),
    parse(sub, section) {
      const by = new Map(), pre = section + '|';
      for (const [k, v] of Object.entries(sub)) {
        if (!k.startsWith(pre)) continue; const r = k.slice(pre.length).split('|'); if (r.length !== 2) continue;
        const i = parseInt(r[0], 10); if (isNaN(i)) continue;
        if (!by.has(i)) by.set(i, {}); by.get(i)[r[1]] = v;
      }
      return [...by.entries()].sort((a, b) => a[0] - b[0]).map(([i, a]) => ({ index: i, text: a.t || '', extra: a.x || '', done: a.c === '1', quadrant: parseInt(a.q, 10) || 0, hour: a.h != null ? parseInt(a.h, 10) : -1 }))
        .filter(x => x.text.trim() || x.extra.trim());
    }
  };

  // ================================================================ repo (PlannerRepo.kt)
  const DEFAULT_HABITS = ['Meditate', 'Walk 10,000 steps', 'No junk food', 'Screen-free hour', 'Sleep by 11 pm'];
  const QUADRANTS = [['Do first', 'Urgent · Important'], ['Schedule', 'Not urgent · Important'], ['Delegate', 'Urgent · Not important'], ['Eliminate', 'Not urgent · Not important']];
  const MEALS = [['b', 'Breakfast'], ['l', 'Lunch'], ['d', 'Dinner'], ['s', 'Snacks']];
  const MOODS = ['😣', '😔', '😐', '🙂', '😄'];
  const ENERGY = ['🪫', '🔅', '⚡', '🔆', '🔥'];
  const JOURNAL_MOODS = [['great', '😄 Great'], ['good', '🙂 Good'], ['okay', '😐 Okay'], ['low', '😔 Low'], ['rough', '😣 Rough']];
  const CHALLENGE_IDEAS = ['Walk 10,000 steps every day', 'No sugar', 'Read 20 pages a day', 'Wake up at 5:30', 'Meditate 10 minutes', 'Drink 3 litres of water', 'Journal every night',
    'No-spend challenge', 'Screen-free evenings', 'Learn something new daily', 'Three gratitudes a day', 'Cook at home', 'Yoga every morning', 'Call a friend or relative', 'Declutter one corner a day'];
  const MAX = { TODOS: 30, PRIORITY: 8, CHALLENGES: 3, BOOKS: 5, HABITS: 12, DECISIONS: 5, OPTIONS: 4, CRITERIA: 5, NOTES: 105 };
  const text = k => Store.get(k) || '';
  const flag = k => Store.get(k) === '1';
  const setFlag = (k, on) => Store.put(k, on ? '1' : null);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const intOr = (s, d) => { const n = parseInt(s, 10); return isNaN(n) ? d : n; };
  const Repo = {
    get maxYear() { const st = intOr(Store.get('s|maxYear'), 0); return Math.min(LAST_YEAR, Math.max(st, Math.max(FIRST_YEAR + 1, Y(today()) + 1))); },
    years() { const out = []; for (let y = FIRST_YEAR; y <= Repo.maxYear; y++) out.push(y); return out; },
    addNextYear() { const n = Math.min(LAST_YEAR, Repo.maxYear + 1); Store.put('s|maxYear', String(n)); return n; },
    clampYear: y => clamp(y, FIRST_YEAR, Repo.maxYear),
    get palette() { return Store.get('s|palette') || 'classic'; }, set palette(v) { Store.put('s|palette', v); },
    get themeMode() { return Store.get('s|theme') || 'SYSTEM'; }, set themeMode(v) { Store.put('s|theme', v); },
    get font() { return Store.get('s|font') || 'SANS'; }, set font(v) { Store.put('s|font', v); },
    get textScale() { return clamp(intOr(Store.get('s|textScale'), 100), 85, 140); }, set textScale(v) { Store.put('s|textScale', String(clamp(v, 85, 140))); },
    get hourStart() { return clamp(intOr(Store.get('s|hourStart'), 7), 0, 23); },
    set hourStart(v) { Store.put('s|hourStart', String(clamp(v, 0, 23))); if (Repo.hourEnd < v) Repo.hourEnd = v; },
    get hourEnd() { return clamp(intOr(Store.get('s|hourEnd'), 23), Repo.hourStart, 23); }, set hourEnd(v) { Store.put('s|hourEnd', String(clamp(v, 0, 23))); },
    get journalOffered() { return Store.get('s|journalOffered') !== '0'; }, set journalOffered(v) { Store.put('s|journalOffered', v ? '1' : '0'); },
    get showPanchang() { return Store.get('s|panchang') !== '0'; }, set showPanchang(v) { Store.put('s|panchang', v ? '1' : '0'); },
    get owner() { return text('s|owner'); }, set owner(v) { Store.put('s|owner', v.trim()); },
    get contact() { return text('s|contact'); }, set contact(v) { Store.put('s|contact', v.trim()); },
    get habits() {
      const raw = Store.get('s|habits'); const src = raw === null ? DEFAULT_HABITS.join('\n') : raw;
      return [...new Set(src.split('\n').map(s => s.trim()).filter(Boolean))].slice(0, MAX.HABITS);
    },
    set habits(v) { const s = v.map(x => x.trim()).filter(Boolean).join('\n'); Store.put('s|habits', s || ' '); },
    get waterGoal() { return clamp(intOr(Store.get('s|waterGoal'), 8), 4, 16); }, set waterGoal(v) { Store.put('s|waterGoal', String(clamp(v, 4, 16))); },
    get currency() { return Store.get('s|currency') || '₹'; }, set currency(v) { Store.put('s|currency', (v.trim() || '₹').slice(0, 4)); },
    todos: d => L.items(Keys.todo(d), MAX.PRIORITY),
    todoProgress(d) { const p = L.filled(Keys.todo(d)); return [p.filter(i => i.done).length, p.length]; },
    newTodo(d, t = '', q = 0, h = -1) {
      const p = Keys.todo(d), i = L.firstFree(p, MAX.PRIORITY, MAX.TODOS); if (i < 0) return -1;
      if (t.trim()) Store.put(L.tk(p, i), t.trim()); L.setQuadrant(p, i, q); L.setHour(p, i, h); return i;
    },
    migrateMatrix(d) {
      let moved = 0;
      for (let q = 1; q <= 4; q++) {
        const old = Keys.matrix(d, q), items = L.filled(old);
        if (!items.length) { if (Store.prefix(old + '|').length) L.clear(old); continue; }
        for (const it of items) {
          const i = Repo.newTodo(d, it.text, q); if (i < 0) break;
          L.setDone(Keys.todo(d), i, it.done);
          const f = Store.get(L.tk(old, it.index) + FMT); if (f) Store.put(L.tk(Keys.todo(d), i) + FMT, f);
          moved++;
        }
        L.clear(old);
      }
      return moved;
    },
    intValue: k => intOr((Store.get(k) || '').trim(), 0),
    isBookmarked: d => flag(Keys.bookmark(d)), setBookmarked: (d, on) => setFlag(Keys.bookmark(d), on),
    bookmarks: y => Store.prefix(`b|${y}-`).map(e => e.key.slice(2)).sort(),
    decisionCount(d) {
      let hi = 0; for (const e of Store.prefix(`d|${d}|dec|`)) { const n = parseInt(e.key.split('|')[3], 10); if (!isNaN(n)) hi = Math.max(hi, n + 1); }
      return Math.min(MAX.DECISIONS, Math.max(1, Repo.intValue(Keys.decCount(d)), hi));
    },
    setDecisionCount: (d, n) => Store.put(Keys.decCount(d), String(clamp(n, 1, MAX.DECISIONS))),
    removeDecision(d, k) {
      const n = Repo.decisionCount(d), entries = Store.prefix(`d|${d}|dec|`);
      for (let j = k; j < n; j++) {
        Store.deletePrefix(Keys.dec(d, j) + '|');
        if (j + 1 < n) { const from = Keys.dec(d, j + 1) + '|'; entries.filter(e => e.key.startsWith(from)).forEach(e => Store.put(Keys.dec(d, j) + '|' + e.key.slice(from.length), e.value)); }
      }
      Repo.setDecisionCount(d, n - 1);
    },
    challengeCount(p) {
      let hi = 0; for (const e of Store.prefix(`c|${Period.code(p)}|`)) { const n = parseInt(e.key.split('|')[2], 10); if (!isNaN(n)) hi = Math.max(hi, n + 1); }
      return Math.min(MAX.CHALLENGES, Math.max(1, Repo.intValue(Keys.chCount(p)), hi));
    },
    setChallengeCount: (p, n) => Store.put(Keys.chCount(p), String(clamp(n, 1, MAX.CHALLENGES))),
    challenge(p, k) {
      const base = Keys.ch(p, k);
      const days = new Set(Store.prefix(base + '|day|').map(e => e.key.split('|').pop()));
      return { period: p, index: k, title: text(base + '|title'), why: text(base + '|why'), reward: text(base + '|reward'), done: flag(base + '|done'), tasks: L.filled(base + '|task'), days };
    },
    challenges: p => { const out = []; for (let k = 0; k < Repo.challengeCount(p); k++) out.push(Repo.challenge(p, k)); return out; },
    activeChallenges: d => ['W', 'M', 'Q'].flatMap(s => Repo.challenges(Period.of(s, d)).filter(c => c.title.trim())),
    removeChallenge(p, k) {
      const n = Repo.challengeCount(p), entries = Store.prefix(`c|${Period.code(p)}|`);
      for (let j = k; j < n; j++) {
        Store.deletePrefix(Keys.ch(p, j) + '|');
        if (j + 1 < n) { const from = Keys.ch(p, j + 1) + '|'; entries.filter(e => e.key.startsWith(from)).forEach(e => Store.put(Keys.ch(p, j) + '|' + e.key.slice(from.length), e.value)); }
      }
      Repo.setChallengeCount(p, n - 1);
    },
    hasJournal: d => Store.get(Keys.jCreated(d)) !== null,
    createJournal(d) { if (Repo.hasJournal(d)) return false; Store.put(Keys.jCreated(d), String(Date.now())); return true; },
    deleteJournal: d => Store.deletePrefix(`j|${d}|`),
    journal(d) { const c = Store.get(Keys.jCreated(d)); if (c === null) return null; return { date: d, title: text(Keys.jTitle(d)), mood: text(Keys.jMood(d)), body: text(Keys.jBody(d)), created: +c }; },
    journalDates: y => Store.prefix(`j|${y}-`).filter(e => e.key.endsWith('|created')).map(e => e.key.split('|')[1]).sort(),
    datesWithContent(y) { const s = new Set(); for (const e of Store.prefix(`d|${y}-`)) if (!isMeta(e.key) && e.value.trim()) s.add(e.key.split('|')[1]); return s; },
    monthCells(y, m) { const out = {}; for (const e of Store.prefix(`m|${Keys.monthCode(y, m)}|cell|`)) if (!e.key.endsWith(FMT)) out[e.key.split('|').pop()] = e.value; return out; },
    dayEntries(from, to) {
      const out = new Map();
      for (let y = Y(from); y <= Y(to); y++) for (const e of Store.prefix(`d|${y}-`)) {
        if (e.key.endsWith(FMT)) continue; const d = e.key.slice(2, 12); if (d < from || d > to) continue;
        if (!out.has(d)) out.set(d, {}); out.get(d)[e.key.slice(13)] = e.value;
      }
      return new Map([...out].sort((a, b) => a[0] < b[0] ? -1 : 1));
    },
    noteTitles(y) { const o = {}; for (const e of Store.prefix(`n|${y}|`)) if (e.key.endsWith('|title')) o[+e.key.split('|')[2]] = e.value; return o; },
    noteHasBody(y) { const s = new Set(); for (const e of Store.prefix(`n|${y}|`)) if (e.key.endsWith('|body') && e.value.trim()) s.add(+e.key.split('|')[2]); return s; }
  };

  // ================================================================ decision models (DecisionModels.kt)
  const F = (id, label, hint = '', lines = 3) => ({ id, label, hint, lines });
  const DECISION_MODELS = [
    { id: 'pros', name: 'Pros & Cons', blurb: 'List what speaks for and against. Simple and quick.', fields: [F('pros', 'Pros', 'What speaks for it…', 5), F('cons', 'Cons', 'What speaks against it…', 5)] },
    { id: 'weighted', name: 'Weighted decision matrix', blurb: 'Compare up to 4 options on up to 5 criteria. Give each criterion a weight (1–5) and score every option 0–10; KaalChakra adds it up.', fields: [], weighted: true },
    { id: 'swot', name: 'SWOT analysis', blurb: 'Strengths and weaknesses (inside), opportunities and threats (outside).', fields: [F('s', 'Strengths'), F('w', 'Weaknesses'), F('o', 'Opportunities'), F('t', 'Threats')] },
    { id: 'ten', name: '10-10-10 rule', blurb: 'How will I feel about this choice in 10 minutes, 10 months and 10 years?', fields: [F('m10', 'In 10 minutes'), F('mo10', 'In 10 months'), F('y10', 'In 10 years')] },
    { id: 'cba', name: 'Cost–benefit analysis', blurb: 'Put every cost and benefit (money, time, energy, relationships) side by side.', fields: [F('cost', 'Costs', '', 5), F('benefit', 'Benefits', '', 5), F('net', 'Net assessment', '', 2)] },
    { id: 'hats', name: 'Six Thinking Hats', blurb: 'Look at the decision from six angles, one at a time.', fields: [F('white', '⚪ White — facts & data', '', 2), F('red', '🔴 Red — feelings & gut', '', 2), F('black', '⚫ Black — risks & cautions', '', 2), F('yellow', '🟡 Yellow — benefits & value', '', 2), F('green', '🟢 Green — new ideas & options', '', 2), F('blue', '🔵 Blue — process & next step', '', 2)] },
    { id: 'regret', name: 'Regret minimisation', blurb: 'Project yourself to age 80 and look back.', fields: [F('not', 'Will I regret NOT doing it?'), F('do', 'Will I regret doing it?'), F('insight', 'What matters most')] },
    { id: 'second', name: 'Second-order thinking', blurb: 'Follow the consequences: “…and then what?”', fields: [F('first', 'Immediate effect'), F('second', '…and then? (next months)'), F('third', '…and then? (long term)')] },
    { id: 'whys', name: '5 Whys', blurb: 'Ask “why?” five times to reach the real reason behind the problem.', fields: [1, 2, 3, 4, 5].map(i => F('why' + i, `Why? (${i})`, '', 1)).concat([F('root', 'Root cause', '', 2)]) },
    { id: 'door', name: 'One-way or two-way door', blurb: 'Reversible decisions can be made fast; irreversible ones deserve care.', fields: [F('rev', 'Can I undo it? How?'), F('cost', 'Cost of being wrong'), F('speed', 'So: decide fast or slow? Why?')] },
    { id: 'cases', name: 'Best / worst / likely case', blurb: 'Imagine the outcomes and check you can live with the worst one.', fields: [F('best', 'Best case'), F('worst', 'Worst case'), F('likely', 'Most likely'), F('ok', 'Can I live with the worst case?')] },
    { id: 'inversion', name: 'Inversion', blurb: 'Instead of asking how to succeed, ask how it could fail — then avoid that.', fields: [F('fail', 'How could this go wrong?'), F('avoid', 'What must I avoid?'), F('plan', 'So my plan is…')] },
    { id: 'coin', name: 'Coin-flip gut check', blurb: 'Flip a coin. The moment it lands, notice which side you were hoping for.', fields: [F('heads', 'Heads means…', '', 1), F('tails', 'Tails means…', '', 1), F('hoped', 'I was hoping for… because', '', 2)] }
  ];
  const modelById = id => DECISION_MODELS.find(m => m.id === id) || DECISION_MODELS[0];
  function weightedTotals(weights, scores) {
    const w = weights.map(s => clamp(intOr((s || '').trim(), 0), 0, 5));
    return scores.map(row => row.reduce((a, s, c) => a + clamp(intOr((s || '').trim(), 0), 0, 10) * (w[c] || 0), 0));
  }
  function winner(totals, named) {
    const c = totals.map((_, i) => i).filter(i => named[i]); if (!c.length) return -1;
    const best = Math.max(...c.map(i => totals[i])); if (best <= 0) return -1;
    const top = c.filter(i => totals[i] === best); return top.length === 1 ? top[0] : -1;
  }

  // ================================================================ summaries (Summary.kt)
  const parseAmount = s => { const c = (s || '').replace(/[^0-9.\-]/g, ''); if (!c) return 0; const v = Number(c); return Number.isFinite(v) ? v : 0; };
  function buildSummary(period, now = today(), habitNames = Repo.habits) {
    const start = Period.start(period), end = Period.end(period), days = Repo.dayEntries(start, end);
    const S = { period, activeDays: 0, todos: [], errands: [], matrix: [[], [], [], []], shopping: [], decisions: [], expenses: [], gratitude: [], best: [], learned: [] };
    const books = new Map(), exercise = new Map(), habitTicks = {};
    const av = () => ({ sum: 0, count: 0 }); const water = av(), sleep = av(), steps = av(), mood = av(), energy = av();
    const add = (a, raw) => { if (raw == null) return; const t = String(raw).trim().replace(/,/g, '.'); if (!t) return; const v = Number(t); if (Number.isFinite(v) && v > 0) { a.sum += v; a.count++; } };
    const items = (sub, sec, d) => L.parse(sub, sec).map(i => ({ date: d, text: i.text, extra: i.extra, done: i.done }));
    for (const [d, sub] of days) {
      if (Object.entries(sub).some(([k, v]) => !isMeta(`d|${d}|${k}`) && v.trim())) S.activeDays++;
      S.todos.push(...items(sub, 'prio', d));
      const linked = L.parse(sub, 'prio');
      for (let q = 1; q <= 4; q++) S.matrix[q - 1].push(...linked.filter(i => i.quadrant === q).map(i => ({ date: d, text: i.text, extra: i.extra, done: i.done })));
      S.errands.push(...items(sub, 'errand', d));
      for (let q = 1; q <= 4; q++) S.matrix[q - 1].push(...items(sub, 'pm|' + q, d));
      S.shopping.push(...items(sub, 'shop', d)); S.expenses.push(...items(sub, 'exp', d));
      items(sub, 'book', d).filter(i => i.text.trim()).forEach(i => { const k = i.text.trim().toLowerCase(); if (!books.has(k)) books.set(k, []); books.get(k).push(i); });
      items(sub, 'ex', d).filter(i => i.text.trim()).forEach(i => { const k = i.text.trim().toLowerCase(); if (!exercise.has(k)) exercise.set(k, []); exercise.get(k).push(i); });
      for (const n of habitNames) if (sub['hab|' + n.replace(/\|/g, '/')] === '1') habitTicks[n] = (habitTicks[n] || 0) + 1;
      add(water, sub.water); add(sleep, sub.sleep); add(steps, sub.steps != null ? sub.steps.replace(/ /g, '').replace(/,/g, '') : null); add(mood, sub.mood); add(energy, sub.energy);
      if (sub.grat && sub.grat.trim()) S.gratitude.push({ date: d, text: sub.grat });
      if (sub.best && sub.best.trim()) S.best.push({ date: d, text: sub.best });
      if (sub.learn && sub.learn.trim()) S.learned.push({ date: d, text: sub.learn });
      const ks = [...new Set(Object.keys(sub).filter(k => k.startsWith('dec|')).map(k => parseInt(k.split('|')[1], 10)).filter(n => !isNaN(n)))].sort((a, b) => a - b);
      for (const k of ks) {
        const hasAny = Object.entries(sub).some(([key, v]) => key.startsWith(`dec|${k}|`) && v.trim() && !key.endsWith('|m') && !key.endsWith('|done'));
        if (!hasAny) continue;
        S.decisions.push({ date: d, index: k, question: sub[`dec|${k}|q`] || '', model: modelById(sub[`dec|${k}|m`]).name, decision: sub[`dec|${k}|final`] || '', decided: sub[`dec|${k}|done`] === '1' });
      }
    }
    const tallies = map => [...map.values()].map(list => {
      const last = list.reduce((a, b) => b.date >= a.date ? b : a);
      const withExtra = list.filter(i => i.extra.trim());
      return { name: last.text.trim(), ticked: list.filter(i => i.done).length, listed: list.length, lastDetail: withExtra.length ? withExtra[withExtra.length - 1].extra : '', lastDate: last.date };
    }).sort((a, b) => (b.ticked - a.ticked) || (b.listed - a.listed));
    const lastHabitDay = end < now ? end : now;
    S.habitDays = lastHabitDay < start ? 0 : ed(lastHabitDay) - ed(start) + 1;
    S.habits = habitNames.map(n => ({ name: n, ticked: habitTicks[n] || 0, listed: S.habitDays }));
    S.books = tallies(books); S.exercise = tallies(exercise);
    S.water = water; S.sleep = sleep; S.steps = steps; S.mood = mood; S.energy = energy;
    S.journals = []; for (let y = Y(start); y <= Y(end); y++) Repo.journalDates(y).filter(d => d >= start && d <= end).forEach(d => S.journals.push(Repo.journal(d)));
    S.expenseTotal = S.expenses.reduce((a, e) => a + parseAmount(e.extra), 0);
    let ch;
    if (period.scope === 'Y') ch = [1, 2, 3, 4].flatMap(q => Repo.challenges({ scope: 'Q', year: period.year, n: q })).concat([...Array(12)].flatMap((_, i) => Repo.challenges({ scope: 'M', year: period.year, n: i + 1 })));
    else if (period.scope === 'Q') ch = Repo.challenges(period).concat(monthsOfQuarter(period.n).flatMap(m => Repo.challenges({ scope: 'M', year: period.year, n: m })));
    else if (period.scope === 'M') ch = Repo.challenges(period).concat(weeksOfPlannerYear(period.year).filter(w => weekDays(w).some(d => Period.contains(period, d))).flatMap(w => Repo.challenges({ scope: 'W', year: w.year, n: w.week })));
    else ch = Repo.challenges(period);
    S.challenges = ch.filter(c => c.title.trim());
    S.todosDone = S.todos.filter(t => t.done).length;
    S.exerciseSessions = S.exercise.reduce((a, t) => a + t.ticked, 0);
    S.readingDays = S.books.reduce((a, t) => a + t.ticked, 0);
    S.stillToBuy = () => {
      const bought = new Set(S.shopping.filter(i => i.done).map(i => i.text.trim().toLowerCase())); const g = new Map();
      for (const i of S.shopping.filter(i => !i.done && !bought.has(i.text.trim().toLowerCase()))) { const k = i.text.trim().toLowerCase(); if (!g.has(k) || i.date >= g.get(k).date) g.set(k, i); }
      return [...g.values()].sort((a, b) => a.date < b.date ? -1 : 1);
    };
    return S;
  }
  const avgValue = a => a.count ? a.sum / a.count : null;

  // ================================================================ week planner (WeekPlan.kt)
  const WEEK_SECTIONS = [['todo', 'Week to-do', '✅'], ['meals', 'Meal planner', '🍽'], ['gym', 'Gym planner', '🏋'], ['budget', 'Budget', '💰'], ['travel', 'Travel', '🧳'], ['calls', 'Calls', '📞'], ['shop', 'Shopping', '🛒']];
  const WK = {
    todo: w => Keys.wp(w, 'todo'), meal: (w, d, m) => Keys.wp(w, `meal|${d}|${m}`), mealOk: (w, d, m) => Keys.wp(w, `mealok|${d}|${m}`),
    gym: (w, d) => Keys.wp(w, `gym|${d}`), gymList: (w, d) => Keys.wp(w, `gymex|${d}`), budgetCap: w => Keys.wp(w, 'budgetcap'), budget: w => Keys.wp(w, 'budget'),
    trip: w => Keys.wp(w, 'trip'), tripPlan: w => Keys.wp(w, 'tripplan'), tripPack: w => Keys.wp(w, 'trippack'), tripNotes: w => Keys.wp(w, 'tripnotes'),
    calls: w => Keys.wp(w, 'calls'), shop: w => Keys.wp(w, 'shop'), notes: w => Keys.wp(w, 'notes')
  };
  const DAY_WORDS = [['monday', 1], ['tuesday', 2], ['wednesday', 3], ['thursday', 4], ['friday', 5], ['saturday', 6], ['sunday', 7], ['mon', 1], ['tue', 2], ['tues', 2], ['wed', 3],
    ['thu', 4], ['thur', 4], ['thurs', 4], ['fri', 5], ['sat', 6], ['sun', 7], ['somvar', 1], ['mangalvar', 2], ['budhvar', 3], ['guruvar', 4], ['shukravar', 5], ['shanivar', 6], ['ravivar', 7]];
  const WeekPlanner = {
    applyMeals(d) {
      const w = weekOf(d); let changed = 0;
      for (const [m] of MEALS) {
        const plan = text(WK.meal(w, d, m)).trim(), dayKey = Keys.meal(d, m), day = text(dayKey).trim(), okKey = WK.mealOk(w, d, m), applied = text(okKey);
        if (!plan) { if (applied && day === applied) { Store.put(dayKey, null); Store.put(dayKey + FMT, null); Store.put(okKey, null); changed++; } else if (applied) Store.put(okKey, null); continue; }
        if (day === plan) { if (applied !== plan) Store.put(okKey, plan); continue; }
        if (!day || day === applied) { Store.put(dayKey, plan); Store.put(dayKey + FMT, null); Store.put(okKey, plan); changed++; }
      }
      return changed;
    },
    applyWeekMeals: w => weekDays(w).reduce((a, d) => a + WeekPlanner.applyMeals(d), 0),
    plannedMeal: (d, m) => text(WK.meal(weekOf(d), d, m)).trim(),
    copyMealsFromLastWeek(w) {
      const prev = weekStep(w, -1), pd = weekDays(prev); let n = 0;
      weekDays(w).forEach((d, i) => { for (const [m] of MEALS) { const from = text(WK.meal(prev, pd[i], m)).trim(), to = WK.meal(w, d, m); if (from && !text(to).trim()) { Store.put(to, from); n++; } } });
      if (n) WeekPlanner.applyWeekMeals(w); return n;
    },
    workout: d => text(WK.gym(weekOf(d), d)).trim(),
    plannedExercises: d => L.filled(WK.gymList(weekOf(d), d)),
    addWorkoutToDay: d => L.append(Keys.exercise(d), WeekPlanner.plannedExercises(d).map(i => ({ ...i, done: false })), 12),
    copyGymFromLastWeek(w) {
      const prev = weekStep(w, -1), pd = weekDays(prev); let n = 0;
      weekDays(w).forEach((d, i) => {
        const t = text(WK.gym(prev, pd[i])).trim(); if (t && !text(WK.gym(w, d)).trim()) { Store.put(WK.gym(w, d), t); n++; }
        n += L.append(WK.gymList(w, d), L.filled(WK.gymList(prev, pd[i])).map(x => ({ ...x, done: false })), 15);
      });
      return n;
    },
    dayIn(w, t) {
      t = (t || '').trim().toLowerCase(); if (!t) return null;
      let dw = (DAY_WORDS.find(([wd]) => t === wd || t.startsWith(wd + ' ') || t.startsWith(wd + ',')) || [])[1];
      if (!dw) dw = (DAY_WORDS.find(([wd]) => wd.length >= 3 && t.startsWith(wd)) || [])[1];
      if (dw) return plus(weekMonday(w), dw - 1);
      const m = /^(\d+)/.exec(t); if (!m) return null; const n = +m[1];
      return weekDays(w).find(d => D(d) === n) || null;
    },
    todosFor(d) { const w = weekOf(d); return L.filled(WK.todo(w)).filter(i => { const x = WeekPlanner.dayIn(w, i.extra); return x === null || x === d; }); },
    callsFor(d) { const w = weekOf(d); return L.filled(WK.calls(w)).filter(i => { const x = WeekPlanner.dayIn(w, i.extra); return x === null || x === d; }); },
    sendToDays(w, sec) {
      const cfg = sec === 'todo' ? [WK.todo(w), Keys.todo, MAX.TODOS] : sec === 'calls' ? [WK.calls(w), Keys.errands, 15] : null; if (!cfg) return 0;
      let n = 0;
      for (const d of weekDays(w)) {
        const items = L.filled(cfg[0]).filter(i => WeekPlanner.dayIn(w, i.extra) === d && !i.done);
        if (items.length) n += L.append(cfg[1](d), items.map(i => ({ ...i, extra: '', done: false })), cfg[2], false);
      }
      return n;
    },
    shoppingToDay: (w, d) => L.append(Keys.shopping(d), L.filled(WK.shop(w)).filter(i => !i.done).map(i => ({ ...i, done: false })), 40),
    mealsToShopping(w) {
      const seen = new Set(), meals = [];
      for (const d of weekDays(w)) for (const [m] of MEALS) { const s = text(WK.meal(w, d, m)).trim(); if (s && !seen.has(s.toLowerCase())) { seen.add(s.toLowerCase()); meals.push(s); } }
      return L.append(WK.shop(w), meals.map((s, i) => ({ index: i, text: 'For: ' + s, extra: '', done: false })), 60);
    },
    matchCategory(expense, cats) {
      const e = expense.toLowerCase(), first = e.split(/[ ,\-/]/).find(x => x.length >= 3) || '';
      let best = -1, bestLen = 0;
      cats.forEach((c, i) => {
        const cl = c.toLowerCase().trim(); if (!cl) return;
        const hit = e.includes(cl) || (first && cl.includes(first)) || cl.split(/[ &,/]/).some(w => w.length >= 3 && e.includes(w));
        if (hit && cl.length > bestLen) { best = i; bestLen = cl.length; }
      });
      return best;
    },
    budget(w) {
      const cap = parseAmount(text(WK.budgetCap(w))), cats = L.filled(WK.budget(w)).map(i => [i.text.trim(), parseAmount(i.extra)]);
      const spent = cats.map(() => 0); let other = 0, total = 0;
      for (const d of weekDays(w)) for (const e of L.filled(Keys.expenses(d))) {
        const a = parseAmount(e.extra); if (a === 0) continue; total += a;
        const i = WeekPlanner.matchCategory(e.text, cats.map(c => c[0])); if (i >= 0) spent[i] += a; else other += a;
      }
      const lines = cats.map(([c, a], i) => ({ category: c, allocated: a, spent: spent[i], left: a - spent[i] }));
      const allocated = lines.reduce((s, l) => s + l.allocated, 0), budget = cap > 0 ? cap : allocated;
      return { cap, lines, unplannedSpent: other, totalSpent: total, allocated, budget, left: budget - total };
    }
  };

  // ================================================================ search (Keys.locate, PlannerRepo.search)
  const DAY_PAGES = ['Plan', 'Focus', 'Life', 'Reflect'];
  function dayLabel(sec, rest) {
    const m = { intent: [0, 'Intention'], prio: [0, 'To-do'], errand: [0, 'Calls & errands'], notes: [0, 'Notes'], shop: [1, 'Shopping list'], dec: [1, 'Decision'],
      ex: [2, 'Exercise'], book: [2, 'Reading'], sleep: [2, 'Sleep'], steps: [2, 'Steps'], meal: [2, 'Meals'], exp: [2, 'Expenses'], care: [2, 'Self-care'],
      grat: [3, "Things I'm grateful for"], best: [3, 'The best thing that happened today'], learn: [3, 'Today I learned'], log: [3, 'Daily log'], tmrw: [3, 'Top 3 for tomorrow'], more: [3, 'More notes'] };
    if (sec === 'sched') return [0, 'Schedule ' + rest[0] + ':00'];
    if (sec === 'pm') return [1, 'Priority matrix · ' + ((QUADRANTS[(parseInt(rest[0], 10) || 1) - 1] || [''])[0])];
    return m[sec] || null;
  }
  function locate(key) {
    try {
      const p = key.split('|');
      switch (p[0]) {
        case 'd': { const l = dayLabel(p[2], p.slice(3)); return l ? { dest: { t: 'day', d: p[1], page: l[0] }, label: longDate(p[1]) + ' · ' + l[1] } : null; }
        case 'j': return { dest: { t: 'day', d: p[1], page: 3 }, label: longDate(p[1]) + ' · Journal' };
        case 'm': { const [y, mo] = p[1].split('-').map(Number); return { dest: { t: 'month', y, m: mo }, label: monthName(mo) + ' ' + y + ' · ' + (p[2] === 'cell' ? D(p[3]) : 'Notes') }; }
        case 'w': { const w = parseWeek(p[1]); return { dest: { t: 'week', w: p[1] }, label: `Week ${w.week}, ${w.year} · ` + (p[2] === 'day' ? weekBoxTitle(p[3]) : 'Notes') }; }
        case 'wp': {
          const w = parseWeek(p[1]); const s = { meal: 'meals', gym: 'gym', gymex: 'gym', budget: 'budget', budgetcap: 'budget', trip: 'travel', tripplan: 'travel', trippack: 'travel', tripnotes: 'travel', calls: 'calls', shop: 'shop' }[p[2]] || 'todo';
          return { dest: { t: 'weekplan', w: p[1], s }, label: `Week ${w.week}, ${w.year} · Week plan · ` + WEEK_SECTIONS.find(x => x[0] === s)[1] };
        }
        case 'q': { const [y, q] = p[1].split('-Q').map(Number); return { dest: { t: 'quarter', y, q }, label: `${y} Q${q} · Notes` }; }
        case 'y': return { dest: { t: 'yearnotes', y: +p[1] }, label: p[1] + ' · Notes' };
        case 'n': return { dest: { t: 'note', y: +p[1], n: +p[2] }, label: p[1] + ' · Note ' + (+p[2]) };
        case 'c': { const per = Period.parse(p[1]); return { dest: { t: 'challenges', p: p[1] }, label: Period.label(per) + ' · Challenge ' + (+p[2] + 1) }; }
        case 'cv': return { dest: { t: 'cover', y: +p[1] }, label: p[1] + ' · Cover page' };
      }
    } catch (e) { }
    return null;
  }
  function snippet(t, q, r = 40) {
    const flat = t.replace(/\n/g, ' '), i = flat.toLowerCase().indexOf(q.trim().toLowerCase());
    if (i < 0) return flat.slice(0, r * 2);
    const s = Math.max(0, i - r), e = Math.min(flat.length, i + q.trim().length + r);
    return (s > 0 ? '…' : '') + flat.slice(s, e) + (e < flat.length ? '…' : '');
  }
  function search(q, limit = 200) {
    q = q.trim(); if (!q) return [];
    const ql = q.toLowerCase();
    return Store.all().filter(e => !isMeta(e.key) && e.value.toLowerCase().includes(ql)).sort((a, b) => b.ts - a.ts).slice(0, limit)
      .map(e => { const l = locate(e.key); return l ? { ...l, snippet: snippet(e.value, q) } : null; }).filter(Boolean);
  }

  // ================================================================ backup (Backup.kt)
  const HEADER = 'KAALCHAKRA-BACKUP 1', ROJANA = 'ROJANA-PLANNER-BACKUP 1';
  const esc = s => s.replace(/\\/g, '\\\\').replace(/\t/g, '\\t').replace(/\n/g, '\\n').replace(/\r/g, '\\r');
  function unesc(s) {
    let o = '';
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '\\' && i + 1 < s.length) { const n = s[i + 1]; o += n === 't' ? '\t' : n === 'n' ? '\n' : n === 'r' ? '\r' : n === '\\' ? '\\' : c + n; i++; }
      else o += c;
    }
    return o;
  }
  function encodeBackup(entries = Store.all()) {
    // Kotlin sorts by String.compareTo (UTF-16 code units) — same as JS < on strings
    return HEADER + '\n' + entries.slice().sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0).map(e => esc(e.key) + '\t' + e.ts + '\t' + esc(e.value) + '\n').join('');
  }
  function decodeBackup(t) {
    const lines = t.split('\n'); const head = (lines[0] || '').replace(/\r$/, '').replace(/^\uFEFF/, '');
    if (head !== HEADER && head !== ROJANA) throw new Error('Not a KaalChakra (or Rojana Planner) backup file');
    const out = [];
    for (let n = 1; n < lines.length; n++) {
      const line = lines[n].replace(/\r$/, ''); if (!line) continue;
      const a = line.indexOf('\t'), b = a >= 0 ? line.indexOf('\t', a + 1) : -1;
      if (a < 0 || b < 0) throw new Error('Corrupt line ' + (n + 1));
      const ts = line.slice(a + 1, b); if (!/^-?\d+$/.test(ts)) throw new Error('Corrupt line ' + (n + 1));
      out.push({ key: unesc(line.slice(0, a)), value: unesc(line.slice(b + 1)), ts: +ts });
    }
    return { entries: out, rojana: head === ROJANA };
  }

  G.KC = {
    Store, load, persist, today, dow, plus, ed, fe, ymd, Y, M, D, pad, lengthOfMonth, lengthOfYear,
    MONTHS, DAYS, DAY_SHORT, DAY_LETTERS, FIRST_YEAR, weekOf, weekCode, parseWeek, weeksInWeekYear, weekMonday, weekDays, weekStep, weeksOfPlannerYear, monthGrid,
    quarterOf, monthsOfQuarter, monthName, dayName, dayTitle, weekBoxTitle, longDate, shortDate, hourLabel, weekMonthLabel,
    Period, SCOPES, Keys, FMT, isMeta, L, Repo, text, flag, setFlag, MAX, QUADRANTS, MEALS, MOODS, ENERGY, JOURNAL_MOODS, CHALLENGE_IDEAS, DEFAULT_HABITS,
    DECISION_MODELS, modelById, weightedTotals, winner, parseAmount, buildSummary, avgValue, WEEK_SECTIONS, WK, WeekPlanner, DAY_PAGES,
    locate, search, snippet, encodeBackup, decodeBackup, HEADER
  };
})(typeof window !== 'undefined' ? window : globalThis);
