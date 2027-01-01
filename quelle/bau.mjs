// Baut aus der lesbaren Quelle die schnelle Fassung: eine Programmdatei, eine Gestaltungsdatei, eigene Schriften.
// node quelle/bau.mjs <Ziel> [web|artefakt]   (web = eigene Website mit Startbildschirm und Offline-Speicher)
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const need = createRequire(import.meta.url),
  esbuild = (() => {
    for (const p of ['esbuild', '/opt/npm-tools/node_modules/esbuild'])
      try {
        return need(p);
      } catch {}
    throw Error('esbuild fehlt. npm install esbuild');
  })();
const Q = path.dirname(new URL(import.meta.url).pathname) + '/',
  Z = path.resolve(process.argv[2] || Q + '../') + '/',
  web = (process.argv[3] || 'web') == 'web',
  lies = f => fs.readFileSync(Q + f, 'utf8'),
  ZIEL = ['safari15', 'chrome94', 'firefox100'],
  kurz = b => createHash('sha256').update(b).digest('hex').slice(0, 10);
fs.mkdirSync(Z, { recursive: true });
const html = lies('index.html'),
  teile = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
if (teile.length < 20) throw Error('Programmteile in index.html nicht gefunden');
// Alle Teile laufen im selben Namensraum, deshalb schlicht aneinandergehängt
const js = await esbuild.transform(teile.map(lies).join('\n;\n'), {
    loader: 'js',
    minify: true,
    target: ZIEL,
    charset: 'utf8',
    legalComments: 'none',
  }),
  css = await esbuild.transform(web ? lies('app.css') : lies('app.css').replace(/@font-face\s*\{[^}]*\}\s*/g, ''), {
    loader: 'css',
    minify: true,
    target: ZIEL,
    charset: 'utf8',
    legalComments: 'none',
  });
for (const w of [...js.warnings, ...css.warnings]) console.warn('Hinweis:', w.text, w.location?.lineText?.slice(0, 120) || '');
// Kennung der ganzen Fassung. Sie steht in der Seite, im Programm und im Offline-Speicher, daran fällt jede Mischung auf
const mini = async (t, loader) =>
    (await esbuild.transform(t, { loader, minify: true, target: ZIEL, charset: 'utf8' })).code.trim(),
  schriften = Object.fromEntries(
    fs
      .readdirSync(Q + 'schrift')
      .filter(f => /woff2$/.test(f))
      .map(f => [f, kurz(fs.readFileSync(Q + 'schrift/' + f))]),
  ),
  mitV = t => t.replace(/schrift\/(\w+\.woff2)/g, (x, f) => `${x}?v=${schriften[f]}`),
  sofort = web ? await mini(lies('sofort.js'), 'js') : '',
  stil = web ? mitV(css.code).trim() : css.code,
  V = kurz(js.code + stil + sofort + html + lies('kopf_web.html') + lies('sw.js') + lies('manifest.json')),
  programm = web
    ? `if(document.documentElement.dataset.v!="${V}"){window.ap0?.rette(1);throw Error("Fassungen gemischt")}\n` + js.code
    : js.code;
fs.writeFileSync(Z + 'ap.js', programm);
fs.writeFileSync(Z + 'ap.css', stil);
fs.mkdirSync(Z + 'schrift', { recursive: true });
for (const f of fs.readdirSync(Q + 'schrift')) fs.copyFileSync(Q + 'schrift/' + f, Z + 'schrift/' + f);
let h = html.replace(/<script src="[^"]+"><\/script>\n?/g, '');
if (web) {
  // Gestaltung steckt in der Seite: ein Weg weniger bis zum ersten Bild, und sie passt immer zur Seite
  const kopf = mitV(lies('kopf_web.html').trim()).replace(
    '<!--programm-->',
    () => `<script defer src="ap.js?v=${V}" fetchpriority="high" onerror="ap0.rette()"></script>`,
  );
  h = h
    .replace('<html lang="de">', `<html lang="de" data-v="${V}">`)
    .replace('<link rel="stylesheet" href="app.css">\n', '')
    .replace('</head>', () => `${kopf}\n<style>${stil}.sb main>*{visibility:hidden}</style>\n<script>${sofort}</script>\n</head>`)
    .replace('<button id="cap"', '<script>ap0.male()</script>\n<button id="cap"');
  for (const t of [`data-v="${V}"`, 'ap0.male()', 'ap.js?v=']) if (!h.includes(t)) throw Error('Seite unvollständig: ' + t);
} else
  // In Claude kommen die Schriften von Google Fonts, dort ist das der vorgesehene Weg
  h = h
    .replace('<link rel="stylesheet" href="app.css">', '<link rel="stylesheet" href="ap.css"><script defer src="ap.js"></script>')
    .replace(
      '</title>',
      '</title>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400..800&family=Pirata+One&display=swap">',
    );
fs.writeFileSync(Z + 'index.html', h);
if (web) {
  const kern = [
    ['./', kurz(h)],
    ['ap.js?v=' + V, kurz(programm)],
    ...Object.entries(schriften).map(([f, k]) => [`schrift/${f}?v=${k}`, k]),
    ['manifest.json', ''],
    ['app/bild/icon-180.png', ''],
  ];
  const s = lies('sw.js')
    .replace("const V = 'quelle'", `const V = '${V}'`)
    .replace(/KERN = \[[\s\S]*?\]\.map\(u => \[u, ''\]\)/, () => 'KERN = ' + JSON.stringify(kern));
  if (!s.includes(`'${V}'`) || s.includes('.map(u => [u')) throw Error('sw.js ließ sich nicht füllen');
  fs.writeFileSync(Z + 'sw.js', await mini(s, 'js'));
  fs.copyFileSync(Q + 'manifest.json', Z + 'manifest.json');
  if (path.resolve(Q) != path.resolve(Z)) fs.cpSync(Q + 'app/bild', Z + 'app/bild', { recursive: true });
}
const kb = s => (Buffer.byteLength(s) / 1e3).toFixed(0) + ' kB';
console.log('gebaut nach', Z, web ? 'web' : 'artefakt', 'ap.js', kb(programm), 'ap.css', kb(stil), 'Fassung', V);
