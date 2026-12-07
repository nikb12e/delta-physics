# Delta Physics

A physics learning app for the first year of high school: measurement, units, errors, graphs and motion. Every topic starts with a step by step explanation with interactive figures, then moves to generated tasks from easy to hard. An optional AI tutor (E12) grades photographed handwritten solutions, writes new tasks, gives hints and talks with you by voice.

This is the open source English edition of Delta, which I built from my own school notes in December 2026. The original runs in Slovenian at [fizika.xtrslab.com](https://fizika.xtrslab.com).

| Path | Explanation | Task | Notes |
|---|---|---|---|
| ![Path](docs/path.png) | ![Explanation](docs/explanation.png) | ![Task](docs/task.png) | ![Notes](docs/notes.png) |

## What is inside

- **17 stations in two chapters:** Measurement (quantities, SI units, prefixes, derived quantities, errors, averages, graphs, a lab) and Motion (position, velocity, uniform and accelerated motion, braking).
- **132 seeded task generators** across 13 kinds of interactive figures. The same seed always gives the same task, so a wrong answer can be retried with the same numbers.
- **Five task types:** multiple choice, graph choice, true or false, numeric answers with a physics keyboard (minus, scientific notation) and matching pairs. Numeric answers accept sensible rounding.
- **Learning loop:** a daily distance goal, velocity milestones, level ups, streaks, a mistakes round, a session review and a weekly graph.
- **Notes:** a searchable sheet of every formula and concept.
- **A synthesized sound set** made with Web Audio (no audio files), plus a vernier caliper menu and Dot, a point body mascot.

### E12, the AI tutor (optional, bring your own key)

Add your own [OpenRouter](https://openrouter.ai/keys) key in **Profile**. The key is stored only in your browser's localStorage, and requests go straight from the browser to openrouter.ai. Without a key, everything above still works.

With a key you get:

- **On paper:** solve a task on paper, take a photo, and E12 grades every part (data, conversions, equation, substitution with units, result) and circles the errors on your photo.
- **Practice test:** a 45 minute, 30 point test written live by E12, then graded very strictly from photos.
- **Ask Dot, hints and explanations:** Socratic hints in three levels, "explain step by step", "another method" and "similar example", with answers that render equations, derivations, graphs and motion animations.
- **Talk with Dot and oral exam:** a voice loop (browser voice detection, speech to text, a streamed answer, text to speech) that you can interrupt.
- **Live camera:** Dot watches you solve on paper and speaks up when a decision model judges it worthwhile.
- **Working with a calculator and rearranging equations:** a local math engine evaluates every line with units; E12 checks the reasoning.
- **Drill:** tasks written by E12 are checked by calculation and saved to a local task bank for later.

Default models (set in `src/ai.js`, all through OpenRouter): `anthropic/claude-haiku-5.5` for vision, grading and chat, `deepseek/deepseek-v4.1-flash-1017` for writing tasks, `liquid/d1.3-ultra` for decisions, `typesafe/jev-1.14` for locating errors on photos, and ElevenLabs `scribe-v2` and `eleven-v4-turbo` for voice. You pay OpenRouter directly for what you use.

## Run it

No dependencies. You need Node.js 18 or newer only for the build step.

```bash
node build.mjs        # writes site/index.html (one self contained file) and copies the icons
npx serve site        # or any static server
```

`site/` is committed, so you can also deploy that folder as is to Cloudflare Pages, GitHub Pages or Netlify.

## Project structure

```
src/
  content.js    lessons, explanations, notebook sheets and task generators
  bank.js       extra stations, textbook style tasks and multi part "on paper" tasks
  ai.js         E12 in the browser: prompts, JSON repair, task checking, local task bank
  app.js        views, sessions, interactive figures, sound, local progress
  paper.js      on paper grading
  tutor.js      Dot: chat, hints, oral exam, live camera, practice test, tools hub
  practice.js   drill, explanation panel, the Dot button, live test builder
  math.js       math parser and rendering, visual answers, voice loop, calculator, equations
  styles.css    the whole UI
  head.html     document head
build.mjs       inlines everything into site/index.html
```

The code is plain JavaScript with no framework. Some internal identifiers and the JSON keys that the AI returns keep their original Slovenian names.

## Privacy

There is no backend, no account and no analytics. Progress, settings, the task bank and your key stay in your browser. Photos and audio are sent to OpenRouter only when you use an E12 feature.

## License

MIT, see [LICENSE](LICENSE).
