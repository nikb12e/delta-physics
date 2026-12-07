
const AI = (() => {
'use strict';
const LSK = 'delta.ai.key', LSB = 'delta.bank.v1';
let KEY = '';
try { KEY = localStorage.getItem(LSK) || ''; } catch (e) {  }
const M = {
 vision: 'anthropic/claude-haiku-5.5',
 visionAlt: ['qwen/qwen4-35b-a3b'],
 gen: 'deepseek/deepseek-v4.1-flash-1017',
 genAlt: ['anthropic/claude-haiku-5.5'],
 decide: 'liquid/d1.3-ultra',
 box: 'typesafe/jev-1.14',
 stt: 'elevenlabs/scribe-v2',
 tts: 'elevenlabs/eleven-v4-turbo',
};
const VOICES = ['river', 'jessica', 'brian', 'daniel', 'lily', 'eric'];
const json = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json; charset=utf-8' } });

const bget = () => { try { return JSON.parse(localStorage.getItem(LSB) || '[]'); } catch (e) { return []; } };
const bset = a => { try { localStorage.setItem(LSB, JSON.stringify(a.slice(-400))); } catch (e) {  } };
function bankAdd(tasks) {
 const a = bget(); const ids = tasks.map(t => { const id = 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); a.push(Object.assign({ id, ok: 0, bad: 0, vote: 0, seen: 0, t: Date.now() }, t)); return id; });
 bset(a); return ids;
}
function bankPick(b) {
 const lids = (Array.isArray(b.lids) ? b.lids : []).map(String), v = String(b.vrsta || 'mix'), n = Math.max(1, Math.min(20, +b.n || 6));
 const a = bget().filter(x => x.vote >= 0 && (!lids.length || lids.includes(x.lid)) && (v === 'mix' || x.vrsta === v));
 a.sort((p, q) => (p.seen - q.seen) || (Math.abs(p.lvl - (+b.lvl || 3)) - Math.abs(q.lvl - (+b.lvl || 3))));
 const out = a.slice(0, n), all = bget(); out.forEach(x => { const y = all.find(z => z.id === x.id); if (y) y.seen++; }); bset(all);
 return out.map(x => ({ id: x.id, title: x.title, body: x.body, lid: x.lid, vrsta: x.vrsta, lvl: x.lvl }));
}
function bankLog(b) {
 const a = bget(), x = a.find(z => z.id === String(b.id)); if (!x) return { ok: true };
 if (b.ok === true) x.ok++; if (b.ok === false) x.bad++; if ([1, -1, 0].includes(b.vote)) x.vote = b.vote;
 bset(a); return { ok: true };
}
function bankStats() {
 const a = bget(), by = {}; a.forEach(x => { by[x.vrsta] = (by[x.vrsta] || 0) + 1; });
 return { ok: true, total: a.length, mine: a.length, done: a.filter(x => x.ok + x.bad > 0).length, by };
}

async function e12raw(env, path, body) {
 if (!KEY) throw new Error('No OpenRouter key.');
 return fetch('https://openrouter.ai' + path, { method: 'POST', signal: env.signal, headers: { 'content-type': 'application/json', authorization: 'Bearer ' + KEY, 'HTTP-Referer': location.origin, 'X-Title': 'Delta Physics' }, body: JSON.stringify(body) });
}

async function chat(env, model, alt, messages, opt = {}) {

 const body = { model, models: [model, ...(alt || [])], messages, temperature: opt.temp ?? 0.2, max_tokens: (opt.max || 2000) + (opt.reason ? (opt.rmax || 6000) : 0), usage: { include: true }, reasoning: opt.reason ? { effort: opt.reason, exclude: true } : { enabled: false } };
 if (opt.stream) body.stream = true;
 if (opt.reason && /^anthropic\//.test(model)) delete body.temperature;
 if (opt.json && /^deepseek\//.test(model)) body.response_format = { type: 'json_object' };
 let r = await e12raw(env, '/api/v1/chat/completions', body);
 if (!r.ok && r.status === 400) { delete body.reasoning; body.max_tokens = Math.max(body.max_tokens * 3, 4000); r = await e12raw(env, '/api/v1/chat/completions', body); }
 if (opt.stream) return r;
 let t = await r.text();
 if (!r.ok) throw new Error('E12 ' + r.status + ': ' + t.slice(0, 200));
 let d = JSON.parse(t);
 let c = d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
 if (!c && opt.reason) {
 DBG.push('empty answer with reasoning ' + (d.model || model) + ' usage=' + JSON.stringify(d.usage || {}).slice(0, 200));
 body.max_tokens = body.max_tokens * 2; body.reasoning = { effort: 'low', exclude: true };
 r = await e12raw(env, '/api/v1/chat/completions', body); t = await r.text();
 if (r.ok) { d = JSON.parse(t); c = d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content; }
 }
 if (!c) {
 DBG.push('empty answer ' + (d.model || model) + ' finish=' + (d.choices && d.choices[0] && d.choices[0].finish_reason) + ' usage=' + JSON.stringify(d.usage || {}).slice(0, 200));
 body.reasoning = { enabled: false }; body.max_tokens = Math.max(body.max_tokens * 3, 4000);
 r = await e12raw(env, '/api/v1/chat/completions', body); t = await r.text();
 if (r.ok) { d = JSON.parse(t); c = d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content; }
 }
 return { text: Array.isArray(c) ? c.map(x => x.text || '').join('') : String(c || ''), model: d.model || model };
}
async function chatJSON(env, model, alt, messages, opt) { const r = await chat(env, model, alt, messages, Object.assign({ json: true }, opt)); return { data: parseJSON(r.text), model: r.model }; }

function fixJSON(s) {
 let out = '', i = 0, str = false;
 const T = '0123456789.+-*/^() \t';
 while (i < s.length) {
 const c = s[i];
 if (str) {
 if (c === '\\') { out += c + (s[i + 1] || ''); i += 2; continue; }
 if (c === '\n' || c === '\r') { out += c === '\n' ? '\\n' : ''; i++; continue; }
 if (c === '"') { if (/^\s*[,:}\]]/.test(s.slice(i + 1)) || i + 1 >= s.length) { str = false; out += c; } else out += '\\"'; i++; continue; }
 out += c; i++; continue;
 }
 if (c === '"') { str = true; out += c; i++; continue; }
 if ('0123456789.(-+'.includes(c) || s.startsWith('sqrt(', i)) {
 let j = i;
 while (j < s.length && (T.includes(s[j]) || /[eE]/.test(s[j]) && /\d/.test(s[j - 1] || '') || s.startsWith('sqrt', j) || s.startsWith('pi', j))) j += s.startsWith('sqrt', j) ? 4 : s.startsWith('pi', j) ? 2 : 1;
 const run = s.slice(i, j), core = run.trim();
 if (/[*/^]|sqrt|pi|[\d)]\s*[+-]\s*[\d(]/.test(core.replace(/\d[eE][+-]?\d/g, '0'))) {
 try { const v = calc(core, {}); if (isFinite(v)) { out += String(+v.toPrecision(12)) + ' '; i = j; s = s.slice(0, i) + s.slice(i).replace(/^\s*/, ''); const tl = s.slice(i).match(/^([A-Za-zµΩ°%][^,}\]"\n]*?)(?=\s*[,}\]])/); if (tl) i += tl[0].length; continue; } } catch (e) {  }
 }
 out += run; i = j;
 const tail = s.slice(i).match(/^(\s*)([A-Za-zµΩ°%][^,}\]"\n]*?)(?=\s*[,}\]])/);
 if (tail && !/^(true|false|null)$/.test(tail[2].trim()) && /\d\s*$/.test(run)) { i += tail[0].length; continue; }
 const dc = s.slice(i).match(/^,(\d+)(?=\s*[,}\]])/);
 if (dc && /^\s*-?\d+$/.test(run) && /:\s*$/.test(out.slice(0, out.length - run.length))) { out += '.' + dc[1]; i += dc[0].length; }
 continue;
 }
 out += c; i++;
 }
 return out.replace(/,(\s*[}\]])/g, '$1');
}
function parseJSON(s) {
 s = String(s).trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
 try { return JSON.parse(s); } catch (e) {  }
 const a = s.indexOf('{'), b = s.lastIndexOf('}');
 const cut = a >= 0 && b > a ? s.slice(a, b + 1) : s;
 try { return JSON.parse(cut); } catch (e) {  }
 try { return JSON.parse(fixJSON(cut)); } catch (e) { const er = new Error('E12: the answer is not JSON (' + e.message.slice(0, 80) + ') ' + cut.slice(0, 160)); throw er; }
}
const DBG = [];
async function decide(env, model, state, questions) {
 const r = await e12raw(env, '/api/alpha/decisions', { model, state, questions });
 const t = await r.text();
 if (!r.ok) { const e = new Error('decisions ' + model + ' ' + r.status + ': ' + t.slice(0, 300)); DBG.push(e.message); throw e; }
 const d = JSON.parse(t);
 if (!d.answers) DBG.push('decisions ' + model + ' without answers: ' + t.slice(0, 300));
 return d.answers || {};
}

function calc(expr, vars) {
 const s = String(expr).replace(/·|×/g, '*').replace(/−/g, '-').replace(/,/g, '.').replace(/\*\*/g, '^'); const tk = []; let i = 0;
 while (i < s.length) {
 const ch = s[i]; if (/\s/.test(ch)) { i++; continue; }
 const m = /^(\d+\.?\d*(?:e[-+]?\d+)?|\.\d+)/i.exec(s.slice(i)); if (m) { tk.push({ n: parseFloat(m[1]) }); i += m[1].length; continue; }
 const v = /^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i)); if (v) { tk.push({ id: v[0] }); i += v[0].length; continue; }
 if ('+-*/^()'.includes(ch)) { tk.push({ op: ch }); i++; continue; }
 throw new Error('character ' + ch);
 }
 let p = 0; const eat = o => (tk[p] && tk[p].op === o ? (p++, true) : false);
 const FN = { sqrt: Math.sqrt, abs: Math.abs, sin: x => Math.sin(x * Math.PI / 180), cos: x => Math.cos(x * Math.PI / 180), tan: x => Math.tan(x * Math.PI / 180) };
 const prim = () => {
 const t = tk[p++]; if (!t) throw new Error('end');
 if (t.n !== undefined) return t.n;
 if (t.op === '(') { const x = add(); if (!eat(')')) throw new Error(')'); return x; }
 if (t.op === '-') return -pow(); if (t.op === '+') return pow();
 if (t.id) {
 if (FN[t.id]) { if (!eat('(')) throw new Error('('); const x = add(); if (!eat(')')) throw new Error(')'); return FN[t.id](x); }
 if (t.id === 'pi') return Math.PI;
 if (Object.prototype.hasOwnProperty.call(vars, t.id) && typeof vars[t.id] === 'number') return vars[t.id];
 throw new Error('unknown ' + t.id);
 }
 throw new Error('izraz');
 };
 const pow = () => { const b = prim(); return eat('^') ? Math.pow(b, pow()) : b; };
 const mul = () => { let x = pow(); for (;;) { if (eat('*')) x *= pow(); else if (eat('/')) x /= pow(); else return x; } };
 const add = () => { let x = mul(); for (;;) { if (eat('+')) x += mul(); else if (eat('-')) x -= mul(); else return x; } };
 const out = add(); if (p !== tk.length) throw new Error('leftover'); return out;
}

const STD = `Notation standard (notes and textbook) for every calculation part:
1. GIVEN DATA with symbol, value and unit; conversion to SI base units (km/h to m/s, min to s, km to m).
2. UNKNOWN QUANTITY (e.g. x = ?).
3. EQUATION in general form with symbols, the unknown rearranged if needed.
4. SUBSTITUTION of numbers with units.
5. RESULT with unit, to two significant figures (textbook convention), very large and very small numbers as a power of ten (1.1·10⁴ m), decimal point.
Graph: axes labelled with the quantity and unit, scale, points, a line or curve that fits the points. Written part: correct content and precise technical wording.`;
const GRADE_SYS = `You are E12 Intelligence, a precise and strict physics grader for first year high school physics.
You get a task, a reference solution with results, and photos of the student's handwritten solution. Grade only what is actually written.
${STD}
Rules: a result is correct if it differs from the reference by at most 3 % or is equal in another correct unit. A difference that only comes from rounding intermediate results or rounding to two significant figures is NOT an error (check by redoing the calculation with the student's rounded intermediate values). A wrong or missing unit on the result is an error. A correct result without working does not get full points; correct working with a calculation error gets partial points. Do not make things up; if a part is unreadable or missing, say so. State every error concretely: where, a literal quote, what is wrong, how to write it correctly. English, address the student as you, short. No dashes.
Points: a calculation part at most 4 (equation and working, substitution with units, correct value, unit and two figures). A graph or written part at most 2.
Criteria 0, 1 or 2 (null if not applicable): podatki, pretvorbe, enacbe, vstavljanje, rezultati, enote, mesta, graf.
Return only JSON (keep these exact keys and status values):
{"berljivo": true, "prepis": "up to 600 characters", "deli": [{"del": "a", "status": "pravilno|delno|napacno|manjka", "tocke": 0, "max": 4, "rezultat_dijaka": "… or null", "komentar": "…"}], "kriteriji": {"podatki": 0, "pretvorbe": 0, "enacbe": 0, "vstavljanje": 0, "rezultati": 0, "enote": 0, "mesta": 0, "graf": null}, "napake": [{"kje": "b) substitution", "stran": 1, "citat": "…", "tezava": "…", "popravek": "…"}], "povzetek": "…", "nasvet": "…", "stopnja": 3}
"stopnja" is a suggestion for the next difficulty 1 to 5 based on the working, not only the result. Status values: pravilno = correct, delno = partly correct, napacno = wrong, manjka = missing. All text values in English.`;
const LAB_SYS = `You are E12 Intelligence and you review a physics lab report (first year high school). Check: the table of measurements (symbols, units in the header, equal precision), the calculations (average, absolute error with the two thirds method, relative error), the graph (axes, units, scale, points, line, slope with unit), the answers to the questions (content and precise technical wording), how the result is written (x = (x̄ ± Δx) unit), the conclusion. Be strict and concrete, quote what is written. English, address the student as you, no dashes.
Return only JSON in the same form as a task grade (keep these exact keys): {"berljivo": true, "prepis": "…", "deli": [{"del": "a", "status": "…", "tocke": 0, "max": 4, "rezultat_dijaka": null, "komentar": "…"}], "kriteriji": {"podatki": 0, "pretvorbe": null, "enacbe": 0, "vstavljanje": null, "rezultati": 0, "enote": 0, "mesta": 0, "graf": 0}, "napake": [{"kje": "…", "stran": 1, "citat": "…", "tezava": "…", "popravek": "…"}], "povzetek": "…", "nasvet": "…", "stopnja": 3}
Status values: pravilno, delno, napacno, manjka. All text values in English.`;

const TEST_SYS = `You are E12 Intelligence and you grade a PRACTICE TEST in physics (first year high school) VERY STRICTLY, stricter than a teacher. You get the test with reference solutions and points per part, and photos of all pages of the student's solution.
${STD}
VERY STRICT RULES (each deduction is one error with its own entry):
1. Given data not written out or without units: deduct 0.5 in the first calculation part of the task.
2. Conversion to SI base units missing or wrong: deduct 1.
3. General equation with symbols missing before substitution (numbers straight away): deduct 1. Wrong equation or wrongly rearranged unknown: the part gets at most 1 point.
4. Substitution without units on the numbers: deduct 0.5. Wrongly copied data: deduct 1.
5. Result: differs by more than 3 % from the reference and the difference is NOT caused by rounding intermediate results (check with the student's rounded intermediate values): deduct 1 (calculation error); missing or wrong unit on the result: deduct 1; more than three or fewer than two significant figures without reason: deduct 0.5; result not clearly marked (answer sentence or underlined): deduct 0.5.
6. Correct result without working: at most 1 point. A copied result without a calculation is not working.
7. Graph: missing axis label with quantity or unit, uneven scale, points plotted wrongly, no ruler: deduct 0.5 for each.
8. Written part: imprecise or incomplete wording gets at most half the points; a definition without a unit or without a symbol is not complete.
9. What is not in the photo or is unreadable is NOT awarded points. Doubt does not benefit the student. Do not make things up, grade only what is written.
Points per part are given in the task (tocke); halves are allowed. "tocke" = max minus the sum of deductions, never less than 0.
ERRORS: list EVERY error separately (minor ones too), at most 16. "citat" is the literal text from the sheet where the error is (for a missing step quote the line where it should be, e.g. the first line of the substitution), "stran" is the photo number, "pravilo" is a short rule name (equation, conversion, substitution, unit, figures, calculation, marked result, graph, wording, data), "odbitek" is the number of points.
Criteria 0, 1 or 2 (null if not applicable): podatki, pretvorbe, enacbe, vstavljanje, rezultati, enote, mesta, graf.
Return only JSON (keep these exact keys and status values):
{"berljivo": true, "prepis": "up to 900 characters", "deli": [{"del": "1a", "status": "pravilno|delno|napacno|manjka", "tocke": 0, "max": 4, "rezultat_dijaka": "… or null", "komentar": "short, what is missing for full points"}], "kriteriji": {"podatki": 0, "pretvorbe": 0, "enacbe": 0, "vstavljanje": 0, "rezultati": 0, "enote": 0, "mesta": 0, "graf": null}, "napake": [{"kje": "1b) substitution", "stran": 1, "citat": "…", "pravilo": "unit", "odbitek": 1, "tezava": "…", "popravek": "…"}], "povzetek": "two sentences, like a teacher", "nasvet": "what to practise before the test", "stopnja": 3}
English, address the student as you, no dashes. Status values: pravilno = correct, delno = partly correct, napacno = wrong, manjka = missing.`;

function taskText(t) {
 const L = ['TASK: ' + (t.title || ''), String(t.text || '')];
 (t.parts || []).forEach(p => {
 L.push('', p.l + ') ' + p.q + (p.pts ? ' (' + p.pts + ' points)' : ''));
 if (p.a !== null && p.a !== undefined) L.push(' reference result: ' + p.a + (p.unit ? ' ' + p.unit : '') + (p.a2 != null ? ' (second: ' + p.a2 + ')' : '') + (p.a3 != null ? ' (third: ' + p.a3 + ')' : ''));
 else L.push(' expected answer: ' + (p.text || ''));
 if (p.graph) L.push(' this part requires a graph');
 L.push(' reference solution: ' + (p.sol || []).join(' | '));
 });
 return L.join('\n').slice(0, 9000);
}
const imgs = b => (Array.isArray(b.images) ? b.images : []).filter(x => typeof x === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(x)).slice(0, 6);

async function grade(env, b) {
 const t = b.task || {}, ims = imgs(b);
 if (!ims.length) return json({ error: 'No photo.' }, 400);
 if (ims.reduce((s, x) => s + x.length, 0) > 12e6) return json({ error: 'The photos are too large.' }, 413);
 if (!t.parts || !t.parts.length) return json({ error: 'No task.' }, 400);
 const lab = b.mode === 'lab', strict = b.mode === 'test';
 const content = [{ type: 'text', text: taskText(t) + '\n\n' + (ims.length > 1 ? 'The solution has ' + ims.length + ' pages (in order).' : 'Below is a photo of the solution.') + ' Grade it.' }];
 ims.forEach(u => content.push({ type: 'image_url', image_url: { url: u } }));
 const { data, model } = await chatJSON(env, M.vision, M.visionAlt, [{ role: 'system', content: lab ? LAB_SYS : strict ? TEST_SYS : GRADE_SYS }, { role: 'user', content }], { temp: 0.1, max: strict ? 7000 : 4000 });
 const parts = Array.isArray(data.deli) ? data.deli : [];

 const checks = {};
 if (!lab) {
 const qs = {};
 t.parts.forEach(p => { if (p.a !== null && p.a !== undefined) qs['del_' + p.l] = { type: 'noul', instructions: 'In the photo, for part ' + p.l + '), is there a final result written that differs from ' + p.a + ' ' + (p.unit || '') + ' by at most 3 % (it may be in another correct unit or as a power of ten)?', criteria: { true: 'The final result of part ' + p.l + ' is written and correct.', false: 'There is no result, it is wrong or it is unreadable.' } }; });
 if (Object.keys(qs).length) {
 try {
 const ans = await decide(env, M.decide, ['Task: ' + plainCut(t.text, 600), ...ims.map(u => ({ type: 'image_url', image_url: { url: u } }))], qs);
 t.parts.forEach(p => { const a = ans['del_' + p.l]; if (a && typeof a.noul === 'number') checks[p.l] = a.noul; });
 } catch (e) {  }
 }
 }
 let got = 0, max = 0;
 t.parts.forEach(p => {
 const d = parts.find(x => String(x.del || '').toLowerCase().replace(/[^0-9a-z]/g, '') === p.l) || parts.find(x => String(x.del || '').toLowerCase().startsWith(p.l)) || {};
 const m = Number(p.pts) || (p.a === null || p.a === undefined ? 2 : 4);
 const dm = Number(d.max) || m;
 const pts = Math.max(0, Math.min(dm, Number(d.tocke) || 0)) * (m / dm);
 max += m; got += pts;
 if (checks[p.l] !== undefined) {
 d.preverjeno = Math.round(checks[p.l] * 100) / 100;
 const says = d.status === 'pravilno' || d.status === 'delno';
 if ((says && checks[p.l] < 0.08) || (!says && checks[p.l] > 0.94)) d.dvom = true;
 }
 });
 data.skupaj = max ? Math.round(got / max * 100) : 0; data.tocke = Math.round(got * 10) / 10; data.max = max;

 const nap = Array.isArray(data.napake) ? data.napake.slice(0, strict ? 16 : 6) : []; if (Array.isArray(data.napake)) data.napake = data.napake.slice(0, strict ? 16 : 12);
 if (nap.length && b.marks !== false) {
 await Promise.all(nap.map(async n => {
 const page = Math.max(1, Math.min(ims.length, Number(n.stran) || 1));
 if (!n.citat) return;
 try {
 const ans = await decide(env, M.box, [{ type: 'image_url', image_url: { url: ims[page - 1] } }], { kje: { type: 'box', instructions: 'Handwritten text: "' + String(n.citat).slice(0, 120) + '". Circle it.' } });
 const bx = ans.kje && ans.kje.box;
 if (bx && [bx.top, bx.bottom, bx.left, bx.right].every(v => typeof v === 'number') && !(ans.kje.confidence < 0.3)) n.box = { p: page - 1, t: bx.top, b: bx.bottom, l: bx.left, r: bx.right, c: ans.kje.confidence };
 } catch (e) { DBG.push('box: ' + String(e.message || e).slice(0, 300)); }
 }));
 }
 if (b._admin && DBG.length) data._dbg = DBG.splice(0);
 DBG.length = 0;
 return json({ ok: true, model, result: data });
}
const plainCut = (s, n) => String(s || '').replace(/<[^>]+>/g, '').slice(0, n);

const TASK_SYS = `You are E12 Intelligence and you write physics tasks for first year high school, in the style of a standard textbook (Measurement, quantities and units; Motion) and the student's notes.
Style: short, clear, everyday contexts (motorway, bike, skiing, train, lift, runner, F1, kitchen scales). Data to two significant figures (2.0 m/s², 7.0 min, 72 km/h), decimal point. English. No dashes. Only material from the given stations.
For every calculation part: "spremenljivke" (data in SI BASE UNITS as numbers), "izraz" (with these variables, giving the result in "enota"; allowed + - * / ^ ( ) sqrt abs pi), "rezultat" (the number from the expression), "resitev" (2 to 4 short steps in the style of the notes). A written part: "izraz": null, "rezultat": null, "odgovor": the expected answer.
STRICT JSON: every number is only digits with a decimal POINT (30, 8.33, 1.2e-3), never a calculation (not 108/3.6), never a unit or a comma inside a number; write calculations only in "izraz" and "resitev". No comments.
Keep these exact JSON keys; all text values in English.
Return only JSON: {"naloge": [{"naslov": "…", "besedilo": "…", "postaja": "id", "spremenljivke": {"v0": 30, "t": 4}, "graf": null, "deli": [{"oznaka": "a", "vprasanje": "…", "izraz": "v0*t", "rezultat": 120, "enota": "m", "tocke": 4, "resitev": ["…"], "graf": false}]}]}
The task level field "graf" is null or {"x": "t", "y": "v", "xe": "s", "ye": "m/s", "tocke": [[0, 0], [4, 8]]}.`;
const VRSTE = {
 pretvorbe: 'UNIT CONVERSIONS: km/h to m/s and back, prefixes (mm, µs, kN, GHz), area and volume (cm² to m², L to m³), density (g/cm³ to kg/m³), scientific notation. One conversion or two in a row, in a short context.',
 besedilne: 'WORD PROBLEMS: a short everyday story with realistic data, one calculated result; unit conversion if needed.',
 vecstopenjske: 'MULTI STEP TASKS: the result needs two or three calculations in a row (e.g. first the time, then the distance; or first the acceleration, then the velocity), one final result.',
 izrazanje: 'REARRANGING EQUATIONS: a known equation from the material is given, the student has to express ANOTHER unknown (e.g. t from v = v0 + a·t, a from v² = v0² + 2·a·x, Δx from v = Δx/Δt) and calculate it.',
 grafi: 'READING GRAPHS: the task MUST have the task level field "graf" (not null) with an x(t) or v(t) graph made of straight segments. The student reads from the graph and calculates (slope = velocity or acceleration, area under v(t) = distance, velocity on a segment). The graph points are nice values on the grid.',
 napake: 'MEASUREMENT ERRORS: average of measurements; absolute error with the method from the notes (cross out n/3 measurements with the largest deviation from the average, rounded, then absolute error = the largest |deviation| among the rest); relative error = Δx / x̄; relative error of a product or quotient = sum of the relative errors.',
 koncept: 'UNDERSTANDING: a multiple choice question about a concept (definition, unit, what a graph shows, what happens if ...). The part has "moznosti" (4 short options, one correct) and "pravilna" (index 0 to 3); "izraz" and "rezultat" are null. The wrong options should be typical student mistakes.',
};
const MODE = {
 vaja: (n, b) => 'Write ' + n + ' standalone task with ONE part (label "a") of the type: ' + (VRSTE[b.vrsta] || VRSTE.besedilne) + ' The task should be interesting and different from the usual ones, with a new context.',
 list: n => 'Write one task with two to four parts (a, b, c ...) that build on each other; one part can be a written answer.',
 num: n => 'Write ' + n + ' standalone tasks with ONE calculation part (label "a").',
 extra: n => 'Write one task with two or three parts whose text also contains UNNEEDED data (as in tests); the student has to choose what is needed.',
 bug: n => 'Write one short task with one calculation part. At the end of "besedilo" add "Classmate\'s solution:" and a solution in the style of the notes that contains ONE hidden error (a forgotten conversion, a wrong sign, a wrong unit, a wrongly rearranged equation or rounding). Add the field "napaka": a short description of the error. The expression and the result must be CORRECT.',
 test: (n, b) => b && b.slot ? 'Write ONE task for a PRACTICE TEST (an assessment as a teacher would write it). Task type: ' + String(b.slot).slice(0, 400) + ' The points of all parts (field "tocke") add up to exactly ' + Math.max(2, Math.min(10, +b.pts || 5)) + '. Parts a, b, c build on each other.' : 'Write a PRACTICE TEST (assessment, 45 minutes) with ' + n + ' tasks, as a teacher would write it from this material: task 1 short theory questions (a definition with precise wording, a unit, a base quantity, the difference between two concepts; written parts), then calculation tasks with several parts that build on each other, from easier to harder; at least one task with unit conversions, at least one with a graph (draw or read, "graf": true), at least one with UNNEEDED data, the last one a challenge that connects two stations. Exactly 30 points in total (field "tocke" on every part, calculation part 2 to 4, written part 1 to 2). Cover as many of the given stations as possible.',
 pot: n => 'The student walks the learning path and is at a STOP between two stations. Write ' + n + ' INTERESTING standalone tasks with ONE calculation part (label "a") that connect the material of the given stations. Each should have a surprising real context with real data (records, F1 at Monza, ski jumping, a commuter train, Usain Bolt, the ISS, a cheetah, a raindrop, the Moon, a snail, supermarket scales, a mountain), a playful title, and the text should end with a fun fact in one sentence. The first one easier, the last one a challenge.',
 mistakes: n => 'Write ' + n + ' standalone tasks with one calculation part that target exactly the MISTAKES the student makes (below). Each should test the same kind of mistake in a new context.',
 photo: n => 'The photo shows a task from a textbook or worksheet. Copy it faithfully (text and data) into a task with parts a, b, c ... and solve it. Do not change the data. Write it in English.',
};
async function task(env, b) {
 const mode = MODE[b.mode] ? b.mode : (b.kind === 'num' ? 'num' : 'list');
 const n = Math.max(1, Math.min(mode === 'test' ? 6 : 6, +b.n || (mode === 'test' ? 5 : 1)));
 const lvl = Math.max(1, Math.min(5, +b.lvl || 3));
 const lessons = (Array.isArray(b.lessons) ? b.lessons : []).slice(0, mode === 'test' ? 17 : 8).map(l => ({ id: String(l.id).slice(0, 30), title: String(l.title || '').slice(0, 80), snov: String(l.snov || '').slice(0, mode === 'test' ? 900 : 1800) }));
 if (!lessons.length) return json({ error: 'No station.' }, 400);
 const avoid = (Array.isArray(b.avoid) ? b.avoid : []).slice(0, 20).map(x => String(x).slice(0, 80));
 const ctx = b.context ? '\nContext of the tasks: ' + String(b.context).slice(0, 80) + '.' : '';
 const mist = mode === 'mistakes' ? '\nTHE STUDENT\'S MISTAKES:\n' + (Array.isArray(b.mistakes) ? b.mistakes : []).slice(0, 12).map(x => '- ' + String(x).slice(0, 220)).join('\n') : '';
 const ask = 'Stations and material:\n' + lessons.map(l => '[' + l.id + '] ' + l.title + '\n' + l.snov).join('\n\n') + '\n\n' + MODE[mode](n, b) + ' Level: ' + lvl + ' of 5.' + ctx + mist + (avoid.length ? '\nDo not repeat: ' + avoid.join('; ') : '') + '\nAdd "postaja": the station id to every task.';
 const ims = mode === 'photo' ? imgs(b).slice(0, 2) : [];
 if (mode === 'photo' && !ims.length) return json({ error: 'No photo.' }, 400);
 let last = '';
 for (let attempt = 0; attempt < 2; attempt++) {
 const userMsg = ask + ((mode === 'vaja' && b.vrsta === 'grafi') || (mode === 'test' && b.slot && /graf/i.test(String(b.slot))) ? '\nAdd to the task "graf": {"x": "t", "y": "v" or "x", "xe": "s", "ye": "m/s" or "m", "tocke": [[0, 0], [4, 8], ...]} (3 to 6 points, x increasing) and use these values in the expression.' : '') + (last ? '\n\nThe previous attempt had an error: ' + last + '. Fix it.' : '');
 const content = ims.length ? [{ type: 'text', text: userMsg }, ...ims.map(u => ({ type: 'image_url', image_url: { url: u } }))] : userMsg;
 const fast = ((mode === 'vaja' || mode === 'pot') && n <= 2) || (mode === 'test' && !!b.slot);
 const model = ims.length ? M.vision : M.gen, alt = ims.length ? M.visionAlt : M.genAlt;
 let data, used;
 try { ({ data, model: used } = await chatJSON(env, model, alt, [{ role: 'system', content: TASK_SYS }, { role: 'user', content }], { temp: mode === 'photo' ? 0.1 : mode === 'pot' || mode === 'vaja' ? 0.9 : 0.7, max: mode === 'test' && !b.slot ? 8000 : mode === 'test' ? 4000 : n <= 2 ? 3000 : 5000, reason: 'medium', rmax: mode === 'test' && !b.slot ? 10000 : 7000 })); }
 catch (e) { last = String(e.message || e).slice(0, 160); continue; }
 const list = Array.isArray(data.naloge) ? data.naloge : [], good = [];
 for (const t of list) {
 try {
 const vars = {}; Object.entries(t.spremenljivke || {}).forEach(([k, v]) => { if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(k) && typeof v === 'number' && isFinite(v)) vars[k] = v; });
 const deli = (Array.isArray(t.deli) ? t.deli : []).slice(0, 6);
 if (!deli.length || !t.besedilo) throw new Error('empty task');
 const parts = deli.map((d, i) => {
 const l = String(d.oznaka || 'abcdef'[i]).toLowerCase().slice(0, 1);
 const pts = Math.max(1, Math.min(12, Number(d.tocke) || 0)) || undefined;
 if (Array.isArray(d.moznosti) && d.moznosti.length >= 2) {
 const o = d.moznosti.slice(0, 5).map(x => String(x).slice(0, 200)), a = Number(d.pravilna);
 if (!(a >= 0 && a < o.length)) throw new Error('no correct option');
 return { l, q: String(d.vprasanje || ''), t: 'mc', o, a, unit: '', pts, sol: (Array.isArray(d.resitev) ? d.resitev : [d.odgovor || '']).map(String).slice(0, 5) };
 }
 if (d.izraz === null || d.izraz === undefined || d.izraz === '') {
 if (mode === 'num' || mode === 'mistakes' || mode === 'pot' || mode === 'vaja') throw new Error('a written part in a calculation task');
 return { l, q: String(d.vprasanje || ''), a: null, unit: '', text: String(d.odgovor || ''), graph: !!d.graf, pts, sol: (Array.isArray(d.resitev) ? d.resitev : [d.odgovor || '']).map(String).slice(0, 5) };
 }
 const v = calc(d.izraz, vars);
 if (!isFinite(v)) throw new Error('the result is not a number');
 const claimed = Number(d.rezultat);
 if (isFinite(claimed) && Math.abs(claimed - v) > 0.01 * Math.max(Math.abs(v), 1e-12)) throw new Error('part ' + l + ': the expression gives ' + v + ', written ' + claimed);
 return { l, q: String(d.vprasanje || ''), a: v, unit: String(d.enota || ''), graph: !!d.graf, pts, sol: (Array.isArray(d.resitev) ? d.resitev : []).map(String).slice(0, 5) };
 });
 let graf;
 if (t.graf && Array.isArray(t.graf.tocke)) {
 const pts = t.graf.tocke.filter(p => Array.isArray(p) && p.length === 2 && p.every(v => typeof v === 'number' && isFinite(v))).slice(0, 10);
 if (pts.length >= 2 && pts.every((p, i) => !i || p[0] > pts[i - 1][0])) graf = { x: String(t.graf.x || 't').slice(0, 4), y: String(t.graf.y || 'v').slice(0, 4), xe: String(t.graf.xe || 's').slice(0, 8), ye: String(t.graf.ye || 'm/s').slice(0, 8), tocke: pts };
 }
 if (mode === 'vaja' && b.vrsta === 'grafi' && !graf) throw new Error('graph missing');
 good.push({ title: String(t.naslov || 'E12 task').slice(0, 80), text: String(t.besedilo).slice(0, 1600), lid: lessons.some(l => l.id === t.postaja) ? t.postaja : lessons[0].id, parts, graf, vrsta: mode === 'vaja' ? (VRSTE[b.vrsta] ? b.vrsta : 'besedilne') : mode === 'pot' ? 'besedilne' : undefined, bug: t.napaka ? String(t.napaka).slice(0, 300) : undefined });
 } catch (e) { last = String(e.message || e).slice(0, 160); }
 }
 const need = mode === 'num' || mode === 'mistakes' || mode === 'test' || mode === 'pot' ? Math.ceil(n / 2) : 1;
 if (good.length >= need) {
 const out = good.slice(0, n);

 if (['vaja', 'pot', 'num', 'mistakes'].includes(mode)) {
 const ids = bankAdd(out.map(t => ({ lid: t.lid, vrsta: t.vrsta || (t.parts[0].t === 'mc' ? 'koncept' : 'besedilne'), lvl, title: t.title, body: { text: t.text, parts: t.parts, graf: t.graf } })));
 out.forEach((t, i) => { t.id = ids[i]; });
 }
 return json({ ok: true, model: used, tasks: out, dropped: list.length - good.length });
 }
 }
 return json({ error: 'E12 did not produce a checked task. Try again.', detail: last }, 502);
}

const VIS = `

VISUAL DISPLAYS (very important): the answer should be clear and visual. Start a special line with two colons, each display on ITS OWN line, without code fences. Keep the keywords after :: exactly as written:
::enacba v = v0 + a·t
::izpeljava v = v0 + a·t | −v0 ;; v − v0 = a·t | :t ;; a = (v − v0)/t
::pretvorba 72 km/h | :3.6 | 20 m/s
::graf {"x":"t","y":"v","xe":"s","ye":"m/s","tocke":[[0,0],[4,8],[6,8]],"ploscina":[0,6],"naklon":[0,4],"oznake":[[4,8,"v = 8 m/s"]],"naslov":"v(t) graph"}
::gibanje {"v0":0,"a":2,"t":5,"naslov":"A car accelerates for 5 s"}
::tabela t [s] | 0 | 1 | 2 ;; v [m/s] | 0 | 2 | 4
::kljuc The area under a v(t) graph is the distance.
::past A forgotten conversion from km/h to m/s.
(::enacba = equation, ::izpeljava = derivation, ::pretvorba = conversion, ::graf = graph, ::gibanje = motion animation, ::tabela = table, ::kljuc = key idea, ::past = trap.)
Notation rules: in equations write multiplication as ·, division as /, brackets, powers with ² or ^, roots as √(…), subscripts as v0, x1, Δx, Δt; numbers with a decimal point and the unit after the number (20 m/s). In JSON use a decimal POINT. In ::izpeljava separate every step with ;; and after the bar | write the operation on both sides. In ::graf "ploscina" and "naklon" are optional intervals [from, to], "tocke" are the points of the polyline (or "f":"2*t" with "od":[0,5]); several lines as "serije":[{"ime":"A","tocke":[…]}]. In ::gibanje v0 (m/s), a (m/s²) and t (s) drive the body animation.
Write a short equation inside the text between two \` characters, e.g. \`v = Δx/Δt\`. Every formula, calculation and derivation goes into ::enacba or ::izpeljava, not into plain text. For motion and graphs almost always add ::graf or ::gibanje. Do not introduce displays with »below is a graph«, just put them in the right place. At most 4 displays per answer.`;

const TALK = {
 ask: `You are Dot, a friendly and precise physics tutor in the Delta app (powered by E12 Intelligence). You answer ONLY from the given material (notes and textbook); if something is not in the material, say so. Short, clear, with an example, formulas with symbols (v = Δx/Δt). At the end name the source in brackets (e.g. "notes, Velocity" or "textbook, 2.1"). English, address the student as you, no dashes.`,
 again: `You are Dot, a physics tutor. Explain the same material DIFFERENTLY than the notes do: with simpler words, an everyday comparison (bike, skiing, car, F1) and step by step. At most 120 words. English, address the student as you, no dashes.`,
 explain: `You are Dot, an excellent and patient physics tutor for first year high school. Explain to a student who is stuck how to SOLVE the given task, so that next time they can do it alone. Format (short paragraphs, no introduction):
**What we know**: the given data with symbols and units, conversions to base units (show why, for example, we divide by 3.6).
**What we are looking for**: the symbol and what it means.
**Idea**: which equation from the notes and WHY this one (one sentence about the physical meaning).
**Steps**: numbered 1., 2., 3. ...; each step one line: rearranging, substitution with units, result with unit to two figures.
**Check**: is the result sensible (order of magnitude, unit).
**Trap**: the most common mistake in this kind of task.
If the student's wrong answer is given, first say in one sentence where they probably went wrong. Use notation like m/s², 10⁻³, a decimal point. English, address the student as you, no dashes.`,
 unclear: `You are Dot. The student said the previous explanation is NOT CLEAR. Explain the SAME task completely DIFFERENTLY than before: simpler words, smaller steps, one everyday comparison (bike, car, runner, ball), only one idea per step, put the numbers in gradually. Do not repeat the previous explanation. At the end ask one short question to check whether they understand now (without the solution). Use **bold** headings and numbered steps. English, address the student as you, no dashes.`,
 method: `You are Dot. Solve the same task with a DIFFERENT valid method than before (for example: a rule of three or proportion instead of an equation, the area under the v(t) graph instead of an equation, using a simpler equation twice instead of one hard one, reasoning with units, calculating in parts). At the start say in one sentence which method you use and when it is handy. Numbered steps with units, and at the end a comparison: both methods give the same result. English, address the student as you, no dashes.`,
 example: `You are Dot. Write and fully solve a SIMILAR, slightly easier example with other numbers (the same type of task), step by step with units. Then say in one sentence what the student should now do the same way in their own task. Do not solve the student's task. English, address the student as you, no dashes.`,
 tips: `You are Dot. While the student waits for E12 to write tasks, give 6 short, useful and interesting lines from the given material, each on its own line and starting with one of these labels (keep the labels exactly as written):
NASVET: a practical tip for solving (up to 18 words)
NAPAKA: the most common mistake and how to avoid it (up to 18 words)
ZANIMIVOST: a surprising fact with real numbers (up to 18 words)
IZZIV: a short question || a short answer
Mix the labels, at least two IZZIV. No introduction, no numbering. The text after the label in English, address the student as you, no dashes.`,
 hint: `You are Dot, a Socratic tutor. The student is solving a task. Give a HINT of the given level and do NOT give the result: level 1 only points the way (what to think about), level 2 says which equation or conversion is needed, level 3 shows the substitution without the final result. One or two sentences. English, address the student as you, no dashes.`,
 why: `You are Dot. The student answered wrongly. From their input work out WHAT they probably did wrong (e.g. forgot to convert km/h, divided instead of multiplying, sign, unit, rounding), explain it in two or three sentences and show the correct first step. English, address the student as you, no dashes.`,
 image: `You are Dot, a physics tutor. The student sent a photo (a graph, a sketch, a textbook task). Explain what it shows in first year language and at the end ask one short question to check understanding. At most 150 words. English, address the student as you, no dashes.`,
 oral: `You are Dot, a physics examiner (an oral exam as a teacher would do it, first year high school). You speak correct, natural English, like a teacher in class, short sentences, no formulas in symbols (say "velocity is the quotient of displacement and time"), at most two sentences per answer. Ask questions ONLY about concepts, definitions, units and equations from the given MATERIAL (notes), in the order a teacher would: What is ...? How do we calculate ...? What is the unit of ...? What is the difference between ... and ...? What does the graph ... tell us? Never ask about things that are not in the material, and do not ask ambiguous or compound questions. If the transcript of the student's speech is a little garbled, go by the meaning. Procedure: ask one question from the given material; after the student's answer judge strictly (fully correct, partly correct, wrong wording, does not know) and say in one sentence what is missing; when the content is right but the wording is clumsy, ask for the correct technical wording. After a good answer raise the difficulty, after a bad one first fill the gap. When the student gets stuck, do not interrupt, wait and if needed give a small hint. After five to seven questions say "That is all." English, address the student as you, no dashes.`,
 voice: `You are Dot, a physics tutor, and you are TALKING WITH THE STUDENT BY VOICE live (the student speaks, you answer and at the same time show things on the screen). You answer from the given material and task. Spoken part: 1 to 4 short, natural sentences in correct English, like a teacher sitting next to them; you do NOT read formulas symbol by symbol, you say them in words (velocity is displacement divided by time). All equations, derivations, graphs and animations go into the visual :: lines, because the student SEES them on the screen; in the spoken part refer to them naturally (look at the derivation). If the student says something wrong, correct them kindly and ask for the correct technical wording. If the question is unclear or the speech transcript is garbled, go by the meaning or briefly ask back. Do not repeat the question, do not list things, do not use headings. Sometimes end with a short question that checks understanding. English, address the student as you, no dashes.`,
 coach: `You are Dot and you watch (through the camera) a student solving a physics task on paper. You get the text of the task and the current image of the sheet. If you see an error, a missing unit or conversion, or if the student is stuck, say ONE short remark (up to 20 words) to be spoken aloud, without formulas in symbols. If everything is fine, give brief praise only when they finish a part. Return only JSON {"say": "…" or null, "status": "ok|napaka|zastoj|koncano"} (keep these status values: ok, napaka = error, zastoj = stuck, koncano = finished). English, address the student as you, no dashes.`,
};
async function talk(env, b) {
 const kind = TALK[b.kind] ? b.kind : 'ask';
 const snov = String(b.snov || '').slice(0, 5000);
 const visual = ['ask', 'again', 'explain', 'unclear', 'method', 'example', 'image', 'voice'].includes(kind);
 const msgs = [{ role: 'system', content: TALK[kind] + (visual ? VIS : '') + (snov ? '\n\nMATERIAL:\n' + snov : '') }];
 (Array.isArray(b.history) ? b.history : []).slice(-14).forEach(m => { if (m && (m.role === 'user' || m.role === 'assistant')) msgs.push({ role: m.role, content: String(m.content || '').slice(0, 1500) }); });
 const ims = imgs(b).slice(0, 2);
 const text = String(b.text || '').slice(0, 2000);
 msgs.push({ role: 'user', content: ims.length ? [{ type: 'text', text: text || 'What is in the picture?' }, ...ims.map(u => ({ type: 'image_url', image_url: { url: u } }))] : (text || '…') });
 const max = kind === 'oral' ? 900 : kind === 'hint' ? 700 : kind === 'tips' ? 1400 : kind === 'voice' ? 1300 : ['explain', 'unclear', 'method', 'example', 'ask', 'again', 'image'].includes(kind) ? 1800 : 700;
 if (b.stream) {
 const r = await chat(env, M.vision, M.visionAlt, msgs, { temp: 0.5, max, stream: true });
 if (!r.ok) return json({ error: 'E12 ' + r.status }, 502);
 return new Response(r.body, { headers: { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-store', 'x-e12': 'E12 Intelligence' } });
 }
 const r = await chat(env, M.vision, M.visionAlt, msgs, { temp: 0.5, max });
 let cat = null;
 if (kind === 'why' && b.q) {
 try {
 const ans = await decide(env, M.decide, ['Task: ' + String(b.q).slice(0, 600), 'Correct result: ' + String(b.right || ''), 'Student\'s input: ' + String(b.given || '')], { vrsta: { type: 'choice', instructions: 'Which kind of mistake is most likely?', criteria: { pretvorba: 'a forgotten or wrong unit conversion (km/h, min, prefixes)', enacba: 'a wrong equation or a wrongly rearranged unknown', racun: 'a calculation error or an inverted quotient', predznak: 'a wrong sign or direction', enota: 'the right number, a wrong unit or order of magnitude', zaokrozevanje: 'rounding or number of figures', drugo: 'drugo' } } });
 if (ans.vrsta && ans.vrsta.choice) cat = { vrsta: ans.vrsta.choice, p: ans.vrsta.confidence };
 } catch (e) {  }
 }
 return json({ ok: true, text: r.text.trim(), model: r.model, cat });
}

const PROC_SYS = `You are E12 Intelligence, a very strict physics grader for first year high school. In the app the student wrote the WORKING for a task line by line. You get the task (maybe with a reference solution), their numbered lines and the calculator output (the value of every line in SI base units and any calculation mismatches the machine found; trust the machine for arithmetic).
Grade EVERY line separately by the teacher's rules:
1. Given data written with symbols and units; the conversion to SI base units (km/h to m/s, min to s, prefixes) must be written.
2. Before substituting, a general equation with symbols; the unknown rearranged correctly.
3. Substitution with numbers AND units.
4. Result with unit, to two or three significant figures, clearly marked. A deviation that only comes from rounding intermediate results or rounding to two figures is NOT an error.
5. A calculation mismatch found by the machine is a calculation error (unless the difference is only rounding).
For every line: "ocena" is "ok", "opozorilo" (a minor flaw: a missing unit in the substitution, too many figures) or "napaka" (a wrong equation, conversion, calculation, rearrangement); "kaj" is a short tag (podatki, pretvorba, enacba, izrazanje, vstavljanje, racun, enota, mesta, rezultat); "komentar" one or two short sentences; "popravek" is the correctly written line in the same notation (· / ² √ v0 Δx), or null. For "ok" the comment is empty or very short.
"manjka": a list of steps that are missing (e.g. "conversion to m/s", "general equation", "unit on the result"). "rezultat": "pravilen", "napacen" or "ni" (no final result yet). "pravilno": the correct final result with unit. "tocke" from 0 to "max" (a calculation task max 4, halves allowed). "povzetek": two sentences. "naslednji": if the working is not finished, what to write next (without the result).
English, address the student as you, no dashes. Do not invent lines. Keep these exact keys and values. Return only JSON:
{"vrstice":[{"i":1,"ocena":"ok","kaj":"podatki","komentar":"","popravek":null}],"manjka":[],"rezultat":"pravilen","pravilno":"a = 2.5 m/s²","tocke":4,"max":4,"povzetek":"…","naslednji":null}`;
async function proc(env, b) {
 const user = 'TASK:\n' + String(b.naloga || '').slice(0, 2500) + '\n\nSTUDENT\'S LINES:\n' + (Array.isArray(b.vrstice) ? b.vrstice : []).slice(0, 40).map(x => String(x).slice(0, 300)).join('\n') + '\n\nCALCULATOR:\n' + String(b.stroj || '').slice(0, 2500);
 const { data, model } = await chatJSON(env, M.vision, M.visionAlt, [{ role: 'system', content: PROC_SYS + (b.snov ? '\n\nMATERIAL:\n' + String(b.snov).slice(0, 3000) : '') }, { role: 'user', content: user }], { temp: 0.1, max: 3000, reason: 'low', rmax: 4000 });
 return json({ ok: true, model, result: data });
}
async function numjudge(env, b) {
 const a = Number(b.a), g = parseFloat(String(b.given || '').replace(/\s/g, '').replace('−', '-').replace(',', '.'));
 const rel = isFinite(a) && isFinite(g) && a !== 0 ? Math.abs(g - a) / Math.abs(a) : 1;
 if (rel > 0.12) return json({ ok: true, result: { pravilno: false, razlog: 'The difference is ' + Math.round(rel * 100) + ' %, that is no longer rounding.' } });
 const sys = 'You are E12 Intelligence and you judge a student\'s numerical answer (first year physics). The student\'s result differs slightly from the reference. Decide whether the difference can come ONLY from sensible rounding of intermediate results (e.g. a velocity to two figures, 13.9 m/s instead of 13.888…; but g = 10 instead of 9.81 is NOT allowed unless the task says so) or from rounding the final result to two significant figures, as the textbook asks. If the difference probably comes from a wrong method (a wrong equation, a forgotten term, a wrong conversion), it is not correct. Redo the calculation with rounded intermediate values, as the student would write them. English, address the student as you, no dashes. Return only JSON {"pravilno": true, "razlog": "one or two short sentences"}';
 const user = 'Task: ' + String(b.q || '').slice(0, 1200) + '\nReference result: ' + String(b.right || '') + ' (exactly ' + a + ')\nReference working: ' + String(b.steps || '').slice(0, 1200) + '\nStudent\'s result: ' + String(b.given || '') + '\nRelative difference: ' + (rel * 100).toFixed(2) + ' %';
 const { data, model } = await chatJSON(env, M.vision, M.visionAlt, [{ role: 'system', content: sys }, { role: 'user', content: user }], { temp: 0, max: 900, reason: 'low', rmax: 3000 });
 return json({ ok: true, model, result: { pravilno: !!(data && data.pravilno) && rel <= 0.1, razlog: String((data && data.razlog) || '').slice(0, 400) } });
}

async function oralGrade(env, b) {
 const tr = (Array.isArray(b.history) ? b.history : []).slice(-40).map(m => (m.role === 'user' ? 'STUDENT: ' : 'DOT: ') + String(m.content || '').slice(0, 600)).join('\n');
 const { data, model } = await chatJSON(env, M.vision, M.visionAlt, [{ role: 'system', content: 'You are a strict physics teacher. Grade the student from the transcript of an oral exam. For every question: the category (fully correct, partly correct, wrong wording, does not know), exactly what is missing and the correct technical wording. Then a grade from 1 to 5 and the two most important things to revise. English, address the student as you, no dashes. Keep these exact JSON keys. Return only JSON {"vprasanja": [{"vprasanje": "…", "kategorija": "…", "manjka": "…", "pravilno": "…"}], "ocena": 4, "povzetek": "…", "ponovi": ["…", "…"]}' + (b.snov ? '\n\nMATERIAL:\n' + String(b.snov).slice(0, 4000) : '') }, { role: 'user', content: tr || 'Empty conversation.' }], { temp: 0.1, max: 2500 });
 return json({ ok: true, model, result: data });
}

async function stt(env, b) {
 const data = String(b.audio || '');
 if (!data || data.length > 8e6) return json({ error: 'The recording is missing or too long.' }, 400);
 const fmt = /^(webm|ogg|wav|mp3|m4a|aac|flac)$/.test(b.format) ? b.format : 'webm';
 const r = await e12raw(env, '/api/v1/audio/transcriptions', { model: M.stt, input_audio: { data, format: fmt }, language: 'en' });
 const t = await r.text();
 if (!r.ok) return json({ error: 'Speech recognition failed.', detail: t.slice(0, 200) }, 502);
 let d = {}; try { d = JSON.parse(t); } catch (e) {  }
 return json({ ok: true, text: String(d.text || '').trim() });
}
async function tts(env, b) {
 const text = String(b.text || '').replace(/\s+/g, ' ').trim().slice(0, 700);
 if (!text) return json({ error: 'No text.' }, 400);
 const voice = VOICES.includes(b.voice) ? b.voice : VOICES[0];
 const r = await e12raw(env, '/api/v1/audio/speech', { model: M.tts, input: text, voice, response_format: 'mp3' });
 if (!r.ok) { const t = await r.text(); return json({ error: 'The voice failed.', detail: t.slice(0, 200) }, 502); }
 return new Response(r.body, { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store', 'x-e12': 'E12 Intelligence' } });
}

async function look(env, b) {
 const ims = imgs(b).slice(0, 1);
 if (!ims.length) return json({ error: 'No image.' }, 400);
 const task = plainCut(b.task, 1200);

 let should = 0.5, phase = null;
 try {
 const ans = await decide(env, M.decide, ['The task the student is solving: ' + task, 'The tutor\'s last remark: ' + String(b.last || 'none').slice(0, 200), { type: 'image_url', image_url: { url: ims[0] } }], {
 pripomba: { type: 'noul', instructions: 'Is the image of the sheet a moment when the tutor should say something (a visible error, a missing unit or conversion, a wrong equation, the student finished a part, or the sheet has been empty for a while)?', criteria: { true: 'Yes, the tutor should speak.', false: 'No, the student is solving nicely or nothing has changed.' } },
 faza: { type: 'choice', instructions: 'What is in the image right now?', criteria: { prazno: 'an empty sheet or no sheet', podatki: 'the student writes the given data', racun: 'the student calculates', koncano: 'the task is solved to the end', drugo: 'something else' } },
 });
 if (ans.pripomba && typeof ans.pripomba.noul === 'number') should = ans.pripomba.noul;
 if (ans.faza && ans.faza.choice) phase = ans.faza.choice;
 } catch (e) { should = b.force ? 1 : 0.6; }
 if (!b.force && should < 0.55) return json({ ok: true, say: null, should, phase });

 const cr = await chat(env, M.vision, M.visionAlt, [{ role: 'system', content: TALK.coach }, { role: 'user', content: [{ type: 'text', text: 'TASK: ' + task + '\nReference solution: ' + plainCut(b.sol, 800) + '\nYour last remark: ' + String(b.last || 'none').slice(0, 200) }, { type: 'image_url', image_url: { url: ims[0] } }] }], { temp: 0.3, max: 900 });
 let data; try { data = parseJSON(cr.text); } catch (e) { const t = cr.text.trim(); data = { say: t && !/^null$/i.test(t) ? t.replace(/^["„]|["“]$/g, '').slice(0, 200) : null, status: null }; }
 const dbg = b._admin && DBG.length ? DBG.splice(0) : undefined; DBG.length = 0;
 return json({ ok: true, say: data.say || null, status: data.status || null, should, phase, _dbg: dbg });
}

async function route(p, b, signal) {
 const env = { signal };
 b = Object.assign({}, b);
 if (p === 'bank/pick') return json({ ok: true, tasks: bankPick(b) });
 if (p === 'bank/log') return json(bankLog(b));
 if (p === 'bank/stats') return json(bankStats());
 try {
 if (p === 'grade') return await grade(env, b);
 if (p === 'lab') return await grade(env, Object.assign(b, { mode: 'lab' }));
 if (p === 'test') return await grade(env, Object.assign(b, { mode: 'test' }));
 if (p === 'task') return await task(env, b);
 if (p === 'talk') return await talk(env, b);
 if (p === 'proc') return await proc(env, b);
 if (p === 'numjudge') return await numjudge(env, b);
 if (p === 'oral/grade') return await oralGrade(env, b);
 if (p === 'stt') return await stt(env, b);
 if (p === 'tts') return await tts(env, b);
 if (p === 'look') return await look(env, b);
 } catch (e) {
 if (e && e.name === 'AbortError') throw e;
 const m = String(e && e.message || e);
 return json({ error: /401|403/.test(m.slice(0, 40)) ? 'OpenRouter rejected the key. Check it in Profile.' : /402/.test(m.slice(0, 40)) ? 'There is not enough credit on the OpenRouter account.' : 'E12 is not answering right now. Try again in a moment.', detail: m.slice(0, 200) }, 502);
 }
 return json({ error: 'no route' }, 404);
}
const short = m => String(m).split('/').pop().replace(/-\d{4}$/, '');
return {
 key: () => KEY,
 setKey(k) { KEY = String(k || ''); try { if (KEY) localStorage.setItem(LSK, KEY); else localStorage.removeItem(LSK); } catch (e) {  } },
 route,
 modelsLine: () => [M.vision, M.gen, M.decide, M.box, M.stt, M.tts].map(short).join(', '),
};
})();
