// Delta Physics build: inlines styles and scripts into one self-contained site/index.html.
// Usage: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';

const r = f => readFileSync(new URL('./src/' + f, import.meta.url), 'utf8');
const modules = ['paper.js', 'tutor.js', 'practice.js', 'math.js'].map(r).join('\n');
const app = r('app.js').replace('/*@@MODULES@@*/', () => modules);
const js = [r('content.js'), r('bank.js'), r('ai.js'), app].join('\n');
const html = r('head.html') + '<style>' + r('styles.css') + '</style>\n</head>\n<body class="dz">\n' +
  '<noscript><p style="padding:24px;font:16px system-ui">Delta Physics needs JavaScript.</p></noscript>\n' +
  '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>\n</body>\n</html>\n';

mkdirSync(new URL('./site/', import.meta.url), { recursive: true });
writeFileSync(new URL('./site/index.html', import.meta.url), html);
for (const f of readdirSync(new URL('./public/', import.meta.url))) copyFileSync(new URL('./public/' + f, import.meta.url), new URL('./site/' + f, import.meta.url));
console.log('site/index.html', (html.length / 1024).toFixed(0) + ' KB');
