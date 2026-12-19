/* KaalChakra for rabbit r1 — screens. Mirrors the Android app's pages (ui/*.kt) on a 240×282 screen. */
'use strict';
(function () {
  const K = window.KC, P = window.KCPanchang, S = K.Store, R = K.Repo, L = K.L, Ks = K.Keys;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const enc = o => esc(JSON.stringify(o));
  const go = (o, label, cls = 'link') => `<button class="${cls}" data-go="${enc(o)}">${label}</button>`;
  const act = (name, label, cls = 'link', args) => `<button class="${cls}" data-act="${name}"${args !== undefined ? ` data-a="${enc(args)}"` : ''}>${label}</button>`;
  const fmtMoney = v => Number(v).toLocaleString('en-IN', { maximumFractionDigits: v % 1 === 0 ? 0 : 2 });
  const pan = () => P.kashi();

  // ================================================================ themes (ui/Themes.kt)
  const TH = [
    ['classic-light', 'Classic light', 0, 'FAF6EE FFFDF8 1F1B2E 6F6A7D D9D0BF 2B2742 CFC5B2 C8641B FFFFFF 2D3A8C FFFFFF B8860B EFE8DA 2E8B57', 'C0392B 2E8B57 C77C0E 6C7A89'],
    ['classic-dark', 'Classic dark', 1, '14131C 1D1C28 ECE7DD A39FB0 3B394B BDB7C9 44425A F0954A 14131C A9B4FF 14131C E2BE4F 272636 6FCF97', 'FF8A80 6FCF97 FFC266 B0B7BF'],
    ['mono-light', 'Monochrome', 0, 'FFFFFF FFFFFF 000000 5E5E5E D4D4D4 111111 C8C8C8 000000 FFFFFF 000000 FFFFFF 444444 EFEFEF 222222', '000000 3A3A3A 6E6E6E 9A9A9A'],
    ['mono-dark', 'Monochrome AMOLED', 1, '000000 0A0A0A FFFFFF A0A0A0 2E2E2E E6E6E6 333333 FFFFFF 000000 FFFFFF 000000 CCCCCC 1A1A1A E0E0E0', 'FFFFFF C8C8C8 969696 6A6A6A'],
    ['ubuntu', 'Ubuntu', 1, '2C001E 3B0A2E F7F2F5 C3A8B9 5E2750 E8D3E0 5A2B4D E95420 FFFFFF F29579 2C001E F5B400 4A1640 7FD66B', 'FF7043 7FD66B F5B400 AEA79F'],
    ['terminal', 'Linux terminal', 1, '0C0C0C 111611 B8F5C4 5FA36E 1F3A26 9BE8AB 1E3324 39D353 0C0C0C 56D9E8 0C0C0C E5C07B 16231A 39D353', 'FF5F5F 39D353 E5C07B 6B8F74', true],
    ['solarized-light', 'Solarized light', 0, 'FDF6E3 FFFBEE 073642 657B83 E4DCC4 073642 D8CFB4 CB4B16 FDF6E3 268BD2 FDF6E3 B58900 EEE8D5 859900', 'DC322F 859900 B58900 839496'],
    ['solarized-dark', 'Solarized dark', 1, '002B36 073642 EEE8D5 93A1A1 1D4A55 C9C3B1 1B4652 CB4B16 FDF6E3 268BD2 FDF6E3 B58900 0B3D4A 859900', 'DC322F 859900 B58900 839496'],
    ['gruvbox', 'Gruvbox', 1, '282828 32302F EBDBB2 A89984 504945 D5C4A1 504945 FE8019 282828 FABD2F 282828 D79921 3C3836 B8BB26', 'FB4934 B8BB26 FABD2F 928374'],
    ['nord', 'Nord', 1, '2E3440 3B4252 ECEFF4 A3ABBA 4C566A D8DEE9 4C566A 88C0D0 2E3440 81A1C1 2E3440 EBCB8B 434C5E A3BE8C', 'BF616A A3BE8C EBCB8B 8F9AAE'],
    ['dracula', 'Dracula', 1, '282A36 303241 F8F8F2 A4A9C9 44475A E2E2DC 44475A FF79C6 282A36 BD93F9 282A36 F1FA8C 383A4A 50FA7B', 'FF5555 50FA7B FFB86C 8A8FAE'],
    ['tokyo-night', 'Tokyo Night', 1, '1A1B26 1F2335 C0CAF5 8089B3 3B4261 A9B1D6 353B57 BB9AF7 1A1B26 7AA2F7 1A1B26 E0AF68 292E42 9ECE6A', 'F7768E 9ECE6A E0AF68 737AA2'],
    ['sakura', 'Sakura', 0, 'FFF5F7 FFFFFF 3D1F2B 8C6676 F2D5DE 5C2A3E EBC9D4 E0567E FFFFFF 9C2B57 FFFFFF C98A1A FBE4EB 3E9B6B', 'C7354F 3E9B6B D9822B 9A7F8A'],
    ['ocean', 'Ocean', 0, 'F2F8FB FFFFFF 0D2B3A 5D7A89 CFE2EC 0B3A52 C2D9E5 0A84A0 FFFFFF 0B4F6C FFFFFF C28A12 E1EEF5 1E8C6E', 'D1495B 1E8C6E B8741A 6E8B99'],
    ['sepia', 'Sepia', 0, 'F4ECD8 FAF4E4 3B2E22 7D6A55 DDCFAF 4A3828 D3C29E 9C5A2E FFFFFF 5B4630 FFFFFF A67C1A EADFC4 5E7D3A', 'A63D2A 5E7D3A B97A22 8A7A66'],
    ['midnight-gold', 'Midnight gold', 1, '0F1626 162034 F3EBD8 A9A08C 2C3852 E7D9B4 2A3550 D4AF37 0F1626 E9C46A 0F1626 D4AF37 1D2840 7CC6A4', 'FF8A7A 7CC6A4 E9C46A 8D97AD']
  ];
  const VARS = ['paper', 'card', 'ink', 'muted', 'line', 'rule', 'dot', 'accent', 'onAccent', 'brand', 'onBrand', 'gold', 'chip', 'good'];
  const FONTS = { SANS: ['Sans', 'system-ui,sans-serif'], SERIF: ['Serif', 'Georgia,serif'], MONO: ['Mono', 'ui-monospace,monospace'], CASUAL: ['Casual', '"Comic Sans MS","Chalkboard SE",casual,cursive'], CURSIVE: ['Cursive', '"Segoe Script","Brush Script MT",cursive'], CONDENSED: ['Condensed', '"Arial Narrow","Roboto Condensed",sans-serif-condensed,sans-serif'] };
  function applyTheme() {
    let id = R.palette;
    if (id === 'classic') { const m = ['SYSTEM', 'LIGHT', 'DARK'].includes(R.themeMode) ? R.themeMode : 'SYSTEM'; id = m === 'DARK' || (m === 'SYSTEM' && matchMedia('(prefers-color-scheme: dark)').matches) ? 'classic-dark' : 'classic-light'; }
    const t = TH.find(x => x[0] === id) || TH[0], st = document.documentElement.style;
    t[3].split(' ').forEach((c, i) => st.setProperty('--' + VARS[i], '#' + c));
    t[4].split(' ').forEach((c, i) => st.setProperty('--q' + (i + 1), '#' + c));
    st.setProperty('--ui', t[5] ? 'ui-monospace,monospace' : 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif');
    st.setProperty('--wf', (FONTS[R.font] || FONTS.SANS)[1]);
    st.setProperty('--ws', (12 * R.textScale / 100).toFixed(1) + 'px');
  }

  // ================================================================ widgets
  // Every editable box is bound to a storage key; typing saves it (and drops stale formatting runs).
  const ta = (k, ph = '', rows = 2) => `<textarea data-k="${esc(k)}" rows="${rows}" placeholder="${esc(ph)}">${esc(K.text(k))}</textarea>`;
  // one-line box; text written on several lines (e.g. on the phone) gets a multi-line box so nothing runs together
  const ln = (k, ph = '', cls = '') => K.text(k).includes('\n') ? ta(k, ph, 2) : `<input type="text" class="${cls}" data-k="${esc(k)}" value="${esc(K.text(k))}" placeholder="${esc(ph)}">`;
  const nm = (k, ph = '', cls = '') => `<input type="text" inputmode="decimal" class="${cls}" data-k="${esc(k)}" value="${esc(K.text(k))}" placeholder="${esc(ph)}">`;
  function checklist(p, o) {
    o = Object.assign({ min: 3, max: 15, hint: '', extraHint: '', check: true, add: '+ Add row', linked: false, numeric: false, first: '' }, o);
    const items = L.items(p, o.min);
    let h = `<div data-list="${esc(p)}">`;
    for (const it of items) {
      const ph = it.index === 0 && o.first ? o.first : o.hint;
      h += `<div class="row">` +
        (o.check ? `<input type="checkbox" data-ck="${esc(p)}" data-i="${it.index}"${it.done ? ' checked' : ''}>` : `<span class="small muted" style="width:12px">${it.index + 1}</span>`) +
        `<input type="text" data-k="${esc(L.tk(p, it.index))}" value="${esc(it.text)}" placeholder="${esc(ph)}">` +
        (o.extraHint ? `<input type="text" class="${o.numeric ? 'xn' : 'x'}"${o.numeric ? ' inputmode="decimal"' : ''} data-k="${esc(L.xk(p, it.index))}" value="${esc(it.extra)}" placeholder="${esc(o.extraHint)}">` : '') +
        (o.linked ? `<button class="lnk${it.quadrant || it.hour >= 0 ? ' on' : ''}" data-act="link" data-a="${enc([p, it.index])}" title="Link">⚑</button>` : '') +
        (items.length > o.min || !it.isEmpty ? `<button class="del" data-act="rmrow" data-a="${enc([p, it.index, o.min])}">✕</button>` : '') + `</div>`;
    }
    if (items.length < o.max) h += act('addrow', o.add, 'link', [p, o.min, o.max]);
    return h + '</div>';
  }
  const tabsHtml = (items, cur) => items.map(([id, label, dest]) => `<button class="chip${id === cur ? ' on' : ''}" data-go="${enc(dest)}">${label}</button>`).join('');
  function sheet(title, body, onClose) {
    const s = $('#sheet'); s.innerHTML = `<div class="sh"><span>${title}</span><button class="btn alt" data-act="closesheet">Close</button></div><div class="sb">${body}</div>`;
    s.classList.add('on'); sheet.onClose = onClose || null;
  }
  function closeSheet() { const s = $('#sheet'); if (!s.classList.contains('on')) return false; s.classList.remove('on'); s.innerHTML = ''; const f = sheet.onClose; sheet.onClose = null; render(); if (f) f(); return true; }
  function confirmBox(msg, label, fn) {
    sheet('Please confirm', `<p style="margin:8px 0">${esc(msg)}</p><div class="flex"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn red" data-act="confirmyes">${esc(label)}</button></div>`);
    confirmBox.fn = fn;
  }
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1900); }
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  // ================================================================ navigation (core/Dest.kt)
  let cur = null; const stack = [];
  function todayDest() { const t = K.today(); return K.Y(t) >= K.FIRST_YEAR && K.Y(t) <= R.maxYear ? { t: 'day', d: t, page: 0 } : { t: 'year', y: K.FIRST_YEAR }; }
  function nav(d, push = true) { S.flush(); if (push && cur && JSON.stringify(cur) !== JSON.stringify(d)) { stack.push(cur); if (stack.length > 60) stack.shift(); } cur = d; try { localStorage.setItem('kc_dest', JSON.stringify(d)); } catch (e) { } $('#main').scrollTop = 0; render(); }
  function back() { if (closeSheet()) return; if (stack.length) { cur = stack.pop(); $('#main').scrollTop = 0; render(); } }
  function step(dlt) {
    const d = cur, inYears = y => y >= K.FIRST_YEAR && y <= R.maxYear;
    let n = null;
    switch (d.t) {
      case 'day': { const x = K.plus(d.d, dlt); if (inYears(K.Y(x))) n = { ...d, d: x }; break; }
      case 'week': case 'weekplan': { const w = K.weekStep(K.parseWeek(d.w), dlt); if (inYears(w.year) || inYears(K.Y(K.weekMonday(w)))) n = { ...d, w: K.weekCode(w) }; break; }
      case 'month': case 'fest': { const t = d.y * 12 + d.m - 1 + dlt, y = Math.floor(t / 12); if (inYears(y)) n = { ...d, y, m: t % 12 + 1 }; break; }
      case 'quarter': { const t = d.y * 4 + d.q - 1 + dlt, y = Math.floor(t / 4); if (inYears(y)) n = { ...d, y, q: t % 4 + 1 }; break; }
      case 'year': case 'cover': case 'index': case 'yearnotes': case 'journal': { if (inYears(d.y + dlt)) n = { ...d, y: d.y + dlt }; break; }
      case 'challenges': case 'summary': { const p = K.Period.step(K.Period.parse(d.p), dlt); if (inYears(p.year)) n = { ...d, p: K.Period.code(p) }; break; }
      case 'notes': { const pg = d.pg + dlt; if (pg >= 1 && pg <= 3) n = { ...d, pg }; break; }
      case 'note': { const x = d.n + dlt; if (x >= 1 && x <= 105) n = { ...d, n: x }; break; }
    }
    if (n) { cur = n; $('#main').scrollTop = 0; render(); }
  }

  // ================================================================ render
  function render() {
    applyTheme();
    const v = VIEWS[cur.t] || VIEWS.cover;
    const out = v(cur);
    $('#title').innerHTML = out.title + (out.sub ? `<small>${out.sub}</small>` : '');
    $('#tabs').innerHTML = out.tabs || '';
    $('#main').innerHTML = out.body;
    $('#prev').style.visibility = $('#next').style.visibility = out.noStep ? 'hidden' : 'visible';
    selIdx = -1;
    const on = $('#tabs .chip.on'); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
    document.querySelectorAll('#main textarea').forEach(autosize);
  }
  function autosize(t) { t.style.height = 'auto'; t.style.height = Math.min(220, t.scrollHeight + 2) + 'px'; }

  // ---------- helpers for panchang lines
  function tithiLine(d) {
    if (!R.showPanchang) return '';
    const p = pan().day(d); if (!p) return '';
    return `<div class="tithi">${esc(P.label(p))} · till ${p.tithiEnd}${p.tithiEndDate !== d ? ' (next day)' : ''}</div>`;
  }
  function festLine(d) {
    if (!R.showPanchang) return '';
    const hs = pan().holidaysOn(d); return hs.length ? `<div class="fest">🪔 ${hs.map(h => esc(h.name)).join(' · ')}</div>` : '';
  }
  function mini(y, m, small = false) {
    const t = K.today(), content = R.datesWithContent(y);
    let h = `<div class="mini">${K.DAY_LETTERS.map(l => `<span class="muted">${l}</span>`).join('')}`;
    for (const row of K.monthGrid(y, m)) for (const d of row.days) {
      if (!d) { h += '<span></span>'; continue; }
      const cls = (d === t ? 't ' : '') + (K.dow(d) >= 6 ? 'w ' : '') + (content.has(d) ? 'c' : '');
      h += `<span class="${cls}" data-go="${enc({ t: 'day', d, page: 0 })}">${K.D(d)}</span>`;
    }
    return h + '</div>';
  }

  // ================================================================ views
  const VIEWS = {};

  // ---------- Cover (FrontScreens.kt + ChakraView.kt)
  VIEWS.cover = ({ y }) => {
    const t = K.today(), yearLen = K.lengthOfYear(y), dayNo = K.ed(t) - K.ed(K.ymd(y, 1, 1)) + 1;
    const done = y < K.Y(t) ? yearLen : y > K.Y(t) ? 0 : dayNo, pct = Math.round(100 * done / yearLen);
    const cx = 62, cy = 62, r = 54, r2 = 38; let svg = `<svg class="wheel" width="124" height="124" viewBox="0 0 124 124">`;
    const pt = (ang, rad) => [cx + rad * Math.sin(ang), cy - rad * Math.cos(ang)];
    for (let m = 1; m <= 12; m++) {
      const a0 = (m - 1) / 12 * 2 * Math.PI + 0.02, a1 = m / 12 * 2 * Math.PI - 0.02;
      const ml = K.lengthOfMonth(y, m), first = K.ymd(y, m, 1);
      const fill = y < K.Y(t) || (y === K.Y(t) && m < K.M(t)) ? 1 : y === K.Y(t) && m === K.M(t) ? K.D(t) / ml : 0;
      const arc = (a, b, ro, ri) => { const [x0, y0] = pt(a, ro), [x1, y1] = pt(b, ro), [x2, y2] = pt(b, ri), [x3, y3] = pt(a, ri); const lg = b - a > Math.PI ? 1 : 0;
        return `M${x0},${y0} A${ro},${ro} 0 ${lg} 1 ${x1},${y1} L${x2},${y2} A${ri},${ri} 0 ${lg} 0 ${x3},${y3}Z`; };
      svg += `<path d="${arc(a0, a1, r, r2)}" fill="var(--chip)" stroke="var(--line)" data-go="${enc({ t: 'month', y, m })}"/>`;
      if (fill > 0) svg += `<path d="${arc(a0, a0 + (a1 - a0) * fill, r, r2)}" fill="var(--accent)" opacity=".85" data-go="${enc({ t: 'month', y, m })}"/>`;
      const [lx, ly] = pt((a0 + a1) / 2, (r + r2) / 2);
      svg += `<text x="${lx}" y="${ly + 3}" font-size="8" text-anchor="middle" fill="var(--ink)" pointer-events="none">${K.MONTHS[m - 1][0]}</text>`;
      const [sx, sy] = pt((m - 1) / 12 * 2 * Math.PI, r2), [ex, ey] = pt((m - 1) / 12 * 2 * Math.PI, 16);
      svg += `<line x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" stroke="var(--line)"/>`;
    }
    for (let i = 0; i < 48; i++) { const [a, b] = pt(i / 48 * 2 * Math.PI, r + 1), [c, d] = pt(i / 48 * 2 * Math.PI, r + (i % 4 ? 3 : 5)); svg += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="var(--rule)" stroke-width=".7"/>`; }
    if (y === K.Y(t)) { const [tx, ty] = pt((dayNo - 0.5) / yearLen * 2 * Math.PI, r + 4); svg += `<circle cx="${tx}" cy="${ty}" r="2.6" fill="var(--brand)"/>`; }
    svg += `<circle cx="${cx}" cy="${cy}" r="16" fill="var(--brand)" data-go="${enc({ t: 'year', y })}"/><text x="${cx}" y="${cy + 4}" font-size="10" font-weight="700" text-anchor="middle" fill="var(--onBrand)" pointer-events="none">${y}</text></svg>`;
    const body = `<div style="text-align:center"><div class="serif brand" style="font-size:15px;font-weight:700">कालचक्र · KaalChakra</div><div class="small muted" style="letter-spacing:1.5px">PLANNER · JOURNAL · LIFE</div>${svg}
      <div class="small">${y === K.Y(t) ? `Day ${dayNo} of ${yearLen} · ${pct}% of the year` : y < K.Y(t) ? 'Year complete' : 'Starts ' + K.longDate(K.ymd(y, 1, 1))}</div><div class="prog"><i style="width:${pct}%"></i></div>
      ${R.owner ? `<div class="serif" style="font-weight:700">${esc(R.owner)}</div>` : ''}${R.contact ? `<div class="small muted">${esc(R.contact)}</div>` : ''}</div>
      <div class="lbl">My sankalp for ${y}</div>${ta(Ks.sankalp(y), 'A resolve for the year…', 2)}<div class="lbl">Motto</div>${ln(Ks.motto(y), 'A line to live by…')}
      <div class="flex">${go(todayDest(), 'Open today', 'btn')}${go({ t: 'year', y }, 'Year overview', 'btn alt')}</div><div class="flex">${go({ t: 'index', y }, 'Index', 'btn alt')}${go({ t: 'settings' }, 'Settings', 'btn alt')}</div>
      ${!R.owner ? '<p class="small muted" style="margin-top:6px">Add your name and contact in Settings.</p>' : ''}`;
    return { title: 'Cover', sub: String(y), body };
  };

  // ---------- Index
  VIEWS.index = ({ y }) => {
    let b = `<h2>Front</h2><div class="chips">${go({ t: 'cover', y }, 'i · Cover', 'chip')}${go({ t: 'index', y }, 'ii · Index', 'chip')}${go({ t: 'year', y }, 'iii · Year ' + y, 'chip')}</div>
      <h2>Every day — 4 pages</h2><div class="chips">${K.DAY_PAGES.map((p, i) => go({ ...todayDest(), page: i }, `${i + 1} · ${p}`, 'chip')).join('')}${go({ t: 'weekplan', w: K.weekCode(K.weekOf(K.today())), s: 'todo' }, 'Week plan', 'chip')}</div><h2>Quarters</h2>`;
    for (let q = 1; q <= 4; q++) { const p = K.Period.code({ scope: 'Q', year: y, n: q }); b += `<div class="row">${go({ t: 'quarter', y, q }, 'Q' + q)}<span style="flex:1"></span>${go({ t: 'challenges', p }, '🏁')}${go({ t: 'summary', p, sec: '' }, 'Σ')}</div>`; }
    b += '<h2>Months</h2>';
    for (let m = 1; m <= 12; m++) {
      const p = K.Keys.monthCode(y, m), n = [...R.datesWithContent(y)].filter(d => K.M(d) === m).length;
      b += `<div class="row">${go({ t: 'month', y, m }, K.monthName(m))}<span class="small muted" style="flex:1">${n ? n + ' days written' : ''}</span>${go({ t: 'fest', y, m }, '🪔')}${go({ t: 'challenges', p }, '🏁')}${go({ t: 'summary', p, sec: '' }, 'Σ')}</div>`;
    }
    const cw = K.weekCode(K.weekOf(K.today()));
    b += `<h2>Weeks</h2><div class="chips">${K.weeksOfPlannerYear(y).map(w => `<button class="chip${K.weekCode(w) === cw ? ' on' : ''}" data-go="${enc({ t: 'week', w: K.weekCode(w) })}">${w.week}</button>`).join('')}</div>
      <h2>Collections</h2><div class="chips">${go({ t: 'notes', y, pg: 1 }, 'N · Notes', 'chip')}${go({ t: 'journal', y }, 'J · Journal', 'chip')}${go({ t: 'search' }, '🔍 Search', 'chip')}${go({ t: 'settings' }, '⚙ Settings', 'chip')}</div>`;
    const bm = R.bookmarks(y);
    b += `<h2>Bookmarked days</h2>` + (bm.length ? bm.map(d => `<div class="item" data-go="${enc({ t: 'day', d, page: 0 })}">${esc(K.longDate(d))}<small>${esc(K.text(Ks.intent(d)) || (R.journal(d) || {}).title || '')}</small></div>`).join('') : '<p class="small muted">Tap ☆ on a day page to bookmark it.</p>');
    return { title: 'Index', sub: String(y), body: b };
  };

  // ---------- Year
  VIEWS.year = ({ y }) => {
    const t = K.today(), weeks = K.weeksOfPlannerYear(y).length;
    let b = `<div class="chips">${go({ t: 'cover', y }, 'Cover', 'chip')}${go({ t: 'index', y }, 'Index', 'chip')}${[1, 2, 3, 4].map(q => go({ t: 'quarter', y, q }, 'Q' + q, 'chip')).join('')}${go({ t: 'summary', p: String(y), sec: '' }, 'Σ Year', 'chip')}${go({ t: 'fest', y, m: K.Y(t) === y ? K.M(t) : 1 }, '🪔 Festivals', 'chip')}${go({ t: 'yearnotes', y }, 'Notes', 'chip')}${go({ t: 'notes', y, pg: 1 }, 'Notes Index', 'chip')}${go({ t: 'journal', y }, 'Journal', 'chip')}</div>`;
    if (K.Y(t) === y) { const [dn, tot] = R.todoProgress(t); b += `<div class="card" data-go="${enc({ t: 'day', d: t, page: 0 })}"><b>Today · ${esc(K.longDate(t))}</b>${festLine(t)}<div class="small">${tot ? `${dn}/${tot} to-dos done` : 'Nothing planned yet'}</div>${tot ? `<div class="prog"><i style="width:${100 * dn / tot}%"></i></div>` : ''}</div>`; }
    b += `<div class="small muted">${weeks} weeks · ${K.lengthOfYear(y)} days</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:4px">`;
    for (let m = 1; m <= 12; m++) b += `<div><div style="font-weight:700;font-size:10.5px" class="brand" data-go="${enc({ t: 'month', y, m })}">${K.monthName(m)}</div>${mini(y, m)}</div>`;
    return { title: String(y), sub: 'Year overview', body: b + '</div><p class="small muted" style="margin-top:4px">Orange = today · underlined = written</p>' };
  };
  VIEWS.yearnotes = ({ y }) => ({ title: 'Year notes', sub: String(y), body: ta(Ks.yearNotes(y), 'Notes for the year…', 10) });

  // ---------- Quarter
  VIEWS.quarter = ({ y, q }) => {
    const p = `${y}-Q${q}`;
    let b = `<div class="chips">${go({ t: 'challenges', p }, '🏁 Challenges', 'chip')}${go({ t: 'summary', p, sec: '' }, 'Σ Summary', 'chip')}</div>`;
    for (const m of K.monthsOfQuarter(q)) b += `<div style="font-weight:700;font-size:11px;margin-top:5px" class="brand" data-go="${enc({ t: 'month', y, m })}">${K.monthName(m)} ›</div>${mini(y, m)}`;
    return { title: `Q${q} ${y}`, body: b + `<h2>Quarter notes</h2>${ta(Ks.quarterNotes(y, q), 'Goals and notes for the quarter…', 5)}` };
  };

  // ---------- Month
  VIEWS.month = ({ y, m }) => {
    const t = K.today(), cells = R.monthCells(y, m), content = R.datesWithContent(y), p = K.Keys.monthCode(y, m);
    let b = `<div class="chips">${go({ t: 'fest', y, m }, '🪔 Festivals & Tithi', 'chip')}${go({ t: 'challenges', p }, '🏁', 'chip')}${go({ t: 'summary', p, sec: '' }, 'Σ', 'chip')}</div><div class="mgrid">${K.DAY_LETTERS.map(l => `<span class="h">${l}</span>`).join('')}`;
    for (const row of K.monthGrid(y, m)) for (const d of row.days) {
      if (!d) { b += '<span class="x"></span>'; continue; }
      const hs = R.showPanchang ? pan().holidaysOn(d).filter(h => h.kind !== P.KIND.VRAT || /Ekadashi|Purnima|Amavasya/.test(h.name)) : [];
      const sub = cells[d] ? `<i>${esc(cells[d].split('\n')[0])}</i>` : hs.length ? `<i class="fd">${esc(hs[0].name.split(' ')[0])}</i>` : '';
      b += `<button class="${K.dow(d) >= 6 ? 'we ' : ''}${d === t ? 'td' : ''}" data-act="cell" data-a="${enc(d)}"><b>${K.D(d)}</b>${sub}${content.has(d) || R.hasJournal(d) ? '<span class="dt"></span>' : ''}</button>`;
    }
    b += `</div><div class="small muted" style="margin-top:3px">Tap a date to write in its box or open the day.</div>`;
    const wr = Object.keys(cells).sort(); if (wr.length) b += '<h2>This month</h2>' + wr.map(d => `<div class="item" data-act="cell" data-a="${enc(d)}"><b>${K.D(d)}</b> ${esc(cells[d])}</div>`).join('');
    return { title: K.monthName(m) + ' ' + y, sub: 'Q' + K.quarterOf(m), body: b + `<h2>Month notes</h2>${ta(Ks.monthNotes(y, m), 'Notes for the month…', 4)}` };
  };

  // ---------- Week
  VIEWS.week = ({ w: wc }) => {
    const w = K.parseWeek(wc), days = K.weekDays(w), t = K.today();
    let dn = 0, tot = 0; days.forEach(d => { const [a, b] = R.todoProgress(d); dn += a; tot += b; });
    let b = `<div class="chips">${go({ t: 'weekplan', w: wc, s: 'todo' }, '📋 Week plan', 'chip')}${go({ t: 'challenges', p: wc }, '🏁', 'chip')}${go({ t: 'summary', p: wc, sec: '' }, 'Σ', 'chip')}</div>
      <div class="card"><b>To-dos this week</b> <span class="small">${tot ? `${dn}/${tot} done` : 'none yet'}</span>${tot ? `<div class="prog"><i style="width:${100 * dn / tot}%"></i></div>` : ''}</div>`;
    for (const d of days) {
      const items = L.filled(Ks.todo(d)), [a, c] = R.todoProgress(d);
      b += `<div class="daybox${d === t ? ' td' : ''}"><div class="hd"><span data-go="${enc({ t: 'day', d, page: 0 })}">${esc(K.weekBoxTitle(d))}</span><span class="small">${c ? `✓ ${a}/${c}` : ''} ${R.hasJournal(d) ? '📔' : ''} ${go({ t: 'day', d, page: 0 }, 'Open ›')}</span></div>${tithiLine(d)}${festLine(d)}`;
      b += items.map(it => `<div class="row"><input type="checkbox" data-ck="${esc(Ks.todo(d))}" data-i="${it.index}"${it.done ? ' checked' : ''}><span class="cmp${it.done ? ' done' : ''}">${esc(it.text || it.extra)}</span></div>`).join('');
      if (!items.length) b += go({ t: 'day', d, page: 0 }, '+ Plan this day');
      b += ln(Ks.weekDay(w, d), 'Note for the day…') + '</div>';
    }
    return { title: 'Week ' + w.week + ', ' + w.year, sub: K.shortDate(days[0]) + ' – ' + K.shortDate(days[6]) + ' · ' + K.weekMonthLabel(w), body: b + `<h2>Week notes</h2>${ta(Ks.weekNotes(w), 'Notes for the week…', 4)}` };
  };

  // ---------- Day pages (DayScreens.kt)
  function dayTabs(d, page) {
    return tabsHtml(K.DAY_PAGES.map((p, i) => [i, `${i + 1} ${p}`, { t: 'day', d, page: i }]).concat([[9, '📋 Week', { t: 'weekplan', w: K.weekCode(K.weekOf(d)), s: 'todo' }]]), page);
  }
  VIEWS.day = ({ d, page }) => {
    const moved = R.migrateMatrix(d); if (moved) setTimeout(() => toast(plural(moved, 'matrix item') + ' moved to the to-do list'), 50);
    K.WeekPlanner.applyMeals(d);
    const star = R.isBookmarked(d);
    let b = `<div class="row" style="justify-content:space-between"><div style="flex:1;min-width:0">${tithiLine(d)}${festLine(d)}</div><button class="lnk${star ? ' on' : ''}" style="font-size:14px;width:22px" data-act="bookmark" data-a="${enc(d)}">${star ? '★' : '☆'}</button></div>`;
    b += [dayPlan, dayFocus, dayLife, dayReflect][page](d);
    return { title: K.dayTitle(d), sub: K.monthName(K.M(d)) + ' ' + K.Y(d) + ' · Week ' + K.weekOf(d).week, tabs: dayTabs(d, page), body: b };
  };
  function todoRows(d, items, showLink = true) {
    const p = Ks.todo(d);
    return items.map(it => `<div class="row"><input type="checkbox" data-ck="${esc(p)}" data-i="${it.index}"${it.done ? ' checked' : ''}><input type="text" data-k="${esc(L.tk(p, it.index))}" value="${esc(it.text)}" placeholder="New to-do">${showLink ? `<button class="lnk${it.quadrant || it.hour >= 0 ? ' on' : ''}" data-act="link" data-a="${enc([p, it.index])}">⚑</button>` : ''}</div>`).join('');
  }
  function dayPlan(d) {
    let b = `<h2>Intention</h2>${ln(Ks.intent(d), 'One word or line to guide the day…')}`;
    const wt = K.WeekPlanner.todosFor(d), calls = K.WeekPlanner.callsFor(d), workout = K.WeekPlanner.workout(d);
    if (wt.length || calls.length || workout) b += `<div class="card small"><b>This week</b>${wt.map(i => `<div>${i.done ? '✓' : '•'} ${esc(i.text)}</div>`).join('')}${calls.map(i => `<div>📞 ${esc(i.text)}</div>`).join('')}${workout ? `<div>🏋 ${esc(workout)}</div>` : ''}</div>`;
    const [dn, tot] = R.todoProgress(d);
    b += `<h2>To-do <small>${tot ? dn + '/' + tot + ' done' : ''}</small></h2>${checklist(Ks.todo(d), { min: K.MAX.PRIORITY, max: K.MAX.TODOS, hint: 'To-do', linked: true, add: '+ Add to-do' })}${act('carry', '↻ Carry over yesterday’s unfinished', 'link', d)}`;
    b += `<h2>Schedule</h2>`;
    const todos = R.todos(d);
    for (let h = R.hourStart; h <= R.hourEnd; h++) {
      const at = todos.filter(i => i.hour === h && !i.isEmpty);
      b += `<div class="sched"><b>${K.hourLabel(h)}</b><div class="c">${ln(Ks.sched(d, h))}${at.map(i => `<div class="row"><input type="checkbox" data-ck="${esc(Ks.todo(d))}" data-i="${i.index}"${i.done ? ' checked' : ''}><span class="cmp${i.done ? ' done' : ''}">${esc(i.text)}</span></div>`).join('')}</div><button class="lnk" data-act="schedtodo" data-a="${enc([d, h])}" title="Make a to-do">☑</button></div>`;
    }
    b += `<h2>Calls & errands</h2>${checklist(Ks.errands(d), { min: 3, max: 15, hint: 'Call / visit / pay…', extraHint: 'Phone / where' })}<h2>Notes</h2>${ta(Ks.dayNotes(d), '', 5)}`;
    return b;
  }
  function dayFocus(d) {
    let b = '<h2>Priority matrix</h2>';
    K.QUADRANTS.forEach(([t, s], i) => {
      const q = i + 1, items = R.todos(d).filter(x => x.quadrant === q);
      b += `<div class="quad" style="border-color:var(--q${q})"><b style="color:var(--q${q})">${t}</b> <span class="small muted">${s}</span>${todoRows(d, items)}${act('quadtodo', '+ Add to-do', 'link', [d, q])}</div>`;
    });
    b += `<h2>Shopping list</h2>${checklist(Ks.shopping(d), { min: 5, max: 40, hint: 'Item', extraHint: 'Qty' })}${act('carryshop', '↻ Carry over unbought from yesterday', 'link', d)}`;
    const n = R.decisionCount(d);
    b += `<h2>Decision making</h2>`;
    for (let k = 0; k < n; k++) b += decision(d, k, n);
    if (n < K.MAX.DECISIONS) b += act('adddec', '+ Another decision', 'link', d);
    return b;
  }
  function decision(d, k, n) {
    const base = Ks.dec(d, k), model = K.modelById(K.text(base + '|m') || null), done = K.flag(base + '|done');
    let b = `<div class="card"><div class="row"><b style="flex:1">Decision ${n > 1 ? k + 1 : ''}</b><label class="small"><input type="checkbox" class="cb" data-flag="${esc(base + '|done')}"${done ? ' checked' : ''}> Decided</label>${n > 1 ? `<button class="del" data-act="rmdec" data-a="${enc([d, k])}">✕</button>` : ''}</div>
      ${ln(base + '|q', 'What do I need to decide?')}<select data-model="${esc(base + '|m')}">${K.DECISION_MODELS.map(m => `<option value="${m.id}"${m.id === model.id ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select><div class="small muted" style="margin:2px 0">${esc(model.blurb)}</div>`;
    if (model.weighted) {
      const on = Math.min(K.MAX.OPTIONS, Math.max(2, R.intValue(base + '|won') || 3)), cn = Math.min(K.MAX.CRITERIA, Math.max(2, R.intValue(base + '|wcn') || 4));
      const weights = [...Array(cn)].map((_, c) => K.text(base + '|ww|' + c)), scores = [...Array(on)].map((_, j) => [...Array(cn)].map((_, c) => K.text(`${base}|ws|${j}|${c}`)));
      const totals = K.weightedTotals(weights, scores), named = [...Array(on)].map((_, j) => !!K.text(base + '|wo|' + j).trim()), win = K.winner(totals, named);
      b += `<table class="wm"><tr><th style="width:34%">Criterion</th><th>W</th>${[...Array(on)].map((_, j) => `<th class="${j === win ? 'win' : ''}">${'ABCD'[j]}</th>`).join('')}</tr>`;
      b += `<tr><td colspan="2" class="small muted">Options →</td>${[...Array(on)].map((_, j) => `<td><input type="text" data-k="${esc(base + '|wo|' + j)}" value="${esc(K.text(base + '|wo|' + j))}" placeholder="${'ABCD'[j]}"></td>`).join('')}</tr>`;
      for (let c = 0; c < cn; c++) b += `<tr><td><input type="text" style="text-align:left" data-k="${esc(base + '|wc|' + c)}" value="${esc(K.text(base + '|wc|' + c))}" placeholder="Criterion ${c + 1}"></td><td><input type="text" inputmode="numeric" data-k="${esc(base + '|ww|' + c)}" data-re="1" value="${esc(weights[c])}" placeholder="1"></td>${[...Array(on)].map((_, j) => `<td><input type="text" inputmode="numeric" data-re="1" data-k="${esc(`${base}|ws|${j}|${c}`)}" value="${esc(scores[j][c])}" placeholder="0"></td>`).join('')}</tr>`;
      b += `<tr><th colspan="2">Total</th>${totals.map((t, j) => `<th class="${j === win ? 'win' : ''}">${t}</th>`).join('')}</tr></table>`;
      b += `<div class="small good">${win >= 0 ? '🏆 ' + esc(K.text(base + '|wo|' + win)) + ' wins' : ''}</div><div class="flex">${on < K.MAX.OPTIONS ? act('wmore', '+ Option', 'link', [base + '|won', on]) : ''}${cn < K.MAX.CRITERIA ? act('wmore', '+ Criterion', 'link', [base + '|wcn', cn]) : ''}</div>`;
    } else for (const f of model.fields) b += `<div class="lbl">${esc(f.label)}</div>${ta(base + '|f|' + f.id, f.hint, Math.min(3, f.lines))}`;
    return b + `<div class="lbl good">Decision</div>${ln(base + '|final', 'What I decided, and why…')}</div>`;
  }
  function dayLife(d) {
    let b = '';
    const chs = R.activeChallenges(d);
    if (chs.length) b += `<h2>Today’s challenges</h2>` + chs.map(c => `<div class="row"><input type="checkbox" data-flag="${esc(Ks.ch(c.period, c.index) + '|day|' + d)}"${c.days.has(d) ? ' checked' : ''}><span style="flex:1">${esc(c.title)}</span><span class="small muted">${K.SCOPES[c.period.scope]}</span></div>`).join('');
    const habits = R.habits, ticked = habits.filter(h => K.flag(Ks.habit(d, h))).length;
    b += `<h2>Habits <small>${ticked}/${habits.length}</small></h2>` + habits.map(h => `<div class="row"><input type="checkbox" data-flag="${esc(Ks.habit(d, h))}" data-re="1"${K.flag(Ks.habit(d, h)) ? ' checked' : ''}><span>${esc(h)}</span></div>`).join('');
    const ex = L.filled(Ks.exercise(d));
    b += `<h2>Exercise <small>${ex.length ? ex.filter(i => i.done).length + '/' + ex.length + ' done' : ''}</small></h2>${checklist(Ks.exercise(d), { min: 3, max: 12, hint: 'Exercise', first: 'e.g. Walk, yoga, push-ups', extraHint: 'Sets·reps·min', add: '+ Add exercise' })}`;
    const wo = K.WeekPlanner.workout(d), pl = K.WeekPlanner.plannedExercises(d);
    if (wo || pl.length) b += `<div class="small brand">🏋 Planned: ${esc(wo || 'workout')}${pl.length ? ' · ' + plural(pl.length, 'exercise') : ''}</div>${pl.length ? act('addworkout', '+ Add the planned exercises', 'link', d) : ''}`;
    b += act('copyex', '↻ Copy exercises from yesterday', 'link', d);
    const bk = L.filled(Ks.books(d));
    b += `<h2>Reading <small>${bk.length ? bk.filter(i => i.done).length + '/' + bk.length + ' read today' : ''}</small></h2>${checklist(Ks.books(d), { min: K.MAX.BOOKS, max: K.MAX.BOOKS, hint: 'Book title', extraHint: 'Pages / ch.' })}${act('copybooks', '↻ Same books as yesterday', 'link', d)}`;
    const wv = R.intValue(Ks.water(d)), goal = R.waterGoal;
    b += `<h2>Water <small>${wv}/${goal} glasses</small></h2><div class="glass">${[...Array(goal)].map((_, i) => `<button class="${i < wv ? 'on' : ''}" data-act="water" data-a="${enc([d, i + 1])}">${i < wv ? '💧' : ''}</button>`).join('')}</div>`;
    b += `<div class="row" style="margin-top:5px"><span class="small" style="width:56px">Sleep (h)</span>${nm(Ks.sleep(d), '7.5')}</div><div class="row"><span class="small" style="width:56px">Steps</span>${nm(Ks.steps(d), '8,000')}</div>`;
    const rate = (k, set) => { const v = R.intValue(k); return `<div class="rate">${set.map((e, i) => `<button class="${v === i + 1 ? 'on' : ''}" data-act="rate" data-a="${enc([k, i + 1])}">${e}</button>`).join('')}</div>`; };
    b += `<div class="lbl">Mood</div>${rate(Ks.mood(d), K.MOODS)}<div class="lbl">Energy</div>${rate(Ks.energy(d), K.ENERGY)}`;
    b += `<h2>Meals</h2>` + K.MEALS.map(([c, n]) => { const pm = K.WeekPlanner.plannedMeal(d, c); return `<div class="row"><span class="small" style="width:56px">${n}</span>${ln(Ks.meal(d, c), pm ? 'Plan: ' + pm : '')}</div>`; }).join('');
    const total = L.filled(Ks.expenses(d)).reduce((a, e) => a + K.parseAmount(e.extra), 0);
    b += `<h2>Expenses <small>${total > 0 ? 'Total ' + esc(R.currency) + ' ' + fmtMoney(total) : ''}</small></h2>${checklist(Ks.expenses(d), { min: 3, max: 25, hint: 'Spent on…', extraHint: R.currency, numeric: true, check: false, add: '+ Add expense' })}`;
    return b + `<h2>Self-care · me-time</h2>${ln(Ks.care(d), 'Something kind I did for myself')}`;
  }
  function dayReflect(d) {
    let b = `<h2>Things I'm grateful for</h2>${ta(Ks.grat(d), '', 3)}<h2>The best thing that happened today</h2>${ta(Ks.best(d), '', 2)}<h2>Today I learned</h2>${ta(Ks.learn(d), '', 2)}<h2>Daily log</h2>${ta(Ks.log(d), '', 5)}
      <h2>Top 3 for tomorrow</h2>${checklist(Ks.tmrw(d), { min: 3, max: 3, hint: 'Priority for tomorrow', check: false })}${act('totomorrow', '→ Add to tomorrow’s to-do list', 'link', d)}<h2>More notes</h2>${ta(Ks.more(d), '', 4)}`;
    const j = R.journal(d);
    if (!j) { if (R.journalOffered) b += `<div class="offer"><div class="serif gold" style="font-weight:700">📔 Journal</div><div class="small muted">Write a longer entry for this day.</div>${act('startjournal', 'Start journal for this day', 'btn', d)}</div>`; }
    else b += `<h2 id="journal">📔 Journal</h2>${ln(Ks.jTitle(d), 'Title')}<div class="hs">${K.JOURNAL_MOODS.map(([id, l]) => `<button class="chip${j.mood === id ? ' on' : ''}" data-act="jmood" data-a="${enc([d, id])}">${l}</button>`).join('')}</div>${ta(Ks.jBody(d), 'Dear diary…', 8)}${act('rmjournal', 'Remove journal', 'link', d)}`;
    return b;
  }

  // ---------- Week plan (WeekPlanScreens.kt)
  VIEWS.weekplan = ({ w: wc, s }) => {
    const w = K.parseWeek(wc), days = K.weekDays(w), WK = K.WK, WP = K.WeekPlanner;
    const tabs = tabsHtml(K.WEEK_SECTIONS.map(([id, l, ic]) => [id, ic + ' ' + l, { t: 'weekplan', w: wc, s: id }]), s);
    let b = '';
    if (s === 'todo') b = `<h2>To-do for the week</h2>${checklist(WK.todo(w), { min: 5, max: 30, hint: 'To-do', extraHint: 'Day' })}<p class="small muted">Write a day (Mon, Tue… or a date) to send it to that day.</p>${act('sendtodays', '→ Send to days', 'link', [wc, 'todo'])}<h2>Notes</h2>${ta(WK.notes(w), 'Anything else for the week…', 3)}`;
    else if (s === 'meals') { b = days.map(d => `<h2>${esc(K.weekBoxTitle(d))}</h2>` + K.MEALS.map(([c, n]) => `<div class="row"><span class="small" style="width:56px">${n}</span>${ln(WK.meal(w, d, c))}</div>`).join('')).join('') + `<p class="small muted">Planned meals fill each day’s Meals by themselves, never over what you wrote.</p>${act('mealscopy', '↻ Copy last week’s meals', 'link', wc)}${act('mealsshop', '🛒 Put planned meals on the shopping list', 'link', wc)}${act('mealsapply', '✓ Apply meals to the days now', 'link', wc)}`; }
    else if (s === 'gym') b = days.map(d => `<h2>${esc(K.weekBoxTitle(d))}</h2>${ln(WK.gym(w, d), 'Workout (e.g. Legs, rest)')}${checklist(WK.gymList(w, d), { min: 2, max: 15, hint: 'Exercise', extraHint: 'Sets · reps', check: false, add: '+ Exercise' })}`).join('') + act('gymcopy', '↻ Copy last week’s gym plan', 'link', wc);
    else if (s === 'budget') {
      const r = WP.budget(w), cur = esc(R.currency);
      b = `<div class="row"><span class="small" style="width:80px">Total budget</span>${nm(WK.budgetCap(w), cur + ' total')}</div><h2>Categories</h2>${checklist(WK.budget(w), { min: 4, max: 15, hint: 'Category', extraHint: cur, numeric: true, check: false })}
        <div class="tiles"><div><b>${cur} ${fmtMoney(r.budget)}</b><small>budget</small></div><div><b>${cur} ${fmtMoney(r.totalSpent)}</b><small>spent (daily expenses)</small></div><div><b class="${r.left < 0 ? 'acc' : 'good'}">${cur} ${fmtMoney(r.left)}</b><small>${r.left < 0 ? 'over budget' : 'left'}</small></div><div><b>${cur} ${fmtMoney(r.unplannedSpent)}</b><small>not in a category</small></div></div>`
        + r.lines.map(l => `<div class="small row"><span style="flex:1">${esc(l.category)}</span><span>${fmtMoney(l.spent)} / ${fmtMoney(l.allocated)}</span></div><div class="prog"><i style="width:${l.allocated ? Math.min(100, 100 * l.spent / l.allocated) : 0}%;${l.spent > l.allocated ? 'background:var(--q1)' : ''}"></i></div>`).join('');
    } else if (s === 'travel') b = `<h2>Trip</h2>${ln(WK.trip(w), 'Where to?')}<h2>Itinerary</h2>${checklist(WK.tripPlan(w), { min: 3, max: 20, hint: 'Plan', extraHint: 'Day / time' })}<h2>Packing list</h2>${checklist(WK.tripPack(w), { min: 5, max: 40, hint: 'Item', extraHint: 'Qty' })}<h2>Bookings & notes</h2>${ta(WK.tripNotes(w), 'Tickets, hotel, PNR…', 4)}`;
    else if (s === 'calls') b = `<h2>Calls</h2>${checklist(WK.calls(w), { min: 4, max: 20, hint: 'Who / why', extraHint: 'Day' })}${act('sendtodays', '→ Send to days (Calls & errands)', 'link', [wc, 'calls'])}`;
    else if (s === 'shop') b = `<h2>Shopping</h2>${checklist(WK.shop(w), { min: 5, max: 60, hint: 'Item', extraHint: 'Qty' })}${act('shoptoday', '→ Copy unbought to today’s list', 'link', wc)}`;
    return { title: 'Week plan', sub: `Week ${w.week}, ${w.year} · ` + K.weekMonthLabel(w), tabs, body: b };
  };

  // ---------- Festivals & Tithi (PanchangScreens.kt)
  VIEWS.fest = ({ y, m }) => {
    const p = pan(), days = K.Period.days({ scope: 'M', year: y, n: m }), pd = days.map(d => p.day(d)), hs = p.holidaysIn(y, m);
    const hm = [...new Set(pd.map(x => (x.purnimantaAdhik ? 'Adhik ' : '') + P.MONTHS[x.purnimantaMonth]))].join(' / ');
    let b = `<div class="small gold">Vikram Samvat ${[...new Set(pd.map(x => x.vikramSamvat))].join('–')} · ${esc(hm)}</div>${go({ t: 'month', y, m }, '‹ Month page')}`;
    const fest = hs.filter(h => h.kind !== P.KIND.VRAT), vrat = hs.filter(h => h.kind === P.KIND.VRAT);
    b += `<h2>Festivals & holidays</h2>` + (fest.length ? fest.map(h => `<div class="item" data-go="${enc({ t: 'day', d: h.date, page: 0 })}"><b>${K.D(h.date)} ${K.DAY_SHORT[K.dow(h.date) - 1]}</b> ${esc(h.name)}${h.gazetted ? ' <span class="acc">●</span>' : ''}<small>${esc(h.hindi)}${h.note ? ' · ' + esc(h.note) : ''}</small></div>`).join('') : '<p class="small muted">None this month.</p>');
    b += `<h2>Vrat & upavas</h2>` + (vrat.length ? vrat.map(h => `<div class="item"><b>${K.D(h.date)} ${K.DAY_SHORT[K.dow(h.date) - 1]}</b> ${esc(h.name)}<small>${esc(h.hindi)}</small></div>`).join('') : '<p class="small muted">None.</p>');
    b += `<h2>Tithi for every day</h2>` + pd.map(x => `<div class="item"${x.date === K.today() ? ' style="background:var(--chip)"' : ''} data-go="${enc({ t: 'day', d: x.date, page: 0 })}"><b>${K.D(x.date)} ${K.DAY_SHORT[K.dow(x.date) - 1]}</b> ${x.tithi === 15 ? '○ ' : x.tithi === 30 ? '● ' : ''}${esc(P.paksha(x.tithi))} ${esc(P.tithiName(x.tithi))} <span class="small muted">till ${x.tithiEnd}${x.tithiEndDate !== x.date ? ' (next day)' : ''}</span><small>${esc(P.labelHi(x))} · ☀ ${x.sunrise}–${x.sunset}</small></div>`).join('');
    b += `<p class="small muted" style="margin-top:6px">○ Purnima ● Amavasya · <span class="acc">●</span> central government holiday. Calculated for Kashi (Varanasi): tithi at sunrise, Purnimanta months, Lahiri ayanamsa — as in North-Indian almanacs. Almanacs can differ by a day when a tithi changes near the deciding time.</p>`;
    return { title: 'Festivals & Tithi', sub: K.monthName(m) + ' ' + y, body: b };
  };

  // ---------- Challenges
  VIEWS.challenges = ({ p: pc }) => {
    const p = K.Period.parse(pc), today = K.today();
    const tabs = tabsHtml(['W', 'M', 'Q'].map(s => [s, K.SCOPES[s], { t: 'challenges', p: K.Period.code(K.Period.widen(p, s)) }]), p.scope === 'Y' ? 'Q' : p.scope);
    if (p.scope === 'Y') return { title: 'Challenges', sub: pc, tabs, body: '<p class="empty">Challenges are set for a week, month or quarter.</p>' };
    const n = R.challengeCount(p); let b = `<div class="small muted">${esc(K.Period.rangeLabel(p))}</div>`;
    for (let k = 0; k < n; k++) {
      const c = R.challenge(p, k), base = Ks.ch(p, k), days = K.Period.days(p);
      let best = 0, run = 0; for (const d of days) { if (c.days.has(d)) { run++; best = Math.max(best, run); } else run = 0; }
      b += `<div class="card"><div class="row"><b style="flex:1">Challenge ${k + 1}${c.done ? ' 🎉' : ''}</b>${n > 1 || c.title ? `<button class="del" data-act="rmch" data-a="${enc([pc, k])}">✕</button>` : ''}</div>${ln(base + '|title', 'Title — or pick an idea')}`;
      if (!c.title) b += `<div class="hs">${K.CHALLENGE_IDEAS.map(i => `<button class="chip" data-act="chidea" data-a="${enc([base + '|title', i])}">💡 ${esc(i)}</button>`).join('')}</div>`;
      b += `<div class="lbl">Why</div>${ta(base + '|why', 'Why this matters to me…', 2)}<div class="lbl">Tasks</div>${checklist(base + '|task', { min: 3, max: 10, hint: 'Task' })}`;
      b += `<div class="lbl">Daily tracker · ${c.days.size}/${days.length} days · best streak ${best}</div><div class="track">${days.map(d => `<button class="${c.days.has(d) ? 'on' : ''}${d > today ? ' fut' : ''}" data-act="chday" data-a="${enc([base, d])}">${K.D(d) === 1 && p.scope !== 'W' ? K.monthName(K.M(d)).slice(0, 3) : K.D(d)}</button>`).join('')}</div>`;
      b += `<div class="lbl">Reward 🎁</div>${ln(base + '|reward', 'My treat when I finish')}<label class="row small"><input type="checkbox" data-flag="${esc(base + '|done')}" data-re="1"${c.done ? ' checked' : ''}> Completed 🎉</label></div>`;
    }
    if (n < K.MAX.CHALLENGES) b += act('addch', '+ Another challenge', 'link', pc);
    b += go({ t: 'summary', p: pc, sec: '' }, 'Σ ' + esc(K.Period.label(p)) + ' summary ›');
    return { title: 'Challenges', sub: K.Period.label(p), tabs, body: b };
  };

  // ---------- Summary (PeriodScreens.kt)
  const SECS = [['todos', 'To-dos'], ['matrix', 'Matrix'], ['errands', 'Errands'], ['shopping', 'Shopping'], ['decisions', 'Decisions'], ['journal', 'Journal'], ['reading', 'Reading'], ['exercise', 'Exercise'], ['habits', 'Habits'], ['health', 'Health'], ['expenses', 'Expenses'], ['reflect', 'Gratitude'], ['challenges', 'Challenges']];
  VIEWS.summary = ({ p: pc, sec }) => {
    const p = K.Period.parse(pc), s = K.buildSummary(p), cur = esc(R.currency);
    const tabs = tabsHtml(['W', 'M', 'Q', 'Y'].map(x => [x, K.SCOPES[x], { t: 'summary', p: K.Period.code(K.Period.widen(p, x)), sec }]), p.scope);
    const di = i => `<div class="cmp${i.done ? ' done' : ''}">${i.done ? '✓' : '•'} ${esc(i.text)}${i.extra ? ' <span class="muted">· ' + esc(i.extra) + '</span>' : ''} <span class="small muted">${K.shortDate(i.date)}</span></div>`;
    let b = `<div class="small muted">${esc(K.Period.rangeLabel(p))} · ${s.activeDays} days written</div><div class="hs">${SECS.map(([id, l]) => `<button class="chip${sec === id ? ' on' : ''}" data-go="${enc({ t: 'summary', p: pc, sec: sec === id ? '' : id })}">${l}</button>`).join('')}</div>`;
    const show = id => !sec || sec === id;
    if (!sec) {
      const tiles = [];
      if (s.todos.length) tiles.push([`${s.todosDone}/${s.todos.length}`, 'to-dos done']);
      if (s.decisions.length) tiles.push([s.decisions.filter(d => d.decided).length + '/' + s.decisions.length, 'decisions taken']);
      if (s.journals.length) tiles.push([s.journals.length, 'journal entries']);
      if (s.exerciseSessions) tiles.push([s.exerciseSessions, 'exercise sessions']);
      if (s.readingDays) tiles.push([s.readingDays, 'reading sessions']);
      const hp = s.habitDays && s.habits.length ? Math.round(100 * s.habits.reduce((a, h) => a + h.ticked, 0) / (s.habitDays * s.habits.length)) : null; if (hp !== null && s.activeDays) tiles.push([hp + '%', 'habits kept']);
      const mv = K.avgValue(s.mood); if (mv !== null) tiles.push([K.MOODS[Math.min(4, Math.max(0, Math.round(mv) - 1))] + ' ' + mv.toFixed(1), 'average mood']);
      if (s.expenseTotal) tiles.push([cur + ' ' + fmtMoney(s.expenseTotal), 'spent']);
      b += tiles.length ? `<div class="tiles">${tiles.map(([v, l]) => `<div><b>${v}</b><small>${l}</small></div>`).join('')}</div>` : '<p class="empty">Nothing written in this period yet.</p>';
    }
    if (show('todos') && s.todos.length) b += `<h2>To-dos <small>${s.todosDone}/${s.todos.length}</small></h2>` + s.todos.filter(i => !i.done).map(di).join('') + (sec ? s.todos.filter(i => i.done).map(di).join('') : '');
    if (show('matrix') && s.matrix.some(q => q.length)) b += '<h2>Priority matrix</h2>' + s.matrix.map((q, i) => q.length ? `<div class="quad" style="border-color:var(--q${i + 1})"><b style="color:var(--q${i + 1})">${K.QUADRANTS[i][0]}</b> <span class="small">${q.filter(x => x.done).length}/${q.length}</span>${sec ? q.map(di).join('') : ''}</div>` : '').join('');
    if (show('errands') && s.errands.length) b += '<h2>Calls & errands</h2>' + s.errands.map(di).join('');
    if (show('shopping') && s.shopping.length) { const st = s.stillToBuy(); b += `<h2>Shopping <small>${st.length} still to buy</small></h2>` + st.map(di).join('') + (sec ? '<h3>Bought</h3>' + s.shopping.filter(i => i.done).map(di).join('') : ''); }
    if (show('decisions') && s.decisions.length) b += '<h2>Decisions</h2>' + s.decisions.map(x => `<div class="item" data-go="${enc({ t: 'day', d: x.date, page: 1 })}">${x.decided ? '✅' : '⏳'} ${esc(x.question || '(no question)')}<small>${K.shortDate(x.date)} · ${esc(x.model)}${x.decision ? ' → ' + esc(x.decision) : ''}</small></div>`).join('');
    if (show('journal') && s.journals.length) { const mc = {}; s.journals.forEach(j => mc[j.mood] = (mc[j.mood] || 0) + 1); b += `<h2>Journal <small>${s.journals.length}</small></h2><div class="small">${K.JOURNAL_MOODS.filter(([id]) => mc[id]).map(([id, l]) => l + ' ×' + mc[id]).join(' · ')}</div>` + s.journals.map(j => `<div class="item" data-go="${enc({ t: 'day', d: j.date, page: 3 })}">${esc(j.title || '(untitled)')}<small>${K.shortDate(j.date)}</small></div>`).join(''); }
    const tally = (list, unit) => list.map(t => `<div class="small row"><span style="flex:1">${esc(t.name)}${t.lastDetail ? ' <span class="muted">· ' + esc(t.lastDetail) + '</span>' : ''}</span><b>${t.ticked}</b><span class="muted">/${t.listed} ${unit}</span></div>`).join('');
    if (show('reading') && s.books.length) b += '<h2>Reading</h2>' + tally(s.books, 'days');
    if (show('exercise') && s.exercise.length) b += '<h2>Exercise</h2>' + tally(s.exercise, 'days');
    if (show('habits') && s.habitDays) b += `<h2>Habits</h2>` + s.habits.map(h => `<div class="small row"><span style="flex:1">${esc(h.name)}</span><span>${h.ticked}/${h.listed}</span></div><div class="prog"><i style="width:${h.listed ? 100 * h.ticked / h.listed : 0}%"></i></div>`).join('');
    if (show('health')) { const rows = [['💧 Water', s.water, ' glasses'], ['😴 Sleep', s.sleep, ' h'], ['👣 Steps', s.steps, ''], ['🙂 Mood', s.mood, '/5'], ['⚡ Energy', s.energy, '/5']].filter(r => r[1].count); if (rows.length) b += '<h2>Health averages</h2>' + rows.map(([l, a, u]) => `<div class="small row"><span style="flex:1">${l}</span><b>${(a.sum / a.count).toFixed(l.includes('Steps') ? 0 : 1)}${u}</b><span class="muted"> · ${a.count} d</span></div>`).join(''); }
    if (show('expenses') && s.expenses.length) b += `<h2>Expenses <small>${cur} ${fmtMoney(s.expenseTotal)}</small></h2>` + (sec ? s.expenses.map(e => `<div class="small row"><span style="flex:1">${esc(e.text)} <span class="muted">${K.shortDate(e.date)}</span></span><span>${esc(e.extra)}</span></div>`).join('') : '');
    if (show('reflect') && (s.gratitude.length || s.learned.length || s.best.length)) b += '<h2>Gratitude & learnings</h2>' + [...s.gratitude.map(g => ['🙏', g]), ...s.best.map(g => ['⭐', g]), ...s.learned.map(g => ['💡', g])].slice(0, sec ? 400 : 8).map(([e, g]) => `<div class="small">${e} ${esc(g.text.split('\n')[0])} <span class="muted">${K.shortDate(g.date)}</span></div>`).join('');
    if (show('challenges') && s.challenges.length) b += '<h2>Challenges</h2>' + s.challenges.map(c => `<div class="item" data-go="${enc({ t: 'challenges', p: K.Period.code(c.period) })}">${c.done ? '🎉' : '🏁'} ${esc(c.title)}<small>${esc(K.Period.label(c.period))} · ${c.days.size} days ticked · ${c.tasks.filter(t => t.done).length}/${c.tasks.length} tasks</small></div>`).join('');
    return { title: 'Summary', sub: K.Period.label(p), tabs, body: b };
  };

  // ---------- Notes, journal list, search
  VIEWS.notes = ({ y, pg }) => {
    const titles = R.noteTitles(y), bodies = R.noteHasBody(y); let b = '';
    for (let n = (pg - 1) * 35 + 1; n <= pg * 35; n++) b += `<div class="item" data-go="${enc({ t: 'note', y, n })}"><b class="muted">${String(n).padStart(3, '0')}</b> ${esc(titles[n] || '')}${!titles[n] ? '<span class="muted small">(untitled note)</span>' : ''}${bodies.has(n) ? ' ›' : ''}</div>`;
    return { title: 'Notes Index ' + pg, sub: String(y), tabs: tabsHtml([1, 2, 3].map(i => [i, 'Page ' + i, { t: 'notes', y, pg: i }]), pg), body: b };
  };
  VIEWS.note = ({ y, n }) => ({ title: 'Note ' + n, sub: String(y), body: `${ln(Ks.noteTitle(y, n), 'Title', 'serif')}<div style="height:4px"></div>${ta(Ks.noteBody(y, n), 'Write…', 12)}${go({ t: 'notes', y, pg: Math.floor((n - 1) / 35) + 1 }, '‹ Notes Index')}` });
  VIEWS.journal = ({ y }) => {
    const ds = R.journalDates(y).reverse();
    const emo = { great: '😄', good: '🙂', okay: '😐', low: '😔', rough: '😣' };
    return { title: 'Journal', sub: String(y), body: ds.length ? ds.map(d => { const j = R.journal(d); return `<div class="item" data-go="${enc({ t: 'day', d, page: 3 })}">${emo[j.mood] || '📔'} <b>${esc(j.title || '(untitled)')}</b><small>${esc(K.longDate(d))}</small><small>${esc(j.body.replace(/\n/g, ' ').slice(0, 90))}</small></div>`; }).join('') : `<p class="empty">No journal entries in ${y}.</p>${go(todayDest(), 'Open today', 'btn')}` };
  };
  let lastQuery = '';
  VIEWS.search = () => ({ title: 'Search', noStep: true, body: `<input type="search" id="q" value="${esc(lastQuery)}" placeholder="Search everything…" autocomplete="off"><div id="results">${searchResults(lastQuery)}</div>` });
  function searchResults(q) {
    if (!q.trim()) return '<p class="small muted" style="margin-top:6px">Searches every page you have written on.</p>';
    const hits = K.search(q);
    return `<div class="small muted" style="margin:3px 0">${plural(hits.length, 'result')}</div>` + hits.map(h => `<div class="item" data-go="${enc(h.dest)}"><small class="brand">${esc(h.label)}</small>${esc(h.snippet)}</div>`).join('');
  }

  // ---------- Settings, backup & about
  VIEWS.settings = () => {
    const pal = R.palette, mode = R.themeMode;
    let b = `<h2>Theme</h2><div class="chips"><button class="chip${pal === 'classic' ? ' on' : ''}" data-act="theme" data-a='"classic"'>Classic</button>${pal === 'classic' ? ['SYSTEM', 'LIGHT', 'DARK'].map(m => `<button class="chip${mode === m ? ' on' : ''}" data-act="mode" data-a='"${m}"'>${m[0] + m.slice(1).toLowerCase()}</button>`).join('') : ''}${TH.slice(2).map(t => `<button class="chip${pal === t[0] ? ' on' : ''}" data-act="theme" data-a='"${t[0]}"'>${t[1]}</button>`).join('')}</div>
      <h2>Writing</h2><div class="chips">${Object.entries(FONTS).map(([id, [l]]) => `<button class="chip${R.font === id ? ' on' : ''}" data-act="font" data-a='"${id}"'>${l}</button>`).join('')}</div><div class="row small">Size ${act('scale', '−', 'chip', -5)} <b>${R.textScale}%</b> ${act('scale', '+', 'chip', 5)}</div>
      <h2>About you</h2><div class="lbl">Name (on the cover)</div><input type="text" data-set="owner" value="${esc(R.owner)}"><div class="lbl">Contact</div><input type="text" data-set="contact" value="${esc(R.contact)}">
      <h2>Daily pages</h2><div class="row small"><span style="flex:1">Schedule from</span><select data-hour="hourStart" style="width:60px">${[...Array(24)].map((_, h) => `<option${h === R.hourStart ? ' selected' : ''}>${h}</option>`).join('')}</select> to <select data-hour="hourEnd" style="width:60px">${[...Array(24)].map((_, h) => `<option${h === R.hourEnd ? ' selected' : ''}>${h}</option>`).join('')}</select></div>
      <div class="lbl">Habits (one per line, up to 12)</div><textarea data-set="habits" rows="5">${esc(R.habits.join('\n'))}</textarea>
      <div class="row small" style="margin-top:4px"><span style="flex:1">Water goal (glasses)</span>${act('water-goal', '−', 'chip', -1)} <b>${R.waterGoal}</b> ${act('water-goal', '+', 'chip', 1)}</div>
      <div class="row small"><span style="flex:1">Currency</span><input type="text" data-set="currency" value="${esc(R.currency)}" style="width:50px"></div>
      <label class="row small"><input type="checkbox" data-setflag="showPanchang"${R.showPanchang ? ' checked' : ''}> Show tithi, festivals & holidays (Kashi panchang)</label>
      <label class="row small"><input type="checkbox" data-setflag="journalOffered"${R.journalOffered ? ' checked' : ''}> Offer a journal on the Reflect page</label>
      <h2>Years</h2><div class="small">${R.years().join(' · ')}</div>${act('addyear', '+ Add ' + (R.maxYear + 1), 'link')}
      <h2>Backup</h2><p class="small muted">Same backup file as KaalChakra for Android (and Rojana Planner backups). Importing replaces everything on this r1.</p>
      ${act('importbundled', 'Import phone backup', 'btn alt')}<div style="height:4px"></div>${act('importurl', 'Import from link…', 'btn alt')}<div style="height:4px"></div>${act('importfile', 'Import file… (browser only)', 'btn alt')}<div style="height:4px"></div>${act('export', 'Export backup', 'btn')}
      <p class="small muted" style="margin-top:4px">${S.size()} entries stored on this device.</p>${act('erase', 'Erase all data', 'link')}
      <h2>About</h2><p class="small">KaalChakra for rabbit r1 · from KaalChakra 1.6.0 for Android · Vrishali Labs · support@vrishalilabs.com</p>
      <p class="small muted">Wheel: scroll · side button: today · hold side button: back · swipe ←/→: previous/next page. Google sync, app lock, watch and voice features stay on the phone app; text formatting from the phone is kept but shown as plain text.</p>`;
    return { title: 'Settings', sub: 'backup & about', noStep: true, body: b };
  };

  // ================================================================ actions
  const A = {
    closesheet: () => closeSheet(),
    confirmyes() { const f = confirmBox.fn; confirmBox.fn = null; closeSheet(); if (f) f(); },
    addrow([p, min, max]) { if (L.addRow(p, min, max)) render(); else toast('The list is full'); },
    rmrow([p, i, min]) { L.removeRow(p, i, min); render(); },
    link([p, i]) {
      const it = L.items(p)[i] || {}, d = p.split('|')[1];
      sheet('Link to-do', `<p class="small">${esc(it.text || 'Empty to-do')}</p><div class="lbl">Priority matrix</div><div class="chips">${['None', ...K.QUADRANTS.map(q => q[0])].map((l, q) => `<button class="chip${(it.quadrant || 0) === q ? ' on' : ''}" data-act="setq" data-a="${enc([p, i, q])}">${l}</button>`).join('')}</div>
        <div class="lbl">Schedule hour</div><div class="chips"><button class="chip${it.hour < 0 ? ' on' : ''}" data-act="seth" data-a="${enc([p, i, -1])}">None</button>${[...Array(R.hourEnd - R.hourStart + 1)].map((_, k) => R.hourStart + k).map(h => `<button class="chip${it.hour === h ? ' on' : ''}" data-act="seth" data-a="${enc([p, i, h])}">${K.hourLabel(h)}</button>`).join('')}</div>
        <p class="small muted" style="margin-top:6px">A linked to-do shows under its hour and in its quadrant; ticking it anywhere ticks it everywhere.</p>`);
    },
    setq([p, i, q]) { L.setQuadrant(p, i, q); A.link([p, i]); },
    seth([p, i, h]) { L.setHour(p, i, h); A.link([p, i]); },
    carry(d) { const y = K.plus(d, -1), open = L.filled(Ks.todo(y)).filter(i => !i.done); const n = L.append(Ks.todo(d), open, K.MAX.TODOS, true, true); toast(n ? plural(n, 'to-do') + ' carried over' : 'Nothing new to carry over'); render(); },
    carryshop(d) { const n = L.append(Ks.shopping(d), L.filled(Ks.shopping(K.plus(d, -1))).filter(i => !i.done), 40); toast(n ? plural(n, 'item') + ' carried over' : 'Nothing new to carry over'); render(); },
    schedtodo([d, h]) { const t = K.text(Ks.sched(d, h)).trim(); const i = R.newTodo(d, t, 0, h); if (i < 0) return toast('The to-do list is full'); if (t) { S.put(Ks.sched(d, h), null); S.put(Ks.sched(d, h) + K.FMT, null); } toast('To-do added at ' + K.hourLabel(h) + ':00'); render(); },
    quadtodo([d, q]) { const i = R.newTodo(d, '', q); if (i < 0) return toast('The to-do list is full'); render(); const el = document.querySelector(`[data-k="${CSS.escape(L.tk(Ks.todo(d), i))}"]`); if (el) el.focus(); },
    adddec(d) { R.setDecisionCount(d, R.decisionCount(d) + 1); render(); },
    rmdec([d, k]) { confirmBox('Remove this decision?', 'Remove', () => R.removeDecision(d, k)); },
    wmore([k, n]) { S.put(k, String(n + 1)); render(); },
    water([d, v]) { const cur = R.intValue(Ks.water(d)); S.put(Ks.water(d), cur === v ? (v - 1 ? String(v - 1) : null) : String(v)); render(); },
    rate([k, v]) { S.put(k, R.intValue(k) === v ? null : String(v)); render(); },
    addworkout(d) { const n = K.WeekPlanner.addWorkoutToDay(d); toast(n ? plural(n, 'exercise') + ' added' : 'Already in today’s list'); render(); },
    copyex(d) { const n = L.append(Ks.exercise(d), L.filled(Ks.exercise(K.plus(d, -1))).map(i => ({ ...i, done: false })), 12); toast(n ? plural(n, 'exercise') + ' copied' : 'Nothing new to copy'); render(); },
    copybooks(d) { const n = L.append(Ks.books(d), L.filled(Ks.books(K.plus(d, -1))).map(i => ({ ...i, extra: '', done: false })), K.MAX.BOOKS, false); toast(n ? plural(n, 'book') + ' copied' : 'Nothing new to copy'); render(); },
    totomorrow(d) { const n = L.append(Ks.todo(K.plus(d, 1)), L.filled(Ks.tmrw(d)).map(i => ({ ...i, extra: '', done: false })), K.MAX.TODOS); toast(n ? n + (n === 1 ? ' priority' : ' priorities') + ' added to tomorrow' : 'Nothing new to add'); },
    startjournal(d) { R.createJournal(d); render(); setTimeout(() => { const j = $('#journal'); if (j) j.scrollIntoView(); }, 30); },
    jmood([d, id]) { S.put(Ks.jMood(d), K.text(Ks.jMood(d)) === id ? null : id); render(); },
    rmjournal(d) { confirmBox('This deletes the journal entry for ' + K.longDate(d) + '. Your plan for the day is kept.', 'Remove', () => R.deleteJournal(d)); },
    bookmark(d) { R.setBookmarked(d, !R.isBookmarked(d)); toast(R.isBookmarked(d) ? 'Bookmarked' : 'Bookmark removed'); render(); },
    cell(d) {
      const k = Ks.monthCell(d);
      sheet(esc(K.longDate(d)), `${tithiLine(d)}${festLine(d)}<div class="lbl">In the month box</div>${ta(k, 'Write in this date’s box…', 3)}<div class="flex"><button class="btn alt" data-act="closesheet">Save</button>${go({ t: 'day', d, page: 0 }, 'Open day ›', 'btn')}</div>`);
      document.querySelectorAll('#sheet textarea').forEach(autosize);
    },
    sendtodays([wc, s]) { const n = K.WeekPlanner.sendToDays(K.parseWeek(wc), s); toast(n ? plural(n, 'item') + ' sent to their days' : 'Nothing with a day to send'); },
    mealscopy(wc) { const n = K.WeekPlanner.copyMealsFromLastWeek(K.parseWeek(wc)); toast(n ? plural(n, 'meal') + ' copied' : 'Nothing to copy'); render(); },
    mealsshop(wc) { const n = K.WeekPlanner.mealsToShopping(K.parseWeek(wc)); toast(n ? plural(n, 'meal') + ' added to shopping' : 'Nothing new'); },
    mealsapply(wc) { const n = K.WeekPlanner.applyWeekMeals(K.parseWeek(wc)); toast(n ? plural(n, 'meal') + ' filled in' : 'Days are up to date'); },
    gymcopy(wc) { const n = K.WeekPlanner.copyGymFromLastWeek(K.parseWeek(wc)); toast(n ? n + ' copied' : 'Nothing to copy'); render(); },
    shoptoday(wc) { const t = K.today(), w = K.parseWeek(wc), d = K.weekDays(w).includes(t) ? t : K.weekDays(w)[0]; const n = K.WeekPlanner.shoppingToDay(w, d); toast(n ? plural(n, 'item') + ' copied to ' + K.shortDate(d) : 'Nothing new to copy'); },
    rmch([pc, k]) { confirmBox('Remove this challenge and its ticks?', 'Remove', () => R.removeChallenge(K.Period.parse(pc), k)); },
    addch(pc) { const p = K.Period.parse(pc); R.setChallengeCount(p, R.challengeCount(p) + 1); render(); },
    chidea([k, t]) { S.put(k, t); render(); },
    chday([base, d]) { if (d > K.today()) return toast('That day hasn’t come yet'); const k = base + '|day|' + d; K.setFlag(k, !K.flag(k)); render(); },
    theme(id) { R.palette = id; render(); }, mode(m) { R.themeMode = m; render(); }, font(f) { R.font = f; render(); },
    scale(d) { R.textScale = R.textScale + d; render(); }, 'water-goal'(d) { R.waterGoal = R.waterGoal + d; render(); },
    addyear() { toast('Added ' + R.addNextYear()); render(); },
    async importbundled() {
      try {
        const r = await fetch('kaalchakra-backup.lock?' + Date.now(), { cache: 'no-store' });
        if (r.ok) { A.unlock.locked = await r.json(); return A.unlock(); }
      } catch (e) { }
      confirmBox('Importing replaces everything on this r1 with the backup from your phone. Continue?', 'Import', () => importFrom('kaalchakra-backup.txt?' + Date.now()));
    },
    unlock() {
      sheet('Unlock phone backup', `<p class="small">Your backup on the site is locked. Type its passphrase to import it.</p><p class="small muted">Importing replaces everything on this r1.</p><input type="text" id="pass" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Passphrase"><div class="flex"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn" data-act="unlockgo">Unlock & import</button></div>`);
      setTimeout(() => { const i = $('#pass'); if (i) i.focus(); }, 60);
    },
    async unlockgo() {
      const pass = ($('#pass').value || '').trim().toLowerCase(), L0 = A.unlock.locked; if (!pass) return toast('Type the passphrase');
      toast('Unlocking…');
      try {
        const b = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), cs = crypto.subtle;
        const base = await cs.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
        const key = await cs.deriveKey({ name: 'PBKDF2', salt: b(L0.salt), iterations: L0.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        const txt = new TextDecoder().decode(await cs.decrypt({ name: 'AES-GCM', iv: b(L0.iv) }, key, b(L0.data)));
        closeSheet(); doImport(txt);
      } catch (e) { toast('Wrong passphrase — try again'); }
    },
    importurl() {
      sheet('Import from link', `<p class="small muted">Importing replaces everything on this r1.</p><input type="text" id="url" placeholder="https://…/kaalchakra-backup.txt" value="${esc(K.text('s|r1|lastUrl'))}"><div class="flex"><button class="btn alt" data-act="closesheet">Cancel</button><button class="btn" data-act="importurlgo">Import</button></div>`);
    },
    importurlgo() { const u = $('#url').value.trim(); if (!/^https?:\/\//.test(u)) return toast('Enter a full https link'); closeSheet(); importFrom(u, u); },
    importfile() { $('#file').click(); },
    export() {
      const txt = K.encodeBackup(), kb = (new Blob([txt]).size / 1024).toFixed(1);
      try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = 'KaalChakra-backup-' + K.today() + '.txt'; a.click(); toast('Backup saved (' + kb + ' KB)'); }
      catch (e) { toast('Download is not available here'); }
    },
    erase() { confirmBox('Erase every page, note and setting on this r1? Export a backup first if you want to keep them.', 'Erase all', () => { S.replaceAll([]); toast('All data erased'); }); }
  };
  async function importFrom(url, remember) {
    try {
      const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error(r.status === 404 ? 'No backup file found there' : 'Download failed (' + r.status + ')');
      doImport(await r.text()); if (remember) S.put('s|r1|lastUrl', remember);
    } catch (e) { toast(e.message || 'Import failed'); }
  }
  function doImport(txt) {
    try {
      const { entries, rojana } = K.decodeBackup(txt);
      const keep = S.all().filter(e => e.key.startsWith('s|r1|'));
      S.replaceAll(entries.concat(keep)); S.flush();
      stack.length = 0; cur = todayDest(); render();
      toast(`Imported ${entries.length} entries${rojana ? ' from Rojana Planner' : ''}`);
    } catch (e) { toast(e.message || 'That file is not a KaalChakra backup'); }
  }

  // ================================================================ events
  const main = () => $('#main');
  let typingTimer = null;
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'q') { lastQuery = t.value; clearTimeout(typingTimer); typingTimer = setTimeout(() => { $('#results').innerHTML = searchResults(lastQuery); }, 250); return; }
    if (t.dataset.k) {
      const k = t.dataset.k, old = K.text(k);
      S.put(k, t.value);
      if (old !== t.value && S.get(k + K.FMT)) S.put(k + K.FMT, null);   // formatting runs no longer match the words
      if (t.tagName === 'TEXTAREA') autosize(t);
      if (t.dataset.re) { clearTimeout(typingTimer); typingTimer = setTimeout(() => { const pos = t.selectionStart, key = k; render(); const n = document.querySelector(`[data-k="${CSS.escape(key)}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { } } }, 600); }
      return;
    }
    if (t.dataset.set) { R[t.dataset.set] = t.dataset.set === 'habits' ? t.value.split('\n') : t.value; }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.ck) { L.setDone(t.dataset.ck, +t.dataset.i, t.checked); if (cur.t !== 'day' || cur.page !== 3) render(); return; }
    if (t.dataset.flag) { K.setFlag(t.dataset.flag, t.checked); render(); return; }
    if (t.dataset.model) { S.put(t.dataset.model, t.value); render(); return; }
    if (t.dataset.hour) { R[t.dataset.hour] = +t.value; render(); return; }
    if (t.dataset.setflag) { R[t.dataset.setflag] = t.checked; render(); return; }
    if (t.dataset.set === 'habits') render();
  });
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]'), a = e.target.closest('[data-act]');
    if (a) { e.preventDefault(); const f = A[a.dataset.act]; if (f) f(a.dataset.a ? JSON.parse(a.dataset.a) : undefined); return; }
    if (g) { e.preventDefault(); const d = JSON.parse(g.dataset.go); if ($('#sheet').classList.contains('on')) { $('#sheet').classList.remove('on'); $('#sheet').innerHTML = ''; } nav(d); }
  });
  $('#file').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; confirmBox('Importing replaces everything on this r1. Continue?', 'Import', async () => doImport(await f.text())); });

  // swipe left / right = previous / next page
  let sx = null, sy = null;
  main().addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  main().addEventListener('touchend', e => {
    if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy) && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  // ---------------- rabbit r1 hardware: scroll wheel, side button
  let selIdx = -1;
  function wheel(dir) {
    const scroller = $('#sheet').classList.contains('on') ? $('#sheet .sb') : main();
    scroller.scrollBy({ top: dir * 48, behavior: 'smooth' });
  }
  window.addEventListener('scrollDown', () => wheel(1));
  window.addEventListener('scrollUp', () => wheel(-1));
  window.addEventListener('sideClick', () => { if (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) { document.activeElement.blur(); return; } if (!closeSheet()) nav(todayDest()); });
  window.addEventListener('longPressEnd', back);
  window.addEventListener('keydown', e => {
    if (e.target.matches('input,textarea,select')) { if (e.key === 'Escape') e.target.blur(); return; }
    if (e.key === 'ArrowDown') wheel(1); else if (e.key === 'ArrowUp') wheel(-1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Backspace' || e.key === 'Escape') back(); else if (e.key === 't') nav(todayDest());
  });

  // header
  $('#back').onclick = back; $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1); $('#today').onclick = () => nav(todayDest());
  $('#menu').onclick = () => {
    const t = K.today(), y = cur && cur.y ? cur.y : R.clampYear(K.Y(cur && cur.d ? cur.d : t)), w = K.weekCode(K.weekOf(t));
    const items = [['Cover page', { t: 'cover', y }], ['Index', { t: 'index', y }], ['Year overview', { t: 'year', y }], ['This month', { t: 'month', y: K.Y(t), m: K.M(t) }], ['This week', { t: 'week', w }], ['Week plan', { t: 'weekplan', w, s: 'todo' }],
      ['Week summary', { t: 'summary', p: w, sec: '' }], ['Month summary', { t: 'summary', p: K.Keys.monthCode(K.Y(t), K.M(t)), sec: '' }], ['Year summary', { t: 'summary', p: String(y), sec: '' }], ['Challenges', { t: 'challenges', p: K.Keys.monthCode(K.Y(t), K.M(t)) }],
      ['🪔 Festivals & Tithi', { t: 'fest', y: K.Y(t), m: K.M(t) }], ['Notes Index', { t: 'notes', y, pg: 1 }], ['Journal entries', { t: 'journal', y }], ['🔍 Search', { t: 'search' }], ['⚙ Settings, backup & about', { t: 'settings' }]];
    sheet('KaalChakra', `<div class="list">${items.map(([l, d]) => `<div class="item" data-go="${enc(d)}">${l}</div>`).join('')}</div><h3>Year</h3><div class="chips">${R.years().map(yy => `<button class="chip${yy === y ? ' on' : ''}" data-go="${enc({ t: 'year', y: yy })}">${yy}</button>`).join('')}${act('addyear', '+ Add ' + (R.maxYear + 1), 'chip')}</div>`);
  };

  // ---------------- start
  (async () => {
    await K.load();
    let d = null; try { d = JSON.parse(localStorage.getItem('kc_dest')); } catch (e) { }
    cur = d && VIEWS[d.t] ? d : { t: 'cover', y: R.clampYear(K.Y(K.today())) };
    if (cur.t === 'day' && cur.d !== K.today() && !stack.length) cur = todayDest();
    render();
    let day = K.today(); setInterval(() => { if (K.today() !== day) { day = K.today(); if (!document.activeElement || !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) render(); } }, 60000);
    window.addEventListener('pagehide', () => S.flush()); document.addEventListener('visibilitychange', () => S.flush());
  })();
  window.KCApp = { nav, render, back, step, doImport, get cur() { return cur; } };
})();
