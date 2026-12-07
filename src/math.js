/* Math engine: parser and textbook style rendering, visual answers, voice conversation,
   the calculator Working mode and step by step equation rearranging. */
const MU = { m: 1, km: 1e3, dm: 0.1, cm: 1e-2, mm: 1e-3, 'µm': 1e-6, um: 1e-6, nm: 1e-9, s: 1, ms: 1e-3, 'µs': 1e-6, us: 1e-6, ns: 1e-9, min: 60, h: 3600, kg: 1, g: 1e-3, mg: 1e-6, N: 1, kN: 1e3, J: 1, kJ: 1e3, MJ: 1e6, W: 1, kW: 1e3, MW: 1e6, L: 1e-3, l: 1e-3, mL: 1e-6, ml: 1e-6, Hz: 1, kHz: 1e3, MHz: 1e6, GHz: 1e9, Pa: 1, kPa: 1e3, hPa: 100, dan: 86400 };
const MGREEK = 'ΔδρωαβγλπφθμσετΩ';
const MSUP = { '²': 2, '³': 3, '⁴': 4 };
const MCONST = { pi: Math.PI, 'π': Math.PI, g: 9.81 };
function mtok(src) {
  const s = String(src || '').replace(/−|–/g, '-').replace(/[×*]/g, '·').replace(/ /g, ' ').replace(/≤/g, '<=').replace(/≥/g, '>=');
  const out = []; let i = 0;
  const isL = c => /[A-Za-zčšžČŠŽ]/.test(c) || MGREEK.includes(c) || c === 'x̄';
  while (i < s.length) {
    const c = s[i];
    if (c === ' ' || c === '\t') { i++; continue; }
    if (/[0-9]/.test(c) || (c === '.' || c === ',') && /[0-9]/.test(s[i + 1] || '')) {
      const m = /^[0-9]+(?:[.,][0-9]+)?/.exec(s.slice(i)); let t = m[0]; i += t.length;
      let v = parseFloat(t.replace(',', '.')), src2 = t;
      const e = /^\s?·\s?10(?:\^(-?[0-9]+)|([⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))/.exec(s.slice(i));
      if (e) { const ex = e[1] !== undefined ? +e[1] : +e[2].replace('⁻', '-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)); v *= Math.pow(10, ex); src2 += '·10^' + ex; i += e[0].length; }
      const tk = { t: 'num', v, s: src2 };
      const u = munit(s.slice(i)); if (u) { tk.u = u.u; tk.f = u.f; i += u.len; }
      out.push(tk); continue;
    }
    if (c === '√') { out.push({ t: 'sqrt' }); i++; continue; }
    if (s.startsWith('sqrt', i)) { out.push({ t: 'sqrt' }); i += 4; continue; }
    if (MSUP[c] !== undefined) { out.push({ t: 'sup', v: MSUP[c] }); i++; continue; }
    if (isL(c)) {
      let j = i + 1;
      if (c === 'Δ' || c === 'δ') { while (j < s.length && /[A-Za-zčšž]/.test(s[j])) j++; }
      else { while (j < s.length && /[A-Za-zčšž]/.test(s[j])) j++; }
      let name = s.slice(i, j), sub = '';
      if (s[j] === '̄') { name += '̄'; j++; }
      if (s[j] === '_') { const m = /^_\{?([A-Za-z0-9čšž]+)\}?/.exec(s.slice(j)); if (m) { sub = m[1]; j += m[0].length; } }
      else { const m = /^[0-9]+/.exec(s.slice(j)); if (m && !/^[0-9]*[.,][0-9]/.test(s.slice(j))) { sub = m[0]; j += m[0].length; } }
      i = j;
      if (name === 'sqrt') { out.push({ t: 'sqrt' }); continue; }
      out.push({ t: 'id', n: name, sub }); continue;
    }
    const two = s.slice(i, i + 2);
    if (two === '<=' || two === '>=' || two === '!=') { out.push({ t: 'rel', v: { '<=': '≤', '>=': '≥', '!=': '≠' }[two] }); i += 2; continue; }
    if ('=≈<>→⇒'.includes(c)) { out.push({ t: 'rel', v: c === '⇒' ? '→' : c }); i++; continue; }
    if ('+-·/:^()[]±'.includes(c)) { out.push({ t: 'op', v: c === '[' ? '(' : c === ']' ? ')' : c }); i++; continue; }
    if (c === '|') { out.push({ t: 'op', v: '|' }); i++; continue; }
    out.push({ t: 'txt', v: c }); i++;
  }
  return out;
}

function munit(rest) {
  const ex = e => (e ? (MSUP[e] || +e.slice(1)) : 1);
  const m = /^(\s?)([A-Za-zµ]+)([²³]|\^-?[0-9])?/.exec(rest);
  if (!m || MU[m[2]] === undefined) return null;
  if (m[1] && m[2].length === 1 && !'msNJWLgh'.includes(m[2])) return null;
  let f = Math.pow(MU[m[2]], ex(m[3])), len = m[0].length, txt = m[2] + (m[3] || '');
  for (;;) {
    const r = /^\s?([\/·])\s?([A-Za-zµ]+)([²³]|\^-?[0-9])?/.exec(rest.slice(len));
    if (!r || MU[r[2]] === undefined) break;
    f *= Math.pow(MU[r[2]], (r[1] === '/' ? -1 : 1) * ex(r[3]));
    txt += (r[1] === '/' ? '/' : '·') + r[2] + (r[3] || ''); len += r[0].length;
  }
  return { u: txt.replace(/\^(-?[0-9])/g, (a, d) => ({ 2: '²', 3: '³' }[d] || '^' + d)), f, len };
}

function mparse(src) {
  const T = mtok(src); let p = 0;
  const peek = () => T[p], isOp = v => T[p] && T[p].t === 'op' && T[p].v === v;
  const fail = () => { throw new Error('zapis'); };
  function rel() {
    const items = [sum()], ops = [];
    while (T[p] && T[p].t === 'rel') { ops.push(T[p].v); p++; items.push(T[p] ? sum() : { t: 'empty' }); }
    return ops.length ? { t: 'rel', items, ops } : items[0];
  }
  function sum() {
    let a;
    if (isOp('-') || isOp('+') || isOp('±')) { const o = T[p].v; p++; const b = prod(); a = o === '-' ? { t: 'neg', a: b } : o === '±' ? { t: 'pm', a: b } : b; }
    else a = prod();
    while (isOp('+') || isOp('-') || isOp('±')) { const o = T[p].v; p++; a = { t: 'bin', op: o, a, b: prod() }; }
    return a;
  }
  function prod() {
    let a = pow();
    for (;;) {
      if (isOp('·')) { p++; a = { t: 'bin', op: '·', a, b: pow() }; continue; }
      if (isOp('/')) { p++; a = { t: 'frac', a, b: pow() }; continue; }
      if (isOp(':')) { p++; a = { t: 'bin', op: ':', a, b: pow() }; continue; }
      const k = peek();
      if (k && (k.t === 'id' || k.t === 'sqrt' || (k.t === 'op' && k.v === '(') || (k.t === 'num' && a.t !== 'num'))) { a = { t: 'bin', op: '', a, b: pow() }; continue; }
      return a;
    }
  }
  function pow() {
    let a = unary();
    for (;;) {
      if (T[p] && T[p].t === 'sup') { a = { t: 'pow', a, e: { t: 'num', v: T[p].v, s: String(T[p].v) } }; p++; continue; }
      if (isOp('^')) { p++; let e; if (isOp('-')) { p++; e = { t: 'neg', a: atom() }; } else e = atom(); a = { t: 'pow', a, e }; continue; }
      return a;
    }
  }
  function unary() { if (isOp('-')) { p++; return { t: 'neg', a: pow() }; } return atom(); }
  function atom() {
    const k = T[p]; if (!k) fail();
    if (k.t === 'num') { p++; return { t: 'num', v: k.v, s: k.s, u: k.u, f: k.f }; }
    if (k.t === 'id') { p++; return { t: 'id', n: k.n, sub: k.sub }; }
    if (k.t === 'sqrt') { p++; const a = isOp('(') ? atom() : pow(); return { t: 'sqrt', a: a.t === 'par' ? a.a : a }; }
    if (k.t === 'op' && k.v === '(') { p++; const a = rel(); if (!isOp(')')) fail(); p++; return { t: 'par', a }; }
    if (k.t === 'op' && k.v === '|') { p++; const a = sum(); if (!isOp('|')) fail(); p++; return { t: 'abs', a }; }
    fail();
  }
  const r = rel(); if (p < T.length) fail(); return r;
}
const unpar = n => (n && n.t === 'par' ? n.a : n);

function mhtml(n) {
  if (!n) return '';
  switch (n.t) {
    case 'num': return '<span class="mn">' + esc(String(n.s).replace(/·10\^(-?\d+)/, (a, e) => '·10<sup>' + e.replace('-', '−') + '</sup>')) + '</span>' + (n.u ? '<span class="mu">' + esc(n.u) + '</span>' : '');
    case 'id': { const g = n.n[0] === 'Δ' || n.n[0] === 'δ' ? '<span class="mg">' + n.n[0] + '</span>' + (n.n.length > 1 ? '<i>' + esc(n.n.slice(1)) + '</i>' : '') : n.n.length > 1 && !/̄/.test(n.n) && n.n.length > 3 ? '<span class="mw">' + esc(n.n) + '</span>' : '<i>' + esc(n.n) + '</i>'; return '<span class="mv">' + g + (n.sub ? '<sub>' + esc(n.sub) + '</sub>' : '') + '</span>'; }
    case 'bin': return mhtml(n.a) + (n.op === '' ? '<span class="mth"></span>' : '<span class="mo' + (n.op === '·' ? ' md' : '') + '">' + (n.op === '-' ? '−' : n.op) + '</span>') + mhtml(n.b);
    case 'neg': return '<span class="mo mu1">−</span>' + mhtml(n.a);
    case 'pm': return '<span class="mo mu1">±</span>' + mhtml(n.a);
    case 'frac': return '<span class="mf"><span class="mfn">' + mhtml(unpar(n.a)) + '</span><span class="mfd">' + mhtml(unpar(n.b)) + '</span></span>';
    case 'pow': return mhtml(n.a) + '<sup class="me">' + mhtml(unpar(n.e)) + '</sup>';
    case 'sqrt': return '<span class="msq"><span class="msr">√</span><span class="msi">' + mhtml(unpar(n.a)) + '</span></span>';
    case 'par': { const big = /class="mf"/.test(mhtml(n.a)); return '<span class="mp' + (big ? ' big' : '') + '">(</span>' + mhtml(n.a) + '<span class="mp' + (big ? ' big' : '') + '">)</span>'; }
    case 'abs': return '<span class="mp">|</span>' + mhtml(n.a) + '<span class="mp">|</span>';
    case 'rel': return n.items.map((x, i) => (i ? '<span class="mo mr">' + n.ops[i - 1] + '</span>' : '') + mhtml(x)).join('');
    case 'empty': return '<span class="mq">?</span>';
  }
  return '';
}
function mathHTML(src, cls) {
  const s = String(src || '').trim(); if (!s) return '';
  let body;
  try { body = mhtml(mparse(s)); } catch (e) { body = '<span class="mraw">' + esc(s).replace(/([A-Za-z])([0-9])\b/g, '$1<sub>$2</sub>') + '</span>'; }
  return '<span class="mx' + (cls ? ' ' + cls : '') + '">' + body + '</span>';
}

const mkey = n => n.n + (n.sub || '');
function mev(n, V) {
  switch (n.t) {
    case 'num': return n.v * (n.f || 1);
    case 'id': { const k = mkey(n); if (V && V[k] !== undefined) return V[k]; if (MCONST[k] !== undefined) return MCONST[k]; throw new Error('?' + k); }
    case 'bin': { const a = mev(n.a, V), b = mev(n.b, V); return n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === ':' ? a / b : a * b; }
    case 'neg': return -mev(n.a, V);
    case 'pm': return mev(n.a, V);
    case 'frac': return mev(n.a, V) / mev(n.b, V);
    case 'pow': return Math.pow(mev(n.a, V), mev(n.e, V));
    case 'sqrt': return Math.sqrt(mev(n.a, V));
    case 'par': return mev(n.a, V);
    case 'abs': return Math.abs(mev(n.a, V));
  }
  throw new Error('zapis');
}
function mvars(n, out) { out = out || new Set(); if (!n || typeof n !== 'object') return out; if (n.t === 'id' && MCONST[mkey(n)] === undefined) out.add(mkey(n)); ['a', 'b', 'e'].forEach(k => n[k] && mvars(n[k], out)); if (n.items) n.items.forEach(x => mvars(x, out)); return out; }
const mfmt = v => { if (!isFinite(v)) return '·'; const a = Math.abs(v); if (a !== 0 && (a >= 1e6 || a < 1e-3)) { const e = Math.floor(Math.log10(a)); return (v / Math.pow(10, e)).toFixed(2) + '·10' + String(e).replace('-', '⁻').replace(/[0-9]/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]); } return String(+v.toFixed(a >= 100 ? 1 : a >= 1 ? 3 : 4)); };
const mclose = (a, b, tol) => Math.abs(a - b) <= (tol || 0.02) * Math.max(Math.abs(a), Math.abs(b), 1e-9) + 1e-12;

function mstr(n) {
  if (!n) return '';
  switch (n.t) {
    case 'num': return String(n.s) + (n.u ? ' ' + n.u : '');
    case 'id': return n.n + (n.sub ? (/^[0-9]+$/.test(n.sub) ? n.sub : '_' + n.sub) : '');
    case 'bin': return mstr(n.a) + (n.op === '' ? '·' : n.op === '·' ? '·' : ' ' + (n.op === '-' ? '−' : n.op) + ' ') + mstr(n.b);
    case 'neg': return '−' + mstr(n.a);
    case 'pm': return '±' + mstr(n.a);
    case 'frac': return mwrap(n.a, 'f') + '/' + mwrap(n.b, 'd');
    case 'pow': return mwrap(n.a, 'p') + (n.e.t === 'num' && n.e.v === 2 ? '²' : n.e.t === 'num' && n.e.v === 3 ? '³' : '^' + mwrap(n.e, 'p'));
    case 'sqrt': return '√(' + mstr(n.a) + ')';
    case 'par': return '(' + mstr(n.a) + ')';
    case 'abs': return '|' + mstr(n.a) + '|';
    case 'rel': return n.items.map((x, i) => (i ? ' ' + n.ops[i - 1] + ' ' : '') + mstr(x)).join('');
  }
  return '';
}
function mwrap(n, ctx) {
  const s = mstr(n);
  if (n.t === 'num' || n.t === 'id' || n.t === 'par' || n.t === 'sqrt' || n.t === 'abs') return s;
  if (n.t === 'pow' && ctx !== 'p') return s;
  if ((n.t === 'bin' && (n.op === '·' || n.op === '')) && ctx === 'f') return s;
  return '(' + s + ')';
}

function msum(n) { n = unpar(n); if (n.t === 'bin' && (n.op === '+' || n.op === '-')) { const l = msum(n.a), r = msum(n.b).map(x => n.op === '-' ? { s: -x.s, n: x.n } : x); return l.concat(r); } if (n.t === 'neg') return msum(n.a).map(x => ({ s: -x.s, n: x.n })); return [{ s: 1, n }]; }
function mfromSum(list) {
  if (!list.length) return { t: 'num', v: 0, s: '0' };
  let out = null;
  list.forEach(x => { const term = (x.n.t === 'bin' && (x.n.op === '+' || x.n.op === '-')) ? { t: 'par', a: x.n } : x.n; out = !out ? (x.s < 0 ? { t: 'neg', a: term } : term) : { t: 'bin', op: x.s < 0 ? '-' : '+', a: out, b: term }; });
  return out;
}
function mprodF(n) { n = unpar(n); if (n.t === 'bin' && (n.op === '·' || n.op === '')) { const a = mprodF(n.a), b = mprodF(n.b); return { num: a.num.concat(b.num), den: a.den.concat(b.den) }; } if (n.t === 'frac') { const a = mprodF(n.a), b = mprodF(n.b); return { num: a.num.concat(b.den), den: a.den.concat(b.num) }; } if (n.t === 'bin' && n.op === ':') { const a = mprodF(n.a), b = mprodF(n.b); return { num: a.num.concat(b.den), den: a.den.concat(b.num) }; } if (n.t === 'num' && n.v === 1 && !n.u) return { num: [], den: [] }; return { num: [n], den: [] }; }
function mfromProd(f) {
  const wrapS = x => (x.t === 'bin' && (x.op === '+' || x.op === '-')) || x.t === 'neg' ? { t: 'par', a: x } : x;
  const mul = list => list.length ? list.map(wrapS).reduce((a, b) => ({ t: 'bin', op: '·', a, b })) : { t: 'num', v: 1, s: '1' };
  const num = mul(f.num); if (!f.den.length) return num;
  return { t: 'frac', a: num, b: mul(f.den) };
}
function mcancel(f) {
  const num = f.num.slice(), den = [];
  f.den.forEach(d => { const k = mstr(d), i = num.findIndex(x => mstr(x) === k); if (i >= 0) num.splice(i, 1); else den.push(d); });

  return { num, den };
}
function msimp(n) {
  const terms = msum(n), keep = [];
  terms.forEach(t => { const k = mstr(t.n), i = keep.findIndex(x => mstr(x.n) === k && x.s === -t.s); if (i >= 0) keep.splice(i, 1); else keep.push(t); });
  const fixed = keep.map(t => ({ s: t.s, n: (t.n.t === 'frac' || (t.n.t === 'bin' && (t.n.op === '·' || t.n.op === ':' || t.n.op === ''))) ? mfromProd(mcancel(mprodF(t.n))) : t.n }));
  return mfromSum(fixed);
}

function mapply(src, op, term) {
  const e = mparse(src); if (e.t !== 'rel' || e.items.length !== 2) throw new Error('enačba');
  let L = e.items[0], R = e.items[1];
  const T = term ? unpar(mparse(term)) : null;
  const add = (side, sgn) => msimp({ t: 'bin', op: sgn > 0 ? '+' : '-', a: side, b: (T.t === 'bin' && (T.op === '+' || T.op === '-')) ? { t: 'par', a: T } : T });
  const mul = (side, div) => { const f = mprodF(side), g = mprodF(T); const ff = div ? { num: f.num.concat(g.den), den: f.den.concat(g.num) } : { num: g.num.concat(f.num), den: f.den.concat(g.den) }; const s = msum(side); if (s.length > 1) { const w = { t: 'par', a: side }; return div ? { t: 'frac', a: w, b: T } : { t: 'bin', op: '·', a: T, b: w }; } return mfromProd(mcancel(ff)); };
  if (op === '+') { L = add(L, 1); R = add(R, 1); }
  else if (op === '-') { L = add(L, -1); R = add(R, -1); }
  else if (op === '·') { L = mul(L, false); R = mul(R, false); }
  else if (op === ':') { L = mul(L, true); R = mul(R, true); }
  else if (op === '²') { const sq = x => (unpar(x).t === 'sqrt' ? unpar(x).a : { t: 'pow', a: (x.t === 'id' || x.t === 'num') ? x : { t: 'par', a: x }, e: { t: 'num', v: 2, s: '2' } }); L = sq(L); R = sq(R); }
  else if (op === '√') { const rt = x => (unpar(x).t === 'pow' && unpar(x).e.t === 'num' && unpar(x).e.v === 2 ? unpar(x).a : { t: 'sqrt', a: x }); L = rt(L); R = rt(R); }
  else if (op === '⇄') { const t = L; L = R; R = t; }
  return mstr(L) + ' = ' + mstr(R);
}

function meqCheck(origSrc, lineSrc, target, rng) {
  let O, Ln; try { O = mparse(origSrc); Ln = mparse(lineSrc); } catch (e) { return { ok: false, why: 'zapis' }; }
  if (Ln.t !== 'rel' || Ln.items.length !== 2 || Ln.ops[0] !== '=') return { ok: false, why: 'ni enačba' };
  if (O.t !== 'rel') return { ok: false, why: 'izvirnik' };
  const dep = mkey(O.items[0]), vars = [...mvars(O.items[1])];
  const all = new Set([...mvars(O), ...mvars(Ln)]); const extra = [...all].filter(v => v !== dep && !vars.includes(v));
  if (extra.length) return { ok: false, why: 'neznana', v: extra[0] };
  const pt = () => { const V = {}; vars.forEach(v => { const r = (rng && rng[v]) || [1, 9]; V[v] = r[0] + Math.random() * (r[1] - r[0]); }); V[dep] = mev(O.items[1], V); return V; };
  const holds = V => { try { const a = mev(Ln.items[0], V), b = mev(Ln.items[1], V); return isFinite(a) && isFinite(b) && mclose(a, b, 1e-6); } catch (e) { return false; } };
  let good = 0;
  for (let k = 0; k < 6; k++) { const V = pt(); if (!isFinite(V[dep])) { k--; continue; } if (holds(V)) good++; }
  if (good < 6) return { ok: false, why: 'ne velja' };

  let broke = 0;
  for (let k = 0; k < 4; k++) { const V = pt(); V[target] *= 1.37 + k * 0.11; if (!holds(V)) broke++; }
  if (broke < 3) return { ok: false, why: 'prazna' };
  const solved = Ln.items[0].t === 'id' && mkey(Ln.items[0]) === target && !mvars(Ln.items[1]).has(target);
  return { ok: true, solved };
}

const VZN = { graf: 'graf', gibanje: 'a motion animation', enacba: 'an equation', izpeljava: 'a derivation', pretvorba: 'a conversion', tabela: 'a table', kljuc: 'the key idea', past: 'a trap', vektorji: 'vectors' };
function vzInline(s) {
  return esc(s).replace(/`([^`]+)`/g, (a, m) => mathHTML(m.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), 'inl')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}
function vzLine(l) {
  const t = l.trim(); if (!t) return '';
  if (t.startsWith('::')) return vzBlock(t);
  if (/^#{1,3}\s/.test(t)) return '<h4 class="vzh">' + vzInline(t.replace(/^#+\s*/, '')) + '</h4>';
  const m = t.match(/^(\d+)[.)]\s+(.*)$/); if (m) return '<div class="txs"><span class="mono">' + m[1] + '</span><p>' + vzInline(m[2]) + '</p></div>';
  if (/^[-•*]\s+/.test(t)) return '<p class="txl">' + vzInline(t.replace(/^[-•*]\s+/, '')) + '</p>';
  return '<p>' + vzInline(t) + '</p>';
}
function vzJSON(s) { try { return JSON.parse(s); } catch (e) { try { return JSON.parse(s.replace(/(\d),(\d)/g, '$1.$2').replace(/'/g, '"').replace(/,\s*([}\]])/g, '$1')); } catch (e2) { return null; } } }
function vzBlock(t) {
  const m = /^::\s*([a-zčšž]+)\s*([\s\S]*)$/i.exec(t); if (!m) return '';
  const k = m[1].toLowerCase().replace('č', 'c').replace('š', 's'), rest = m[2].trim();
  try {
    if (k === 'enacba') return '<div class="vz vzeq">' + mathHTML(rest, 'big') + '</div>';
    if (k === 'izpeljava') {
      const rows = rest.split(/;;|\n/).map(r => r.trim()).filter(Boolean);
      let cap = '';
      return '<div class="vz vzder">' + rows.map((r, i) => { const cm = /^([^=|]*?[A-Za-zčšžČŠŽ]{3,}[^=|]*?):\s+(.+)$/.exec(r); if (cm && /\s/.test(cm[1].trim())) { cap = cm[1].trim(); r = cm[2]; } else cap = ''; const [eq, op] = r.split(/\s\|\s|\s\/\/\s/); const e = eq.split(/=(.*)/s); return (cap ? '<div class="vzcap" style="--d:' + i * 180 + 'ms">' + vzInline(cap) + '</div>' : '') + '<div class="vzr" style="--d:' + i * 180 + 'ms"><span class="vzl">' + (e.length > 1 ? mathHTML(e[0]) : '') + '</span><span class="vzeqs">' + (e.length > 1 ? '=' : '') + '</span><span class="vzrr">' + mathHTML(e.length > 1 ? e[1] : eq) + '</span><span class="vzop">' + (op ? '<span>' + mathHTML(op.replace(/^\s*\|?\s*/, '')) + '</span>' : '') + '</span></div>'; }).join('') + '</div>';
    }
    if (k === 'pretvorba') {
      const p = rest.split('|').map(x => x.trim());
      let h = ''; for (let i = 0; i < p.length; i++) { if (i % 2 === 0) h += '<span class="vzpv" style="--d:' + i * 160 + 'ms">' + mathHTML(p[i]) + '</span>'; else h += '<span class="vzpa" style="--d:' + i * 160 + 'ms"><small>' + mathHTML(p[i]) + '</small><svg viewBox="0 0 60 12"><path d="M2 6h52M48 1l6 5-6 5"/></svg></span>'; }
      return '<div class="vz vzpre">' + h + '</div>';
    }
    if (k === 'tabela') {
      const rows = rest.split(';;').map(r => r.split('|').map(c => c.trim()));
      return '<div class="vz vztab"><table>' + rows.map(r => '<tr>' + r.map((c, j) => (j === 0 ? '<th>' + vzInline(c) + '</th>' : '<td>' + (/^[-−]?[0-9]/.test(c) || /=/.test(c) ? mathHTML(c) : vzInline(c)) + '</td>')).join('') + '</tr>').join('') + '</table></div>';
    }
    if (k === 'kljuc' || k === 'past' || k === 'pozor') return '<div class="vz vzc ' + (k === 'kljuc' ? 'key' : 'trap') + '"><span class="lbl">' + (k === 'kljuc' ? 'Key idea' : 'Trap') + '</span><p>' + vzInline(rest) + '</p></div>';
    if (k === 'graf') { const g = vzJSON(rest); return g ? vzGraf(g) : ''; }
    if (k === 'gibanje') { const g = vzJSON(rest); return g ? vzMotion(g) : ''; }
    if (k === 'vektorji') { const g = vzJSON(rest); return g ? vzVec(g) : ''; }
  } catch (e) {  }
  return '';
}
const nice = v => { if (!(v > 0)) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))); return [1, 2, 2.5, 5, 10].map(m => m * e).find(m => m >= v * 0.999); };
const nf = v => fmt(v, 2).replace(/,00$/, '').replace(/(,\d)0$/, '$1');
function vzUnitMul(ye, xe) { ye = String(ye || ''); xe = String(xe || ''); if (ye.endsWith('/' + xe)) return ye.slice(0, -xe.length - 1); if (ye.endsWith('/' + xe + '²')) return ye.slice(0, -xe.length - 2) + '/' + xe; return ye && xe ? ye + '·' + xe : ''; }
function vzUnitDiv(ye, xe) { ye = String(ye || ''); xe = String(xe || ''); if (!xe) return ye; if (ye.endsWith('/' + xe)) return ye + '²'.replace(/^/, '').replace('²', '') && ye.replace('/' + xe, '/' + xe + '²'); return ye + '/' + xe; }

function vzGraf(g) {
  let S = [];
  if (Array.isArray(g.serije)) S = g.serije.filter(s => Array.isArray(s.tocke) && s.tocke.length > 1).map(s => ({ ime: s.ime || '', P: s.tocke }));
  else if (Array.isArray(g.tocke) && g.tocke.length > 1) S = [{ ime: '', P: g.tocke }];
  if (g.f && Array.isArray(g.od)) { try { const n = mparse(String(g.f)), x = String(g.x || 't'), P = []; for (let i = 0; i <= 40; i++) { const v = g.od[0] + (g.od[1] - g.od[0]) * i / 40, V = {}; V[x] = v; P.push([v, mev(n, V)]); } S.push({ ime: g.ime || '', P }); } catch (e) {  } }
  if (!S.length) return '';
  S.forEach(s => { s.P = s.P.filter(p => Array.isArray(p) && isFinite(+p[0]) && isFinite(+p[1])).map(p => [+p[0], +p[1]]).sort((a, b) => a[0] - b[0]); });
  const W = 380, H = 250, L = 50, B = 40, T = 30, R = 18;
  const all = S.flatMap(s => s.P), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const x0 = Math.min(0, ...xs), x1 = Math.max(...xs, 1e-6), y0 = Math.min(0, ...ys), y1 = Math.max(...ys, 1e-6);
  const sx = nice((x1 - x0) / 6), sy = nice((y1 - y0) / 5);
  const Xm = Math.floor(x0 / sx) * sx, XM = Math.ceil(x1 / sx) * sx, Ym = Math.floor(y0 / sy) * sy, YM = Math.ceil(y1 / sy) * sy || sy;
  const X = v => L + (v - Xm) / (XM - Xm) * (W - L - R), Y = v => T + (1 - (v - Ym) / (YM - Ym)) * (H - T - B);
  let grid = '', lab = '';
  for (let v = Xm; v <= XM + 1e-9; v += sx) { grid += '<line x1="' + X(v) + '" y1="' + T + '" x2="' + X(v) + '" y2="' + (H - B) + '"/>'; lab += '<text x="' + X(v) + '" y="' + (H - B + 16) + '" text-anchor="middle">' + nf(v) + '</text>'; }
  for (let v = Ym; v <= YM + 1e-9; v += sy) { grid += '<line x1="' + L + '" y1="' + Y(v) + '" x2="' + (W - R) + '" y2="' + Y(v) + '"/>'; lab += '<text x="' + (L - 7) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + nf(v) + '</text>'; }
  const yAt = (P, x) => { for (let i = 1; i < P.length; i++) if (x <= P[i][0] + 1e-9) { const a = P[i - 1], b = P[i], f = (x - a[0]) / ((b[0] - a[0]) || 1); return a[1] + f * (b[1] - a[1]); } return P[P.length - 1][1]; };
  const P0 = S[0].P; let extra = '', notes = '';
  if (Array.isArray(g.ploscina) && g.ploscina.length === 2) {
    const [a, b] = g.ploscina.map(Number), pts = [[a, yAt(P0, a)]].concat(P0.filter(p => p[0] > a && p[0] < b), [[b, yAt(P0, b)]]);
    let area = 0; for (let i = 1; i < pts.length; i++) area += (pts[i][0] - pts[i - 1][0]) * (pts[i][1] + pts[i - 1][1]) / 2;
    extra += '<path class="garea" d="M' + X(a) + ' ' + Y(0) + ' ' + pts.map(p => 'L' + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ') + ' L' + X(b) + ' ' + Y(0) + 'Z"/>';
    const hasK = Array.isArray(g.naklon), xm = hasK ? a + 0.66 * (b - a) : (a + b) / 2, cx = X(xm), cy = hasK ? Y(Math.max(Ym, 0)) - 14 : (Y(0) + Y(yAt(P0, xm))) / 2;
    const u = vzUnitMul(g.ye, g.xe);
    extra += '<text class="galab" x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle">' + esc(g.ploscinaIme || (String(g.y) === 'v' ? 's' : 'S')) + ' = ' + nf(area) + (u ? ' ' + esc(u) : '') + '</text>';
  }
  if (Array.isArray(g.naklon) && g.naklon.length === 2) {
    const [a, b] = g.naklon.map(Number), ya = yAt(P0, a), yb = yAt(P0, b), k = (yb - ya) / ((b - a) || 1), u = g.ye && g.xe ? (String(g.ye).endsWith('/' + g.xe) ? g.ye + '' : g.ye + '/' + g.xe) : '';
    const uu = String(g.ye) === 'm/s' && String(g.xe) === 's' ? 'm/s²' : u;
    extra += '<g class="gslope"><path d="M' + X(a) + ' ' + Y(ya) + ' L' + X(b) + ' ' + Y(ya) + ' L' + X(b) + ' ' + Y(yb) + '"/><text x="' + (X(a) + X(b)) / 2 + '" y="' + (yb >= ya ? (Y(ya) + 15 < H - B - 2 ? Y(ya) + 15 : Y(ya) - 6) : Y(ya) - 7) + '" text-anchor="middle">Δ' + esc(g.x || 't') + ' = ' + nf(b - a) + ' ' + esc(g.xe || '') + '</text><text x="' + (X(b) + 6) + '" y="' + ((Y(ya) + Y(yb)) / 2 - 4) + '">Δ' + esc(g.y || 'v') + ' = ' + nf(yb - ya) + ' ' + esc(g.ye || '') + '</text></g>';
    notes += '<span class="vzgn">' + esc(g.naklonIme || (String(g.y) === 'v' ? 'a' : String(g.y) === 'x' ? 'v' : 'k')) + ' = Δ' + esc(g.y || 'v') + '/Δ' + esc(g.x || 't') + ' = <b>' + nf(k) + (uu ? ' ' + esc(uu) : '') + '</b></span>';
  }
  const COL = ['var(--acc)', 'var(--gold)', 'var(--ok)', 'var(--bad)'];
  const paths = S.map((s, i) => { const d = s.P.map((p, j) => (j ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' '); return '<path class="gp vzdraw" style="stroke:' + COL[i % 4] + ';--d:' + i * 250 + 'ms" d="' + d + '" pathLength="1"/>' + (s.P.length <= 12 ? s.P.map(p => '<circle class="vzdot" style="fill:' + COL[i % 4] + '" cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="3.4"/>').join('') : ''); }).join('');
  const marks = (Array.isArray(g.oznake) ? g.oznake : []).slice(0, 6).map(o => '<g class="gmark"><line x1="' + X(+o[0]) + '" y1="' + Y(+o[1]) + '" x2="' + X(+o[0]) + '" y2="' + Y(Math.max(Ym, 0)) + '"/><circle cx="' + X(+o[0]) + '" cy="' + Y(+o[1]) + '" r="5"/><text x="' + (X(+o[0]) + 8) + '" y="' + (Y(+o[1]) - 8) + '">' + esc(o[2] || '') + '</text></g>').join('');
  const leg = S.length > 1 ? '<div class="vzleg">' + S.map((s, i) => '<span><i style="background:' + COL[i % 4] + '"></i>' + esc(s.ime) + '</span>').join('') + '</div>' : '';
  return '<figure class="vz vzgraf">' + (g.naslov ? '<figcaption>' + vzInline(g.naslov) + '</figcaption>' : '') + '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Graf ' + esc(g.y || '') + '(' + esc(g.x || '') + ')"><g class="gg">' + grid + '</g>' + extra +
    '<line class="ax" x1="' + L + '" y1="' + Y(Math.max(Ym, 0)) + '" x2="' + (W - R + 6) + '" y2="' + Y(Math.max(Ym, 0)) + '"/><line class="ax" x1="' + X(Math.max(Xm, 0)) + '" y1="' + (H - B) + '" x2="' + X(Math.max(Xm, 0)) + '" y2="' + (T - 8) + '"/>' +
    '<path class="axh" d="M' + (W - R + 6) + ' ' + Y(Math.max(Ym, 0)) + ' l-7 -4 v8z M' + X(Math.max(Xm, 0)) + ' ' + (T - 8) + ' l-4 7 h8z"/>' +
    '<g class="gl">' + lab + '</g>' + paths + marks +
    '<text class="gt" x="' + (W - R) + '" y="' + (H - 6) + '" text-anchor="end">' + esc(g.x || 't') + (g.xe ? ' [' + esc(g.xe) + ']' : '') + '</text><text class="gt" x="' + (L - 4) + '" y="16">' + esc(g.y || 'v') + (g.ye ? ' [' + esc(g.ye) + ']' : '') + '</text></svg>' + leg + (notes ? '<div class="vzgns">' + notes + '</div>' : '') + '</figure>';
}

function vzMotion(g) {
  const v0 = +g.v0 || 0, a = +g.a || 0, T = Math.max(0.5, Math.min(60, +g.t || 4)), x0 = +g.x0 || 0;
  const xT = x0 + v0 * T + a * T * T / 2, xs = [x0, xT]; if (a !== 0 && v0 * a < 0) { const ts = -v0 / a; if (ts > 0 && ts < T) xs.push(x0 + v0 * ts + a * ts * ts / 2); }
  const lo = Math.min(...xs, 0), hi = Math.max(...xs, 1e-6);
  const id = 'vm' + Math.random().toString(36).slice(2, 8);
  return '<figure class="vz vzmot" id="' + id + '" data-g="' + esc(JSON.stringify({ v0, a, T, x0, lo, hi, ime: g.ime || '', en: g.enota || 'm' })) + '"><svg viewBox="0 0 380 150" role="img" aria-label="Animacija gibanja"></svg><div class="vzmr mono"><span>t = <b data-t>0</b> s</span><span>x = <b data-x>0</b> ' + esc(g.enota || 'm') + '</span><span>v = <b data-v>0</b> m/s</span><button class="chip" data-rp>' + ic('play', 13) + ' Again</button></div>' + (g.naslov ? '<figcaption>' + vzInline(g.naslov) + '</figcaption>' : '') + '</figure>';
}
function vzMotionRun(fig) {
  if (fig.dataset.on) return; fig.dataset.on = 1;
  let G; try { G = JSON.parse(fig.dataset.g); } catch (e) { return; }
  const svg = $('svg', fig), L = 22, R = 358, yT = 92, sc = x => L + (x - G.lo) / ((G.hi - G.lo) || 1) * (R - L);
  const step = nice((G.hi - G.lo) / 8);
  let ticks = ''; for (let v = Math.ceil(G.lo / step) * step; v <= G.hi + 1e-9; v += step) ticks += '<line x1="' + sc(v) + '" y1="' + (yT + 6) + '" x2="' + sc(v) + '" y2="' + (yT + 12) + '"/><text x="' + sc(v) + '" y="' + (yT + 26) + '" text-anchor="middle">' + nf(v) + '</text>';
  svg.innerHTML = '<g class="vmt"><line x1="' + L + '" y1="' + (yT + 6) + '" x2="' + R + '" y2="' + (yT + 6) + '"/>' + ticks + '<text x="' + R + '" y="' + (yT + 42) + '" text-anchor="end">x [' + esc(G.en) + ']</text></g><g class="vmg"></g><g class="vmb"><line class="vmv" x1="0" y1="' + (yT - 30) + '" x2="0" y2="' + (yT - 30) + '"/><path class="vmvh" d=""/><circle class="vmo" cx="0" cy="' + (yT - 8) + '" r="11"/><circle class="vmo2" cx="0" cy="' + (yT - 8) + '" r="4"/></g>';
  const gst = $('.vmg', svg), vl = $('.vmv', svg), vh = $('.vmvh', svg), b1 = $('.vmo', svg), b2 = $('.vmo2', svg);
  const out = { t: $('[data-t]', fig), x: $('[data-x]', fig), v: $('[data-v]', fig) };
  const vmax = Math.max(Math.abs(G.v0), Math.abs(G.v0 + G.a * G.T), 1e-6);
  const DUR = Math.min(6, Math.max(2.4, G.T)) * 1000; let t0 = 0, raf = 0, lastG = -1;
  const draw = ts => {
    if (!fig.isConnected) return;
    if (!t0) t0 = ts; const f = Math.min(1, (ts - t0) / DUR), t = f * G.T;
    const x = G.x0 + G.v0 * t + G.a * t * t / 2, v = G.v0 + G.a * t, px = sc(x);
    const gi = Math.floor(f * 5 + 1e-9); if (gi !== lastG && gi <= 5) { lastG = gi; const tg = gi * G.T / 5, xg = G.x0 + G.v0 * tg + G.a * tg * tg / 2; gst.insertAdjacentHTML('beforeend', '<g class="vmgh"><circle cx="' + sc(xg) + '" cy="' + (yT - 8) + '" r="7"/><text x="' + sc(xg) + '" y="' + (yT - 22 - (gi % 2) * 12) + '" text-anchor="middle">' + nf(tg) + ' s</text></g>'); }
    b1.setAttribute('cx', px); b2.setAttribute('cx', px);
    const len = 70 * v / vmax; vl.setAttribute('x1', px); vl.setAttribute('x2', px + len); vl.style.opacity = Math.abs(len) > 3 ? 1 : 0;
    vh.setAttribute('d', Math.abs(len) > 3 ? 'M' + (px + len) + ' ' + (yT - 30) + ' l' + (len > 0 ? -7 : 7) + ' -4 v8z' : '');
    out.t.textContent = nf(t); out.x.textContent = nf(x); out.v.textContent = nf(v);
    if (f < 1) raf = requestAnimationFrame(draw);
  };
  const run = () => { cancelAnimationFrame(raf); t0 = 0; lastG = -1; gst.innerHTML = ''; raf = requestAnimationFrame(draw); };
  $('[data-rp]', fig).onclick = run;
  if (reduce) { t0 = -1e9; requestAnimationFrame(draw); } else run();
}

function vzVec(g) {
  const V = (Array.isArray(g.vektorji) ? g.vektorji : []).slice(0, 4); if (!V.length) return '';
  const m = Math.max(...V.flatMap(v => [Math.abs(+v.x || 0), Math.abs(+v.y || 0)]), 1e-6), s = 110 / m, cx = 190, cy = 130;
  const COL = ['var(--acc)', 'var(--gold)', 'var(--ok)', 'var(--bad)'];
  return '<figure class="vz vzvec"><svg viewBox="0 0 380 230">' + '<line class="ax" x1="40" y1="' + cy + '" x2="350" y2="' + cy + '"/><line class="ax" x1="' + cx + '" y1="210" x2="' + cx + '" y2="14"/>' +
    V.map((v, i) => { const x2 = cx + (+v.x || 0) * s, y2 = cy - (+v.y || 0) * s, ang = Math.atan2(y2 - cy, x2 - cx); const h = (k, d) => (k + Math.cos(ang + d) * -10).toFixed(1); return '<g class="vzar" style="color:' + COL[i % 4] + ';--d:' + i * 200 + 'ms"><line x1="' + cx + '" y1="' + cy + '" x2="' + x2 + '" y2="' + y2 + '"/><path d="M' + x2 + ' ' + y2 + ' L' + h(x2, 0.4) + ' ' + (y2 + Math.sin(ang + 0.4) * -10).toFixed(1) + ' L' + h(x2, -0.4) + ' ' + (y2 + Math.sin(ang - 0.4) * -10).toFixed(1) + 'Z"/><text x="' + (x2 + 6) + '" y="' + (y2 - 6) + '">' + esc(v.ime || '') + '</text></g>'; }).join('') + '</svg></figure>';
}
function vizMount(root) { $$('.vzmot:not([data-on])', root).forEach(vzMotionRun); }
function vizHTML(text) { const h = String(text || '').split('\n').map(vzLine).join(''); return h; }

function vizStream(el) {
  el.classList.add('viz'); el.innerHTML = '<div class="vzb"></div><div class="vzt"></div>';
  const body = el.firstChild, tail = el.lastChild; let done = 0;
  return (all, fin) => {
    const lines = String(all).split('\n'), full = fin ? lines.length : lines.length - 1;
    if (full > done) { body.insertAdjacentHTML('beforeend', lines.slice(done, full).map(vzLine).join('')); done = full; vizMount(body); }
    const last = fin ? '' : lines[lines.length - 1].trim();
    tail.innerHTML = !last ? '' : last.startsWith(':') ? '<div class="vz vzwait"><span class="spin"></span> Dot is drawing ' + (VZN[(/^::\s*([a-zčš]+)/i.exec(last) || [])[1]] || 'a display') + ' …</div>' : vzLine(last);
  };
}

function mathSpeak(s) {
  return String(s).replace(/`([^`]+)`/g, '$1').replace(/\*\*/g, '')
    .replace(/km\/h/g, ' kilometres per hour').replace(/m\/s²/g, ' metres per second squared').replace(/m\/s/g, ' metres per second').replace(/kg\/m³/g, ' kilograms per cubic metre').replace(/g\/cm³/g, ' grams per cubic centimetre')
    .replace(/\b([vxt])0\b/g, '$1 zero').replace(/Δ\s?/g, 'delta ').replace(/√/g, 'the square root of ').replace(/²/g, ' squared').replace(/³/g, ' cubed')
    .replace(/\s?·\s?/g, ' times ').replace(/\s=\s/g, ' is ').replace(/\s[−-]\s/g, ' minus ').replace(/\s\+\s/g, ' plus ').replace(/(\w)\s?\/\s?(\w)/g, '$1 divided by $2')
    .replace(/[()]/g, ' ').replace(/\s{2,}/g, ' ');
}
function speakable(all, fin) {
  const lines = String(all).split('\n'); if (!fin) { const last = lines[lines.length - 1]; if (/^\s*:/.test(last)) lines.pop(); }
  return lines.filter(l => !/^\s*::/.test(l)).map(l => l.replace(/^\s*(\d+)[.)]\s+/, '$1. ').replace(/^\s*[-•*]\s+/, '').replace(/^#+\s*/, '')).join('\n');
}

const nrmW = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length >= 3);

function isEcho(text) {
  const w = nrmW(text); if (!w.length) return true;
  const said = new Set(nrmW((VOX.said || []).filter(x => Date.now() - x.t < 20000).map(x => x.text).join(' ')));
  if (!said.size) return false;
  const hit = w.filter(x => said.has(x)).length;
  return w.length >= 2 ? hit / w.length >= 0.6 : hit === 1 && said.size > 0 && voxBusy();
}
function makeDuplex(o) {
  const D = { ear: null, gen: 0, ctrl: null, busy: false, muted: false, on: false, lastAsk: '', lastOut: '' };
  const state = s => { D.st = s; if (o.state) o.state(s); };
  const idle = () => { if (!D.on) return; state(D.muted ? 'off' : voxBusy() ? 'speak' : D.busy ? 'think' : 'listen'); };
  D.ask = async (text, opt) => {
    const g = ++D.gen;
    if (D.ctrl) { try { D.ctrl.abort(); } catch (e) {  } }
    voxStop();

    if (D.busy && D.lastOut.length < 30 && D.lastAsk) text = D.lastAsk + ' ' + text;
    D.lastAsk = text; D.lastOut = ''; D.busy = true; state('think');
    const ui = o.turn(text, opt || {});
    const ctrl = new AbortController(); D.ctrl = ctrl;
    let spoken = 0, all = '';
    const speakNew = fin => {
      const sp = mathSpeak(speakable(all, fin)); let cut = sp.slice(spoken);
      for (;;) { const m = /^([\s\S]*?[.!?:])(\s|$)/.exec(cut); if (!m || (!fin && m[1].trim().length < 6)) break; if (m[1].trim().length > 1) { voxSay(m[1].trim()); state('speak'); } spoken += m[0].length; cut = sp.slice(spoken); if (!cut.trim()) break; }
      if (fin && cut.trim()) { voxSay(cut.trim()); spoken = sp.length; }
    };
    try {
      all = await e12stream(o.body(text, opt || {}), (c, a) => { if (g !== D.gen) return; all = a; D.lastOut = a; ui.update(a, false); speakNew(false); }, ctrl.signal);
      if (g !== D.gen) return;
      ui.update(all, true); speakNew(true); o.done && o.done(text, all);
    } catch (e) { if (g === D.gen && e.name !== 'AbortError') ui.error(e.message); }
    if (g === D.gen) { D.busy = false; D.ctrl = null; setTimeout(idle, 120); }
  };
  D.start = async () => {
    voxUnlock(); D.on = true;
    VOX.onIdle = () => { setTimeout(idle, 250); };
    D.ear = makeEar({
      min: 0.02, silence: 850, frame: 2048, echo: voxEcho,
      onStart: barge => { if (!D.on) return; if (barge || voxBusy()) { voxStop(); state('listen'); } },
      onUtterance: async wav => {
        if (!D.on || D.muted) return;
        let t = '';
        try { t = (await hear(wav)).trim(); } catch (e) { toast(e.message); return; }
        if (!t || t.length < 2 || /^[\s.,!?…-]+$/.test(t)) { idle(); return; }
        if (isEcho(t)) { idle(); return; }
        D.ask(t, { voice: true });
      },
    });
    try { await D.ear.start(); state('listen'); return true; }
    catch (e) { D.ear = null; state('off'); toast('The microphone is not allowed. You can type with the keyboard.'); return false; }
  };
  D.stop = () => { D.on = false; D.gen++; if (D.ctrl) { try { D.ctrl.abort(); } catch (e) {  } } if (D.ear) D.ear.stop(); D.ear = null; voxStop(); VOX.onIdle = null; state('off'); };
  D.mute = m => { D.muted = m; if (D.ear) D.ear.paused = m; idle(); };
  D.interrupt = () => { if (voxBusy()) { voxStop(); idle(); } };
  D.level = () => (D.ear ? Math.min(1, (D.ear.lvlN || 0) * 0.6) : 0);
  return D;
}
const TSTATE = { listen: 'listening', think: 'thinking', speak: 'speaking · you can interrupt her by voice', off: 'microphone off' };

function openTalk(o) {
  o = o || {};
  if (!e12ok()) { openE12Hub(); return; }
  const st = e12Stage('talk', 0);
  const ctx = o.ctx || null, ids = ctx && ctx.lid ? [ctx.lid] : (o.ids || examLessons());
  const hist = [];
  $('.in', st).innerHTML = '<section class="talk"><div class="tkhead"><div class="orb small" id="torb" data-s="off"><div class="tk">' + tocka('') + '</div><i class="ring r1"></i><i class="ring r2"></i></div><div><div class="lbl">Talk with Dot ' + E12MARK + '</div><div class="ost mono" id="tst">turning on the microphone</div></div></div>' +
    (ctx ? '<div class="tuctx"><span class="lbl">' + esc(ctx.title) + '</span><p>' + esc(ctx.text.replace(/^NALOGA: /, '').split('\nCorrect')[0].slice(0, 240)) + '</p></div>' : '<p class="note tkintro">Talk as you would with a classmate. Dot listens all the time, answers by voice and draws graphs, equations and derivations on the screen. You can interrupt her while she speaks.</p>') +
    '<div class="tkmsgs" id="tmsgs"></div></section>';
  $('.sfoot', st).innerHTML = '<button class="btn ghost" data-type style="flex:0 0 auto" aria-label="Piši">' + ic('chat', 16) + '</button><button class="btn ghost" data-mute style="flex:0 0 auto" aria-label="Utišaj mikrofon">' + ic('mic', 16) + '</button><button class="btn acc" data-end>End the conversation</button>';
  const orb = $('#torb', st), ost = $('#tst', st), msgs = $('#tmsgs', st);
  const D = makeDuplex({
    state: s => { orb.dataset.s = s; ost.textContent = TSTATE[s] || s; },
    body: (text, op) => ({ kind: 'voice', snov: snovOf(ids), history: hist.slice(-12), text: (!hist.length && ctx ? ctx.text + '\n\n' : '') + text, voice: !!op.voice }),
    turn: (text, op) => {
      const me = document.createElement('div'); me.className = 'msg me'; me.textContent = text; if (!op.hidden) msgs.appendChild(me);
      const tk = document.createElement('div'); tk.className = 'msg tk tx'; tk.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>'; msgs.appendChild(tk);
      (op.hidden ? tk : me).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      let up = null;
      return { update: (all, fin) => { if (!up) up = vizStream(tk); up(all, fin); }, error: m => { tk.innerHTML = '<span class="err">' + esc(m) + '</span>'; } };
    },
    done: (text, out) => { hist.push({ role: 'user', content: (!hist.length && ctx ? ctx.text + '\n\n' : '') + text }, { role: 'assistant', content: out }); },
  });
  let raf = 0; const pulse = () => { orb.style.setProperty('--lv', D.level().toFixed(3)); raf = requestAnimationFrame(pulse); }; pulse();
  E12.cleanup.push(() => { cancelAnimationFrame(raf); D.stop(); });
  orb.onclick = () => D.interrupt();
  $('[data-end]', st).onclick = () => { e12cleanup(); closeStage(); };
  $('[data-mute]', st).onclick = e => { D.mute(!D.muted); e.currentTarget.classList.toggle('on', D.muted); };
  $('[data-type]', st).onclick = () => typeBox('Ask Dot', t => D.ask(t, {}));
  D.start().then(okm => { if (o.seed) D.ask(o.seed, {}); else if (okm && !ctx) {  D.ask('Greet me in one short sentence and ask what I would like to understand.', { hidden: true }); } else if (ctx) D.ask('Help me with this task. First ask me where I am stuck.', {}); });
}
function typeBox(title, cb) {
  const d = document.createElement('div'); d.className = 'modal';
  d.innerHTML = '<div class="card pad ticks"><h3>' + esc(title) + '</h3><textarea rows="3" id="tbx" style="width:100%"></textarea><div class="row"><button class="btn ghost" data-no>Cancel</button><button class="btn acc" data-yes>Send</button></div></div>';
  document.body.appendChild(d); setTimeout(() => $('#tbx', d).focus(), 30);
  const go = () => { const t = $('#tbx', d).value.trim(); d.remove(); if (t) cb(t); };
  $('#tbx', d).onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go(); } };
  d.onclick = e => { if (e.target === d || e.target.closest('[data-no]')) d.remove(); else if (e.target.closest('[data-yes]')) go(); };
}

function tutorVoice(btn) {
  const el = TUT.el; if (!el) return;
  if (TUT.dx) { TUT.dx.stop(); TUT.dx = null; btn.classList.remove('on'); const bar = $('.tuvo', el); if (bar) bar.remove(); return; }
  btn.classList.add('on');
  $('.tum', el).insertAdjacentHTML('beforebegin', '<div class="tuvo"><div class="orb tiny" data-s="off"><div class="tk">' + tocka('') + '</div><i class="ring r1"></i></div><span class="mono" data-vs>turning on the microphone</span><button class="chip" data-vx>Stop</button></div>');
  const bar = $('.tuvo', el), orb = $('.orb', bar), vs = $('[data-vs]', bar), msgs = $('.tum', el);
  const D = makeDuplex({
    state: s => { orb.dataset.s = s; vs.textContent = TSTATE[s] || s; },
    body: (text, op) => { const c = TUT.ctx || {}; const first = !TUT.hist.length; return { kind: 'voice', snov: snovOf([c.lid].filter(Boolean)), history: TUT.hist.slice(-12), text: (first && c.text ? c.text + '\n\n' : '') + text, voice: !!op.voice }; },
    turn: text => {
      const idl = $('.tuidle', msgs); if (idl) idl.remove();
      const me = document.createElement('div'); me.className = 'msg me'; me.textContent = text; msgs.appendChild(me);
      const tk = document.createElement('div'); tk.className = 'msg tk tx'; tk.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>'; msgs.appendChild(tk);
      me.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      let up = null; return { update: (a, f) => { if (!up) up = vizStream(tk); up(a, f); }, error: m => { tk.innerHTML = '<span class="err">' + esc(m) + '</span>'; } };
    },
    done: (text, out) => { const c = TUT.ctx || {}; TUT.hist.push({ role: 'user', content: (!TUT.hist.length && c.text ? c.text + '\n\n' : '') + text }, { role: 'assistant', content: out }); tutorChips(el); },
  });
  TUT.dx = D;
  let raf = 0; const pulse = () => { if (!bar.isConnected) { cancelAnimationFrame(raf); return; } orb.style.setProperty('--lv', D.level().toFixed(3)); raf = requestAnimationFrame(pulse); }; pulse();
  $('[data-vx]', bar).onclick = () => tutorVoice(btn);
  orb.onclick = () => D.interrupt();
  D.start();
}

const PKEYS = [['·', '·'], ['/', '/'], ['(', '('], [')', ')'], ['²', '²'], ['√(', '√'], ['Δ', 'Δ'], ['=', '='], ['−', '−'], ['+', '+'], ['·10^', '·10ⁿ'], ['.', '.'], [' m/s', 'm/s'], [' km/h', 'km/h'], [' m/s²', 'm/s²'], [' s', 's'], [' m', 'm'], [' kg', 'kg']];
function keysBar(cls) { return '<div class="mkeys ' + (cls || '') + '" role="group" aria-label="Math symbols">' + PKEYS.map(k => '<button type="button" class="mk" data-ins="' + esc(k[0]) + '">' + esc(k[1]) + '</button>').join('') + '</div>'; }
function bindKeys(root, getInput) {
  root.addEventListener('pointerdown', e => { if (e.target.closest('[data-ins]')) e.preventDefault(); });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-ins]'); if (!b) return;
    const inp = getInput(); if (!inp) return;
    const s = inp.selectionStart ?? inp.value.length, en = inp.selectionEnd ?? s, t = b.dataset.ins;
    inp.value = inp.value.slice(0, s) + t + inp.value.slice(en); const c = s + t.length; inp.setSelectionRange(c, c); inp.focus();
    inp.dispatchEvent(new Event('input', { bubbles: true })); sfx.tap();
  });
}

function litTol(n) { n = unpar(n); if (n && n.t === 'num') { const v = Math.abs(n.v * (n.f || 1)), sig = String(n.s).replace(/·10.*$/, '').replace(/[.,]/, '').replace(/^0+/, '').length || 1; return Math.pow(10, Math.floor(Math.log10(v || 1)) - sig + 1) * 0.5 * (n.f || 1) + v * 0.015; } return null; }

function procEval(lines) {
  const V = {}, out = [];
  lines.forEach((raw, i) => {
    const r = { i, raw, st: '', val: null, def: null, msg: '' };
    const t = raw.trim(); if (!t) { out.push(r); return; }
    let n; try { n = mparse(t); } catch (e) { r.st = 'syn'; r.msg = 'cannot read this notation'; out.push(r); return; }
    const items = n.t === 'rel' ? n.items : [n], ops = n.t === 'rel' ? n.ops : [];
    const vals = items.map(x => { try { const v = mev(x, V); return isFinite(v) ? v : null; } catch (e) { return null; } });
    const first = unpar(items[0]), lhsVar = items.length > 1 && first.t === 'id' ? mkey(first) : null;
    const known = vals.map((v, k) => (v !== null && !(k === 0 && lhsVar && V[lhsVar] === undefined) ? k : -1)).filter(k => k >= 0);
    if (ops.every(o => o === '=' || o === '≈') && known.length >= 2) {
      const ref = vals[known[0]];
      for (const k of known.slice(1)) { const lt = litTol(items[k]), d = Math.abs(vals[k] - ref); if (d > Math.max(lt || 0, 0.02 * Math.max(Math.abs(ref), Math.abs(vals[k])), 1e-12)) { r.st = 'bad'; r.msg = mfmt(ref) + ' ≠ ' + mfmt(vals[k]); break; } }
    }
    if (known.length) r.val = vals[known[known.length - 1]];
    if (lhsVar && known.length && r.st !== 'bad') { V[lhsVar] = vals[known[known.length - 1]]; r.def = lhsVar; }
    if (!r.st) r.st = known.length >= 2 ? 'ok' : known.length ? 'val' : 'sym';
    const miss = [...mvars(n)].filter(v => V[v] === undefined && v !== lhsVar);
    if (r.st === 'sym' && miss.length) r.msg = 'missing ' + miss.slice(0, 2).join(', ');
    out.push(r);
  });
  return out;
}
function openProc(o) {
  o = o || {};
  const old = $('.procov'); if (old) old.remove();
  const ctx = o.ctx || null, key = ctx ? ctx.key : 'free';
  S.proc = S.proc || {};
  const saved = S.proc[key] || {}, state = { lines: (saved.lines && saved.lines.length ? saved.lines : ['']).slice(0, 40), task: saved.task || '', res: null, cur: 0 };
  const ov = document.createElement('div'); ov.className = 'procov';
  ov.innerHTML = '<div class="proc"><div class="prh"><button class="ibtn" data-px aria-label="Zapri">' + iv('x', 18) + '</button><div><b>Working</b><span class="mono">calculator · ' + E12MARK + '</span></div><span class="sp"></span><button class="btn acc" data-chk>' + iv('spark', 16) + '<span>Check<span class="hm"> with E12</span></span></button></div>' +
    '<div class="prb"><div class="prtask card">' + (ctx ? '<span class="lbl">' + esc(ctx.title || 'Task') + '</span><p>' + esc(ctx.text.replace(/^NALOGA: /, '').split('\nCorrect')[0].slice(0, 700)) + '</p>' : '<span class="lbl">Task</span><textarea id="prt" rows="3" placeholder="Copy the task or take one from the bank …">' + esc(state.task) + '</textarea><div class="row"><button class="chip" data-pick>' + iv('besedilne', 14) + ' Give me a task</button><button class="chip" data-pickh>' + iv('vecstopenjske', 14) + ' Harder</button></div>') + '</div>' +
    '<div class="prhelp note">Write as in your notebook: given data (<span class="mono">v0 = 72 km/h = 20 m/s</span>), equation, rearranging, substitution with units, result. The calculator evaluates every line as you go and warns about calculation errors; it converts units by itself.</div>' +
    '<div class="prlines" id="prl"></div><button class="chip prplus" data-add>+ line</button><div id="prres"></div></div>' + keysBar('prkeys') + '</div>';
  document.body.appendChild(ov); document.body.classList.add('procing');
  const box = $('#prl', ov);
  const persist = () => { S.proc[key] = { lines: state.lines, task: ctx ? '' : (($('#prt', ov) || {}).value || ''), t: Date.now() }; const ks = Object.keys(S.proc).sort((a, b) => (S.proc[b].t || 0) - (S.proc[a].t || 0)); ks.slice(20).forEach(k => delete S.proc[k]); save(); };
  const render = () => {
    box.innerHTML = state.lines.map((l, i) => '<div class="pl" data-i="' + i + '"><span class="pln mono">' + (i + 1) + '</span><div class="plc"><textarea class="pli" rows="1" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="' + (i === 0 ? 'e.g. v0 = 72 km/h = 20 m/s' : '') + '">' + esc(l) + '</textarea><div class="plp"></div><div class="plx"></div></div><span class="plr"></span></div>').join('');
    refresh(); grow();
  };

  const grow = el => (el ? [el] : $$('.pli', box)).forEach(t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; });
  const refresh = () => {
    const ev = procEval(state.lines);
    ev.forEach(r => {
      const row = $('.pl[data-i="' + r.i + '"]', box); if (!row) return;
      $('.plp', row).innerHTML = r.raw.trim() ? mathHTML(r.raw) : '';
      const chip = $('.plr', row);
      row.classList.toggle('warn', r.st === 'bad' || r.st === 'syn');
      chip.className = 'plr mono ' + r.st;
      chip.innerHTML = r.st === 'bad' ? '⚠ ' + esc(r.msg) : r.st === 'syn' ? '?' : r.st === 'ok' ? '✓' + (r.def ? ' ' + esc(r.def) : '') : r.st === 'val' && r.val !== null ? '= ' + esc(mfmt(r.val)) + (r.def ? '' : '') : r.msg ? esc(r.msg) : '';
      chip.title = r.st === 'val' || r.st === 'ok' ? 'Value in SI base units: ' + mfmt(r.val) : r.msg;
    });
  };
  const focus = i => { const inp = $('.pl[data-i="' + i + '"] .pli', box); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } state.cur = i; };
  box.addEventListener('input', e => { const row = e.target.closest('.pl'); if (!row) return; if (/\n/.test(e.target.value)) { const i = +row.dataset.i, parts = e.target.value.split('\n'); state.lines[i] = parts[0]; state.lines.splice(i + 1, 0, parts.slice(1).join(' ')); render(); focus(i + 1); persist(); return; } grow(e.target); state.lines[+row.dataset.i] = e.target.value; state.res = null; $$('.pl', box).forEach(x => x.classList.remove('rok', 'rbad', 'rwarn')); $$('.plx', box).forEach(x => { x.innerHTML = ''; }); refresh(); persist(); });
  box.addEventListener('focusin', e => { const row = e.target.closest('.pl'); if (row) { state.cur = +row.dataset.i; $$('.pl', box).forEach(x => x.classList.toggle('ed', x === row)); } });
  box.addEventListener('keydown', e => {
    const row = e.target.closest('.pl'); if (!row) return; const i = +row.dataset.i;
    if (e.key === 'Enter') { e.preventDefault(); state.lines.splice(i + 1, 0, ''); render(); focus(i + 1); persist(); }
    else if (e.key === 'Backspace' && !e.target.value && state.lines.length > 1) { e.preventDefault(); state.lines.splice(i, 1); render(); focus(Math.max(0, i - 1)); persist(); }
    else if (e.key === 'ArrowUp' && i > 0) { e.preventDefault(); focus(i - 1); }
    else if (e.key === 'ArrowDown' && i < state.lines.length - 1) { e.preventDefault(); focus(i + 1); }
  });
  bindKeys($('.prkeys', ov), () => { const r = $('.pl[data-i="' + state.cur + '"] .pli', box); return r; });
  { const kb = $('.prkeys', ov); const endc = () => kb.classList.toggle('end', kb.scrollLeft + kb.clientWidth >= kb.scrollWidth - 4); kb.addEventListener('scroll', endc, { passive: true }); requestAnimationFrame(endc); }
  $('[data-add]', ov).onclick = () => { state.lines.push(''); render(); focus(state.lines.length - 1); };
  const close = () => { ov.remove(); document.body.classList.remove('procing'); };
  $('[data-px]', ov).onclick = close;
  const pick = async hard => {
    try {
      const d = await e12api('bank/pick', { lids: examLessons().slice(-6), vrsta: hard ? 'vecstopenjske' : 'besedilne', lvl: hard ? 4 : 3, n: 1 });
      const t = (d.tasks || [])[0]; if (!t) { toast('The bank is empty for this material.'); return; }
      const b = t.body || {}; const p = (b.parts || [])[0] || {};
      $('#prt', ov).value = (b.text || '') + ' ' + (p.q || ''); state.ref = (p.sol || []).join(' ; ') + (p.a !== undefined ? ' Result: ' + p.a + ' ' + (p.unit || '') : ''); persist();
    } catch (e) { toast(e.message); }
  };
  if (!ctx) { $('[data-pick]', ov).onclick = () => pick(false); $('[data-pickh]', ov).onclick = () => pick(true); $('#prt', ov).oninput = persist; }
  $('[data-chk]', ov).onclick = async e => {
    if (!e12ok()) { toast('Checking with E12 needs your OpenRouter key (Profile).'); return; }
    const lines = state.lines.map(x => x.trim()).filter(Boolean); if (!lines.length) { toast('Write the working first.'); return; }
    const naloga = ctx ? ctx.text : (($('#prt', ov) || {}).value || '').trim() + (state.ref ? '\nReference solution: ' + state.ref : '');
    if (!naloga.trim()) { toast('Write or choose a task.'); return; }
    const ev = procEval(state.lines);
    const stroj = ev.filter(r => r.raw.trim()).map(r => (r.i + 1) + ': ' + (r.st === 'bad' ? 'MISMATCH ' + r.msg : r.st === 'syn' ? 'the notation cannot be read' : r.val !== null ? 'value in SI ' + mfmt(r.val) : 'symbolic')).join('\n');
    const done = busyBtn(e.currentTarget, 'E12 is checking');
    try {
      const d = await e12api('proc', { naloga, vrstice: state.lines.map((x, i) => (i + 1) + ': ' + x), stroj, snov: snovOf(ctx && ctx.lid ? [ctx.lid] : examLessons().slice(-4)) });
      state.res = d.result || {}; showRes(state.res, naloga);
      S.procN = (S.procN || 0) + 1; save();
    } catch (er) { toast(er.message); }
    done();
  };
  function showRes(R, naloga) {
    (R.vrstice || []).forEach(v => {
      const i = (+v.i || 0) - 1, row = $('.pl[data-i="' + i + '"]', box); if (!row) return;
      const k = v.ocena === 'ok' ? 'rok' : v.ocena === 'napaka' ? 'rbad' : 'rwarn'; row.classList.add(k);
      if (v.ocena !== 'ok' || v.komentar) $('.plx', row).innerHTML = '<div class="plfb ' + k + '"><span class="lbl">' + esc(({ podatki: 'Given data', pretvorba: 'Conversion', enacba: 'Equation', izrazanje: 'Rearranging', vstavljanje: 'Substitution', racun: 'Calculation', enota: 'Unit', mesta: 'Significant figures', rezultat: 'Result' })[v.kaj] || v.kaj || (v.ocena === 'ok' ? 'Correct' : 'Warning')) + '</span><p>' + vzInline(v.komentar || '') + '</p>' + (v.popravek ? '<div class="plfix">' + mathHTML(v.popravek) + '</div>' : '') + '</div>';
    });
    const good = R.rezultat === 'pravilen';
    $('#prres', ov).innerHTML = '<div class="card prsum ' + (good ? 'ok' : 'bad') + '"><div class="tk">' + tocka(good && !(R.manjka || []).length ? 'happy' : good ? '' : 'sad') + '</div><div><div class="lbl">' + E12MARK + '</div><h3>' + (R.tocke !== undefined ? fmt(R.tocke, 1).replace(',0', '') + ' / ' + (R.max || 4) + ' points' : good ? 'Correct' : 'Not right yet') + '</h3><p>' + vzInline(R.povzetek || '') + '</p>' +
      (R.pravilno ? '<p class="mono">Correct result: ' + mathHTML(R.pravilno) + '</p>' : '') +
      ((R.manjka || []).length ? '<div class="row">' + R.manjka.map(m => '<span class="chip bad">' + esc(m) + '</span>').join('') + '</div>' : '') +
      (R.naslednji ? '<p class="note">Next: ' + vzInline(R.naslednji) + '</p>' : '') +
      '<div class="row"><button class="chip acc" data-ptalk>' + iv('wave', 14) + ' Talk about the mistakes</button>' + (o.q && $('#ni') && !$('#ni').disabled ? '<button class="chip" data-pput>Put the result into the task</button>' : '') + '</div></div></div>';
    if (good) sfx.ok(12); else sfx.bad();
    $('[data-ptalk]', ov).onclick = () => { close(); openTalk({ ctx: { key: 'proc:' + key, lid: ctx && ctx.lid, title: 'My working', text: naloga + '\n\nMY WORKING:\n' + state.lines.join('\n') + '\n\nE12 GRADE: ' + (R.povzetek || '') }, seed: 'Explain the mistakes in my working and how to fix them.' }); };
    const put = $('[data-pput]', ov); if (put) put.onclick = () => { const ev = procEval(state.lines).filter(r => r.raw.trim()); const last = ev[ev.length - 1]; const m = last && /([-−]?[0-9]+(?:[.,][0-9]+)?(?:\s?·\s?10\^?-?[0-9⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)\s*[A-Za-z/²³µ]*\s*$/.exec(last.raw); if (m) { const ni = $('#ni'); ni.value = m[1].replace('-', '−'); ni.dispatchEvent(new Event('input', { bubbles: true })); close(); toast('The result is in the task. Check the unit and press Check.'); } else toast('There is no numerical result in the last line.'); };
    $('#prres', ov).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  }
  render(); setTimeout(() => focus(state.lines.length - 1), 60);
}

const EQS = [
  { id: 'hit', lvl: 1, lid: 'hitrost', eq: 'v = Δx/Δt', u: { v: 'm/s', Δx: 'm', Δt: 's' }, r: { Δx: [20, 900], Δt: [4, 120] }, c: { Δx: ['·Δt', '⇄'], Δt: ['·Δt', ':v', '⇄'] } },
  { id: 'pos', lvl: 1, lid: 'pospesek', eq: 'a = Δv/Δt', u: { a: 'm/s²', Δv: 'm/s', Δt: 's' }, r: { Δv: [2, 30], Δt: [2, 20] }, c: { Δv: ['·Δt', '⇄'], Δt: ['·Δt', ':a', '⇄'] } },
  { id: 'gos', lvl: 1, lid: 'izpeljane', eq: 'ρ = m/V', u: { ρ: 'kg/m³', m: 'kg', V: 'm³' }, r: { m: [0.5, 40], V: [0.001, 0.05] }, c: { m: ['·V', '⇄'], V: ['·V', ':ρ', '⇄'] } },
  { id: 'rel', lvl: 1, lid: 'napake', eq: 'δ = Δx/x', u: { δ: '', Δx: 'cm', x: 'cm' }, r: { Δx: [0.1, 2], x: [5, 120] }, c: { Δx: ['·x', '⇄'], x: ['·x', ':δ', '⇄'] } },
  { id: 'vol', lvl: 1, lid: 'kolicine', eq: 'V = a·b·c', u: { V: 'm³', a: 'm', b: 'm', c: 'm' }, r: { a: [0.2, 3], b: [0.2, 3], c: [0.2, 3] }, c: { c: [':(a·b)', '⇄'] } },
  { id: 'enak', lvl: 2, lid: 'premo', eq: 'x = x0 + v·t', u: { x: 'm', x0: 'm', v: 'm/s', t: 's' }, r: { x0: [0, 50], v: [1, 30], t: [1, 60] }, c: { t: ['−x0', ':v', '⇄'], v: ['−x0', ':t', '⇄'] } },
  { id: 'vkon', lvl: 2, lid: 'pospeseno', eq: 'v = v0 + a·t', u: { v: 'm/s', v0: 'm/s', a: 'm/s²', t: 's' }, r: { v0: [0, 15], a: [0.5, 5], t: [1, 20] }, c: { a: ['−v0', ':t', '⇄'], t: ['−v0', ':a', '⇄'], v0: ['−a·t', '⇄'] } },
  { id: 'tpos', lvl: 2, lid: 'pospeseno', eq: 't = (v − v0)/a', u: { t: 's', v: 'm/s', v0: 'm/s', a: 'm/s²' }, r: { v0: [1, 10], v: [11, 35], a: [1, 5] }, c: { v: ['·a', '+v0', '⇄'], v0: ['·a', '+v0', '−t·a'] } },
  { id: 'gosk', lvl: 2, lid: 'izpeljane', eq: 'ρ = m/(a·b·c)', u: { ρ: 'kg/m³', m: 'kg', a: 'm', b: 'm', c: 'm' }, r: { m: [0.2, 9], a: [0.05, 0.4], b: [0.05, 0.4], c: [0.05, 0.4] }, c: { a: ['·(a·b·c)', ':(ρ·b·c)', '⇄'] } },
  { id: 'krog', lvl: 2, lid: 'hitrost', eq: 'v = 2·π·r/t', u: { v: 'm/s', r: 'm', t: 's' }, r: { r: [0.5, 20], t: [1, 60] }, c: { r: ['·t', ':(2·π)', '⇄'], t: ['·t', ':v', '⇄'] } },
  { id: 'povp', lvl: 2, lid: 'hitrost', eq: 'v_p = (v1 + v2)/2', u: { vp: 'm/s', v1: 'm/s', v2: 'm/s' }, r: { v1: [2, 20], v2: [2, 20] }, c: { v2: ['·2', '−v1', '⇄'] } },
  { id: 'pot0', lvl: 2, lid: 'pospeseno', eq: 'x = a·t²/2', u: { x: 'm', a: 'm/s²', t: 's' }, r: { a: [0.5, 5], t: [1, 15] }, c: { a: ['·2', ':t²', '⇄'], t: ['·2', ':a', '√', '⇄'] } },
  { id: 'pot', lvl: 3, lid: 'pospeseno', eq: 'x = v0·t + a·t²/2', u: { x: 'm', v0: 'm/s', a: 'm/s²', t: 's' }, r: { v0: [1, 15], a: [0.5, 4], t: [1, 12] }, c: { a: ['−v0·t', '·2', ':t²', '⇄'], v0: ['−a·t²/2', ':t', '⇄'] } },
  { id: 'potp', lvl: 3, lid: 'pospeseno', eq: 'x = (v0 + v)/2·t', u: { x: 'm', v0: 'm/s', v: 'm/s', t: 's' }, r: { v0: [1, 10], v: [11, 30], t: [2, 20] }, c: { t: ['·2', ':(v0 + v)', '⇄'], v: ['·2', ':t', '−v0', '⇄'] } },
  { id: 'brez', lvl: 3, lid: 'pospeseno', eq: 'v² = v0² + 2·a·x', gen: 'x = (v² − v0²)/(2·a)', u: { v: 'm/s', v0: 'm/s', a: 'm/s²', x: 'm' }, r: { v0: [1, 10], v: [11, 35], a: [0.5, 5] }, c: { x: ['−v0²', ':(2·a)', '⇄'], a: ['−v0²', ':(2·x)', '⇄'], v0: ['−2·a·x', '√', '⇄'] } },
  { id: 'zav', lvl: 3, lid: 'pojemajoce', eq: 'x = v0·t − a·t²/2', u: { x: 'm', v0: 'm/s', a: 'm/s²', t: 's' }, r: { v0: [12, 30], a: [1, 4], t: [1, 4] }, c: { a: ['+a·t²/2', '−x', '·2', ':t²', '⇄'] } },
  { id: 'vsq', lvl: 4, lid: 'pospeseno', eq: 'v = √(2·a·x)', u: { v: 'm/s', a: 'm/s²', x: 'm' }, r: { a: [0.5, 5], x: [5, 120] }, c: { x: ['²', ':(2·a)', '⇄'], a: ['²', ':(2·x)', '⇄'] } },
  { id: 'apos', lvl: 4, lid: 'pojemajoce', eq: 'a = (v² − v0²)/(2·x)', u: { a: 'm/s²', v: 'm/s', v0: 'm/s', x: 'm' }, r: { v0: [1, 10], v: [11, 30], x: [10, 200] }, c: { v: ['·(2·x)', '+v0²', '√', '⇄'], x: ['·(2·x)', ':a', ':2', '⇄'] } },
  { id: 'vr', lvl: 4, lid: 'pojemajoce', eq: 's = v·tr + v²/(2·a)', u: { s: 'm', v: 'm/s', tr: 's', a: 'm/s²' }, r: { v: [8, 35], tr: [0.6, 1.5], a: [3, 8] }, c: { a: ['−v·tr', '·(2·a)', ':(2·(s − v·tr))', '⇄'], tr: ['−v²/(2·a)', ':v', '⇄'] } },
  { id: 'dve', lvl: 4, lid: 'hitrost', eq: 't = Δx/v1 + Δx/v2', u: { t: 's', Δx: 'm', v1: 'm/s', v2: 'm/s' }, r: { Δx: [100, 1200], v1: [2, 12], v2: [2, 12] }, c: { v2: ['−Δx/v1', '·v2', ':(t − Δx/v1)', '⇄'] } },
];
const EQ_BY = Object.fromEntries(EQS.map(e => [e.id, e]));
const eqItems = () => EQS.flatMap(e => Object.keys(e.c).map(t => ({ e, t, k: e.id + ':' + t })));
const opParse = s => { const op = s[0], term = s.slice(1); return { op: op === '−' ? '-' : op, term }; };
const opHTML = s => { const { op, term } = opParse(s); return op === '⇄' || op === '√' || op === '²' ? '<span class="mono">' + esc(opLabel(s)) + '</span>' : mathHTML(({ '+': '+', '-': '−', '·': '·', ':': ':' }[op] || op) + ' ' + term); };
const opLabel = s => { const { op, term } = opParse(s); return op === '⇄' ? 'swap sides' : op === '√' ? 'square root of both sides' : op === '²' ? 'square both sides' : ({ '+': '+', '-': '−', '·': '·', ':': ':' }[op] || op) + ' ' + term; };
function openEq() {
  const st = e12Stage('eq', 0);
  const P = S.eqs = S.eqs || {};
  const done = it => (P[it.k] || {}).n || 0;
  const items = eqItems();
  const lv = [1, 2, 3, 4];
  $('.in', st).innerHTML = '<section class="pp eqw"><div class="pph"><div class="lbl">Exercises</div><h2>Rearranging equations</h2><p class="note">You express the unknown step by step, as in your notebook: you do the same operation on both sides. Every line is checked as you go, and at the end you put in the numbers. ' + items.filter(it => done(it)).length + ' of ' + items.length + ' solved.</p></div>' +
    '<button class="card eqgo ticks" data-rand><span class="vi">' + iv('eq', 22) + '</span><span><b>Next by difficulty</b><small>picks an equation you have not solved yet</small></span><span class="ar">→</span></button>' +
    lv.map(l => '<div class="lbl ppg">Level ' + l + '</div><div class="eqgrid">' + items.filter(it => it.e.lvl === l).map(it => '<button class="eqc' + (done(it) ? ' done' : '') + '" data-k="' + it.k + '"><span class="eqe">' + mathHTML(it.e.eq) + '</span><span class="eqt mono">express ' + mathHTML(it.t) + (done(it) ? ' · ✓' : '') + '</span></button>').join('') + '</div>').join('') + '</section>';
  $('.in', st).onclick = e => {
    const b = e.target.closest('[data-k]'); if (b) { sfx.tap(); const [id, t] = b.dataset.k.split(':'); eqRun(EQ_BY[id], t); return; }
    if (e.target.closest('[data-rand]')) { sfx.tap(); const next = items.filter(it => !done(it)).sort((a, b) => a.e.lvl - b.e.lvl)[0] || items[Math.floor(Math.random() * items.length)]; eqRun(next.e, next.t); }
  };
}
function eqRun(E, target) {
  const st = e12Stage('eq', 0.05);
  const orig = E.eq, gen = E.gen || E.eq, path = E.c[target] || [];
  const rows = []; let cur = orig, hint = 0, solved = false, pend = null;
  $('.in', st).innerHTML = '<section class="eqrun"><div class="eqhead card ticks"><div class="lbl">Express ' + mathHTML(target) + '</div><div class="eqbig">' + mathHTML(orig, 'big') + '</div></div>' +
    '<div class="eqrows" id="eqr"></div>' +
    '<div class="card eqin"><div class="eqops">' + ['+', '−', '·', ':'].map(o => '<button class="eqop" data-op="' + o + '">' + o + ' ▢</button>').join('') + '<button class="eqop" data-op="²">x²</button><button class="eqop" data-op="√">√</button><button class="eqop" data-op="⇄">⇄</button></div>' +
    '<div class="eqterms" id="eqt" hidden></div>' +
    '<div class="eqline"><input id="eqi" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Write the next line or choose an operation" enterkeyhint="go"><button class="btn acc" data-ok>Check</button></div><div class="eqprev" id="eqp"></div>' + keysBar('eqkeys') + '</div></section>';
  $('.sfoot', st).innerHTML = '<button class="btn ghost" data-list aria-label="Seznam vaj">' + iv('mix', 16) + '<span class="hm"> List</span></button><button class="btn ghost" data-hint>' + ic('bolt', 16) + ' Hint</button>' + (e12ok() ? '<button class="btn ghost" data-tk>' + iv('wave', 16) + ' Dot</button>' : '');
  $('.sfoot', st).classList.add('eqf');
  const R = $('#eqr', st), inp = $('#eqi', st), prev = $('#eqp', st), terms = $('#eqt', st);
  bindKeys($('.eqkeys', st), () => inp);
  inp.oninput = () => { prev.innerHTML = inp.value.trim() ? mathHTML(inp.value) : ''; };
  const addRow = (line, op, res) => {
    const d = document.createElement('div'); d.className = 'eqrow ' + (res.ok ? 'ok' : 'bad');
    d.innerHTML = '<span class="eqm">' + (res.ok ? '✓' : '✕') + '</span><span class="eqx">' + mathHTML(line) + '</span><span class="eqa">' + (op ? opHTML(op) : '') + '</span>' + (res.ok ? '' : '<p class="eqwhy">' + esc({ 'ne velja': 'This line no longer holds. Check whether you did the same on BOTH sides and cancelled correctly.', prazna: 'This line always holds, but it says nothing about ' + target + '. Keep the unknown in the equation.', zapis: 'I cannot read this. Use ·, / and brackets.', 'ni enačba': 'A line must be an equation with one = sign.', neznana: 'The line contains a quantity that is not in the equation.' }[res.why] || 'Not correct.') + '</p>');
    R.appendChild(d); d.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  };
  const termsOf = src => { try { const e = mparse(src); const out = new Map(); e.items.forEach(side => { msum(side).forEach(t => { const s = mstr(t.n); out.set(s, 1); const f = mprodF(t.n); f.num.concat(f.den).forEach(x => out.set(mstr(x), 1)); }); }); return [...out.keys()].filter(s => s.length < 26 && s !== '1').slice(0, 12); } catch (e) { return []; } };
  const submit = (line, op) => {
    line = String(line || '').trim(); if (!line) return;
    const res = meqCheck(gen, line, target, E.r);
    addRow(line, op, res);
    if (res.ok) { cur = line; sfx.tap(); setRuler(Math.min(0.9, 0.1 + rows.length * 0.18)); rows.push({ line, op }); inp.value = ''; prev.innerHTML = ''; if (res.solved) win(line); }
    else { sfx.bad(); buzz([20, 30, 20]); S.eqMiss = (S.eqMiss || 0) + 1; }
  };
  const applyOp = (op, term) => {
    try { const next = mapply(cur, op === '−' ? '-' : op, term); inp.value = next; prev.innerHTML = mathHTML(next); pend = op + (term || ''); inp.focus(); toast('Both sides rearranged. Simplify and check.'); }
    catch (e) { toast('I cannot do this operation on this line.'); }
  };
  $('.eqops', st).onclick = e => {
    const b = e.target.closest('[data-op]'); if (!b || solved) return; const op = b.dataset.op;
    if (op === '²' || op === '√' || op === '⇄') { applyOp(op); terms.hidden = true; return; }
    const list = termsOf(cur);
    terms.hidden = false; terms.dataset.op = op;
    terms.innerHTML = '<span class="lbl">' + op + ' on both sides:</span>' + list.map(t => '<button class="chip" data-term="' + esc(t) + '">' + mathHTML(t) + '</button>').join('') + '<input id="eqtc" placeholder="drugo …" autocomplete="off"><button class="chip acc" data-tc>OK</button>';
  };
  terms.onclick = e => {
    const t = e.target.closest('[data-term]'); if (t) { applyOp(terms.dataset.op, t.dataset.term); terms.hidden = true; return; }
    if (e.target.closest('[data-tc]')) { const v = $('#eqtc', terms).value.trim(); if (v) { applyOp(terms.dataset.op, v); terms.hidden = true; } }
  };
  $('[data-ok]', st).onclick = () => { const op = pend; pend = null; submit(inp.value, op); };
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('[data-ok]', st).click(); } };
  $('[data-list]', st).onclick = () => openEq();
  $('[data-hint]', st).onclick = () => {
    const k = Math.min(rows.length + (hint > rows.length ? 1 : 0), path.length - 1); hint = Math.max(hint, rows.length) + 1;
    const op = path[Math.min(rows.length, path.length - 1)]; if (!op) return;
    toast('Hint: ' + opLabel(op) + (k >= path.length - 1 ? ', then swap sides' : ''));
  };
  const tk = $('[data-tk]', st); if (tk) tk.onclick = () => openTutor({ key: 'eq:' + E.id + ':' + target + ':' + rows.length, lid: E.lid, title: 'Rearranging', kind: 'task', text: 'TASK: From the equation ' + orig + ' express ' + target + '. My lines so far: ' + (rows.map(r => r.line).join(' ; ') || 'none yet') + '.\nCorrect result: ' + target + ' expressed\nReference steps: ' + path.map(opLabel).join(', ') }, 'explain');
  function win(line) {
    solved = true; setRuler(0.92); sfx.level();
    const it = E.id + ':' + target; const p = S.eqs[it] = S.eqs[it] || { n: 0 }; p.n++; p.t = Date.now(); addDist(40 + E.lvl * 20); save();

    const O = mparse(gen), dep = mkey(O.items[0]), V = {};
    [...mvars(O.items[1])].forEach(v => { const r = E.r[v] || [1, 9]; V[v] = r[0] + Math.random() * (r[1] - r[0]); });
    V[dep] = mev(O.items[1], V);
    const r2 = x => { const e = Math.floor(Math.log10(Math.abs(x) || 1)); return +(Math.round(x / Math.pow(10, e - 1)) * Math.pow(10, e - 1)).toPrecision(2); };
    Object.keys(V).forEach(k => { if (k !== target) V[k] = r2(V[k]); });
    const sol = mparse(line).items[1], ans = mev(sol, V);
    const nice = k => mathHTML(k + ' = ' + String(V[k]) + (E.u[k] ? ' ' + E.u[k] : ''));
    $('.eqin', st).outerHTML = '<div class="card eqwin ticks"><div class="tk">' + tocka('happy') + '</div><div class="lbl">Expressed</div><div class="eqbig">' + mathHTML(line, 'big') + '</div><p class="note">' + rows.length + ' ' + plural(rows.length, 'step', 'steps', 'steps', 'steps') + '. Now put in the numbers and calculate ' + mathHTML(target) + ' to two figures.</p>' +
      '<div class="eqvals">' + Object.keys(V).filter(k => k !== target && mvars(sol).has(k)).map(nice).join('') + '</div>' +
      '<label class="numin"><input id="eqn" inputmode="decimal" autocomplete="off" placeholder="?"><span class="un">' + esc(E.u[target] || '') + '</span></label><button class="btn acc wide" data-num>Check the result</button><div id="eqnr"></div></div>';
    const burstAt = $('.eqwin .tk', st).getBoundingClientRect(); burst(burstAt.left + burstAt.width / 2, burstAt.top + burstAt.height / 2);
    $('[data-num]', st).onclick = () => {
      const raw = $('#eqn', st).value, v = parseNum(raw), ok = checkNum({ a: ans, tol: 0.02 }, v, raw);
      $('#eqnr', st).innerHTML = '<div class="hintb ' + (ok ? 'okb' : 'badb') + '"><p><b>' + (ok ? 'Correct.' : 'Not quite.') + '</b> ' + mathHTML(target + ' = ' + mfmt(ans) + (E.u[target] ? ' ' + E.u[target] : '')) + '</p></div>';
      if (ok) { sfx.ok(14); setRuler(1); addDist(20); save(); } else sfx.bad();
      $('.sfoot', st).innerHTML = '<button class="btn ghost" data-list>List</button><button class="btn acc" data-next>Next <span class="ar">→</span></button>';
      $('[data-list]', st).onclick = () => openEq();
      $('[data-next]', st).onclick = () => { const all = eqItems(), i = all.findIndex(x => x.k === E.id + ':' + target); const n = all.slice(i + 1).find(x => !(S.eqs[x.k] || {}).n) || all[(i + 1) % all.length]; eqRun(n.e, n.t); };
    };
  }
  setTimeout(() => inp.focus(), 80);
}

function e12Near(fb, q) {
  const sol = $('.sol', fb) || $('.in', fb);
  const box = document.createElement('div'); box.className = 'hintb nearb';
  box.innerHTML = '<span class="lbl">Almost ' + E12MARK + '</span><p><span class="spin"></span> Your result is close (' + fmt(Math.abs(parseNum(String(q.user).split(' ')[0]) - q.a) / Math.abs(q.a) * 100, 1) + ' % difference). E12 is checking whether the difference is just rounding of intermediate results …</p>';
  sol.insertBefore(box, sol.firstChild);
  e12api('numjudge', { q: plain(q.q), right: ansText(q), a: q.a, given: q.user, steps: (q.steps || []).map(plain).join(' ; ') }).then(d => {
    const r = d.result || {};
    if (r.pravilno) {
      box.className = 'hintb okb nearb'; box.innerHTML = '<span class="lbl">Accepted ' + E12MARK + '</span><p><b>Counts as correct.</b> ' + esc(r.razlog || 'The difference comes from rounding.') + '</p>';
      regrade(q, fb);
    } else { box.className = 'hintb badb nearb'; box.innerHTML = '<span class="lbl">Checked ' + E12MARK + '</span><p>' + esc(r.razlog || 'The difference is too big for rounding.') + '</p>'; e12WhyBtn(fb, q); }
  }).catch(e => { box.innerHTML = '<span class="lbl">Almost</span><p>' + esc(e.message) + '</p>'; e12WhyBtn(fb, q); });
}

function regrade(q, fb) {
  if (!SES || q.regraded) return; q.regraded = true;
  const p = lp(q.lid); p.ok = (p.ok || 0) + 1;
  const T = S.T[q.key]; if (T) { T[0]++; T[1] = Math.max(0, T[1] - 1); }
  S.wrong = S.wrong.filter(w => !(w.l === q.lid && w.k === q.tid && w.s === q.seed));
  SES.retry = SES.retry.filter(r => !(r.l === q.lid && r.k === q.tid && r.s === q.seed));
  SES.ok++; const g = SES.gains[SES.gains.length - 1]; if (g) g.ok = true;
  const lg = SES.log[SES.log.length - 1]; if (lg) lg.ok = true;
  const gain = Math.round(SES.v * (0.8 + 0.2 * q.lvl)); SES.dist += gain; addDist(gain); save();
  fb.classList.remove('bad'); fb.classList.add('ok');
  const h = $('h3', fb); if (h) h.textContent = 'Correct (rounding).';
  const tk = $('.t .tk', fb); if (tk) tk.innerHTML = tocka('happy');
  const gg = $('.gain', fb); if (gg) { gg.style.color = ''; gg.textContent = '+' + gain + ' m'; }
  const b = $('[data-n]', fb); if (b) { b.classList.remove('bad'); b.classList.add('ok'); b.innerHTML = 'Next <span class="ar">→</span>'; }
  sfx.ok(SES.v);
}

