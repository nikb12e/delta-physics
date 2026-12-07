/* Delta Physics: lesson content. 17 stations (explanation steps with interactive figures, notebook sheet,
   and seeded task generators for levels 1 to 5). A task generator always returns the same task for the same seed. */
function F(src) {
  const store = [];
  const keep = h => { store.push(h); return '\x01' + (store.length - 1) + '\x02'; };
  let s = String(src);
  s = s.replace(/\[([^\]]*)\]/g, (m, u) => keep('<span class="u">' + u + '</span>'));
  let guard = 0;
  while (/\{[^{}]*\|[^{}]*\}/.test(s) && guard++ < 20) {
    s = s.replace(/\{([^{}|]*)\|([^{}]*)\}/g, (m, a, b) => keep('<span class="fr"><span>' + F0(a) + '</span><span>' + F0(b) + '</span></span>'));
  }
  s = F0(s);
  guard = 0;
  while (/\x01\d+\x02/.test(s) && guard++ < 20) s = s.replace(/\x01(\d+)\x02/g, (m, i) => store[+i]);
  return s;
}
function F0(t) {
  return t
    .replace(/(?<![A-Za-zčšžČŠŽ_^\x01\d])(Δ?)([A-Za-zδ]̄?)(?:_([A-Za-z0-9čšž]+))?(?![A-Za-zčšžČŠŽ])/g,
      (m, d, l, sub) => '<var>' + d + l + (sub ? '<sub>' + sub + '</sub>' : '') + '</var>')
    .replace(/\^\(([^)]*)\)/g, (m, e) => '<sup>' + e.replace(/-/g, '−') + '</sup>')
    .replace(/\^(-?[0-9]+)/g, (m, e) => '<sup>' + e.replace('-', '−') + '</sup>')
    .replace(/ \* /g, ' · ')
    .replace(/ - /g, ' − ')
    .replace(/(^|[\s(=])-(?=[\d<])/g, '$1−');
}

function fmt(x, d = 3) {
  if (x === null || x === undefined || !isFinite(x)) return '?';
  if (x !== 0 && (Math.abs(x) < 1e-3 || Math.abs(x) >= 1e7)) return sci(x, 3);
  let s = String(+(+x).toFixed(d));
  if (/e/.test(s)) return sci(x, 3);
  const [i, f] = s.replace('-', '').split('.');
  const ig = i.length > 4 ? i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : i;
  return (x < 0 ? '−' : '') + ig + (f ? '.' + f : '');
}
function sci(x, sig = 3) {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  let m = x / Math.pow(10, e);
  m = +m.toFixed(sig - 1);
  if (Math.abs(m) >= 10) { m = m / 10; return sci(m * Math.pow(10, e + 1), sig); }
  return fmt(m, sig - 1) + '·10<sup>' + String(e).replace('-', '−') + '</sup>';
}

function sig(x, n) { if (x === 0) return 0; const e = Math.floor(Math.log10(Math.abs(x))) - n + 1; const p = Math.pow(10, e); return Math.round(x / p) * p; }
function rnd(x, d) { const p = Math.pow(10, d); return Math.round(x * p) / p; }

function RNG(seed) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const r = { next };
  r.int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  r.pick = arr => arr[Math.floor(next() * arr.length)];
  r.step = (lo, hi, st) => rnd(lo + Math.floor(next() * (Math.round((hi - lo) / st) + 1)) * st, 6);
  r.shuffle = arr => { const a2 = arr.slice(); for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; } return a2; };
  r.some = (arr, n) => r.shuffle(arr).slice(0, n);
  return r;
}

function errStats(vals, dec) {
  const n = vals.length;
  const mean = rnd(vals.reduce((s, v) => s + v, 0) / n, dec);
  const dev = vals.map(v => rnd(v - mean, dec + 1));
  const drop = Math.round(n / 3);
  const order = dev.map((d, i) => [Math.abs(d), i]).sort((p, q) => q[0] - p[0]);
  const dropped = new Set(order.slice(0, drop).map(p => p[1]));
  const kept = dev.filter((d, i) => !dropped.has(i));
  const abs = Math.max(...kept.map(Math.abs));
  return { n, mean, dev, drop, dropped, abs, rel: abs / mean };
}

const CHAPTERS = [
  { id: 'mer', num: 'I', title: 'Measurement', sub: 'quantities, units, errors, graphs' },
  { id: 'gib', num: 'II', title: 'Motion', sub: 'position, velocity, acceleration' },
];

const LESSONS = [

{
  id: 'kolicine', n: '01', ch: 'mer', title: 'Physics and quantities', sub: 'symbol, numerical value, unit', src: 'Notes 01',
  steps: [
    { h: 'What physics is', p: 'Physics is a <b>natural science</b>. It studies phenomena in nature that we can <b>measure</b> and <b>describe</b>. Its language is <b>mathematics</b>: what we measure, we write down with numbers and connect with equations.',
      chk: { q: 'Why do we say that the language of physics is mathematics?', o: ['Because we write measured phenomena with numbers and connect them with equations', 'Because physics has no concepts of its own', 'Because in physics all quantities have no units'], a: 0 } },
    { h: 'Structure of a quantity', p: 'Every physical quantity has three parts. Tap a part of the expression.', w: 'anat',
      chk: { q: 'In the expression <span class="f">' + F('t = 12 [s]') + '</span> the 12 is ...', o: ['numerical value', 'symbol of the quantity', 'unit'], a: 0 } },
    { h: 'Base and derived', p: 'Physical quantities are divided into <b>base</b> and <b>compound (derived)</b> quantities. There are seven base quantities (time, length, mass, electric current, temperature, amount of substance, luminous intensity). Derived quantities are obtained from them by multiplying and dividing.',
      chk: { q: 'We get velocity by dividing displacement by time. So velocity is ...', o: ['a derived quantity', 'a base quantity', 'unit'], a: 0 } },
  ],
  sheet: [
    ['Physics', 'A natural science that studies phenomena in nature that we can measure and describe. The language of physics is mathematics.'],
    ['Physical quantity', F('m = 5 [kg]') + ': <var>m</var> is the symbol, 5 the numerical value, kg the unit.'],
    ['Division', 'Base and compound (derived) quantities.'],
  ],
  tasks: [
    { id: 'k1', lvl: 1, gen: r => { const q = r.pick([['m', '5', 'kg'], ['t', '12', 's'], ['l', '3.5', 'm'], ['T', '293', 'K'], ['I', '2', 'A']]); const part = r.int(0, 2); const names = ['symbol of the quantity', 'numerical value', 'unit'];
      return { t: 'mc', q: 'In the expression <span class="f">' + F(q[0] + ' = ' + q[1] + ' [' + q[2] + ']') + '</span>, what is the part <b>' + (part === 0 ? '<var>' + q[0] + '</var>' : part === 1 ? q[1] : q[2]) + '</b>?', o: names, a: part, why: 'The symbol is the letter before the equals sign, the numerical value is the number, the unit comes after it.' }; } },
    { id: 'k2', lvl: 1, gen: () => ({ t: 'tf', q: 'Physics is a social science.', a: false, why: 'Physics is a natural science: it studies phenomena in nature that we measure and describe.' }) },
    { id: 'k3', lvl: 2, gen: r => { const q = r.pick([['m = 5', 'unit'], ['12 s', 'symbol of the quantity'], ['t = s', 'numerical value']]);
      return { t: 'mc', q: 'What is missing in the expression <span class="f">' + F(q[0].replace(/ s$/, ' [s]')) + '</span>?', o: ['symbol of the quantity', 'numerical value', 'unit'], a: ['symbol of the quantity', 'numerical value', 'unit'].indexOf(q[1]), why: 'A complete expression has a symbol, a numerical value and a unit, e.g. ' + F('m = 5 [kg]') + '.' }; } },
    { id: 'k4', lvl: 2, gen: r => ({ t: 'pair', q: 'Match the symbol to the quantity.', pairs: r.some([['m', 'mass'], ['t', 'time'], ['I', 'electric current'], ['T', 'temperature'], ['n', 'amount of substance'], ['v', 'velocity']], 4).map(p => [F(p[0]), p[1]]) }) },
    { id: 'k5', lvl: 3, gen: r => { const os = r.pick(['mass', 'time', 'length', 'electric current', 'temperature']); const iz = r.some(['velocity', 'acceleration', 'force', 'work', 'power'], 3);
      return { t: 'mc', q: 'Which quantity is a <b>base</b> quantity?', o: [os, ...iz], a: 0, why: 'The seven base quantities: time, length, mass, electric current, temperature, amount of substance, luminous intensity.' }; } },
    { id: 'k6', lvl: 3, gen: r => { const iz = r.pick(['velocity', 'acceleration', 'force', 'power']); const os = r.some(['mass', 'time', 'length', 'temperature', 'amount of substance'], 3);
      return { t: 'mc', q: 'Which quantity is <b>derived</b>?', o: [iz, ...os], a: 0, why: 'Derived quantities are obtained from base quantities by multiplying and dividing.' }; } },
    { id: 'k7', lvl: 4, gen: r => r.pick([
      { t: 'tf', q: 'A numerical value without a unit does not tell how big the quantity is.', a: true, why: '5 can be 5 kg or 5 g. Only with the unit do we know how much it is.' },
      { t: 'tf', q: 'Derived quantities are obtained by adding base quantities.', a: false, why: 'By multiplying and dividing (product or quotient).' },
      { t: 'tf', q: 'Physics describes only phenomena that can be measured.', a: true, why: 'That is how the definition puts it: phenomena that we can measure and describe.' }]) },
    { id: 'k8', lvl: 5, gen: () => ({ t: 'mc', q: 'A classmate writes the result <span class="f">' + F('v = 25') + '</span>. What is the most precise objection?', o: ['The unit is missing, so we do not know whether it is 25 m/s or 25 km/h, which is almost four times less', 'The symbol of the quantity is missing', 'The result must be in scientific notation', 'Velocity is a base quantity, so it is not calculated'], a: 0, why: '25 m/s = 90 km/h. Without a unit the result is useless.' }) },
  ],
},

{
  id: 'si', n: '02', ch: 'mer', title: 'SI base quantities', sub: 'seven quantities, units, instruments', src: 'Notes 02',
  steps: [
    { h: 'The seven base quantities', p: 'The SI system has seven base quantities. Each has a symbol, a base unit and a measuring instrument. Tap a tile to see the unit and the instrument.', w: 'si',
      chk: { q: 'What is the base unit of mass?', o: ['kilogram (kg)', 'gram (g)', 'newton (N)'], a: 0 } },
    { h: 'Watch the symbols', p: 'Lowercase <var>t</var> is time, uppercase <var>T</var> is temperature. Length is written as <var>s</var>, <var>l</var>, <var>h</var> (depending on what we measure). The base unit of temperature is the <b>kelvin (K)</b>; in everyday life we also use °C.',
      chk: { q: 'What does the symbol <var>T</var> mean?', o: ['temperature', 'time', 'current'], a: 0 } },
    { h: 'Other units for the same quantity', p: 'Time is also measured in min and h, mass in g, dag, mg, length in km, dm, cm. When calculating, we convert them to the base unit: 1 h = 3600 s, 1 min = 60 s.',
      chk: { q: 'How many seconds are 2 min?', o: ['120 s', '200 s', '60 s'], a: 0 } },
  ],
  sheet: [
    ['Time', F('t') + ', second [s], stopwatch'], ['Length', F('s, l, h') + ', metre [m], ruler'], ['Mass', F('m') + ', kilogram [kg], balance'],
    ['Electric current', F('I') + ', ampere [A], ammeter'], ['Temperature', F('T') + ', kelvin [K], thermometer'], ['Amount of substance', F('n') + ', mole [mol]'], ['Luminous intensity', F('I_v') + ', candela [cd]'],
  ],
  tasks: [
    { id: 's1', lvl: 1, gen: r => { const all = [['time', 's'], ['length', 'm'], ['mass', 'kg'], ['electric current', 'A'], ['temperature', 'K'], ['amount of substance', 'mol'], ['luminous intensity', 'cd']]; const k = r.pick(all);
      return { t: 'mc', q: 'What is the base unit of the quantity <b>' + k[0] + '</b>?', o: [k[1], ...r.some(all.filter(x => x !== k).map(x => x[1]), 3)], a: 0 }; } },
    { id: 's2', lvl: 1, gen: r => ({ t: 'pair', q: 'Match the quantity to its base unit.', pairs: r.some([['time', 'second'], ['length', 'meter'], ['mass', 'kilogram'], ['electric current', 'ampere'], ['temperature', 'kelvin'], ['amount of substance', 'mol'], ['luminous intensity', 'candela']], 4) }) },
    { id: 's3', lvl: 2, gen: r => { const all = [['time', 'stopwatch'], ['mass', 'balance'], ['electric current', 'ammeter'], ['length', 'ruler'], ['temperature', 'thermometer']]; const k = r.pick(all);
      return { t: 'mc', q: 'What do we measure <b>' + k[0] + '</b>?', o: [k[1], ...all.filter(x => x !== k).map(x => x[1]).slice(0, 3)], a: 0 }; } },
    { id: 's4', lvl: 2, gen: r => { const k = r.pick([['t', 'time'], ['T', 'temperature'], ['I', 'electric current'], ['n', 'amount of substance'], ['m', 'mass']]);
      return { t: 'mc', q: 'What does <span class="f">' + F(k[0]) + '</span>?', o: [k[1], ...['time', 'temperature', 'electric current', 'amount of substance', 'mass'].filter(x => x !== k[1]).slice(0, 3)], a: 0 }; } },
    { id: 's5', lvl: 3, gen: () => ({ t: 'num', q: 'How many base physical quantities are there in the SI system?', a: 7, unit: '', tol: 0 }) },
    { id: 's6', lvl: 3, gen: r => { const h = r.step(0.5, 3, 0.5); return { t: 'num', q: 'Convert ' + fmt(h) + ' h to seconds.', a: h * 3600, unit: 's', given: [F('t = ' + fmt(h) + ' [h]')], find: F('t [s]'), steps: ['1 h = 60 min = 3600 s', F('t = ' + fmt(h) + ' * 3600 [s] = ' + fmt(h * 3600) + ' [s]')] }; } },
    { id: 's7', lvl: 4, gen: r => { const m = r.int(12, 95); return { t: 'num', q: 'Convert ' + m + ' min to seconds.', a: m * 60, unit: 's', given: [F('t = ' + m + ' [min]')], find: F('t [s]'), steps: ['1 min = 60 s', F('t = ' + m + ' * 60 [s] = ' + fmt(m * 60) + ' [s]')] }; } },
    { id: 's8', lvl: 4, gen: r => r.pick([
      { t: 'tf', q: 'The candela is the unit of amount of substance.', a: false, why: 'The candela (cd) is the unit of luminous intensity. Amount of substance has the unit mol.' },
      { t: 'tf', q: 'The kelvin is the base unit of temperature.', a: true, why: 'The base unit is K; °C and °F are other units.' },
      { t: 'tf', q: 'The gram is the base unit of mass.', a: false, why: 'The base unit of mass is the kilogram (kg).' }]) },
    { id: 's9', lvl: 5, gen: r => { const s = r.int(2, 9) * 900; return { t: 'num', q: 'Convert ' + fmt(s) + ' s to hours.', a: s / 3600, unit: 'h', given: [F('t = ' + fmt(s) + ' [s]')], find: F('t [h]'), steps: ['1 h = 3600 s, so we divide by 3600', F('t = {' + fmt(s) + '|3600} [h] = ' + fmt(s / 3600) + ' [h]')] }; } },
    { id: 's10', lvl: 5, gen: () => ({ t: 'mc', q: 'Why is km/h not an SI base unit?', o: ['Because it is made of two quantities (length and time) and is not written with the base units m and s', 'Because it is only used in traffic', 'Because velocity has no unit', 'Because km is bigger than m'], a: 0, why: 'Velocity is a derived quantity; its base unit is m/s.' }) },
  ],
},

{
  id: 'predpone', n: '03', ch: 'mer', title: 'Prefixes and notation', sub: 'decimal prefixes, scientific notation, significant figures', src: 'Notes 03',
  steps: [
    { h: 'Prefixes', p: 'For very large and very small numbers we use <b>prefixes</b>: fixed powers of ten with their own names. Move the slider.', w: 'prefix',
      chk: { q: 'How much is micro (µ)?', o: ['10<sup>−6</sup>', '10<sup>−3</sup>', '10<sup>−9</sup>'], a: 0 } },
    { h: 'Scientific notation', p: 'We write a number as a number between 1 and 10 multiplied by a power of 10.<br><span class="f">1531 = 1.531·10<sup>3</sup></span><br><span class="f">0.328 = 3.28·10<sup>−1</sup></span><br>The decimal point moves left, the exponent grows. The decimal point moves right, the exponent drops.',
      chk: { q: '0.0042 = ?', o: ['4.2·10<sup>−3</sup>', '4.2·10<sup>3</sup>', '42·10<sup>−4</sup>'], a: 0 } },
    { h: 'Significant figures', p: 'Zeros <b>in front</b> do not count; zeros at the end of the decimal part do count. <span class="f">0.03280</span> has 4 significant figures (3, 2, 8, 0). We round the result to as many significant figures as the <b>least precise</b> piece of data has.',
      chk: { q: 'How many significant figures does 0.0500 have?', o: ['3', '4', '1'], a: 0 } },
  ],
  sheet: [
    ['Large prefixes', 'E 10<sup>18</sup>, P 10<sup>15</sup>, T 10<sup>12</sup>, G 10<sup>9</sup>, M 10<sup>6</sup>, k 10<sup>3</sup>, h 10<sup>2</sup>, da 10<sup>1</sup>'],
    ['Small prefixes', 'd 10<sup>−1</sup>, c 10<sup>−2</sup>, m 10<sup>−3</sup>, µ 10<sup>−6</sup>, n 10<sup>−9</sup>, p 10<sup>−12</sup>, f 10<sup>−15</sup>, a 10<sup>−18</sup>'],
    ['Scientific notation', '1531 = 1.531·10<sup>3</sup>, 0.328 = 3.28·10<sup>−1</sup>'],
    ['Significant figures', 'Zeros in front do not count. The result has as many figures as the least precise piece of data.'],
  ],
  tasks: [
    { id: 'p1', lvl: 1, gen: r => { const P = [['kilo', 'k', 3], ['mega', 'M', 6], ['giga', 'G', 9], ['milli', 'm', -3], ['micro', 'µ', -6], ['nano', 'n', -9], ['centi', 'c', -2], ['deci', 'd', -1], ['hecto', 'h', 2]]; const k = r.pick(P);
      const opts = [k[2], ...r.some(P.filter(x => x[2] !== k[2]).map(x => x[2]), 3)];
      return { t: 'mc', q: 'What does the prefix <b>' + k[0] + ' (' + k[1] + ')</b>?', o: opts.map(e => '10<sup>' + String(e).replace('-', '−') + '</sup>'), a: 0 }; } },
    { id: 'p2', lvl: 1, gen: r => { const P = [['kilo', 'k'], ['mega', 'M'], ['giga', 'G'], ['milli', 'm'], ['micro', 'µ'], ['nano', 'n'], ['centi', 'c'], ['tera', 'T'], ['pico', 'p']]; const k = r.pick(P);
      return { t: 'mc', q: 'What is the symbol of the prefix <b>' + k[0] + '</b>?', o: [k[1], ...r.some(P.filter(x => x !== k).map(x => x[1]), 3)], a: 0 }; } },
    { id: 'p3', lvl: 2, gen: r => { const c = r.pick([['km', 'm', 1e3, () => r.step(0.2, 9.5, 0.1)], ['cm', 'm', 1e-2, () => r.int(5, 480)], ['mg', 'g', 1e-3, () => r.int(20, 900)], ['g', 'kg', 1e-3, () => r.int(50, 2500)], ['ms', 's', 1e-3, () => r.int(20, 900)]]); const x = c[3]();
      return { t: 'num', q: 'Convert ' + fmt(x) + ' ' + c[0] + ' to ' + c[1] + '.', a: x * c[2], unit: c[1], given: [F('x = ' + fmt(x) + ' [' + c[0] + ']')], find: F('x [' + c[1] + ']'), steps: ['1 ' + c[0] + ' = ' + fmt(c[2]) + ' ' + c[1], fmt(x) + ' · ' + fmt(c[2]) + ' = ' + fmt(x * c[2]) + ' ' + c[1]] }; } },
    { id: 'p4', lvl: 3, gen: r => { const v = r.pick([r.step(1.1, 9.9, 0.01) * Math.pow(10, r.int(3, 6)), r.step(1.1, 9.9, 0.01) * Math.pow(10, -r.int(1, 5))]); const m = rnd(v / Math.pow(10, Math.floor(Math.log10(v))), 2); const e = Math.floor(Math.log10(v));
      const bad = [[m, -e], [m * 10, e - 1], [m, e + 1]];
      return { t: 'mc', q: 'Write <b>' + fmt(sig(v, 3), 8) + '</b> in scientific notation.', o: [[m, e], ...bad].map(p => fmt(p[0], 2) + '·10<sup>' + String(p[1]).replace('-', '−') + '</sup>'), a: 0, why: 'Move the decimal point until there is exactly one non zero digit in front of it. Moving left increases the exponent, moving right decreases it.' }; } },
    { id: 'p5', lvl: 3, gen: r => { const k = r.pick([['0.0300', 3], ['12.50', 4], ['0.08', 1], ['305', 3], ['4.020', 4], ['0.00710', 3], ['7.0', 2], ['1.005', 4], ['0.4', 1], ['250.0', 4]]);
      return { t: 'num', q: 'How many significant figures does the number <b>' + k[0] + '</b>?', a: k[1], unit: '', tol: 0, steps: ['Zeros in front do not count; zeros at the end after the decimal point do count.', k[0] + ' has ' + k[1] + ' significant figures.'] }; } },
    { id: 'p6', lvl: 4, gen: r => { const c = r.pick([['MW', 'W', 1e6], ['nm', 'm', 1e-9], ['µm', 'm', 1e-6], ['GHz', 'Hz', 1e9], ['kJ', 'J', 1e3], ['mA', 'A', 1e-3]]); const x = r.step(1.2, 9.8, 0.1);
      return { t: 'num', q: 'Convert ' + fmt(x) + ' ' + c[0] + ' to ' + c[1] + '.<span class="qnote">Enter scientific notation with the <b>·10<sup>n</sup></b> key, e.g. 4.7·10<sup>−9</sup></span>', a: x * c[2], unit: c[1], given: [F('x = ' + fmt(x) + ' [' + c[0] + ']')], find: F('x [' + c[1] + ']'), steps: [({ M: 'mega', n: 'nano', 'µ': 'micro', G: 'giga', k: 'kilo', m: 'milli' })[c[0].replace(c[1], '')] + ' (' + c[0].replace(c[1], '') + ') = ' + sci(c[2], 1).replace(/^1·/, ''), fmt(x) + ' ' + c[0] + ' = ' + sci(x * c[2], 2) + ' ' + c[1]] }; } },
    { id: 'p7', lvl: 5, gen: r => { let a = r.step(1.1, 9.9, 0.1), b = rnd(r.step(1.01, 9.99, 0.01), 2); if (Math.round(a * 10) % 10 === 0) a = rnd(a + 0.1, 1); if (Math.round(b * 100) % 10 === 0) b = rnd(b + 0.01, 2); const p = a * b; const ok = sig(p, 2); const st = Math.pow(10, Math.floor(Math.log10(Math.abs(ok))) - 1);
      const seen = new Set(); const o = [];
      [ok, sig(p, 4), sig(p, 3), ok + st, ok - st, ok + 2 * st].forEach(x => { const k = fmt(x, 4) + ' m²'; if (!seen.has(k) && o.length < 4) { seen.add(k); o.push(k); } });
      return { t: 'mc', q: 'A rectangle measures ' + fmt(a) + ' m × ' + fmt(b) + ' m. Write the area with the correct number of significant figures.', o, a: 0, why: fmt(a) + ' has 2 significant figures, ' + fmt(b) + ' has 3. We round the result to 2 figures (the least precise piece of data): ' + fmt(p, 4) + ' → ' + fmt(ok, 4) + ' m².' }; } },
  ],
},

{
  id: 'izpeljane', n: '04', ch: 'mer', title: 'Derived quantities', sub: 'velocity, acceleration, force, work, power', src: 'Notes 04',
  steps: [
    { h: 'New quantities from the base ones', p: 'Derived quantities are obtained as a <b>product or quotient</b> of base (and already derived) quantities.<div class="flist">' +
      ['velocity|v = {x|t}', 'acceleration|a = {v|t}', 'force|F = m * a', 'work|A = F * x', 'power|P = {A|t}'].map(s => { const [n, f] = s.split('|'); return '<div><span>' + n + '</span><span class="f">' + F(f) + '</span></div>'; }).join('') + '</div>',
      chk: { q: 'How do we get force?', o: [F('F = m * a'), F('F = {m|a}'), F('F = m + a')], a: 0 } },
    { h: 'The unit follows from the equation', p: 'We get the unit of a derived quantity by putting the units into the equation.<br><span class="f">' + F('v = {x|t} → [m/s]') + '</span><br><span class="f">' + F('a = {v|t} → {[m/s]|[s]} = [m/s²]') + '</span><br><span class="f">' + F('F = m * a → [kg·m/s²]') + '</span> (we call it the newton, N)',
      chk: { q: 'What is the unit of acceleration?', o: ['m/s²', 'm/s', 'm·s'], a: 0 } },
  ],
  sheet: [['Velocity', F('v = {x|t}') + ' [m/s]'], ['Acceleration', F('a = {v|t}') + ' [m/s²]'], ['Force', F('F = m * a') + ' [kg·m/s² = N]'], ['Work', F('A = F * x') + ' [N·m = J]'], ['Power', F('P = {A|t}') + ' [J/s = W]']],
  tasks: [
    { id: 'i1', lvl: 1, gen: r => ({ t: 'mc', q: 'How do we get derived quantities?', o: ['By multiplying and dividing base quantities', 'By adding base quantities', 'By measuring with a ruler', 'We make them up'], a: 0 }) },
    { id: 'i2', lvl: 2, gen: r => { const k = r.pick([['velocity', 'v = {x|t}'], ['acceleration', 'a = {v|t}'], ['force', 'F = m * a'], ['work', 'A = F * x'], ['power', 'P = {A|t}']]);
      const all = ['v = {x|t}', 'a = {v|t}', 'F = m * a', 'A = F * x', 'P = {A|t}', 'v = x * t', 'F = {m|a}'];
      return { t: 'mc', q: 'Which equation holds for <b>' + k[0] + '</b>?', o: [F(k[1]), ...r.some(all.filter(x => x !== k[1]), 3).map(F)], a: 0 }; } },
    { id: 'i3', lvl: 3, gen: r => ({ t: 'pair', q: 'Match the quantity to its equation.', pairs: r.some([['velocity', 'v = {x|t}'], ['acceleration', 'a = {v|t}'], ['force', 'F = m * a'], ['work', 'A = F * x'], ['power', 'P = {A|t}']], 4).map(p => [p[0], F(p[1])]) }) },
    { id: 'i4', lvl: 3, gen: r => { const k = r.pick([['velocity', 'm/s'], ['acceleration', 'm/s²']]); return { t: 'mc', q: 'What is the unit of ' + k[0] + '?', o: [k[1], ...['m/s', 'm/s²', 'm·s', 's/m'].filter(x => x !== k[1]).slice(0, 3)], a: 0 }; } },
    { id: 'i5', lvl: 4, gen: () => ({ t: 'mc', q: 'Express force in base units. ' + F('F = m * a'), o: ['kg·m/s²', 'kg·m/s', 'kg/s²', 'm/s²'], a: 0, why: 'kg · m/s² = kg·m/s². This unit is called the newton (N).' }) },
    { id: 'i6', lvl: 4, gen: r => { const x = r.int(20, 240), t = r.int(4, 40); return { t: 'num', q: 'In ' + t + ' s a body makes a displacement of ' + x + ' m. Calculate the velocity (uniform motion).', a: x / t, unit: 'm/s', given: [F('x = ' + x + ' [m]'), F('t = ' + t + ' [s]')], find: F('v'), steps: [F('v = {x|t}'), F('v = {' + x + ' [m]|' + t + ' [s]} = ' + fmt(x / t, 2) + ' [m/s]')] }; } },
    { id: 'i7', lvl: 5, gen: () => ({ t: 'mc', q: 'Power is ' + F('P = {A|t}') + ' and work ' + F('A = F * x') + '. What is the unit of power in base units?', o: ['kg·m²/s³', 'kg·m/s²', 'kg·m²/s²', 'kg·m/s³'], a: 0, why: 'A: kg·m/s² · m = kg·m²/s². Divided by s: kg·m²/s³ (= W).' }) },
  ],
},

{
  id: 'napake', n: '05', ch: 'mer', title: 'Measurement errors', sub: 'systematic and random errors, error estimate', src: 'Notes 05',
  steps: [
    { h: 'What a measurement error is', p: 'A measurement error is the <b>deviation of the measured values from the true value</b> of the measured quantity. It depends on how we measure. We distinguish <b>systematic</b> and <b>random</b> errors. Switch below and see what the measurements look like.', w: 'target',
      chk: { q: 'With which error are all measurements shifted in the same direction?', o: ['systematic', 'random', 'neither'], a: 0 } },
    { h: 'Systematic errors', p: 'Example: a balance always shows 0.2 kg too much because it is not calibrated. This is an <b>error of the instrument</b> or of the method. We reduce it by <b>calibrating the instrument</b> or using a <b>more precise instrument</b>. Repeating measurements does not help here.',
      chk: { q: 'Can we remove a systematic error by repeating measurements?', o: ['No, because it is the same every time', 'Yes, always', 'Only with digital instruments'], a: 0 } },
    { h: 'Random errors', p: 'Example: once you stop the stopwatch a little too early, the next time a little too late. These are errors made by a <b>person</b>, sometimes in one direction and sometimes in the other. We avoid them by <b>repeating the measurement several times</b>, and we estimate them with statistics.',
      chk: { q: 'How do we reduce random errors?', o: ['Repeat the measurement several times', 'Calibrate the instrument', 'Round the result'], a: 0 } },
    { h: 'Precision and error estimate', p: 'The <b>precision</b> of an instrument is the smallest difference between two values it can still measure (one division on the scale). <b>Sensitivity</b> is the smallest quantity it can still measure. <b>Accuracy</b> tells how far a value is from the true one.<br><br>Error estimate: <b>analog</b> instrument: half a division (set square: 1 mm → 0.5 mm). <b>Digital</b>: half of the last displayed digit (12.47 s → 0.005 s).',
      chk: { q: 'A ruler has 1 mm divisions. What is the error estimate?', o: ['0.5 mm', '1 mm', '0.1 mm'], a: 0 } },
  ],
  sheet: [['Measurement error', 'Deviation of the measured values from the true value.'], ['Systematic', 'Error of the instrument, always in the same direction. Calibration or a better instrument.'], ['Random', 'Human error, in both directions. Repeated measurements, statistics.'], ['Error estimate', 'Analog: half a division. Digital: half of the last digit.']],
  tasks: [
    { id: 'n1', lvl: 1, gen: r => { const s = r.pick([['A balance always shows 0.2 kg too much because it is not calibrated.', 0], ['When timing, you once stop the stopwatch too early and the next time too late.', 1], ['A ruler has a worn start, so you measure every length 1 mm too long.', 0], ['When reading a scale, you once look slightly from above and the next time slightly from below.', 1], ['Because of a factory fault, a thermometer always shows 1 °C too little.', 0], ['Each time you measure the length of a table again, you get a slightly different value.', 1]]);
      return { t: 'mc', q: s[0] + ' Which error is this?', o: ['systematic', 'random'], a: s[1], why: s[1] ? 'The error is sometimes in one direction and sometimes in the other, so it is random.' : 'The error is the same every time and in the same direction, so it is systematic.' }; } },
    { id: 'n2', lvl: 2, gen: r => { const sy = r.next() < 0.5; return { t: 'mc', q: 'How do we reduce a <b>' + (sy ? 'systematic' : 'random') + '</b> error?', o: sy ? ['Calibrate the instrument or use a more precise one', 'Repeat the measurement several times', 'Round the result'] : ['Repeat the measurement several times and calculate the average', 'Calibrate the instrument', 'Measure only once, but very carefully'], a: 0 }; } },
    { id: 'n3', lvl: 3, gen: r => { const d = r.pick([1, 2, 0.5, 0.1, 5]); const u = r.pick(['mm', 'g', '°C']); return { t: 'num', q: 'An analog instrument has divisions of ' + fmt(d) + ' ' + u + '. What is the error estimate?', a: d / 2, unit: u, steps: ['With an analog instrument we take half a division.', fmt(d) + ' : 2 = ' + fmt(d / 2) + ' ' + u] }; } },
    { id: 'n4', lvl: 3, gen: r => { const dec = r.int(1, 3); const val = rnd(r.step(1, 99, 0.001), dec); const e = Math.pow(10, -dec) / 2; return { t: 'num', q: 'A digital stopwatch shows <b>' + val.toFixed(dec) + ' s</b>. What is the error estimate?', a: e, unit: 's', steps: ['The last displayed digit is ' + fmt(Math.pow(10, -dec)) + ' s.', 'Half: ' + fmt(e, 4) + ' s'] }; } },
    { id: 'n5', lvl: 4, gen: r => r.pick([
      { t: 'tf', q: 'The precision of an instrument is the smallest difference between two values that it can still measure.', a: true },
      { t: 'tf', q: 'Accuracy and precision mean the same thing.', a: false, why: 'Accuracy tells how far a value is from the true one; precision is the smallest division we can still tell apart.' },
      { t: 'tf', q: 'Random errors can be estimated with statistical methods.', a: true },
      { t: 'tf', q: 'Systematic errors are made by a person stopping a stopwatch.', a: false, why: 'That is an example of a random error. A systematic error is an error of the instrument or the method.' }]) },
    { id: 'n6', lvl: 5, gen: () => ({ t: 'mc', q: 'In every measurement you press the stopwatch with the same delay of 0.2 s, because you react to a sound. What kind of error is it and what helps?', o: ['Systematic (always the same direction); a better method helps, e.g. light gates', 'Random; repetition helps', 'It is not an error, because the delay is always the same', 'Random; rounding helps'], a: 0, why: 'An error that is the same every time and in the same direction is systematic, even if a person causes it. Repetition does not remove it.' }) },
  ],
},

{
  id: 'povprecje', n: '06', ch: 'mer', title: 'Average and errors', sub: 'mean value, absolute and relative error', src: 'Notes 06, Notes 17',
  steps: [
    { h: 'Mean value', p: 'When we repeat a measurement <var>n</var> times, we calculate the average:<div class="fbig f">' + F('x̄ = {x_1 + x_2 + ... + x_n|n}') + '</div>Example from the notes: 9.0; 10.0; 9.5; 10.5; 9.5 cm → <b>9.7 cm</b>. Move the measurements.', w: 'dots',
      chk: { q: 'The average of 4, 6 and 8 cm is ...', o: ['6 cm', '18 cm', '7 cm'], a: 0 } },
    { h: 'Deviation', p: 'The deviation of a measurement from the average is <span class="f">' + F('x_i - x̄') + '</span>. It has a <b>unit</b> and a <b>sign</b>.<br><span class="f">' + F('l_1 - l̄ = 9.0 [cm] - 9.7 [cm] = -0.7 [cm]') + '</span>',
      chk: { q: 'Measurement 10.5 cm, average 9.7 cm. The deviation is ...', o: ['+0.8 cm', '−0.8 cm', '0.8'], a: 0 } },
    { h: 'Absolute error Δx', p: '1. Calculate all deviations.<br>2. <b>Cross out 1/3 of the measurements</b> with the largest deviation (round n/3: with 5 measurements 1.67 → 2).<br>3. From the remaining 2/3 take the <b>largest absolute</b> deviation. That is <span class="f">' + F('Δx') + '</span>.<br>Example: we cross out −0.7 and 0.8; what remains is 0.3; −0.2; −0.2 → <b>Δl = 0.3 cm</b>.', w: 'dots', wo: { cross: true },
      chk: { q: 'How many measurements do we cross out if we have 6?', o: ['2', '1', '3'], a: 0 } },
    { h: 'Writing with the absolute error', p: '<div class="fbig f">' + F('x = x̄ ± Δx') + '</div><span class="f">' + F('L = 9.7 [cm] ± 0.3 [cm]') + '</span><br>Upper limit: 9.7 + 0.3 = 10.0 cm. Lower limit: 9.7 − 0.3 = 9.4 cm.',
      chk: { q: 'x = (5.0 ± 0.2) s. The lower limit is ...', o: ['4.8 s', '5.2 s', '0.2 s'], a: 0 } },
    { h: 'Relative error δ', p: 'The ratio of the absolute error to the average. It <b>has no unit</b> and is often given in percent.<div class="fbig f">' + F('δ_x = {Δx|x̄}') + '</div><span class="f">' + F('δ = {0.3 [cm]|9.7 [cm]} = 0.03 = 3 %') + '</span><br>Written as: <span class="f">' + F('x = x̄ (1 ± δ_x)') + '</span>, e.g. 9.7 cm (1 ± 0.03).',
      chk: { q: 'Why does the relative error have no unit?', o: ['Because we divide two quantities with the same unit', 'Because it is always small', 'Because it is in percent, which is a unit'], a: 0 } },
  ],
  sheet: [['Average', F('x̄ = {x_1 + ... + x_n|n}')], ['Deviation', F('x_i - x̄') + ' (with unit and sign)'], ['Absolute error', 'Cross out n/3 measurements with the largest deviation; from the rest, the largest |deviation|.'], ['Notation', F('x = x̄ ± Δx')], ['Relative error', F('δ_x = {Δx|x̄}') + ', no unit, in %'], ['Notation with δ', F('x = x̄ (1 ± δ_x)')]],
  tasks: [
    { id: 'a1', lvl: 1, gen: r => { const b = r.step(3, 12, 0.5); const v = [b, rnd(b + r.pick([0.5, 1]), 1), rnd(b + r.pick([1, 1.5, 2]), 1)]; const s = v.reduce((p, q) => p + q, 0); const m = s / 3;
      return { t: 'num', q: 'Measurements: ' + v.map(x => fmt(x)).join(' cm; ') + ' cm. Calculate the average.', a: m, unit: 'cm', given: v.map((x, i) => F('l_' + (i + 1) + ' = ' + fmt(x) + ' [cm]')), find: F('l̄'), steps: [F('l̄ = {' + v.map(x => fmt(x)).join(' + ') + '|3}'), F('l̄ = {' + fmt(s) + '|3} [cm] = ' + fmt(m, 2) + ' [cm]')] }; } },
    { id: 'a2', lvl: 2, gen: r => { const m = r.step(5, 15, 0.1), x = rnd(m + r.pick([-1, 1]) * r.step(0.1, 0.9, 0.1), 1); return { t: 'num', q: 'The average is ' + fmt(m) + ' cm, a measurement ' + fmt(x) + ' cm. What is the deviation (with sign)?', a: rnd(x - m, 1), unit: 'cm', tol: 0.001, abs: 0.01, steps: [F('x_i - x̄ = ' + fmt(x) + ' [cm] - ' + fmt(m) + ' [cm] = ' + fmt(rnd(x - m, 1)) + ' [cm]')] }; } },
    { id: 'a3', lvl: 2, gen: r => { const n = r.pick([3, 4, 5, 6, 7, 8, 9, 10]); return { t: 'num', q: 'We have ' + n + ' measurements. How many do we cross out when finding the absolute error?', a: Math.round(n / 3), unit: '', tol: 0, steps: ['We cross out 1/3 of the measurements: ' + n + ' : 3 = ' + fmt(n / 3, 2), 'Rounded: ' + Math.round(n / 3)] }; } },
    { id: 'a4', lvl: 3, gen: r => { const m = r.step(2, 20, 0.1), d = r.step(0.1, 0.9, 0.1), up = r.next() < 0.5; const a = up ? m + d : m - d; return { t: 'num', q: 'The result is ' + F('x = ' + fmt(m) + ' [s] ± ' + fmt(d) + ' [s]') + '. What is the ' + (up ? 'upper' : 'lower') + ' limit?', a: rnd(a, 1), unit: 's', steps: [(up ? 'Upper limit: x̄ + Δx = ' : 'Lower limit: x̄ − Δx = ') + fmt(rnd(a, 1)) + ' s'] }; } },
    { id: 'a5', lvl: 3, gen: r => { const m = r.step(4, 40, 0.1), d = r.step(0.1, 1.5, 0.1); const p = d / m * 100; return { t: 'num', q: 'The average is ' + fmt(m) + ' cm, absolute error ' + fmt(d) + ' cm. Calculate the relative error in %.', a: p, unit: '%', tol: 0.05, given: [F('x̄ = ' + fmt(m) + ' [cm]'), F('Δx = ' + fmt(d) + ' [cm]')], find: F('δ'), steps: [F('δ = {Δx|x̄}'), F('δ = {' + fmt(d) + ' [cm]|' + fmt(m) + ' [cm]} = ' + fmt(d / m, 4) + ' = ' + fmt(p, 1) + ' %')] }; } },
    { id: 'a6', lvl: 4, gen: r => { const n = 5; const base = r.step(8, 14, 0.5); let v = Array.from({ length: n }, () => rnd(base + r.step(-0.8, 0.8, 0.1), 1)); let s = Math.round(v.reduce((p, q) => p + q, 0) * 10); while (s % n) { v[n - 1] = rnd(v[n - 1] + 0.1, 1); s += 1; } const st = errStats(v, 1);
      return { t: 'num', q: 'Length measurements: ' + v.map(x => fmt(x)).join('; ') + ' cm. Find the absolute error with the method from the notes.', a: st.abs, unit: 'cm', tol: 0.001, abs: 0.051, given: v.map((x, i) => F('l_' + (i + 1) + ' = ' + fmt(x) + ' [cm]')), find: F('Δl'),
        steps: ['Average: ' + F('l̄ = ' + fmt(st.mean) + ' [cm]'), 'Deviations: ' + st.dev.map(d => fmt(rnd(d, 1))).join('; ') + ' cm', 'We cross out ' + st.drop + ' with the largest deviation: ' + [...st.dropped].map(i => fmt(rnd(st.dev[i], 1))).join(' and '), 'Largest |deviation| among the rest: ' + F('Δl = ' + fmt(rnd(st.abs, 2)) + ' [cm]')] }; } },
    { id: 'a7', lvl: 5, gen: r => { const n = r.pick([4, 5, 6]); const base = r.step(0.09, 0.12, 0.001); const v = Array.from({ length: n }, () => rnd(base + r.step(-0.01, 0.01, 0.001), 3)); const st = errStats(v, 3); const p = st.abs / st.mean * 100;
      return { t: 'num', q: 'Thickness of a sheet, ' + n + ' measurements: ' + v.map(x => fmt(x)).join('; ') + ' mm. Calculate the relative error in %.', a: p, unit: '%', tol: 0.08, given: v.map((x, i) => F('d_' + (i + 1) + ' = ' + fmt(x) + ' [mm]')), find: F('δ_d'),
        steps: ['Average: ' + F('d̄ = ' + fmt(st.mean) + ' [mm]'), 'Deviations: ' + st.dev.map(d => fmt(rnd(d, 3))).join('; ') + ' mm', 'We cross out ' + st.drop + ', the largest remaining |deviation|: ' + F('Δd = ' + fmt(rnd(st.abs, 3)) + ' [mm]'), F('δ_d = {Δd|d̄} = {' + fmt(rnd(st.abs, 3)) + '|' + fmt(st.mean) + '} = ' + fmt(p, 1) + ' %')] }; } },
  ],
},

{
  id: 'grafi', n: '07', ch: 'mer', title: 'Graphs and slope', sub: 'coordinate system, straight line, slope coefficient', src: 'Notes 07',
  steps: [
    { h: 'Graph', p: 'We show a set of data clearly as a <b>graph</b>. We plot pairs of variables in a coordinate system and connect them. This line is called the <b>graph</b>. The horizontal axis is the <b>abscissa</b>, the vertical one the <b>ordinate</b>, and they meet at the <b>origin</b>.',
      chk: { q: 'Which axis is the abscissa?', o: ['horizontal', 'vertical', 'the longer one'], a: 0 } },
    { h: 'Slope coefficient', p: 'If the points lie on a straight line through the origin, then <span class="f">' + F('y = k * x') + '</span>. The coefficient <var>k</var> is the slope (steepness):<div class="fbig f">' + F('k = {Δy|Δx} = {y_2 - y_1|x_2 - x_1}') + '</div>Drag points A and B.', w: 'slope', wo: { xl: 'x', yl: 'y', unit: false },
      chk: { q: 'A(2; 4) and B(4; 8). What is k?', o: ['2', '4', '0.5'], a: 0 } },
    { h: 'Slope with units', p: 'If the axis shows <var>t</var> [s] and the other axis <var>x</var> [m], the slope has the unit m/s:<br><span class="f">' + F('k = {3.5 [m] - 2.5 [m]|3.5 [s] - 2.5 [s]} = 1 [m/s]') + '</span><br>On an <var>x</var>(<var>t</var>) graph the slope means <b>velocity</b>.', w: 'slope', wo: { xl: 't [s]', yl: 'x [m]', unit: 'm/s' },
      chk: { q: 'What does the slope of an x(t) graph represent?', o: ['velocity', 'distance', 'time'], a: 0 } },
  ],
  sheet: [['Graph', 'A line connecting pairs of variables (points) in a coordinate system.'], ['Axes', 'Abscissa (horizontal), ordinate (vertical), origin.'], ['Straight line', F('y = k * x')], ['Slope', F('k = {Δy|Δx} = {y_2 - y_1|x_2 - x_1}')], ['Meaning', 'On an x(t) graph the slope is the velocity (m/s).']],
  tasks: [
    { id: 'g1', lvl: 1, gen: r => { const a = r.next() < 0.5; return { t: 'mc', q: 'Which axis is the <b>' + (a ? 'abscissa' : 'ordinate') + '</b>?', o: a ? ['horizontal', 'vertical'] : ['vertical', 'horizontal'], a: 0 }; } },
    { id: 'g2', lvl: 2, gen: r => { const k = r.pick([0.5, 1, 1.5, 2, 3, 4]); const x1 = r.int(1, 3), x2 = x1 + r.int(1, 3); return { t: 'num', q: 'A straight line passes through A(' + x1 + '; ' + fmt(k * x1) + ') in B(' + x2 + '; ' + fmt(k * x2) + '). Calculate k.', a: k, unit: '', given: ['A(' + x1 + '; ' + fmt(k * x1) + ')', 'B(' + x2 + '; ' + fmt(k * x2) + ')'], find: F('k'), steps: [F('k = {y_2 - y_1|x_2 - x_1}'), F('k = {' + fmt(k * x2) + ' - ' + fmt(k * x1) + '|' + x2 + ' - ' + x1 + '} = ' + fmt(k))] }; } },
    { id: 'g3', lvl: 3, gen: r => { const v = r.pick([0.5, 1.2, 2, 2.5, 4, 6]); const t1 = r.int(1, 4), t2 = t1 + r.int(2, 5); return { t: 'num', q: 'On an x(t) graph you read A(' + t1 + ' s; ' + fmt(v * t1) + ' m) in B(' + t2 + ' s; ' + fmt(v * t2) + ' m). What is the velocity?', a: v, unit: 'm/s', given: [F('t_1 = ' + t1 + ' [s], x_1 = ' + fmt(v * t1) + ' [m]'), F('t_2 = ' + t2 + ' [s], x_2 = ' + fmt(v * t2) + ' [m]')], find: F('v = k'), steps: [F('k = {x_2 - x_1|t_2 - t_1}'), F('k = {' + fmt(v * (t2 - t1)) + ' [m]|' + (t2 - t1) + ' [s]} = ' + fmt(v) + ' [m/s]')] }; } },
    { id: 'g4', lvl: 3, gen: r => { const k = r.pick([0.5, 2, 3, 1.5]), x = r.int(2, 9); return { t: 'num', q: 'Line ' + F('y = k * x') + ' has k = ' + fmt(k) + '. What is y at x = ' + x + '?', a: k * x, unit: '', steps: [F('y = ' + fmt(k) + ' * ' + x + ' = ' + fmt(k * x))] }; } },
    { id: 'g5', lvl: 4, gen: r => { const k = r.pick([0.4, 0.8, 1.6, 2.5]); const ts = [0, 2, 4, 6]; return { t: 'num', q: 'Table: ' + ts.map(t => 't = ' + t + ' s → x = ' + fmt(k * t) + ' m').join('; ') + '. What is the velocity?', a: k, unit: 'm/s', steps: ['Take two points, e.g. (2 s; ' + fmt(2 * k) + ' m) and (6 s; ' + fmt(6 * k) + ' m)', F('v = {' + fmt(6 * k) + ' - ' + fmt(2 * k) + '|6 - 2} [m/s] = ' + fmt(k) + ' [m/s]')] }; } },
    { id: 'g6', lvl: 5, gen: () => ({ t: 'mcg', q: 'Which body is the <b>fastest</b>? (x(t) graph)', o: [{ k: 'xt', pts: [[0, 0], [6, 6]] }, { k: 'xt', pts: [[0, 0], [6, 3]] }, { k: 'xt', pts: [[0, 0], [6, 1.2]] }, { k: 'xt', pts: [[0, 2], [6, 2]] }], a: 0, why: 'A steeper line on an x(t) graph means a bigger slope, so a higher velocity. A horizontal line means the body is at rest.' }) },
  ],
},

{
  id: 'vaja', n: '08', ch: 'mer', title: 'Lab: thickness of a sheet', sub: 'lab exercise 1, corrections', src: 'Notes 10', lab: true,
  steps: [
    { h: 'What was measured', p: 'With a vernier caliper you measure the thickness of stacks of 15, 30, 45 and 60 sheets. The thickness of a stack is <b>directly proportional</b> to the number of sheets:<div class="fbig f">' + F('d_n = k * n') + '</div>The points from the lab are on the graph.', w: 'lab',
      chk: { q: 'How does the thickness of the stack grow as sheets are added?', o: ['directly proportionally', 'with the square of the number of sheets', 'it does not grow'], a: 0 } },
    { h: 'What the slope means', p: 'In the lab report the answer »the slope represents the number of sheets« was marked <b>wrong</b>. Correct: the slope of the graph <var>d</var>(<var>n</var>) is <span class="f">' + F('k = {Δd|Δn}') + '</span>, so it is the <b>thickness of one sheet</b> (mm per sheet). The number of sheets is on the horizontal axis.',
      chk: { q: 'What does the slope of the graph d(n) represent?', o: ['the thickness of one sheet', 'the number of sheets', 'the thickness of the whole stack'], a: 0 } },
    { h: 'Units!', p: 'The teacher wrote »units« in red three times. Every result has a unit:<br><span class="f">' + F('d̄ = 0.103 [mm]') + '</span><br><span class="f">' + F('d_500 = 0.103 [mm] * 500 = 51.5 [mm]') + '</span><br>Without a unit the result is not correct.',
      chk: { q: 'How is d₁₀₀₀ written correctly?', o: ['103 mm', '103', '0.103 · 1000'], a: 0 } },
    { h: 'Error of the coefficient', p: 'From four values (0.097; 0.122; 0.099; 0.095 mm) the average is 0.103 mm. With 4 measurements we cross out 1 (4/3 = 1.33 → 1), which is 0.122. The largest deviation of the rest is 0.008 mm, so <span class="f">' + F('δ = {0.008|0.103} = 7.8 %') + '</span>. More sheets in a stack means a smaller relative error.',
      chk: { q: 'Why do we measure a stack and not one sheet?', o: ['Because with more sheets the relative error is smaller', 'Because a single sheet does not exist', 'Because it is faster'], a: 0 } },
  ],
  sheet: [['Relation', F('d_n = k * n') + ', k = 0.10 mm'], ['Slope of d(n)', 'The thickness of one sheet, not the number of sheets.'], ['Units', 'Every intermediate and final result with a unit.'], ['Lab result', F('d̄ = 0.103 [mm]') + ', ' + F('δ = 7.8 %')]],
  tasks: [
    { id: 'v1', lvl: 1, gen: () => ({ t: 'mc', q: 'What does the slope of the graph d(n) represent?', o: ['the thickness of one sheet', 'the number of sheets', 'time of measurement', 'the thickness of the whole stack'], a: 0, why: 'k = Δd/Δn has the unit mm per sheet.' }) },
    { id: 'v2', lvl: 2, gen: r => { const n = r.pick([15, 30, 45, 60, 80]); const k = r.step(0.09, 0.12, 0.001); const d = rnd(k * n, 2); return { t: 'num', q: 'A stack of ' + n + ' sheets is ' + fmt(d) + ' mm thick. What is the thickness of one sheet?', a: d / n, unit: 'mm', given: [F('n = ' + n), F('d_n = ' + fmt(d) + ' [mm]')], find: F('d_1'), steps: [F('d_1 = {d_n|n} = {' + fmt(d) + ' [mm]|' + n + '} = ' + fmt(d / n, 4) + ' [mm]')] }; } },
    { id: 'v3', lvl: 3, gen: r => { const k = r.pick([0.1, 0.103, 0.095, 0.12]); const n = r.pick([200, 500, 1000, 250]); return { t: 'num', q: 'The thickness of one sheet is ' + fmt(k) + ' mm. How thick is a stack of ' + n + ' sheets?', a: k * n, unit: 'mm', given: [F('k = ' + fmt(k) + ' [mm]'), F('n = ' + n)], find: F('d_n'), steps: [F('d_n = k * n'), F('d_n = ' + fmt(k) + ' [mm] * ' + n + ' = ' + fmt(k * n) + ' [mm]')] }; } },
    { id: 'v4', lvl: 4, gen: r => { const k = r.pick([0.1, 0.096, 0.104, 0.11]); const n1 = r.pick([20, 40]), n2 = n1 + r.pick([60, 100]); return { t: 'num', q: 'On the graph d(n) you read (' + n1 + '; ' + fmt(k * n1) + ' mm) and (' + n2 + '; ' + fmt(k * n2) + ' mm). What is k?', a: k, unit: 'mm', steps: [F('k = {d_2 - d_1|n_2 - n_1}'), F('k = {' + fmt(k * n2) + ' - ' + fmt(k * n1) + '|' + n2 + ' - ' + n1 + '} [mm] = ' + fmt(k) + ' [mm]')] }; } },
    { id: 'v5', lvl: 5, gen: r => { const v = [0.097, 0.122, 0.099, 0.095].map(x => rnd(x + r.step(-0.004, 0.004, 0.001), 3)); const st = errStats(v, 3); const p = st.abs / st.mean * 100;
      return { t: 'num', q: 'Thickness of one sheet from four stacks: ' + v.map(x => fmt(x)).join('; ') + ' mm. Calculate the relative error in %.', a: p, unit: '%', tol: 0.08, steps: ['Average: ' + fmt(st.mean) + ' mm', 'Deviations: ' + st.dev.map(d => fmt(rnd(d, 3))).join('; ') + ' mm', 'We cross out 1 (4 : 3 = 1.33); the largest remaining |deviation| is ' + fmt(rnd(st.abs, 3)) + ' mm', F('δ = {' + fmt(rnd(st.abs, 3)) + '|' + fmt(st.mean) + '} = ' + fmt(p, 1) + ' %')] }; } },
  ],
},

{
  id: 'gibanje', n: '09', ch: 'gib', title: 'Motion', sub: 'body, kinematics, dynamics, relativity', src: 'Notes 08',
  steps: [
    { h: 'What motion is', p: '<b>Motion</b> is the continuous change of a body\'s position relative to its surroundings. Examples: walking, flying, driving, swimming, running.<br>A <b>body</b> is matter with a given size and shape. A <b>point body</b> is small enough that its size does not affect the description of the motion. Dot, who follows you through the app, is a point body.',
      chk: { q: 'When do we treat a body as a point body?', o: ['When its size does not affect the description of the motion', 'When it is lighter than 1 kg', 'When it is at rest'], a: 0 } },
    { h: 'Kinematics and dynamics', p: '<b>Kinematics</b> is the study of motion where we care about the <b>description</b> of the motion (where, how fast). <b>Dynamics</b> is the study of how <b>forces</b> affect motion: we care about the <b>causes</b>. In motion we care about time, velocity (instantaneous, average), distance and acceleration.',
      chk: { q: '»Why does the car accelerate?« is a question of ...', o: ['dynamics', 'kinematics', 'statistics'], a: 0 } },
    { h: 'Motion is relative', p: 'Whether a body moves <b>depends on the chosen surroundings</b>. A passenger in a train is at rest relative to the train and moves relative to the station. Switch the surroundings.', w: 'relative',
      chk: { q: 'A passenger sits in a moving train. Relative to the seat, the passenger ...', o: ['is at rest', 'moves', 'accelerates'], a: 0 } },
    { h: 'In space and in a plane', p: 'In general motion is <b>three dimensional (3D)</b>: we describe the position with three coordinates x, y, z. <b>Two dimensional (2D)</b> motion is described with x and y. If a body moves along a straight line, one coordinate x is enough (straight line motion, next lesson).',
      chk: { q: 'How many coordinates do we need for a plane in the air?', o: ['3', '2', '1'], a: 0 } },
  ],
  sheet: [['Motion', 'Continuous change of a body\'s position relative to its surroundings.'], ['Point body', 'Its size does not affect the description of the motion.'], ['Kinematics', 'Description of motion.'], ['Dynamics', 'Causes of motion (forces).'], ['Relativity', 'Motion depends on the chosen surroundings.'], ['3D / 2D', 'x, y, z / x, y']],
  tasks: [
    { id: 'b1', lvl: 1, gen: r => { const k = r.pick([['How fast is the cyclist riding?', 0], ['Why does the ball stop?', 1], ['Where will the train be in 5 minutes?', 0], ['What force pushes the rocket?', 1], ['What distance does the runner cover?', 0]]); return { t: 'mc', q: '»' + k[0] + '« Which field deals with this?', o: ['kinematics', 'dynamics'], a: k[1], why: 'Kinematics describes motion, dynamics looks for its causes (forces).' }; } },
    { id: 'b2', lvl: 2, gen: r => r.pick([{ t: 'tf', q: 'Motion is the change of a body\'s position relative to its surroundings.', a: true }, { t: 'tf', q: 'Whether a body moves does not depend on the chosen surroundings.', a: false, why: 'Motion is relative: it depends on the chosen surroundings.' }, { t: 'tf', q: 'Dynamics describes motion without looking for causes.', a: false, why: 'That is kinematics. Dynamics deals with causes, forces.' }]) },
    { id: 'b3', lvl: 3, gen: r => { const k = r.pick([['A suitcase lies on the rack of a moving bus. Relative to the bus the suitcase ...', ['is at rest', 'moves']], ['A suitcase lies on the rack of a moving bus. Relative to the road the suitcase ...', ['moves', 'is at rest']], ['Two cars drive side by side at the same speed. Relative to each other they ...', ['are at rest', 'move']]]); return { t: 'mc', q: k[0], o: k[1], a: 0, why: 'Motion is relative: the chosen surroundings decide.' }; } },
    { id: 'b4', lvl: 4, gen: r => { const k = r.pick([['The Earth orbiting the Sun', 0], ['A car parking in a narrow garage', 1], ['A plane flying from Ljubljana to London on a map', 0], ['A door opening', 1]]); return { t: 'mc', q: 'Can we treat this as a point body: <b>' + k[0] + '</b>?', o: ['yes', 'no'], a: k[1], why: k[1] ? 'Here the size and shape of the body affect the description of the motion.' : 'The distances are much larger than the size of the body.' }; } },
    { id: 'b5', lvl: 5, gen: r => { const k = r.pick([['a plane during takeoff', 3], ['a billiard ball on a table', 2], ['a lift in a tower block', 1], ['a ship on a calm sea', 2], ['a bird in flight', 3], ['a train on a straight track', 1]]); return { t: 'num', q: 'How many coordinates do we need to describe the position: <b>' + k[0] + '</b>?', a: k[1], unit: '', tol: 0, steps: [k[1] === 3 ? 'Motion in space: x, y, z.' : k[1] === 2 ? 'Motion in a plane: x, y.' : 'Motion along a line: x.'] }; } },
  ],
},

{
  id: 'premo', n: '10', ch: 'gib', title: 'Straight line motion', sub: 'path, position, displacement, distance, time, vector', src: 'Notes 09',
  steps: [
    { h: 'Trace and path', p: 'A <b>trace</b> is the mark a body leaves behind. The <b>path</b> is the line or curve along which a body moves. We distinguish <b>straight line</b> motion (a line) and <b>curved</b> motion (a curve); a special case of curved motion is <b>circular motion</b> (a circle). Motion is <b>uniform</b> if the velocity does not change and <b>non uniform</b> if it changes in size, direction or both.',
      chk: { q: 'A car drives around a roundabout at a constant 30 km/h. The motion is ...', o: ['non uniform, because the direction of the velocity changes', 'uniform', 'straight'], a: 0 } },
    { h: 'Position and displacement', p: 'The <b>position</b> <var>x</var> tells the distance from the origin and can be positive or negative. <b>Displacement</b> is a vector:<div class="fbig f">' + F('Δx = x_2 - x_1') + '</div>The sign tells the direction. Drag the body.', w: 'numline',
      chk: { q: 'x₁ = 2 m, x₂ = −3 m. The displacement is ...', o: ['−5 m', '5 m', '−1 m'], a: 0 } },
    { h: 'Distance', p: '<b>Distance</b> <var>s</var> is the sum of the sizes of all displacements, the length of the path. It is always <b>greater than or equal to</b> the size of the displacement.<br>Home → school → home (20 km each way): <span class="f">' + F('Δx = 0 [m]') + '</span>, <span class="f">' + F('s = 40 [km]') + '</span>.', w: 'numline', wo: { trip: true },
      chk: { q: 'You run 100 m forward and 40 m back. The distance is ...', o: ['140 m', '60 m', '−60 m'], a: 0 } },
    { h: 'Time and vectors', p: '<b>Time</b> is a base quantity; we use it to order events. We measure it from a chosen moment (t = 0). <b>Time interval</b>: <span class="f">' + F('Δt = t_2 - t_1') + '</span>.<br>A <b>vector</b> is a quantity that has a size, a line of action and a direction (symbol ' + F('a') + ' with an arrow). A vector can be moved parallel to itself and it does not change.',
      chk: { q: 'Which of these is a vector?', o: ['displacement', 'distance', 'time'], a: 0 } },
  ],
  sheet: [['Path', 'A line or curve along which a body moves.'], ['Position', F('x') + ' [m], + or −'], ['Displacement', F('Δx = x_2 - x_1') + ', vector, sign = direction'], ['Distance', F('s') + ' = sum of the sizes of displacements, ' + F('s ≥ |Δx|')], ['Time interval', F('Δt = t_2 - t_1')], ['Vector', 'Size, line of action, direction.']],
  tasks: [
    { id: 'r1', lvl: 1, gen: r => { const x1 = r.int(-6, 6), x2 = r.int(-8, 8) || 5; return { t: 'num', q: 'A body moves from position ' + F('x_1 = ' + x1 + ' [m]') + ' to ' + F('x_2 = ' + x2 + ' [m]') + '. What is the displacement?', a: x2 - x1, unit: 'm', tol: 0, abs: 0.01, given: [F('x_1 = ' + x1 + ' [m]'), F('x_2 = ' + x2 + ' [m]')], find: F('Δx'), steps: [F('Δx = x_2 - x_1'), F('Δx = ' + x2 + ' [m] - (' + x1 + ' [m]) = ' + (x2 - x1) + ' [m]')] }; } },
    { id: 'r2', lvl: 2, gen: r => { const d = r.pick([-7, -3, 4, 9]); return { t: 'mc', q: 'The displacement is ' + F('Δx = ' + d + ' [m]') + '. What does the sign tell us?', o: d < 0 ? ['The body moved in the negative direction of the axis', 'The body was faster', 'The distance is negative'] : ['The body moved in the positive direction of the axis', 'The body was faster', 'The distance is positive, but the displacement is not'], a: 0 }; } },
    { id: 'r3', lvl: 2, gen: r => r.pick([{ t: 'tf', q: 'The distance can be shorter than the size of the displacement.', a: false, why: 'The distance is always longer than or equal to the size of the displacement.' }, { t: 'tf', q: 'A position can be negative.', a: true, why: 'A negative position means that the body is on the negative side of the origin.' }, { t: 'tf', q: 'Displacement is a vector.', a: true }]) },
    { id: 'r4', lvl: 3, gen: r => { const a = r.int(20, 120), b = r.int(10, a - 5); const ask = r.next() < 0.5; return { t: 'num', q: 'A dog runs ' + a + ' m forward, then ' + b + ' m back. What is the ' + (ask ? '<b>displacement</b>' : '<b>distance</b>') + '?', a: ask ? a - b : a + b, unit: 'm', tol: 0, abs: 0.01, steps: ask ? [F('Δx = ' + a + ' [m] - ' + b + ' [m] = ' + (a - b) + ' [m]'), 'Displacement takes direction into account.'] : [F('s = ' + a + ' [m] + ' + b + ' [m] = ' + (a + b) + ' [m]'), 'Distance adds up the sizes of all displacements.'] }; } },
    { id: 'r5', lvl: 4, gen: r => { const t1 = r.step(1, 20, 0.5), t2 = rnd(t1 + r.step(2, 30, 0.5), 1); return { t: 'num', q: 'The first event happens at ' + F('t_1 = ' + fmt(t1) + ' [s]') + ', the second at ' + F('t_2 = ' + fmt(t2) + ' [s]') + '. What is the time interval?', a: t2 - t1, unit: 's', steps: [F('Δt = t_2 - t_1 = ' + fmt(t2) + ' [s] - ' + fmt(t1) + ' [s] = ' + fmt(rnd(t2 - t1, 1)) + ' [s]')] }; } },
    { id: 'r6', lvl: 4, gen: r => { const k = r.pick([['displacement', 'vector'], ['distance', 'not a vector'], ['time', 'not a vector'], ['velocity', 'vector'], ['mass', 'not a vector']]); return { t: 'mc', q: 'Is <b>' + k[0] + '</b> a vector?', o: ['vector', 'not a vector'], a: k[1] === 'vektor' ? 0 : 1, why: 'A vector has a size and a direction. Displacement and velocity have both; distance, time and mass only have a size.' }; } },
    { id: 'r7', lvl: 5, gen: r => { const x0 = r.int(-5, 5), x1 = x0 + r.int(6, 15), x2 = x1 - r.int(10, 25); const ask = r.next() < 0.5; return { t: 'num', q: 'A body starts at ' + fmt(x0) + ' m, goes to ' + fmt(x1) + ' m, then to ' + fmt(x2) + ' m. ' + (ask ? 'What is the <b>displacement</b>?' : 'What is the <b>distance</b>?'), a: ask ? x2 - x0 : (x1 - x0) + (x1 - x2), unit: 'm', tol: 0, abs: 0.01, steps: ['First part: ' + fmt(x1) + ' − ' + (x0 < 0 ? '(' + fmt(x0) + ')' : fmt(x0)) + ' = ' + fmt(x1 - x0) + ' m', 'Second part: ' + fmt(x2) + ' − ' + fmt(x1) + ' = ' + fmt(x2 - x1) + ' m', ask ? F('Δx = x_k - x_z = ' + x2 + ' - (' + x0 + ') = ' + (x2 - x0) + ' [m]') : F('s = ' + (x1 - x0) + ' + ' + (x1 - x2) + ' = ' + ((x1 - x0) + (x1 - x2)) + ' [m]')] }; } },
  ],
},

{
  id: 'hitrost', n: '11', ch: 'gib', title: 'Velocity', sub: 'unit, conversion, instantaneous and average', src: 'Notes 11',
  steps: [
    { h: 'Velocity', p: 'Velocity is a vector and a derived quantity. It is the <b>quotient of displacement and time interval</b>:<div class="fbig f">' + F('v = {Δx|Δt}') + ' <span class="u">[m/s]</span></div>The base unit is m/s; we often use km/h.',
      chk: { q: 'Velocity is ...', o: ['a vector and a derived quantity', 'a base quantity', 'a scalar without a unit'], a: 0 } },
    { h: 'Converting', p: '<b>m/s → km/h: · 3.6</b><br><b>km/h → m/s: : 3.6</b><br>Because 1 m/s = 3600 m/h = 3.6 km/h. Move the slider.', w: 'conv',
      chk: { q: '90 km/h = ?', o: ['25 m/s', '324 m/s', '9 m/s'], a: 0 } },
    { h: 'Instantaneous and average', p: '<b>Instantaneous</b> velocity is the velocity at an exact moment (a very short interval), as shown by a car\'s speedometer.<br><b>Average</b>:<div class="fbig f">' + F('v̄ = {x_c|t_c}') + '</div>the whole distance divided by the whole time. The average of the velocities <span class="f">' + F('{v_1 + v_2 + ... + v_n|n}') + '</span> holds <b>only</b> if the times are equal.',
      chk: { q: 'For 1 h a car drives 80 km, then another 120 km in 2 h. Average velocity?', o: ['67 km/h', '100 km/h', '60 km/h'], a: 0 } },
    { h: 'A trap from the notes', p: '30 km at 60 km/h, then 30 km at 30 km/h.<br>' + F('t_1 = {30|60} [h] = 0.5 [h]') + ', ' + F('t_2 = {30|30} [h] = 1 [h]') + '<br><span class="f">' + F('v̄ = {60 [km]|1.5 [h]} = 40 [km/h]') + '</span><br><b>It is not 45 km/h</b>, because the two time intervals are not equal: you drive longer at the slower speed.',
      chk: { q: 'Why is the average velocity not 45 km/h here?', o: ['Because the slower part took longer', 'Because the distance is too long', 'Because km/h cannot be added'], a: 0 } },
  ],
  sheet: [['Velocity', F('v = {Δx|Δt}') + ' [m/s]'], ['Converting', 'm/s · 3.6 = km/h; km/h : 3.6 = m/s'], ['Average', F('v̄ = {x_c|t_c}')], ['Average of velocities', 'Only with equal times: ' + F('v̄ = {v_1 + ... + v_n|n}')], ['Examples', '90 km/h = 25 m/s; 130 km/h = 36.1 m/s; 340 m/s = 1224 km/h']],
  tasks: [
    { id: 'h1', lvl: 1, gen: r => { const k = r.int(1, 8) * 18; return { t: 'num', q: 'Convert ' + k + ' km/h to m/s.', a: k / 3.6, unit: 'm/s', steps: ['km/h → m/s: divide by 3.6', F('{' + k + '|3.6} = ' + fmt(k / 3.6) + ' [m/s]')] }; } },
    { id: 'h2', lvl: 1, gen: r => { const k = r.int(2, 40); return { t: 'num', q: 'Convert ' + k + ' m/s to km/h.', a: k * 3.6, unit: 'km/h', steps: ['m/s → km/h: multiply by 3.6', k + ' · 3.6 = ' + fmt(k * 3.6) + ' km/h'] }; } },
    { id: 'h3', lvl: 2, gen: r => { const x = r.int(40, 900), t = r.int(5, 120); return { t: 'num', q: 'In ' + t + ' s a cyclist covers ' + x + ' m. What is his velocity in m/s?', a: x / t, unit: 'm/s', given: [F('Δx = ' + x + ' [m]'), F('Δt = ' + t + ' [s]')], find: F('v'), steps: [F('v = {Δx|Δt}'), F('v = {' + x + ' [m]|' + t + ' [s]} = ' + fmt(x / t, 2) + ' [m/s]')] }; } },
    { id: 'h4', lvl: 3, gen: r => { const vk = r.pick([54, 72, 90, 108, 126]), m = r.step(2, 15, 0.5); const v = vk / 3.6, t = m * 60, x = v * t; return { t: 'num', q: 'A car drives at ' + vk + ' km/h. What distance in metres does it cover in ' + fmt(m) + ' min?', a: x, unit: 'm', given: [F('v = ' + vk + ' [km/h] = ' + fmt(v) + ' [m/s]'), F('t = ' + fmt(m) + ' [min] = ' + fmt(t) + ' [s]')], find: F('x'), steps: ['First convert to base units.', F('x = v * t'), F('x = ' + fmt(v) + ' [m/s] * ' + fmt(t) + ' [s] = ' + fmt(x) + ' [m]')] }; } },
    { id: 'h5', lvl: 3, gen: r => { const vk = r.pick([50, 60, 80, 90, 100, 120]), xk = r.int(10, 200); return { t: 'num', q: 'How many hours do you need for ' + xk + ' km at ' + vk + ' km/h?', a: xk / vk, unit: 'h', given: [F('x = ' + xk + ' [km]'), F('v = ' + vk + ' [km/h]')], find: F('t'), steps: [F('x = v * t → t = {x|v}'), F('t = {' + xk + ' [km]|' + vk + ' [km/h]} = ' + fmt(xk / vk) + ' [h]')] }; } },
    { id: 'h6', lvl: 4, gen: r => { const t1 = r.pick([1, 2]), x1 = r.int(40, 120), t2 = r.pick([1, 2, 3]), x2 = r.int(30, 200); const v = (x1 + x2) / (t1 + t2); return { t: 'num', q: 'In the first ' + t1 + ' h a car covers ' + x1 + ' km, in the next ' + t2 + ' h another ' + x2 + ' km. What is the average velocity?', a: v, unit: 'km/h', given: [F('t_1 = ' + t1 + ' [h], x_1 = ' + x1 + ' [km]'), F('t_2 = ' + t2 + ' [h], x_2 = ' + x2 + ' [km]')], find: F('v̄'), steps: [F('x_c = ' + x1 + ' + ' + x2 + ' = ' + (x1 + x2) + ' [km]'), F('t_c = ' + t1 + ' + ' + t2 + ' = ' + (t1 + t2) + ' [h]'), F('v̄ = {x_c|t_c} = {' + (x1 + x2) + '|' + (t1 + t2) + '} = ' + fmt(v, 1) + ' [km/h]')] }; } },
    { id: 'h7', lvl: 5, gen: r => { const x = r.pick([20, 30, 40, 60]), v1 = r.pick([60, 80, 90, 120]), v2 = r.pick([20, 30, 40, 45]); const t1 = x / v1, t2 = x / v2, v = 2 * x / (t1 + t2); return { t: 'num', q: 'For the first ' + x + ' km you drive at ' + v1 + ' km/h, for the next ' + x + ' km at ' + v2 + ' km/h. What is the average velocity?', a: v, unit: 'km/h', tol: 0.015, given: [F('x_1 = x_2 = ' + x + ' [km]'), F('v_1 = ' + v1 + ' [km/h], v_2 = ' + v2 + ' [km/h]')], find: F('v̄'), steps: [F('t_1 = {' + x + '|' + v1 + '} = ' + fmt(t1, 3) + ' [h]'), F('t_2 = {' + x + '|' + v2 + '} = ' + fmt(t2, 3) + ' [h]'), F('v̄ = {' + 2 * x + ' [km]|' + fmt(t1 + t2, 3) + ' [h]} = ' + fmt(v, 1) + ' [km/h]'), 'Not ' + fmt((v1 + v2) / 2) + ' km/h: the two times are not equal.'] }; } },
    { id: 'h8', lvl: 5, gen: r => { const vk = r.pick([50, 72, 90, 108, 130]), t = 2; const x = vk / 3.6 * t; return { t: 'num', q: 'The safety distance is the distance a vehicle covers in 2.0 s (traffic law). What is it at ' + vk + ' km/h?', a: x, unit: 'm', given: [F('v = ' + vk + ' [km/h] = ' + fmt(vk / 3.6, 2) + ' [m/s]'), F('t = ' + fmt(t) + ' [s]')], find: F('x'), steps: [F('x = v * t = ' + fmt(vk / 3.6, 2) + ' [m/s] * ' + fmt(t) + ' [s] = ' + fmt(x, 1) + ' [m]')] }; } },
  ],
},

{
  id: 'grafigib', n: '12', ch: 'gib', title: 'Graphs of uniform motion', sub: 'x(t) and v(t), slope and area', src: 'Notes 12',
  steps: [
    { h: 'The x(t) graph', p: 'In uniform motion the <var>x</var>(<var>t</var>) graph is a <b>straight line</b>. From the table in the notes (0.5 m every second): A(2.5 s; 1.25 m), B(3.5 s; 1.75 m), slope 0.5 m/s.<br><b>The slope of the line on an x(t) graph represents the velocity.</b>', w: 'slope', wo: { xl: 't [s]', yl: 'x [m]', unit: 'm/s', a: [2.5, 1.25], b: [3.5, 1.75], ymax: 3 },
      chk: { q: 'What does a steeper line on an x(t) graph mean?', o: ['a higher velocity', 'a longer time', 'a lower velocity'], a: 0 } },
    { h: 'The v(t) graph and area', p: 'Because the velocity is constant, the <var>v</var>(<var>t</var>) graph is a <b>horizontal line</b>, parallel to the time axis. The shape under it is a rectangle:<div class="fbig f">' + F('S = a * b → x = v * t') + '</div><b>The area under a v(t) graph represents the distance.</b> Move it.', w: 'area',
      chk: { q: 'v = 4 m/s, t = 5 s. The area under v(t) (the distance) is ...', o: ['20 m', '9 m', '1.25 m'], a: 0 } },
    { h: 'Sam on a bike', p: 'Sam rides for 1 h at 20 km/h, rests for 15 min, then rides half an hour at 30 km/h.<br>' + F('l_1 = 20 [km/h] * 1 [h] = 20 [km]') + '<br>' + F('l_2 = 0') + ' (rest)<br>' + F('l_3 = 30 [km/h] * 0.5 [h] = 15 [km]') + '<br><b>35 km in total.</b> On x(t) a rest means a horizontal line.', w: 'segments',
      chk: { q: 'What does a rest look like on an x(t) graph?', o: ['a horizontal line', 'a vertical line', 'a falling line'], a: 0 } },
  ],
  sheet: [['x(t)', 'Straight line; slope = velocity.'], ['v(t)', 'A horizontal line (v = const.).'], ['Area under v(t)', 'Distance: ' + F('x = v * t')], ['At rest', 'x(t) horizontal, v(t) on the axis (v = 0).']],
  tasks: [
    { id: 'e1', lvl: 1, gen: () => ({ t: 'mcg', q: 'Which v(t) graph shows <b>uniform motion</b>?', o: [{ k: 'vt', pts: [[0, 2], [6, 2]] }, { k: 'vt', pts: [[0, 0], [6, 4]] }, { k: 'vt', pts: [[0, 4], [6, 0]] }], a: 0, why: 'The velocity does not change: a horizontal line.' }) },
    { id: 'e2', lvl: 2, gen: r => { const v = r.pick([0.5, 1.5, 2, 3, 5]), t1 = r.int(1, 3), t2 = t1 + r.int(1, 4); return { t: 'num', q: 'On the x(t) graph you read (' + t1 + ' s; ' + fmt(v * t1) + ' m) and (' + t2 + ' s; ' + fmt(v * t2) + ' m). What is the velocity?', a: v, unit: 'm/s', steps: ['Slope of x(t) = velocity', F('v = {' + fmt(v * t2) + ' - ' + fmt(v * t1) + '|' + t2 + ' - ' + t1 + '} [m/s] = ' + fmt(v) + ' [m/s]')] }; } },
    { id: 'e3', lvl: 3, gen: r => { const v = r.int(2, 15), t = r.int(3, 20); return { t: 'num', q: 'The v(t) graph is a horizontal line at ' + v + ' m/s from 0 to ' + t + ' s. What distance does the body cover?', a: v * t, unit: 'm', steps: ['Distance = area under v(t) = rectangle', F('x = v * t = ' + v + ' [m/s] * ' + t + ' [s] = ' + v * t + ' [m]')] }; } },
    { id: 'e4', lvl: 4, gen: r => { const v1 = r.pick([10, 15, 20, 25]), t1 = r.pick([0.5, 1, 1.5]), p = r.pick([10, 15, 20, 30]), v3 = r.pick([20, 30, 40]), t3 = r.pick([0.5, 1]); const x = v1 * t1 + v3 * t3; return { t: 'num', q: 'A cyclist rides ' + fmt(t1) + ' h at ' + v1 + ' km/h, ' + p + ' min of rest, then ' + fmt(t3) + ' h at ' + v3 + ' km/h. What distance does he cover?', a: x, unit: 'km', steps: [F('l_1 = ' + v1 + ' * ' + fmt(t1) + ' = ' + fmt(v1 * t1) + ' [km]'), F('l_2 = 0') + ' (rest)', F('l_3 = ' + v3 + ' * ' + fmt(t3) + ' = ' + fmt(v3 * t3) + ' [km]'), F('l = ' + fmt(x) + ' [km]')] }; } },
    { id: 'e5', lvl: 5, gen: () => ({ t: 'mcg', q: 'Which x(t) graph shows: the body moves, then <b>is at rest</b>, then moves <b>faster</b> than before?', o: [{ k: 'xt', pts: [[0, 0], [2, 2], [3, 2], [5, 5]] }, { k: 'xt', pts: [[0, 0], [2, 3], [3, 3], [5, 4]] }, { k: 'xt', pts: [[0, 0], [2, 2], [3, 0], [5, 4]] }, { k: 'xt', pts: [[0, 0], [5, 5]] }], a: 0, why: 'At rest: the horizontal part. Faster: a steeper last part.' }) },
    { id: 'e6', lvl: 5, gen: r => { const v1 = r.int(2, 6), t1 = r.int(2, 5), v2 = r.int(3, 9), t2 = r.int(2, 4); return { t: 'num', q: 'v(t) graph: ' + v1 + ' m/s from 0 to ' + t1 + ' s, then ' + v2 + ' m/s until ' + (t1 + t2) + ' s. What is the distance?', a: v1 * t1 + v2 * t2, unit: 'm', steps: ['The area of two rectangles', F(v1 + ' * ' + t1 + ' + ' + v2 + ' * ' + t2 + ' = ' + (v1 * t1 + v2 * t2) + ' [m]')] }; } },
  ],
},

{
  id: 'pospesek', n: '13', ch: 'gib', title: 'Acceleration', sub: 'non uniform motion, a = Δv/Δt', src: 'Notes 13',
  steps: [
    { h: 'Non uniform motion', p: 'In non uniform motion the velocity <b>changes with time</b>. It can increase (<b>accelerated</b>) or decrease (<b>decelerated</b>).',
      chk: { q: 'A car brakes in front of a traffic light. The motion is ...', o: ['decelerated', 'accelerated', 'uniform'], a: 0 } },
    { h: 'Acceleration', p: 'Acceleration is the <b>quotient of the change in velocity and the time interval</b> in which the change happens:<div class="fbig f">' + F('a = {Δv|Δt}') + '</div>Unit: ' + F('{[m/s]|[s]} = [m/s²]') + '.',
      chk: { q: 'The velocity grows from 0 to 12 m/s in 4 s. The acceleration is ...', o: ['3 m/s²', '48 m/s²', '8 m/s²'], a: 0 } },
    { h: 'What 1 m/s² means', p: 'An acceleration of 1 m/s² means that the velocity <b>changes by 1 m/s every second</b>. Run it and watch the gauge.', w: 'sim', wo: { v0: 0, a: 1, mode: 'speedo' },
      chk: { q: 'a = 2 m/s², the body starts from rest. Velocity after 3 s?', o: ['6 m/s', '5 m/s', '1.5 m/s'], a: 0 } },
  ],
  sheet: [['Non uniform', 'The velocity changes: accelerated or decelerated.'], ['Acceleration', F('a = {Δv|Δt}') + ' [m/s²]'], ['Meaning', '1 m/s²: the velocity changes by 1 m/s every second.']],
  tasks: [
    { id: 'o1', lvl: 1, gen: r => { const a = r.int(2, 9); return { t: 'mc', q: 'What does an acceleration of ' + a + ' m/s²?', o: ['The velocity increases every second by ' + a + ' m/s', 'Every second the body travels ' + a + ' m', 'The velocity is ' + a + ' m/s', 'The body needs ' + a + ' s to reach the finish'], a: 0 }; } },
    { id: 'o2', lvl: 2, gen: r => { const dv = r.int(4, 30), dt = r.int(2, 10); return { t: 'num', q: 'In ' + dt + ' s the velocity increases by ' + dv + ' m/s. What is the acceleration?', a: dv / dt, unit: 'm/s²', given: [F('Δv = ' + dv + ' [m/s]'), F('Δt = ' + dt + ' [s]')], find: F('a'), steps: [F('a = {Δv|Δt} = {' + dv + ' [m/s]|' + dt + ' [s]} = ' + fmt(dv / dt, 2) + ' [m/s²]')] }; } },
    { id: 'o3', lvl: 3, gen: r => { const v1 = r.int(2, 10), v2 = v1 + r.int(4, 20), dt = r.int(2, 8); return { t: 'num', q: 'A cyclist\'s velocity grows from ' + v1 + ' m/s to ' + v2 + ' m/s in ' + dt + ' s. What is the acceleration?', a: (v2 - v1) / dt, unit: 'm/s²', given: [F('v_1 = ' + v1 + ' [m/s], v_2 = ' + v2 + ' [m/s]'), F('Δt = ' + dt + ' [s]')], find: F('a'), steps: [F('Δv = v_2 - v_1 = ' + (v2 - v1) + ' [m/s]'), F('a = {' + (v2 - v1) + '|' + dt + '} = ' + fmt((v2 - v1) / dt, 2) + ' [m/s²]')] }; } },
    { id: 'o4', lvl: 4, gen: r => { const t = r.pick([4, 5, 6, 8, 10]); const v = 100 / 3.6; return { t: 'num', q: 'A car accelerates from 0 to 100 km/h in ' + t + ' s. What is the acceleration?', a: v / t, unit: 'm/s²', given: [F('Δv = 100 [km/h] = 27.8 [m/s]'), F('Δt = ' + t + ' [s]')], find: F('a'), steps: ['First convert km/h to m/s: 100 : 3.6 = 27.8 m/s', F('a = {27.8 [m/s]|' + t + ' [s]} = ' + fmt(v / t, 2) + ' [m/s²]')] }; } },
    { id: 'o5', lvl: 5, gen: r => { const v1 = r.int(15, 30), v2 = r.int(0, v1 - 6), dt = r.int(2, 6); return { t: 'num', q: 'A car brakes from ' + v1 + ' m/s to ' + v2 + ' m/s in ' + dt + ' s. What is the acceleration (with sign)?', a: (v2 - v1) / dt, unit: 'm/s²', given: [F('v_1 = ' + v1 + ' [m/s], v_2 = ' + v2 + ' [m/s]'), F('Δt = ' + dt + ' [s]')], find: F('a'), steps: [F('Δv = v_2 - v_1 = ' + (v2 - v1) + ' [m/s]'), F('a = {' + (v2 - v1) + '|' + dt + '} = ' + fmt((v2 - v1) / dt, 2) + ' [m/s²]'), 'A negative acceleration means deceleration.'] }; } },
  ],
},

{
  id: 'pospeseno', n: '14', ch: 'gib', title: 'Uniformly accelerated', sub: 'v = v₀ + at, x = v₀t + at²/2, v² = v₀² + 2ax', src: 'Notes 14, Notes 15',
  steps: [
    { h: 'The velocity grows uniformly', p: 'The velocity <b>increases uniformly</b> and the acceleration is <b>constant</b>. If the body starts from rest (' + F('v_0 = 0') + '), the v(t) graph is a straight line from the origin and its slope is the acceleration:<div class="fbig f">' + F('v = a * t') + '</div>', w: 'sim', wo: { v0: 0, a: 2 },
      chk: { q: 'What does the slope of a v(t) graph represent?', o: ['acceleration', 'distance', 'velocity'], a: 0 } },
    { h: 'The initial velocity is not zero', p: 'If the body has an initial velocity ' + F('v_0') + ', the line starts at ' + F('v_0') + ' on the v axis:<br>' + F('a = {v - v_0|t}') + ' | · t<br>' + F('a * t = v - v_0') + ' | + ' + F('v_0') + '<div class="fbig f">' + F('v = v_0 + a * t') + '</div>Rearrange: ' + F('v_0 = v - a * t') + ', ' + F('t = {v - v_0|a}'), w: 'sim', wo: { v0: 2, a: 1 },
      chk: { q: 'How do you express t from v = v₀ + a·t?', o: [F('t = {v - v_0|a}'), F('t = {v|a} - v_0'), F('t = a * (v - v_0)')], a: 0 } },
    { h: 'Distance', p: 'The average velocity is ' + F('v̄ = {v + v_0|2}') + ', the distance ' + F('x = v̄ * t') + '. We substitute ' + F('v = v_0 + a * t') + ':<div class="fbig f">' + F('x = v_0 * t + {a * t^2|2}') + '</div>The x(t) graph is a <b>parabola</b> from the origin: the distance grows with the square of the time (table: 1 s → 1 m, 2 s → 4 m, 3 s → 9 m).', w: 'sim', wo: { v0: 0, a: 2, mode: 'xt' },
      chk: { q: 'If the time doubles (v₀ = 0), the distance ...', o: ['quadruples', 'doubles', 'does not change'], a: 0 } },
    { h: 'Velocity and distance without time', p: 'When the time is not given:<div class="fbig f">' + F('v^2 = v_0^2 + 2 * a * x') + '</div>The a(t) graph is a horizontal line above the time axis (a = const.).',
      chk: { q: 'v₀ = 0, a = 2 m/s², x = 25 m. Final velocity?', o: ['10 m/s', '50 m/s', '100 m/s'], a: 0 } },
  ],
  sheet: [['Velocity', F('v = v_0 + a * t') + ' (from rest ' + F('v = a * t') + ')'], ['Distance', F('x = v_0 * t + {a * t^2|2}')], ['Without time', F('v^2 = v_0^2 + 2 * a * x')], ['Average velocity', F('v̄ = {v + v_0|2}')], ['Graphs', 'v(t) a straight line, x(t) a parabola, a(t) horizontal.'], ['Rearranging', F('v_0 = v - a * t') + ', ' + F('t = {v - v_0|a}')]],
  tasks: [
    { id: 'q1', lvl: 1, gen: () => ({ t: 'mcg', q: 'Which <b>x(t)</b> graph shows uniformly accelerated motion from rest?', o: [{ k: 'xt', fn: 'par' }, { k: 'xt', pts: [[0, 0], [6, 5]] }, { k: 'xt', pts: [[0, 3], [6, 3]] }], a: 0, why: 'x = a·t²/2: a parabola from the origin, getting steeper and steeper.' }) },
    { id: 'q2', lvl: 1, gen: r => { const a = r.int(1, 6), t = r.int(2, 10); return { t: 'num', q: 'A body accelerates from rest at ' + a + ' m/s². What is its velocity after ' + t + ' s?', a: a * t, unit: 'm/s', given: [F('v_0 = 0'), F('a = ' + a + ' [m/s²]'), F('t = ' + t + ' [s]')], find: F('v'), steps: [F('v = a * t = ' + a + ' [m/s²] * ' + t + ' [s] = ' + a * t + ' [m/s]')] }; } },
    { id: 'q3', lvl: 2, gen: r => { const v0 = r.int(2, 15), a = r.step(0.5, 4, 0.5), t = r.int(2, 12); return { t: 'num', q: 'The initial velocity is ' + v0 + ' m/s, the acceleration ' + fmt(a) + ' m/s². What is its velocity after ' + t + ' s?', a: v0 + a * t, unit: 'm/s', given: [F('v_0 = ' + v0 + ' [m/s]'), F('a = ' + fmt(a) + ' [m/s²]'), F('t = ' + t + ' [s]')], find: F('v'), steps: [F('v = v_0 + a * t'), F('v = ' + v0 + ' + ' + fmt(a) + ' * ' + t + ' = ' + fmt(v0 + a * t) + ' [m/s]')] }; } },
    { id: 'q4', lvl: 3, gen: r => { const a = r.step(0.5, 4, 0.5), t = r.int(2, 10); return { t: 'num', q: 'A body accelerates from rest at ' + fmt(a) + ' m/s². What distance does it cover in ' + t + ' s?', a: a * t * t / 2, unit: 'm', given: [F('v_0 = 0'), F('a = ' + fmt(a) + ' [m/s²]'), F('t = ' + t + ' [s]')], find: F('x'), steps: [F('x = {a * t^2|2}'), F('x = {' + fmt(a) + ' * ' + t + '^2|2} = ' + fmt(a * t * t / 2) + ' [m]')] }; } },
    { id: 'q5', lvl: 3, gen: () => ({ t: 'mc', q: 'From ' + F('v = v_0 + a * t') + ' express ' + F('v_0') + '.', o: [F('v_0 = v - a * t'), F('v_0 = v + a * t'), F('v_0 = {v|a * t}'), F('v_0 = a * t - v')], a: 0, why: 'Subtract a·t on both sides.' }) },
    { id: 'q6', lvl: 4, gen: r => { const v0 = r.int(2, 12), a = r.step(0.5, 3, 0.5), t = r.int(2, 10); const x = v0 * t + a * t * t / 2; return { t: 'num', q: 'A body with an initial velocity of ' + v0 + ' m/s accelerates at ' + fmt(a) + ' m/s². What distance does it cover in ' + t + ' s?', a: x, unit: 'm', given: [F('v_0 = ' + v0 + ' [m/s]'), F('a = ' + fmt(a) + ' [m/s²]'), F('t = ' + t + ' [s]')], find: F('x'), steps: [F('x = v_0 * t + {a * t^2|2}'), F('x = ' + v0 + ' * ' + t + ' + {' + fmt(a) + ' * ' + t * t + '|2} = ' + fmt(v0 * t) + ' + ' + fmt(a * t * t / 2) + ' = ' + fmt(x) + ' [m]')] }; } },
    { id: 'q7', lvl: 4, gen: r => { const v0 = r.pick([0, 0, 2, 4]), a = r.pick([1, 2, 2.5, 4]), x = r.pick([8, 12, 18, 25, 50]); const v = Math.sqrt(v0 * v0 + 2 * a * x); return { t: 'num', q: 'Initial velocity ' + v0 + ' m/s, the acceleration ' + fmt(a) + ' m/s², distance ' + x + ' m. What is the final velocity?', a: v, unit: 'm/s', given: [F('v_0 = ' + v0 + ' [m/s]'), F('a = ' + fmt(a) + ' [m/s²]'), F('x = ' + x + ' [m]')], find: F('v'), steps: ['The time is not given, so ' + F('v^2 = v_0^2 + 2 * a * x'), F('v^2 = ' + v0 * v0 + ' + 2 * ' + fmt(a) + ' * ' + x + ' = ' + fmt(v * v) + ' [m²/s²]'), F('v = ' + fmt(v, 2) + ' [m/s]')] }; } },
    { id: 'q8', lvl: 5, gen: r => { const vk1 = r.pick([18, 36, 54]), vk2 = vk1 + r.pick([36, 54, 72]), a = r.pick([1.5, 2, 2.5, 3]); const t = (vk2 - vk1) / 3.6 / a; return { t: 'num', q: 'A car accelerates from ' + vk1 + ' km/h to ' + vk2 + ' km/h with an acceleration of ' + fmt(a) + ' m/s². How long does it take?', a: t, unit: 's', given: [F('v_0 = ' + vk1 + ' [km/h] = ' + fmt(vk1 / 3.6) + ' [m/s]'), F('v = ' + vk2 + ' [km/h] = ' + fmt(vk2 / 3.6) + ' [m/s]'), F('a = ' + fmt(a) + ' [m/s²]')], find: F('t'), steps: ['First convert km/h to m/s.', F('t = {v - v_0|a}'), F('t = {' + fmt(vk2 / 3.6) + ' - ' + fmt(vk1 / 3.6) + '|' + fmt(a) + '} = ' + fmt(t, 2) + ' [s]')] }; } },
    { id: 'q9', lvl: 5, gen: r => { const x = r.pick([20, 32, 50, 72, 100]), t = r.pick([4, 5, 8, 10]); return { t: 'num', q: 'From rest, in ' + t + ' s a body covers ' + x + ' m. What is the acceleration?', a: 2 * x / (t * t), unit: 'm/s²', given: [F('v_0 = 0'), F('x = ' + x + ' [m]'), F('t = ' + t + ' [s]')], find: F('a'), steps: [F('x = {a * t^2|2} → a = {2 * x|t^2}'), F('a = {2 * ' + x + '|' + t * t + '} = ' + fmt(2 * x / (t * t), 2) + ' [m/s²]')] }; } },
  ],
},

{
  id: 'pojemajoce', n: '15', ch: 'gib', title: 'Uniformly decelerated', sub: 'deceleration, stopping, braking distance', src: 'Notes 16',
  steps: [
    { h: 'The velocity decreases', p: 'In uniformly decelerated motion the velocity <b>decreases uniformly</b>. The acceleration points opposite to the velocity and is called <b>deceleration</b>:<div class="fbig f">' + F('v = v_0 - a * t') + '</div>', w: 'sim', wo: { v0: 10, a: -2 },
      chk: { q: 'v₀ = 20 m/s, deceleration 4 m/s². Velocity after 3 s?', o: ['8 m/s', '32 m/s', '12 m/s'], a: 0 } },
    { h: 'Stopping', p: 'When the body stops, ' + F('v = 0') + ':<br>' + F('0 = v_0 - a * t') + '<br>' + F('v_0 = a * t') + '<div class="fbig f">' + F('t = {v_0|a}') + '</div>',
      chk: { q: 'v₀ = 15 m/s, deceleration 3 m/s². How long until it stops?', o: ['5 s', '45 s', '12 s'], a: 0 } },
    { h: 'Distance while braking', p: 'The same as for acceleration, just with a minus:<br><span class="f">' + F('x = v_0 * t - {a * t^2|2}') + '</span><br><span class="f">' + F('v^2 = v_0^2 - 2 * a * x') + '</span><br>Braking distance until it stops (' + F('v = 0') + '): <span class="f">' + F('x = {v_0^2|2 * a}') + '</span><br><i>In the notes the last two equations are only given for accelerated motion; here they are written analogously.</i>',
      chk: { q: 'If the initial velocity doubles, the braking distance ...', o: ['quadruples', 'doubles', 'halves'], a: 0 } },
    { h: 'Graphs', p: '<b>v(t)</b>: the line falls from ' + F('v_0') + ' (down to the axis if the body stops).<br><b>x(t)</b>: the curve rises more and more gently and flattens when the body stops.<br><b>a(t)</b>: a horizontal line <b>below</b> the time axis (−a).', w: 'sim', wo: { v0: 10, a: -2, mode: 'xt' },
      chk: { q: 'Where is the a(t) graph for decelerated motion?', o: ['below the time axis', 'above the time axis', 'on the axis'], a: 0 } },
  ],
  sheet: [['Velocity', F('v = v_0 - a * t')], ['Stopping', F('t = {v_0|a}')], ['Distance', F('x = v_0 * t - {a * t^2|2}')], ['Without time', F('v^2 = v_0^2 - 2 * a * x')], ['Braking distance', F('x = {v_0^2|2 * a}')], ['Graphs', 'v(t) falls, x(t) flattens, a(t) below the axis.']],
  tasks: [
    { id: 'z1', lvl: 1, gen: () => ({ t: 'mcg', q: 'Which v(t) graph shows a body that <b>brakes until it stops</b>?', o: [{ k: 'vt', pts: [[0, 4], [5, 0], [6, 0]] }, { k: 'vt', pts: [[0, 0], [6, 4]] }, { k: 'vt', pts: [[0, 3], [6, 3]] }, { k: 'vt', pts: [[0, 4], [6, 2]] }], a: 0, why: 'The line falls to the time axis: the velocity reaches 0.' }) },
    { id: 'z2', lvl: 2, gen: r => { const v0 = r.int(12, 30), a = r.int(1, 4), t = r.int(1, Math.floor(v0 / a) - 1); return { t: 'num', q: 'A car has a velocity of ' + v0 + ' m/s and brakes with a deceleration of ' + a + ' m/s². What is its velocity after ' + t + ' s?', a: v0 - a * t, unit: 'm/s', given: [F('v_0 = ' + v0 + ' [m/s]'), F('a = ' + a + ' [m/s²]'), F('t = ' + t + ' [s]')], find: F('v'), steps: [F('v = v_0 - a * t'), F('v = ' + v0 + ' - ' + a + ' * ' + t + ' = ' + (v0 - a * t) + ' [m/s]')] }; } },
    { id: 'z3', lvl: 3, gen: r => { const v0 = r.int(10, 35), a = r.pick([2, 2.5, 4, 5, 7]); return { t: 'num', q: 'A cyclist at ' + v0 + ' m/s brakes with a deceleration of ' + fmt(a) + ' m/s². How long does it take to stop?', a: v0 / a, unit: 's', given: [F('v_0 = ' + v0 + ' [m/s]'), F('a = ' + fmt(a) + ' [m/s²]'), F('v = 0')], find: F('t'), steps: [F('0 = v_0 - a * t → t = {v_0|a}'), F('t = {' + v0 + '|' + fmt(a) + '} = ' + fmt(v0 / a, 2) + ' [s]')] }; } },
    { id: 'z4', lvl: 4, gen: r => { const v0 = r.pick([10, 15, 20, 25, 30]), a = r.pick([2, 4, 5, 6, 8]); return { t: 'num', q: 'A car at ' + v0 + ' m/s brakes with a deceleration of ' + a + ' m/s². What is the braking distance until it stops?', a: v0 * v0 / (2 * a), unit: 'm', given: [F('v_0 = ' + v0 + ' [m/s]'), F('a = ' + a + ' [m/s²]'), F('v = 0')], find: F('x'), steps: [F('0 = v_0^2 - 2 * a * x → x = {v_0^2|2 * a}'), F('x = {' + v0 * v0 + '|' + 2 * a + '} = ' + fmt(v0 * v0 / (2 * a), 2) + ' [m]')] }; } },
    { id: 'z5', lvl: 4, gen: r => { const v0 = r.int(10, 24), a = r.pick([1, 2, 3]), t = r.int(2, Math.floor(v0 / a) - 1); const x = v0 * t - a * t * t / 2; return { t: 'num', q: 'A body at ' + v0 + ' m/s brakes with a deceleration of ' + a + ' m/s². What distance does it cover in the first ' + t + ' s?', a: x, unit: 'm', given: [F('v_0 = ' + v0 + ' [m/s]'), F('a = ' + a + ' [m/s²]'), F('t = ' + t + ' [s]')], find: F('x'), steps: [F('x = v_0 * t - {a * t^2|2}'), F('x = ' + v0 * t + ' - {' + a + ' * ' + t * t + '|2} = ' + fmt(x) + ' [m]')] }; } },
    { id: 'z6', lvl: 5, gen: r => { const vk = r.pick([36, 54, 72, 90, 108]), a = r.pick([4, 5, 6, 8]), tr = r.pick([0.5, 1, 1.5]); const v = vk / 3.6; const xr = v * tr, xb = v * v / (2 * a); return { t: 'num', q: 'A driver is going ' + vk + ' km/h. The reaction time is ' + fmt(tr) + ' s, then he brakes with a deceleration of ' + a + ' m/s². What is the total stopping distance?', a: xr + xb, unit: 'm', tol: 0.03, given: [F('v_0 = ' + vk + ' [km/h] = ' + fmt(v, 2) + ' [m/s]'), F('t_r = ' + fmt(tr) + ' [s]'), F('a = ' + a + ' [m/s²]')], find: F('x_c'), steps: ['Reaction (uniform): ' + F('x_r = v_0 * t_r = ' + fmt(xr, 1) + ' [m]'), 'Braking: ' + F('x_z = {v_0^2|2 * a} = ' + fmt(xb, 1) + ' [m]'), F('x_c = ' + fmt(xr + xb, 1) + ' [m]')] }; } },
    { id: 'z7', lvl: 5, gen: () => ({ t: 'mcg', q: 'Which <b>x(t)</b> graph shows a body that brakes until it stops?', o: [{ k: 'xt', fn: 'brake' }, { k: 'xt', fn: 'par' }, { k: 'xt', pts: [[0, 0], [6, 5]] }], a: 0, why: 'The curve gets flatter and flatter and levels off at the end.' }) },
  ],
},
];

const LESSON = Object.fromEntries(LESSONS.map(l => [l.id, l]));
