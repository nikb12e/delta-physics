/* Delta Physics: the app (views, sessions, interactive figures, sound, local progress). */
(function () {
'use strict';/*@@MODULES@@*/

const VERSIONS = [
  { v: '1.12-en', d: '2026-12-07', t: 'Open source English edition', c: [
    ['n', 'The whole app in English: explanations, 132 task generators, interactive figures, Dot and every E12 tool.'],
    ['n', 'Bring your own key: E12 runs straight from the browser on your OpenRouter key, which never leaves this browser.'],
    ['i', 'No account needed. Progress and your task bank are stored locally in this browser.'],
    ['i', 'Decimal point instead of decimal comma everywhere, including the physics keyboard.'] ] },
  { v: '1.12', d: '2026-12-06', t: 'Calculator on the phone', c: [
    ['p', 'Working with the calculator: a long line was not fully visible. Every line is now a field that grows with the text, so the whole working is visible.'],
    ['i', 'On the phone, symbols and units are in two rows (14 at once instead of 8), and the right edge hints that there are more.'],
    ['i', 'When the keyboard is open, the instructions hide and the task text collapses, leaving more room for the working.'],
    ['p', 'The Enter key on Android now opens a new line instead of breaking the working.'],
  ] },
  { v: '1.11', d: '2026-12-06', t: 'Phone first', c: [
    ['p', 'The »What\'s new« window was taller than the screen on phones, so the Great button could not be reached. The list now scrolls inside the window and the All and Great buttons are always visible.'],
    ['p', 'In tasks, the Check button no longer overflows on narrow screens: Hint, Help and Working are compact icon buttons on phones.'],
    ['i', 'When you type (Working, Dot, rearranging equations), the screen follows the keyboard, so the symbol row and buttons stay above it.'],
    ['i', 'The menu slides away when you scroll down and comes back when you scroll up. On sub pages (station, Versions) it is hidden and the bottom buttons have a backdrop.'],
    ['i', 'On short screens a smaller menu and a more compact response after an answer; input fields are 16 px, so the iPhone does not zoom the page.'],
    ['i', 'Bigger touch targets for switches and Open buttons; the Working header is no longer cut off.'],
  ] },
  { v: '1.10', d: '2026-12-06', t: 'Talking with Dot, Working, rearranging equations', c: [
    ['n', 'Talking with Dot: you speak, Dot listens all the time, answers by voice and at the same time draws graphs, equations, derivations and motion. You can interrupt her by voice; she does not hear herself (echo is filtered out by loudness and by text).'],
    ['n', 'Dot\'s answers are visual: real fractions and roots as in the textbook, graphs with area and slope, motion animations, step by step derivations, unit conversions.'],
    ['n', 'Working with the calculator: you write the working line by line, the calculator evaluates every line as you go (with units too, e.g. 72 km/h) and warns about calculation errors; E12 strictly checks every step.'],
    ['n', 'Rearranging equations: 37 exercises from v = Δx/Δt to the safety distance; operations on both sides, every line is checked as you go, and at the end you put in the numbers.'],
    ['p', 'Numerical answers are no longer too strict: a result rounded to as many figures as you write also counts. When you are very close, E12 judges whether the difference is just rounding of intermediate results.'],
  ] },
  { v: '1.9.2', d: '2026-12-06', t: 'Oral exam, rebuilt', c: [
    ['p', 'Dot no longer listens to herself: the microphone is closed while she speaks and thinks. You interrupt her by tapping Dot.'],
    ['p', 'Answers are no longer empty or cut off: the model was using up its limit on reasoning; reasoning is now off, which is also faster.'],
    ['i', 'Questions only about concepts from your notes (she gets the list at the start), correct language, no ambiguous or compound questions.'],
    ['i', 'A shorter pause before Dot answers (0.9 s instead of 1.2 s).'],
    ['p', 'Writing tasks: fixed empty model answers that caused »E12 did not write a task«.'],
  ] },
  { v: '1.9.1', d: '2026-12-06', t: 'Simpler and more reliable', c: [
    ['i', 'Practice is simpler: Drill, Practice test, Mistakes and On paper; the rest is under More.'],
    ['i', 'Dot is a button at the top right and no longer floats over the content and the menu. There are no extra buttons on the Path.'],
    ['p', 'Oral exam and hints: because of a too small length limit Dot sometimes returned an empty or cut off answer.'],
    ['p', 'Writing tasks: E12 often reported an error because the model wrote an invalid answer (line breaks, quotes in the text, calculations instead of numbers). This is now fixed automatically.'],
    ['i', 'The shared bank already has dozens of checked tasks of all kinds, so Drill starts right away.'],
  ] },
  { v: '1.9', d: '2026-12-06', t: 'Writing in front of you and tips while you wait', c: [
    ['n', 'The practice test is built live: six tasks (theory, conversions, calculation, graph, unneeded data, challenge) appear as E12 writes them and checks them by calculation. The graph task has a real graph.'],
    ['n', 'During every wait (test, new task, photo grading) a While you wait card: tips, common mistakes, fun facts and quick challenges prepared by E12 on the fly, and definitions from your notes before that.'],
    ['i', 'E12 writes the test tasks in parallel, so the test is ready faster.'],
    ['p', 'E12 often reported that it did not write a task: it put calculations into numbers (for example 108/3.6) and the answer was invalid. This is now fixed automatically.'],
  ] },
  { v: '1.8', d: '2026-12-06', t: 'Drill, explanations and Dot everywhere', c: [
    ['n', 'Drill, rebuilt: you choose the kind of practice (conversions, word problems, multi step, rearranging equations, reading graphs, measurement errors, understanding or mixed), the material, the difficulty and the number of tasks.'],
    ['n', 'Task bank: tasks come right away from the bank while E12 writes new ones in parallel. Every checked task is saved; well rated ones are suggested first, bad ones are hidden.'],
    ['n', 'Graph tasks: E12 draws an x(t) or v(t) graph from which you read the slope, the area or the velocity.'],
    ['n', 'Dot explains: after a mistake there is an Explain step by step button; when the same thing repeats or you take a hint, the explanation opens by itself. Then Not clear (differently, simpler), Another method, Similar example, a voice question and reading aloud.'],
    ['n', 'In the material explanations, Not clear and Similar example under every step.'],
    ['n', 'The Dot button on every screen: explain this task, ask, oral exam, live camera, drill, practice test.'],
    ['n', 'Oral exam and drill are now on the Path and in every station.'],
    ['i', 'Desktop layout: a wider grid, Practice in three columns, Notes in two, a permanent Dot panel next to tasks, no on screen keyboard.'],
    ['p', 'E12 practice was removed: it was slow and ended up with no tasks when it failed.'],
  ] },
  { v: '1.7', d: '2026-12-06', t: 'Stops on the path and practice test', c: [
    ['n', 'E12 stops on the Path: between every two stations E12 writes three interesting tasks with real data (ski jumping, Monza, the ISS, a cheetah ...) that connect both stations; at the end of a chapter a Chapter challenge with four harder tasks.'],
    ['n', 'Practice test: E12 writes a test as a teacher would (theory, conversions, graph, unneeded data, challenge; 30 points), a 45 minute timer, you solve on paper and photograph all pages.'],
    ['n', 'Very strict test grading: every missing piece of data, conversion, equation, unit in the substitution, unit and figures in the result, and an unmarked result is its own deduction with a rule and points.'],
    ['n', 'On the photo of the test all errors are circled (up to 16), with points per task and a grade from 1 to 5.'],
  ] },
  { v: '1.6.1', d: '2026-12-06', t: 'E12 fixes', c: [
    ['p', 'Red marks on the photo are now really drawn; a mark that E12 cannot place reliably is not shown.'],
    ['p', 'The live camera returned empty remarks; Dot now comments (for example on a missing unit).'],
    ['i', 'Camera and microphone permission is handled for the whole page.'],
  ] },
  { v: '1.6', d: '2026-12-06', t: 'E12 Intelligence sees, hears and speaks', c: [
    ['n', 'Oral exam by voice: Dot asks aloud (ElevenLabs v4 Turbo), you answer (Scribe v2), you can interrupt her; at the end a strict grade for every answer and a grade from 1 to 5.'],
    ['n', 'Live camera: you solve on paper and E12 watches the sheet; a decision model (Liquid d1.3) decides when it is worth speaking, Dot comments aloud, and you can ask a question by voice.'],
    ['n', 'Red marks: E12 circles every error on your photo (Jev 1.14); a tap takes you to the explanation.'],
    ['n', 'Double check: a decision model independently judges every result; if they disagree, the part says »check«.'],
    ['n', 'Ask Dot (with a photo too), Explain differently under the explanation, Socratic hints in three levels, Why did I miss it with the kind of mistake.'],
    ['n', 'Practice test (30 points, grade 1 to 5, print), tasks from your mistakes, Find the mistake, Photograph a textbook task, lab report review.'],
    ['n', 'Last 10 minutes, readiness per station with a predicted grade, writing profile, Review today (spaced repetition).'],
    ['n', 'Camera with a guide and sharpness check, writing on the screen, Dot reads the solution aloud, a task bank in the background, tasks with unneeded data and in a chosen context.'],
    ['n', 'Access: E12 was open to the admin and approved users; others joined a waiting list and got an email when approved.'],
    ['i', 'Everything through OpenRouter with the cheapest suitable models: Claude Haiku 5.5, DeepSeek v4.1 Flash, Liquid d1.3 Ultra, Jev 1.14, Scribe v2, Eleven v4 Turbo.'],
  ] },
  { v: '1.5', d: '2026-12-06', t: 'On paper and E12 Intelligence', c: [
    ['n', 'On paper tasks: you solve on paper, take a photo, and E12 Intelligence grades every part by the notes standard (data, conversions, equation, substitution with units, result to two figures) and shows errors with a quote and a correction.'],
    ['n', '13 multi part tasks from the textbook, the notes and both labs (lift, stages, a train between stations, a bus, braking with a v(t) graph, errors of a product, thickness of a sheet ...).'],
    ['n', 'E12 writes a new task for any station; every result is checked by calculation before you see it.'],
    ['n', 'E12 practice: five new calculation tasks from your weakest stations.'],
    ['n', 'Two new stations from the textbook and worksheet: Area, volume, density and Calculating with errors.'],
    ['n', '23 new task templates in the textbook style (data to two figures, the safety distance from lab 2, trains, flying finishes, deceleration from the braking distance ...).'],
    ['p', 'The safety distance is now 2.0 s everywhere (traffic law, lab 2); 1 s and 1.5 s also appeared before.'],
    ['p', 'Sheet thicknesses in the lab 1 task were shown rounded to 0 and 0.1 mm; now with three decimals.'],
  ] },
  { v: '1.4.1', d: '2026-12-06', t: 'Nicer notation', c: [
    ['i', 'The scientific notation hint for conversions is now below the task, with the real exponent (4.7·10⁻⁹).'],
    ['p', 'In the end of session review, results in scientific notation are shown with an exponent, not as raw code.'],
    ['p', 'Displacement and distance task: correct wording (what is the distance), a real minus sign for negative positions and no doubled step numbering.'],
  ] },
  { v: '1.4', d: '2026-12-06', t: 'Session result', c: [
    ['n', 'You can end a session at any time with X and get the result of the tasks you solved.'],
    ['n', 'Result: an accuracy ring, time, longest streak, average level, time per task.'],
    ['n', 'A review of all tasks in the session with the correct answer for mistakes and a Fix button for an instant retry.'],
    ['i', 'A meaningful result even when all answers are wrong: a tip, an Explanation button and the weakest station.'],
    ['p', 'The »What\'s new« window should not have been shown to new users.'] ] },
  { v: '1.3', d: '2026-12-06', t: 'Version history', c: [
    ['n', 'A Versions page with a timeline of all updates (Profile → Versions).'],
    ['n', 'The »What\'s new« window is shown once after an update.'],
    ['i', 'The version number in Profile and on the landing page.'] ] },
  { v: '1.2', d: '2026-12-05', t: 'Depth, sound and moments', c: [
    ['n', 'The »Lab« sound: a click, a glass bell that rises with higher velocity, a damped spring on a mistake.'],
    ['n', 'Velocity milestones at 11, 20, 30 and 40 m/s with a full screen scene.'],
    ['n', 'A level up display and a burst of vectors on a correct answer, a counter of correct answers in a row.'],
    ['n', 'A weekly graph on the Path, an icon for every station, a card for the assessment date.'],
    ['i', 'Page transitions in the direction of the menu, a lesson opens with a zoom.'],
    ['i', 'Cards as a stack of sheets, tilt under the mouse, Dot as a little ball with a shadow.'],
    ['i', 'Less text in menus and settings; explanations stay complete.'] ] },
  { v: '1.1.2', d: '2026-12-05', t: 'New landing page', c: [
    ['i', 'A visible XTRSlab logo on the sign in button.'],
    ['n', 'A landing page with a live x(t) graph, a tangent and live values of t, v, x.'] ] },
  { v: '1.1.1', d: '2026-12-05', t: 'Published on fizika.xtrslab.com', c: [
    ['n', 'Hosting on Cloudflare Pages and the domain fizika.xtrslab.com.'],
    ['p', 'Sign in with XTRSlab was not switched on; it became required and progress was saved to the account.'],
    ['p', 'The landing page was shown without styles.'] ] },
  { v: '1.1', d: '2026-12-05', t: 'Vernier caliper', c: [
    ['n', 'The menu as a vernier caliper: a sliding jaw with a vernier scale, spring motion, dragging with a finger.'],
    ['n', 'A physics keyboard with a minus and scientific notation ·10ⁿ.'],
    ['i', 'Dot follows your finger and hops when tapped; a counter of finished stations per chapter.'],
    ['i', 'Own confirmation dialogs instead of the browser ones.'] ] },
  { v: '1.0', d: '2026-12-05', t: 'First version', c: [
    ['n', 'The Path UI language: millimetre paper, ink and one blue vector.'],
    ['n', '15 stations from the notes (Notes 01 to Notes 17) in two chapters.'],
    ['n', 'Step by step explanations with interactive figures, then tasks of levels 1 to 5.'],
    ['n', 'Practice, Notes with formulas, Profile and sign in with XTRSlab ID.'] ] },
];
const APP_VER = VERSIONS[0].v;

const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const GOAL = 300;
const ROOT = () => $('#dz-app');
const STAGE = () => $('#dz-stage');
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function sk(n) { return n === 1 ? '' : n === 2 ? 'a' : n === 3 || n === 4 ? 'e' : ''; }
function plural(n, one, two, few, many) { const m = n % 100; return m === 1 ? one : m === 2 ? two : m === 3 || m === 4 ? few : many; }

const IC = {
  pot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path class="hi" d="M3 20c4 0 5-6 9-6s5-8 9-10"/><circle cx="3" cy="20" r="1.6" fill="currentColor" stroke="none"/><circle cx="21" cy="4" r="1.6" fill="currentColor" stroke="none"/></svg>',
  vadba: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path class="hi" d="M12 12l8-8M16 4h4v4"/></svg>',
  zvezek: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M5 7H3.5M5 12H3.5M5 17H3.5"/><path class="hi" d="M9 9h6M9 13h4"/></svg>',
  profil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle class="hi" cx="12" cy="9" r="3.6"/><path d="M5 20c1.2-3.6 4-5.2 7-5.2s5.8 1.6 7 5.2"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  mix: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 17c3 0 4-10 9-10s6 10 9 10"/><path d="M3 7c3 0 4 10 9 10"/></svg>',
  test: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 9l2 2 4-4M8 16h8"/></svg>',
  fix: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v4h4"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5l12 7-12 7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v4h4"/></svg>',
};

const ICL = {
  kolicine: '<path d="M3 17h18M5 17v-4M9 17v-6M13 17v-4M17 17v-8M21 17v-4"/><circle cx="9" cy="6" r="2"/>',
  si: '<circle cx="12" cy="13" r="7"/><path d="M12 13V9M10 3h4M12 3v3M17.5 7.5l1.5-1.5"/>',
  predpone: '<path d="M4 18V7l3 4 3-4v11"/><path d="M14 11h6M17 8v6"/><path d="M14 18h6"/>',
  izpeljane: '<path d="M5 12h6M8 9v6"/><path d="M14 9h5M14 15h5"/><path d="M4 4h16M4 20h16" opacity=".5"/>',
  napake: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor"/><circle cx="16.5" cy="10.5" r="1.4" fill="currentColor"/>',
  povprecje: '<path d="M4 20h16"/><path d="M6 20v-6M10 20v-10M14 20v-8M18 20v-5"/><path d="M3 11h18" stroke-dasharray="2 2"/>',
  grafi: '<path d="M4 4v16h16"/><path d="M6 17l12-10"/><path d="M10 14h4v-3" stroke-dasharray="2 2"/>',
  vaja: '<rect x="5" y="4" width="14" height="4" rx="1"/><rect x="5" y="10" width="14" height="4" rx="1"/><rect x="5" y="16" width="14" height="4" rx="1"/>',
  gibanje: '<circle cx="16" cy="12" r="3.5"/><path d="M3 9h6M2 12h7M4 15h5"/>',
  premo: '<path d="M3 16h18"/><path d="M6 11h11"/><path d="M14 8l3 3-3 3"/><circle cx="6" cy="11" r="1.5" fill="currentColor"/>',
  hitrost: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.4" fill="currentColor"/>',
  grafigib: '<path d="M4 4v16h16"/><path d="M6 11h12"/><path d="M6 11v9M18 11v9" opacity=".4"/>',
  pospesek: '<path d="M4 20L20 4"/><path d="M13 4h7v7"/><path d="M4 14l3 3M8 10l3 3" opacity=".5"/>',
  pospeseno: '<path d="M4 4v16h16"/><path d="M5 19c6 0 10-4 13-13"/>',
  pojemajoce: '<path d="M4 4v16h16"/><path d="M5 18c3-9 8-12 14-12"/><path d="M15 15h4"/>',
  pretvorbe: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  racun: '<path d="M12 4v8M8 8h8"/><path d="M8 16h8"/><path d="M5 20h14" opacity=".5"/>',
};
const licon = id => '<svg class="li" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (ICL[id] || '') + '</svg>';
const IS = {
  dist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 18c4 0 5-8 9-8s5 6 9 6"/><circle cx="3" cy="18" r="1.6" fill="currentColor"/></svg>',
  acc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M8.5 12.5l2.4 2.4 4.6-5"/></svg>',
  st: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="7" r="2.5"/><path d="M8 15l8-6"/></svg>',
  fire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c-4 0-6-2.6-6-6 0-4 4-6 4-10 3 2 5 4 5 7 1-1 1.5-2 1.5-3 2 2 1.5 4.5 1.5 6 0 3.4-2 6-6 6z"/></svg>',
};

function tocka(cls) {
  const n = (tocka.n = (tocka.n || 0) + 1);
  return ('<svg class="tocka ' + (cls || '') + '" viewBox="0 0 100 100" aria-hidden="true">' +
    '<defs><radialGradient id="tkg" cx="36%" cy="30%" r="78%"><stop offset="0" style="stop-color:#5A5E6C"/><stop offset=".55" style="stop-color:#1A1B21"/><stop offset="1" style="stop-color:#060709"/></radialGradient>' +
    '<radialGradient id="tks" cx="50%" cy="50%" r="50%"><stop offset="0" style="stop-color:#000;stop-opacity:.32"/><stop offset="1" style="stop-color:#000;stop-opacity:0"/></radialGradient></defs>' +
    '<g class="ln" stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity=".5"><path d="M6 44h16M2 56h18M8 68h12"/></g>' +
    '<ellipse class="sh" cx="54" cy="92" rx="26" ry="5" fill="url(#tks)"/>' +
    '<g class="bd"><circle cx="54" cy="52" r="34" fill="url(#tkg)" stroke="rgba(255,255,255,.14)" stroke-width="1"/>' +
    '<path d="M28 44a28 28 0 0 1 22-22" stroke="#fff" stroke-opacity=".28" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<g class="ey"><ellipse cx="45" cy="50" rx="6.2" ry="7.4" fill="#fff"/><ellipse cx="65" cy="50" rx="6.2" ry="7.4" fill="#fff"/>' +
    '<g class="pu"><circle cx="47" cy="51.5" r="3.2" fill="#111216"/><circle cx="67" cy="51.5" r="3.2" fill="#111216"/></g></g>' +
    '<path class="mo" d="M48 66q6 4 12 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g></svg>').replace(/tk([gs])\b/g, 'tk$1' + n);
}

const AU = { ctx: null };
function au() {
  if (!S.pref.sound) return null;
  try {
    if (!AU.ctx) {
      const C = new (window.AudioContext || window.webkitAudioContext)();
      const comp = C.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
      const master = C.createGain(); master.gain.value = 0.55;
      const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7800; lp.Q.value = 0.5;
      master.connect(lp).connect(comp).connect(C.destination);

      const len = Math.floor(C.sampleRate * 1.3), ir = C.createBuffer(2, len, C.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
      const rev = C.createConvolver(); rev.buffer = ir; const wet = C.createGain(); wet.gain.value = 0.22; rev.connect(wet).connect(master);
      const nb = C.createBuffer(1, C.sampleRate, C.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      Object.assign(AU, { ctx: C, master, rev, noise: nb });
    }
    if (AU.ctx.state === 'suspended') AU.ctx.resume();
    return AU;
  } catch (e) { return null; }
}
function out(A, gain, pan, send) {
  const g = A.ctx.createGain(); g.gain.value = 0;
  let node = g;
  if (A.ctx.createStereoPanner) { const p = A.ctx.createStereoPanner(); p.pan.value = pan || 0; g.connect(p); node = p; }
  node.connect(A.master);
  if (send) { const sg = A.ctx.createGain(); sg.gain.value = send; node.connect(sg).connect(A.rev); }
  return g;
}
const V = {

  bell(A, f, t, dur, vol, pan, ratio, idx) {
    const C = A.ctx, car = C.createOscillator(), mod = C.createOscillator(), mg = C.createGain(), g = out(A, 0, pan, 0.6);
    car.frequency.value = f; mod.frequency.value = f * (ratio || 3.5);
    mg.gain.setValueAtTime(f * (idx || 2.2), t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + dur * 0.7);
    mod.connect(mg).connect(car.frequency); car.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    car.start(t); mod.start(t); car.stop(t + dur + 0.05); mod.stop(t + dur + 0.05);
  },

  tick(A, f, t, vol, pan) {
    const C = A.ctx, n = C.createBufferSource(), bp = C.createBiquadFilter(), g = out(A, 0, pan, 0.08);
    n.buffer = A.noise; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 9;
    n.connect(bp).connect(g);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
    n.start(t, Math.random() * 0.5); n.stop(t + 0.04);
  },

  thump(A, t, vol, f0, f1) {
    const C = A.ctx, o = C.createOscillator(), g = out(A, 0, 0, 0);
    o.frequency.setValueAtTime(f0 || 150, t); o.frequency.exponentialRampToValueAtTime(f1 || 48, t + 0.12);
    o.connect(g); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.start(t); o.stop(t + 0.2);
  },

  swoosh(A, t, dur, f0, f1, vol, pan) {
    const C = A.ctx, n = C.createBufferSource(), bp = C.createBiquadFilter(), g = out(A, 0, pan, 0.3);
    n.buffer = A.noise; bp.type = 'bandpass'; bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    n.connect(bp).connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.start(t); n.stop(t + dur + 0.05);
  },

  spring(A, f, t, dur, vol, rate, depth) {
    const C = A.ctx, o = C.createOscillator(), lfo = C.createOscillator(), lg = C.createGain(), g = out(A, 0, 0, 0.25);
    o.type = 'triangle'; o.frequency.value = f; lfo.frequency.value = rate || 13;
    lg.gain.setValueAtTime(f * (depth || 0.22), t); lg.gain.exponentialRampToValueAtTime(0.5, t + dur);
    lfo.connect(lg).connect(o.frequency); o.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  },
};
const sfx = {
  tap() { const A = au(); if (!A) return; const t = A.ctx.currentTime; V.tick(A, 2300 + Math.random() * 300, t, 0.5); V.bell(A, 1760, t + 0.004, 0.09, 0.025, 0, 2, 0.8); },
  key() { const A = au(); if (!A) return; V.tick(A, 1500 + Math.random() * 200, A.ctx.currentTime, 0.45); },
  detent() { const A = au(); if (!A) return; V.tick(A, 3400, A.ctx.currentTime, 0.28, 0); },
  ok(v) {
    const A = au(); if (!A) return; const t = A.ctx.currentTime;
    const base = 392 * Math.pow(2, Math.min(v || 5, 40) / 44);
    V.thump(A, t, 0.32, 170, 55);
    V.bell(A, base, t + 0.01, 0.55, 0.14, -0.25);
    V.bell(A, base * 1.5, t + 0.085, 0.7, 0.12, 0.25);
    if ((v || 0) >= 15) V.bell(A, base * 2, t + 0.16, 0.8, 0.07, 0, 2, 1.2);
  },
  bad() { const A = au(); if (!A) return; const t = A.ctx.currentTime; V.spring(A, 155, t, 0.5, 0.16, 12, 0.25); V.swoosh(A, t, 0.28, 1100, 260, 0.09); V.thump(A, t, 0.22, 110, 40); },
  done() {
    const A = au(); if (!A) return; const t = A.ctx.currentTime;
    V.swoosh(A, t, 0.5, 300, 2600, 0.07);
    [1, 1.25, 1.5, 2, 2.5].forEach((m, i) => V.bell(A, 392 * m, t + 0.12 + i * 0.085, 1.1, 0.1, -0.6 + i * 0.3, 3.5, 1.6));
    V.thump(A, t + 0.12, 0.3, 140, 45);
  },
  whoosh() { const A = au(); if (!A) return; V.swoosh(A, A.ctx.currentTime, 0.32, 280, 1700, 0.05); },
  slide(dir) { const A = au(); if (!A) return; const t = A.ctx.currentTime; V.swoosh(A, t, 0.22, dir > 0 ? 500 : 1400, dir > 0 ? 1400 : 500, 0.035, dir * 0.6); V.tick(A, 2900, t + 0.16, 0.18, dir * 0.6); },
  mile() {
    const A = au(); if (!A) return; const t = A.ctx.currentTime;
    V.swoosh(A, t, 0.9, 200, 4200, 0.11, -0.4);
    V.thump(A, t + 0.05, 0.35, 120, 40);
    [1, 1.5, 2, 3].forEach((m, i) => V.bell(A, 330 * m, t + 0.18 + i * 0.07, 1.4, 0.085, -0.5 + i * 0.33, 3.5, 1.8));
  },
  level() { const A = au(); if (!A) return; const t = A.ctx.currentTime; [0, 1, 2].forEach(i => { V.tick(A, 2200 + i * 500, t + i * 0.06, 0.3); }); V.bell(A, 784, t + 0.18, 0.9, 0.1, 0, 2, 1.2); V.bell(A, 1175, t + 0.24, 1, 0.07, 0.3, 2, 1); },
  boing() { const A = au(); if (!A) return; const t = A.ctx.currentTime; V.spring(A, 330, t, 0.45, 0.12, 16, 0.35); V.tick(A, 2000, t, 0.3); },
};
const buzz = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {  } };

const BLANK = () => ({ v: 1, L: {}, T: {}, wrong: [], runs: [], day: {}, tot: 0, pref: { exam: '', sound: 1 }, paper: [], ai: [], t: 0 });
let S = BLANK();
let USER = null;
let KEY = 'delta.v1:local';
const sync = { state: 'ok', timer: null, wait: 0, busy: false, dirty: false };
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {  } }
function norm(d) { const b = BLANK(); d = d && typeof d === 'object' ? d : {}; return Object.assign(b, d, { pref: Object.assign(b.pref, d.pref || {}) }); }
function merge(a, b) {
  a = norm(a); b = norm(b);
  const nw = (a.t || 0) >= (b.t || 0) ? a : b, od = nw === a ? b : a;
  const m = norm(JSON.parse(JSON.stringify(nw)));
  Object.keys(od.L).forEach(id => {
    const x = od.L[id], y = m.L[id];
    if (!y) { m.L[id] = x; return; }
    const base = (x.last || 0) > (y.last || 0) ? Object.assign({}, x) : Object.assign({}, y);
    base.best = Math.max(x.best || 1, y.best || 1); base.lvl = Math.max(x.lvl || 1, y.lvl || 1);
    base.exp = !!(x.exp || y.exp); base.done = !!(x.done || y.done); base.seen = Math.max(x.seen || 0, y.seen || 0);
    base.n = Math.max(x.n || 0, y.n || 0); base.ok = Math.max(x.ok || 0, y.ok || 0);
    m.L[id] = base;
  });
  Object.keys(od.T).forEach(k => { if (!m.T[k] || (od.T[k][2] || 0) > (m.T[k][2] || 0)) m.T[k] = od.T[k]; });
  const seen = new Set(m.runs.map(r => r.t));
  od.runs.forEach(r => { if (!seen.has(r.t)) m.runs.push(r); });
  m.runs.sort((p, q) => p.t - q.t); m.runs = m.runs.slice(-200);
  Object.keys(od.day).forEach(d => { m.day[d] = Math.max(m.day[d] || 0, od.day[d]); });
  m.tot = Math.max(a.tot || 0, b.tot || 0);
  if (od.stops) { m.stops = m.stops || {}; Object.keys(od.stops).forEach(k => { const x = od.stops[k], y = m.stops[k]; m.stops[k] = !y ? x : { n: Math.max(x.n || 0, y.n || 0), best: Math.max(x.best || 0, y.best || 0), t: Math.max(x.t || 0, y.t || 0) }; }); }
  [['paper', 100], ['ai', 20]].forEach(([k, n]) => { const have = new Set((m[k] || []).map(x => x.t)); m[k] = (m[k] || []).concat((od[k] || []).filter(x => !have.has(x.t))).sort((p, q) => p.t - q.t).slice(-n); });
  return m;
}
function save() {
  S.t = Date.now();
  lsSet(KEY, S);
}
function flush() {  }
function setSync(st) { sync.state = st; $$('.sync').forEach(el => { el.className = 'sync ' + (st === 'ok' ? '' : st); el.textContent = st === 'ok' ? 'Saved' : st === 'wait' ? 'Saving' : 'No connection, retrying'; }); }
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
addEventListener('online', flush);

function lp(id) { return S.L[id] || (S.L[id] = { seen: 0, exp: false, lvl: 1, best: 1, n: 0, ok: 0, done: false, last: 0 }); }
function addDist(m) { const d = today(); S.day[d] = (S.day[d] || 0) + m; S.tot = (S.tot || 0) + m; }
function streak() {
  let n = 0; const d = new Date();
  if (!S.day[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (S.day[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function accuracy() { let n = 0, ok = 0; Object.values(S.T).forEach(t => { ok += t[0]; n += t[0] + t[1]; }); return n ? ok / n : null; }
function nextLesson() { return LESSONS.find(l => !lp(l.id).done) || LESSONS.find(l => lp(l.id).best < 5) || LESSONS[0]; }
function lessonAcc(id) { const l = S.L[id]; return l && l.n ? l.ok / l.n : null; }
function daysTo(dateStr) { if (!dateStr) return null; const t = new Date(dateStr + 'T00:00:00'); const n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((t - n) / 864e5); }

let VIEW = 'pot';
function route() {
  const h = location.hash.replace(/^#/, '') || 'pot';
  const m = h.match(/^([a-z]+)(?:[-/](.+))?$/) || []; const a = m[1], b = m[2];
  closeStage(true);
  const prevIdx = TABS.findIndex(x => x[0] === VIEW), prevLesson = ROOT().dataset.lesson || '';
  const nextTab = a === 'l' ? 'pot' : a === 'razlicice' ? 'profil' : (TABS.find(x => x[0] === a) || TABS[0])[0], nextIdx = TABS.findIndex(x => x[0] === nextTab);
  ROOT().dataset.dir = a === 'l' ? 'in' : prevLesson && nextTab === 'pot' ? 'out' : nextIdx > prevIdx ? 'r' : nextIdx < prevIdx ? 'l' : 'in';
  ROOT().dataset.lesson = a === 'l' ? b : '';
  document.body.classList.toggle('sub', a === 'l' || a === 'razlicice');
  if (nextIdx !== prevIdx && ROOT().childElementCount) sfx.slide(nextIdx > prevIdx ? 1 : -1);
  if (a === 'l' && LESSON[b]) { VIEW = 'pot'; renderLessonIntro(b); }
  else if (a === 'vadba') { VIEW = 'vadba'; renderVadba(); }
  else if (a === 'zvezek') { VIEW = 'zvezek'; renderZvezek(); }
  else if (a === 'profil') { VIEW = 'profil'; renderProfil(); }
  else if (a === 'razlicice') { VIEW = 'profil'; renderVersions(); }
  else { VIEW = 'pot'; renderPot(); }
  tabs();
  fabSync();
  window.scrollTo(0, 0);
}
function go(h) { if (location.hash === '#' + h) route(); else location.hash = h; }

const NAV = { el: null, jaw: null, read: null, x: 0, v: 0, target: 0, raf: 0, drag: null, vert: false, pos: [], last: 0, idx: 0 };
const TABS = [['pot', 'Distance'], ['vadba', 'Practice'], ['zvezek', 'Notes'], ['profil', 'Profile']];
function tabs() {
  if (!NAV.el) {
    const t = document.createElement('nav'); t.className = 'cal'; t.setAttribute('aria-label', 'Navigation');
    t.innerHTML = '<div class="scale" aria-hidden="true"></div><div class="jaw" aria-hidden="true"><span class="blade"></span><span class="read mono">0.0</span><span class="vern"></span></div>' +
      TABS.map(([k, n]) => '<button class="tab" data-go="' + k + '" aria-label="' + n + '">' + IC[k] + '<span>' + n + '</span></button>').join('');
    document.body.appendChild(t);
    NAV.el = t; NAV.jaw = $('.jaw', t); NAV.read = $('.read', t);
    t.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && !NAV.moved) go(b.dataset.go); NAV.moved = false; });
    t.addEventListener('pointerdown', navDown);
    addEventListener('resize', () => { measureNav(); NAV.x = NAV.target; paintNav(); });
    measureNav();
    NAV.idx = Math.max(0, TABS.findIndex(x => x[0] === VIEW)); NAV.x = NAV.target = NAV.pos[NAV.idx]; paintNav();
  }
  const i = Math.max(0, TABS.findIndex(x => x[0] === VIEW));
  $$('.tab', NAV.el).forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-current', j === i ? 'page' : 'false'); });
  if (i !== NAV.idx || !NAV.pos.length) { NAV.idx = i; measureNav(); NAV.target = NAV.pos[i]; kickNav(); }
}
function measureNav() {
  const t = NAV.el; if (!t) return;
  NAV.vert = matchMedia('(min-width: 1000px)').matches;
  const r = t.getBoundingClientRect();
  NAV.pos = $$('.tab', t).map(b => { const q = b.getBoundingClientRect(); return NAV.vert ? q.top - r.top : q.left - r.left; });
  const b0 = $('.tab', t).getBoundingClientRect();
  NAV.size = NAV.vert ? b0.height : b0.width;
  NAV.jaw.style.width = NAV.vert ? '' : NAV.size + 'px';
  NAV.jaw.style.height = NAV.vert ? NAV.size + 'px' : '';
  NAV.target = NAV.pos[NAV.idx] || 0;
}
function paintNav() {
  if (!NAV.jaw) return;
  NAV.jaw.style.transform = NAV.vert ? 'translateY(' + NAV.x.toFixed(2) + 'px)' : 'translateX(' + NAV.x.toFixed(2) + 'px)';
  const span = (NAV.pos[NAV.pos.length - 1] - NAV.pos[0]) || 1;
  NAV.read.textContent = fmt(Math.max(0, (NAV.x - NAV.pos[0]) / span * 75), 1).replace(/^(\d+)$/, '$1.0');

  const near = NAV.pos.reduce((m, p, j) => Math.abs(p - NAV.x) < Math.abs(NAV.pos[m] - NAV.x) ? j : m, 0);
  if (near !== NAV.near) { if (NAV.near !== undefined && (NAV.drag || Math.abs(NAV.v) > 200)) { buzz(4); sfx.detent(); } NAV.near = near; NAV.el.dataset.near = near; }
}
function kickNav() {
  if (reduce) { NAV.x = NAV.target; NAV.v = 0; paintNav(); return; }
  if (NAV.raf) return;
  NAV.last = 0;
  const k = 380, c = 2 * Math.sqrt(k) * 0.42;
  const step = ts => {
    if (!NAV.last) NAV.last = ts;
    let dt = Math.min(0.032, (ts - NAV.last) / 1000); NAV.last = ts;
    while (dt > 0) { const h = Math.min(dt, 1 / 240); const a = -k * (NAV.x - NAV.target) - c * NAV.v; NAV.v += a * h; NAV.x += NAV.v * h; dt -= h; }
    paintNav();
    if (Math.abs(NAV.x - NAV.target) < 0.15 && Math.abs(NAV.v) < 3) { NAV.x = NAV.target; NAV.v = 0; paintNav(); NAV.raf = 0; return; }
    NAV.raf = requestAnimationFrame(step);
  };
  NAV.raf = requestAnimationFrame(step);
}
function navDown(e) {
  const jaw = e.target.closest('.jaw, .tab.on'); if (!jaw) return;
  const p0 = NAV.vert ? e.clientY : e.clientX, x0 = NAV.x;
  NAV.drag = { p0, x0, lastP: p0, lastT: performance.now(), vel: 0 }; NAV.moved = false;
  cancelAnimationFrame(NAV.raf); NAV.raf = 0;
  NAV.el.setPointerCapture(e.pointerId); NAV.el.classList.add('dragging');
  const move = ev => {
    const p = NAV.vert ? ev.clientY : ev.clientX, d = NAV.drag; if (!d) return;
    if (Math.abs(p - d.p0) > 4) NAV.moved = true;
    const lo = NAV.pos[0], hi = NAV.pos[NAV.pos.length - 1];
    let x = d.x0 + (p - d.p0); if (x < lo) x = lo - (lo - x) * 0.3; if (x > hi) x = hi + (x - hi) * 0.3;
    const now = performance.now(); d.vel = (p - d.lastP) / Math.max(1, now - d.lastT) * 1000; d.lastP = p; d.lastT = now;
    NAV.x = x; paintNav();
  };
  const up = () => {
    NAV.el.removeEventListener('pointermove', move); NAV.el.removeEventListener('pointerup', up); NAV.el.removeEventListener('pointercancel', up);
    NAV.el.classList.remove('dragging');
    const d = NAV.drag; NAV.drag = null; if (!d) return;
    if (!NAV.moved) return;
    const proj = NAV.x + d.vel * 0.12;
    const j = NAV.pos.reduce((m, p, i) => Math.abs(p - proj) < Math.abs(NAV.pos[m] - proj) ? i : m, 0);
    NAV.v = d.vel; NAV.target = NAV.pos[j]; kickNav();
    if (TABS[j][0] !== VIEW) setTimeout(() => go(TABS[j][0]), 60);
  };
  NAV.el.addEventListener('pointermove', move); NAV.el.addEventListener('pointerup', up); NAV.el.addEventListener('pointercancel', up);
}
function topbar(extra) {
  return '<header class="top"><a class="brand" href="#pot" aria-label="Delta Physics"><span class="dl">Δ</span><span><b>Delta</b><span>Physics · Year 1</span></span></a><span class="sp"></span>' + (extra || '') + '</header>';
}
function ask(title, text, okLabel, cb) {
  const d = document.createElement('div'); d.className = 'modal';
  d.innerHTML = '<div class="card pad ticks" role="dialog" aria-modal="true"><h3>' + esc(title) + '</h3><p class="muted">' + esc(text) + '</p><div class="row"><button class="btn ghost" data-no>Cancel</button><button class="btn bad" data-yes>' + esc(okLabel) + '</button></div></div>';
  document.body.appendChild(d);
  d.onclick = e => { if (e.target === d || e.target.closest('[data-no]')) d.remove(); else if (e.target.closest('[data-yes]')) { d.remove(); cb(); } };
  setTimeout(() => $('[data-no]', d).focus(), 30);
}
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2400); }

function renderPot() {
  const nx = nextLesson(), dist = S.day[today()] || 0, st = streak(), acc = accuracy();
  const doneN = LESSONS.filter(l => lp(l.id).done).length;
  const dd = daysTo(S.pref.exam);
  const exam = dd !== null && dd >= 0 ? '<div class="card exam"><span class="dd">' + (dd === 0 ? 'Today' : dd) + '</span><div><div class="lbl">Assessment</div><b>' + (dd === 0 ? 'is today. Stay calm, you know this.' : dd === 1 ? 'is tomorrow' : 'in ' + dd + ' ' + plural(dd, 'day', 'days', 'days', 'days')) + '</b></div><span class="sp"></span><div class="exb">' + (e12ok() ? '<button class="btn sm ghost" data-act="sim">Practice test</button>' : '') + '<button class="btn sm acc" data-act="exam">Prepare <span class="ar">→</span></button></div></div>' : '';
  ROOT().innerHTML = topbar('<span class="chip streak' + (st ? ' on' : '') + '" title="Days in a row">' + IS.fire + st + ' d</span>') +
    '<div class="home"><div class="side stack">' +
      '<section class="card hero ticks sheet" data-tilt><div class="tockaWrap">' + tocka(dist >= GOAL ? 'happy' : '') + '</div>' +
        '<div class="lbl">Today\'s path</div><div class="meter"><b>' + Math.round(dist) + '</b><span>/ ' + GOAL + ' m</span></div>' +
        '<div class="ruler" style="margin:12px 0 18px;max-width:calc(100% - 96px)"><i style="width:' + clamp(dist / GOAL * 100, 0, 100) + '%"></i></div>' +
        '<div class="lbl">Next station</div><h2>' + nx.n + ' ' + esc(nx.title) + '</h2>' +
        '<button class="btn acc wide" data-go="l-' + nx.id + '">' + (lp(nx.id).exp ? 'Continue with tasks' : 'Start with the explanation') + ' <span class="ar">→</span></button>' +
      '</section>' + exam +
      '<div class="stats"><div class="card stat"><span class="si">' + IS.dist + '</span><div class="lbl">Path</div><b>' + fmtDist(S.tot || 0) + '</b></div>' +
        '<div class="card stat"><span class="si">' + IS.acc + '</span><div class="lbl">Accuracy</div><b>' + (acc === null ? 0 : Math.round(acc * 100)) + '<small> %</small></b></div>' +
        '<div class="card stat"><span class="si">' + IS.st + '</span><div class="lbl">Stations</div><b>' + doneN + '<small>/' + LESSONS.length + '</small></b></div></div>' +
      weekCard() + (dd === null ? '<button class="card exam setx" data-go="profil"><span class="si">' + IC.test + '</span><div><div class="lbl">Assessment</div><b>Set a date</b></div><span class="sp"></span><span class="ar f">→</span></button>' : '') +
    '</div><div class="mapwrap" id="map"></div></div>';
  ROOT().onclick = e => {
    const b = e.target.closest('[data-go]'); if (b) { sfx.tap(); go(b.dataset.go); return; }
    const s = e.target.closest('[data-stop]'); if (s) { sfx.tap(); openStop(s.dataset.stop); return; }
    if (e.target.closest('[data-act="sim"]')) { sfx.tap(); openTestMaker(); return; }
    if (e.target.closest('[data-act="oral"]')) { sfx.tap(); openOralSetup(); return; }
    if (e.target.closest('[data-act="drill"]')) { sfx.tap(); openDrill(); return; }
    const a = e.target.closest('[data-act="exam"]'); if (a) startPractice('test');
  };
  drawMap();
  setTimeout(prefetchStop, 2500);
}
function weekCard() {
  const days = [], names = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push([names[d.getDay()], S.day[dayKey(d)] || 0, i === 0]); }
  const mx = Math.max(GOAL, ...days.map(d => d[1]));
  return '<div class="card week"><div class="row"><div class="lbl">Week</div><span class="sp"></span><span class="mono wk">' + Math.round(days.reduce((s, d) => s + d[1], 0)) + ' m</span></div><div class="bars7">' +
    days.map((d, i) => '<div class="b7' + (d[2] ? ' today' : '') + (d[1] >= GOAL ? ' full' : '') + '"><div class="col"><i style="--h:' + Math.max(4, d[1] / mx * 100) + '%;--d:' + (i * 60) + 'ms"></i></div><span>' + d[0] + '</span></div>').join('') +
    '<div class="goal" style="--g:' + (GOAL / mx * 100) + '%"></div></div></div>';
}
function fmtDist(m) { return m >= 1000 ? fmt(m / 1000, 2) + '<small> km</small>' : Math.round(m) + '<small> m</small>'; }
function ringSVG(frac, color) {
  const r = 38, c = 2 * Math.PI * r;
  return '<svg class="ring" viewBox="0 0 84 84"><circle cx="42" cy="42" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="3"/>' +
    (frac > 0 ? '<circle cx="42" cy="42" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + (c * frac) + ' ' + c + '"/>' : '') + '</svg>';
}
function drawMap() {
  const box = $('#map'); if (!box) return;
  const W = Math.max(300, box.clientWidth || 340);
  const nx = nextLesson();
  let html = '';
  CHAPTERS.forEach(ch => {
    const ls = LESSONS.filter(l => l.ch === ch.id);
    const gap = 128, stops = e12ok(), H = ls.length * gap + 40 + (stops ? 70 : 0);
    const amp = Math.min(W * 0.27, 150), cx = W / 2;
    const pts = ls.map((l, i) => [cx + amp * Math.sin(i * 1.05 + (ch.id === 'gib' ? 1.2 : 0.2)), 70 + i * gap]);
    const d = smooth(pts);
    const doneIdx = ls.reduce((m, l, i) => lp(l.id).done ? i : m, -1);
    const solid = doneIdx >= 0 ? smooth(pts.slice(0, doneIdx + 2 > pts.length ? pts.length : doneIdx + 2)) : '';
    const dn = ls.filter(l => lp(l.id).done).length;
    html += '<div class="chap"><span class="num">' + ch.num + '</span><div><div class="lbl">' + esc(ch.sub) + '</div><h3>' + esc(ch.title) + '</h3></div><span class="sp"></span><span class="chip">' + dn + '/' + ls.length + '</span></div>';
    html += '<div class="track" style="height:' + H + 'px"><svg class="path" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' +
      '<path d="' + d + '" fill="none" stroke="var(--line2)" stroke-width="2.5" stroke-dasharray="2 9" stroke-linecap="round"/>' +
      (solid ? '<path d="' + solid + '" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>' : '') + '</svg>';
    ls.forEach((l, i) => {
      const p = lp(l.id), [x, y] = pts[i];
      const left = x > W / 2 + 6;
      const cls = ['node', left ? 'l' : '', p.done ? 'done' : '', p.done && p.best >= 5 ? 'gold' : '', l === nx ? 'next' : '', l.lab ? 'lab' : ''].join(' ');
      const frac = p.done ? 1 : (p.exp ? 0.34 : 0) + (p.best > 1 ? (p.best - 1) / 4 * 0.66 : 0);
      html += '<button class="' + cls + '" style="left:' + x + 'px;top:' + y + 'px" data-go="l-' + l.id + '"><span class="dot">' + ringSVG(frac, p.best >= 5 ? 'var(--gold)' : 'var(--acc)') + l.n + '</span><span class="tx"><b>' + licon(l.id) + esc(l.title) + '</b><span>' + (p.done ? 'done · level ' + p.best : p.exp ? 'explanation ✓ · tasks' : esc(l.sub)) + '</span></span></button>';
      if (l === nx) html += '<div class="tocka-on-map" style="left:' + (x + (left ? 52 : -52)) + 'px;top:' + (y - 34) + 'px">' + tocka('') + '</div>';
    });

    if (stops) {
      const SB = S.stops || {};
      ls.forEach((l, i) => {
        const b = ls[i + 1], id = b ? l.id + '>' + b.id : 'ch:' + ch.id;
        const open = b ? !!(lp(l.id).exp || lp(l.id).n) : ls.filter(x => lp(x.id).exp || lp(x.id).n).length >= 2;
        const r = SB[id], [sx, sy] = b ? bezMid(pts, i) : [cx, pts[i][1] + 92];
        html += '<button class="stop' + (b ? '' : ' big') + (r ? ' done' : '') + (open ? '' : ' lock') + '" style="left:' + sx.toFixed(1) + 'px;top:' + sy.toFixed(1) + 'px" data-stop="' + id + '" aria-label="' + (b ? 'E12 stop' : 'E12 chapter challenge') + '"><i>' + (r ? (r.best >= 67 ? '✓' : Math.round(r.best / 10)) : 'E') + '</i>' + (b ? '' : '<span>' + (r ? 'Challenge · ' + r.best + ' %' : 'Chapter challenge') + '</span>') + '</button>';
      });
    }
    html += '</div>';
  });
  box.innerHTML = html;
  $$('.node .tx', box).forEach(t => { const n = t.closest('.node'); const x = parseFloat(n.style.left); const room = n.classList.contains('l') ? x - 50 : W - x - 50; t.style.width = clamp(room, 90, 190) + 'px'; });
}
function bezMid(p, i) {
  const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
  const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
  return [(p1[0] + 3 * c1[0] + 3 * c2[0] + p2[0]) / 8, (p1[1] + 3 * c1[1] + 3 * c2[1] + p2[1]) / 8];
}
function smooth(p) {
  if (p.length < 2) return p.length ? 'M' + p[0][0] + ' ' + p[0][1] : '';
  let d = 'M' + p[0][0].toFixed(1) + ' ' + p[0][1].toFixed(1);
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ' C' + c1.map(v => v.toFixed(1)).join(' ') + ' ' + c2.map(v => v.toFixed(1)).join(' ') + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
  }
  return d;
}
let rsz; addEventListener('resize', () => { clearTimeout(rsz); rsz = setTimeout(() => { if (VIEW === 'pot' && $('#map')) drawMap(); }, 150); });

function renderLessonIntro(id) {
  const L = LESSON[id], p = lp(id), acc = lessonAcc(id);
  const lv = n => '<span class="lvls">' + [1, 2, 3, 4, 5].map(i => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '</span>';
  ROOT().innerHTML = topbar('<button class="ibtn" data-go="pot" aria-label="Nazaj">' + IC.back + '</button>') +
    '<div class="lin"><div class="lhead"><div class="lbl">' + (L.ch === 'mer' ? 'I. Measurement' : 'II. Motion') + ' · ' + (/^Fizika_/.test(L.src) ? 'from notes ' : '') + esc(L.src) + '</div>' +
    '<div class="bigw"><div class="big">' + L.n + '</div><span class="lic">' + licon(id) + '</span></div><h1>' + esc(L.title) + '</h1><p class="sub">' + esc(L.sub) + '</p></div><div class="lbody">' +
    '<div class="card phase ' + (p.exp ? 'done' : '') + '"><span class="k">1</span><div><b>Explanation</b><span>' + L.steps.length + ' ' + plural(L.steps.length, 'step', 'steps', 'steps', 'steps') + '</span></div>' + (p.exp ? '<span class="chip">✓</span>' : '') + '</div>' +
    '<div class="card phase ' + (p.done ? 'done' : '') + '"><span class="k">2</span><div><b>Tasks</b><span>' + (acc !== null ? Math.round(acc * 100) + ' % correct' : 'levels 1 to 5') + '</span></div>' + lv(p.best) + '</div>' +
    '<button class="card phase pphase" data-paper><span class="k">3</span><div><b>On paper</b><span>' + (PAPER.some(x => x.lid === id) ? PAPER.filter(x => x.lid === id).length + ' ' + plural(PAPER.filter(x => x.lid === id).length, 'task', 'tasks', 'naloge', 'tasks') + ' from the textbook and E12' : 'tasks written by E12') + '</span></div><span class="ic">' + IPP.cam.replace('<svg', '<svg width="20" height="20"') + '</span></button>' +
    '<div class="lphx"><button class="card phase pphase" data-drill><span class="k">4</span><div><b>Drill</b><span>tasks from the bank and new ones from E12</span></div><span class="ic">' + iv('spark', 20) + '</span></button>' +
    '</div>' +
    '<div class="card zv" style="margin-top:14px"><div class="hd"><span class="lbl">Key points</span></div><dl>' + L.sheet.slice(0, 4).map(r => '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>').join('') + '</dl></div>' +
    '<div class="cta">' + (p.exp
      ? '<button class="btn acc wide" data-run="tasks">Tasks · level ' + p.lvl + ' <span class="ar">→</span></button><button class="btn ghost wide" data-run="exp">Repeat the explanation</button>'
      : '<button class="btn acc wide" data-run="exp">Start with the explanation <span class="ar">→</span></button><button class="btn ghost wide" data-run="tasks">Go straight to tasks</button>') +
    '</div></div></div>';
  ROOT().onclick = e => {
    const b = e.target.closest('[data-go]'); if (b) { go(b.dataset.go); return; }
    const r = e.target.closest('[data-run]'); if (r) { sfx.tap(); r.dataset.run === 'exp' ? runExplain(id) : runTasks({ mode: 'lesson', lessons: [id] }); }
    if (e.target.closest('[data-paper]')) { sfx.tap(); openPaperList(id); }
    if (e.target.closest('[data-drill]')) { sfx.tap(); openDrill({ lids: [id], vrsta: 'mix' }); }
    if (e.target.closest('[data-oral]')) { sfx.tap(); openOral([id]); }
  };
}

function openStage(html) {
  closeStage(true);
  const st = document.createElement('div'); st.id = 'dz-stage'; st.innerHTML = html; document.body.appendChild(st);
  document.body.style.overflow = 'hidden'; sfx.whoosh(); setTimeout(fabSync, 0);
  if (NAV.el) NAV.el.style.display = 'none';
  return st;
}
function closeStage(silent) {
  const st = STAGE();
  tutorClose(true); const fm = $('.fabm'); if (fm) fm.remove();
  if (st && !silent && !reduce) { st.id = 'dz-stage-out'; st.classList.add('out'); setTimeout(() => st.remove(), 260); }
  else if (st) st.remove();
  $$('.fb').forEach(f => f.remove());
  document.body.style.overflow = '';
  if (NAV.el) { NAV.el.style.display = ''; requestAnimationFrame(() => { measureNav(); NAV.x = NAV.target; paintNav(); }); }
  if (SIM.raf) { cancelAnimationFrame(SIM.raf); SIM.raf = 0; }
  e12cleanup(); voxStop();
  if (!silent) route(); else setTimeout(fabSync, 0);
}
function stageShell(meta) {
  return '<div class="sbar"><button class="ibtn" data-x aria-label="Zapri">' + IC.x + '</button><div class="ruler"><i style="width:0%"></i></div><div class="meta">' + (meta || '') + '</div></div><div class="sbody"><div class="in"></div></div><div class="sfoot"></div>';
}
function setRuler(f) { const i = $('#dz-stage .sbar .ruler i'); if (i) i.style.width = clamp(f * 100, 0, 100) + '%'; }

function runExplain(id) {
  const L = LESSON[id];
  const st = openStage(stageShell('<span class="chip">' + L.n + '</span>'));
  let i = 0, state = 'read';
  $('[data-x]', st).onclick = () => closeStage();
  function show() {
    const s = L.steps[i];
    setRuler(i / L.steps.length);
    state = 'read';
    $('.in', st).innerHTML = '<article class="card step ticks"><div class="k">Explanation · step ' + (i + 1) + ' of ' + L.steps.length + '</div><h2>' + esc(s.h) + '</h2><div class="p">' + s.p + '</div>' + (s.w ? '<div class="wd" id="wd"></div>' : '') + '<div id="chk"></div></article>';
    if (s.w && WIDGETS[s.w]) WIDGETS[s.w]($('#wd', st), s.wo || {});
    e12StepTools(st, L, s);
    foot(s.chk ? 'Check your understanding' : 'Next');
    $('.sbody', st).scrollTop = 0;
  }
  function foot(label, cls) {
    $('.sfoot', st).innerHTML = (i > 0 && state === 'read' ? '<button class="ibtn" data-prev aria-label="Nazaj" style="width:54px;height:54px">' + IC.back + '</button>' : '') + '<button class="btn ' + (cls || 'acc') + '" data-next>' + label + ' <span class="ar">→</span></button>';
    const pv = $('[data-prev]', st); if (pv) pv.onclick = () => { i--; show(); };
    $('[data-next]', st).onclick = next;
  }
  function next() {
    const s = L.steps[i];
    if (state === 'read' && s.chk) {
      state = 'chk';
      const opts = RNG(Date.now() % 1e9).shuffle(s.chk.o.map((o, k) => [o, k]));
      const c = $('#chk', st);
      c.innerHTML = '<div class="chk"><div class="lbl">Check</div><div class="q">' + s.chk.q + '</div><div class="opts">' + opts.map(([o, k], j) => '<button class="opt" data-k="' + k + '"><span class="key">' + 'ABCD'[j] + '</span><span>' + o + '</span></button>').join('') + '</div></div>';
      $('.sfoot', st).innerHTML = '<button class="btn" disabled>Choose an answer</button>';
      c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      c.onclick = e => {
        const b = e.target.closest('.opt'); if (!b || state !== 'chk') return;
        state = 'answered';
        const ok = +b.dataset.k === s.chk.a;
        $$('.opt', c).forEach(o => { o.disabled = true; if (+o.dataset.k === s.chk.a) o.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        ok ? (sfx.ok(12), buzz(15)) : (sfx.bad(), buzz([30, 40, 30]));
        const pp = lp(id); pp.seen = Math.max(pp.seen || 0, i + 1);
        foot(i === L.steps.length - 1 ? 'Finish the explanation' : ok ? 'Correct · next' : 'Got it · next', ok ? 'ok' : 'acc');
      };
      return;
    }
    const pp = lp(id); pp.seen = Math.max(pp.seen || 0, i + 1);
    if (i < L.steps.length - 1) { i++; show(); return; }
    pp.exp = true; pp.last = Date.now(); save();
    setRuler(1); sfx.done();
    $('.in', st).innerHTML = '<div class="card done ticks"><div class="tk">' + tocka('happy') + '</div><div class="lbl">Explanation done</div><h2>' + esc(L.title) + '</h2><p class="note">Now the tasks.</p></div>';
    $('.sfoot', st).innerHTML = '<button class="btn ghost" data-close>Later</button><button class="btn acc" data-go>Tasks <span class="ar">→</span></button>';
    $('[data-close]', st).onclick = () => closeStage();
    $('[data-go]', st).onclick = () => runTasks({ mode: 'lesson', lessons: [id] });
  }
  show();
}

function pickTemplate(L, lvl, used) {
  for (let d = 0; d < 5; d++) {
    for (const s of [lvl - d, lvl + d]) {
      const c = L.tasks.filter(t => t.lvl === s && !used.has(L.id + ':' + t.id));
      if (c.length) return c[Math.floor(Math.random() * c.length)];
    }
  }
  const c = L.tasks.filter(t => Math.abs(t.lvl - lvl) <= 1);
  return c[Math.floor(Math.random() * c.length)] || L.tasks[0];
}
function makeTask(L, tpl, seed) {
  const q = tpl.gen(RNG(seed));
  q.lid = L.id; q.tid = tpl.id; q.lvl = tpl.lvl; q.seed = seed; q.key = L.id + ':' + tpl.id;
  if (q.t === 'mc' || q.t === 'mcg') {
    const r = RNG(seed ^ 0x5bd1e995);
    const order = r.shuffle(q.o.map((o, i) => i));
    q.o = order.map(i => q.o[i]); q.a = order.indexOf(q.a);
  }
  return q;
}
function parseNum(s) {
  if (s === null || s === undefined) return NaN;
  let t = String(s).trim().toLowerCase().replace(/\s| /g, '').replace(/−/g, '-').replace(/,/g, '.');
  const sup = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
  t = t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, c => sup[c]);
  t = t.replace(/%$/, '');
  let m = t.match(/^([-+]?\d*\.?\d+)(?:[·*x×]10\^?([-+]?\d+))?$/);
  if (m) return parseFloat(m[1]) * (m[2] !== undefined ? Math.pow(10, parseInt(m[2], 10)) : 1);
  m = t.match(/^([-+]?\d*\.?\d+)e([-+]?\d+)$/);
  if (m) return parseFloat(m[1]) * Math.pow(10, parseInt(m[2], 10));
  m = t.match(/^10\^?([-+]?\d+)$/);
  if (m) return Math.pow(10, parseInt(m[1], 10));
  return NaN;
}

function sigOf(raw) {
  let t = String(raw || '').replace(/\s| /g, '').replace(/[−+-]/g, '').replace(/[·*x×]10.*$|e.*$/i, '').replace(/%$/, '').replace(',', '.');
  if (!/^\d*\.?\d+$/.test(t) && !/^\d+\.$/.test(t)) return 0;
  t = t.replace('.', '').replace(/^0+/, '');
  return t.length;
}

function checkNum(q, v, raw) {
  if (!isFinite(v)) return false;
  if (q.tol === 0) return Math.abs(v - q.a) <= (q.abs || 1e-9) * (1 + 1e-9) + 1e-12;
  const a = q.a, d = Math.abs(v - a);
  const tol = Math.max(q.abs || 0, (q.tol === undefined ? 0.02 : q.tol) * Math.abs(a), 1e-12);
  if (d <= tol * (1 + 1e-9)) return true;
  const sig = sigOf(raw);
  if (sig >= 2 && v !== 0) {
    const ulp = Math.pow(10, Math.floor(Math.log10(Math.abs(v))) - sig + 1);
    if (d <= ulp * 0.5 * 1.02 + Math.abs(a) * 0.008) return true;
  }
  return false;
}

function nearMiss(q, v) { return isFinite(v) && q.tol !== 0 && Math.abs(q.a) > 0 && Math.abs(v - q.a) / Math.abs(q.a) <= 0.12 && Math.sign(v) === Math.sign(q.a); }
function ansText(q) { return fmt(q.a, Math.abs(q.a) < 1 ? 4 : 2) + (q.unit ? ' ' + q.unit : ''); }

const COARSE = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
const SUPD = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
function keypad() {
  const K = [['7'], ['8'], ['9'], ['bs', '⌫', 'fn'], ['4'], ['5'], ['6'], ['neg', '±', 'fn'], ['1'], ['2'], ['3'], ['exp', '·10ⁿ', 'fn acc'], ['.', '.'], ['0', '0', 'wide'], ['c', 'C', 'fn']];
  return '<div class="kp" role="group" aria-label="Tipkovnica">' + K.map(k => '<button type="button" class="key ' + (k[2] || '') + '" data-k="' + k[0] + '" aria-label="' + ({ bs: 'Delete', neg: 'Sign', exp: 'Times ten to the', c: 'Clear', ok: 'Check' }[k[0]] || k[0]) + '">' + (k[1] || k[0]) + '</button>').join('') + '</div>';
}
function keyIn(v, k) {
  const ei = v.indexOf('·10');
  if (k === 'ok') { setTimeout(() => { const b = $('[data-check]'); if (b && !b.disabled) b.click(); }, 0); return v; }
  if (k === 'c') return '';
  if (k === 'bs') { if (v.endsWith('·10')) return v.slice(0, -3); return Array.from(v).slice(0, -1).join(''); }
  if (k === 'exp') { if (ei >= 0 || !/\d/.test(v)) return v; return v + '·10'; }
  if (k === 'neg') {
    if (ei >= 0) { const head = v.slice(0, ei + 3), tail = v.slice(ei + 3); return head + (tail.startsWith('⁻') ? tail.slice(1) : '⁻' + tail); }
    return v.startsWith('−') ? v.slice(1) : '−' + v;
  }
  if (k === '.') { if (ei >= 0 || /\./.test(v)) return v; return v + (/\d$/.test(v) ? '.' : '0.'); }
  if (/^\d$/.test(k)) { if (ei >= 0) return v + SUPD[k]; if (v.length > 14) return v; return v + k; }
  return v;
}
let SES = null;
function startPractice(mode, opts) {
  opts = opts || {};
  if (mode === 'mix') {
    const w = LESSONS.map(l => { const p = lp(l.id), a = lessonAcc(l.id); return [l.id, (p.exp ? 1 : 0.4) * (a === null ? 1.4 : 1.6 - a) + (p.done ? 0 : 0.5)]; });
    runTasks({ mode: 'mix', lessons: w.map(x => x[0]), weights: Object.fromEntries(w), total: 10 });
  } else if (mode === 'test') {
    runTasks({ mode: 'test', lessons: opts.lessons || LESSONS.map(l => l.id), total: 12, start: 2 });
  } else if (mode === 'fix') {
    const list = S.wrong.slice(-10);
    if (!list.length) { toast('No mistakes to fix.'); return; }
    runTasks({ mode: 'fix', fixed: list.map(w => ({ l: w.l, k: w.k, s: w.s })), total: list.length });
  }
}
function runTasks(cfg) {
  const st = openStage(stageShell('<span class="vchip" id="vch"><span id="vv">5</span><small>m/s</small></span>'));
  $('[data-x]', st).onclick = () => {
    if (!SES || SES.finished || !SES.gains.length) { closeStage(); return; }
    ask('End the session now?', 'I will show the result of ' + SES.gains.length + ' ' + plural(SES.gains.length, 'solved tasks', 'solved tasks', 'solved tasks', 'solved tasks') + '. Everything is already saved.', 'End', () => { $$('.fb').forEach(f => f.remove()); finish(true); });
  };
  const lessons = cfg.lessons || [];
  SES = {
    cfg, total: cfg.total || 8, done: 0, ok: 0, v: 5, dist: 0, gains: [], used: new Set(), retry: [], q: null, streak: 0, retries: 0, hinted: false,
    lvl: {}, maxLvl: 1, log: [], t0: Date.now(), bestRun: 0, run: 0,
  };
  lessons.forEach(id => { SES.lvl[id] = cfg.start ? Math.max(cfg.start, Math.min(lp(id).lvl, 3)) : lp(id).lvl || 1; });
  nextTask();
}
function chooseLesson() {
  const c = SES.cfg;
  if (c.lessons.length === 1) return c.lessons[0];
  const w = c.weights || {};
  const list = c.lessons.map(id => [id, w[id] || 1]);
  const sum = list.reduce((s, x) => s + x[1], 0); let r = Math.random() * sum;
  for (const [id, x] of list) { r -= x; if (r <= 0) return id; }
  return list[0][0];
}
function nextTask() {
  const st = STAGE(); if (!st) return;
  $$('.fb').forEach(f => f.remove());
  let q;
  if (SES.cfg.mode === 'e12') {
    if (SES.done >= SES.total) return finish();
    if (!SES.cfg.queue[SES.done]) {
      if (SES.cfg.pending && SES.cfg.pending()) { const ses = SES; drillWait(st); SES.cfg.wait().then(() => { if (STAGE() === st && SES === ses) nextTask(); }); return; }
      SES.total = SES.done; return finish();
    }
    q = Object.assign({}, SES.cfg.queue[SES.done]);
  } else if (SES.cfg.mode === 'fix') {
    if (SES.done >= SES.total && !SES.retry.length) return finish();
    const f = SES.done < SES.total ? SES.cfg.fixed[SES.done] : SES.retry.shift();
    const L = LESSON[f.l], tpl = L && L.tasks.find(t => t.id === f.k);
    if (!tpl) { SES.done++; return nextTask(); }
    q = makeTask(L, tpl, f.s); q.isRetry = SES.done >= SES.total;
  } else if (SES.done >= SES.total) {
    if (SES.retry.length && SES.retries < 3) { SES.retries++; const f = SES.retry.shift(); const L = LESSON[f.l]; q = makeTask(L, L.tasks.find(t => t.id === f.k), f.s); q.isRetry = true; }
    else return finish();
  } else {
    const id = chooseLesson(), L = LESSON[id], lvl = SES.lvl[id] || 1;
    const tpl = pickTemplate(L, lvl, SES.used);
    SES.used.add(L.id + ':' + tpl.id);
    q = makeTask(L, tpl, (Math.random() * 2 ** 31) >>> 0);
  }
  SES.q = q; SES.hinted = false; SES.answer = null;
  setRuler(SES.done / SES.total);
  renderTask(q);
}
function lvlBars(n) { return '<span class="lvls" title="Level ' + n + '">' + [1, 2, 3, 4, 5].map(i => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '</span>'; }
function renderTask(q) {
  const st = STAGE(), L = LESSON[q.lid];
  const head = '<div class="qh">' + lvlBars(q.lvl) + '<span class="lbl">' + (q.isRetry ? 'Fix round · ' : '') + L.n + ' ' + esc(L.title) + '</span>' + (q.ai ? E12MARK : '') + '</div>';
  let body = '';
  if (q.t === 'mc') body = '<div class="opts">' + q.o.map((o, j) => '<button class="opt" data-i="' + j + '"><span class="key">' + 'ABCDE'[j] + '</span><span>' + o + '</span></button>').join('') + '</div>';
  else if (q.t === 'mcg') body = '<div class="opts gopts">' + q.o.map((o, j) => '<button class="opt" data-i="' + j + '"><span class="key">' + 'ABCD'[j] + '</span>' + miniGraph(o) + '</button>').join('') + '</div>';
  else if (q.t === 'tf') body = '<div class="tfw"><button class="opt" data-i="1"><span>True</span></button><button class="opt" data-i="0"><span>False</span></button></div>';
  else if (q.t === 'num') body = '<label class="numin"><input id="ni" ' + (COARSE ? 'readonly inputmode="none"' : 'inputmode="decimal"') + ' autocomplete="off" enterkeyhint="done" placeholder="?" aria-label="Answer">' + (q.unit ? '<span class="un">' + esc(q.unit) + '</span>' : '') + '</label><div id="gv"></div>' + keypad();
  else if (q.t === 'pair') {
    const r = RNG(q.seed ^ 77);
    const right = r.shuffle(q.pairs.map((p, i) => i));
    body = '<div class="pairs"><div class="col">' + q.pairs.map((p, i) => '<button class="opt" data-l="' + i + '">' + p[0] + '</button>').join('') + '</div><div class="col">' + right.map(i => '<button class="opt" data-r="' + i + '">' + q.pairs[i][1] + '</button>').join('') + '</div></div>';
  }
  $('.in', st).innerHTML = '<section class="task">' + head + '<h2 class="q">' + (q.t === 'tf' ? '<span class="lbl" style="display:block;margin-bottom:8px">True or false?</span>' : '') + q.q + '</h2>' + body + '</section>';
  $('.sbody', st).scrollTop = 0;
  const foot = $('.sfoot', st);
  foot.innerHTML = (q.t === 'num' && (q.given || q.steps) ? '<button class="btn ghost sec" data-hint aria-label="Help" style="flex:0 0 auto"><span class="bi" aria-hidden="true">?</span><span class="bl">Help</span></button>' : '') + '<button class="btn" data-check disabled>Check</button>';
  const chk = $('[data-check]', foot);
  e12HintBtn(foot, q);
  if (q.t === 'num') { const pb = document.createElement('button'); pb.className = 'btn ghost procb sec'; pb.style.flex = '0 0 auto'; pb.setAttribute('aria-label', 'Working'); pb.innerHTML = iv('proc', 16) + '<span class="bl">Working</span>'; pb.onclick = () => openProc({ ctx: ctxQ(q), q }); foot.insertBefore(pb, chk); }
  tutorIdle(ctxQ(q));
  const hb = $('[data-hint]', foot);
  if (hb) hb.onclick = () => {
    SES.hinted = true; hb.remove();
    $('#gv', st).innerHTML = '<div class="given">' + (q.given ? '<div class="gl"><span class="lbl">Given</span><span>' + q.given.join('<br>') + '</span></div>' : '') + (q.find ? '<div class="gl"><span class="lbl">Find</span><span>' + q.find + '</span></div>' : '') + (q.steps ? '<div class="gl"><span class="lbl">Start</span><span>' + q.steps[0] + '</span></div>' : '') + '</div>';
  };
  const sec = $('.task', st);
  if (q.t === 'num') {
    const inp = $('#ni', st);
    inp.addEventListener('input', () => { chk.disabled = !inp.value.trim(); });
    $('.kp', st).addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (!k || inp.disabled) return; inp.value = keyIn(inp.value, k.dataset.k); chk.disabled = !inp.value.trim(); sfx.key(); buzz(5); k.classList.remove('hit'); void k.offsetWidth; k.classList.add('hit'); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && inp.value.trim()) { e.preventDefault(); check(); } });
    if (!COARSE) setTimeout(() => inp.focus(), 50);
  } else if (q.t === 'pair') {
    SES.answer = {}; let sel = null; const COLS = ['#2B44F5', '#0E8A5B', '#B98310', '#DE4428', '#7A3FD1'];
    sec.onclick = e => {
      const l = e.target.closest('[data-l]'), r = e.target.closest('[data-r]');
      if (l) { $$('[data-l]', sec).forEach(b => b.classList.remove('sel')); if (SES.answer[l.dataset.l] !== undefined) { const rr = $('[data-r="' + SES.answer[l.dataset.l] + '"]', sec); rr.removeAttribute('data-p'); rr.style.removeProperty('--pc'); l.removeAttribute('data-p'); l.style.removeProperty('--pc'); delete SES.answer[l.dataset.l]; } sel = l.dataset.l; l.classList.add('sel'); sfx.tap(); }
      else if (r && sel !== null) {
        Object.keys(SES.answer).forEach(k => { if (SES.answer[k] === r.dataset.r) { delete SES.answer[k]; const ll = $('[data-l="' + k + '"]', sec); ll.removeAttribute('data-p'); ll.style.removeProperty('--pc'); } });
        SES.answer[sel] = r.dataset.r; const ll = $('[data-l="' + sel + '"]', sec); const c = COLS[Object.keys(SES.answer).length % COLS.length];
        ll.classList.remove('sel'); [ll, r].forEach(b => { b.setAttribute('data-p', '1'); b.style.setProperty('--pc', c); });
        sel = null; sfx.tap();
        chk.disabled = Object.keys(SES.answer).length !== q.pairs.length;
      }
    };
  } else {
    sec.onclick = e => {
      const b = e.target.closest('.opt[data-i]'); if (!b || b.disabled) return;
      $$('.opt', sec).forEach(o => o.classList.remove('sel')); b.classList.add('sel'); SES.answer = +b.dataset.i; chk.disabled = false; sfx.tap();
    };
  }
  chk.onclick = check;
}
function check() {
  const q = SES.q, st = STAGE(); if (!q || q.checked) return; q.checked = true;
  let ok = false;
  const sec = $('.task', st);
  if (q.t === 'mc' || q.t === 'mcg') { ok = SES.answer === q.a; $$('.opt', sec).forEach(o => { o.disabled = true; if (+o.dataset.i === q.a) o.classList.add('right'); }); if (!ok) $('.opt[data-i="' + SES.answer + '"]', sec).classList.add('wrong'); }
  else if (q.t === 'tf') { ok = (SES.answer === 1) === q.a; $$('.opt', sec).forEach(o => { o.disabled = true; if ((+o.dataset.i === 1) === q.a) o.classList.add('right'); }); if (!ok) $('.opt[data-i="' + SES.answer + '"]', sec).classList.add('wrong'); }
  else if (q.t === 'num') { const inp = $('#ni', st); const v = parseNum(inp.value); q.user = inp.value + (q.unit ? ' ' + q.unit : ''); ok = checkNum(q, v, inp.value); q.near = !ok && nearMiss(q, v) && e12ok(); inp.disabled = true; inp.parentNode.classList.add(ok ? 'right' : 'wrong'); $$('.kp .key', st).forEach(k => { k.disabled = true; }); }
  else if (q.t === 'pair') { ok = q.pairs.every((p, i) => SES.answer[i] === String(i)); $$('[data-l]', sec).forEach(b => { const i = b.dataset.l; const good = SES.answer[i] === i; b.classList.add(good ? 'right' : 'wrong'); b.disabled = true; }); $$('[data-r]', sec).forEach(b => { b.disabled = true; }); }

  const L = LESSON[q.lid], p = lp(q.lid);
  let gain = 0;
  if (ok) {
    const v0 = SES.v; SES.v = Math.min(40, SES.v + 2 + (q.lvl >= 4 ? 1 : 0)); SES.streak++; SES.run = (SES.run || 0) + 1;
    const ms = MILES.find(m => v0 < m[0] && SES.v >= m[0]); if (ms) SES.pendingMile = ms;
    gain = Math.round(SES.v * (0.8 + 0.2 * q.lvl) * (SES.hinted ? 0.5 : 1) * (q.isRetry ? 0.6 : 1));
    SES.ok++;
    if (!q.isRetry && SES.lvl[q.lid] !== undefined && SES.streak >= 2) { const l0 = SES.lvl[q.lid]; SES.lvl[q.lid] = Math.min(5, l0 + 1); SES.streak = 0; if (SES.lvl[q.lid] > l0) SES.pendingLvl = SES.lvl[q.lid]; }
    sfx.ok(SES.v); buzz(18);
    if (SES.cfg.mode === 'fix' || q.isRetry) S.wrong = S.wrong.filter(w => !(w.l === q.lid && w.k === q.tid && w.s === q.seed));
  } else {
    SES.v = Math.max(4, Math.round(SES.v / 2)); SES.streak = 0; SES.run = 0;
    if (SES.lvl[q.lid] !== undefined && !q.isRetry) SES.lvl[q.lid] = Math.max(1, SES.lvl[q.lid] - 1);
    if (!q.isRetry && !q.ai) SES.retry.push({ l: q.lid, k: q.tid, s: q.seed });
    if (!q.ai && !S.wrong.some(w => w.l === q.lid && w.k === q.tid && w.s === q.seed)) S.wrong.push({ l: q.lid, k: q.tid, s: q.seed, t: Date.now() });
    S.wrong = S.wrong.slice(-40);
    sfx.bad(); buzz([30, 40, 30]);
  }
  SES.maxLvl = Math.max(SES.maxLvl, q.lvl);
  if (!q.isRetry) SES.done++;
  SES.dist += gain; SES.gains.push({ g: gain, v: SES.v, ok });
  SES.bestRun = Math.max(SES.bestRun || 0, SES.run || 0);
  SES.log.push({ q: plainQ(q), ok, a: ansShort(q), lid: q.lid, lvl: q.lvl, k: q.tid, s: q.seed, ai: !!q.ai });

  const T = S.T[q.key] || [0, 0, 0]; T[ok ? 0 : 1]++; T[2] = Date.now(); S.T[q.key] = T;
  p.n = (p.n || 0) + 1; p.ok = (p.ok || 0) + (ok ? 1 : 0); p.last = Date.now();
  if (ok && q.lvl > (p.best || 1)) p.best = q.lvl;
  if (SES.lvl[q.lid] !== undefined) p.lvl = SES.lvl[q.lid];
  addDist(gain); save();
  const vv = $('#vv'); if (vv) { vv.textContent = SES.v; const vc = $('#vch'); vc.classList.remove('boost'); void vc.offsetWidth; if (ok) vc.classList.add('boost'); }
  setRuler(SES.done / SES.total);
  feedback(q, ok, gain);
  if (SES.pendingMile) { const m = SES.pendingMile; SES.pendingMile = null; setTimeout(() => milestone(m), 380); }
  else if (SES.pendingLvl) { const n = SES.pendingLvl; SES.pendingLvl = null; setTimeout(() => levelUp(n), 300); }
}

const MILES = [[11, 'Faster than a sprinter', 'A top sprinter runs at about 10 m/s.'], [20, 'Speed of a car in town', '20 m/s is 72 km/h.'], [30, 'Motorway', '30 m/s is 108 km/h.'], [40, 'High speed train', '40 m/s is 144 km/h. The most in Delta.']];
function milestone(m) {
  const o = document.createElement('div'); o.className = 'mile';
  o.innerHTML = '<div class="lines">' + Array.from({ length: 14 }, (_, i) => '<i style="--y:' + (6 + i * 6.6) + '%;--d:' + (i * 37 % 300) + 'ms;--w:' + (30 + (i * 53) % 50) + '%"></i>').join('') + '</div>' +
    '<div class="mc"><div class="mk">' + tocka('run') + '</div><div class="mv mono"><b>' + m[0] + '</b><span>m/s</span></div><div class="mt">' + m[1] + '</div><div class="ms">' + m[2] + '</div></div>';
  document.body.appendChild(o); sfx.mile(); buzz([20, 30, 20, 30, 60]);
  const kill = () => { if (o.classList.contains('bye')) return; o.classList.add('bye'); setTimeout(() => o.remove(), 350); };
  o.onclick = kill; setTimeout(kill, 2300);
}
function levelUp(n) {
  const o = document.createElement('div'); o.className = 'lvlup';
  o.innerHTML = '<span class="lvls">' + [1, 2, 3, 4, 5].map(i => '<i class="' + (i <= n ? 'on' : '') + (i === n ? ' new' : '') + '"></i>').join('') + '</span><b>Level ' + n + '</b>';
  document.body.appendChild(o); sfx.level(); setTimeout(() => { o.classList.add('bye'); setTimeout(() => o.remove(), 400); }, 1700);
}

function burst(x, y, color) {
  if (reduce) return;
  const b = document.createElement('div'); b.className = 'burst'; b.style.left = x + 'px'; b.style.top = y + 'px';
  b.innerHTML = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 360 + Math.random() * 20; const d = 44 + Math.random() * 46; return '<i style="--a:' + a + 'deg;--d:' + d + 'px;--c:' + (color || 'var(--ok)') + '"></i>'; }).join('');
  document.body.appendChild(b); setTimeout(() => b.remove(), 900);
}
function feedback(q, ok, gain) {
  const fb = document.createElement('div'); fb.className = 'fb ' + (ok ? 'ok' : 'bad');
  const sol = !ok ? (q.t === 'num' ? '<div class="sol"><div class="lbl">Correct answer</div><div class="ans">' + ansText(q) + '</div>' + (q.steps ? '<ol>' + q.steps.map(s => '<li>' + s + '</li>').join('') + '</ol>' : '') + '</div>'
    : q.t === 'pair' ? '<div class="sol"><div class="lbl">Correct pairs</div><ol>' + q.pairs.map(p => '<li>' + p[0] + ' · ' + p[1] + '</li>').join('') + '</ol></div>' : '') : (q.t === 'num' && q.steps && SES.hinted ? '<div class="sol"><ol>' + q.steps.map(s => '<li>' + s + '</li>').join('') + '</ol></div>' : '');
  const msgsOk = ['Correct.', 'Exactly.', 'True.', 'Excellent.', 'You are accelerating.'];
  fb.innerHTML = '<div class="in"><div class="t"><div class="tk">' + tocka(ok ? 'happy' : 'sad') + '</div><h3>' + (ok ? msgsOk[Math.floor(Math.random() * msgsOk.length)] : 'Not quite.') + '</h3>' + (ok ? '<span class="gain">+' + gain + ' m</span>' : '<span class="gain" style="color:var(--bad)">v → ' + SES.v + ' m/s</span>') + '</div>' +
    (q.why ? '<p class="why">' + q.why + '</p>' : '') + sol +
    '<button class="btn wide ' + (ok ? 'ok' : 'bad') + '" data-n>' + (ok ? 'Next' : 'Got it') + ' <span class="ar">→</span></button></div>';
  document.body.appendChild(fb);
  if (ok) { const g = $('.gain', fb); setTimeout(() => { const r = g.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2); }, 220); }
  if (ok && SES.run >= 3) { const h = $('h3', fb); h.insertAdjacentHTML('afterend', '<span class="runc mono">' + SES.run + '× in a row</span>'); }
  if (!ok) { if (q.t === 'mc' && SES.answer !== undefined && q.o) q.user = plain(q.o[SES.answer]); if (q.near) e12Near(fb, q); else e12WhyBtn(fb, q); }
  e12After(fb, q, ok);
  const b = $('[data-n]', fb); b.onclick = () => { fb.remove(); nextTask(); };
  setTimeout(() => b.focus(), 60);
  $('.sfoot', STAGE()).innerHTML = '';
}
const SUPT = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '−': '⁻', '-': '⁻', '+': '⁺', 'n': 'ⁿ' };
const plain = h => String(h).replace(/<span class="qnote">.*?<\/span>(?=$|<\/)/g, '').replace(/<sup>(.*?)<\/sup>/g, (m, e) => [...e].every(c => SUPT[c]) ? [...e].map(c => SUPT[c]).join('') : '^' + e).replace(/<sub>(.*?)<\/sub>/g, '$1').replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '$1/$2').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
function plainQ(q) { const t = plain(q.q); return t.length > 96 ? t.slice(0, 94).replace(/\s\S*$/, '') + ' …' : t; }
function ansShort(q) {
  if (q.t === 'num') return plain(ansText(q));
  if (q.t === 'mc') return plain(q.o[q.a]);
  if (q.t === 'mcg') return 'graph ' + 'ABCD'[q.a];
  if (q.t === 'tf') return q.a ? 'True' : 'False';
  return q.pairs.map(p => plain(p[0]) + ' · ' + plain(p[1])).join(', ');
}

function finish(early) {
  const st = STAGE(); if (!st) return;
  const c = SES.cfg, n = SES.gains.length, acc = n ? SES.ok / n : 0;
  if (!n) { closeStage(); return; }
  tutorClose(true);
  const lid = c.mode === 'lesson' ? c.lessons[0] : null;
  if (lid) {
    const p = lp(lid);
    if (!early && acc >= 0.7 && SES.done >= SES.total) p.done = true;
    p.lvl = SES.lvl[lid]; p.last = Date.now();
  }
  if (c.stop) { S.stops = S.stops || {}; const o = S.stops[c.stop] || {}; S.stops[c.stop] = { n: (o.n || 0) + 1, best: Math.max(o.best || 0, Math.round(acc * 100)), t: Date.now() }; }
  S.runs.push({ t: Date.now(), m: c.stop ? 'stop' : c.mode, l: lid || '', n, ok: SES.ok, d: SES.dist, g: SES.gains.map(x => x.g), e: early ? 1 : 0 });
  S.runs = S.runs.slice(-200); save();
  setRuler(early ? SES.done / SES.total : 1);
  const secs = Math.max(1, Math.round((Date.now() - SES.t0) / 1000)), tm = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
  const pct = Math.round(acc * 100), wrong = SES.log.filter(x => !x.ok && !x.ai);
  const tier = acc >= 0.85 ? 0 : acc >= 0.6 ? 1 : acc >= 0.3 ? 2 : 3;
  const title = ['Excellent ride', 'Good path', 'The path has begun', 'A tough start'][tier];
  const mood = tier <= 1 ? 'happy' : tier === 3 ? 'sad' : '';
  tier <= 1 ? sfx.done() : sfx.whoosh();

  const byL = {}; SES.log.forEach(x => { const b = byL[x.lid] || (byL[x.lid] = [0, 0]); b[x.ok ? 0 : 1]++; });
  const weak = Object.entries(byL).filter(e => e[1][1]).sort((p, q) => q[1][1] / (q[1][0] + q[1][1]) - p[1][1] / (p[1][0] + p[1][1]))[0];
  const avgL = SES.log.reduce((s2, x) => s2 + x.lvl, 0) / n;
  const advice = tier === 3 ? (lid ? 'First read the explanation once more, then try again. Your mistakes are saved.' : 'Go back to the explanation of the station with the most mistakes.')
    : tier === 2 ? 'Fix the mistakes while they are fresh. Same tasks, same numbers.'
    : wrong.length ? 'Almost no mistakes. Fix ' + wrong.length + ' more and it is clean.' : 'No mistakes. Next time you start higher.';
  const ring = (v, lbl, col) => { const r = 30, C = 2 * Math.PI * r; return '<div class="rg"><svg viewBox="0 0 72 72"><circle cx="36" cy="36" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="6"/><circle class="rgv" cx="36" cy="36" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + (C * v) + ' ' + C + '" transform="rotate(-90 36 36)" style="--c:' + C + '"/></svg><b class="mono">' + lbl + '</b></div>'; };
  $('.in', st).innerHTML = '<div class="card done ticks sheet" data-tilt><div class="tk">' + tocka(mood) + '</div>' +
    '<div class="lbl">' + (lid ? LESSON[lid].n + ' ' + esc(LESSON[lid].title) : c.mode === 'test' ? 'Preparing for the assessment' : c.mode === 'fix' ? 'Fixing mistakes' : c.mode === 'e12' ? 'E12 Intelligence practice' : 'Mixed practice') + (early ? ' · ended early, ' + SES.done + ' of ' + SES.total : '') + '</div><h2>' + title + '</h2>' +
    '<div class="sumtop">' + ring(acc, pct + '%', tier <= 1 ? 'var(--ok)' : tier === 2 ? 'var(--acc)' : 'var(--bad)') + '<div class="dist"><span class="dn"><span id="dcount">0</span><small> m</small></span><span class="lbl">distance = area under v(t)</span></div></div>' +
    '<div class="wd" style="margin-top:12px">' + sessionGraph(SES.gains) + '</div>' +
    '<div class="dk">' + [['Correct', SES.ok + '/' + n], ['Time', tm], ['Streak', (SES.bestRun || 0) + '×'], ['Level', avgL.toFixed(1)], ['Final v', SES.v + ' m/s'], ['Per task', Math.round(secs / n) + ' s']].map(k => '<div><span class="lbl">' + k[0] + '</span><b>' + k[1] + '</b></div>').join('') + '</div>' +
    '<p class="note">' + advice + (weak && c.mode !== 'lesson' ? ' Most mistakes: <b>' + LESSON[weak[0]].n + ' ' + esc(LESSON[weak[0]].title) + '</b>.' : '') + (lid && !early ? ' ' + (lp(lid).done ? 'The station is done.' : 'You need at least 70 % to finish a station.') : '') + '</p></div>' +
    '<div class="card rev"><div class="lbl">Task review</div><ol>' + SES.log.map((x, i) => '<li class="' + (x.ok ? 'y' : 'n') + '" style="--i:' + i + '"><span class="ic">' + (x.ok ? '✓' : '✕') + '</span><div><span class="rq">' + esc(x.q) + '</span>' + (x.ok ? '' : '<span class="ra">Correct: <b>' + esc(x.a) + '</b></span>') + '</div><span class="rl mono">' + x.lvl + '</span></li>').join('') + '</ol></div>';
  const wrongList = wrong.map(x => ({ l: x.lid, k: x.k, s: x.s }));
  const primary = wrong.length ? '<button class="btn acc" data-fixnow>Fix (' + wrong.length + ') <span class="ar">→</span></button>' : '<button class="btn acc" data-home>' + (lid ? 'To the path' : 'End') + ' <span class="ar">→</span></button>';
  const second = tier === 3 && lid ? '<button class="btn ghost" data-exp>Explanation</button>' : wrong.length ? '<button class="btn ghost" data-home>' + (lid ? 'To the path' : 'End') + '</button>' : '<button class="btn ghost" data-again>Once more</button>';
  $('.sfoot', st).innerHTML = second + primary;
  countUp($('#dcount', st), Math.round(SES.dist), 1100);
  const on = (sel, fn) => { const el = $(sel, st); if (el) el.onclick = fn; };
  on('[data-again]', () => { if (c.mode === 'fix') startPractice('fix'); else runTasks(c); });
  on('[data-fixnow]', () => runTasks({ mode: 'fix', fixed: wrongList, total: wrongList.length }));
  on('[data-exp]', () => runExplain(lid));
  on('[data-home]', () => { closeStage(true); go(lid ? 'pot' : 'vadba'); });
  SES = Object.assign(SES, { finished: true });
  $('.sbody', st).scrollTop = 0;
}
function countUp(el, to, ms) {
  if (!el) return; if (reduce || !to) { el.textContent = to; return; }
  const t0 = performance.now(); let lastTick = 0;
  const step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (t - lastTick > 80 && k < 1) { lastTick = t; sfx.detent(); } if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function sessionGraph(gains) {
  const W = 340, H = 150, pl = 34, pb = 26, n = Math.max(gains.length, 1), mx = Math.max(10, ...gains.map(g => g.g));
  const X = i => pl + (W - pl - 10) * i / n, Y = v => H - pb - (H - pb - 12) * v / mx;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '">' + axes(pl, H - pb, W - 8, 8, 'step', 'v') ;
  gains.forEach((g, i) => { if (!g.ok) s += '<circle cx="' + ((X(i) + X(i + 1)) / 2) + '" cy="' + (H - pb) + '" r="4" fill="var(--bad)"/>'; s += '<rect x="' + (X(i) + 1) + '" y="' + Y(g.g) + '" width="' + (X(i + 1) - X(i) - 2) + '" height="' + (H - pb - Y(g.g)) + '" fill="' + (g.ok ? 'var(--acc)' : 'var(--bad)') + '" opacity="' + (g.ok ? .85 : .5) + '" rx="2"/>'; });
  let d = ''; gains.forEach((g, i) => { d += (i ? 'L' : 'M') + X(i) + ' ' + Y(g.g) + ' H' + X(i + 1); });
  s += '<path d="' + d + '" fill="none" stroke="var(--ink)" stroke-width="2"/>';
  return s + '</svg>';
}

function axes(x0, y0, x1, y1, xl, yl) {
  return '<g stroke="var(--ink)" stroke-width="1.5" fill="none"><path d="M' + x0 + ' ' + y0 + 'H' + x1 + 'M' + (x1 - 6) + ' ' + (y0 - 4) + 'L' + x1 + ' ' + y0 + 'L' + (x1 - 6) + ' ' + (y0 + 4) + '"/><path d="M' + x0 + ' ' + y0 + 'V' + y1 + 'M' + (x0 - 4) + ' ' + (y1 + 6) + 'L' + x0 + ' ' + y1 + 'L' + (x0 + 4) + ' ' + (y1 + 6) + '"/></g>' +
    '<text x="' + (x1 - 2) + '" y="' + (y0 + 18) + '" text-anchor="end" font-family="var(--math)" font-style="italic" font-size="14" fill="var(--ink2)">' + xl + '</text>' +
    '<text x="' + (x0 + 8) + '" y="' + (y1 + 6) + '" font-family="var(--math)" font-style="italic" font-size="14" fill="var(--ink2)">' + yl + '</text>';
}

function frame(o) {
  const W = o.w || 340, H = o.h || 230, L = 40, B = 30, T = 14, R = 14;
  const X = x => L + (W - L - R) * (x - o.xr[0]) / (o.xr[1] - o.xr[0]);
  const Y = y => H - B - (H - B - T) * (y - o.yr[0]) / (o.yr[1] - o.yr[0]);
  const ix = (px) => o.xr[0] + (px - L) / (W - L - R) * (o.xr[1] - o.xr[0]);
  const iy = (py) => o.yr[0] + (H - B - py) / (H - B - T) * (o.yr[1] - o.yr[0]);
  let g = '<rect x="' + L + '" y="' + T + '" width="' + (W - L - R) + '" height="' + (H - B - T) + '" fill="var(--card)" stroke="var(--line)"/>';
  const xs = o.xs || 1, ys = o.ys || 1;
  for (let x = o.xr[0]; x <= o.xr[1] + 1e-9; x += xs) g += '<path d="M' + X(x) + ' ' + T + 'V' + (H - B) + '" stroke="var(--grid2)"/><text x="' + X(x) + '" y="' + (H - B + 15) + '" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--ink3)">' + fmt(x, 2) + '</text>';
  for (let y = o.yr[0]; y <= o.yr[1] + 1e-9; y += ys) g += '<path d="M' + L + ' ' + Y(y) + 'H' + (W - R) + '" stroke="var(--grid2)"/><text x="' + (L - 6) + '" y="' + (Y(y) + 3.5) + '" text-anchor="end" font-family="var(--mono)" font-size="10" fill="var(--ink3)">' + fmt(y, 2) + '</text>';
  g += '<g stroke="var(--ink)" stroke-width="1.5"><path d="M' + L + ' ' + (H - B) + 'H' + (W - R + 4) + '"/><path d="M' + L + ' ' + (H - B) + 'V' + (T - 4) + '"/></g>';
  g += '<text x="' + (W - R) + '" y="' + (H - B - 6) + '" text-anchor="end" font-family="var(--math)" font-style="italic" font-size="14" fill="var(--ink)">' + (o.xl || '') + '</text>';
  g += '<text x="' + (L + 6) + '" y="' + (T + 14) + '" font-family="var(--math)" font-style="italic" font-size="14" fill="var(--ink)">' + (o.yl || '') + '</text>';
  return { X, Y, ix, iy, W, H, L, B, T, R, bg: g };
}
function miniGraph(o) {
  const W = 160, H = 110, f = { X: t => 22 + (W - 32) * t / 6, Y: v => H - 18 - (H - 30) * v / 6 };
  let pts = o.pts;
  if (o.fn === 'par') pts = Array.from({ length: 25 }, (_, i) => { const t = i / 4; return [t, t * t / 6]; });
  if (o.fn === 'brake') pts = Array.from({ length: 25 }, (_, i) => { const t = i / 4; const tt = Math.min(t, 5); return [t, (2 * tt - tt * tt / 5) * 1]; });
  const d = pts.map((p, i) => (i ? 'L' : 'M') + f.X(p[0]).toFixed(1) + ' ' + f.Y(p[1]).toFixed(1)).join(' ');
  return '<svg viewBox="0 0 ' + W + ' ' + H + '">' + axes(22, H - 18, W - 6, 8, 't', o.k === 'vt' ? 'v' : 'x') + '<path d="' + d + '" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function dragSVG(svg, onMove, pick) {
  let active = null;
  const pt = e => { const r = svg.getBoundingClientRect(); const vb = svg.viewBox.baseVal; return [(e.clientX - r.left) * vb.width / r.width, (e.clientY - r.top) * vb.height / r.height]; };
  svg.addEventListener('pointerdown', e => { const p = pt(e); active = pick(p, e); if (active !== null && active !== undefined) { svg.setPointerCapture(e.pointerId); onMove(active, p); e.preventDefault(); } });
  svg.addEventListener('pointermove', e => { if (active !== null && active !== undefined) onMove(active, pt(e)); });
  const end = () => { active = null; };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
}
const handle = (x, y, lab, c) => '<g><circle cx="' + x + '" cy="' + y + '" r="16" fill="' + (c || 'var(--acc)') + '" opacity=".14"/><circle cx="' + x + '" cy="' + y + '" r="7.5" fill="var(--card)" stroke="' + (c || 'var(--acc)') + '" stroke-width="3"/>' + (lab ? '<text x="' + (x + 12) + '" y="' + (y - 12) + '" font-family="var(--disp)" font-weight="700" font-size="14" fill="var(--ink)">' + lab + '</text>' : '') + '</g>';

const SIM = { raf: 0 };
const WIDGETS = {
  anat(el) {
    const ex = [['m', '5', 'kg', 'mass'], ['t', '12', 's', 'time'], ['v', '25', 'm/s', 'velocity'], ['T', '293', 'K', 'temperature']];
    let k = 0, sel = 0;
    const info = ['The <b>symbol</b> of a quantity: an agreed letter, in italics.', 'The <b>numerical value</b>: how many units we measure.', 'The <b>unit</b>: what we compare with (an agreed measure).'];
    function draw() {
      const e = ex[k];
      el.innerHTML = '<div style="text-align:center;font-size:44px;padding:14px 0" class="f">' +
        ['<var>' + e[0] + '</var>', e[1], '<span class="u">' + e[2] + '</span>'].map((h, i) => (i === 1 ? ' = ' : i === 2 ? ' ' : '') + '<button data-p="' + i + '" style="border:0;background:' + (i === sel ? 'var(--acc-soft)' : 'transparent') + ';color:' + (i === sel ? 'var(--acc)' : 'inherit') + ';border-radius:12px;padding:2px 10px;font:inherit;border-bottom:2px ' + (i === sel ? 'solid var(--acc)' : 'dashed var(--line2)') + '">' + h + '</button>').join('') +
        '</div><div style="text-align:center;min-height:48px">' + info[sel] + '<div class="cap">' + e[3] + '</div></div><div class="ctl" style="justify-content:center"><button class="chip tg" data-n>Another example →</button></div>';
    }
    el.onclick = e => { const b = e.target.closest('[data-p]'); if (b) { sel = +b.dataset.p; sfx.tap(); draw(); } if (e.target.closest('[data-n]')) { k = (k + 1) % ex.length; draw(); } };
    draw();
  },
  si(el) {
    const D = [['time', 't', 'second', 's', 'stopwatch'], ['length', 's, l, h', 'meter', 'm', 'ravnilo'], ['mass', 'm', 'kilogram', 'kg', 'balance'], ['electric current', 'I', 'amper', 'A', 'ampermeter'], ['temperature', 'T', 'kelvin', 'K', 'thermometer'], ['amount of substance', 'n', 'mol', 'mol', ''], ['luminous intensity', 'I_v', 'kandela', 'cd', '']];
    const open = new Set();
    function draw() {
      el.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px">' + D.map((d, i) => '<button data-i="' + i + '" style="text-align:left;padding:12px;border-radius:14px;border:1.5px solid ' + (open.has(i) ? 'var(--ink)' : 'var(--line)') + ';background:' + (open.has(i) ? 'var(--ink)' : 'var(--card)') + ';color:' + (open.has(i) ? 'var(--paper)' : 'var(--ink)') + ';min-height:92px;transition:all .25s"><div style="font:600 11px var(--mono);opacity:.7">' + (i + 1) + '/7</div><div style="font:700 16px var(--disp);margin:2px 0 6px">' + d[0] + '</div>' + (open.has(i) ? '<div class="f" style="font-size:17px">' + F(d[1]) + ' · [' + d[3] + ']</div><div style="font:500 11px var(--mono);opacity:.75;margin-top:3px">' + d[2] + (d[4] ? ' · ' + d[4] : '') + '</div>' : '<div style="font:500 11px var(--mono);opacity:.5">tap</div>') + '</button>').join('') + '</div>';
    }
    el.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = +b.dataset.i; open.has(i) ? open.delete(i) : open.add(i); sfx.tap(); draw(); };
    draw();
  },
  prefix(el) {
    const P = [['atto', 'a', -18], ['femto', 'f', -15], ['pico', 'p', -12], ['nano', 'n', -9], ['micro', 'µ', -6], ['milli', 'm', -3], ['centi', 'c', -2], ['deci', 'd', -1], ['', '', 0], ['deca', 'da', 1], ['hekto', 'h', 2], ['kilo', 'k', 3], ['mega', 'M', 6], ['giga', 'G', 9], ['tera', 'T', 12], ['peta', 'P', 15], ['exa', 'E', 18]];
    const ex = { '-9': 'size of a virus ~ 100 nm', '-6': 'thickness of a hair ~ 70 µm', '-3': 'thickness of a sheet ~ 0.1 mm', '-2': 'width of a finger ~ 1 cm', '3': 'a city to the next city ~ 20 km', '6': 'power of a power plant ~ MW', '9': 'processor ~ 3 GHz', '0': 'base unit' };
    let i = 11;
    function draw() {
      const p = P[i];
      el.innerHTML = '<div style="display:grid;grid-template-columns:auto 1fr;gap:18px;align-items:center;padding:6px 4px"><div style="width:96px;height:96px;border-radius:24px;background:var(--ink);color:var(--paper);display:grid;place-items:center;font:800 ' + (p[1].length > 1 ? 34 : 46) + 'px var(--disp)">' + (p[1] || '1') + '</div><div><div style="font:800 26px var(--disp);font-variation-settings:\'wdth\' 120">' + (p[0] || 'no prefix') + '</div><div class="f" style="font-size:26px">10<sup>' + String(p[2]).replace('-', '−') + '</sup></div><div class="cap">' + (p[2] ? '1 ' + p[1] + 'm = ' + (Math.abs(p[2]) <= 3 ? fmt(Math.pow(10, p[2]), 3) : '10<sup>' + String(p[2]).replace('-', '−') + '</sup>') + ' m' : '1 m') + (ex[p[2]] ? ' · ' + ex[p[2]] : '') + '</div></div></div>' +
        '<div class="ctl"><span class="cap">10⁻¹⁸</span><input type="range" min="0" max="' + (P.length - 1) + '" value="' + i + '" aria-label="Prefix"><span class="cap">10¹⁸</span></div>';
      $('input', el).oninput = e => { i = +e.target.value; draw(); $('input', el).focus(); };
    }
    draw();
  },
  target(el) {
    let mode = 0;
    const r = RNG(7); const base = Array.from({ length: 12 }, () => [r.next() * 2 - 1, r.next() * 2 - 1]);
    function draw() {
      const C = 110, pts = base.map(([a, b]) => mode === 0 ? [C + 42 + a * 9, C - 30 + b * 9] : mode === 1 ? [C + a * 52, C + b * 52] : [C + 42 + a * 40, C - 30 + b * 40]);
      el.innerHTML = '<svg viewBox="0 0 220 220">' + [100, 75, 50, 25].map((rr, i) => '<circle cx="110" cy="110" r="' + rr + '" fill="' + (i % 2 ? 'var(--card)' : 'var(--card2)') + '" stroke="var(--line2)"/>').join('') + '<path d="M110 2V218M2 110H218" stroke="var(--line)"/><circle cx="110" cy="110" r="4" fill="var(--ok)"/><text x="116" y="104" font-family="var(--mono)" font-size="9" fill="var(--ok)">true value</text>' +
        pts.map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="var(--acc)" stroke="var(--card)" stroke-width="1.5" style="transition:all .6s var(--ease)"/>').join('') + '</svg>' +
        '<div class="ctl">' + ['Systematic', 'Random', 'Both'].map((n, i) => '<button class="chip tg ' + (i === mode ? 'on' : '') + '" data-m="' + i + '">' + n + '</button>').join('') + '</div><div class="cap" style="margin-top:8px">' + ['All measurements are shifted in the same direction: the average is wrong and repeating does not help.', 'The measurements are scattered around the true value: the average of several measurements is close.', 'Scattered and shifted at the same time.'][mode] + '</div>';
    }
    el.onclick = e => { const b = e.target.closest('[data-m]'); if (b) { mode = +b.dataset.m; sfx.tap(); draw(); } };
    draw();
  },
  dots(el, o) {
    let v = [9.0, 10.0, 9.5, 10.5, 9.5];
    const f = frame({ w: 340, h: 170, xr: [8.5, 11], yr: [0, 6], xs: 0.5, ys: 7, xl: 'l [cm]', yl: '' });
    function draw() {
      const n = v.length, mean = v.reduce((s, x) => s + x, 0) / n, st = errStats(v.map(x => rnd(x, 1)), 2);
      const Y = i => 30 + i * 22;
      let s = '<svg viewBox="0 0 340 170">' + f.bg.replace(/<text[^>]*>[^<]*<\/text>/g, m => /y="1[0-9]{2}"/.test(m) && /text-anchor="middle"/.test(m) ? m : (/l \[cm\]/.test(m) ? m : '')) + '<path d="M' + f.X(mean) + ' 14V140" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4"/><text x="' + (f.X(mean) + 5) + '" y="12" font-family="var(--math)" font-style="italic" font-size="14" fill="var(--ink)">l̄ = ' + fmt(mean, 2) + '</text>';
      v.forEach((x, i) => {
        const cross = o.cross && st.dropped.has(i);
        s += '<path d="M' + f.X(mean) + ' ' + Y(i) + 'H' + f.X(x) + '" stroke="' + (cross ? 'var(--bad)' : 'var(--acc)') + '" stroke-width="3" opacity=".55"/>' + handle(f.X(x), Y(i), '', cross ? 'var(--bad)' : 'var(--acc)') +
          '<text x="' + (f.X(x) + (x >= mean ? 12 : -12)) + '" y="' + (Y(i) + 4) + '" text-anchor="' + (x >= mean ? 'start' : 'end') + '" font-family="var(--mono)" font-size="10" fill="var(--ink2)"' + (cross ? ' text-decoration="line-through"' : '') + '>' + (x - mean >= 0 ? '+' : '−') + fmt(Math.abs(rnd(x - mean, 2)), 2) + '</text>';
      });
      s += '</svg>';
      el.innerHTML = s + '<div class="ctl"><span class="read">' + v.map(x => fmt(x, 1)).join('; ') + ' cm</span></div><div class="cap">' + (o.cross ? 'We cross out ' + st.drop + ' (red). Δl = ' + fmt(rnd(st.abs, 2), 2) + ' cm, δ = ' + fmt(st.abs / st.mean * 100, 1) + ' %' : 'Drag the measurements left or right. The dashed line is the average.') + '</div>';
      const svg = $('svg', el);
      dragSVG(svg, (i, p) => { v[i] = clamp(Math.round(f.ix(p[0]) * 10) / 10, 8.6, 10.9); draw(); }, p => { let b = null, bd = 26; v.forEach((x, i) => { const d = Math.hypot(f.X(x) - p[0], Y(i) - p[1]); if (d < bd) { bd = d; b = i; } }); return b; });
    }
    draw();
  },
  slope(el, o) {
    let A = o.a || [1, 1], B = o.b || [3, 3];
    const ym = o.ymax || 5;
    const f = frame({ xr: [0, 5], yr: [0, ym], xs: 1, ys: ym > 4 ? 1 : 0.5, xl: o.xl || 't [s]', yl: o.yl || 'x [m]' });
    function draw() {
      const dx = B[0] - A[0], dy = B[1] - A[1], k = dx ? dy / dx : Infinity;
      const ext = isFinite(k) ? [[0, A[1] - k * A[0]], [5, A[1] + k * (5 - A[0])]] : null;
      let s = '<svg viewBox="0 0 340 230">' + f.bg;
      if (ext) s += '<clipPath id="cp"><rect x="' + f.L + '" y="' + f.T + '" width="' + (340 - f.L - f.R) + '" height="' + (230 - f.B - f.T) + '"/></clipPath><path clip-path="url(#cp)" d="M' + f.X(ext[0][0]) + ' ' + f.Y(ext[0][1]) + 'L' + f.X(ext[1][0]) + ' ' + f.Y(ext[1][1]) + '" stroke="var(--ink)" stroke-width="2.5"/>';
      s += '<path d="M' + f.X(A[0]) + ' ' + f.Y(A[1]) + 'H' + f.X(B[0]) + 'V' + f.Y(B[1]) + '" fill="none" stroke="var(--acc)" stroke-width="2" stroke-dasharray="5 4"/>';
      s += '<text x="' + ((f.X(A[0]) + f.X(B[0])) / 2) + '" y="' + (f.Y(A[1]) + (dy >= 0 ? 16 : -8)) + '" text-anchor="middle" font-family="var(--math)" font-style="italic" font-size="14" fill="var(--acc)">Δ' + (o.xl || 't')[0] + '</text>';
      s += '<text x="' + (f.X(B[0]) + 6) + '" y="' + ((f.Y(A[1]) + f.Y(B[1])) / 2) + '" font-family="var(--math)" font-style="italic" font-size="14" fill="var(--acc)">Δ' + (o.yl || 'x')[0] + '</text>';
      s += handle(f.X(A[0]), f.Y(A[1]), 'A') + handle(f.X(B[0]), f.Y(B[1]), 'B') + '</svg>';
      const u = o.unit ? ' ' + o.unit : '';
      el.innerHTML = s + '<div class="ctl"><span class="read f" style="font-size:18px">' + F('k = {' + fmt(dy, 2) + '|' + fmt(dx, 2) + '}') + ' = ' + (isFinite(k) ? fmt(k, 2) : '∞') + u + '</span></div><div class="cap">A(' + fmt(A[0], 2) + '; ' + fmt(A[1], 2) + ')  B(' + fmt(B[0], 2) + '; ' + fmt(B[1], 2) + ') · drag the points</div>';
      dragSVG($('svg', el), (w, p) => { const P = [clamp(Math.round(f.ix(p[0]) * 4) / 4, 0, 5), clamp(Math.round(f.iy(p[1]) * 4) / 4, 0, ym)]; if (w === 'a') A = P; else B = P; draw(); },
        p => Math.hypot(f.X(A[0]) - p[0], f.Y(A[1]) - p[1]) < 28 ? 'a' : Math.hypot(f.X(B[0]) - p[0], f.Y(B[1]) - p[1]) < 28 ? 'b' : null);
    }
    draw();
  },
  numline(el, o) {
    if (o.trip) {
      let pos = 0, s = 0, dir = 1, run = false, last = 0;
      function draw() {
        const X = x => 30 + x * 14;
        el.innerHTML = '<svg viewBox="0 0 340 120"><path d="M20 70H320" stroke="var(--ink)" stroke-width="1.5"/>' + [0, 5, 10, 15, 20].map(x => '<path d="M' + X(x) + ' 64V76" stroke="var(--ink)"/><text x="' + X(x) + '" y="92" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--ink3)">' + x + '</text>').join('') +
          '<text x="' + X(0) + '" y="110" text-anchor="middle" font-family="var(--disp)" font-weight="700" font-size="12">Home</text><text x="' + X(20) + '" y="110" text-anchor="middle" font-family="var(--disp)" font-weight="700" font-size="12">Ljubljana</text><text x="322" y="88" text-anchor="end" font-family="var(--math)" font-style="italic" font-size="13">x [km]</text>' +
          '<path d="M' + X(0) + ' 50H' + X(pos) + '" stroke="var(--acc)" stroke-width="3"/><g transform="translate(' + (X(pos) - 15) + ' 20)"><svg width="30" height="30" viewBox="0 0 100 100">' + tocka(run ? 'run' : '').replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg></g></svg>' +
          '<div class="ctl"><button class="btn sm acc" data-go>' + (s >= 40 ? 'Again' : 'Drive') + '</button><span class="sp"></span><span class="read">s = ' + fmt(s, 1) + ' km · Δx = ' + fmt(pos, 1) + ' km</span></div>';
      }
      function tick(t) {
        if (!last) last = t; const dt = Math.min(0.05, (t - last) / 1000); last = t;
        const st = 9 * dt; pos += dir * st; s += st;
        if (pos >= 20) { pos = 20; dir = -1; } if (pos <= 0 && dir < 0) { pos = 0; s = 40; run = false; draw(); return; }
        draw(); SIM.raf = requestAnimationFrame(tick);
      }
      el.onclick = e => { if (e.target.closest('[data-go]') && !run) { pos = 0; s = 0; dir = 1; run = true; last = 0; SIM.raf = requestAnimationFrame(tick); } };
      draw(); return;
    }
    let x1 = 2, x2 = -3;
    const X = x => 170 + x * 15;
    function draw() {
      const d = x2 - x1;
      let s = '<svg viewBox="0 0 340 130"><path d="M14 80H326" stroke="var(--ink)" stroke-width="1.5"/>';
      for (let x = -10; x <= 10; x++) s += '<path d="M' + X(x) + ' ' + (x % 5 ? 76 : 72) + 'V' + (x % 5 ? 84 : 88) + '" stroke="var(--ink)" stroke-width="' + (x ? 1 : 2) + '"/>' + (x % 5 === 0 ? '<text x="' + X(x) + '" y="102" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--ink3)">' + String(x).replace('-', '−') + '</text>' : '');
      s += '<text x="326" y="102" text-anchor="end" font-family="var(--math)" font-style="italic" font-size="13">x [m]</text>';
      if (d) s += '<path d="M' + X(x1) + ' 44H' + (X(x2) - Math.sign(d) * 8) + '" stroke="' + (d < 0 ? 'var(--bad)' : 'var(--acc)') + '" stroke-width="3"/><path d="M' + X(x2) + ' 44l' + (-Math.sign(d) * 10) + ' -6v12z" fill="' + (d < 0 ? 'var(--bad)' : 'var(--acc)') + '"/>';
      s += '<g><circle cx="' + X(x1) + '" cy="80" r="9" fill="var(--card)" stroke="var(--ink)" stroke-width="2.5"/><text x="' + X(x1) + '" y="122" text-anchor="middle" font-family="var(--math)" font-style="italic" font-size="13">x₁</text></g>';
      s += '<g><circle cx="' + X(x2) + '" cy="80" r="9" fill="var(--ink)"/><text x="' + X(x2) + '" y="122" text-anchor="middle" font-family="var(--math)" font-style="italic" font-size="13">x₂</text></g></svg>';
      el.innerHTML = s + '<div class="ctl"><span class="read f" style="font-size:18px">' + F('Δx = x_2 - x_1') + ' = ' + fmt(x2) + ' − (' + fmt(x1) + ') = <b style="color:' + (d < 0 ? 'var(--bad)' : 'var(--acc)') + '">' + fmt(d) + ' m</b></span></div><div class="cap">' + (d < 0 ? 'Negative displacement: the body moves in the negative direction of the axis.' : d > 0 ? 'Positive displacement: the body moves in the positive direction of the axis.' : 'No displacement.') + ' Drag x₁ (hollow) or x₂ (filled).</div>';
      dragSVG($('svg', el), (w, p) => { const x = clamp(Math.round((p[0] - 170) / 15), -10, 10); if (w === 1) x1 = x; else x2 = x; draw(); }, p => Math.abs(p[0] - X(x2)) < 18 ? 2 : Math.abs(p[0] - X(x1)) < 18 ? 1 : null);
    }
    draw();
  },
  conv(el) {
    let k = 90;
    function draw() {
      el.innerHTML = '<div style="display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;text-align:center;padding:8px 0"><div><div style="font:700 38px var(--mono);letter-spacing:-.04em">' + fmt(k, 1) + '</div><div class="lbl">km/h</div></div><div class="f" style="color:var(--acc);font-size:18px">: 3.6<br>→</div><div><div style="font:700 38px var(--mono);letter-spacing:-.04em;color:var(--acc)">' + fmt(k / 3.6, 1) + '</div><div class="lbl">m/s</div></div></div>' +
        '<div class="ctl"><input type="range" min="0" max="400" step="1" value="' + k + '" aria-label="Velocity"></div><div class="ctl">' + [[18, '5 m/s'], [50, 'town'], [90, 'regional'], [130, 'motorway'], [1224, 'sound 340 m/s']].map(([v, n]) => '<button class="chip tg" data-v="' + v + '">' + n + '</button>').join('') + '</div>';
      $('input', el).oninput = e => { k = +e.target.value; draw(); $('input', el).focus(); };
    }
    el.onclick = e => { const b = e.target.closest('[data-v]'); if (b) { k = +b.dataset.v; sfx.tap(); draw(); } };
    draw();
  },
  relative(el) {
    let frameT = 0, ph = 0, last = 0;
    function draw() {
      const off = (ph * 60) % 340;
      const trainX = frameT ? 120 : 40 + ((ph * 40) % 260);
      const bgShift = frameT ? -off : 0;
      let s = '<svg viewBox="0 0 340 150"><rect x="0" y="0" width="340" height="150" fill="var(--card)"/>';
      for (let i = -1; i < 4; i++) { const x = ((i * 120 + bgShift) % 480 + 480) % 480 - 60; s += '<g transform="translate(' + x + ' 0)"><path d="M10 110V62l24-16 24 16v48" fill="none" stroke="var(--ink3)" stroke-width="1.5"/><path d="M90 110V80" stroke="var(--ink3)" stroke-width="1.5"/><circle cx="90" cy="72" r="10" fill="none" stroke="var(--ink3)" stroke-width="1.5"/></g>'; }
      s += '<path d="M0 112H340M0 120H340" stroke="var(--ink)" stroke-width="1.5"/>';
      s += '<g transform="translate(' + trainX + ' 0)"><rect x="0" y="70" width="150" height="38" rx="10" fill="var(--ink)"/>' + [16, 50, 84].map(x => '<rect x="' + x + '" y="78" width="24" height="14" rx="3" fill="var(--paper)" opacity=".9"/>').join('') + '<circle cx="62" cy="85" r="5" fill="var(--acc)"/><circle cx="28" cy="110" r="6" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/><circle cx="122" cy="110" r="6" fill="var(--card)" stroke="var(--ink)" stroke-width="2"/></g>';
      s += '<text x="10" y="20" font-family="var(--mono)" font-size="11" fill="var(--ink2)">surroundings: ' + (frameT ? 'train (the train is at rest)' : 'station (the ground is at rest)') + '</text></svg>';
      el.innerHTML = s + '<div class="ctl"><button class="chip tg ' + (!frameT ? 'on' : '') + '" data-f="0">Surroundings: station</button><button class="chip tg ' + (frameT ? 'on' : '') + '" data-f="1">Surroundings: train</button></div><div class="cap">The passenger (blue dot) relative to the ' + (frameT ? 'train <b>is at rest</b>; houses and trees move backwards.' : 'station <b>moves</b> together with the train.') + '</div>';
    }
    function tick(t) { if (!el.isConnected) return; if (!last) last = t; ph += Math.min(0.05, (t - last) / 1000); last = t; draw(); SIM.raf = requestAnimationFrame(tick); }
    el.onclick = e => { const b = e.target.closest('[data-f]'); if (b) { frameT = +b.dataset.f; sfx.tap(); } };
    draw(); if (!reduce) SIM.raf = requestAnimationFrame(tick);
  },
  area(el) {
    let v = 3, t = 4;
    const f = frame({ xr: [0, 6], yr: [0, 5], xs: 1, ys: 1, xl: 't [s]', yl: 'v [m/s]' });
    function draw() {
      let s = '<svg viewBox="0 0 340 230">' + f.bg + '<rect x="' + f.X(0) + '" y="' + f.Y(v) + '" width="' + (f.X(t) - f.X(0)) + '" height="' + (f.Y(0) - f.Y(v)) + '" fill="var(--acc)" opacity=".16"/>' +
        '<path d="M' + f.X(0) + ' ' + f.Y(v) + 'H' + f.X(6) + '" stroke="var(--ink)" stroke-width="2.5"/><path d="M' + f.X(t) + ' ' + f.Y(v) + 'V' + f.Y(0) + '" stroke="var(--acc)" stroke-dasharray="4 4" stroke-width="2"/>' +
        '<text x="' + ((f.X(0) + f.X(t)) / 2) + '" y="' + ((f.Y(v) + f.Y(0)) / 2 + 5) + '" text-anchor="middle" font-family="var(--math)" font-style="italic" font-size="16" fill="var(--acc)">x = ' + fmt(v * t, 2) + ' m</text>' + handle(f.X(t), f.Y(v), '') + '</svg>';
      el.innerHTML = s + '<div class="ctl"><span class="read f" style="font-size:18px">' + F('x = v * t') + ' = ' + fmt(v, 2) + ' m/s · ' + fmt(t, 2) + ' s = <b style="color:var(--acc)">' + fmt(v * t, 2) + ' m</b></span></div><div class="cap">Drag the corner of the rectangle.</div>';
      dragSVG($('svg', el), (w, p) => { t = clamp(Math.round(f.ix(p[0]) * 2) / 2, 0.5, 6); v = clamp(Math.round(f.iy(p[1]) * 2) / 2, 0.5, 5); draw(); }, p => Math.hypot(f.X(t) - p[0], f.Y(v) - p[1]) < 34 ? 1 : null);
    }
    draw();
  },
  segments(el) {
    let T = 0.6;
    const seg = [[0, 1, 20], [1, 1.25, 0], [1.25, 1.75, 30]];
    const xAt = t => { let x = 0; for (const [a, b, v] of seg) { if (t > a) x += v * (Math.min(t, b) - a); } return x; };
    const vAt = t => (seg.find(([a, b]) => t >= a && t <= b) || [0, 0, 0])[2];
    const fv = frame({ w: 340, h: 170, xr: [0, 1.75], yr: [0, 30], xs: 0.25, ys: 10, xl: 't [h]', yl: 'v [km/h]' });
    const fx = frame({ w: 340, h: 170, xr: [0, 1.75], yr: [0, 40], xs: 0.25, ys: 10, xl: 't [h]', yl: 'x [km]' });
    function draw() {
      let a = '<svg viewBox="0 0 340 170">' + fv.bg;
      seg.forEach(([s0, s1, v]) => { a += '<rect x="' + fv.X(s0) + '" y="' + fv.Y(v) + '" width="' + (fv.X(Math.min(s1, Math.max(s0, T))) - fv.X(s0)) + '" height="' + (fv.Y(0) - fv.Y(v)) + '" fill="var(--acc)" opacity=".16"/><path d="M' + fv.X(s0) + ' ' + fv.Y(v) + 'H' + fv.X(s1) + '" stroke="var(--ink)" stroke-width="2.5"/>'; });
      a += '<path d="M' + fv.X(T) + ' 14V' + fv.Y(0) + '" stroke="var(--acc)" stroke-width="1.5"/></svg>';
      let b = '<svg viewBox="0 0 340 170">' + fx.bg; let d = ''; for (let t = 0; t <= 1.75001; t += 0.05) d += (t ? 'L' : 'M') + fx.X(t).toFixed(1) + ' ' + fx.Y(xAt(t)).toFixed(1);
      b += '<path d="' + d + '" fill="none" stroke="var(--ink)" stroke-width="2.5"/>' + handle(fx.X(T), fx.Y(xAt(T)), '') + '</svg>';
      el.innerHTML = a + b + '<div class="ctl"><input type="range" min="0" max="1.75" step="0.05" value="' + T + '" aria-label="Time"></div><div class="ctl"><span class="read">t = ' + fmt(T, 2) + ' h · v = ' + vAt(T) + ' km/h · x = ' + fmt(xAt(T), 1) + ' km</span></div><div class="cap">The shaded area under v(t) is the distance up to the chosen moment.</div>';
      $('input', el).oninput = e => { T = +e.target.value; draw(); $('input', el).focus(); };
    }
    draw();
  },
  lab(el) {
    const D = [[15, 1.45], [30, 3.65], [45, 4.45], [60, 5.70]]; let n = 100;
    const f = frame({ w: 340, h: 230, xr: [0, 200], yr: [0, 20], xs: 50, ys: 5, xl: 'n', yl: 'd [mm]' });
    function draw() {
      let s = '<svg viewBox="0 0 340 230">' + f.bg + '<path d="M' + f.X(0) + ' ' + f.Y(0) + 'L' + f.X(200) + ' ' + f.Y(20.6) + '" stroke="var(--ink)" stroke-width="2"/>' +
        D.map(p => '<circle cx="' + f.X(p[0]) + '" cy="' + f.Y(p[1]) + '" r="5" fill="var(--bad)"/>').join('') +
        '<path d="M' + f.X(n) + ' ' + f.Y(0) + 'V' + f.Y(0.103 * n) + 'H' + f.X(0) + '" fill="none" stroke="var(--acc)" stroke-dasharray="4 4" stroke-width="1.5"/>' + handle(f.X(n), f.Y(0.103 * n), '') + '</svg>';
      el.innerHTML = s + '<div class="ctl"><input type="range" min="10" max="200" step="10" value="' + n + '" aria-label="Number of sheets"></div><div class="ctl"><span class="read f" style="font-size:17px">' + F('d_n = k * n') + ' = 0.103 mm · ' + n + ' = <b style="color:var(--acc)">' + fmt(0.103 * n, 1) + ' mm</b></span></div><div class="cap">Red: the lab measurements (15, 30, 45, 60 sheets). The slope of the line = the thickness of one sheet.</div>';
      $('input', el).oninput = e => { n = +e.target.value; draw(); $('input', el).focus(); };
    }
    draw();
  },
  sim(el, o) {
    let v0 = o.v0 || 0, a = o.a || 1, t = 0, run = false, last = 0;
    const neg = a < 0, Tm = 6;
    const vMax = Math.max(12, v0 + Math.max(0, a) * Tm), xMax = Math.max(10, v0 * Tm + Math.max(0, a) * Tm * Tm / 2);
    const state = tt => { let v = v0 + a * tt, x = v0 * tt + a * tt * tt / 2; if (neg && v < 0) { const ts = -v0 / a; v = 0; x = v0 * ts + a * ts * ts / 2; } return [v, x]; };
    const fv = frame({ w: 340, h: 160, xr: [0, Tm], yr: [0, Math.ceil(vMax / 4) * 4], xs: 1, ys: Math.ceil(vMax / 4), xl: 't [s]', yl: 'v [m/s]' });
    const fx = frame({ w: 340, h: 160, xr: [0, Tm], yr: [0, Math.ceil(xMax / 5) * 5], xs: 1, ys: Math.ceil(xMax / 5), xl: 't [s]', yl: 'x [m]' });
    function curve(fr, idx) { let d = ''; for (let s = 0; s <= t + 1e-9; s += 0.05) { const st = state(s); d += (s ? 'L' : 'M') + fr.X(s).toFixed(1) + ' ' + fr.Y(st[idx]).toFixed(1); } return d; }
    function draw() {
      const [v, x] = state(t);
      const trackX = 20 + 290 * clamp(x / (Math.ceil(xMax / 5) * 5), 0, 1);
      let s = '<svg viewBox="0 0 340 70"><path d="M14 56H326" stroke="var(--ink)" stroke-width="1.5"/>';
      for (let i = 0; i <= 10; i++) s += '<path d="M' + (20 + 29 * i) + ' 52V60" stroke="var(--ink3)"/>';
      s += '<g transform="translate(' + (trackX - 22) + ' 6)"><svg width="44" height="44" viewBox="0 0 100 100">' + tocka(run && v > 0.1 ? 'run' : '').replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg></g></svg>';
      const big = o.mode === 'speedo' ? '<div style="display:flex;align-items:baseline;justify-content:center;gap:8px;padding:6px 0"><span style="font:700 54px var(--mono);letter-spacing:-.05em;color:var(--acc)">' + fmt(v, 1) + '</span><span class="lbl">m/s after ' + fmt(t, 1) + ' s</span></div>' : '';
      const g1 = '<svg viewBox="0 0 340 160">' + fv.bg + '<path d="' + curve(fv, 0) + '" fill="none" stroke="var(--acc)" stroke-width="3"/></svg>';
      const g2 = '<svg viewBox="0 0 340 160">' + fx.bg + '<path d="' + curve(fx, 1) + '" fill="none" stroke="var(--ink)" stroke-width="3"/></svg>';
      el.innerHTML = s + big + (o.mode === 'xt' ? g2 + g1 : g1 + (o.mode === 'speedo' ? '' : g2)) +
        '<div class="ctl"><button class="ibtn" data-p aria-label="' + (run ? 'Stop' : 'Run') + '">' + (run ? IC.pause : IC.play) + '</button><button class="ibtn" data-r aria-label="Znova">' + IC.reset + '</button><span class="read">t = ' + fmt(t, 1) + ' s · v = ' + fmt(v, 1) + ' m/s · x = ' + fmt(x, 1) + ' m</span></div>' +
        '<div class="ctl"><span class="cap" style="width:54px">v₀ ' + fmt(v0) + '</span><input type="range" data-s="v0" min="0" max="' + (neg ? 14 : 8) + '" step="1" value="' + v0 + '" aria-label="Initial velocity"></div>' +
        '<div class="ctl"><span class="cap" style="width:54px">a ' + fmt(a) + '</span><input type="range" data-s="a" min="' + (neg ? -4 : 0.5) + '" max="' + (neg ? -0.5 : 3) + '" step="0.5" value="' + a + '" aria-label="Acceleration"></div>';
      $$('input[data-s]', el).forEach(inp => inp.oninput = e => { const k = e.target.dataset.s; if (k === 'v0') v0 = +e.target.value; else a = +e.target.value; t = 0; run = false; cancelAnimationFrame(SIM.raf); draw(); });
    }
    function tick(ts) { if (!el.isConnected || !run) return; if (!last) last = ts; t = Math.min(Tm, t + Math.min(0.05, (ts - last) / 1000)); last = ts; draw(); if (t >= Tm) { run = false; draw(); return; } SIM.raf = requestAnimationFrame(tick); }
    el.onclick = e => {
      if (e.target.closest('[data-p]')) { run = !run; if (run) { if (t >= Tm) t = 0; last = 0; SIM.raf = requestAnimationFrame(tick); } else cancelAnimationFrame(SIM.raf); draw(); }
      if (e.target.closest('[data-r]')) { run = false; t = 0; cancelAnimationFrame(SIM.raf); draw(); }
    };
    draw();
  },
};

function renderVadba() {
  const wrongN = S.wrong.length, ok12 = e12ok();
  const mode = (m, icon, h, p, extra, cls) => '<button class="mode ' + (cls || '') + '" data-m="' + m + '"><span class="ic">' + icon + '</span><h3>' + h + '</h3><p>' + p + '</p>' + (extra || '') + '</button>';
  ROOT().innerHTML = topbar() + '<div class="ptitle"><div class="lbl">Practice</div><h1>Drill</h1></div>' +
    '<section class="card drillhero ticks"><div class="dh"><div><div class="lbl">' + E12MARK + '</div><h2>Choose the kind of practice</h2><p>Tasks from the bank right away, while E12 writes new ones at your difficulty. After a mistake Dot explains it step by step.</p></div><button class="btn acc" data-m="drill">Build a drill <span class="ar">→</span></button></div>' +
      '<div class="vchips">' + VAJE.map(v => '<button class="vchip" data-vq="' + v[0] + '"><span class="vi">' + iv(v[0], 18) + '</span><span><b>' + v[1] + '</b><small>' + v[2] + '</small></span></button>').join('') + '</div></section>' +
    '<div class="grid3">' +
      (ok12 ? mode('sim', ic('test', 22), 'Practice test', '45 minutes, 30 points. You solve on paper, E12 grades strictly and circles the errors.', '', 'e12') : '<button class="mode acc" data-m="test"><span class="ic">' + IC.test + '</span><h3>Assessment</h3><p>12 tasks, from level 2.</p></button>') +
      (ok12 ? mode('talk', iv('wave', 22), 'Talk with Dot', 'You speak aloud, Dot listens, answers by voice and draws graphs and equations.', '', 'e12') : '') +
      mode('proc', iv('proc', 22), 'Working', 'You write the working as in your notebook, the calculator works it out as you go' + (ok12 ? ', E12 checks every step.' : '.')) +
      mode('eq', iv('eq', 22), 'Rearranging equations', 'Express the unknown step by step. ' + Object.keys(S.eqs || {}).length + ' of ' + eqItems().length + ' solved.') +
      mode('fix', IC.fix, 'Mistakes', wrongN ? wrongN + ' ' + plural(wrongN, 'task waiting', 'tasks waiting', 'tasks waiting', 'tasks waiting') : 'No mistakes.') +
      mode('paper', IPP.cam, 'On paper', 'Solve on paper, take a photo, E12 grades your working.', (S.paper || []).length ? '<span class="chip">' + S.paper.length + ' grades</span>' : '', 'paper') +
    '</div>' +
    '<details class="card more"><summary><span class="lbl">More</span><span class="mono">' + (ok12 ? 'assessment, mixed, oral, camera, E12 tools' : 'assessment, mixed, E12') + '</span></summary><div class="morel">' +
      (ok12 ? '<button class="chip" data-m="test">Assessment (12 tasks)</button>' : '') + '<button class="chip" data-m="mix">Mixed</button>' +
      (ok12 ? '<button class="chip" data-m="talk">' + iv('wave', 14) + ' Talk with Dot</button><button class="chip" data-m="oral">' + ic('mic', 14) + ' Oral exam</button><button class="chip" data-m="live">' + ic('eye', 14) + ' Live camera</button>' : '') +
      '<button class="chip" data-m="e12">' + (ok12 ? 'All E12 tools' : 'E12 · connect your key') + '</button></div></details>' +
    '<div class="card pad" style="margin-top:14px"><div class="lbl" style="margin-bottom:12px">Accuracy per station</div><div class="bars">' + LESSONS.map(l => { const a = lessonAcc(l.id); return '<div class="bar"><span class="n">' + l.n + '</span><div><span class="t">' + esc(l.title) + '</span><div class="tr"><i style="width:' + (a === null ? 0 : a * 100) + '%;background:' + (a === null ? 'transparent' : a >= 0.8 ? 'var(--ok)' : a >= 0.6 ? 'var(--ink)' : 'var(--bad)') + '"></i></div></div><span class="v">' + (a === null ? 'none' : Math.round(a * 100) + ' %') + '</span></div>'; }).join('') + '</div></div>';
  const chs = new Set(CHAPTERS.map(c => c.id));
  ROOT().onclick = e => {
    const c = e.target.closest('[data-ch]');
    if (c) { const id = c.dataset.ch; chs.has(id) && chs.size > 1 ? chs.delete(id) : chs.add(id); c.classList.toggle('on', chs.has(id)); return; }
    const vq = e.target.closest('[data-vq]'); if (vq) { sfx.tap(); openDrill({ vrsta: vq.dataset.vq, lids: vajaLids(vq.dataset.vq, examLessons()) }); return; }
    const m = e.target.closest('[data-m]'); if (!m) return; sfx.tap();
    const k = m.dataset.m;
    if (k === 'test') startPractice('test', { lessons: LESSONS.map(l => l.id) });
    else if (k === 'paper') openPaperList();
    else if (k === 'e12') openE12Hub();
    else if (k === 'drill') openDrill();
    else if (k === 'sim') openTestMaker();
    else if (k === 'proc') openProc();
    else if (k === 'eq') openEq();
    else if (k === 'talk') openTalk();
    else if (k === 'oral') openOralSetup();
    else if (k === 'live') openLiveSetup();
    else startPractice(k);
  };
}

function renderZvezek(qs) {
  qs = qs || '';
  const norm2 = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const strip = h => h.replace(/<[^>]+>/g, '');
  const qn = norm2(qs);
  const blocks = LESSONS.map(l => {
    const rows = l.sheet.filter(r => !qn || norm2(strip(r[0] + ' ' + r[1] + ' ' + l.title)).includes(qn));
    if (!rows.length) return '';
    return '<section class="card zv"><div class="hd"><span class="zi">' + licon(l.id) + '</span><span class="n">' + l.n + '</span><h3>' + esc(l.title) + '</h3><span class="sp"></span><button class="chip tg" data-go="l-' + l.id + '">Open</button></div><dl>' + rows.map(r => '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>').join('') + '</dl></section>';
  }).join('');
  if (!$('#zvq')) {
    ROOT().innerHTML = topbar() + '<div class="ptitle"><div class="lbl">Notes</div><h1>Formulas and concepts</h1></div><label class="search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="zvq" placeholder="e.g. acceleration, error, km/h" autocomplete="off"></label><div id="zvl"></div>';
    $('#zvq').addEventListener('input', e => renderZvezek(e.target.value));
    ROOT().onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); };
  }
  $('#zvl').innerHTML = blocks || '<div class="card pad muted">No results for »' + esc(qs) + '«.</div>';
}

const VK = { n: ['New', 'acc'], i: ['Improved', 'ink'], p: ['Fix', 'bad'] };
const dfmt = d => { const [y, m, dd] = d.split('-').map(Number); return dd + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1] + ' ' + y; };
function renderVersions() {
  ROOT().innerHTML = topbar('<button class="ibtn" data-go="profil" aria-label="Nazaj">' + IC.back + '</button>') +
    '<div class="ptitle"><div class="lbl">Delta Physics</div><h1>Versions</h1></div>' +
    '<ol class="vtl">' + VERSIONS.map((r, i) => '<li class="' + (i === 0 ? 'cur' : '') + '" style="--i:' + i + '"><span class="vn mono">' + r.v + '</span><div class="card vc' + (i === 0 ? ' sheet' : '') + '"><div class="vh"><b>' + esc(r.t) + '</b><span class="mono vd">' + dfmt(r.d) + '</span>' + (i === 0 ? '<span class="chip acc">current</span>' : '') + '</div><ul>' +
      r.c.map(c => '<li><span class="vk ' + VK[c[0]][1] + '">' + VK[c[0]][0] + '</span><span>' + esc(c[1]) + '</span></li>').join('') + '</ul></div></li>').join('') + '</ol>';
  ROOT().onclick = e => { const b = e.target.closest('[data-go]'); if (b) { sfx.tap(); go(b.dataset.go); } };
}
function whatsNew() {
  const seen = S.pref.ver;
  if (seen === APP_VER) return;
  const had = (S.tot || 0) > 0 || S.runs.length > 0 || Object.values(S.L).some(l => l.exp || l.n);
  S.pref.ver = APP_VER; save();
  if (!had) return;
  const fresh = VERSIONS.slice(0, Math.max(1, VERSIONS.findIndex(r => r.v === seen)));
  const items = fresh.slice(0, 2).flatMap(r => r.c).slice(0, 5);
  const d = document.createElement('div'); d.className = 'modal wn';
  d.innerHTML = '<div class="card pad sheet" role="dialog" aria-modal="true"><div class="wnh"><span class="wnv mono">v' + APP_VER + '</span><div><div class="lbl">What\'s new</div><h3>' + esc(VERSIONS[0].t) + '</h3></div></div><ul class="wnl">' +
    items.map(c => '<li><span class="vk ' + VK[c[0]][1] + '">' + VK[c[0]][0] + '</span><span>' + esc(c[1]) + '</span></li>').join('') + '</ul><div class="row"><button class="btn ghost" data-all>All</button><button class="btn acc" data-ok>Great <span class="ar">→</span></button></div></div>';
  document.body.appendChild(d); sfx.level();
  const wl = d.querySelector('.wnl'); const fade = () => wl.classList.toggle('more', wl.scrollHeight - wl.scrollTop - wl.clientHeight > 4); wl.addEventListener('scroll', fade, { passive: true }); requestAnimationFrame(fade);
  d.onclick = e => { if (e.target === d || e.target.closest('[data-ok]')) d.remove(); else if (e.target.closest('[data-all]')) { d.remove(); go('razlicice'); } };
}
function renderProfil() {
  const u = USER, acc = accuracy(), st = streak();
  const name = u ? (u.name || u.email.split('@')[0]) : 'Your progress';
  const ini = name.trim().charAt(0).toUpperCase() || 'Δ';
  ROOT().innerHTML = topbar() + '<div class="ptitle"><div class="lbl">Profile</div><h1>' + esc(name) + '</h1></div>' +
    '<div class="card prof ticks"><span class="av">' + (u && u.avatar ? '<img src="' + esc(u.avatar) + '" alt="" referrerpolicy="no-referrer">' : ini) + '</span><div><b>' + (u ? 'Account' : 'No account') + '</b><span class="muted" style="font-size:14px">' + (u ? esc(u.email) : 'Progress is stored only in this browser.') + '</span><div style="margin-top:6px">' + (u ? '<span class="sync"></span>' : '') + '</div></div></div>' +
    '<div class="stats" style="margin-top:14px"><div class="card stat"><div class="lbl">Total distance</div><b>' + fmtDist(S.tot || 0) + '</b></div><div class="card stat"><div class="lbl">Accuracy</div><b>' + (acc === null ? 0 : Math.round(acc * 100)) + '<small> %</small></b></div><div class="card stat"><div class="lbl">Days in a row</div><b>' + st + '</b></div></div>' +
    '<div class="card" style="margin-top:14px"><div class="set"><div><b>Assessment date</b></div><span class="sp"></span><input type="date" id="exam" value="' + esc(S.pref.exam || '') + '"></div>' +
    '<div class="set"><div><b>Sound</b></div><span class="sp"></span><button class="sw ' + (S.pref.sound ? 'on' : '') + '" id="snd" aria-label="Zvok"></button></div>' +
        '<button class="set setlink" data-go="razlicice"><span class="vi">' + IC.fix.replace('M4 12a8 8 0 1 0 3-6.2', 'M4 12a8 8 0 1 0 3-6.2M12 8v4l3 2') + '</span><div><b>Versions</b></div><span class="sp"></span><span class="chip acc mono">v' + APP_VER + '</span><span class="ar f">→</span></button>' +
        '<div class="set"><div><b>Reset progress</b></div><span class="sp"></span><button class="btn sm ghost" id="rst">Reset</button></div></div>' +
    e12ProfileCard() + '<div class="cta" style="position:static"><p class="muted" style="font-size:13px;text-align:center">Delta is open source. Code: <a href="https://github.com/nikb12e/delta-physics" target="_blank" rel="noopener">github.com/nikb12e/delta-physics</a></p></div>';
  setSync(sync.state);
  bindE12Profile();
  $('#exam').onchange = e => { S.pref.exam = e.target.value; save(); toast(e.target.value ? 'Date saved.' : 'Date removed.'); };
  $('#snd').onclick = e => { S.pref.sound = S.pref.sound ? 0 : 1; e.currentTarget.classList.toggle('on', !!S.pref.sound); save(); sfx.tap(); };
  $('#rst').onclick = () => ask('Delete all progress?', 'Stations, statistics and mistakes will be deleted.', 'Delete', () => { const pref = S.pref; S = BLANK(); S.pref = pref; save(); toast('Progress reset.'); renderProfil(); });
}

let eyeRaf = 0, eyeP = null;
addEventListener('pointermove', e => { eyeP = [e.clientX, e.clientY]; if (!eyeRaf && !reduce) eyeRaf = requestAnimationFrame(() => { eyeRaf = 0; $$('.tocka .pu').forEach(pu => { const r = pu.closest('svg').getBoundingClientRect(); if (!r.width) return; const dx = eyeP[0] - (r.left + r.width * .54), dy = eyeP[1] - (r.top + r.height * .5); const d = Math.hypot(dx, dy) || 1, m = Math.min(2.6, d / 60); pu.style.transform = 'translate(' + (dx / d * m).toFixed(2) + 'px,' + (dy / d * m).toFixed(2) + 'px)'; }); }); }, { passive: true });
document.addEventListener('click', e => { const w = e.target.closest('.tockaWrap, .tocka-on-map'); if (!w) return; const t = $('.tocka', w); t.classList.remove('happy'); void t.getBoundingClientRect(); t.classList.add('happy'); sfx.boing(); });

if (!reduce && window.matchMedia && matchMedia('(pointer: fine)').matches) {
  let tEl = null;
  addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('[data-tilt]');
    if (tEl && tEl !== el) { tEl.style.transform = ''; tEl = null; }
    if (!el) return; tEl = el;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = 'perspective(900px) rotateX(' + (-y * 5).toFixed(2) + 'deg) rotateY(' + (x * 6).toFixed(2) + 'deg) translateY(-2px)';
  }, { passive: true });
}

if (/[?&]debug=1/.test(location.search)) window.__dz = { milestone: i => milestone(MILES[i || 0]), levelUp, burst, runTasks, SES: () => SES, openPaperList, openPaper, paperTask, renderGrade, PP, E12, openE12Hub, openOral, openLiveSetup, openLive, openChat, openTestMaker, showTest, openBug, openLab, openLast10, openReady, openPad, renderProfil, VOX, openStop, prefetchStop, S: () => S, drawMap, gradeNow, openDrill, startDrill, ctxQ, fabMenu, fabSync, grafSVG, TUT, openTalk, openProc, openEq, eqRun, mathHTML, mparse, mev, mapply, meqCheck, procEval, vizStream, vizHTML, makeDuplex, isEcho, checkNum, e12Near, tutorVoice, openTutor };

function vvWatch() {
  const vv = window.visualViewport; if (!vv) return;
  const root = document.documentElement.style;
  let raf = 0;
  const upd = () => { raf = 0;
    const kb = innerHeight - vv.height > 120 && document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && !document.activeElement.readOnly;
    root.setProperty('--vvh', vv.height + 'px'); root.setProperty('--vvt', vv.offsetTop + 'px');
    document.body.classList.toggle('kb', !!kb);
    if (kb) setTimeout(() => { const a = document.activeElement; if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' }); }, 30);
  };
  const q = () => { if (!raf) raf = requestAnimationFrame(upd); };
  vv.addEventListener('resize', q); vv.addEventListener('scroll', q);
  document.addEventListener('focusin', () => setTimeout(q, 60)); document.addEventListener('focusout', () => setTimeout(q, 60));
}

function navAutoHide() {
  let ly = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY; if (Math.abs(y - ly) < 10) return;
    const end = innerHeight + y >= document.documentElement.scrollHeight - 48;
    document.body.classList.toggle('navhide', y > ly && y > 140 && !end);
    ly = y;
  }, { passive: true });
  addEventListener('hashchange', () => document.body.classList.remove('navhide'));
}
function boot() {
  vvWatch(); navAutoHide();
  document.body.classList.add('dz');
  S = norm(lsGet(KEY));
  if (!$('#dz-app')) { const a = document.createElement('main'); a.id = 'dz-app'; document.body.appendChild(a); }
  addEventListener('hashchange', route);
  e12refresh();
  route();
  setTimeout(whatsNew, 700);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
