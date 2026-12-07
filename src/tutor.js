/* E12 in the app: Dot (chat, hints, voice), oral exam, live camera, practice test, tools hub. */
const E12 = { st: null, voice: 'river', cleanup: [], bankBusy: false };
const e12ok = () => !!(E12.st && E12.st.access);
const IE = {
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
  bug: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M9 11h4"/></svg>',
  photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h3l2-3h6l2 3h3v12H4z"/><path d="M9 13l2 2 4-4"/></svg>',
  lab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3v6L4 19h16L15 9V3"/><path d="M8 3h8M7 15h10"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',
  gauge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-6"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M13 2L5 14h6l-1 8 8-12h-6z"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16z"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>',
};
const ic = (k, s) => (IE[k] || IPP[k] || '').replace('<svg', '<svg width="' + (s || 22) + '" height="' + (s || 22) + '"');

async function e12api(path, body, opt) {
  if (!AI.key()) throw new Error('Add your own OpenRouter API key in Profile to unlock E12.');
  let r;
  try { r = await AI.route(path, body || {}, opt && opt.signal); }
  catch (e) { if (e && e.name === 'AbortError') throw e; throw new Error('No connection to OpenRouter. Check your internet and key.'); }
  if (opt && opt.raw) { if (!r.ok) { let d = null; try { d = await r.json(); } catch (e) {  } const er = new Error((d && d.error) || 'E12 is not answering (' + r.status + ').'); er.why = d && d.why; throw er; } return r; }
  let d = null; try { d = await r.json(); } catch (e) {  }
  if (!r.ok || !d || d.error) { const er = new Error((d && d.error) || 'E12 is not answering right now (' + r.status + ').'); er.why = d && d.why; throw er; }
  return d;
}
async function e12refresh() {
  E12.st = AI.key() ? { ok: true, access: true, status: 'approved' } : null;
  E12.voice = (S.pref && S.pref.voice) || 'river';
}
function e12cleanup() { E12.cleanup.splice(0).forEach(f => { try { f(); } catch (e) {  } }); }

async function e12stream(body, onText, signal) {
  const r = await e12api('talk', Object.assign({}, body, { stream: true }), { raw: true, signal });
  const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', all = '';
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line.startsWith('data:')) continue;
      const p = line.slice(5).trim(); if (p === '[DONE]') continue;
      try { const j = JSON.parse(p); const c = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content; if (c) { all += c; onText(c, all); } } catch (e) {  }
    }
  }
  return all;
}

const VOX = { q: [], playing: false, el: null, stopped: false, onIdle: null };
function voxUnlock() { if (!VOX.el) { VOX.el = new Audio(); VOX.el.playsInline = true; } try { VOX.el.src = 'data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQxAADB8AhSmxhIIEVCSiJrDCQBTcu3UrAIwUdkRgQbFAZC1CQEwTJ9mjRvBA4UOLD8nKVOWfh+UlK3z/177OXrfOdKl7pyn3Xf//WreyTRUoAWgBgkOAGbZHBgG1OF6zM82DWbZaUmMBptgQhGjsyYqc9ae9XFz280948NMBWInljyzsNRFLPWdnZGWrddDsjK1unuSrVN9jJsK8KuQtQCtMBjCEtImISdNKJOopIpBFpNSMbIHCSRpRR5iakjTiyzLhchUUBwCgyKiweBv/7UsQbg8isVNoMPMjAAAA0gAAABEVFGmgqK////9bP/6XCykxBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq'; VOX.el.play().catch(() => {  }); } catch (e) {  } }
function voxSay(text) { const t = String(text || '').trim(); if (!t) return; VOX.stopped = false; VOX.q.push(voxFetch(t)); voxPump(); }
function voxFetch(text) { return e12api('tts', { text, voice: E12.voice }, { raw: true }).then(r => r.blob()).then(async b => { let env = null; try { env = await voxEnv(b); } catch (e) {  } return { url: URL.createObjectURL(b), env, text }; }).catch(() => null); }

async function voxEnv(blob) {
  if (!VOX.dctx) VOX.dctx = new (window.AudioContext || window.webkitAudioContext)();
  const buf = await new Promise((res, rej) => { blob.arrayBuffer().then(ab => { const p = VOX.dctx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); }, rej); });
  const ch = buf.getChannelData(0), w = Math.max(1, Math.round(buf.sampleRate * 0.02)), n = Math.ceil(ch.length / w), env = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; const a = i * w, b = Math.min(ch.length, a + w); for (let j = a; j < b; j++) s += ch[j] * ch[j]; env[i] = Math.sqrt(s / Math.max(1, b - a)); }
  return env;
}

function voxEcho() {
  const now = performance.now();
  if (VOX.playing && VOX.cur && VOX.cur.env && VOX.el && !VOX.el.paused) {
    const i = Math.floor(VOX.el.currentTime / 0.02), e = VOX.cur.env; let m = 0;
    for (let k = i - 4; k <= i + 4; k++) if (k >= 0 && k < e.length && e[k] > m) m = e[k];
    VOX.lastLv = m; VOX.lastT = now; return m;
  }
  if (VOX.playing) return 0.2;
  const dt = now - (VOX.lastEnd || 0); return dt < 400 ? (VOX.lastLv || 0.1) * Math.exp(-dt / 150) : 0;
}
async function voxPump() {
  if (VOX.playing) return;
  const next = VOX.q.shift();
  if (!next) { if (VOX.onIdle) VOX.onIdle(); return; }
  VOX.playing = true;
  const it = await next;
  if (!it || VOX.stopped) { VOX.playing = false; if (it) URL.revokeObjectURL(it.url); voxPump(); return; }
  if (!VOX.el) VOX.el = new Audio();
  VOX.el.src = it.url; VOX.cur = it; VOX.said = (VOX.said || []).filter(x => Date.now() - x.t < 30000).concat([{ text: it.text, t: Date.now() }]);
  const done = () => { URL.revokeObjectURL(it.url); VOX.playing = false; VOX.cur = null; VOX.lastEnd = performance.now(); voxPump(); };
  VOX.el.onended = done; VOX.el.onerror = done;
  VOX.el.play().catch(done);
}
function voxStop() { VOX.stopped = true; VOX.q.length = 0; if (VOX.el) { try { VOX.el.pause(); } catch (e) {  } } if (VOX.playing) VOX.lastEnd = performance.now(); VOX.playing = false; VOX.cur = null; }
const voxBusy = () => VOX.playing || VOX.q.length > 0;

function makeEar(opts) {
  const ear = { on: false, ctx: null, stream: null, node: null, src: null, rec: [], pre: [], speaking: false, last: 0, floor: 0.01, level: 0, paused: false, eg: 0.5, hot: 0 };
  ear.start = async () => {
    ear.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    ear.ctx = new (window.AudioContext || window.webkitAudioContext)();
    ear.src = ear.ctx.createMediaStreamSource(ear.stream);
    ear.node = ear.ctx.createScriptProcessor(opts.frame || 4096, 1, 1);
    ear.src.connect(ear.node); ear.node.connect(ear.ctx.destination);
    ear.on = true;
    ear.node.onaudioprocess = ev => {
      if (!ear.on) return;
      const x = ev.inputBuffer.getChannelData(0); let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i];
      const rms = Math.sqrt(s / x.length); ear.level = rms;
      const chunk = new Float32Array(x);
      if (!ear.speaking) { ear.floor = ear.floor * 0.97 + Math.min(rms, 0.05) * 0.03; }
      let thr = Math.max(opts.min || 0.018, ear.floor * 3.2);
      const now = performance.now();
      if (ear.paused) { ear.pre = []; ear.hot = 0; return; }

      const echo = opts.echo ? opts.echo() : 0;
      if (echo > 0.004) {
        if (!ear.speaking && rms < thr * 4) ear.eg = Math.min(2.5, Math.max(0.03, ear.eg * 0.92 + (rms / echo) * 0.08));
        thr = Math.max(thr * 1.7, ear.eg * echo * 2.4 + thr);
      }
      ear.lvlN = rms / thr;
      if (rms > thr) {
        ear.hot = (ear.hot || 0) + 1;
        if (!ear.speaking && ear.hot >= (echo > 0.004 ? 3 : 1)) { ear.speaking = true; ear.rec = ear.pre.slice(-4); if (opts.onStart) opts.onStart(echo > 0.004); }
        if (ear.speaking) ear.last = now;
      } else ear.hot = 0;
      if (ear.speaking) {
        ear.rec.push(chunk);
        if (now - ear.last > (opts.silence || 1100)) {
          ear.speaking = false;
          const pcm = ear.rec; ear.rec = [];
          const dur = pcm.length * (opts.frame || 4096) / ear.ctx.sampleRate;
          if (dur > 0.6 && opts.onUtterance) opts.onUtterance(toWav(pcm, ear.ctx.sampleRate));
        }
      } else { ear.pre.push(chunk); if (ear.pre.length > 6) ear.pre.shift(); }
    };
  };
  ear.stop = () => { ear.on = false; try { ear.node && ear.node.disconnect(); ear.src && ear.src.disconnect(); } catch (e) {  } if (ear.stream) ear.stream.getTracks().forEach(t => t.stop()); if (ear.ctx) ear.ctx.close().catch(() => {  }); };
  return ear;
}
function toWav(chunks, rate) {
  const len = chunks.reduce((s, c) => s + c.length, 0), all = new Float32Array(len); let o = 0; chunks.forEach(c => { all.set(c, o); o += c.length; });
  const k = rate / 16000, n = Math.floor(len / k), pcm = new Int16Array(n);
  for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, all[Math.floor(i * k)])); pcm[i] = v < 0 ? v * 0x8000 : v * 0x7fff; }
  const buf = new ArrayBuffer(44 + n * 2), dv = new DataView(buf);
  const w = (p, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(p + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, 16000, true); dv.setUint32(28, 32000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
  new Int16Array(buf, 44).set(pcm);
  return buf;
}
const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
async function hear(wav) { const d = await e12api('stt', { audio: b64(wav), format: 'wav' }); return d.text || ''; }

function snovOf(ids) { return ids.map(id => LESSON[id]).filter(Boolean).map(L => '[' + L.id + '] ' + lessonSnov(L)).join('\n\n').slice(0, 5000); }
function examLessons() { const d = LESSONS.filter(l => lp(l.id).exp || lp(l.id).n); return (d.length ? d : LESSONS).map(l => l.id); }
function pickerHTML(sel) {
  return '<div class="lpick" id="lpick">' + LESSONS.map(L => '<button class="lchip ' + (sel.includes(L.id) ? 'on' : '') + '" data-lid="' + L.id + '"><span class="mono">' + L.n + '</span>' + esc(L.title) + '</button>').join('') + '</div>';
}
function bindPicker(root, sel) { $('#lpick', root).onclick = e => { const b = e.target.closest('[data-lid]'); if (!b) return; const id = b.dataset.lid; const i = sel.indexOf(id); if (i >= 0) { if (sel.length > 1) sel.splice(i, 1); } else sel.push(id); b.classList.toggle('on', sel.includes(id)); sfx.tap(); }; }
function busyBtn(btn, label) { const old = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spin"></span> ' + label; return () => { btn.disabled = false; btn.innerHTML = old; }; }
function e12Stage(title, ruler) {
  const st = openStage(stageShell('<span class="chip">' + E12MARK + '</span>'));
  $('[data-x]', st).onclick = () => { e12cleanup(); voxStop(); closeStage(); };
  setRuler(ruler || 0);
  return st;
}

const HUB = [
  ['talk', 'wave', 'Talk with Dot', 'You speak, Dot listens all the time and answers with voice, graphs and equations.'],
  ['proc', 'proc', 'Working with the calculator', 'You write the working as in your notebook, the calculator works it out as you go, E12 checks every step.'],
  ['eq', 'eq', 'Rearranging equations', 'You express the unknown step by step, and every line is checked as you go.'],
  ['oral', 'mic', 'Oral exam', 'Dot asks aloud, you answer. Strict grading of your wording.'],
  ['live', 'eye', 'Live camera', 'You solve on paper, E12 watches and comments as you go.'],
  ['ask', 'chat', 'Ask Dot', 'Answers from your notes and textbook, about a photo too.'],
  ['paper', 'sheet', 'On paper', 'Solve on paper, take a photo, E12 grades and circles the errors.'],
  ['test', 'test', 'Practice test', '45 minutes, 30 points, very strict grading with marks.'],
  ['mist', 'target', 'Tasks from mistakes', 'New tasks that target exactly your mistakes.'],
  ['bug', 'bug', 'Find the mistake', 'A classmate\'s solution with a hidden mistake.'],
  ['photo', 'photo', 'Photograph a task', 'A textbook task becomes a task in Delta.'],
  ['lab', 'lab', 'Lab report', 'Review of the table, graph, errors and answers.'],
  ['last', 'clock', 'Last 10 minutes', 'Five things you get wrong most often.'],
  ['ready', 'gauge', 'Readiness', 'By topic, writing profile, what to review today.'],
  ['prac', 'bolt', 'Drill', 'Choose the kind of practice: conversions, word problems, graphs, rearranging ...'],
];
function openE12Hub() {
  const st = e12Stage('E12');
  const ok = e12ok(), s = E12.st || {};
  $('.in', st).innerHTML = '<section class="pp e12hub">' +
    '<div class="pph"><div class="lbl">E12 Intelligence</div><h2>Your physics tutor that <em>sees</em>, <em>hears</em> and <em>speaks</em>.</h2></div>' +
    (ok ? '<div class="hubgrid">' + HUB.map((h, i) => '<button class="hubt" data-h="' + h[0] + '" style="--i:' + i + '"><span class="ic">' + (IV[h[1]] ? iv(h[1], 22) : ic(h[1], 22)) + '</span><b>' + h[2] + '</b><span>' + h[3] + '</span></button>').join('') + '</div>' +
      '<p class="tiny">Runs on your OpenRouter key: ' + esc(AI.modelsLine()) + '.</p>'
      : waitHTML()) + '</section>';
  if (!ok) { bindWait(st); return; }
  $('.hubgrid', st).onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; sfx.tap(); HUBGO[b.dataset.h](); };
}
const HUBGO = {
  talk: () => openTalk(), proc: () => openProc(), eq: () => openEq(),
  oral: () => openOralSetup(), live: () => openLiveSetup(), ask: () => openChat({ kind: 'ask', ids: examLessons() }), paper: () => openPaperList(),
  test: () => openTestMaker(), mist: () => startMistakes(), bug: () => openBug(), photo: () => openPhotoTask(), lab: () => openLab(),
  last: () => openLast10(), ready: () => openReady(), prac: () => openDrill(),
};

function waitHTML() {
  return '<div class="card waitc"><div class="wfeat">' + HUB.slice(0, 6).map(h => '<span>' + ic(h[1], 18) + h[2] + '</span>').join('') + '</div><b>Connect your OpenRouter key</b><p class="note">E12 runs on your own OpenRouter account. The key stays only in this browser and goes straight to openrouter.ai. Create a key at openrouter.ai/keys.</p>' +
    '<input id="aikey" type="password" autocomplete="off" spellcheck="false" placeholder="sk-or-v1-..."><button class="btn acc wide" data-wait>Save key</button></div>';
}
function bindWait(root) {
  const b = $('[data-wait]', root); if (!b) return;
  b.onclick = () => {
    const k = ($('#aikey', root) || {}).value || '';
    if (!/^sk-or-/.test(k.trim())) { toast('That is not an OpenRouter key (it starts with sk-or-).'); return; }
    AI.setKey(k.trim()); e12refresh(); sfx.level(); toast('Key saved.'); openE12Hub();
  };
}

function e12ProfileCard() {
  const s = E12.st || {};
  const used = (S.paper || []).length, voices = [['river', 'River'], ['jessica', 'Jessica'], ['brian', 'Brian'], ['daniel', 'Daniel'], ['lily', 'Lily'], ['eric', 'Eric']];
  return '<div class="card e12card" style="margin-top:14px"><div class="row2"><span class="ic">' + ic('shield', 20) + '</span><div><b>E12 Intelligence</b><span class="muted">' + (s.access ? 'OpenRouter key connected' : 'no key') + ' · ' + used + ' paper grades</span></div></div>' +
    (s.access ? '<div class="set"><div><b>Dot\'s voice</b></div><span class="sp"></span><select id="vsel">' + voices.map(v => '<option value="' + v[0] + '"' + (E12.voice === v[0] ? ' selected' : '') + '>' + v[1] + '</option>').join('') + '</select><button class="btn sm ghost" id="vtry">Listen</button></div><div class="set"><div><b>OpenRouter key</b></div><span class="sp"></span><button class="btn sm ghost" id="aiout">Remove</button></div>'
      : '<div class="set"><div><b>OpenRouter key</b></div><span class="sp"></span><button class="btn sm acc" id="aiin">Add</button></div>') +
    '</div>';
}
function bindE12Profile() {
  const v = $('#vsel'); if (v) v.onchange = () => { E12.voice = v.value; S.pref.voice = v.value; save(); };
  const t = $('#vtry'); if (t) t.onclick = () => { voxUnlock(); voxSay('Hi, I am Dot. I will ask you about velocity and acceleration.'); };
  const o = $('#aiout'); if (o) o.onclick = () => { AI.setKey(''); e12refresh(); toast('Key removed.'); go('profil'); };
  const i = $('#aiin'); if (i) i.onclick = () => openE12Hub();
}

function openChat(o) {
  const st = e12Stage('chat');
  const hist = []; let img = null;
  const titles = { ask: 'Ask Dot', again: 'Explain differently', image: 'Explain the picture' };
  $('.in', st).innerHTML = '<section class="pp chatw"><div class="pph"><div class="lbl">' + titles[o.kind || 'ask'] + '</div>' + (o.ids && o.ids.length < 4 ? '<p class="note">' + o.ids.map(id => LESSON[id].n + ' ' + esc(LESSON[id].title)).join(', ') + '</p>' : '<p class="note">Answers from your notes and textbook.</p>') + '<button class="btn ghost tvgo" data-tv>' + iv('wave', 16) + ' Talk by voice</button></div><div class="msgs" id="msgs"></div></section>';
  $('.sfoot', st).innerHTML = '<div class="chatin"><button class="ibtn" data-img aria-label="Dodaj fotografijo">' + ic('photo', 20) + '</button><textarea id="ctext" rows="1" placeholder="Vprašaj karkoli o snovi …"></textarea><button class="ibtn acc" data-send aria-label="Pošlji">' + ic('send', 20) + '</button><input type="file" accept="image/*" id="cfile" hidden></div>';
  const msgs = $('#msgs', st), ta = $('#ctext', st);
  const add = (role, html) => { const d = document.createElement('div'); d.className = 'msg ' + role; d.innerHTML = html; msgs.appendChild(d); d.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'end' }); return d; };
  const send = async (text, kind) => {
    if (!text && !img) return;
    add('me', (img ? '<img src="' + img + '" alt="">' : '') + esc(text || ''));
    const think = add('tk', '<span class="dots"><i></i><i></i><i></i></span>');
    const images = img ? [img] : []; img = null; $('[data-img]', st).classList.remove('on');
    try {
      let out = '';
      let up = null;
      out = await e12stream({ kind: kind || (images.length ? 'image' : o.kind || 'ask'), snov: snovOf(o.ids || examLessons()), history: hist, text, images }, (c, all) => { out = all; if (!up) { think.classList.add('tx'); up = vizStream(think); } up(all, false); });
      if (up) up(out, true);
      hist.push({ role: 'user', content: text || '(photo)' }, { role: 'assistant', content: out });
      think.insertAdjacentHTML('beforeend', '<button class="say" aria-label="Preberi na glas">' + ic('play', 14) + '</button>');
      $('.say', think).onclick = () => { voxUnlock(); voxSay(mathSpeak(speakable(out, true)).replace(/\([^)]*\)\s*$/, '')); };
    } catch (e) { think.innerHTML = '<span class="err">' + esc(e.message) + '</span>'; }
  };
  $('[data-send]', st).onclick = () => { const t = ta.value.trim(); ta.value = ''; send(t); };
  $('[data-tv]', st).onclick = () => openTalk({ ids: o.ids });
  ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('[data-send]', st).click(); } };
  $('[data-img]', st).onclick = () => $('#cfile', st).click();
  $('#cfile', st).onchange = async e => { const f = e.target.files[0]; if (!f) return; img = await shrink(f); $('[data-img]', st).classList.add('on'); toast('Photo added.'); };
  if (o.seed) send(o.seed, o.kind);
}
function fmtChat(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }

function e12StepTools(st, L, s) {
  if (!e12ok()) return;
  const box = $('.step', st); if (!box) return;
  box.insertAdjacentHTML('beforeend', '<div class="e12tools"><button class="chip acc" data-again>Not clear</button><button class="chip" data-ex>Similar example</button><button class="chip" data-askt>' + ic('chat', 14) + ' Ask Dot</button></div>');
  $('[data-again]', box).onclick = () => openTutor(ctxStep(L, s), 'unclear');
  $('[data-ex]', box).onclick = () => openTutor(ctxStep(L, s), 'example');
  $('[data-askt]', box).onclick = () => openTutor(ctxStep(L, s));
  tutorIdle(ctxStep(L, s));
}

function openChatOver(o) {
  const d = document.createElement('div'); d.className = 'sheetov';
  d.innerHTML = '<div class="card shc"><div class="shh"><span class="lbl">' + (o.kind === 'again' ? 'Explain differently' : 'Ask Dot') + '</span>' + E12MARK + '<button class="ibtn" data-cx aria-label="Zapri">' + IC.x + '</button></div><div class="msgs"></div><div class="chatin"><textarea rows="1" placeholder="Vprašaj o tej snovi …"></textarea><button class="ibtn acc" data-send aria-label="Pošlji">' + ic('send', 20) + '</button></div></div>';
  document.body.appendChild(d);
  const msgs = $('.msgs', d), ta = $('textarea', d), hist = [];
  d.onclick = e => { if (e.target === d || e.target.closest('[data-cx]')) d.remove(); };
  const send = async (text, kind) => {
    const m = document.createElement('div'); m.className = 'msg me'; m.textContent = kind === 'again' ? 'Explain it to me differently.' : text; msgs.appendChild(m);
    const t = document.createElement('div'); t.className = 'msg tk'; t.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>'; msgs.appendChild(t);
    try { const out = await e12stream({ kind: kind || 'ask', snov: snovOf(o.ids), history: hist, text }, (c, all) => { t.innerHTML = fmtChat(all); msgs.scrollTop = msgs.scrollHeight; }); hist.push({ role: 'user', content: text }, { role: 'assistant', content: out }); }
    catch (e) { t.innerHTML = '<span class="err">' + esc(e.message) + '</span>'; }
  };
  $('[data-send]', d).onclick = () => { const v = ta.value.trim(); if (!v) return; ta.value = ''; send(v); };
  ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('[data-send]', d).click(); } };
  if (o.seed) send(o.seed, o.kind);
}

function e12HintBtn(foot, q) {
  if (!e12ok()) return;
  const b = document.createElement('button'); b.className = 'btn ghost e12h sec'; b.style.flex = '0 0 auto'; b.setAttribute('aria-label', 'Hint'); b.innerHTML = ic('bolt', 16) + '<span class="bl">Hint</span>';
  foot.insertBefore(b, foot.firstChild);
  let lv = 0;
  b.onclick = async () => {
    if (lv >= 3) return; lv++; SES.hinted = true;
    const done = busyBtn(b, '');
    try {
      const d = await e12api('talk', { kind: 'hint', text: 'Hint level: ' + lv + '. Task: ' + plain(q.q) + (q.o ? ' Options: ' + q.o.map(plain).join(' | ') : '') + (q.steps ? ' (Solution for your orientation, do NOT reveal the result: ' + q.steps.map(plain).join(' ; ') + ')' : ''), snov: snovOf([q.lid]) });
      const g = $('#gv', STAGE()) || $('.task', STAGE());
      g.insertAdjacentHTML('beforeend', '<div class="hintb"><span class="lbl">Hint ' + lv + ' ' + E12MARK + '</span><p>' + esc(d.text) + '</p>' + (lv >= 2 ? '<button class="chip acc" data-full>' + iv('spark', 14) + ' Still stuck: explain step by step</button>' : '') + '</div>');
      const fl = $$('[data-full]', g).pop(); if (fl) fl.onclick = () => openTutor(ctxQ(q), 'explain');
      if (DESK() && TUT.el) { TUT.ctx = ctxQ(q); }
      done(); b.innerHTML = ic('bolt', 16) + (lv < 3 ? ' Hint ' + (lv + 1) : ' No more hints'); if (lv >= 3) b.disabled = true;
    } catch (e) { done(); lv--; toast(e.message); }
  };
}
function e12WhyBtn(fb, q) {
  if (!e12ok() || q.ai) return;
  const sol = $('.sol', fb) || $('.in', fb);
  const b = document.createElement('button'); b.className = 'btn ghost wide whyb'; b.innerHTML = ic('chat', 16) + ' Why did I miss it?';
  sol.appendChild(b);
  b.onclick = async () => {
    const done = busyBtn(b, 'E12 is reviewing your answer');
    try {
      const d = await e12api('talk', { kind: 'why', text: 'Task: ' + plain(q.q) + '\nCorrect answer: ' + plain(ansShort(q)) + '\nMy answer: ' + (q.user || '?') + (q.steps ? '\nSolution: ' + q.steps.map(plain).join(' ; ') : ''), q: plain(q.q), right: plain(ansShort(q)), given: q.user || '', snov: snovOf([q.lid]) });
      const CAT = { pretvorba: 'unit conversion', enacba: 'equation', racun: 'calculation', predznak: 'sign', enota: 'unit', zaokrozevanje: 'rounding', drugo: 'other' };
      b.outerHTML = '<div class="hintb"><span class="lbl">' + (d.cat ? 'Kind of mistake: ' + CAT[d.cat.vrsta] : 'Why') + ' ' + E12MARK + '</span><p>' + esc(d.text) + '</p></div>';
      if (d.cat) { S.mist = S.mist || {}; S.mist[d.cat.vrsta] = (S.mist[d.cat.vrsta] || 0) + 1; save(); }
    } catch (e) { done(); toast(e.message); }
  };
}

function openOralSetup() {
  const st = e12Stage('oral'); const sel = examLessons().slice(-4);
  $('.in', st).innerHTML = '<section class="pp"><div class="pph"><div class="lbl">Oral exam</div><h2>Dot asks, you answer aloud.</h2><p class="note">Five to seven questions. As strict as a teacher: content and correct technical wording. You can interrupt her while she speaks.</p></div>' +
    '<div class="card"><div class="lbl">Material</div>' + pickerHTML(sel) + '</div></section>';
  bindPicker(st, sel);
  $('.sfoot', st).innerHTML = '<button class="btn acc" data-go>' + ic('mic', 18) + ' Start the exam</button>';
  $('[data-go]', st).onclick = () => { voxUnlock(); openOral(sel.slice()); };
}
function openOral(ids) {
  const st = e12Stage('oral', 0.05);
  const hist = []; let ear = null, thinking = false, ended = false, qn = 0;
  $('.in', st).innerHTML = '<section class="oral"><div class="orb" id="orb"><div class="tk">' + tocka('') + '</div><i class="ring r1"></i><i class="ring r2"></i></div><div class="ost mono" id="ost">preparing a question</div><div class="otr" id="otr"></div></section>';
  $('.sfoot', st).innerHTML = '<button class="btn ghost" data-type style="flex:0 0 auto">' + ic('chat', 16) + '</button><button class="btn ghost" data-mute style="flex:0 0 auto">' + ic('mic', 16) + '</button><button class="btn acc" data-end>Finish and grade</button>';
  const orb = $('#orb', st), ost = $('#ost', st), otr = $('#otr', st);
  const line = (who, text) => { const d = document.createElement('div'); d.className = 'ol ' + who; d.innerHTML = '<span class="mono">' + (who === 'me' ? 'YOU' : 'DOT') + '</span><p>' + esc(text) + '</p>'; otr.appendChild(d); d.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'end' }); return d; };
  const state = s => { orb.dataset.s = s; ost.textContent = { listen: 'listening', think: 'thinking', speak: 'speaking · tap to interrupt', idle: 'ready', off: 'microphone off' }[s] || s; };
  let raf = 0; const pulse = () => { const lv = ear ? ear.level : 0; orb.style.setProperty('--lv', Math.min(1, lv * 12).toFixed(3)); raf = requestAnimationFrame(pulse); }; pulse();
  E12.cleanup.push(() => { cancelAnimationFrame(raf); if (ear) ear.stop(); voxStop(); VOX.onIdle = null; });
  const hush = on => { if (ear) ear.paused = on || muted; };
  let muted = false;
  async function turn(userText) {
    thinking = true; state('think'); hush(true);
    if (userText) { hist.push({ role: 'user', content: userText }); }
    const el = line('tk', ''); const p = $('p', el); let spoken = 0, all = '';
    try {
      all = await e12stream({ kind: 'oral', snov: snovOf(ids), history: hist.slice(0, -1), text: userText || ('Start the oral exam. Greet me in one short sentence and ask the first question. Concepts from my notes that you can ask about: ' + ids.map(id => LESSON[id]).filter(Boolean).flatMap(L => L.sheet.map(r => plain(r[0]))).slice(0, 40).join(', ') + '.') }, (c, a) => {
        all = a; p.textContent = a;
        const cut = a.slice(spoken); const m = /^([\s\S]*?[.!?])\s/.exec(cut + ' ');
        if (m && m[1].trim().length > 8) { voxSay(m[1]); spoken += m[1].length; state('speak'); }
      });
      const rest = all.slice(spoken).trim(); if (rest) voxSay(rest);
      hist.push({ role: 'assistant', content: all }); qn++;
      setRuler(Math.min(0.95, 0.05 + qn / 8));
      if (/that is all/i.test(all)) { ended = true; VOX.onIdle = () => { VOX.onIdle = null; finish(); }; }
    } catch (e) { p.textContent = e.message; }
    thinking = false;
    if (!voxBusy()) { setTimeout(() => { if (!thinking && !voxBusy()) { hush(false); state(ear && ear.on && !muted ? 'listen' : 'idle'); } }, 500); }
  }
  VOX.onIdle = () => { if (!thinking && !ended) setTimeout(() => { if (!thinking && !voxBusy()) { hush(false); state(ear && ear.on && !muted ? 'listen' : 'idle'); } }, 600); };
  async function startEar() {
    ear = makeEar({
      min: 0.02, silence: 900,
      onStart: () => {  },
      onUtterance: async wav => {
        if (thinking || ended) return;
        state('think');
        try { const t = await hear(wav); if (!t || t.length < 2) { state('listen'); return; } line('me', t); turn(t); }
        catch (e) { toast(e.message); state('listen'); }
      },
    });
    try { await ear.start(); } catch (e) { ear = null; toast('The microphone is not allowed. You can answer with the keyboard.'); state('off'); }
  }
  async function finish() {
    if (ear) ear.stop(); ear = null; voxStop();
    state('think'); ost.textContent = 'E12 is grading your answers';
    $('.sfoot', st).innerHTML = '<button class="btn" disabled>Grading …</button>';
    try {
      const d = await e12api('oral/grade', { history: hist, snov: snovOf(ids) });
      const r = d.result || {}; setRuler(1); sfx.done();
      const CC = { 'popolnoma pravilno': 'y', 'delno pravilno': 'p', 'napačna formulacija': 'p', 'ne zna': 'n' };
      $('.in', st).innerHTML = '<section class="pp"><div class="card done ticks sheet ppres"><div class="tk">' + tocka((r.ocena || 0) >= 4 ? 'happy' : (r.ocena || 0) <= 2 ? 'sad' : '') + '</div><div class="ppsrc">' + E12MARK + '</div><div class="lbl">Oral exam</div><h2>Grade ' + (r.ocena || '?') + '</h2><p class="note">' + esc(r.povzetek || '') + '</p></div>' +
        '<div class="card ppdeli"><div class="lbl">By question</div>' + (r.vprasanja || []).map(v => '<div class="ppd ' + (CC[String(v.kategorija || '').toLowerCase()] || 'p') + '"><span class="ic">' + ({ y: '✓', p: '◐', n: '✕' }[CC[String(v.kategorija || '').toLowerCase()] || 'p']) + '</span><div><b>' + esc(v.vprasanje || '') + '</b><span class="mono">' + esc(v.kategorija || '') + '</span>' + (v.manjka ? '<span>Missing: ' + esc(v.manjka) + '</span>' : '') + (v.pravilno ? '<span class="ra">Correct: <b>' + esc(v.pravilno) + '</b></span>' : '') + '</div></div>').join('') + '</div>' +
        (r.ponovi && r.ponovi.length ? '<div class="card pptip"><div class="lbl">Review</div>' + r.ponovi.map(x => '<p>' + esc(x) + '</p>').join('') + '</div>' : '') + '</section>';
      S.oral = (S.oral || []).concat([{ t: Date.now(), ids, o: r.ocena || 0 }]).slice(-50); addDist((r.ocena || 0) * 30); save();
      $('.sfoot', st).innerHTML = '<button class="btn ghost" data-hub>E12</button><button class="btn acc" data-again>Once more <span class="ar">→</span></button>';
      $('[data-hub]', st).onclick = () => openE12Hub(); $('[data-again]', st).onclick = () => { voxUnlock(); openOral(ids); };
    } catch (e) { toast(e.message); $('.sfoot', st).innerHTML = '<button class="btn acc" data-hub>Back</button>'; $('[data-hub]', st).onclick = () => openE12Hub(); }
  }
  $('[data-end]', st).onclick = () => { if (hist.length < 2) { e12cleanup(); openE12Hub(); return; } ended = true; finish(); };
  $('[data-mute]', st).onclick = e => { if (!ear) return; muted = !muted; ear.paused = muted || thinking || voxBusy(); e.currentTarget.classList.toggle('on', muted); state(muted ? 'off' : 'listen'); };
  orb.onclick = () => { if (voxBusy()) { voxStop(); hush(false); state('listen'); toast('I stopped. Go ahead.'); } };
  $('[data-type]', st).onclick = () => {
    const d = document.createElement('div'); d.className = 'modal';
    d.innerHTML = '<div class="card pad ticks"><h3>Answer with the keyboard</h3><textarea rows="3" id="otext" style="width:100%"></textarea><div class="row"><button class="btn ghost" data-no>Cancel</button><button class="btn acc" data-yes>Send</button></div></div>';
    document.body.appendChild(d); setTimeout(() => $('#otext', d).focus(), 30);
    d.onclick = e => { if (e.target === d || e.target.closest('[data-no]')) d.remove(); else if (e.target.closest('[data-yes]')) { const t = $('#otext', d).value.trim(); d.remove(); if (t && !thinking) { voxStop(); line('me', t); turn(t); } } };
  };
  startEar().then(() => turn(null));
}

function openLiveSetup() {
  const st = e12Stage('live');
  const list = PAPER.slice().sort((a, b) => (a.lvl || 3) - (b.lvl || 3));
  $('.in', st).innerHTML = '<section class="pp"><div class="pph"><div class="lbl">Live camera</div><h2>You solve on paper, E12 watches and comments as you go.</h2><p class="note">Put the phone above the sheet (e.g. leaning on a book). Every few seconds a decision model judges whether something is worth a remark; only then does Dot speak. You can ask a question aloud.</p></div>' +
    '<div class="lbl ppg">Choose a task</div><div class="pplist">' + list.map(p => '<button class="pprow" data-id="' + p.id + '"><span class="lic">' + licon(p.lid) + '</span><span class="pt"><b>' + esc(p.title) + '</b><span>' + esc(LESSON[p.lid].title) + '</span></span>' + lvlBars(p.lvl || 3) + '</button>').join('') + '</div></section>';
  $('.pplist', st).onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; voxUnlock(); openLive(paperTask(PAPER_BY[b.dataset.id], (Math.random() * 2 ** 31) >>> 0)); };
}
async function openLive(task) {
  const st = e12Stage('live', 0.1);
  $('.in', st).innerHTML = '<section class="live"><div class="lvid"><video id="lv" playsinline muted autoplay></video><div class="lscan"></div><span class="lph mono" id="lph">connecting</span><div class="lbub" id="lbub" hidden></div></div>' +
    '<div class="card ppsheet sheet"><div class="ppsrc">' + esc(task.src || '') + '</div><h2>' + esc(task.title) + '</h2><p class="pptext">' + task.text + '</p>' + partsHTML(task) + '</div></section>';
  $('.sfoot', st).innerHTML = '<button class="btn ghost" data-ask style="flex:0 0 auto">' + ic('mic', 16) + ' Ask</button><button class="btn ghost" data-look style="flex:0 0 auto">' + ic('eye', 16) + '</button><button class="btn acc" data-done>I am done · grade</button>';
  const v = $('#lv', st), lph = $('#lph', st), bub = $('#lbub', st);
  let stream = null, timer = 0, busy = false, lastSay = '', prev = null, lastCheck = 0, ear = null, rec = false;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }); v.srcObject = stream; await v.play().catch(() => {  }); }
  catch (e) { lph.textContent = 'camera not allowed'; toast('Allow the camera in your browser.'); return; }
  E12.cleanup.push(() => { clearInterval(timer); if (stream) stream.getTracks().forEach(t => t.stop()); if (ear) ear.stop(); voxStop(); });
  const frame = (w) => { const c = document.createElement('canvas'); const k = w / Math.max(v.videoWidth, v.videoHeight); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return c; };
  const diff = () => { const c = frame(48), g = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const cur = []; for (let i = 0; i < g.length; i += 4) cur.push((g[i] + g[i + 1] + g[i + 2]) / 3); let d = 1; if (prev && prev.length === cur.length) { let s = 0; for (let i = 0; i < cur.length; i++) s += Math.abs(cur[i] - prev[i]); d = s / cur.length / 255; } prev = cur; return d; };
  const say = t => { bub.hidden = false; bub.textContent = t; bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); voxSay(t); };
  async function check(force) {
    if (busy || !v.videoWidth) return;
    const d = diff(), now = Date.now();
    if (!force && d < 0.012 && now - lastCheck < 25000) { lph.textContent = 'watching'; return; }
    busy = true; lastCheck = now; lph.textContent = 'E12 is judging';
    try {
      const img = frame(1280).toDataURL('image/jpeg', 0.8);
      const r = await e12api('look', { images: [img], task: plain(task.title + '. ' + task.text + ' ' + task.parts.map(p => p.l + ') ' + p.q).join(' ')), sol: task.parts.map(p => p.l + ') ' + (p.sol || []).map(plain).join('; ')).join(' | '), last: lastSay, force: !!force });
      lph.textContent = { prazno: 'waiting for the sheet', podatki: 'writing the data', racun: 'calculating', koncano: 'finished', drugo: 'watching' }[r.phase] || 'watching';
      if (r.say && r.say !== lastSay && !voxBusy()) { lastSay = r.say; say(r.say); }
      if (r.status === 'koncano' || r.phase === 'koncano') $('[data-done]', st).classList.add('pulse');
    } catch (e) { lph.textContent = 'error'; if (/limit|key|credit/i.test(e.message)) { clearInterval(timer); toast(e.message); } }
    busy = false;
  }
  timer = setInterval(() => check(false), 5000);
  setTimeout(() => say('I can see your sheet. Start with the given data, I am watching.'), 600);
  $('[data-look]', st).onclick = () => check(true);
  $('[data-ask]', st).onclick = async e => {
    const b = e.currentTarget;
    if (rec) return;
    rec = true; b.classList.add('on'); b.innerHTML = ic('mic', 16) + ' Listening'; voxStop();
    ear = makeEar({ min: 0.02, silence: 1100, onUtterance: async wav => {
      ear.stop(); ear = null; rec = false; b.classList.remove('on'); b.innerHTML = ic('mic', 16) + ' Ask';
      try {
        const q = await hear(wav); if (!q) return;
        bub.hidden = false; bub.textContent = '„' + q + '“';
        const img = frame(1280).toDataURL('image/jpeg', 0.8);
        const d = await e12api('talk', { kind: 'image', text: 'I am solving this task: ' + plain(task.text) + ' ' + task.parts.map(p => p.l + ') ' + plain(p.q)).join(' ') + '\nMy question: ' + q + '\nAnswer briefly so it can be read aloud (up to 40 words), do not give the final result.', images: [img] });
        say(d.text);
      } catch (er) { toast(er.message); }
    } });
    try { await ear.start(); } catch (er) { rec = false; b.classList.remove('on'); b.innerHTML = ic('mic', 16) + ' Ask'; toast('The microphone is not allowed.'); }
  };
  $('[data-done]', st).onclick = () => {
    const img = frame(1800).toDataURL('image/jpeg', 0.86);
    e12cleanup(); voxStop();
    openPaper(task); PP.imgs = [img]; drawShots(); footPaper();
    setTimeout(() => gradeNow(), 300);
  };
}

function openTestMaker() {
  const st = e12Stage('test'); let sel = examLessons();
  const pre = { vse: () => examLessons(), mer: () => LESSONS.filter(l => l.ch === 'mer').map(l => l.id), gib: () => LESSONS.filter(l => l.ch === 'gib').map(l => l.id) };
  const dd = daysTo(S.pref.exam);
  $('.in', st).innerHTML = '<section class="pp"><div class="pph"><div class="lbl">Practice test' + (dd !== null && dd >= 0 && dd <= 7 ? ' · assessment ' + (dd === 0 ? 'today' : dd === 1 ? 'tomorrow' : 'in ' + dd + ' days') : '') + '</div><h2>45 minutes, 30 points, very strict grading.</h2><p class="note">E12 writes a test as a teacher would: theory, conversions, a graph, a task with unneeded data and a challenge at the end. You solve on paper against the clock, photograph all pages, and E12 scores every step: data, conversions, equation, units in the substitution, result with unit and figures. Every error is circled on the photo.</p></div>' +
    '<div class="card"><div class="lbl">Test material</div><div class="row tpre" style="gap:8px;flex-wrap:wrap;margin:8px 0 12px"><button class="chip on" data-pre="vse">Everything covered</button><button class="chip" data-pre="mer">I. Measurement</button><button class="chip" data-pre="gib">II. Motion</button></div><div id="pickw">' + pickerHTML(sel) + '</div></div></section>';
  const repick = () => { $('#pickw', st).innerHTML = pickerHTML(sel); bindPicker(st, sel); };
  bindPicker(st, sel);
  $('.tpre', st).onclick = e => { const b = e.target.closest('[data-pre]'); if (!b) return; sel.splice(0, sel.length, ...pre[b.dataset.pre]()); $$('.tpre .chip', st).forEach(c => c.classList.toggle('on', c === b)); repick(); sfx.tap(); };
  $('.sfoot', st).innerHTML = '<button class="btn acc" data-go>' + ic('test', 18) + ' Build the test</button>';
  $('[data-go]', st).onclick = () => { sfx.tap(); buildTestLive(sel.slice()); };
}
const gradeFrom = pct => pct >= 89 ? 5 : pct >= 76 ? 4 : pct >= 63 ? 3 : pct >= 50 ? 2 : 1;
const ptsOf = p => Number(p.pts) || (p.a === null || p.a === undefined ? 2 : 4);
const mmss = s => (s < 0 ? '+' : '') + Math.floor(Math.abs(s) / 60) + ':' + String(Math.abs(s) % 60).padStart(2, '0');
function showTest(t) {
  const st = STAGE() || e12Stage('test');
  const tot = t.parts.reduce((s, p) => s + ptsOf(p), 0);
  $('.in', st).innerHTML = '<section class="pp"><article class="card testp ticks" id="testp"><div class="tph"><b>Physics practice test</b><span class="mono">' + new Date(t.t).toLocaleDateString('en-GB') + ' · 45 min · ' + tot + ' points</span></div><div class="tpn">Name: ______________________</div>' +
    '<p class="tpi">In calculation tasks write the given data with units, the conversions, the general equation, the substitution with units and the result with a unit to two significant figures. Underline the result.</p>' +
    t.blocks.map(b => '<div class="tb"><h3>' + b.n + '. ' + esc(b.title) + ' <span class="mono pts">(' + b.parts.reduce((s, p) => s + ptsOf(p), 0) + ' pts)</span></h3><p>' + esc(b.text) + '</p>' + (b.graf ? grafSVG(b.graf) : '') + '<ol class="ppparts">' + b.parts.map(p => '<li><span class="pl">' + p.l.slice(-1) + ')</span><span>' + esc(p.q) + ' <span class="mono pts">(' + ptsOf(p) + ' pts)</span></span></li>').join('') + '</ol></div>').join('') +
    '<div class="tscale mono">Grade: 1 (0 to 49 %) · 2 (50 to 62 %) · 3 (63 to 75 %) · 4 (76 to 88 %) · 5 (89 to 100 %)</div></article></section>';
  const foot = () => {
    if (!t.start) {
      $('.sfoot', st).innerHTML = '<button class="btn ghost" data-print style="flex:0 0 auto">Print</button><button class="btn acc" data-start>' + ic('test', 18) + ' Start · 45:00</button>';
      $('[data-print]', st).onclick = () => { document.body.classList.add('printing'); setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove('printing'), 500); }, 50); };
      $('[data-start]', st).onclick = () => { t.start = Date.now(); const m = (S.ai || []).find(x => x.t === t.t); if (m) m.start = t.start; save(); sfx.tap(); foot(); };
      return;
    }
    $('.sfoot', st).innerHTML = '<span class="tclock mono" id="tclock">45:00</span><button class="btn acc" data-solve>' + ic('cam', 18) + ' Hand in and photograph</button>';
    const clk = $('#tclock', st);
    const tickT = () => { const left = Math.round(45 * 60 - (Date.now() - t.start) / 1000); if (!clk.isConnected) return; clk.textContent = mmss(left); clk.classList.toggle('low', left < 300 && left >= 0); clk.classList.toggle('over', left < 0); if (left === 0) { sfx.whoosh(); toast('Time is up. Hand in the test.'); } };
    tickT(); const iv = setInterval(tickT, 1000); E12.cleanup.push(() => clearInterval(iv));
    $('[data-solve]', st).onclick = () => { clearInterval(iv); t.used = Math.round((Date.now() - t.start) / 1000); openPaper(t); };
  };
  foot();
}

async function startMistakes() {
  const wr = (S.wrong || []).slice(-12);
  if (!wr.length && !S.mist) { toast('You have no mistakes yet. Solve a few tasks first.'); return; }
  const desc = wr.map(w => { const L = LESSON[w.l]; const tp = L && L.tasks.find(t => t.id === w.k); if (!tp) return null; try { const q = tp.gen(RNG(w.s)); return L.title + ': ' + plain(q.q) + ' (correct: ' + plain(ansShort(q)) + ')'; } catch (e) { return null; } }).filter(Boolean);
  if (S.mist) desc.push('Common kinds of mistakes: ' + Object.entries(S.mist).sort((a, b) => b[1] - a[1]).map(x => x[0] + ' ×' + x[1]).join(', '));
  const ids = [...new Set(wr.map(w => w.l))].filter(id => LESSON[id]); if (!ids.length) ids.push(...examLessons().slice(-3));
  toast('E12 is writing tasks from your mistakes …');
  try {
    const d = await e12api('task', { mode: 'mistakes', n: 5, lvl: 3, mistakes: desc, lessons: ids.slice(0, 5).map(id => ({ id, title: LESSON[id].title, snov: lessonSnov(LESSON[id]) })) });
    runQueue(d.tasks, ids[0]);
  } catch (e) { toast(e.message); }
}
function runQueue(tasks, lid, extra) {
  const titled = extra && extra.stop;
  const queue = tasks.map((t, i) => { const p = t.parts[0]; const L = LESSON[t.lid] ? t.lid : lid; return { t: 'num', ai: true, q: titled ? '<span class="stopt">' + E12MARK + ' ' + esc(t.title) + '</span>' + esc(t.text) + ' ' + esc(p.q) : t.text + ' ' + p.q, a: p.a, unit: p.unit, tol: 0.03, steps: p.sol.length ? p.sol : undefined, lid: L, tid: 'e12', lvl: 3, seed: i, key: L + ':e12' }; });
  closeStage(true);
  runTasks(Object.assign({ mode: 'e12', lessons: [...new Set(queue.map(q => q.lid))], queue, total: queue.length }, extra || {}));
}

const stopIds = id => (id.startsWith('ch:') ? LESSONS.filter(l => l.ch === id.slice(3)).map(l => l.id) : id.split('>')).filter(x => LESSON[x]);
function stopOpen(id) { const ids = stopIds(id); return id.startsWith('ch:') ? ids.filter(x => lp(x).exp || lp(x).n).length >= 2 : !!(ids[0] && (lp(ids[0]).exp || lp(ids[0]).n)); }
function stopReq(id) {
  const ch = id.startsWith('ch:'), ids = stopIds(id);
  const use = ch ? ids.filter(x => lp(x).exp || lp(x).n) : ids;
  return { mode: 'pot', n: ch ? 4 : 3, lvl: ch ? 4 : 3, lessons: use.slice(-8).map(x => ({ id: x, title: LESSON[x].title, snov: lessonSnov(LESSON[x]) })), avoid: Object.values(S.stopSeen || {}).flat().slice(-20) };
}
function stopRemember(id, tasks) { S.stopSeen = S.stopSeen || {}; S.stopSeen[id] = tasks.map(t => t.title).slice(0, 6); }
async function prefetchStop() {
  if (!e12ok() || E12.stopBusy || VIEW !== 'pot') return;
  S.stopBank = S.stopBank || {};
  const order = [];
  CHAPTERS.forEach(ch => { const ls = LESSONS.filter(l => l.ch === ch.id); ls.forEach((l, i) => order.push(ls[i + 1] ? l.id + '>' + ls[i + 1].id : 'ch:' + ch.id)); });
  const id = order.find(x => stopOpen(x) && !(S.stops || {})[x] && !S.stopBank[x]);
  if (!id || Object.keys(S.stopBank).length >= 3) return;
  E12.stopBusy = true;
  try { const d = await e12api('task', stopReq(id)); S.stopBank[id] = d.tasks; save(); } catch (e) {  }
  E12.stopBusy = false;
}
function openStop(id) {
  if (!e12ok()) { openE12Hub(); return; }
  const ids = stopIds(id), ch = id.startsWith('ch:');
  if (!stopOpen(id)) { toast(ch ? 'The chapter challenge opens when you start at least two stations of this chapter.' : 'The stop opens when you start the station ' + LESSON[ids[0]].n + '.'); return; }
  const C = ch ? CHAPTERS.find(c => c.id === id.slice(3)) : null;
  const r = (S.stops || {})[id], bank = (S.stopBank || {})[id];
  const st = e12Stage(ch ? 'Chapter challenge' : 'Stop');
  $('.in', st).innerHTML = '<section class="pp stopv"><div class="card ticks sheet stophero"><div class="tk">' + tocka('happy') + '</div>' +
    '<div class="lbl">' + (ch ? 'Chapter challenge ' + C.num : 'A stop on the path') + '</div>' +
    '<h2>' + (ch ? esc(C.title) : '<span class="mono">' + LESSON[ids[0]].n + '</span> ' + esc(LESSON[ids[0]].title) + ' <span class="ar">→</span> <span class="mono">' + LESSON[ids[1]].n + '</span> ' + esc(LESSON[ids[1]].title)) + '</h2>' +
    '<p class="note">' + (ch ? 'Four harder tasks that connect all started stations of the chapter.' : 'Three tasks with real data that connect both stations.') + ' Each is written by E12 on the fly and ' + (bank ? 'they are already waiting for you.' : 'checked by calculation.') + '</p>' +
    (r ? '<div class="row" style="gap:8px;flex-wrap:wrap"><span class="chip">last time ' + r.best + ' %</span><span class="chip">' + r.n + '× done</span></div>' : '') + '</div>' +
    (bank ? '<div class="card"><div class="lbl">Waiting for you on the path</div><ol class="stoplist">' + bank.map(t => '<li>' + esc(t.title) + '</li>').join('') + '</ol></div>' : '') + '</section>';
  $('.sfoot', st).innerHTML = '<button class="btn acc" data-go>' + (bank ? 'To the path' : 'E12, write the tasks') + ' <span class="ar">→</span></button>';
  $('[data-go]', st).onclick = async e => {
    let tasks = (S.stopBank || {})[id];
    if (!tasks) {
      const done = busyBtn(e.currentTarget, 'E12 is writing (up to 25 s)');
      try { tasks = (await e12api('task', stopReq(id))).tasks; } catch (er) { done(); toast(er.message); return; }
    }
    if (S.stopBank) delete S.stopBank[id];
    stopRemember(id, tasks); save();
    runQueue(tasks, ids[ids.length - 1], { stop: id });
  };
}

async function fillBank() {
  if (E12.bankBusy || !e12ok()) return;
  S.bank = S.bank || [];
  if (S.bank.length >= 5) return;
  E12.bankBusy = true;
  try {
    const pool = examLessons().map(id => [id, lessonAcc(id) ?? 0.5]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(x => x[0]);
    const d = await e12api('task', { mode: 'num', n: 5, lvl: 3, lessons: pool.map(id => ({ id, title: LESSON[id].title, snov: lessonSnov(LESSON[id]) })) });
    S.bank = S.bank.concat(d.tasks).slice(-10); save();
  } catch (e) {  }
  E12.bankBusy = false;
}

function openBug() {
  const st = e12Stage('bug'); const sel = examLessons().slice(-3);
  $('.in', st).innerHTML = '<section class="pp"><div class="pph"><div class="lbl">Find the mistake</div><h2>A classmate solved a task. There is one mistake somewhere.</h2></div><div class="card"><div class="lbl">Material</div>' + pickerHTML(sel) + '</div></section>';
  bindPicker(st, sel);
  $('.sfoot', st).innerHTML = '<button class="btn acc" data-go>' + ic('bug', 18) + ' Show the solution</button>';
  $('[data-go]', st).onclick = async e => {
    const done = busyBtn(e.currentTarget, 'E12 is writing a solution');
    try {
      const d = await e12api('task', { mode: 'bug', n: 1, lvl: 3, lessons: sel.map(id => ({ id, title: LESSON[id].title, snov: lessonSnov(LESSON[id]) })) });
      const t = d.tasks[0]; const [txt, sol] = t.text.split(/Classmate'?s solution:/i);
      $('.in', st).innerHTML = '<section class="pp"><div class="card ppsheet sheet"><div class="ppsrc">' + E12MARK + '</div><h2>' + esc(t.title) + '</h2><p class="pptext">' + esc(txt) + '</p>' + partsHTML(t) + '</div><div class="card bugsol"><div class="lbl">Classmate\'s solution</div><p class="hand">' + esc(sol || '').replace(/\n/g, '<br>') + '</p></div><div class="card"><div class="lbl">Where is the mistake and what would be right?</div><textarea id="bugans" rows="3" style="width:100%"></textarea></div></section>';
      $('.sfoot', st).innerHTML = '<button class="btn acc" data-chk>Check</button>';
      $('[data-chk]', st).onclick = async ev => {
        const ans = $('#bugans', st).value.trim(); if (!ans) { toast('Write where the mistake is.'); return; }
        const dn = busyBtn(ev.currentTarget, 'E12 is checking');
        try {
          const r = await e12api('talk', { kind: 'ask', text: 'The classmate\'s solution had a hidden mistake: "' + (t.bug || '?') + '". The student answered: "' + ans + '". Grade with one word at the start (Found, Partly, Not found) and explain in two sentences. Then write the correct step.', snov: snovOf([t.lid]) });
          const found = /^\s*\**\s*found/i.test(r.text); const part = /^\s*\**\s*partly/i.test(r.text);
          found ? sfx.done() : sfx.whoosh(); addDist(found ? 60 : part ? 25 : 0); save();
          $('.pp', st).insertAdjacentHTML('beforeend', '<div class="card hintb ' + (found ? 'okb' : part ? '' : 'badb') + '"><span class="lbl">' + E12MARK + '</span><p>' + fmtChat(r.text) + '</p><p class="mono">Hidden mistake: ' + esc(t.bug || '') + '</p></div>');
          $('.sfoot', st).innerHTML = '<button class="btn ghost" data-hub>E12</button><button class="btn acc" data-again>One more <span class="ar">→</span></button>';
          $('[data-hub]', st).onclick = () => openE12Hub(); $('[data-again]', st).onclick = () => openBug();
        } catch (er) { dn(); toast(er.message); }
      };
    } catch (er) { done(); toast(er.message); }
  };
}

function openPhotoTask() {
  const st = e12Stage('photo');
  $('.in', st).innerHTML = '<section class="pp"><div class="pph"><div class="lbl">Photograph a task</div><h2>A task from a textbook or worksheet becomes a task in Delta.</h2><p class="note">E12 copies it, solves it and checks the result by calculation. Then you solve it on paper and get it graded.</p></div><input type="file" accept="image/*" id="ptf" hidden></section>';
  $('.sfoot', st).innerHTML = '<button class="btn acc" data-go>' + ic('cam', 18) + ' Photograph a task</button>';
  $('[data-go]', st).onclick = () => $('#ptf', st).click();
  $('#ptf', st).onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const img = await shrink(f); const b = $('[data-go]', st); const done = busyBtn(b, 'E12 is reading the task');
    try {
      const d = await e12api('task', { mode: 'photo', images: [img], lvl: 3, lessons: examLessons().map(id => ({ id, title: LESSON[id].title, snov: LESSON[id].sub })) });
      const t = d.tasks[0];
      const task = { id: 'e12', ai: true, t: Date.now(), lid: t.lid, lvl: 3, title: t.title, src: 'From a photo · E12', text: t.text, parts: t.parts };
      S.ai = (S.ai || []).concat([task]).slice(-20); save(); sfx.level(); openPaper(task);
    } catch (er) { done(); toast(er.message); }
  };
}

const LABS = [
  { id: 'lab1', title: 'Lab 1: measuring the thickness of a sheet', lid: 'vaja', parts: [
    ['a', 'Table of measurements: n and d<sub>n</sub> with units, d<sub>i</sub> for every stack, deviations.', 'A table with symbols, units in the header and equal precision.'],
    ['b', 'Average thickness of a sheet, absolute error (two thirds method) and relative error; written as d = (d̄ ± Δd).', 'd̄ about 0.1 mm, Δd from the deviations, δ in %.'],
    ['c', 'Graph d(n): axes with labels and units, points, line, slope with unit.', 'A line through the origin; the slope is the thickness of one sheet.'],
    ['d', 'Thickness of 100, 150 and 200 sheets from the graph and by calculation; answers to questions 1 to 5.', 'd = k · n; correct answers.'],
  ] },
  { id: 'lab2', title: 'Lab 2: safety distance between cars', lid: 'hitrost', parts: [
    ['a', 'Table of SD [m] against v [km/h] for 40 to 140 km/h in steps of 20 km/h.', 'SD = v · 2.0 s: 22, 33, 44, 56, 67, 78 m.'],
    ['b', 'Which quantity the SD depends on; the meaning of the road markings; advice for drivers.', 'It depends on the velocity; counting two seconds.'],
    ['c', 'A physically correct equation for the SD and a simple rule of thumb without converting.', 'SD = v · t, t = 2.0 s; SD [m] ≈ v [km/h] : 2 (exactly : 1.8).'],
    ['d', 'SD at 130 km/h.', '72 m.'],
  ] },
];
function openLab() {
  const st = e12Stage('lab');
  $('.in', st).innerHTML = '<section class="pp"><div class="pph"><div class="lbl">Lab report</div><h2>Photograph the report, E12 reviews it like a teacher.</h2></div><div class="pplist">' + LABS.map(l => '<button class="pprow" data-lab="' + l.id + '"><span class="lic">' + ic('lab', 22) + '</span><span class="pt"><b>' + esc(l.title) + '</b><span>table, calculations, graph, answers</span></span></button>').join('') + '</div></section>';
  $('.pplist', st).onclick = e => {
    const b = e.target.closest('[data-lab]'); if (!b) return;
    const l = LABS.find(x => x.id === b.dataset.lab);
    openPaper({ id: l.id, lab: true, lid: l.lid, lvl: 3, title: l.title, src: 'Lab exercise', text: 'Photograph all pages of the report (at most 6).', parts: l.parts.map(p => ({ l: p[0], q: p[1], a: null, unit: '', text: p[2], graph: p[0] === 'c' && l.id === 'lab1', sol: [p[2]] })) });
  };
}

function weakSpots() {
  const out = [];
  Object.entries(S.T || {}).forEach(([k, t]) => { const n = t[0] + t[1]; if (n >= 2 && t[1] / n >= 0.34) { const [lid, tid] = k.split(':'); const L = LESSON[lid]; if (L && tid !== 'e12') out.push({ w: t[1] / n * Math.log(n + 1), lid, txt: L.title, sub: Math.round(t[0] / n * 100) + ' % correct (' + n + ' tasks)' }); } });
  const crit = critAvg();
  Object.entries(crit).forEach(([k, v]) => { if (v.n >= 1 && v.avg < 1.4) out.push({ w: (2 - v.avg) * 1.5, lid: null, txt: 'Notation: ' + (CRIT.find(c => c[0] === k) || [k, k])[1], sub: 'average ' + v.avg.toFixed(1) + ' of 2 on paper' }); });
  Object.entries(S.mist || {}).forEach(([k, n]) => out.push({ w: n * 0.6, lid: null, txt: 'Kind of mistake: ' + k, sub: n + '× in tasks' }));
  return out.sort((a, b) => b.w - a.w).slice(0, 5);
}
function critAvg() { const o = {}; (S.paper || []).forEach(p => Object.entries(p.k || {}).forEach(([k, v]) => { if (v === null || v === undefined) return; o[k] = o[k] || { s: 0, n: 0 }; o[k].s += +v; o[k].n++; })); Object.values(o).forEach(v => { v.avg = v.s / v.n; }); return o; }
function openLast10() {
  const st = e12Stage('last'); const w = weakSpots();
  $('.in', st).innerHTML = '<section class="pp"><div class="pph"><div class="lbl">Last 10 minutes</div><h2>' + (w.length ? 'Review this before the test.' : 'Not enough data yet.') + '</h2>' + (S.pref.exam ? '<p class="note">Assessment: ' + new Date(S.pref.exam).toLocaleDateString('en-GB') + '</p>' : '') + '</div>' +
    (w.length ? '<div class="card"><ol class="last10">' + w.map((x, i) => '<li style="--i:' + i + '"><b>' + esc(x.txt) + '</b><span class="mono">' + esc(x.sub) + '</span>' + (x.lid ? '<button class="chip" data-l="' + x.lid + '">Practise</button>' : '') + '</li>').join('') + '</ol></div>' : '<div class="card"><p class="note">Solve a few tasks and at least one task on paper, then I know where you get stuck.</p></div>') +
    '<div class="card" id="l10e"><div class="lbl">' + E12MARK + '</div><p class="note">E12 turns these points into a 10 minute plan and reads it to you.</p><button class="btn acc wide" data-plan>Make a plan</button></div></section>';
  $('.pp', st).onclick = async e => {
    const c = e.target.closest('[data-l]'); if (c) { runTasks({ mode: 'lesson', lessons: [c.dataset.l] }); return; }
    const p = e.target.closest('[data-plan]'); if (!p) return;
    const done = busyBtn(p, 'E12 is making a plan'); voxUnlock();
    try { const d = await e12api('talk', { kind: 'ask', text: 'I have 10 minutes before the test. My weak points: ' + (w.map(x => x.txt + ' (' + x.sub + ')').join('; ') || 'no data') + '. Make a 10 minute plan: 3 to 4 short points with minutes, each with a concrete rule or formula from the material. No introduction.', snov: snovOf(examLessons()) });
      $('#l10e', st).innerHTML = '<div class="lbl">Plan ' + E12MARK + '</div><p>' + fmtChat(d.text) + '</p>'; voxSay(d.text.replace(/\([^)]*\)/g, '')); }
    catch (er) { done(); toast(er.message); }
  };
}
const DAY = 864e5, GAP = [1, 2, 4, 7, 12];
function readiness(id) { const p = lp(id), a = lessonAcc(id); if (!p.exp && !p.n) return 0; const lvl = (p.best || 1) / 5, acc = a === null ? 0.3 : a; const age = p.last ? (Date.now() - p.last) / DAY : 30; const fresh = Math.exp(-age / 14); return Math.round((0.15 * (p.exp ? 1 : 0) + 0.45 * acc + 0.25 * lvl + 0.15 * fresh) * 100); }
function dueToday() { return LESSONS.filter(l => { const p = lp(l.id); if (!p.exp || !p.last) return false; const gap = GAP[Math.min(GAP.length - 1, Math.max(0, (p.best || 1) - 1))] * (lessonAcc(l.id) !== null && lessonAcc(l.id) < 0.6 ? 0.5 : 1); return (Date.now() - p.last) / DAY >= gap; }); }
function openReady() {
  const st = e12Stage('ready');
  const rows = LESSONS.map(L => [L, readiness(L.id)]);
  const tot = rows.filter(r => r[1] > 0); const avg = tot.length ? Math.round(tot.reduce((s, r) => s + r[1], 0) / tot.length) : 0;
  const due = dueToday(), crit = critAvg();
  $('.in', st).innerHTML = '<section class="pp"><div class="pph"><div class="lbl">Readiness</div><h2>' + avg + ' % ready' + (avg ? ', predicted ' + gradeFrom(avg) : '') + '</h2><p class="note">From accuracy, the highest level, the explanations and how fresh the knowledge is.</p></div>' +
    (due.length ? '<div class="card"><div class="lbl">Review today</div><div class="duel">' + due.map(L => '<button class="chip" data-l="' + L.id + '">' + L.n + ' ' + esc(L.title) + '</button>').join('') + '</div></div>' : '') +
    '<div class="card"><div class="lbl">By station</div>' + rows.map(([L, r]) => '<div class="rdy"><span class="mono">' + L.n + '</span><span class="t">' + esc(L.title) + '</span><span class="bar"><i style="width:' + r + '%;background:' + (r >= 75 ? 'var(--ok)' : r >= 45 ? 'var(--acc)' : 'var(--bad)') + '"></i></span><span class="mono">' + (r ? r + '%' : '·') + '</span></div>').join('') + '</div>' +
    (Object.keys(crit).length ? '<div class="card"><div class="lbl">Writing profile (on paper tasks)</div>' + CRIT.filter(c => crit[c[0]]).map(c => '<div class="rdy"><span class="t">' + c[1] + '</span><span class="bar"><i style="width:' + Math.round(crit[c[0]].avg / 2 * 100) + '%;background:' + (crit[c[0]].avg >= 1.5 ? 'var(--ok)' : crit[c[0]].avg >= 1 ? 'var(--gold)' : 'var(--bad)') + '"></i></span><span class="mono">' + crit[c[0]].avg.toFixed(1) + '/2</span></div>').join('') + '</div>' : '') +
    ((S.oral || []).length ? '<div class="card"><div class="lbl">Oral exam</div><p class="note">Last grades: ' + S.oral.slice(-6).map(o => o.o).join(', ') + '</p></div>' : '') + '</section>';
  $('.pp', st).onclick = e => { const c = e.target.closest('[data-l]'); if (c) runTasks({ mode: 'lesson', lessons: [c.dataset.l] }); };
}

function openPad(onDone) {
  const d = document.createElement('div'); d.className = 'padov';
  d.innerHTML = '<div class="padbar"><button class="ibtn" data-px aria-label="Zapri">' + IC.x + '</button><span class="lbl">Write on the screen</span><span class="sp"></span><button class="ibtn" data-pu aria-label="Undo">↶</button><button class="ibtn" data-pe aria-label="Eraser">⌫</button><button class="btn sm acc" data-pd>Use</button></div><canvas id="padc"></canvas>';
  document.body.appendChild(d);
  const c = $('#padc', d), g = c.getContext('2d'); const dpr = Math.min(2, devicePixelRatio || 1);
  const W = innerWidth, H = innerHeight - 58; c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px'; g.scale(dpr, dpr);
  const strokes = []; let cur = null, erase = false;
  const draw = () => { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e6e2d6'; g.lineWidth = 1; for (let y = 32; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    strokes.forEach(s => { g.strokeStyle = s.e ? '#fbfaf6' : '#1b2a8f'; g.lineWidth = s.e ? 22 : 2.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); s.p.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }); };
  draw();
  const pos = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); cur = { e: erase, p: [pos(e)] }; strokes.push(cur); };
  c.onpointermove = e => { if (!cur) return; cur.p.push(pos(e)); draw(); };
  c.onpointerup = () => { cur = null; };
  c.style.touchAction = 'none';
  d.onclick = e => {
    if (e.target.closest('[data-px]')) d.remove();
    else if (e.target.closest('[data-pu]')) { strokes.pop(); draw(); }
    else if (e.target.closest('[data-pe]')) { erase = !erase; e.target.closest('[data-pe]').classList.toggle('on', erase); }
    else if (e.target.closest('[data-pd]')) { if (!strokes.length) { toast('Write a solution first.'); return; } const out = c.toDataURL('image/jpeg', 0.86); d.remove(); onDone(out); }
  };
}

async function openCam(onDone) {
  const d = document.createElement('div'); d.className = 'camov';
  d.innerHTML = '<video playsinline muted autoplay></video><div class="camguide"><i></i><span class="mono">align the sheet with the frame</span></div><div class="cambar"><button class="ibtn" data-cx aria-label="Close">' + IC.x + '</button><button class="shut" data-shot aria-label="Take photo"></button><span class="mono" id="sharp">sharpness</span></div>';
  document.body.appendChild(d);
  const v = $('video', d); let stream = null, raf = 0;
  const stop = () => { cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => t.stop()); d.remove(); };
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 2560 }, height: { ideal: 1440 } }, audio: false }); v.srcObject = stream; await v.play().catch(() => {  }); }
  catch (e) { stop(); toast('The camera is not allowed; use Photo.'); return; }
  const sharp = () => { const s = 160, c = document.createElement('canvas'); const k = s / Math.max(v.videoWidth, v.videoHeight) || 0; c.width = Math.max(1, Math.round(v.videoWidth * k)); c.height = Math.max(1, Math.round(v.videoHeight * k)); const g = c.getContext('2d'); g.drawImage(v, 0, 0, c.width, c.height); const p = g.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height; const gr = new Float32Array(w * h); for (let i = 0; i < w * h; i++) gr[i] = (p[i * 4] + p[i * 4 + 1] + p[i * 4 + 2]) / 3; let s1 = 0, s2 = 0, n = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; const l = 4 * gr[i] - gr[i - 1] - gr[i + 1] - gr[i - w] - gr[i + w]; s1 += l; s2 += l * l; n++; } const m = s1 / n; return s2 / n - m * m; };
  let last = 0; const tick = t => { if (t - last > 400 && v.videoWidth) { last = t; const s = sharp(); const el = $('#sharp', d); if (el) { el.textContent = s > 140 ? 'sharp' : 'blurry'; el.className = 'mono ' + (s > 140 ? 'ok' : 'bad'); } } raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
  d.onclick = e => {
    if (e.target.closest('[data-cx]')) stop();
    else if (e.target.closest('[data-shot]')) {
      const s = sharp();
      const take = () => { const c = document.createElement('canvas'); const k = Math.min(1, 1800 / Math.max(v.videoWidth, v.videoHeight)); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); const out = c.toDataURL('image/jpeg', 0.86); stop(); sfx.detent(); onDone(out); };
      if (s < 90) ask('The image is blurry', 'E12 will have trouble reading the handwriting. Hold the phone still and try again.', 'Use it anyway', take); else take();
    }
  };
}
