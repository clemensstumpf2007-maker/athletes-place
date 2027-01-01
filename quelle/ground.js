// athletesplace Pro: Fotos. Welches Bild zu welcher Sportart und Übung gehört, Ausschnitt, Auswahl und Korn. Vorschau und Ausschnittwerte stehen in bild.js
const mkC = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
let _noise;
function noise() {
  if (_noise) return;
  const f = fn => {
    const c = mkC(256, 256),
      x = c.getContext('2d'),
      d = x.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = fn(Math.random());
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v[0];
      d.data[i + 3] = v[1];
    }
    x.putImageData(d, 0, 0);
    return c;
  };
  _noise = f(r => (r > 0.5 ? [255, (r - 0.5) * 52] : [0, (0.5 - r) * 150]));
}
// Alle Fotos mit der Bildmitte in % von links. Die Herkunft steht in BILDN (bild.js)
const PHX = {
  laeufer: 55,
  bahn: 50,
  wald: 70,
  arena: 62,
  ruecken: 50,
  kopf: 60,
  start: 50,
  regen: 68,
  boxen: 88,
  kraft: 64,
  frau: 92,
  schwimmen: 28,
  surfer: 54,
  klettern: 32,
  tanz: 44,
  rad: 58,
  ski: 72,
  skate: 54,
  stadion: 42,
  tennis: 50,
  yoga: 38,
  surfen: 42,
  strand: 66,
};
for (const n of 'rugby,hockey,tennis2,ski2,langlauf,longboard,inline,kajak,kanu,segeln,football,football2,fechten,ballett,snowboard,tauchen,wandern,golf,volleyball,rudern,fussball,fussball2,freiwasser,hanteln,mtb,parkour,rollstuhl,sup,kick,heber,reiten,eis,scheiben,staffel,schuhe,wasser,netz,nacht,skiflip,lenker,rugby2,zug1,zug2,zug3,zug4,zug5,zug6,zug7,zug8,zug9,zug10,dru1,dru2,dru4,dru5,dru6,heb1,heb2,heb3,heb4,heb5,beu1,beu2,beu3,beu4,sch1,sch2,sch3,arm1,arm2,arm3,arm4,arm5,arm6,licht,handball,badminton,judo,bjj,tt,padel,ringe,karate,bogen,seil,seil2,squash,spin,eis2,sled,pilates'.split(
  ',',
))
  PHX[n] = 50;
Object.assign(PHX, {
  hanteln: 62,
  kick: 40,
  hockey: 60,
  golf: 35,
  zug1: 60,
  zug2: 40,
  zug7: 35,
  zug10: 50,
  dru1: 35,
  dru5: 70,
  dru6: 60,
  heb1: 65,
  heb2: 62,
  heb3: 22,
  heb4: 52,
  beu1: 62,
  beu4: 32,
  arm1: 52,
  arm3: 66,
  arm4: 42,
  arm5: 62,
  arm6: 50,
  handball: 42,
  judo: 62,
  bjj: 62,
  tt: 28,
  padel: 45,
  ringe: 30,
  karate: 35,
  bogen: 25,
  squash: 40,
  spin: 45,
  pilates: 80,
  schuhe: 40,
  staffel: 30,
  wasser: 30,
  skiflip: 40,
  mtb: 70,
});
// Jede Sportart zeigt nur Bilder, die wirklich zu ihr passen. ~ heißt: selbst gebaute Szene, solange kein passendes Foto da ist
const PH = {};
for (const [k, l] of Object.entries({
  'laeufer,schuhe,bahn,staffel,start,regen,wald': 'Laufen',
  'strand,regen': 'Walking',
  'start,bahn': 'Leichtathletik,Anderes',
  'wald,~wald': 'Trailrunning',
  wandern: 'Wandern',
  'rad,lenker,mtb': 'Radfahren',
  spin: 'Spinning',
  mtb: 'Mountainbike',
  '~strasse': 'Handbike',
  'freiwasser,rad,laeufer': 'Triathlon',
  'arm4,zug3,beu1,heb1,arm5,dru2,licht': 'Krafttraining',
  'beu4,heb5,scheiben,heb2': 'Gewichtheben',
  'heb4,sled,seil2': 'CrossFit',
  'sled,heb4': 'Hyrox',
  'dru1,dru2,dru5,dru6,dru4': 'K:bank',
  'heb1,heb2,heb3,heb5,heb4': 'K:kreuz',
  'zug1,zug3,zug7,zug2,zug4,zug6,zug8,zug5,zug10,zug9': 'K:zug',
  'beu1,beu4,beu3,beu2': 'K:knie',
  'sch2,sch1,sch3': 'K:druck',
  'arm4,arm3,arm5,arm1,arm2,arm6,hanteln,licht': 'K:arme',
  'zug7,zug10,kraft': 'Calisthenics',
  frau: 'Aerobic,Physiotherapie',
  'arena,kopf,ruecken': 'Basketball',
  handball: 'Handball',
  volleyball: 'Volleyball',
  'fussball,nacht,netz,fussball2,stadion': 'Fußball',
  'football,football2': 'American Football',
  'rugby2,rugby': 'Rugby',
  hockey: 'Hockey',
  'tennis2,tennis': 'Tennis',
  badminton: 'Badminton',
  padel: 'Padel',
  tt: 'Tischtennis',
  squash: 'Squash',
  judo: 'Judo',
  bjj: 'Brazilian Jiu-Jitsu',
  karate: 'Karate',
  '~raum': 'Ringen',
  ringe: 'Turnen',
  'boxen,kick': 'Boxen',
  kick: 'Kickboxen',
  fechten: 'Fechten',
  golf: 'Golf',
  'schwimmen,wasser,freiwasser': 'Schwimmen',
  'surfen,surfer': 'Surfen',
  sup: 'Stand-up-Paddling',
  rudern: 'Rudern',
  'kajak,kanu': 'Kanu',
  segeln: 'Segeln',
  tauchen: 'Tauchen',
  klettern: 'Klettern',
  'klettern,~fels': 'Bouldern',
  'ski2,skiflip,ski': 'Ski alpin',
  langlauf: 'Langlauf',
  snowboard: 'Snowboard',
  'eis2,eis': 'Eislaufen',
  'skate,longboard': 'Skateboard',
  inline: 'Inlineskaten',
  parkour: 'Parkour',
  'yoga,~raum': 'Yoga,Mobilität',
  'pilates,yoga': 'Pilates',
  'tanz,ballett': 'Tanzen',
  ballett: 'Ballett',
  reiten: 'Reiten',
  rollstuhl: 'Rollstuhlsport',
  bogen: 'Bogenschießen',
  'seil,seil2': 'Seilspringen',
}))
  for (const s of l.split(',')) PH[s] = k.split(',');
// Krafttraining: Bild nach der wichtigsten Übung der Einheit (Bankdrücken, Kreuzheben, Kniebeuge …)
const kEx = id => {
    const x = XD[id];
    return !x
      ? ''
      : x.a.includes('br')
        ? 'K:bank'
        : ['dead', 'sumo', 'trap', 'rdl', 'hyper'].includes(id) || x.p == 'hi'
          ? 'K:kreuz'
          : x.a.includes('rü')
            ? 'K:zug'
            : ['qu', 'ha', 'gl', 'wa'].some(m => x.a.includes(m))
              ? 'K:knie'
              : x.a.includes('sh')
                ? 'K:druck'
                : x.a.includes('bi') || x.a.includes('tr')
                  ? 'K:arme'
                  : '';
  },
  spB = s => (String(s).startsWith('K:') ? 'Krafttraining' : s);
const fSp = w => {
  const s = sportOf(w);
  if (s != 'Krafttraining') return s;
  const t = (w.title || '').toLowerCase(),
    n = /bank|brust|push/.test(t)
      ? 'K:bank'
      : /kreuz/.test(t)
        ? 'K:kreuz'
        : /knie|bein|unterk/.test(t)
          ? 'K:knie'
          : /rücken|pull|zug/.test(t)
            ? 'K:zug'
            : /schulter/.test(t)
              ? 'K:druck'
              : /arm|bizeps|trizeps/.test(t)
                ? 'K:arme'
                : '';
  return n || kEx(w.ex?.find(e => !XD[e.id]?.f.includes('h'))?.id) || s;
};
// Vom Inhaber ausgewählte Bilder, fest für alle: Sportart oder Übungsgruppe -> [Bild, Filter]
const FEST = {
  'K:arme': ['arm4', ''],
  'K:bank': ['dru1', ''],
  'K:druck': ['sch3', ''],
  'K:knie': ['beu4', ''],
  'K:kreuz': ['heb2', ''],
  'K:zug': ['zug7', ''],
  Krafttraining: ['scheiben', ''],
};
const imS = s => FEST[s] || null,
  fotoL = s => [...new Set([imS(s)?.[0], ...(PH[s] || PH[spB(s)] || PH.Anderes)].filter(Boolean))];
// Jedes Training bekommt ein festes Bild aus seiner Sportart oder Übungsgruppe. Die letzten drei derselben Gruppe und die Nachbarn in der Liste sind ausgeschlossen
let fwR, fwM, fwG, fwN, fwT;
const fotoW = k => {
  const leg = (i, s) => {
    const l = fotoL(s),
      g = (fwG[s] ??= []).slice(-Math.min(3, l.length - 1) || 99),
      h = hash(String(i)) % l.length,
      r = [...l.slice(h), ...l.slice(0, h)],
      n = r.find(x => !g.includes(x) && !fwN.includes(x)) || r.find(x => !g.includes(x)) || r[0];
    fwM[i] = n;
    fwG[s].push(n);
    fwN = [n, ...fwN].slice(0, 3);
  };
  if (fwR != rev + '/' + W.length) {
    fwR = rev + '/' + W.length;
    fwM = {};
    fwG = {};
    fwN = [];
    fwT = 0;
    for (const w of W) leg(w.id, fSp(w));
  }
  // Geplante Tage dieser Woche setzen die Reihe fort
  if (!fwT && /^\d{4}-\d\d-\d\d$/.test(k)) {
    fwT = 1;
    for (const d of weekD()) {
      const p = W.some(w => w.date == d) ? null : planned(d)[0];
      if (p) leg(d, fSp(p));
    }
  }
  return fwM[k];
};
// Ohne Schlüssel kommt das Hauptbild, mit Schlüssel ein festes Bild aus der Auswahl
const pick = (s, k = '') => {
    const l = fotoL(s);
    if (!k) return l[0];
    const n = fotoW(String(k));
    return l.includes(n) ? n : l[hash(String(k)) % l.length];
  },
  // Große Bühne: nur Bilder, auf denen oben genug zu sehen ist, jeden Tag ein anderes. Ein ausgewähltes Hauptbild bleibt immer
  pickH = (s, k = '') => {
    if (imS(s)) return imS(s)[0];
    const l = fotoL(s),
      o = l.filter(n => !FKLEIN.includes(n)),
      a = o.length ? o : l;
    return a[k ? hash(k + today()) % a.length : 0];
  },
  fsrc = (n, k) =>
    /^data:image\/jpeg;base64,[\w+\/=]+$/.test(n) ? n : `${n[0] == '~' ? 's/' + n.slice(1) : 'f/' + n}${k ? '-k' : ''}.webp`,
  phSrc = (s, k) => fsrc(pick(s, k)),
  fPos = n => `${PHX[n] || 50}% ${PHY[n] ?? 30}%`;
// Schon geladene Bilder erscheinen beim nächsten Zeichnen sofort, alle anderen zeigen bis dahin eine winzige Vorschau
const fDa = new Set();
document.addEventListener(
  'load',
  e => {
    const s = e.target.tagName == 'IMG' && e.target.getAttribute('src');
    if (/^[fs]\//.test(s || '')) fDa.add(s);
  },
  true,
);
// Ohne Empfang und ohne Kopie bleibt die Vorschau stehen statt eines kaputten Bildes
document.addEventListener(
  'error',
  e => {
    const t = e.target;
    if (t.tagName == 'IMG' && /^[fs]\//.test(t.getAttribute('src') || ''))
      t.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  },
  true,
);
// g: 0 Kachel, 1 groß, 2 groß und sofort sichtbar
const fImg = (n, g = 0, c = '') => {
    const s = fsrc(n, !g && innerWidth < 760),
      k = fsrc(n, 1),
      v = fDa.has(s) ? '' : fDa.has(k) ? k : FVOR[n] ? 'data:image/webp;base64,' + FVK + FVOR[n] : '';
    return `<img${c ? ` class="${c}"` : ''} src="${s}" alt="" ${fDa.has(s) ? '' : g == 2 ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} style="object-position:${fPos(n)}${v ? `;background:url(${v}) ${fPos(n)}/cover` : ''}">`;
  },
  pImg = (s, k, c = '', g = 0) => fImg(pick(s, k), g, c);
const FOTO = () => LS('ap-foto') || {},
  // i: 0 sofort, ab 1 später laden, k kleine Kachel, g große Kachel
  gr = (sport, n = '', cl = '', i = 0) => {
    if (!imS(sport) && FOTO()[spB(sport)]) return `<div class="gr ${cl}" data-gsp="${esc(sport)}" aria-hidden="true"></div>`;
    const b = i == 'k' || i == 'g' ? pick(sport) : pickH(sport, n);
    return `<div class="gr pho ${cl}" style="--h:${PHH[b] || 0}%" aria-hidden="true">${fImg(b, i == 'k' ? 0 : i ? 1 : 2)}</div>`;
  };
const fotoU = {};
// Nur eigene Fotos liegen im Gerätespeicher und kommen nachträglich
async function fillG(e) {
  const s = e.dataset.gsp,
    i = new Image();
  e.removeAttribute('data-gsp');
  i.alt = '';
  try {
    i.src = fotoU[spB(s)] || (fotoU[spB(s)] = URL.createObjectURL(await mget('foto-' + spB(s))));
    e.classList.add('foto');
    e.append(i);
  } catch (z) {
    delete fotoU[spB(s)];
    e.classList.add('pho');
    e.innerHTML = fImg(pickH(s), 1);
  }
}
const paint = () => document.querySelectorAll('.gr[data-gsp]').forEach(fillG);
// Eigenes Foto: Schwarz-Weiß mit Korn, nur knallige Farben bleiben stehen
async function fotoLook(file, farbe) {
  const im = await createImageBitmap(file, { imageOrientation: 'from-image' }),
    W = 900,
    H = 1200,
    k = Math.max(W / im.width, H / im.height),
    c = mkC(W, H),
    x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k);
  if (farbe) {
    noise();
    x.fillStyle = '#0000';
    x.globalAlpha = 0.35;
    x.fillStyle = x.createPattern(_noise, 'repeat');
    x.fillRect(0, 0, W, H);
    x.globalAlpha = 1;
    return new Promise((r, j) => c.toBlob(b => (b ? r(b) : j(Error('Das Bild lässt sich nicht lesen.'))), 'image/jpeg', 0.86));
  }
  const d = x.getImageData(0, 0, W, H),
    a = d.data,
    hi = new Uint32Array(256);
  for (let i = 0; i < a.length; i += 16) hi[Math.round(0.35 * a[i] + 0.5 * a[i + 1] + 0.15 * a[i + 2])]++;
  const N = a.length / 16,
    pc = q => {
      let s = 0;
      for (let i = 0; i < 256; i++) if ((s += hi[i]) >= N * q) return i;
      return 255;
    },
    lo = pc(0.02),
    up = Math.max(lo + 40, pc(0.985)),
    gm = Math.min(1, Math.max(0.62, Math.log(0.42) / Math.log(Math.max(0.05, Math.min(0.9, (pc(0.5) - lo) / (up - lo))))));
  for (let i = 0; i < a.length; i += 4) {
    const r = a[i],
      g = a[i + 1],
      b = a[i + 2],
      mx = Math.max(r, g, b),
      mn = Math.min(r, g, b),
      sat = mx ? (mx - mn) / mx : 0;
    let l = Math.min(1, Math.max(0, (0.35 * r + 0.5 * g + 0.15 * b - lo) / (up - lo))) ** gm;
    l = (l * 0.45 + l * l * (3 - 2 * l) * 0.55) * 0.95;
    const n = (Math.random() - 0.5) * 20,
      hot = r == mx && b > g * 1.12 ? Math.min(1, Math.max(0, (sat - 0.5) * 4)) * (mx > 110 ? 1 : 0) : 0;
    a[i] = l * 255 * (1 - hot) + r * hot + n;
    a[i + 1] = l * 255 * (1 - hot) + g * hot + n;
    a[i + 2] = l * 255 * (1 - hot) + b * hot + n;
  }
  x.putImageData(d, 0, 0);
  return new Promise((r, j) => c.toBlob(b => (b ? r(b) : j(Error('Das Bild lässt sich nicht lesen.'))), 'image/jpeg', 0.86));
}
// Gefärbtes Leopardenmuster für Rekorde, erst nach dem ersten Bild
const alsB = (n, c, t, q) =>
  c.toBlob(b => b && document.documentElement.style.setProperty(n, `url(${URL.createObjectURL(b)})`), t, q);
nachStart(() => {
  const s = 360,
    c = mkC(s, s),
    x = c.getContext('2d'),
    col = ['#ff2e8a', '#ffd21f', '#38c06b', '#2f8fff', '#ff7a2e', '#ff2e8a', '#ffd21f'];
  let z = 23;
  const R = () => (z = (z * 48271) % 2147483647) / 2147483647,
    wr = (X, Y, f) => {
      for (const a of [-s, 0, s]) for (const b of [-s, 0, s]) f(X + a, Y + b);
    };
  x.fillStyle = '#e8b62c';
  x.fillRect(0, 0, s, s);
  for (let i = 0; i < 34; i++) {
    const X = R() * s,
      Y = R() * s,
      r = 44 + R() * 62,
      k = col[i % 7];
    wr(X, Y, (a, b) => {
      const g = x.createRadialGradient(a, b, 0, a, b, r);
      g.addColorStop(0, k);
      g.addColorStop(0.55, k + 'd0');
      g.addColorStop(1, k + '00');
      x.fillStyle = g;
      x.fillRect(a - r, b - r, 2 * r, 2 * r);
    });
  }
  // unregelmäßige Rosetten aus kurzen, dicken Bögen
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const X = (i + 0.5 + (j % 2) * 0.5) * 72 + R() * 22 - 11,
        Y = (j + 0.5) * 72 + R() * 22 - 11,
        r = 17 + R() * 8,
        q = 0.72 + R() * 0.4,
        o = R() * 6,
        n = 3 + Math.floor(R() * 2);
      const P = [...Array(n)].map((_, k) => [o + (k * 6.28) / n + R() * 0.3, (6.28 / n) * (0.55 + R() * 0.28), 10 + R() * 7]);
      wr(X, Y, (a, b) => {
        x.save();
        x.translate(a, b);
        x.rotate(o);
        x.scale(1, q);
        x.globalAlpha = 0.5;
        x.fillStyle = '#0b0b0b';
        x.beginPath();
        x.arc(0, 0, r * 0.62, 0, 7);
        x.fill();
        x.globalAlpha = 1;
        x.fillStyle = col[(i + j * 2) % 7];
        x.beginPath();
        x.arc(0, 0, r * 0.55, 0, 7);
        x.fill();
        x.strokeStyle = '#0b0b0b';
        x.lineCap = 'round';
        x.lineJoin = 'round';
        for (const [t, l, w] of P) {
          x.lineWidth = w;
          x.beginPath();
          x.arc(0, 0, r, t, t + l);
          x.stroke();
        }
        x.restore();
      });
    }
  // krause Struktur wie gefärbtes Haar
  for (let i = 0; i < 9000; i++) {
    const X = R() * s,
      Y = R() * s,
      l = 1.5 + R() * 2.5;
    x.strokeStyle = i % 2 ? '#0000003a' : '#ffffff3a';
    x.lineWidth = 1;
    x.beginPath();
    x.arc(X, Y, l, R() * 6, R() * 6 + 3);
    x.stroke();
  }
  alsB('--leo', c, 'image/jpeg', 0.88);
});
nachStart(() => {
  const g = mkC(180, 180),
    y = g.getContext('2d'),
    d = y.createImageData(180, 180);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random();
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0;
    d.data[i + 3] = Math.abs(v - 0.5) * 46;
  }
  y.putImageData(d, 0, 0);
  alsB('--grain', g);
});

// ---------- Was jede Sportart zusätzlich festhält: [Schlüssel, Name, Art: n mehr ist besser, l weniger ist besser, t Text, s Ergebnis]
const MT = {
  team: [
    ['res', 'Ergebnis', 's'],
    ['tore', 'Tore oder Punkte', 'n'],
    ['vor', 'Vorlagen', 'n'],
  ],
  netz: [
    ['res', 'Ergebnis', 's'],
    ['sg', 'Gewonnene Sätze', 'n'],
    ['sv', 'Verlorene Sätze', 'l'],
  ],
  wand: [
    ['grad', 'Schwerster Grad', 't'],
    ['rt', 'Geschaffte Routen', 'n'],
  ],
  kampf: [
    ['res', 'Ergebnis', 's'],
    ['rd', 'Runden', 'n'],
  ],
  hoch: [['hm', 'Höhenmeter', 'n']],
  form: [['el', 'Geübt', 't']],
};
const MOF = {};
for (const [k, l] of Object.entries({
  team: 'Fußball,Basketball,Handball,Volleyball,Hockey,American Football,Rugby',
  netz: 'Tennis,Badminton,Tischtennis,Squash,Padel',
  wand: 'Klettern,Bouldern',
  kampf: 'Boxen,Kickboxen,Judo,Brazilian Jiu-Jitsu,Karate,Ringen,Fechten',
  hoch: 'Radfahren,Wandern,Trailrunning,Mountainbike,Langlauf,Laufen',
  form: 'Yoga,Pilates,Mobilität,Turnen,Tanzen,Ballett,Calisthenics,Physiotherapie,Parkour,Reiten',
}))
  for (const s of l.split(',')) MOF[s] = MT[k];
Object.assign(MOF, {
  Schwimmen: [
    ['bahn', 'Bahnen', 'n'],
    ['stil', 'Stil', 't'],
  ],
  Hyrox: [['zeit', 'Gesamtzeit (Min.)', 'l']],
  CrossFit: [
    ['wod', 'Workout', 't'],
    ['pkt', 'Runden oder Wdh.', 'n'],
  ],
  Golf: [
    ['sch', 'Schläge', 'l'],
    ['loch', 'Löcher', 'n'],
  ],
  Bogenschießen: [['ri', 'Ringe', 'n']],
  Seilspringen: [['spr', 'Sprünge am Stück', 'n']],
  Leichtathletik: [
    ['dis', 'Disziplin', 't'],
    ['lei', 'Leistung', 't'],
  ],
  'Ski alpin': [
    ['abf', 'Abfahrten', 'n'],
    ['hm', 'Höhenmeter', 'n'],
  ],
  Snowboard: [
    ['abf', 'Abfahrten', 'n'],
    ['tr', 'Tricks', 't'],
  ],
  Skateboard: [['tr', 'Tricks', 't']],
  Surfen: [['we', 'Wellen', 'n']],
  Tauchen: [['tief', 'Tiefe (m)', 'n']],
  Rudern: [['sf', 'Schlagzahl', 'n']],
  Triathlon: [['hm', 'Höhenmeter', 'n']],
  Spinning: [['watt', 'Watt im Schnitt', 'n']],
  Gewichtheben: [
    ['rei', 'Reißen (kg)', 'n'],
    ['sto', 'Stoßen (kg)', 'n'],
  ],
});
const mOf = s => MOF[s] || [],
  lastSp = (w, s) => {
    for (let i = W.length - 1; i >= 0; i--) {
      const x = W[i];
      if (x.id != w.id && sportOf(x) == s && x.m && (x.date < w.date || (x.date == w.date && (x.at || 0) < (w.at || 9e15))))
        return x;
    }
  };
