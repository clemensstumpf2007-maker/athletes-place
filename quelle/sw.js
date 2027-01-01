// Macht die App schnell und ohne Empfang nutzbar. Jede Fassung liegt vollständig in einem eigenen Speicher, Fassungen mischen sich nie.
// bau.mjs setzt V (Kennung der Fassung) und KERN ([Adresse, Prüfsumme]) ein. Ohne Bau liegen hier die Einzeldateien
const V = 'quelle',
  KERN = [
    './',
    'app.css',
    'manifest.json',
    'app/bild/icon-180.png',
    'schrift/anton.woff2',
    'schrift/archivo.woff2',
    'nativ.js',
    'data.js',
    'more.js',
    'moves.js',
    'engine.js',
    'care.js',
    'plans.js',
    'split.js',
    'ground.js',
    'app.js',
    'training.js',
    'careui.js',
    'track.js',
    'pro.js',
    'insta.js',
    'social.js',
    'bild.js',
    'foto.js',
    'orte.js',
    'tracker.js',
    'live.js',
    'karte.js',
    'neu.js',
    'studio.js',
    'welten.js',
    'mehrlast.js',
    'galerie.js',
    'trackui.js',
    'rang.js',
    'teilen.js',
    'splitui.js',
    'form.js',
    'jahr.js',
    'netzdaten.js',
    'netz.js',
    'inst.js',
    'start.js',
  ].map(u => [u, '']);
const ICH = 'ap-v-' + V,
  // So lange wartet der Start höchstens auf das Netz. Wurde die Fassung gerade erst bestätigt, wartet er gar nicht
  WARTE = 1200,
  FRISCH = 30 * 6e4,
  // Karte, Sportorte, Bilder: unabhängig von der Fassung, bleiben bei jedem Wechsel
  MAX = { 'ap-k': 2500, 'ap-o': 600, 'ap-b': 600 },
  voll = u => new URL(u, location).href,
  START = voll('./'),
  ZEIT = voll('./_zeit'),
  speichern = async (c, k, r) => {
    try {
      await (await caches.open(c)).put(k, r);
    } catch (e) {}
  };

async function summe(r) {
  const b = new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()));
  return [...b.slice(0, 5)].map(x => x.toString(16).padStart(2, '0')).join('');
}
// Eine Datei holen und prüfen. GitHub Pages achtet nicht auf ?v=, deshalb zählt nur der Inhalt
async function hol(u, h) {
  for (const cache of h ? ['default', 'reload'] : ['no-cache']) {
    const r = await fetch(voll(u), { cache });
    if (r.ok && (!h || (await summe(r.clone())) == h)) return r;
  }
  throw Error('unvollständig: ' + u);
}
// Alles oder nichts: fehlt ein Teil, bleibt die alte Fassung und der Browser versucht es später noch einmal
self.addEventListener('install', e =>
  e.waitUntil(
    (async () => {
      const l = await Promise.all(
        KERN.map(async ([u, h]) => {
          const da = h && u.includes('?v=') && (await caches.match(voll(u)));
          return [voll(u), da && (await summe(da.clone())) == h ? da : await hol(u, h)];
        }),
      );
      const c = await caches.open(ICH);
      for (const [k, r] of l.reverse()) await c.put(k, r);
      await self.skipWaiting();
    })(),
  ),
);
const fenster = () => clients.matchAll({ type: 'window', includeUncontrolled: true });
// Alte Fassungen weg. Lädt gerade noch ein Fenster mit der vorigen, bleibt deren Speicher, bis die neue einmal gelaufen ist
async function fegen(alles) {
  const alt = (await caches.keys()).filter(k => k != ICH && (k == 'ap-p' || k.startsWith('ap-v-')));
  await Promise.all((alles ? alt : alt.slice(0, -1)).map(k => caches.delete(k)));
}
self.addEventListener('activate', e =>
  e.waitUntil(
    (async () => {
      await fegen(!(await fenster()).length);
      await clients.claim();
      for (const f of await fenster()) f.postMessage({ ap: 'neu', v: V });
    })(),
  ),
);
self.addEventListener('message', e => {
  const d = e.data || {};
  // Ein Fenster ist fertig gestartet und nennt die Bilder, die es ohne diesen Dienst geladen hat
  if (d.ap == 'da')
    e.waitUntil(
      (async () => {
        if (d.v != V) return registration.update().catch(() => {});
        if ((await fenster()).length < 2) await fegen(true);
        const c = await caches.open('ap-b');
        for (const u of (d.b || [])
          .map(voll)
          .filter(u => art(new URL(u)) == 'ap-b')
          .slice(0, 60))
          if (!(await c.match(u)))
            await fetch(u)
              .then(r => r.ok && c.put(u, r))
              .catch(() => {});
        for (const k in MAX) await kurz(k);
      })(),
    );
});
const art = u =>
  u.hostname == 'sgx.geodatenzentrum.de' && /\.png$/.test(u.pathname)
    ? 'ap-k'
    : u.origin != location.origin
      ? ''
      : /\/o\/(?!i\.json)[^/]+\.json$/.test(u.pathname)
        ? 'ap-o'
        : /\/(m|f|s)\/[^/]+\.(webp|jpg)$/.test(u.pathname)
          ? 'ap-b'
          : '';
async function kurz(n) {
  const c = await caches.open(n),
    k = await c.keys();
  for (let i = 0; i < k.length - MAX[n]; i++) await c.delete(k[i]);
}
const nach = (ms, x) => new Promise(r => setTimeout(r, ms, x));

// Die Seite selbst: zuerst das Netz, aber nur kurz. Die Antwort landet nie im Speicher, der gehört allein zu dieser Fassung
async function seite(e, u) {
  const da = await caches.match(START, { cacheName: ICH }),
    alt = u.searchParams.has('alt');
  const netz = (async () => {
    // GitHub Pages erlaubt dem Browser, die Seite zehn Minuten zu behalten. Deshalb immer nachfragen.
    // Das schnelle Vorladen des Browsers (navigationPreload) kann das nicht und würde alte Seite und neues Programm mischen
    const r = await fetch(u.href, { cache: 'no-cache' });
    if (r.ok && da)
      e.waitUntil(
        r
          .clone()
          .text()
          .then(t =>
            t.includes(`data-v="${V}"`)
              ? speichern(ICH, ZEIT, new Response(String(Date.now())))
              : registration.update().catch(() => {}),
          ),
      );
    return r;
  })();
  if (!da) return netz;
  e.waitUntil(netz.catch(() => {}));
  if (alt) return da;
  const z = await caches.match(ZEIT, { cacheName: ICH });
  if (z && Date.now() - +(await z.text()) < FRISCH) return da;
  return Promise.race([netz.then(r => (r.ok ? r : da)), nach(WARTE, da)]).catch(() => da);
}
// Netz zuerst, nach kurzer Zeit oder ohne Empfang die gespeicherte Kopie
async function netzErst(e, c) {
  const k = e.request.url,
    n = fetch(k, { cache: 'no-cache' }).then(r => {
      if (r.ok && c) e.waitUntil(speichern(c, k, r.clone()));
      return r;
    }),
    h = await caches.match(k);
  if (!h) return n;
  e.waitUntil(n.catch(() => {}));
  return Promise.race([n.then(r => (r.ok ? r : h)), nach(WARTE, h)]).catch(() => h);
}
// Speicher zuerst
async function speicherErst(e, c) {
  const h = await (c ? caches.match(e.request.url, { cacheName: c }) : caches.match(e.request.url));
  if (h) return h;
  const r = await fetch(e.request);
  if (r.ok && r.type != 'opaque' && c) e.waitUntil(speichern(c, e.request.url, r.clone()));
  return r;
}
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method != 'GET') return;
  const u = new URL(q.url),
    a = art(u),
    hier = u.origin == location.origin;
  if (q.mode == 'navigate') {
    if (hier && [START, START + 'index.html'].includes(u.origin + u.pathname)) e.respondWith(seite(e, u));
    return;
  }
  if (a) return e.respondWith(speicherErst(e, a));
  // Schriften von Google braucht nur noch die vorige Fassung
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(speicherErst(e));
  if (!hier) return;
  if (u.searchParams.has('v') || /\/app\/bild\/|\.woff2$/.test(u.pathname)) return e.respondWith(speicherErst(e, ''));
  if (/\/o\/i\.json$/.test(u.pathname)) return e.respondWith(netzErst(e, 'ap-i'));
  if (/\.(js|css|json|png)$/.test(u.pathname)) e.respondWith(netzErst(e, V == 'quelle' ? ICH : ''));
});
