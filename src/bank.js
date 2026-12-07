/* Delta Physics: extra stations and tasks in the textbook style, plus multi part "on paper" tasks. */
const d2 = x => sig(x, 2);
const n2 = (x, u) => { const v = d2(x); return (Math.abs(v) >= 1e3 || (v !== 0 && Math.abs(v) < 1e-3) ? sci(v, 2) : fmt(v, 6)) + (u ? ' ' + u : ''); };
const dd = x => { if (x === 0 || Math.abs(x) >= 100) return fmt(x); const t = (+x).toPrecision(2); return /e/.test(t) ? fmt(x) : t.replace('-', '−'); };
const n2s = x => { const v = d2(x); return Math.abs(v) >= 1e4 || (v !== 0 && Math.abs(v) < 1e-2) ? sci(v, 2) : fmt(v, 6); };
const kmh = v => v / 3.6;
const dat = r => r.step(1.2, 9.8, 0.1);

const AREA = [['km²', 'm²', 1e6], ['ha', 'm²', 1e4], ['m²', 'dm²', 1e2], ['m²', 'cm²', 1e4], ['dm²', 'cm²', 1e2], ['cm²', 'mm²', 1e2], ['dm²', 'm²', 1e-2], ['cm²', 'm²', 1e-4], ['mm²', 'cm²', 1e-2], ['m²', 'mm²', 1e6]];
const VOL = [['m³', 'dm³', 1e3], ['dm³', 'cm³', 1e3], ['cm³', 'mm³', 1e3], ['l', 'cm³', 1e3], ['ml', 'cm³', 1], ['cm³', 'dm³', 1e-3], ['l', 'm³', 1e-3], ['dm³', 'm³', 1e-3], ['ml', 'l', 1e-3], ['hl', 'l', 1e2], ['dl', 'ml', 1e2], ['m³', 'l', 1e3]];
const RHO = [['g/cm³', 'kg/m³', 1e3], ['kg/dm³', 'kg/m³', 1e3], ['kg/m³', 'g/cm³', 1e-3], ['g/cm³', 'kg/dm³', 1], ['kg/l', 'kg/m³', 1e3]];
const MAT = [['water', 1000], ['led', 920], ['aluminium', 2700], ['iron', 7800], ['baker', 8900], ['wood (spruce)', 450], ['oil', 900], ['glass', 2500], ['lead', 11300], ['concrete', 2400]];

const L_PRETVORBE = {
  id: 'pretvorbe', n: '', ch: 'mer', title: 'Area, volume, density', sub: 'compound quantities, conversions, ρ = m/V', src: 'Worksheet: converting base and compound quantities',
  steps: [
    { h: 'Area', p: 'Area is a compound quantity: length · length. The base unit is <b>m²</b>. Because the unit is squared, the factor between neighbouring units is <b>100</b> (10 · 10):<div class="fbig f">1 m² = 100 dm² = 10 000 cm² = 10<sup>6</sup> mm²</div>Also: 1 km² = 10<sup>6</sup> m², 1 ha = 10<sup>4</sup> m². At every step the decimal point moves <b>two places</b>: right for a smaller unit, left for a bigger one.',
      chk: { q: '24 dm² = ?', o: ['2400 cm²', '240 cm²', '0.24 cm²'], a: 0 } },
    { h: 'Volume', p: 'Volume is length · length · length, base unit <b>m³</b>. The factor between neighbouring units is <b>1000</b> and the decimal point moves <b>three places</b>:<div class="fbig f">1 m³ = 1000 dm³ = 10<sup>6</sup> cm³</div>For liquids: <b>1 l = 1 dm³</b> and <b>1 ml = 1 cm³</b>. With litres the decimal point moves one place (hl, l, dl, cl, ml), two between hl and l.',
      chk: { q: '350 ml = ?', o: ['350 cm³', '35 cm³', '0.35 cm³'], a: 0 } },
    { h: 'Density', p: 'Density is the quotient of the mass and the volume of a homogeneous body (made of the same matter everywhere):<div class="fbig f">' + F('ρ = {m|V}') + ' <span class="u">[kg/m³]</span></div>From the equation: ' + F('m = ρ * V') + ', ' + F('V = {m|ρ}') + '. Conversion: <b>1 g/cm³ = 1 kg/dm³ = 1000 kg/m³</b>. Water has a density of 1000 kg/m³ = 1 g/cm³.',
      chk: { q: 'The density is 0.80 g/cm³. How much is that in kg/m³?', o: ['800 kg/m³', '80 kg/m³', '0.0008 kg/m³'], a: 0 } },
  ],
  sheet: [
    ['Area', '1 km² = 10<sup>6</sup> m², 1 ha = 10<sup>4</sup> m², 1 m² = 100 dm² = 10<sup>4</sup> cm² = 10<sup>6</sup> mm². Decimal point by two places.'],
    ['Volume', '1 m³ = 1000 dm³ = 10<sup>6</sup> cm³ = 10<sup>9</sup> mm³. Decimal point by three places.'],
    ['Liquids', '1 l = 1 dm³, 1 ml = 1 cm³, 1 hl = 100 l, 1 l = 10 dl = 100 cl = 1000 ml.'],
    ['Density', F('ρ = {m|V}') + ' [kg/m³], ' + F('m = ρ * V') + ', ' + F('V = {m|ρ}') + '. 1 g/cm³ = 1000 kg/m³.'],
  ],
  tasks: [
    { id: 'v1', lvl: 1, gen: r => { const k = r.pick([['1 m²', '100 dm²', ['10 dm²', '1000 dm²']], ['1 dm²', '100 cm²', ['10 cm²', '1000 cm²']], ['1 m³', '1000 dm³', ['100 dm³', '10 dm³']], ['1 l', '1 dm³', ['1 cm³', '1 m³']], ['1 ml', '1 cm³', ['1 dm³', '1 mm³']], ['1 cm²', '100 mm²', ['10 mm²', '1000 mm²']]]);
      return { t: 'mc', q: k[0] + ' = ?', o: [k[1], ...k[2]], a: 0, why: 'Area: factor 100 between neighbouring units. Volume: factor 1000. 1 l = 1 dm³, 1 ml = 1 cm³.' }; } },
    { id: 'v2', lvl: 2, gen: r => { const c = r.pick(AREA); const x = r.pick([dat(r), r.int(12, 95), r.step(0.15, 0.95, 0.05)]);
      return { t: 'num', q: 'Convert ' + fmt(x) + ' ' + c[0] + ' to ' + c[1] + '.' + (c[2] >= 1e4 || c[2] <= 1e-4 ? '<span class="qnote">Enter very large or very small numbers with the <b>·10<sup>n</sup></b> key.</span>' : ''), a: x * c[2], unit: c[1], given: [F('S = ' + fmt(x) + ' [' + c[0] + ']')], find: F('S [' + c[1] + ']'), steps: ['1 ' + c[0] + ' = ' + (c[2] >= 1e4 || c[2] < 1e-2 ? sci(c[2], 1).replace(/^1·/, '') : fmt(c[2])) + ' ' + c[1], fmt(x) + ' ' + c[0] + ' = ' + (Math.abs(x * c[2]) >= 1e5 || Math.abs(x * c[2]) < 1e-3 ? sci(x * c[2], 3) : fmt(x * c[2], 6)) + ' ' + c[1]] }; } },
    { id: 'v3', lvl: 2, gen: r => { const k = r.pick([['1 l', '1 dm³'], ['1 ml', '1 cm³'], ['1 m³', '1000 l'], ['1 hl', '100 l']]); const bad = ['1 cm³', '1 m³', '10 dm³', '100 ml', '1 mm³'].filter(x => x !== k[1]);
      return { t: 'mc', q: k[0] + ' is the same as ...', o: [k[1], ...r.some(bad, 2)], a: 0, why: '1 l = 1 dm³ in 1 ml = 1 cm³; 1 m³ = 1000 dm³ = 1000 l.' }; } },
    { id: 'v4', lvl: 3, gen: r => { const c = r.pick(VOL); const x = r.pick([dat(r), r.int(15, 950)]);
      return { t: 'num', q: 'Convert ' + fmt(x) + ' ' + c[0] + ' to ' + c[1] + '.', a: x * c[2], unit: c[1], given: [F('V = ' + fmt(x) + ' [' + c[0] + ']')], find: F('V [' + c[1] + ']'), steps: ['1 ' + c[0] + ' = ' + (c[2] >= 1e4 || c[2] < 1e-2 ? sci(c[2], 1).replace(/^1·/, '') : fmt(c[2])) + ' ' + c[1], fmt(x) + ' ' + c[0] + ' = ' + (Math.abs(x * c[2]) >= 1e5 || Math.abs(x * c[2]) < 1e-3 ? sci(x * c[2], 3) : fmt(x * c[2], 6)) + ' ' + c[1]] }; } },
    { id: 'v5', lvl: 3, gen: r => { const c = r.pick(RHO); const m = r.pick(MAT); const x = c[0] === 'kg/m³' ? m[1] : m[1] / 1000;
      return { t: 'num', q: 'The density of the substance (' + m[0] + ') is ' + fmt(x) + ' ' + c[0] + '. How much is that in ' + c[1] + '?', a: x * c[2], unit: c[1], given: [F('ρ = ' + fmt(x) + ' [' + c[0] + ']')], find: F('ρ [' + c[1] + ']'), steps: ['1 g/cm³ = 1 kg/dm³ = 1000 kg/m³', fmt(x) + ' ' + c[0] + ' = ' + fmt(x * c[2], 6) + ' ' + c[1]] }; } },
    { id: 'v6', lvl: 4, gen: r => { const m = r.pick(MAT); const V = r.pick([20, 25, 40, 50, 80, 120, 250]); const mg = d2(m[1] / 1000 * V);
      return { t: 'num', q: 'A cube made of an unknown substance has a mass of ' + fmt(mg) + ' g and a volume of ' + V + ' cm³. What is its density in kg/m³?', a: mg / V * 1000, unit: 'kg/m³', tol: 0.03, given: [F('m = ' + fmt(mg) + ' [g]'), F('V = ' + V + ' [cm³]')], find: F('ρ'), steps: [F('ρ = {m|V} = {' + fmt(mg) + ' [g]|' + V + ' [cm³]} = ' + fmt(mg / V, 3) + ' [g/cm³]'), fmt(mg / V, 3) + ' g/cm³ = ' + n2(mg / V * 1000, 'kg/m³')] }; } },
    { id: 'v7', lvl: 5, gen: r => { const m = r.pick(MAT.filter(x => x[1] > 800)); const V = r.pick([150, 250, 400, 600, 750]); const kg = m[1] * V * 1e-6;
      return { t: 'num', q: 'What is the mass of a body made of the substance ' + m[0] + ' (' + F('ρ = ' + m[1] + ' [kg/m³]') + ') with a volume of ' + V + ' cm³? Answer in kg.', a: kg, unit: 'kg', tol: 0.03, given: [F('ρ = ' + m[1] + ' [kg/m³]'), F('V = ' + V + ' [cm³] = ' + sci(V * 1e-6, 2) + ' [m³]')], find: F('m'), steps: [F('m = ρ * V'), F('m = ' + m[1] + ' [kg/m³] * ') + sci(V * 1e-6, 2) + ' m³ = ' + n2(kg, 'kg')] }; } },
    { id: 'v8', lvl: 4, gen: r => { const c = r.pick([['cm²', 'm²', 1e-4], ['dm³', 'm³', 1e-3], ['km²', 'm²', 1e6], ['mm³', 'm³', 1e-9], ['cm³', 'm³', 1e-6]]); const x = r.int(110, 990);
      return { t: 'num', q: 'Write ' + x + ' ' + c[0] + ' to ' + c[1] + ' as a power of ten.<span class="qnote">Input: use the <b>·10<sup>n</sup></b> key.</span>', a: x * c[2], unit: c[1], given: [x + ' ' + c[0]], find: c[1], steps: ['1 ' + c[0] + ' = ' + sci(c[2], 1).replace(/^1·/, '') + ' ' + c[1], x + ' ' + c[0] + ' = ' + sci(x * c[2], 3) + ' ' + c[1]] }; } },
  ],
};

const fx = (x, d) => (+x).toFixed(d).replace('-', '−');
const decs = x => { const m = String(x).split('.')[1]; return m ? m.length : 0; };
const pm = (x, dx, u) => '(' + fx(x, Math.max(decs(dx), 1)) + ' ± ' + fx(dx, Math.max(decs(dx), 1)) + ')' + (u ? ' ' + u : '');
const L_RACUN = {
  id: 'racun', n: '', ch: 'mer', title: 'Calculating with errors', sub: 'sum, product, power, two figures', src: 'Textbook, 1.3 Measurement errors',
  steps: [
    { h: 'Sum and difference', p: 'When we <b>add or subtract</b> quantities with errors, the <b>absolute errors add up</b>. Even for a difference!<div class="fbig f">(a ± Δa) ± (b ± Δb) = (a ± b) ± (Δa + Δb)</div>Example: ' + pm(10.2, 0.1) + ' − ' + pm(5.0, 0.2) + ' = (5.2 ± 0.3). So a difference is less precise than a sum: the absolute error is the same, but the relative error is bigger.',
      chk: { q: 'What is the absolute error of the difference (8.4 ± 0.2) cm − (3.1 ± 0.1) cm?', o: ['0.3 cm', '0.1 cm', '0.2 cm'], a: 0 } },
    { h: 'Product and quotient', p: 'When <b>multiplying and dividing</b>, the <b>relative errors</b> add up:<div class="fbig f">' + F('δ = {Δa|a} + {Δb|b}') + '</div>Example: the area of a rectangle, side a with 1.0 % and side b with 5.0 % → the area has 6.0 %. We get the absolute error of the result as ' + F('ΔP = δ * P') + '.',
      chk: { q: 'We calculate velocity as v = x/t. The relative error of x is 1 % and of t 2 %. What is the relative error of the velocity?', o: ['3 %', '1 %', '2 %'], a: 0 } },
    { h: 'Power', p: 'When we square, cube ... a quantity, the relative error is <b>n times</b> bigger:<div class="fbig f">(a ± Δa)<sup>n</sup> = a<sup>n</sup>(1 ± n·δ<sub>a</sub>)</div>Volume of a cube ' + F('V = a^3') + ': if a has an error of 1 %, V has 3 %. The other way round: from the area of a square with 0.8 % we get the side with 0.4 %.',
      chk: { q: 'The side of a cube has a relative error of 2 %. What is the relative error of the volume?', o: ['6 %', '2 %', '8 %'], a: 0 } },
    { h: 'Result to two figures', p: 'A result must not be more precise than the least precise piece of data. The textbook convention: <b>we write results to two figures</b>.<br><span class="f">2.3 : 3.52 = 0.6534… → 0.65</span><br>When adding, the least precise decimal place decides: <span class="f">3.5 kg + 0.73 kg + 0.255 kg = 4.485 kg → 4.5 kg</span>.',
      chk: { q: '7.4 m : 2.85 s = 2.5964… m/s. How do you write the result?', o: ['2.6 m/s', '2.596 m/s', '3 m/s'], a: 0 } },
  ],
  sheet: [
    ['Sum, difference', 'The absolute errors add up: Δ = Δa + Δb.'],
    ['Product, quotient', 'The relative errors add up: ' + F('δ = {Δa|a} + {Δb|b}') + ', then ' + F('Δ = δ * result') + '.'],
    ['Power', 'δ(a<sup>n</sup>) = n · δ<sub>a</sub>. Root: divide by n.'],
    ['Notation', 'Result to two figures (textbook convention); for a sum, by the least precise decimal place.'],
  ],
  tasks: [
    { id: 'c1', lvl: 1, gen: r => { const k = r.pick([['add', 'absolute errors'], ['subtract', 'absolute errors'], ['multiply', 'relative errors'], ['divide', 'relative errors']]);
      return { t: 'mc', q: 'When we <b>' + k[0] + '</b> quantities with errors, what adds up is ...', o: [k[1], k[1] === 'absolutne napake' ? 'relative errors' : 'absolute errors', 'the errors subtract'], a: 0, why: 'Sum and difference: absolute errors. Product and quotient: relative errors.' }; } },
    { id: 'c2', lvl: 2, gen: r => { const a = r.step(10.1, 30.9, 0.1), b = r.step(2.1, 9.9, 0.1), da = r.pick([0.1, 0.2]), db = r.pick([0.1, 0.2, 0.3]); const minus = r.next() < 0.5;
      return { t: 'num', q: 'Calculate the absolute error of the ' + (minus ? 'difference' : 'sum') + ' ' + pm(a, da, 'cm') + (minus ? ' − ' : ' + ') + pm(b, db, 'cm') + '.', a: da + db, unit: 'cm', tol: 0, abs: 0.001, given: [F('Δa = ' + fmt(da) + ' [cm]'), F('Δb = ' + fmt(db) + ' [cm]')], find: F('Δ'), steps: ['For a ' + (minus ? 'difference' : 'sum') + ' the absolute errors add up.', F('Δ = Δa + Δb = ' + fmt(da) + ' + ' + fmt(db) + ' = ' + fmt(da + db) + ' [cm]')] }; } },
    { id: 'c3', lvl: 3, gen: r => { const p1 = r.pick([0.5, 1, 1.5, 2, 2.5]), p2 = r.pick([1, 2, 3, 4, 5]); const mode = r.pick(['the area of a rectangle (a · b)', 'the velocity (v = x/t)', 'the density (ρ = m/V)']);
      return { t: 'num', q: 'We calculate ' + mode + '. The first value has a relative error of ' + fmt(p1) + ' %, the second ' + fmt(p2) + ' %. What is the relative error of the result in %?', a: p1 + p2, unit: '%', tol: 0, abs: 0.01, steps: ['When multiplying and dividing, the relative errors add up.', fmt(p1) + ' % + ' + fmt(p2) + ' % = ' + fmt(p1 + p2) + ' %'] }; } },
    { id: 'c4', lvl: 3, gen: r => { const k = r.pick([['the volume of a cube', 3, 'V = a^3'], ['the area of a square', 2, 'S = a^2'], ['the volume of a sphere', 3, 'V = {4|3} * π * r^3'], ['the area of a circle', 2, 'S = π * r^2']]); const p = r.pick([0.5, 1, 1.5, 2, 3]);
      return { t: 'num', q: 'The side (radius) is measured with a relative error of ' + fmt(p) + ' %. What is the relative error of ' + k[0] + ' in %?', a: k[1] * p, unit: '%', tol: 0, abs: 0.01, given: [F(k[2])], steps: ['For the n-th power the relative error is n times bigger (n = ' + k[1] + ').', k[1] + ' · ' + fmt(p) + ' % = ' + fmt(k[1] * p) + ' %'] }; } },
    { id: 'c5', lvl: 2, gen: r => { let a = r.step(1.1, 9.9, 0.1), b = r.step(1.01, 9.99, 0.01); if (Math.round(b * 100) % 10 === 0) b = rnd(b + 0.01, 2); const op = r.next() < 0.5; const v = op ? a / b : a * b;
      return { t: 'num', q: 'Calculate ' + fmt(a) + (op ? ' : ' : ' · ') + fmt(b) + ' and write the result to two figures (textbook convention).', a: d2(v), unit: '', tol: 0, abs: 1e-9, steps: [fmt(a) + (op ? ' : ' : ' · ') + fmt(b) + ' = ' + fmt(v, 6) + ' …', 'The least precise value has two figures → ' + fmt(d2(v), 6)] }; } },
    { id: 'c6', lvl: 4, gen: r => { const a = r.step(1.1, 3.9, 0.1), b = r.step(1.1, 3.9, 0.1), da = 0.1, db = 0.1; const P = a * b, del = da / a + db / b, dP = P * del;
      return { t: 'num', q: 'Calculate the absolute error of the area of a rectangle with sides ' + pm(rnd(a, 2), da, 'm') + ' and ' + pm(rnd(b, 2), db, 'm') + '.', a: dP, unit: 'm²', tol: 0.12, given: [F('a = ' + fmt(a) + ' [m]'), F('Δa = 0.1 [m]'), F('b = ' + fmt(b) + ' [m]'), F('Δb = 0.1 [m]')], find: F('ΔS'), steps: [F('S = a * b = ' + fmt(P, 3) + ' [m²]'), F('δ = {Δa|a} + {Δb|b} = ' + fmt(da / a, 3) + ' + ' + fmt(db / b, 3) + ' = ' + fmt(del, 3)), F('ΔS = δ * S = ' + fmt(dP, 2) + ' [m²]')] }; } },
    { id: 'c7', lvl: 5, gen: r => { const x = r.step(50.5, 95.5, 0.1), dx = r.pick([0.5, 0.8, 1]), t = r.step(10.2, 19.8, 0.1), dt = r.pick([0.2, 0.3, 0.4]); const v = x / t, del = dx / x + dt / t;
      return { t: 'num', q: 'A body makes a displacement of ' + pm(x, dx, 'm') + ' in a time of ' + pm(t, dt, 's') + '. Estimate the absolute error of the average velocity.', a: v * del, unit: 'm/s', tol: 0.15, given: [F('Δx = ' + fmt(x) + ' [m]'), F('Δt = ' + fmt(t) + ' [s]')], find: F('Δv'), steps: [F('v = {Δx|Δt} = ' + fmt(v, 3) + ' [m/s]'), 'δ = ' + fmt(dx) + '/' + fmt(x) + ' + ' + fmt(dt) + '/' + fmt(t) + ' = ' + fmt(del, 3), F('Δv = δ * v = ' + fmt(v * del, 2) + ' [m/s]')] }; } },
    { id: 'c8', lvl: 4, gen: r => { const a = r.step(1.5, 9.5, 0.5), b = r.step(0.21, 0.95, 0.01), c = r.step(0.201, 0.299, 0.001); const s = a + b + c;
      return { t: 'num', q: 'Weighing gives the masses ' + dd(a) + ' kg, ' + fmt(b) + ' kg and ' + fmt(c) + ' kg. What is the total mass, written with sensible precision?', a: rnd(s, 1), unit: 'kg', tol: 0, abs: 1e-6, steps: ['Already in the first value the tenths are unreliable.', fmt(s, 3) + ' kg → ' + fmt(rnd(s, 1)) + ' kg'] }; } },
    { id: 'c9', lvl: 5, gen: r => { const V = r.step(5.0, 30.0, 0.5), dV = r.pick([0.2, 0.3, 0.45, 0.6]); const p = dV / V * 100;
      return { t: 'num', q: 'The volume of a sphere is ' + pm(V, dV, 'cm³') + '. What is the relative error of the radius in %?', a: p / 3, unit: '%', tol: 0.05, given: [F('V = {4|3} * π * r^3')], steps: ['δ(V) = ' + fmt(dV) + ' / ' + fmt(V) + ' = ' + fmt(p, 2) + ' %', 'V is proportional to r³, so δ(r) = δ(V) / 3 = ' + fmt(p / 3, 2) + ' %'] }; } },
  ],
};

const MORE = {
  si: [
    { id: 's11', lvl: 2, gen: r => { const c = r.pick([['s', 'min', 1 / 60, () => r.pick([180, 360, 420, 540, 900])], ['min', 'h', 1 / 60, () => r.pick([90, 150, 420, 270])], ['h', 'days', 1 / 24, () => r.pick([48, 72, 120])], ['h', 'min', 60, () => r.pick([2, 3, 1.5, 2.5])], ['dag', 'g', 10, () => r.pick([29, 45, 12, 7])], ['g', 'dag', 0.1, () => r.pick([60, 250, 35])], ['t', 'kg', 1000, () => r.pick([5, 2.5, 0.8])], ['kg', 'dag', 100, () => r.pick([2, 1.5, 0.3])], ['mm', 'cm', 0.1, () => r.pick([530, 85, 12])], ['cm', 'm', 0.01, () => r.pick([156, 48, 230])], ['m', 'km', 0.001, () => r.pick([4500, 850, 12500])], ['dm', 'cm', 10, () => r.pick([9, 4.5, 12])]]); const x = c[3]();
      return { t: 'num', q: 'Convert ' + fmt(x) + ' ' + c[0] + ' to ' + c[1] + '.', a: x * c[2], unit: c[1], given: [fmt(x) + ' ' + c[0]], find: c[1], steps: ['Worksheet: 1 day = 24 h, 1 h = 60 min = 3600 s, 1 t = 1000 kg, 1 kg = 100 dag = 1000 g, 1 m = 10 dm = 100 cm = 1000 mm', fmt(x) + ' ' + c[0] + ' = ' + fmt(x * c[2], 4) + ' ' + c[1]] }; } },
    { id: 's12', lvl: 4, gen: r => { const d = r.pick([1, 2, 3, 5]); return { t: 'num', q: 'How many seconds are ' + d + ' ' + (d === 1 ? 'day' : d === 2 ? 'days' : 'days') + '? Write the result to two figures.', a: d2(d * 86400), unit: 's', tol: 0.01, given: [d + ' days'], find: 't [s]', steps: ['1 day = 24 h = 86 400 s', d + ' · 86 400 s = ' + fmt(d * 86400) + ' s ≈ ' + sci(d2(d * 86400), 2) + ' s'] }; } },
  ],
  hitrost: [
    { id: 'h9', lvl: 2, gen: r => { const vk = r.pick([130, 90, 50, 72, 36, 18]); return { t: 'num', q: 'On the motorway the speed limit is ' + vk + ' km/h. How much is that in m/s (to two figures)?', a: vk / 3.6, unit: 'm/s', tol: 0.02, given: [F('v = ' + vk + ' [km/h]')], find: F('v [m/s]'), steps: ['km/h → m/s: divide by 3.6', vk + ' : 3.6 = ' + n2(vk / 3.6, 'm/s')] }; } },
    { id: 'h10', lvl: 4, gen: r => { const v = r.pick([54, 72, 90]), L1 = r.pick([100, 120, 150]), L2 = r.pick([150, 200, 240]); const vr = 2 * v / 3.6;
      return { t: 'num', q: 'Two trains run on parallel tracks towards each other, both at ' + v + ' km/h. The first is ' + L1 + ' m long, the second ' + L2 + ' m. How long does the second train take to pass the driver of the first?', a: L2 / vr, unit: 's', tol: 0.03, given: [F('v = ' + v + ' [km/h] = ' + fmt(v / 3.6, 2) + ' [m/s]'), F('l_2 = ' + L2 + ' [m]')], find: F('t'), steps: ['Relative to the driver, the second train moves at ' + F('v_r = 2 * v = ' + fmt(vr, 2) + ' [m/s]'), 'The whole second train has to pass him: ' + F('t = {l_2|v_r} = ' + fmt(L2 / vr, 2) + ' [s]')] }; } },
    { id: 'h11', lvl: 4, gen: r => { const x1 = r.pick([40, 50, 60, 75]), t1 = r.pick([10, 12, 15]), x2 = r.pick([20, 30, 45]), t2 = r.pick([4, 5, 6]);
      return { t: 'num', q: 'A cyclist covers ' + x1 + ' m in ' + t1 + ' s, the next ' + x2 + ' m in ' + fmt(t2) + '.0 s. What is the average velocity over the whole distance?', a: (x1 + x2) / (t1 + t2), unit: 'm/s', tol: 0.02, given: [F('x_1 = ' + x1 + ' [m]'), F('t_1 = ' + t1 + ' [s]'), F('x_2 = ' + x2 + ' [m]'), F('t_2 = ' + t2 + ' [s]')], find: F('v̄'), steps: [F('v̄ = {x_c|t_c} = {' + x1 + ' [m] + ' + x2 + ' [m]|' + t1 + ' [s] + ' + t2 + ' [s]}'), '= ' + n2((x1 + x2) / (t1 + t2), 'm/s') + ' (not the average of the two velocities, because the times are not equal)'] }; } },
    { id: 'h12', lvl: 3, gen: r => { const vk = r.pick([40, 60, 80, 100, 120, 140]); return { t: 'num', q: 'Lab 2: the safety distance (SD) is the distance covered in 2.0 s. What is the SD at ' + vk + ' km/h?', a: vk / 3.6 * 2, unit: 'm', tol: 0.02, given: [F('v = ' + vk + ' [km/h] = ' + fmt(vk / 3.6, 2) + ' [m/s]'), F('t = 2.0 [s]')], find: 'SD', steps: ['SD = v · t', 'SD = ' + fmt(vk / 3.6, 2) + ' m/s · 2.0 s = ' + n2(vk / 1.8, 'm'), 'A rule of thumb without converting: SD [m] ≈ v [km/h] : 2 (more precisely : 1.8)'] }; } },
  ],
  premo: [
    { id: 'r8', lvl: 4, gen: r => { const fl = r.shuffle([0, 1, 2, 3, 4]).slice(0, 4); const h = 2.5; const y = fl.map(f => f * h); const dis = Math.abs(y[1] - y[0]) + Math.abs(y[2] - y[1]) + Math.abs(y[3] - y[2]); const ask = r.next() < 0.5; const nm = f => f === 0 ? 'the ground floor' : 'floor ' + f;
      return { t: 'num', q: 'A resident takes the lift: ' + fl.map(nm).join(' → ') + '. Floors are 2.5 m high. ' + (ask ? 'What is the total <b>displacement</b> (with sign, up is +)?' : 'What is the total <b>distance</b>?'), a: ask ? y[3] - y[0] : dis, unit: 'm', tol: 0, abs: 0.01, given: fl.map((f, i) => F('y_' + (i + 1) + ' = ' + fmt(f * h) + ' [m]')), find: ask ? F('Δy') : F('s'), steps: ask ? [F('Δy = y_4 - y_1 = ' + fmt(y[3]) + ' - ' + fmt(y[0]) + ' = ' + fmt(y[3] - y[0]) + ' [m]')] : ['The distance is the sum of the sizes of the displacements:', 's = ' + [1, 2, 3].map(i => fmt(Math.abs(y[i] - y[i - 1]))).join(' + ') + ' = ' + fmt(dis) + ' m'] }; } },
  ],
  pospesek: [
    { id: 'o6', lvl: 4, gen: r => { const v0 = r.pick([18, 30, 36, 54]), dv = r.pick([4, 9, 18, 36]), t = r.pick([5, 10, 20]); const a = dv / 3.6 / t;
      return { t: 'num', q: 'A moped rider\'s velocity in ' + t + ' s increases from ' + v0 + ' km/h to ' + (v0 + dv) + ' km/h. What is the acceleration?', a, unit: 'm/s²', tol: 0.03, given: [F('Δv = ' + dv + ' [km/h] = ' + fmt(dv / 3.6, 2) + ' [m/s]'), F('Δt = ' + t + ' [s]')], find: F('a'), steps: [F('a = {Δv|Δt}'), F('a = {' + fmt(dv / 3.6, 2) + ' [m/s]|' + t + ' [s]} = ') + n2(a, 'm/s²')] }; } },
  ],
  pospeseno: [
    { id: 'q10', lvl: 4, gen: r => { const dv = r.pick([2.5, 5]), dt = 20, T = 60, vk = r.pick([54, 72, 90]); const a = dv / dt, v0 = vk / 3.6 - a * T;
      return { t: 'num', q: 'A motorcyclist moves with uniform acceleration: every ' + dt + ' s his velocity increases by ' + fmt(dv) + ' m/s. After one minute he has ' + vk + ' km/h. What was the initial velocity?', a: v0, unit: 'm/s', tol: 0.03, abs: 0.05, given: [F('a = {' + fmt(dv) + ' [m/s]|' + dt + ' [s]} = ' + fmt(a, 3) + ' [m/s²]'), F('t = 60 [s]'), F('v = ' + vk + ' [km/h] = ' + fmt(vk / 3.6, 2) + ' [m/s]')], find: F('v_0'), steps: [F('v = v_0 + a * t → v_0 = v - a * t'), F('v_0 = ' + fmt(vk / 3.6, 2) + ' - ' + fmt(a, 3) + ' * 60 = ' + fmt(v0, 2) + ' [m/s]')] }; } },
    { id: 'q11', lvl: 5, gen: r => { const a = r.pick([1, 1.5, 2]), v1 = r.pick([36, 54, 72]), v2 = v1 * 2; const s = ((v2 / 3.6) ** 2 - (v1 / 3.6) ** 2) / (2 * a); const ask = r.next() < 0.5;
      return { t: 'num', q: 'A motorcyclist accelerates at ' + fmt(a) + ' m/s². He passes the first flying finish at ' + v1 + ' km/h and the second at ' + v2 + ' km/h. ' + (ask ? 'How long does he need from the first to the second finish?' : 'What is the distance between the finishes?'), a: ask ? (v2 - v1) / 3.6 / a : s, unit: ask ? 's' : 'm', tol: 0.03, given: [F('v_1 = ' + fmt(v1 / 3.6, 2) + ' [m/s]'), F('v_2 = ' + fmt(v2 / 3.6, 2) + ' [m/s]'), F('a = ' + fmt(a) + ' [m/s²]')], find: ask ? F('t') : F('s'), steps: ask ? [F('t = {v_2 - v_1|a}'), F('t = {' + fmt(v2 / 3.6, 2) + ' - ' + fmt(v1 / 3.6, 2) + '|' + fmt(a) + '} = ') + n2((v2 - v1) / 3.6 / a, 's')] : [F('v_2^2 = v_1^2 + 2 * a * s → s = {v_2^2 - v_1^2|2 * a}'), 's = ' + n2(s, 'm')] }; } },
  ],
  pojemajoce: [
    { id: 'z8', lvl: 4, gen: r => { const vk = r.pick([72, 90, 100, 108, 120]), s = r.pick([50, 80, 100, 120]); const v = vk / 3.6; const a = v * v / (2 * s);
      return { t: 'num', q: 'A car starts at ' + vk + ' km/h to brake uniformly and stops over a distance of ' + s + ' m. What is the deceleration?', a, unit: 'm/s²', tol: 0.03, given: [F('v_0 = ' + vk + ' [km/h] = ' + fmt(v, 2) + ' [m/s]'), F('s = ' + s + ' [m]'), F('v = 0')], find: F('a'), steps: [F('0 = v_0^2 - 2 * a * s → a = {v_0^2|2 * s}'), F('a = {(' + fmt(v, 2) + ')^2|2 * ' + s + '} = ') + n2(a, 'm/s²')] }; } },
    { id: 'z9', lvl: 3, gen: r => { const v0 = r.pick([20, 25, 30]), dk = r.pick([18, 36]), t = 10; const a = dk / 3.6 / t;
      return { t: 'num', q: 'A train runs at ' + v0 + ' m/s and starts to brake uniformly; in ' + t + ' s its velocity drops by ' + dk + ' km/h. ' + (r.next() < 0.5 ? 'What is the deceleration?' : 'How long after it starts braking does it stop?'), a: 0, unit: '', tol: 0.03, _f: { a, v0 } }; } },
  ],
};

(() => { const t = MORE.pojemajoce.find(x => x.id === 'z9'); const g = t.gen; t.gen = r => { const q = g(r); const { a, v0 } = q._f; delete q._f;
  if (/pojemek/.test(q.q)) Object.assign(q, { a, unit: 'm/s²', given: [F('Δv = ' + fmt(a * 10 * 3.6) + ' [km/h] = ' + fmt(a * 10, 2) + ' [m/s]'), F('Δt = 10 [s]')], find: F('a'), steps: [F('a = {Δv|Δt} = ') + n2(a, 'm/s²')] });
  else Object.assign(q, { a: v0 / a, unit: 's', given: [F('v_0 = ' + v0 + ' [m/s]'), F('a = ' + fmt(a, 2) + ' [m/s²]'), F('v = 0')], find: F('t_u'), steps: [F('a = {Δv|Δt} = ') + n2(a, 'm/s²'), F('0 = v_0 - a * t_u → t_u = {v_0|a} = ') + n2(v0 / a, 's')] });
  return q; }; })();

(() => {
  const at = id => LESSONS.findIndex(l => l.id === id) + 1;
  LESSONS.splice(at('predpone'), 0, L_PRETVORBE);
  LESSONS.splice(at('povprecje'), 0, L_RACUN);
  LESSONS.forEach((l, i) => { l.n = String(i + 1).padStart(2, '0'); });
  Object.entries(MORE).forEach(([id, list]) => { const L = LESSONS.find(l => l.id === id); if (L) L.tasks.push(...list); });
  LESSONS.forEach(l => { LESSON[l.id] = l; });
})();

const pres = (x, u) => n2(x, u);
const PAPER = [
  { id: 'pl1', lid: 'hitrost', lvl: 3, title: 'A car on the motorway', src: 'Notes, Velocity (Notes 11)', gen: r => { const vk = r.pick([72, 90, 108, 126]), tm = r.pick([5.0, 7.0, 8.0, 12]), xk = r.pick([30, 50, 60, 80]); const v = vk / 3.6;
    return { text: 'A car drives along a road at a constant velocity of ' + vk + ' km/h.', parts: [
      { l: 'a', q: 'What distance does it cover in ' + dd(tm) + ' minute?', a: v * tm * 60, unit: 'm', sol: ['v = ' + vk + ' km/h = ' + fmt(v, 3) + ' m/s; t = ' + dd(tm) + ' min = ' + fmt(tm * 60) + ' s', 'x = v · t = ' + fmt(v, 3) + ' m/s · ' + fmt(tm * 60) + ' s = ' + fmt(v * tm * 60, 1) + ' m = ' + pres(v * tm * 60, 'm')] },
      { l: 'b', q: 'How long does it need for a ' + xk + ' km long trip?', a: xk * 1000 / v, unit: 's', sol: ['x = ' + xk + ' km = ' + xk + '·10³ m', 't = x / v = ' + xk + '·10³ m / ' + fmt(v, 3) + ' m/s = ' + pres(xk * 1000 / v, 's') + ' = ' + n2(xk * 1000 / v / 60, 'min')] },
      { l: 'c', q: 'What is the safety distance that matches the distance covered in 2.0 s?', a: v * 2, unit: 'm', sol: ['x = v · t = ' + fmt(v, 3) + ' m/s · 2.0 s = ' + pres(v * 2, 'm')] },
    ] }; } },
  { id: 'pl2', lid: 'hitrost', lvl: 4, title: 'Average velocity on two sections', src: 'Textbook, examples 5 and 6; notes, tasks 1 to 3', gen: r => { const x1 = r.pick([30, 40, 60, 120]), v1 = r.pick([40, 60, 80]), x2 = r.pick([30, 60, 90, 200]), v2 = r.pick([30, 50, 100]); const t1 = x1 / v1, t2 = x2 / v2; const vb = (x1 + x2) / (t1 + t2);
    return { text: 'A bike race has two stages. The first stage, ' + x1 + ' km long, the cyclist rides at an average velocity of ' + v1 + ' km/h, the second, ' + x2 + ' km long, at an average velocity of ' + v2 + ' km/h.', parts: [
      { l: 'a', q: 'How long does each stage take?', a: t1, a2: t2, unit: 'h', sol: ['t₁ = x₁ / v₁ = ' + x1 + ' km / ' + v1 + ' km/h = ' + n2(t1, 'h'), 't₂ = x₂ / v₂ = ' + x2 + ' km / ' + v2 + ' km/h = ' + n2(t2, 'h')] },
      { l: 'b', q: 'What is the average velocity over the whole race?', a: vb, unit: 'km/h', sol: ['v̄ = x<sub>c</sub> / t<sub>c</sub> = (' + x1 + ' + ' + x2 + ') km / (' + fmt(t1, 3) + ' + ' + fmt(t2, 3) + ') h = ' + n2(vb, 'km/h'), 'It is not (v₁ + v₂)/2 = ' + fmt((v1 + v2) / 2) + ' km/h, because the times of the stages are not equal.'] },
      { l: 'c', q: 'Also write the average velocity in m/s.', a: vb / 3.6, unit: 'm/s', sol: [n2(vb, 'km/h') + ' : 3.6 = ' + n2(vb / 3.6, 'm/s')] },
    ] }; } },
  { id: 'pl3', lid: 'premo', lvl: 3, title: 'A lift in a block of flats', src: 'Textbook, example 2', gen: r => { const fl = [r.pick([1, 2]), 0, r.pick([3, 4]), r.pick([2, 3])]; if (fl[3] === fl[2]) fl[3] = fl[2] - 1; const h = 2.5; const y = fl.map(f => f * h); const dys = [1, 2, 3].map(i => y[i] - y[i - 1]); const nm = f => f === 0 ? 'the ground floor' : 'floor ' + f;
    const gen2 = f => f === 0 ? 'the ground floor' : 'floor ' + f;
    return { text: 'A resident takes the lift from ' + gen2(fl[0]) + ' to ' + nm(fl[1]) + ', then to ' + nm(fl[2]) + ' and finally to ' + nm(fl[3]) + '. Floors are 2.5 m high, the positive direction is up and the origin is at the ground floor.', parts: [
      { l: 'a', q: 'Write the coordinates y₁ to y₄ and all three displacements.', a: dys[0], a2: dys[1], a3: dys[2], unit: 'm', sol: ['y₁ = ' + fmt(y[0]) + ' m, y₂ = ' + fmt(y[1]) + ' m, y₃ = ' + fmt(y[2]) + ' m, y₄ = ' + fmt(y[3]) + ' m', 'Δy₁ = ' + fmt(dys[0]) + ' m, Δy₂ = ' + fmt(dys[1]) + ' m, Δy₃ = ' + fmt(dys[2]) + ' m'] },
      { l: 'b', q: 'What is the total displacement?', a: y[3] - y[0], unit: 'm', sol: ['Δy = y₄ − y₁ = ' + fmt(y[3]) + ' m − ' + fmt(y[0]) + ' m = ' + fmt(y[3] - y[0]) + ' m'] },
      { l: 'c', q: 'What distance does the lift cover?', a: dys.reduce((s, d) => s + Math.abs(d), 0), unit: 'm', sol: ['s = |Δy₁| + |Δy₂| + |Δy₃| = ' + dys.map(d => fmt(Math.abs(d))).join(' + ') + ' = ' + fmt(dys.reduce((s, d) => s + Math.abs(d), 0)) + ' m'] },
    ] }; } },
  { id: 'pl4', lid: 'pospesek', lvl: 3, title: 'A cyclist and a moped rider', src: 'Textbook, task 4 (p. 47)', gen: r => { const vk = r.pick([15, 18, 20]), vm = r.pick([30, 36, 40]), dk = r.pick([4, 6]), dm = r.pick([4, 6, 8]), t = 10; const ak = dk / 3.6 / t, am = dm / 3.6 / t;
    return { text: 'A cyclist and a moped rider ride one behind the other in the same direction, the cyclist at ' + vk + ' km/h, the moped rider at ' + vm + ' km/h. They start accelerating at the same time. After ' + t + ' s the cyclist has ' + (vk + dk) + ' km/h and the moped rider ' + (vm + dm) + ' km/h.', parts: [
      { l: 'a', q: 'What is the cyclist\'s acceleration?', a: ak, unit: 'm/s²', sol: ['Δv = ' + dk + ' km/h = ' + fmt(dk / 3.6, 3) + ' m/s', 'a = Δv / Δt = ' + fmt(dk / 3.6, 3) + ' m/s / 10 s = ' + n2(ak, 'm/s²')] },
      { l: 'b', q: 'What is the moped rider\'s acceleration?', a: am, unit: 'm/s²', sol: ['Δv = ' + dm + ' km/h = ' + fmt(dm / 3.6, 3) + ' m/s', 'a = ' + n2(am, 'm/s²')] },
      { l: 'c', q: 'Who has the bigger acceleration? Explain.', a: null, unit: '', text: dk === dm ? 'The accelerations are equal, because both velocities change by the same amount in the same time; the initial velocity does not matter.' : (dm > dk ? 'The moped rider' : 'The cyclist') + ', because his velocity changes more in the same time. The initial velocity does not matter.', sol: [dk === dm ? 'Equal.' : (dm > dk ? 'The moped rider.' : 'The cyclist.') + ' What decides is the change of velocity over time, not the velocity itself.'] },
    ] }; } },
  { id: 'pl5', lid: 'pospeseno', lvl: 4, title: 'A motorcyclist accelerates', src: 'Textbook, example 8', gen: r => { const vk = r.pick([36, 54, 72]), a = r.pick([1.5, 2.0, 2.5]), t = r.pick([8.0, 10, 15]); const v0 = vk / 3.6; const s = v0 * t + a * t * t / 2, v = v0 + a * t;
    return { text: 'A motorcyclist riding at ' + vk + ' km/h starts to accelerate with a constant acceleration of ' + dd(a) + ' m/s².', parts: [
      { l: 'a', q: 'What distance does he cover while accelerating for ' + dd(t) + ' s?', a: s, unit: 'm', sol: ['v₀ = ' + vk + ' km/h = ' + fmt(v0, 3) + ' m/s', 's = v₀t + at²/2 = ' + fmt(v0, 3) + ' · ' + fmt(t) + ' + ' + fmt(a) + ' · ' + fmt(t) + '²/2 = ' + fmt(v0 * t, 1) + ' m + ' + fmt(a * t * t / 2, 1) + ' m = ' + pres(s, 'm')] },
      { l: 'b', q: 'What is his final velocity?', a: v, unit: 'm/s', sol: ['v = v₀ + at = ' + fmt(v0, 3) + ' + ' + fmt(a) + ' · ' + fmt(t) + ' = ' + n2(v, 'm/s')] },
      { l: 'c', q: 'What is the average velocity? Calculate it in two ways.', a: s / t, unit: 'm/s', sol: ['v̄ = (v₀ + v)/2 = (' + fmt(v0, 3) + ' + ' + fmt(v, 3) + ')/2 = ' + n2((v0 + v) / 2, 'm/s'), 'v̄ = s/t = ' + fmt(s, 1) + ' m / ' + fmt(t) + ' s = ' + n2(s / t, 'm/s')] },
    ] }; } },
  { id: 'pl6', lid: 'pojemajoce', lvl: 4, title: 'A braking car', src: 'Textbook, example 9 and task 13', gen: r => { const vk = r.pick([54, 72, 90, 108]), a = r.pick([2.0, 4.0, 5.0, 6.0]); const v = vk / 3.6; const s = v * v / (2 * a), t = v / a;
    return { text: 'At a velocity of ' + vk + ' km/h a car starts to brake with a constant deceleration of ' + dd(a) + ' m/s².', parts: [
      { l: 'a', q: 'What distance does it cover until it stops?', a: s, unit: 'm', sol: ['v₀ = ' + vk + ' km/h = ' + fmt(v, 3) + ' m/s, v = 0', '0 = v₀² − 2as → s = v₀²/(2a) = (' + fmt(v, 3) + ' m/s)² / (2 · ' + fmt(a) + ' m/s²) = ' + pres(s, 'm')] },
      { l: 'b', q: 'How long does it take to stop?', a: t, unit: 's', sol: ['0 = v₀ − at → t = v₀/a = ' + fmt(v, 3) + ' / ' + fmt(a) + ' = ' + n2(t, 's')] },
      { l: 'c', q: 'Draw the v(t) graph for the braking (label the axes with units and mark both points).', a: null, unit: '', graph: true, text: 'A line from (0 s; ' + fmt(v, 3) + ' m/s) to (' + fmt(t, 3) + ' s; 0 m/s), falling; axes t [s] and v [m/s].', sol: ['A falling line from v₀ = ' + n2(v, 'm/s') + ' at t = 0 to v = 0 at t = ' + n2(t, 's') + '. The area under the graph is the braking distance.'] },
    ] }; } },
  { id: 'pl7', lid: 'pojemajoce', lvl: 5, title: 'A train between stations', src: 'Textbook, task 5 (p. 47)', gen: r => { const a1 = r.pick([0.5, 1.0, 2.0]), vk = r.pick([54, 72, 90]), tm = r.pick([2.0, 3.0, 5.0]), sb = r.pick([150, 200, 250]); const v = vk / 3.6; const s1 = v * v / (2 * a1), t1 = v / a1, s2 = v * tm * 60, t2 = tm * 60, a3 = v * v / (2 * sb), t3 = v / a3; const S = s1 + s2 + sb, T = t1 + t2 + t3;
    return { text: 'A train leaves station A with uniform acceleration ' + dd(a1) + ' m/s². When it reaches ' + vk + ' km/h, it runs for ' + dd(tm) + ' min uniformly at that velocity. ' + sb + ' m before station B it starts to brake uniformly and stops at station B.', parts: [
      { l: 'a', q: 'What is the distance while accelerating and how long does it take?', a: s1, a2: t1, unit: 'm', sol: ['v = ' + vk + ' km/h = ' + fmt(v, 3) + ' m/s', 's₁ = v²/(2a) = ' + pres(s1, 'm'), 't₁ = v/a = ' + n2(t1, 's')] },
      { l: 'b', q: 'What is the distance between the stations?', a: S, unit: 'm', sol: ['s₂ = v · t₂ = ' + fmt(v, 3) + ' m/s · ' + fmt(t2) + ' s = ' + pres(s2, 'm'), 's = s₁ + s₂ + s₃ = ' + fmt(s1, 1) + ' + ' + fmt(s2, 1) + ' + ' + sb + ' = ' + pres(S, 'm')] },
      { l: 'c', q: 'How long does the whole trip take?', a: T, unit: 's', sol: ['Braking: a₃ = v²/(2s₃) = ' + fmt(a3, 3) + ' m/s², t₃ = v/a₃ = 2s₃/v = ' + n2(t3, 's'), 't = t₁ + t₂ + t₃ = ' + pres(T, 's') + ' = ' + n2(T / 60, 'min')] },
    ] }; } },
  { id: 'pl8', lid: 'pospeseno', lvl: 5, title: 'A bus between stops', src: 'Textbook, task 7 (p. 47)', gen: r => { const L = r.pick([800, 1000, 1200]), vk = r.pick([50, 54, 60]), a = r.pick([1.0, 1.5]); const v = vk / 3.6; const sa = v * v / (2 * a), ta = v / a; const sm = L - 2 * sa, tm = sm / v; const T = 2 * ta + tm;
    return { text: 'Two city bus stops are ' + fmt(L) + ' m apart. The bus may not exceed a velocity of ' + vk + ' km/h and an acceleration or deceleration of ' + dd(a) + ' m/s². Find the shortest travel time.', parts: [
      { l: 'a', q: 'How much time and distance does it need to accelerate to the maximum velocity?', a: ta, a2: sa, unit: 's', sol: ['v = ' + vk + ' km/h = ' + fmt(v, 3) + ' m/s', 't₁ = v/a = ' + n2(ta, 's'), 's₁ = v²/(2a) = ' + n2(sa, 'm')] },
      { l: 'b', q: 'What distance does it cover at constant velocity?', a: sm, unit: 'm', sol: ['Braking takes as long as accelerating: s₃ = s₁', 's₂ = ' + fmt(L) + ' m − 2 · ' + fmt(sa, 1) + ' m = ' + pres(sm, 'm')] },
      { l: 'c', q: 'What is the shortest travel time?', a: T, unit: 's', sol: ['t₂ = s₂ / v = ' + n2(tm, 's'), 't = 2t₁ + t₂ = ' + pres(T, 's')] },
    ] }; } },
  { id: 'pl9', lid: 'povprecje', lvl: 3, title: 'Timing five times', src: 'Textbook, 1.3 task 1', gen: r => { const base = r.int(45, 60); const xs = r.shuffle([base, base + 2, base - 1, base + 2, base + 3].map(x => x + r.pick([0, 0, 1, -1]))); const n = xs.length; const m = xs.reduce((s, x) => s + x, 0) / n; const devs = xs.map(x => Math.abs(x - m)).sort((a, b) => a - b); const k = Math.round(n / 3); const dx = devs[n - 1 - k]; const rel = dx / m;
    return { text: 'We time an event five times and get these time intervals: ' + xs.map(x => x + ' s').join(', ') + '.', parts: [
      { l: 'a', q: 'Calculate the mean value of the time interval.', a: m, unit: 's', sol: ['t̄ = (' + xs.join(' + ') + ') s / 5 = ' + fmt(m, 2) + ' s'] },
      { l: 'b', q: 'Estimate the absolute error (cross out the n/3 measurements furthest away, so that you keep two thirds).', a: dx, unit: 's', sol: ['Odmiki: ' + xs.map(x => fmt(Math.abs(x - m), 2)).join('; ') + ' s', 'We cross out ' + k + ' largest deviations, the largest remaining: Δt = ' + fmt(dx, 2) + ' s'] },
      { l: 'c', q: 'Calculate the relative error and write the result with the absolute and with the relative error.', a: rel * 100, unit: '%', sol: ['δ = Δt / t̄ = ' + fmt(dx, 2) + ' / ' + fmt(m, 2) + ' = ' + fmt(rel, 3) + ' = ' + n2(rel * 100, '%'), 't = (' + fmt(m, 1) + ' ± ' + fmt(dx, 1) + ') s = ' + fmt(m, 1) + ' s · (1 ± ' + fmt(d2(rel), 3) + ')'] },
    ] }; } },
  { id: 'pl10', lid: 'racun', lvl: 4, title: 'Error of an area and of a quotient', src: 'Textbook, 1.3 tasks 2 and 3', gen: r => { const a = r.step(1.5, 3.5, 0.1), b = r.step(1.2, 2.8, 0.1), da = 0.1, db = 0.1; const S = a * b, del = da / a + db / b, Q = a / b;
    return { text: 'Two lengths are measured with an error: a = (' + fmt(a) + ' ± 0.1) m and b = (' + fmt(b) + ' ± 0.1) m.', parts: [
      { l: 'a', q: 'Calculate the product a · b and its relative error.', a: S, a2: del * 100, unit: 'm²', sol: ['a · b = ' + fmt(S, 4) + ' m²', 'δ = Δa/a + Δb/b = 0.1/' + fmt(a) + ' + 0.1/' + fmt(b) + ' = ' + fmt(del, 3) + ' = ' + n2(del * 100, '%')] },
      { l: 'b', q: 'Write the product with its absolute error.', a: S * del, unit: 'm²', sol: ['ΔS = δ · S = ' + fmt(del, 3) + ' · ' + fmt(S, 3) + ' m² = ' + n2(S * del, 'm²'), 'S = (' + fmt(rnd(S, -Math.floor(Math.log10(sig(S * del, 1)))), 4) + ' ± ' + fmt(sig(S * del, 1), 4) + ') m²'] },
      { l: 'c', q: 'Calculate the quotient a : b and its absolute error.', a: Q, a2: Q * del, unit: '', sol: ['a : b = ' + fmt(Q, 3) + ' (no unit)', 'The relative error is the same as for the product: ' + fmt(del, 3), 'Δ = ' + fmt(del, 3) + ' · ' + fmt(Q, 3) + ' = ' + n2(Q * del)] },
    ] }; } },
  { id: 'pl11', lid: 'pretvorbe', lvl: 3, title: 'Conversions from the worksheet', src: 'Worksheet: converting base and compound quantities; textbook, 1.2 tasks', gen: r => { const t = r.pick([360, 420, 540]), A = r.pick([24, 15, 0.5]), V = r.pick([26, 350, 9]), rho = r.pick([0.8, 1.2, 7.8]);
    return { text: 'Convert, and where needed write the results as a power of ten.', parts: [
      { l: 'a', q: fmt(t) + ' s to minutes and hours.', a: t / 60, a2: t / 3600, unit: 'min', sol: [fmt(t) + ' s = ' + fmt(t / 60) + ' min = ' + n2(t / 3600, 'h')] },
      { l: 'b', q: fmt(A) + ' m² to dm² and cm².', a: A * 100, a2: A * 1e4, unit: 'dm²', sol: [fmt(A) + ' m² = ' + fmt(A * 100) + ' dm² = ' + fmt(A * 1e4) + ' cm²'] },
      { l: 'c', q: fmt(V) + (V === 9 ? ' l to m³.' : ' cm³ to mm³ and dm³.'), a: V === 9 ? 9e-3 : V * 1000, a2: V === 9 ? null : V / 1000, unit: V === 9 ? 'm³' : 'mm³', sol: [V === 9 ? '9 l = 9 dm³ = 9·10⁻³ m³' : fmt(V) + ' cm³ = ' + fmt(V * 1000) + ' mm³ = ' + fmt(V / 1000, 4) + ' dm³'] },
      { l: 'd', q: 'Write the density ' + fmt(rho) + ' g/cm³ in kg/m³.', a: rho * 1000, unit: 'kg/m³', sol: [fmt(rho) + ' g/cm³ = ' + fmt(rho) + ' kg/dm³ = ' + fmt(rho * 1000) + ' kg/m³ = ' + sci(rho * 1000, 2) + ' kg/m³'] },
    ] }; } },
  { id: 'pl12', lid: 'vaja', lvl: 4, title: 'Thickness of a sheet (lab 1)', src: 'Lab 1: measuring the thickness of a sheet', gen: r => { const d1 = r.step(0.090, 0.110, 0.001); const ns = [15, 30, 45, 60]; const ds = ns.map(n => rnd(n * d1 * (1 + (r.next() - 0.5) * 0.12), 2)); const each = ds.map((d, i) => d / ns[i]); const m = each.reduce((s, x) => s + x, 0) / 4;
    return { text: 'With a vernier caliper you measure the thickness of stacks of paper: ' + ns.map((n, i) => n + ' sheets → ' + fmt(ds[i]) + ' mm').join('; ') + '.', parts: [
      { l: 'a', q: 'Calculate the thickness of one sheet for each stack and the average.', a: m, unit: 'mm', sol: [each.map((x, i) => 'd' + (i + 1) + ' = ' + fmt(ds[i]) + '/' + ns[i] + ' = ' + fmt(x, 3) + ' mm').join('; '), 'd̄ = ' + fmt(m, 3) + ' mm'] },
      { l: 'b', q: 'Write the relation between the thickness of the stack d and the number of sheets n as an equation. What does the slope of the graph d(n) represent?', a: null, unit: '', text: 'd = k · n, k = d̄ = ' + fmt(m, 3) + ' mm; the slope is the thickness of one sheet.', sol: ['d = k · n, k ≈ ' + fmt(m, 3) + ' mm (slope = thickness of one sheet)'] },
      { l: 'c', q: 'Calculate the thickness of 500 sheets.', a: 500 * m, unit: 'mm', sol: ['d = k · n = ' + fmt(m, 3) + ' mm · 500 = ' + n2(500 * m, 'mm')] },
    ] }; } },
  { id: 'pl13', lid: 'grafi', lvl: 4, title: 'A v(t) graph and its slope', src: 'Textbook, 1.2 example 2', gen: r => { const k = r.pick([1.5, 2.0, 2.5]); const ts = [0, 2, 4, 6, 8, 10]; const vs = ts.map(t => rnd(k * t + (t ? (r.next() - 0.5) * 0.8 : 0), 1));
    return { text: 'For some motion we measure the velocity every two seconds: ' + ts.map((t, i) => 't = ' + t + ' s → v = ' + fmt(vs[i]) + ' m/s').join('; ') + '.', parts: [
      { l: 'a', q: 'Draw the v(t) graph on the grid (axes with labels and units, points, a line that best fits the points).', a: null, unit: '', graph: true, text: 'A rising line through the origin, axes t [s] and v [m/s].', sol: ['The points lie roughly on a line through the origin.'] },
      { l: 'b', q: 'Calculate the slope (slope coefficient) from two points on the line.', a: k, unit: 'm/s²', sol: ['k = Δv / Δt, e.g. between t = 0 s and t = 10 s: ≈ ' + n2(k, 'm/s²')] },
      { l: 'c', q: 'Which physical quantity does the slope represent?', a: null, unit: '', text: 'Acceleration (unit m/s²).', sol: ['Acceleration a.'] },
    ] }; } },
];
const PAPER_BY = Object.fromEntries(PAPER.map(p => [p.id, p]));
