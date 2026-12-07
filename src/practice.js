/* Drill, explanation panel, the Dot button, the live practice test builder and the waiting screen tips. */
const IV = {
  mix: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h4l8 10h4M4 17h4l3-3.8M14 9.8 16 7h4"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/></svg>',
  pretvorbe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
  besedilne: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 5h14M5 10h14M5 15h9M5 20h6"/></svg>',
  vecstopenjske: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h5v-5h5V9h5V4"/></svg>',
  izrazanje: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9h6M4 15h6M15 6l5 12M20 6l-5 12"/></svg>',
  grafi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4v16h16"/><path d="m7 16 4-6 3 3 5-7"/></svg>',
  napake: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4"/><circle cx="12" cy="12" r="1.6"/></svg>',
  koncept: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 17.3 20H7"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></svg>',
  wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/></svg>',
  proc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h3M8 12h8M8 16h5M14.5 7.5l1.5 1.5 3-3"/></svg>',
  eq: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h7M4 14h7M15 5l2 2 2-2M17 7v10M15 17l2 2 2-2"/></svg>',
  calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></svg>',
};
const iv = (k, s) => (IV[k] || '').replace('<svg', '<svg width="' + (s || 22) + '" height="' + (s || 22) + '"');
const VAJE = [
  ['mix', 'Mixed', 'based on your weak points'],
  ['pretvorbe', 'Unit conversions', 'km/h, prefixes, m², m³, density'],
  ['besedilne', 'Word problems', 'a story with real data'],
  ['vecstopenjske', 'Multi step', 'two or three calculations in a row'],
  ['izrazanje', 'Rearranging equations', 'express the unknown, then calculate'],
  ['grafi', 'Reading graphs', 'slope, area, reading values'],
  ['napake', 'Measurement errors', 'average, Δx, relative error'],
  ['koncept', 'Understanding', 'multiple choice questions about concepts'],
];
const VAJA = Object.fromEntries(VAJE.map(v => [v[0], v]));

const VLIDS = {
  pretvorbe: ['si', 'predpone', 'pretvorbe', 'izpeljane', 'velocity'],
  besedilne: ['pretvorbe', 'izpeljane', 'straight', 'velocity', 'pospesek', 'pospeseno', 'pojemajoce'],
  vecstopenjske: ['velocity', 'grafigib', 'pospesek', 'pospeseno', 'pojemajoce', 'pretvorbe'],
  izrazanje: ['izpeljane', 'pretvorbe', 'velocity', 'pospesek', 'pospeseno', 'pojemajoce'],
  grafi: ['grafi', 'straight', 'velocity', 'grafigib', 'pospesek', 'pospeseno', 'pojemajoce'],
  napake: ['napake', 'povprecje', 'racun', 'vaja'],
};
function vajaLids(vrsta, base) {
  const ok = VLIDS[vrsta]; if (!ok) return base.slice();
  const x = base.filter(id => ok.includes(id));
  return x.length ? x : ok.filter(id => LESSON[id]).slice(0, 4);
}

function grafSVG(g) {
  if (!g || !Array.isArray(g.tocke) || g.tocke.length < 2) return '';
  const P = g.tocke, W = 340, H = 220, L = 46, B = 34, T = 26, R = 14;
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  const x1 = Math.max(...xs), y0 = Math.min(0, ...ys), y1 = Math.max(...ys, 0.0001);
  const nice = v => { const e = Math.pow(10, Math.floor(Math.log10(v))); return [1, 2, 2.5, 5, 10].map(m => m * e).find(m => m >= v); };
  const sx = nice(x1 / 6), sy = nice((y1 - y0) / 5);
  const X = v => L + (v / (Math.ceil(x1 / sx) * sx)) * (W - L - R), Ymax = Math.ceil(y1 / sy) * sy, Ymin = Math.floor(y0 / sy) * sy;
  const Y = v => T + (1 - (v - Ymin) / (Ymax - Ymin)) * (H - T - B);
  let grid = '', lab = '';
  for (let v = 0; v <= Math.ceil(x1 / sx) * sx + 1e-9; v += sx) { grid += '<line x1="' + X(v) + '" y1="' + T + '" x2="' + X(v) + '" y2="' + (H - B) + '"/>'; lab += '<text x="' + X(v) + '" y="' + (H - B + 16) + '" text-anchor="middle">' + fmt(v, 2).replace(/,0+$/, '') + '</text>'; }
  for (let v = Ymin; v <= Ymax + 1e-9; v += sy) { grid += '<line x1="' + L + '" y1="' + Y(v) + '" x2="' + (W - R) + '" y2="' + Y(v) + '"/>'; lab += '<text x="' + (L - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + fmt(v, 2).replace(/,0+$/, '') + '</text>'; }
  const path = P.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
  return '<figure class="qgraf"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Graf ' + esc(g.y) + '(' + esc(g.x) + ')"><g class="gg">' + grid + '</g>' +
    '<line class="ax" x1="' + L + '" y1="' + Y(0) + '" x2="' + (W - R + 4) + '" y2="' + Y(0) + '"/><line class="ax" x1="' + L + '" y1="' + (H - B) + '" x2="' + L + '" y2="' + (T - 4) + '"/>' +
    '<g class="gl">' + lab + '</g><path class="gp" d="' + path + '"/>' + P.map(p => '<circle cx="' + X(p[0]) + '" cy="' + Y(p[1]) + '" r="3.5"/>').join('') +
    '<text class="gt" x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">' + esc(g.x) + ' [' + esc(g.xe) + ']</text><text class="gt" x="' + (L + 8) + '" y="14">' + esc(g.y) + ' [' + esc(g.ye) + ']</text></svg></figure>';
}

function drillDefaults() {
  const lv = examLessons().map(id => lp(id).lvl || 1);
  return { vrsta: 'mix', lids: examLessons(), lvl: Math.max(2, Math.min(4, Math.round(lv.reduce((s, x) => s + x, 0) / Math.max(1, lv.length)) || 2)), n: 8 };
}
function openDrill(pre) {
  const o = Object.assign(drillDefaults(), S.drillPref || {}, pre || {});
  if (pre && pre.lids) o.lids = pre.lids.slice();
  const st = openStage(stageShell('<span class="chip">' + E12MARK + '</span>'));
  $('[data-x]', st).onclick = () => closeStage();
  setRuler(0);
  const can = e12ok();
  const render = stats => {
    const by = (stats && stats.by) || {};
    $('.in', st).innerHTML = '<section class="pp drill"><div class="pph"><div class="lbl">Drill</div><h2>Choose what you want to practise.</h2><p class="note">' + (can ? 'Tasks come right away from your task bank, while E12 writes new ones as you solve and checks each by calculation. Good tasks are saved in your bank.' : 'Tasks from your bank that E12 wrote earlier. Add your OpenRouter key in Profile so E12 can write new ones.') + '</p>' +
      (stats && stats.total !== undefined ? '<div class="row dstat"><span class="chip">' + stats.total + ' in the bank</span>' + (stats.mine ? '<span class="chip">' + stats.mine + ' written for you</span>' : '') + (stats.done ? '<span class="chip">' + stats.done + ' solved</span>' : '') + '</div>' : '') + '</div>' +
      '<div class="vgrid">' + VAJE.map(v => '<button class="vcard' + (o.vrsta === v[0] ? ' on' : '') + '" data-v="' + v[0] + '"><span class="vi">' + iv(v[0], 22) + '</span><b>' + v[1] + '</b><span>' + v[2] + '</span>' + (v[0] !== 'mix' && by[v[0]] ? '<i class="mono">' + by[v[0]] + '</i>' : '') + '</button>').join('') + '</div>' +
      '<div class="card dset"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:12px"><div><div class="lbl">Difficulty</div><div class="seg" id="dlvl">' + [1, 2, 3, 4, 5].map(i => '<button class="' + (o.lvl === i ? 'on' : '') + '" data-l="' + i + '">' + i + '</button>').join('') + '</div></div>' +
      '<div><div class="lbl">Number of tasks</div><div class="seg" id="dn">' + [5, 8, 12].map(i => '<button class="' + (o.n === i ? 'on' : '') + '" data-n="' + i + '">' + i + '</button>').join('') + '</div></div></div>' +
      '<div class="lbl" style="margin-top:16px">Material</div><div class="row tpre" style="gap:8px;flex-wrap:wrap;margin:8px 0 12px"><button class="chip" data-pre="vse">Covered</button><button class="chip" data-pre="mer">I. Measurement</button><button class="chip" data-pre="gib">II. Motion</button><button class="chip" data-pre="weak">Weak</button></div><div id="pickw">' + pickerHTML(o.lids) + '</div></div></section>';
    bindPicker(st, o.lids);
  };
  render(null);
  e12api('bank/stats', {}).then(d => { if (STAGE() === st) render(d); }).catch(() => {  });
  $('.in', st).onclick = e => {
    const v = e.target.closest('[data-v]');
    if (v) { o.vrsta = v.dataset.v; const pref = vajaLids(o.vrsta, examLessons()); o.lids.splice(0, o.lids.length, ...pref); $$('.vcard', st).forEach(c => c.classList.toggle('on', c === v)); $('#pickw', st).innerHTML = pickerHTML(o.lids); bindPicker(st, o.lids); sfx.tap(); return; }
    const l = e.target.closest('[data-l]'); if (l) { o.lvl = +l.dataset.l; $$('#dlvl button', st).forEach(b => b.classList.toggle('on', b === l)); sfx.tap(); return; }
    const n = e.target.closest('[data-n]'); if (n) { o.n = +n.dataset.n; $$('#dn button', st).forEach(b => b.classList.toggle('on', b === n)); sfx.tap(); return; }
    const p = e.target.closest('[data-pre]');
    if (p) {
      const k = p.dataset.pre;
      const ids = k === 'vse' ? examLessons() : k === 'weak' ? examLessons().map(id => [id, lessonAcc(id) ?? 0.5]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x[0]) : LESSONS.filter(x => x.ch === k).map(x => x.id);
      o.lids.splice(0, o.lids.length, ...ids); $('#pickw', st).innerHTML = pickerHTML(o.lids); bindPicker(st, o.lids); sfx.tap();
    }
  };
  $('.sfoot', st).innerHTML = '<button class="btn acc" data-go>' + iv('spark', 18) + ' Start the drill</button>';
  $('[data-go]', st).onclick = () => { S.drillPref = { vrsta: o.vrsta, lvl: o.lvl, n: o.n }; save(); startDrill(o); };
}

function drillQ(t, i, fromBank) {
  const p = t.parts[0], v = VAJA[t.vrsta] || VAJA.besedilne;
  const L = LESSON[t.lid] ? t.lid : 'velocity';
  const head = '<span class="stopt">' + iv(v[0], 15) + ' ' + esc(v[1]) + ' · ' + esc(t.title) + '<em>' + (fromBank ? 'bank' : 'new E12') + '</em></span>';
  const base = { ai: true, lid: L, tid: 'e12', lvl: t.lvl || 3, seed: i, key: L + ':e12', bank: t.id || null, vrsta: v[0], graf: t.graf || null };
  const q = head + esc(t.text) + (t.graf ? grafSVG(t.graf) : '') + ' ' + esc(p.q);
  if (p.t === 'mc') return Object.assign(base, { t: 'mc', q, o: p.o.map(esc), a: p.a, steps: (p.sol || []).map(esc) });
  return Object.assign(base, { t: 'num', q, a: p.a, unit: p.unit, tol: 0.03, steps: (p.sol || []).length ? p.sol.map(esc) : undefined });
}
function pickVrsta(lids) {
  const m = S.mist || {}, w = { pretvorbe: 1 + 2 * (m.pretvorba || 0), besedilne: 1.2, vecstopenjske: 1 + (m.racun || 0), izrazanje: 1 + 2 * (m.enacba || 0), grafi: lids.some(id => VLIDS.grafi.includes(id)) ? 1 : 0, napake: lids.some(id => VLIDS.napake.includes(id)) ? 1 : 0, koncept: 0.8 };
  const sum = Object.values(w).reduce((a, b) => a + b, 0); let r = Math.random() * sum;
  for (const [k, x] of Object.entries(w)) { r -= x; if (r <= 0) return k; }
  return 'besedilne';
}
async function startDrill(o) {
  const want = o.n, queue = [], waiters = [], titles = [];
  let pending = 0, fails = 0, gi = 0;
  const wake = () => waiters.splice(0).forEach(f => f());
  const cfg = { mode: 'e12', drill: o, lessons: o.lids.slice(), queue, total: want, pending: () => pending, wait: () => new Promise(r => waiters.push(r)) };
  const push = (t, bank) => { if (queue.length >= want || titles.includes(t.title)) return; titles.push(t.title); queue.push(drillQ(t, queue.length, bank)); wake(); };
  const weakFirst = o.lids.map(id => [id, lessonAcc(id) ?? 0.5]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const gen = () => {
    if (!e12ok() || queue.length + pending >= want || fails > 4 || !STAGE()) return;
    pending++;
    const vr = o.vrsta === 'mix' ? pickVrsta(o.lids) : o.vrsta;
    const pool = vajaLids(vr, o.vrsta === 'mix' ? weakFirst : o.lids);
    const a = pool[gi++ % pool.length], b2 = pool[(gi * 7) % pool.length];
    const ids = [...new Set([a, b2])].filter(id => LESSON[id]).slice(0, 2);
    e12api('task', { mode: 'vaja', vrsta: vr, n: 1, lvl: o.lvl, lessons: ids.map(id => ({ id, title: LESSON[id].title, snov: lessonSnov(LESSON[id]).slice(0, 1400) })), avoid: titles.slice(-12) })
      .then(d => (d.tasks || []).forEach(t => push(Object.assign({ vrsta: vr, lvl: o.lvl }, t), false)))
      .catch(() => { fails++; })
      .finally(() => { pending--; wake(); gen(); });
  };

  const bankP = e12api('bank/pick', { lids: o.lids, vrsta: o.vrsta, lvl: o.lvl, n: want }).then(d => (d.tasks || []).forEach(t => push({ id: t.id, title: t.title, text: t.body.text, parts: t.body.parts, graf: t.body.graf, lid: t.lid, vrsta: t.vrsta, lvl: t.lvl }, true))).catch(() => {  });
  pending++;
  bankP.finally(() => { pending--; wake(); for (let i = 0; i < 3; i++) gen(); });
  closeStage(true);
  runTasks(cfg);
}

function drillWait(st) {
  $('.in', st).innerHTML = '<section class="task dwait">' + waitHead('E12 is writing the next task', 'checking the result by calculation') + '</section>';
  $('.dwait', st).appendChild(tipsCard((SES && SES.cfg && SES.cfg.lessons) || examLessons()));
  $('.sfoot', st).innerHTML = '';
}

function e12After(fb, q, ok) {
  const box = $('.in', fb), nb = $('[data-n]', fb);
  if (q.bank) {
    e12api('bank/log', { id: q.bank, ok }).catch(() => {  });
    const r = document.createElement('div'); r.className = 'rate';
    r.innerHTML = '<span>Good task?</span><button class="ibtn" data-vote="1" aria-label="Good">' + iv('up', 18) + '</button><button class="ibtn dn" data-vote="-1" aria-label="Slaba">' + iv('up', 18) + '</button>';
    box.insertBefore(r, nb);
    r.onclick = e => { const b = e.target.closest('[data-vote]'); if (!b) return; $$('[data-vote]', r).forEach(x => x.classList.toggle('on', x === b)); e12api('bank/log', { id: q.bank, vote: +b.dataset.vote }).then(() => toast(+b.dataset.vote > 0 ? 'Thanks. This task will be suggested more often.' : 'Thanks. Bad tasks are hidden.')).catch(() => {  }); };
  }
  if (!e12ok()) return;
  SES.wb = SES.wb || {};
  if (!ok) { SES.wb[q.lid] = (SES.wb[q.lid] || 0) + 1; if (q.vrsta) SES.wb['v:' + q.vrsta] = (SES.wb['v:' + q.vrsta] || 0) + 1; SES.wb.all = (SES.wb.all || 0) + 1; }
  const wrongHere = Math.max(SES.wb[q.lid] || 0, q.vrsta ? SES.wb['v:' + q.vrsta] || 0 : 0, (S.help && S.help[q.lid] >= 2 && !ok) ? 2 : 0);
  const ex = document.createElement('button'); ex.className = 'btn wide ' + (ok ? 'ghost' : 'acc') + ' exb';
  ex.innerHTML = iv('spark', 16) + (ok ? ' Show the whole working' : ' Explain it step by step');
  if (!ok || SES.hinted) box.insertBefore(ex, nb);
  ex.onclick = () => openTutor(ctxQ(q), 'explain');
  if (!ok && (wrongHere >= 2 || SES.hinted || q.isRetry)) setTimeout(() => openTutor(ctxQ(q), 'explain', { auto: true }), 450);
}

const TUT = { el: null, ctx: null, hist: [], busy: false, ear: null };
const DESK = () => matchMedia('(min-width: 1100px)').matches;
function ctxQ(q) {
  return { key: 'q:' + (q.key || '') + ':' + (q.seed || 0) + ':' + plain(q.q).slice(0, 40), lid: q.lid, title: 'This task', kind: 'task',
    text: 'TASK: ' + plain(String(q.q).replace(/<span class="stopt">[\s\S]*?<\/em><\/span>/, '').replace(/<figure class="qgraf">[\s\S]*?<\/figure>/, ' (graph) ')) + (q.graf ? '\nGraph (points): ' + JSON.stringify(q.graf.tocke) + ' ' + q.graf.y + '(' + q.graf.x + ')' : '') + (q.o ? '\nOptions: ' + q.o.map(plain).join(' | ') : '') + '\nCorrect result: ' + plain(ansShort(q)) + (q.steps ? '\nReference solution: ' + q.steps.map(plain).join(' ; ') : '') + (q.user ? '\nMy (wrong) answer: ' + q.user : '') };
}
function ctxStep(L, s) { return { key: 's:' + L.id + ':' + s.h, lid: L.id, title: s.h, kind: 'step', text: 'EXPLANATION, station ' + L.title + ', step »' + s.h + '«: ' + plain(s.p).slice(0, 1400) }; }
const TASK_ASK = { explain: 'Explain this task to me step by step.', unclear: 'It is not clear. Explain it differently, more simply.', method: 'Show me another method for the same task.', example: 'Show me a similar, easier example.' };
function fmtX(s) {
  return esc(s).split(/\n+/).map(l => {
    l = l.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const m = l.match(/^\s*(\d+)[.)]\s+(.*)$/); if (m) return '<div class="txs"><span class="mono">' + m[1] + '</span><p>' + m[2] + '</p></div>';
    if (/^\s*[-•*]\s+/.test(l)) return '<p class="txl">' + l.replace(/^\s*[-•*]\s+/, '') + '</p>';
    return l.trim() ? '<p>' + l + '</p>' : '';
  }).join('');
}
function tutorShell() {
  const desk = DESK(), st = STAGE();
  if (TUT.el && TUT.el.isConnected && TUT.el.classList.contains(desk ? 'dock' : 'sheet')) return TUT.el;
  tutorClose(true);
  const el = document.createElement('aside');
  el.className = 'tutor ' + (desk && st ? 'dock' : 'sheet');
  el.innerHTML = '<div class="tuh"><span class="tav">' + tocka('') + '</span><div><b>Dot</b><span class="mono">explains · ' + E12MARK + '</span></div><span class="sp"></span><button class="tvbtn" data-voice aria-label="Pogovor z glasom">' + iv('wave', 16) + '<span>Talk</span></button><button class="ibtn" data-tx aria-label="Close">' + iv('x', 18) + '</button></div><div class="tum"></div>' +
    '<div class="tuc"></div><div class="chatin"><button class="ibtn" data-mic aria-label="Vprašaj z glasom">' + ic('mic', 18) + '</button><textarea rows="1" placeholder="Vprašaj o tej nalogi …"></textarea><button class="ibtn acc" data-send aria-label="Pošlji">' + ic('send', 18) + '</button></div>';
  if (desk && st) { st.appendChild(el); document.body.classList.add('tutoring'); }
  else { const ov = document.createElement('div'); ov.className = 'sheetov tutov'; ov.appendChild(el); document.body.appendChild(ov); ov.onclick = e => { if (e.target === ov) tutorClose(); }; }
  TUT.el = el;
  $('[data-tx]', el).onclick = () => tutorClose();
  const ta = $('textarea', el);
  $('[data-send]', el).onclick = () => { const v = ta.value.trim(); if (!v) return; ta.value = ''; tutorSend('ask', v); };
  ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('[data-send]', el).click(); } };
  $('[data-mic]', el).onclick = () => tutorMic($('[data-mic]', el));
  $('[data-voice]', el).onclick = e => tutorVoice(e.currentTarget);
  return el;
}
function tutorClose(silent) {
  if (TUT.ear) { try { TUT.ear.stop(); } catch (e) {  } TUT.ear = null; }
  if (TUT.dx) { TUT.dx.stop(); TUT.dx = null; }
  if (TUT.el) { const ov = TUT.el.closest('.tutov'); (ov || TUT.el).remove(); }
  TUT.el = null; document.body.classList.remove('tutoring');
  if (!silent) voxStop();
}
function tutorChips(el) {
  const c = TUT.ctx, box = $('.tuc', el);
  const task = c && c.kind === 'task';
  box.innerHTML = (TUT.hist.length ? '<button class="chip" data-k="unclear">Not clear</button>' + (task ? '<button class="chip" data-k="method">Another method</button>' : '') + '<button class="chip" data-k="example">Similar example</button><button class="chip" data-read>' + ic('play', 13) + ' Read aloud</button>'
    : (task ? '<button class="chip acc" data-k="explain">' + iv('spark', 14) + ' Explain step by step</button><button class="chip" data-k="method">Another method</button>' : '<button class="chip acc" data-k="unclear">Not clear</button>') + '<button class="chip" data-k="example">Similar example</button>');
  box.onclick = e => {
    const k = e.target.closest('[data-k]'); if (k) { tutorSend(k.dataset.k); return; }
    if (e.target.closest('[data-read]')) { const last = TUT.hist.filter(m => m.role === 'assistant').slice(-1)[0]; if (last) { voxUnlock(); voxSay(mathSpeak(speakable(last.content, true)).slice(0, 1800)); } }
  };
}

function openTutor(ctx, kind, opt) {
  if (!e12ok()) { openE12Hub(); return; }
  const el = tutorShell();
  if (!TUT.ctx || TUT.ctx.key !== ctx.key) { TUT.ctx = ctx; TUT.hist = []; $('.tum', el).innerHTML = '<div class="tuctx"><span class="lbl">' + esc(ctx.title) + '</span><p>' + esc(ctx.text.replace(/^NALOGA: /, '').split('\nCorrect')[0].slice(0, 260)) + '</p></div>'; }
  tutorChips(el);
  if (kind) tutorSend(kind, null, opt);
}

function tutorIdle(ctx) {
  if (!e12ok() || !DESK() || !STAGE()) return;
  if (TUT.busy) return;
  const el = tutorShell();
  TUT.ctx = ctx; TUT.hist = [];
  $('.tum', el).innerHTML = '<div class="tuidle"><p><b>I am here when you get stuck.</b></p><p>I explain step by step, show another method or a similar example. You can also ask me by voice.</p></div>';
  tutorChips(el);
}
async function tutorSend(kind, text, opt) {
  if (TUT.busy || !TUT.ctx) return;
  const el = TUT.el; if (!el) return;
  TUT.busy = true;
  const c = TUT.ctx, msgs = $('.tum', el);
  const idle = $('.tuidle', msgs); if (idle) idle.remove();
  const label = text || (c.kind === 'step' && kind === 'unclear' && !TUT.hist.length ? 'I do not understand this step.' : TASK_ASK[kind]) || 'Explain.';
  const me = document.createElement('div'); me.className = 'msg me'; me.textContent = (opt && opt.auto ? 'Dot notices you are stuck: ' : '') + label; msgs.appendChild(me);
  const tk = document.createElement('div'); tk.className = 'msg tk tx'; tk.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>'; msgs.appendChild(tk);
  tk.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  const first = !TUT.hist.length;
  const k = kind === 'ask' ? 'ask' : (c.kind === 'step' && kind === 'explain') ? 'unclear' : kind;
  const body = (first ? c.text + '\n\n' : '') + label;
  try {
    let up = null;
    const out = await e12stream({ kind: k, snov: snovOf([c.lid]), history: TUT.hist, text: body }, (x, all) => { if (!up) up = vizStream(tk); up(all, false); });
    if (up) up(out, true);
    TUT.hist.push({ role: 'user', content: body }, { role: 'assistant', content: out });
    S.help = S.help || {}; S.help[c.lid] = (S.help[c.lid] || 0) + 1; save();
  } catch (e) { tk.innerHTML = '<span class="err">' + esc(e.message) + '</span>'; }
  TUT.busy = false;
  tutorChips(el);
}
async function tutorMic(btn) {
  if (TUT.ear) { TUT.ear.stop(); TUT.ear = null; btn.classList.remove('rec'); return; }
  voxUnlock(); btn.classList.add('rec');
  const ear = makeEar({ silence: 1000, onUtterance: async wav => { ear.stop(); TUT.ear = null; btn.classList.remove('rec'); try { const t = await hear(wav); if (t) tutorSend('ask', t); } catch (e) { toast(e.message); } } });
  TUT.ear = ear;
  try { await ear.start(); toast('Listening. Ask your question.'); } catch (e) { TUT.ear = null; btn.classList.remove('rec'); toast('The microphone is not allowed.'); }
}

function fabSync() {
  const old = document.getElementById('tfab'); if (old) old.remove();
  if (!e12ok()) { $$('.tbtn').forEach(x => x.remove()); return; }
  const mk = () => { const b = document.createElement('button'); b.className = 'tbtn'; b.setAttribute('aria-label', 'Dot, E12 Intelligence'); b.innerHTML = '<span class="tav">' + tocka('') + '</span><span class="tfl">Dot</span>'; b.onclick = () => { sfx.tap(); fabMenu(); }; return b; };
  const top = $('#dz-app header.top'); if (top && !$('.tbtn', top)) top.appendChild(mk());
  const sb = STAGE() && $('.sbar', STAGE()); if (sb && !$('.tbtn', sb)) sb.appendChild(mk());
}
function fabMenu() {
  const old = $('.fabm'); if (old) { old.remove(); return; }
  const inTask = STAGE() && SES && SES.q && !SES.finished && $('.task', STAGE());
  const items = [];
  if (inTask) items.push(['task', 'spark', 'Explain this task', 'step by step, another method, an example'], ['tvoice', 'wave', 'Talk about this task', 'by voice, Dot listens all the time'], ['tproc', 'proc', 'Solve with working', 'calculator and a check of every step']);
  else items.push(['talk', 'wave', 'Talk with Dot', 'you speak, Dot listens and answers'], ['proc', 'proc', 'Working with the calculator', 'E12 checks every step']);
  items.push(['eq', 'eq', 'Rearranging equations', 'express the unknown step by step'], ['ask', 'chat', 'Ask Dot', 'with a photo too'], ['oral', 'mic', 'Oral exam', 'by voice, like with a teacher'], ['live', 'eye', 'Live camera', 'you solve on paper, Dot comments'], ['drill', 'bolt', 'Drill', 'choose the kind of practice'], ['test', 'test', 'Practice test', '45 min, strict grading'], ['hub', 'shield', 'All E12 tools', '']);
  const m = document.createElement('div'); m.className = 'fabm';
  m.innerHTML = '<div class="card">' + items.map(x => '<button data-f="' + x[0] + '"><span class="ic">' + (IV[x[1]] ? iv(x[1], 20) : ic(x[1], 20)) + '</span><span><b>' + x[2] + '</b>' + (x[3] ? '<small>' + x[3] + '</small>' : '') + '</span></button>').join('') + '</div>';
  document.body.appendChild(m);
  const close = () => { m.remove(); document.removeEventListener('pointerdown', out, true); };
  const out = e => { if (!m.contains(e.target) && !e.target.closest('.tbtn')) close(); };
  setTimeout(() => document.addEventListener('pointerdown', out, true), 0);
  m.onclick = e => {
    const b = e.target.closest('[data-f]'); if (!b) return; close(); sfx.tap();
    const k = b.dataset.f;
    if (k === 'task') openTutor(ctxQ(SES.q), 'explain');
    else if (k === 'tvoice') { openTutor(ctxQ(SES.q)); const vb = TUT.el && $('[data-voice]', TUT.el); if (vb) tutorVoice(vb); }
    else if (k === 'tproc') openProc({ ctx: ctxQ(SES.q), q: SES.q });
    else if (k === 'talk') openTalk();
    else if (k === 'proc') openProc();
    else if (k === 'eq') openEq();
    else if (k === 'ask') openChat({ kind: 'ask', ids: examLessons() });
    else if (k === 'oral') openOralSetup();
    else if (k === 'live') openLiveSetup();
    else if (k === 'drill') openDrill();
    else if (k === 'test') openTestMaker();
    else openE12Hub();
  };
}

const SLOTS = [
  { k: 'teorija', t: 'Theory', pts: 5, d: 'THEORY: two or three short written parts (a definition with precise technical wording, the unit and symbol of a quantity, the difference between two concepts). The expression and result are null, "odgovor" is the expected answer.', lids: null },
  { k: 'pretvorbe', t: 'Conversions and notation', pts: 4, d: 'CONVERSIONS AND NOTATION: two calculation parts with unit conversions (km/h to m/s, prefixes, scientific notation, area or volume).', lids: 'pretvorbe' },
  { k: 'racun', t: 'Calculation task', pts: 6, d: 'CALCULATION TASK with a story and three parts that build on each other, from easier to harder.', lids: 'besedilne' },
  { k: 'graf', t: 'Graph', pts: 5, d: 'GRAPH TASK: give an x(t) or v(t) graph made of straight segments in the field "graf"; parts: read a value, calculate the slope or area, describe the motion on a segment.', lids: 'grafi' },
  { k: 'odvecni', t: 'Unneeded data', pts: 5, d: 'TASK WITH UNNEEDED DATA: the text contains one value you do not need; two calculation parts.', lids: 'vecstopenjske' },
  { k: 'izziv', t: 'Challenge', pts: 5, d: 'CHALLENGE at the end of the test: a task that connects two stations, two or three parts, the last part hard.', lids: null },
];
const GENMSG = ['Reading your notes', 'Choosing kinds of tasks', 'Setting data to two figures', 'Calculating results', 'Checking by calculation', 'Distributing points'];
function slotLids(sl, sel) {
  const pool = sl.lids ? vajaLids(sl.lids, sel) : sel.slice();
  const sh = pool.slice().sort(() => Math.random() - 0.5);
  return sl.k === 'teorija' ? sh.slice(0, 4) : sl.k === 'izziv' ? sh.slice(0, 2) : sh.slice(0, 3);
}

function plotterSVG() {
  return '<svg class="plot" viewBox="0 0 320 120" aria-hidden="true"><g class="pg"><path d="M20 10v96h290"/></g><path class="pc" d="M20 106 C 80 104, 120 92, 160 70 S 250 16, 310 10"/><circle class="pd" r="5"><animateMotion dur="2.8s" repeatCount="indefinite" path="M20 106 C 80 104, 120 92, 160 70 S 250 16, 310 10"/></circle><g class="pt"><text x="24" y="20">x</text><text x="296" y="100">t</text></g></svg>';
}
function waitHead(title, sub) {
  return '<div class="genh"><div class="plotw">' + plotterSVG() + '</div><div><div class="lbl">' + E12MARK + '</div><h2 class="gtitle">' + esc(title) + '<i></i></h2><p class="genmsg mono" id="genmsg">' + esc(sub || '') + '</p></div></div>';
}
function localTips(lids) {
  const out = [];
  lids.forEach(id => { const L = LESSON[id]; if (!L) return; (L.sheet || []).forEach(r => out.push({ k: 'ZVEZEK', t: '<b>' + r[0] + '</b>: ' + r[1] })); });
  return out.sort(() => Math.random() - 0.5).slice(0, 8);
}
const TIPK = { NASVET: 'Tip', NAPAKA: 'Common mistake', ZANIMIVOST: 'Fun fact', IZZIV: 'Quick challenge', ZVEZEK: 'From the notes' };
function tipsCard(lids) {
  const el = document.createElement('div'); el.className = 'card tips';
  el.innerHTML = '<div class="tiph"><span class="lbl">While you wait</span><span class="tipk mono" id="tipk"></span><span class="sp"></span><button class="ibtn sm" data-tn aria-label="Next">→</button></div><div class="tipb" id="tipb"></div><div class="tipd" id="tipd"></div>';
  let list = localTips(lids), i = 0, timer = null, hold = false;
  const show = () => {
    if (!el.isConnected && i) return;
    const t = list[i % list.length]; if (!t) return;
    const b = $('#tipb', el), k = $('#tipk', el);
    k.textContent = TIPK[t.k] || t.k; k.dataset.k = t.k;
    b.classList.remove('in'); void b.offsetWidth; b.classList.add('in');
    if (t.k === 'IZZIV') { b.innerHTML = '<p>' + esc(t.q) + '</p><button class="chip" data-ans>Show the answer</button><p class="ans" hidden>' + esc(t.a) + '</p>'; hold = true; }
    else { b.innerHTML = '<p>' + (t.k === 'ZVEZEK' ? t.t : esc(t.t)) + '</p>'; hold = false; }
    $('#tipd', el).innerHTML = list.slice(0, 10).map((x, j) => '<i class="' + (j === i % Math.min(10, list.length) ? 'on' : '') + '"></i>').join('');
  };
  const next = () => { i = (i + 1) % Math.max(1, list.length); show(); };
  el.onclick = e => {
    if (e.target.closest('[data-tn]')) { next(); return; }
    if (e.target.closest('[data-ans]')) { const a = $('.ans', el); if (a) { a.hidden = false; e.target.closest('[data-ans]').remove(); setTimeout(() => { hold = false; }, 2500); } }
  };
  timer = setInterval(() => { if (!el.isConnected) { clearInterval(timer); return; } if (!hold) next(); }, 6000);
  E12.cleanup.push(() => clearInterval(timer));
  show();
  if (e12ok()) {
    e12api('talk', { kind: 'tips', snov: snovOf(lids.slice(0, 4)), text: 'Material: ' + lids.slice(0, 4).map(id => LESSON[id] && LESSON[id].title).filter(Boolean).join(', ') })
      .then(d => {
        const got = String(d.text || '').split(/\n+/).map(l => l.trim()).map(l => { const m = l.match(/^(NASVET|NAPAKA|ZANIMIVOST|IZZIV)\s*:\s*(.+)$/i); if (!m) return null; const k = m[1].toUpperCase(); if (k === 'IZZIV') { const [q, a] = m[2].split('||'); return a ? { k, q: q.trim(), a: a.trim() } : null; } return { k, t: m[2].trim() }; }).filter(Boolean);
        if (got.length) { list = got.concat(list.slice(0, 3)); i = 0; show(); }
      }).catch(() => {  });
  }
  return el;
}
function genStage(title, sub, lids) {
  const st = e12Stage('test');
  st.classList.add('aigen');
  st.insertAdjacentHTML('beforeend', '<div class="scanl" aria-hidden="true"></div>');
  $('.in', st).innerHTML = '<section class="genv">' + waitHead(title, sub) + '<div class="gencols"><article class="card testp gensheet" id="gensheet"></article><div class="genside" id="genside"></div></div></section>';
  $('#genside', st).appendChild(tipsCard(lids || examLessons()));
  $('.sfoot', st).innerHTML = '<div class="genbar"><i id="genp"></i></div>';
  return st;
}
async function buildTestLive(sel) {
  const st = genStage('E12 is building your test', 'Reading your notes: ' + sel.slice(0, 3).map(id => LESSON[id].title).join(', '), sel);
  const sheet = $('#gensheet', st), msg = $('#genmsg', st), bar = $('#genp', st);
  sheet.innerHTML = '<div class="tph"><b>Physics practice test</b><span class="mono">45 min · 30 points</span></div>' +
    SLOTS.map((s, i) => '<div class="gslot" id="gs' + i + '" style="--i:' + i + '"><div class="gsh"><span class="gsn mono">' + (i + 1) + '</span><b>' + s.t + '</b><span class="gst mono">writing</span><span class="mono pts">(' + s.pts + ' pts)</span></div><div class="gsk"><i></i><i></i><i></i></div></div>').join('');
  let mi = 0; const tickMsg = setInterval(() => { if (!msg.isConnected) return; mi = (mi + 1) % GENMSG.length; msg.classList.remove('in'); void msg.offsetWidth; msg.textContent = GENMSG[mi] + (mi === 0 ? ': ' + LESSON[sel[Math.floor(Math.random() * sel.length)]].title : ''); msg.classList.add('in'); }, 1900);
  E12.cleanup.push(() => clearInterval(tickMsg));
  const res = new Array(SLOTS.length).fill(null); let done = 0;
  const run = async (s, i, attempt) => {
    const ids = slotLids(s, sel);
    try {
      const d = await e12api('task', { mode: 'test', slot: s.d, pts: s.pts, n: 1, lvl: s.k === 'izziv' ? 4 : 3, lessons: ids.map(id => ({ id, title: LESSON[id].title, snov: lessonSnov(LESSON[id]).slice(0, 1200) })) });
      const t = d.tasks[0]; res[i] = t;
      const el = $('#gs' + i, st); if (!el) return;
      el.classList.add('ready');
      $('.gst', el).textContent = 'checked ✓';
      $('.gsh b', el).textContent = t.title;
      $('.gsk', el).outerHTML = '<div class="gsb"><p>' + esc(t.text) + '</p>' + (t.graf ? grafSVG(t.graf) : '') + '<ol class="ppparts">' + t.parts.map(p => '<li><span class="pl">' + p.l + ')</span><span>' + esc(p.q) + ' <span class="mono pts">(' + (p.pts || 2) + ' pts)</span></span></li>').join('') + '</ol></div>';
      sfx.tap && sfx.tap();
    } catch (e) {
      if (attempt < 1) return run(s, i, attempt + 1);
      const el = $('#gs' + i, st); if (el) { el.classList.add('fail'); $('.gst', el).textContent = 'skipped'; }
    } finally { if (attempt >= 1 || res[i]) { done++; bar.style.width = (done / SLOTS.length * 100) + '%'; } }
  };
  await Promise.all(SLOTS.map((s, i) => run(s, i, 0)));
  clearInterval(tickMsg);
  const ok = res.map((t, i) => t && { t, i }).filter(Boolean);
  if (ok.length < 3) { st.classList.remove('aigen'); toast('E12 could not build the test. Try again.'); openTestMaker(); return; }
  msg.textContent = 'The test is ready'; st.classList.add('aidone');
  const parts = [], blocks = [];
  ok.forEach(({ t }, j) => { const n = j + 1; blocks.push({ n, title: t.title, text: t.text, graf: t.graf, parts: t.parts.map(p => Object.assign({}, p, { l: n + p.l })) }); t.parts.forEach(p => parts.push(Object.assign({}, p, { l: n + p.l, q: n + '. ' + t.title + ': ' + p.q }))); });
  const test = { id: 'test', ai: true, t: Date.now(), lid: sel[0], lvl: 3, title: 'Practice test', src: 'E12 Intelligence · practice test', text: blocks.map(b => b.n + '. ' + b.title + ': ' + b.text + (b.graf ? ' [graph ' + b.graf.y + '(' + b.graf.x + ') through the points ' + JSON.stringify(b.graf.tocke) + ']' : '')).join(' '), parts, blocks, test: true, lessons: sel.slice() };
  S.ai = (S.ai || []).concat([test]).slice(-20); save();
  await new Promise(r => setTimeout(r, reduce ? 0 : 900));
  if (STAGE() !== st) return;
  st.classList.remove('aigen', 'aidone'); $$('.scanl', st).forEach(g => g.remove());
  showTest(test);
}
