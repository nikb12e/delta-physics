/* On paper tasks: solve on paper, photograph, E12 grades the working and marks the errors. */
const PP = { task: null, imgs: [], busy: false };
const CRIT = [['podatki', 'Given data'], ['pretvorbe', 'Conversions'], ['enacbe', 'Equations'], ['vstavljanje', 'Substitution'], ['rezultati', 'Results'], ['enote', 'Units'], ['mesta', 'Two figures'], ['graf', 'Graph']];
const IPP = {
  cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>',
  sheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h7M9 16h5"/></svg>',
  e12: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
};
const E12MARK = '<span class="e12m"><i></i>E12 Intelligence</span>';

function paperTask(tpl, seed) {
  const q = tpl.gen(RNG(seed));
  return Object.assign({ id: tpl.id, seed, lid: tpl.lid, lvl: tpl.lvl, title: tpl.title, src: tpl.src }, q);
}
function lessonSnov(L) {
  return [L.title + ' (' + L.sub + ')', ...L.steps.map(s => s.h + ': ' + plain(s.p)), ...L.sheet.map(r => plain(r[0]) + ': ' + plain(r[1]))].join('\n').slice(0, 1800);
}
function bestPaper(id) { const r = (S.paper || []).filter(x => x.id === id); return r.length ? Math.max(...r.map(x => x.sc)) : null; }

function openPaperList(focusLid) {
  const st = openStage(stageShell('<span class="chip">' + IPP.sheet.replace('<svg', '<svg width="14" height="14"') + ' On paper</span>'));
  $('[data-x]', st).onclick = () => closeStage();
  setRuler(0);
  const mine = (S.ai || []).slice().reverse();
  const groups = LESSONS.map(L => [L, PAPER.filter(p => p.lid === L.id)]).filter(g => g[1].length);
  $('.in', st).innerHTML = '<section class="pp">' +
    '<div class="pph"><div class="lbl">On paper tasks</div><h2>Solve on paper. Take a photo. ' + E12MARK + ' grades it.</h2>' +
    '<p class="note">Write it as in your notebook: given data with units and conversion, the unknown, the equation, substitution with units, the result with a unit to two figures.</p></div>' +
    (!e12ok() ? '<div class="card"><div class="lbl">' + E12MARK + '</div><p class="note">Photo grading and E12 tasks unlock when you add your OpenRouter key in Profile. You can already look at the solutions.</p></div>' + (USER ? waitHTML() : '') : '') +
    (!e12ok() ? '' : '<div class="card ppgen"><div class="lbl">New task ' + E12MARK + '</div><div class="ppsel"><select id="pplid" aria-label="Postaja">' + LESSONS.map(L => '<option value="' + L.id + '"' + (L.id === (focusLid || 'velocity') ? ' selected' : '') + '>' + L.n + ' ' + esc(L.title) + '</option>').join('') + '</select>' +
    '<div class="seg" id="pplvl" role="group" aria-label="Stopnja">' + [2, 3, 4, 5].map(n => '<button class="' + (n === 3 ? 'on' : '') + '" data-lv="' + n + '">' + n + '</button>').join('') + '</div></div>' +
    '<button class="btn acc wide" data-gen>' + IPP.e12.replace('<svg', '<svg width="18" height="18"') + ' Write a task</button><label class="ppx"><input type="checkbox" id="ppextra"> with unneeded data (as in a test)</label><select id="ppctx" aria-label="Context"><option value="">context: usual</option><option>cycling</option><option>skiing</option><option>Formula 1</option><option>motorway and city</option><option>swimming</option></select><p class="tiny">E12 checks every result by calculation before showing it to you.</p></div>') +
    (mine.length ? '<div class="lbl ppg">Your E12 tasks</div><div class="pplist">' + mine.slice(0, 8).map((t, i) => row(t, 'ai', i, LESSON[t.lid])).join('') + '</div>' : '') +
    groups.map(([L, list]) => '<div class="lbl ppg">' + L.n + ' ' + esc(L.title) + '</div><div class="pplist">' + list.map(p => row(p, 'id', p.id, L)).join('') + '</div>').join('') +
    '</section>';
  function row(p, kind, key, L) {
    const b = kind === 'id' ? bestPaper(p.id) : (p.sc === undefined ? null : p.sc);
    return '<button class="pprow" data-' + kind + '="' + key + '"><span class="lic">' + licon(p.lid) + '</span><span class="pt"><b>' + esc(p.title) + '</b><span>' + (kind === 'ai' ? 'E12 · ' + (L ? L.n + ' ' + esc(L.title) : '') : esc(p.src)) + '</span></span>' +
      (b === null ? lvlBars(p.lvl || 3) : '<span class="ppsc ' + (b >= 80 ? 'ok' : b >= 50 ? 'mid' : 'low') + '">' + b + ' %</span>') + '</button>';
  }
  const sec = $('.pp', st);
  bindWait(st);
  let lv = 3;
  sec.onclick = async e => {
    const l = e.target.closest('[data-lv]'); if (l) { lv = +l.dataset.lv; $$('#pplvl button', st).forEach(b => b.classList.toggle('on', b === l)); sfx.tap(); return; }
    const a = e.target.closest('[data-id]'); if (a) { sfx.tap(); openPaper(paperTask(PAPER_BY[a.dataset.id], (Math.random() * 2 ** 31) >>> 0)); return; }
    const m = e.target.closest('[data-ai]'); if (m) { sfx.tap(); openPaper(Object.assign({}, mine[+m.dataset.ai], { ai: true })); return; }
    const g = e.target.closest('[data-gen]'); if (g) { sfx.tap(); genPaper($('#pplid', st).value, lv, g, { extra: $('#ppextra', st).checked, context: $('#ppctx', st).value }); }
  };
}

async function genPaper(lid, lvl, btn, o) {
  o = o || {};
  const L = LESSON[lid]; if (!L || PP.busy) return;
  PP.busy = true; const old = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spin"></span> E12 is writing a task';
  try {
    const avoid = (S.ai || []).filter(t => t.lid === lid).slice(-8).map(t => t.title);
    const d = await e12api('task', { mode: o.extra ? 'extra' : 'list', context: o.context || undefined, lvl, lessons: [{ id: L.id, title: L.title, snov: lessonSnov(L) }], avoid });
    const t = d.tasks[0];
    const task = { id: 'e12', ai: true, t: Date.now(), lid: L.id, lvl, title: t.title, src: 'E12 Intelligence · ' + L.n + ' ' + L.title, text: t.text, parts: t.parts };
    S.ai = (S.ai || []).concat([task]).slice(-20); save();
    sfx.level(); openPaper(task);
  } catch (e) { toast(e.message); btn.disabled = false; btn.innerHTML = old; }
  PP.busy = false;
}

function partsHTML(t) {
  return '<ol class="ppparts">' + t.parts.map(p => '<li><span class="pl">' + p.l + ')</span><span>' + p.q + (p.graph ? ' <span class="chip">graph</span>' : '') + '</span></li>').join('') + '</ol>';
}
function solHTML(t) {
  return '<div class="ppsol">' + t.parts.map(p => '<div class="pps"><span class="pl">' + p.l + ')</span><div>' + (p.sol || []).map(s => '<p>' + s + '</p>').join('') +
    (p.a !== null && p.a !== undefined ? '<p class="ppans">' + n2s(p.a) + (p.unit ? ' ' + esc(p.unit) : '') + '</p>' : '') + '</div></div>').join('') + '</div>';
}
function openPaper(task) {
  PP.task = task; PP.imgs = [];
  const st = STAGE() || openStage(stageShell());
  const L = LESSON[task.lid];
  $('.sbar .meta', st).innerHTML = '<span class="chip">' + IPP.sheet.replace('<svg', '<svg width="14" height="14"') + ' On paper</span>';
  $('[data-x]', st).onclick = () => closeStage();
  setRuler(0.15);
  $('.in', st).innerHTML = '<section class="pp task">' +
    '<div class="qh">' + lvlBars(task.lvl || 3) + '<span class="lbl">' + (L ? L.n + ' ' + esc(L.title) : '') + '</span></div>' +
    '<div class="card ppsheet sheet ticks"><div class="ppsrc">' + (task.ai ? E12MARK : esc(task.src || '')) + '</div><h2>' + esc(task.title) + '</h2><p class="pptext">' + task.text + '</p>' + partsHTML(task) + '</div>' +
    '<details class="card ppstd"><summary><span class="lbl">How to write a solution</span></summary><ol><li><b>Given data</b> with symbol, value and unit, conversion to base units (km/h → m/s, min → s).</li><li><b>The unknown</b>, e.g. <span class="f">' + F('x = ?') + '</span></li><li><b>Equation</b> in general form, rearrange for the unknown if needed.</li><li><b>Substitute</b> the numbers <b>with units</b>.</li><li><b>Result</b> with a unit, to two figures, large numbers as 1.1·10<sup>4</sup> m.</li></ol><p class="tiny">Label every part (a, b, c). Photograph from above, in good light, with the whole sheet in the frame.</p></details>' +
    '<div id="ppshots" class="ppshots"></div>' +
    '<input type="file" id="ppfile" accept="image/*" hidden>' +
    '</section>';
  $('.sbody', st).scrollTop = 0;
  footPaper();
}
function footPaper() {
  const st = STAGE(), foot = $('.sfoot', st);
  const n = PP.imgs.length;
  foot.innerHTML = n
    ? '<button class="btn ghost" data-more style="flex:0 0 auto">' + IPP.plus.replace('<svg', '<svg width="18" height="18"') + ' Page</button><button class="btn acc" data-grade>Grade with E12 <span class="ar">→</span></button>'
    : '<button class="btn ghost" data-sol style="flex:0 0 auto">Solution</button>' + (e12ok() ? '<button class="btn ghost" data-pad style="flex:0 0 auto" aria-label="Piši na zaslon">' + ic('pen', 18) + '</button><button class="btn acc" data-shot>' + IPP.cam.replace('<svg', '<svg width="20" height="20"') + ' Photograph your solution</button>' : '<button class="btn acc" data-wl>Unlock E12</button>');
  const f = $('#ppfile', st);
  const pick = () => {
    if (!e12ok()) { openE12Hub(); return; }
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = '<div class="card pad ticks capm"><h3>' + (PP.imgs.length ? 'Add a page' : 'Photograph your solution') + '</h3><button class="btn acc wide" data-c="cam">' + IPP.cam.replace('<svg', '<svg width="18" height="18"') + ' Camera with a guide</button><button class="btn ghost wide" data-c="file">Photo from gallery</button><button class="btn ghost wide" data-c="pad">' + ic('pen', 18) + ' Write on the screen</button></div>';
    document.body.appendChild(m);
    m.onclick = e => { if (e.target === m) { m.remove(); return; } const b = e.target.closest('[data-c]'); if (!b) return; m.remove();
      const add = url => { PP.imgs.push(url); drawShots(); footPaper(); };
      if (b.dataset.c === 'file') { f.value = ''; f.click(); } else if (b.dataset.c === 'cam') openCam(add); else openPad(add); };
  };
  const on = (s, fn) => { const el = $(s, foot); if (el) el.onclick = fn; };
  on('[data-shot]', pick); on('[data-more]', () => { const mx = PP.task.lab || PP.task.test ? 6 : 3; if (PP.imgs.length >= mx) { toast('At most ' + mx + ' pages.'); return; } pick(); });
  on('[data-sol]', () => ask('Show the solution?', 'You see the solution right away, but E12 will not grade this task afterwards. Try it on paper yourself first.', 'Show', () => showSolution()));
  on('[data-grade]', () => gradeNow());
  on('[data-pad]', () => openPad(url => { PP.imgs.push(url); drawShots(); footPaper(); }));
  on('[data-wl]', () => openE12Hub());
  f.onchange = async () => {
    const file = f.files && f.files[0]; if (!file) return;
    try { const url = await shrink(file); PP.imgs.push(url); sfx.detent(); drawShots(); footPaper(); }
    catch (e) { toast('I cannot open the photo. Try another one.'); }
  };
}
function drawShots() {
  const box = $('#ppshots'); if (!box) return;
  box.innerHTML = PP.imgs.map((u, i) => '<figure class="ppshot"><img src="' + u + '" alt="Page ' + (i + 1) + '"><button class="ibtn" data-del="' + i + '" aria-label="Remove page">' + IC.x + '</button><figcaption class="mono">' + (i + 1) + '/' + PP.imgs.length + '</figcaption></figure>').join('');
  box.onclick = e => { const d = e.target.closest('[data-del]'); if (!d) return; PP.imgs.splice(+d.dataset.del, 1); drawShots(); footPaper(); sfx.tap(); };
  box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
}

async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url; await img.decode();
    const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.84);
  } finally { URL.revokeObjectURL(url); }
}
function showSolution() {
  const st = STAGE(), sec = $('.pp', st);
  if (!$('.ppsolw', sec)) sec.insertAdjacentHTML('beforeend', '<div class="card ppsolw"><div class="lbl">Solution</div>' + solHTML(PP.task) + '</div>');
  $('.ppsolw', sec).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  $('.sfoot', st).innerHTML = '<button class="btn ghost" data-list>List</button><button class="btn acc" data-again>One more <span class="ar">→</span></button>';
  $('[data-list]', st).onclick = () => openPaperList(PP.task.lid);
  $('[data-again]', st).onclick = () => PP.task.ai ? openPaperList(PP.task.lid) : openPaper(paperTask(PAPER_BY[PP.task.id], (Math.random() * 2 ** 31) >>> 0));
}

async function gradeNow() {
  if (PP.busy || !PP.imgs.length) return;
  PP.busy = true;
  const st = STAGE(), t = PP.task;
  setRuler(0.55);
  const wait = document.createElement('div'); wait.className = 'ppwait';
  wait.innerHTML = '<div class="tk">' + tocka('run') + '</div><div class="scan"><img src="' + PP.imgs[0] + '" alt=""><i></i></div><b>' + (t.test ? 'E12 is strictly grading the test (up to 90 s)' : 'E12 is reading your solution') + '</b><span class="mono" id="ppstep">given data</span>';
  $('.pp', st).appendChild(wait); wait.appendChild(tipsCard(t.lessons || [t.lid])); wait.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  $('.sfoot', st).innerHTML = '<button class="btn" disabled>Grading …</button>';
  const steps = ['given data', 'conversions', 'equations', 'substitution', 'units', 'two figures'];
  let k = 0; const tick = setInterval(() => { const el = $('#ppstep'); if (el) el.textContent = steps[++k % steps.length]; sfx.tick && sfx.tick(); }, 1100);
  try {
    const payload = { title: t.title, text: plain(t.text), parts: t.parts.map(p => ({ l: p.l, q: plain(p.q), a: p.a, a2: p.a2, a3: p.a3, unit: p.unit, pts: p.pts, text: p.text ? plain(p.text) : undefined, graph: !!p.graph, sol: (p.sol || []).map(plain) })) };
    const d = await e12api(t.lab ? 'lab' : t.test ? 'test' : 'grade', { task: payload, images: PP.imgs });
    clearInterval(tick); wait.remove();
    record(t, d.result);
    renderGrade(t, d.result);
  } catch (e) {
    clearInterval(tick); wait.remove();  toast(e.message); footPaper(); setRuler(0.15);
  }
  PP.busy = false;
}
function record(t, res) {
  const sc = Math.max(0, Math.min(100, Math.round(res.skupaj || 0)));
  S.paper = (S.paper || []).concat([{ t: Date.now(), id: t.id, s: t.seed || 0, lid: t.lid, sc, ai: t.ai ? t.title : undefined, k: res.kriteriji || undefined, o: t.test ? gradeFrom(sc) : undefined }]).slice(-100);
  if (t.ai) { const m = (S.ai || []).find(x => x.t === t.t); if (m) m.sc = Math.max(m.sc || 0, sc); }
  const p = lp(t.lid); p.n = (p.n || 0) + 1; p.ok = (p.ok || 0) + (sc >= 70 ? 1 : 0); p.last = Date.now();
  if (sc >= 70 && (t.lvl || 3) > (p.best || 1)) p.best = t.lvl || 3;
  const gain = Math.round(sc / 100 * 40 * (0.8 + 0.2 * (t.lvl || 3)));
  addDist(gain); res._gain = gain;
  save();
}
function renderGrade(t, res) {
  const st = STAGE(); setRuler(1);
  const sc = Math.max(0, Math.min(100, Math.round(res.skupaj || 0)));
  const tier = sc >= 85 ? 0 : sc >= 60 ? 1 : sc >= 35 ? 2 : 3;
  const col = tier <= 1 ? 'var(--ok)' : tier === 2 ? 'var(--acc)' : 'var(--bad)';
  tier <= 1 ? sfx.done() : sfx.whoosh();
  const r = 30, C = 2 * Math.PI * r;
  const ringH = '<div class="rg"><svg viewBox="0 0 72 72"><circle cx="36" cy="36" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="6"/><circle class="rgv" cx="36" cy="36" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - sc / 100) + '" transform="rotate(-90 36 36)"/></svg><b>' + sc + '%</b></div>';
  const ST = { pravilno: ['✓', 'y', 'Correct'], delno: ['◐', 'p', 'Partly'], napacno: ['✕', 'n', 'Wrong'], manjka: ['∅', 'n', 'Missing'] };
  const deli = Array.isArray(res.deli) ? res.deli : [];
  const kr = res.kriteriji || {};
  const crit = CRIT.filter(c => kr[c[0]] !== null && kr[c[0]] !== undefined);
  const nap = Array.isArray(res.napake) ? res.napake : [];
  $('.in', st).innerHTML = '<section class="pp">' +
    '<div class="card done ticks sheet ppres"><div class="tk">' + tocka(tier <= 1 ? 'happy' : tier === 3 ? 'sad' : '') + '</div><div class="ppsrc">' + E12MARK + '</div>' +
    '<h2>' + (t.test ? 'Grade ' + gradeFrom(sc) : t.lab ? ['Excellent report', 'Good report', 'Report needs fixes', 'Rework the report'][tier] : ['Excellently written', 'Good, a few fixes', 'Halfway there', 'Start with the notation'][tier]) + '</h2>' +
    '<div class="sumtop">' + ringH + '<div class="dist"><span class="dn">' + String(res.tocke ?? '?') + '<small> / ' + (res.max ?? '?') + ' points</small></span><span class="lbl">+' + (res._gain || 0) + ' m on the path</span></div></div>' +
    (res.berljivo === false ? '<p class="note bad">The solution is hard to read. Take a sharper photo in better light.</p>' : '') +
    (res.povzetek ? '<p class="note">' + esc(res.povzetek) + '</p>' : '') + (t.test && t.used ? '<span class="chip">time ' + mmss(t.used) + (t.used > 2700 ? ' · over' : '') + '</span> ' : '') + (res.stopnja ? '<span class="chip">next level ' + res.stopnja + '</span>' : '') + '</div>' +
    (t.test && t.blocks ? testTable(t, deli) : '') +
    (nap.some(n => n.box) ? '<div class="card"><div class="lbl">Your solution with marks</div><div class="marks">' + PP.imgs.map((u, i) => '<div class="mk"><img src="' + u + '" alt="Page ' + (i + 1) + '">' + nap.map((n, j) => n.box && n.box.p === i ? '<button class="mbox" data-j="' + j + '" data-b="' + [n.box.t, n.box.b, n.box.l, n.box.r].join(',') + '"><i>' + (j + 1) + '</i></button>' : '').join('') + '</div>').join('') + '</div></div>' : '') +
    '<div class="card ppdeli"><div class="lbl">By part</div>' + t.parts.map(p => { const d = deli.find(x => String(x.del || '').toLowerCase().replace(/[^0-9a-z]/g, '') === p.l) || deli.find(x => String(x.del || '').toLowerCase().startsWith(p.l)) || {}; const s = ST[d.status] || ST.manjka;
      return '<div class="ppd ' + s[1] + '"><span class="ic">' + s[0] + '</span><div><b>' + p.l + ') ' + s[2] + (d.dvom ? ' <span class="chip dv" title="The decision model disagrees with the grade">check</span>' : '') + '</b>' + (d.rezultat_dijaka ? '<span class="mono">yours: ' + esc(d.rezultat_dijaka) + '</span>' : '') + (d.komentar ? '<span>' + esc(d.komentar) + '</span>' : '') +
        (p.a !== null && p.a !== undefined ? '<span class="ra">Correct: <b>' + n2s(p.a) + (p.unit ? ' ' + esc(p.unit) : '') + '</b></span>' : '') + '</div><span class="mono pts">' + String(d.tocke ?? 0) + '/' + (d.max ?? (p.a === null ? 2 : 4)) + '</span></div>'; }).join('') + '</div>' +
    (crit.length ? '<div class="card"><div class="lbl">Notation by the notes standard</div><div class="ppcrit">' + crit.map(c => { const v = +kr[c[0]]; return '<span class="pc v' + v + '"><i>' + (v === 2 ? '✓' : v === 1 ? '◐' : '✕') + '</i>' + c[1] + '</span>'; }).join('') + '</div></div>' : '') +
    (nap.length ? '<div class="card ppnap"><div class="lbl">Errors (' + nap.length + ')</div>' + nap.map((n, i) => '<div class="pn" id="pn' + i + '" style="--i:' + i + '"><span class="pnn">' + (i + 1) + '</span><span class="kje mono">' + esc(n.kje || '') + '</span>' + (n.odbitek ? '<span class="chip odb">−' + String(n.odbitek) + ' pts' + (n.pravilo ? ' · ' + esc(n.pravilo) : '') + '</span>' : '') + (n.citat ? '<s>' + esc(n.citat) + '</s>' : '') + '<p>' + esc(n.tezava || '') + '</p>' + (n.popravek ? '<p class="fix">→ ' + esc(n.popravek) + '</p>' : '') + '</div>').join('') + '</div>' : '') +
    (res.nasvet ? '<div class="card pptip"><div class="lbl">For next time</div><p>' + esc(res.nasvet) + '</p></div>' : '') +
    '<details class="card"><summary><span class="lbl">Correct solution</span></summary>' + solHTML(t) + '<button class="btn ghost wide" data-read>' + ic('play', 14) + ' Dot reads the solution</button></details>' +
    (res.prepis ? '<details class="card"><summary><span class="lbl">What E12 read</span></summary><p class="pprep">' + esc(res.prepis) + '</p><div class="ppshots">' + PP.imgs.map(u => '<figure class="ppshot"><img src="' + u + '" alt=""></figure>').join('') + '</div></details>' : '') +
    '</section>';
  $('.sbody', st).scrollTop = 0;
  placeMarks(st);
  const rd = $('[data-read]', st); if (rd) rd.onclick = () => { voxUnlock(); const txt = t.parts.map(p => p.l + ') ' + (p.sol || []).map(plain).join('. ')).join(' '); voxSay(txt.replace(/·/g, ' times ').replace(/\//g, ' divided by ')); $$('.pps', st).forEach((el, i) => { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = 'rise .5s ' + (i * 0.9) + 's both'; }); };
  $('.sfoot', st).innerHTML = '<button class="btn ghost" data-list>List</button><button class="btn acc" data-again>' + (t.test ? 'Nov test' : t.ai ? 'New E12' : 'One more') + ' <span class="ar">→</span></button>';
  $('[data-list]', st).onclick = () => openPaperList(t.lid);
  $('[data-again]', st).onclick = () => t.test ? openTestMaker() : t.lab ? openLab() : t.ai ? genAgain(t) : openPaper(paperTask(PAPER_BY[t.id], (Math.random() * 2 ** 31) >>> 0));
}
function testTable(t, deli) {
  const rows = t.blocks.map(b => {
    let got = 0, mx = 0;
    b.parts.forEach(p => { const d = deli.find(x => String(x.del || '').toLowerCase().replace(/[^0-9a-z]/g, '') === p.l) || {}; const m = ptsOf(p); mx += m; const dm = Number(d.max) || m; got += Math.max(0, Math.min(dm, Number(d.tocke) || 0)) * m / dm; });
    got = Math.round(got * 2) / 2;
    return '<div class="ttr"><span class="mono">' + b.n + '.</span><span class="tn">' + esc(b.title) + '</span><span class="tbar"><i style="width:' + (mx ? got / mx * 100 : 0) + '%"></i></span><b class="mono">' + String(got) + '/' + mx + '</b></div>';
  }).join('');
  return '<div class="card ttab"><div class="lbl">Points per task</div>' + rows + '</div>';
}

function placeMarks(st) {
  $$('.mk', st).forEach(mk => {
    const img = $('img', mk);
    const go = () => $$('.mbox', mk).forEach(b => {
      let [t, bo, l, r] = b.dataset.b.split(',').map(Number);
      if (Math.max(t, bo, l, r) > 1.5) { const W = img.naturalWidth || 1, H = img.naturalHeight || 1; t /= H; bo /= H; l /= W; r /= W; }
      const pad = 0.012;
      Object.assign(b.style, { top: (Math.max(0, t - pad) * 100) + '%', left: (Math.max(0, l - pad) * 100) + '%', height: ((Math.min(1, bo + pad) - Math.max(0, t - pad)) * 100) + '%', width: ((Math.min(1, r + pad) - Math.max(0, l - pad)) * 100) + '%' });
      b.onclick = () => { const n = $('#pn' + b.dataset.j, st); if (n) { n.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); n.classList.remove('flash'); void n.offsetWidth; n.classList.add('flash'); } };
    });
    img.complete ? go() : img.addEventListener('load', go, { once: true });
  });
}
function genAgain(t) { openPaperList(t.lid); const b = $('[data-gen]'); if (b) genPaper(t.lid, t.lvl || 3, b); }

async function startE12Practice(btn) {
  if (!btn) { openDrill(); return; }
  if (PP.busy) return;
  if (!e12ok()) { openE12Hub(); return; }
  if ((S.bank || []).length >= 3) { const tasks = S.bank.splice(0, 5); save(); runQueue(tasks, tasks[0].lid); setTimeout(fillBank, 3000); return; }
  if (!btn) { toast('E12 is writing tasks …'); try { const ids = examLessons().slice(-3); const d = await e12api('task', { mode: 'num', n: 5, lvl: 3, lessons: ids.map(id => ({ id, title: LESSON[id].title, snov: lessonSnov(LESSON[id]) })) }); runQueue(d.tasks, ids[0]); } catch (e) { toast(e.message); } return; }
  const cand = LESSONS.filter(l => lp(l.id).exp || lp(l.id).n);
  const pool = (cand.length ? cand : LESSONS.slice(0, 4)).map(l => { const a = lessonAcc(l.id); return [l, a === null ? 0.5 : a]; }).sort((p, q) => p[1] - q[1]).slice(0, 3).map(x => x[0]);
  const lvl = Math.round(pool.reduce((s, l) => s + (lp(l.id).lvl || 2), 0) / pool.length) || 2;
  PP.busy = true; const old = btn.innerHTML; btn.classList.add('busy'); $('p', btn).textContent = 'E12 is writing tasks …';
  try {
    const d = await e12api('task', { kind: 'num', n: 5, lvl: Math.max(2, Math.min(5, lvl)), lessons: pool.map(l => ({ id: l.id, title: l.title, snov: lessonSnov(l) })) });
    const queue = d.tasks.map((t, i) => { const p = t.parts[0];
      return { t: 'num', ai: true, q: t.text + ' ' + p.q, a: p.a, unit: p.unit, tol: 0.03, steps: p.sol.length ? p.sol : undefined, given: undefined, lid: LESSON[t.lid] ? t.lid : pool[0].id, tid: 'e12', lvl: Math.max(2, Math.min(5, lvl)), seed: i, key: (LESSON[t.lid] ? t.lid : pool[0].id) + ':e12' }; });
    PP.busy = false; btn.classList.remove('busy'); btn.innerHTML = old;
    runTasks({ mode: 'e12', lessons: pool.map(l => l.id), queue, total: queue.length });
  } catch (e) { PP.busy = false; btn.classList.remove('busy'); btn.innerHTML = old; toast(e.message); }
}
