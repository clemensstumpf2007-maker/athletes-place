// Athletes Place: eine Karte für alles. Sportorte, Bewertungen, Fotos, Routen, GPS
Object.assign(P, {
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  minus: 'M5 12h14',
  ziel: 'M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12M12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5',
  welle: 'M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
  berg: 'M3 20L10 6l4 7 2-3 5 10z',
  eis: 'M12 3v18M4 7.500l16 9M20 7.500l-16 9',
  ballp: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 8l4 3-1.500 4.500h-5L8 11z',
  haus: 'M3 10l9-6 9 6v10H3zM8 20v-6h8v6',
  punkt: 'M12 7v10M7 12h10',
});
const KA = {
  gym: ['Gyms', 'gym', 'Gym'],
  bad: ['Schwimmen', 'welle', 'Schwimmen'],
  klettern: ['Klettern', 'berg', 'Klettern'],
  eis: ['Eis', 'eis', 'Eislaufen'],
  platz: ['Plätze', 'ballp', 'Sportplatz oder Stadion'],
  halle: ['Hallen', 'haus', 'Sporthalle'],
  tennis: ['Tennis und Padel', 'ballp', 'Tennis oder Padel'],
  lauf: ['Laufbahn', 'route', 'Laufbahn'],
  outdoor: ['Draußen', 'punkt', 'Calisthenics oder Outdoor-Anlage'],
  wasser: ['Wassersport', 'welle', 'Wassersport'],
  reiten: ['Reiten', 'punkt', 'Reiten'],
  kampf: ['Kampfsport', 'punkt', 'Kampfsport'],
  tanz: ['Tanz und Yoga', 'punkt', 'Tanz oder Yoga'],
  ski: ['Ski', 'berg', 'Skigebiet'],
  sonst: ['Sonstiges', 'punkt', 'Anderer Sportort'],
};
Object.assign(COM, { spots: {}, news: {} });
const kX = lo => lo * 111319.49079,
  kY = la => Math.log(Math.tan(Math.PI / 4 + (la * rad) / 2)) * 6378137,
  kLo = x => x / 111319.49079,
  kLa = y => (2 * Math.atan(Math.exp(y / 6378137)) - Math.PI / 2) / rad;
let K = { x: kX(10.219), y: kY(50.049), z: 12.9 },
  kIm = {},
  kHit = [],
  kS = null,
  kM = null,
  kP = new Map(),
  kW = 0,
  kH = 0,
  kUpT = 0;
const kres = () => 156543.034 / 2 ** K.z,
  kPx = (la, lo) => [(kX(lo) - K.x) / kres() + kW / 2, (K.y - kY(la)) / kres() + kH / 2],
  kGeo = (px, py) => [kLa(K.y - (py - kH / 2) * kres()), kLo(K.x + (px - kW / 2) * kres())];
const okN = v => typeof v == 'number' && isFinite(v),
  kClean = o => ({
    n: String(o.n || 'Ort').slice(0, 80),
    k: KA[o.k] ? o.k : 'sonst',
    la: o.la,
    lo: o.lo,
    ad: String(o.ad || ''),
    h: typeof o.h == 'string' ? o.h : '',
    p: String(o.p || ''),
    web: /^https?:\/\//.test(o.web || '') ? o.web : '',
    x: String(o.x || ''),
    q: String(o.q || ''),
    se: /^\d+-\d+$/.test(o.se || '') ? o.se : '',
    ca: o.ca,
    by: o.by,
    at: o.at,
  });
// Alle Orte: mitgelieferte, eigene und alte Gyms mit Punkt. Änderungen aus der Community liegen als s_<id> darüber
let oM = null;
function orte() {
  if (oM && oM.v === kLive.stand) return oM;
  const o = ORTE.map(x => ({
    ...kClean(COM.spots['s_' + x.id] ? { ...x, ...COM.spots['s_' + x.id] } : x),
    la: x.la,
    lo: x.lo,
    id: x.id,
    rk: 'spot:' + x.id,
    st: 1,
  }));
  for (const [i, x] of Object.entries(COM.spots))
    if (!i.startsWith('s_') && !x.foto && okN(x.la) && okN(x.lo)) o.push({ ...kClean(x), id: i, rk: 'spot:' + i });
  for (const [i, x] of Object.entries(COM.gyms))
    if (okN(x.la) && okN(x.lo))
      o.push({ ...kClean({ ...x, n: x.name, ad: x.place, k: 'gym' }), id: 'gym:' + i, rk: 'gym:' + i, gy: i });
  oM = o.concat(kLive.orte());
  oM.v = kLive.stand;
  return oM;
}
const ort = id => orte().find(o => o.id == id),
  fotos = id =>
    Object.entries(COM.spots)
      .filter(([, x]) => x.foto == id && x.m)
      .map(([i, x]) => ({ id: i, ...x }))
      .sort((a, b) => (b.at || 0) - (a.at || 0));
const kF = () => ext.kf || 'alles',
  kList = () => {
    const a = orte(),
      f = kF();
    return f == 'alles' ? a : a.filter(o => o.k == f);
  },
  kRou = () =>
    ['alles', 'routen'].includes(kF())
      ? Object.entries(COM.routes).filter(([, x]) => Array.isArray(x.pts) && x.pts.length > 3)
      : [];
const saison = (se, m = new Date().getMonth() + 1) => {
  if (!se) return true;
  const [a, b] = se.split('-').map(Number);
  return a <= b ? m >= a && m <= b : m >= a || m <= b;
};
const zt = t => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + (m || 0);
};
// Feiertage in ganz Deutschland, Ostern nach Gauß
const feier = k => {
  const y = +k.slice(0, 4),
    d = (19 * (y % 19) + 24) % 30,
    e = (2 * (y % 4) + 4 * (y % 7) + 6 * d + 5) % 7,
    o = add(y + '-03-22', d + e - ((d == 29 && e == 6) || (d == 28 && e == 6 && y % 19 > 10) ? 7 : 0));
  return ['01-01', '05-01', '10-03', '12-25', '12-26'].includes(k.slice(5)) || [-2, 1, 39, 50].includes(diff(o, k));
};
function offen(o, now = new Date()) {
  const h = o.h.split('|');
  if (h.length != 7) return null;
  if (!saison(o.se, now.getMonth() + 1)) return [false, 'Außerhalb der Saison'];
  const i = (now.getDay() + 6) % 7,
    t = now.getHours() * 60 + now.getMinutes(),
    day = (h[i] || '')
      .split(',')
      .filter(x => /^\d\d?:\d\d-\d\d?:\d\d$/.test(x))
      .map(x => x.split('-'));
  if (day.some(([a, b]) => a == '00:00' && b == '24:00')) return [true, 'Rund um die Uhr offen'];
  // Am Feiertag gilt der Aushang, nicht der Wochentag
  if (feier(key(now))) return [false, 'Feiertag, Zeiten prüfen'];
  // Kurz nach Mitternacht kann noch der Abend von gestern laufen
  for (const x of (h[(i + 6) % 7] || '').split(',')) {
    const m = /^(\d\d?:\d\d)-(\d\d?:\d\d)$/.exec(x);
    if (m && zt(m[2]) <= zt(m[1]) && zt(m[2]) > t) return [true, 'Offen bis ' + m[2].replace(/^0/, '') + ' Uhr'];
  }
  for (const [a, b] of day) {
    const y = zt(b) <= zt(a) ? 1440 : zt(b);
    if (t >= zt(a) && t < y) return [true, 'Offen bis ' + b.replace(/^0/, '') + ' Uhr'];
    if (t < zt(a)) return [false, 'Öffnet um ' + a.replace(/^0/, '') + ' Uhr'];
  }
  return [false, day.length ? 'Für heute zu' : 'Heute geschlossen'];
}
const offT = o => {
  const f = offen(o);
  return f ? `<span class="chip ${f[0] ? 'kon' : ''}">${f[1]}</span>` : '';
};

// ---------- Zeichnen
// Bis dreifach scharf. Kommt das Handy beim Bewegen nicht mit, reicht doppelt
let kQual = 3;
const kDpr = () => Math.min(kQual, devicePixelRatio || 1),
  kSD = Math.max(2, Math.min(3, Math.ceil(devicePixelRatio || 1)));
// Fertige Bildchen statt jedes Mal neu zeichnen
let kRed = '#ff2e63';
const kSp = new Map(),
  kSpr = (k, w, h, f) => {
    let c = kSp.get(k);
    if (!c) {
      if (kSp.size > 400) for (const x of [...kSp.keys()].slice(0, 200)) kSp.delete(x);
      c = mkC(w * kSD, h * kSD);
      const g = c.getContext('2d');
      g.scale(kSD, kSD);
      f(g);
      c.w = w;
      c.h = h;
      kSp.set(k, c);
    }
    return c;
  },
  kKr = (g, c, R, f) => {
    g.beginPath();
    g.arc(c, c, R, 0, 7);
    g.fillStyle = f;
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#0a0b0b';
    g.stroke();
  };
const spArt = (k, on) =>
    kSpr('a' + k + on + kRed, 46, 46, g => {
      kKr(g, 23, on ? 20 : 16, on ? '#f3f3ee' : kRed);
      g.translate(14, 14);
      g.scale(0.75, 0.75);
      g.strokeStyle = '#0a0b0b';
      g.lineWidth = 2.4;
      g.lineCap = g.lineJoin = 'round';
      g.stroke(new Path2D(P[KA[k][1]]));
    }),
  kZa = n => (n > 9999 ? Math.round(n / 1000) + 'k' : n > 999 ? de(n / 1000, 1) + 'k' : n),
  spZahl = n => {
    const R = n > 999 ? 25 : n > 99 ? 23 : n > 9 ? 20 : 18;
    return kSpr('z' + n, 58, 58, g => {
      kKr(g, 29, R, '#f3f3ee');
      g.fillStyle = '#0a0b0b';
      g.font = '700 15px Archivo,sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(kZa(n), 29, 30);
    });
  };
const kMe0 = document.createElement('canvas').getContext('2d'),
  kTw = (t, f) => {
    kMe0.font = f;
    return Math.ceil(kMe0.measureText(t).width);
  },
  spText = t => {
    const c0 = kSp.get('t' + t);
    if (c0) return c0;
    const f = '600 13px Archivo,sans-serif',
      w = kTw(t, f) + 10;
    return kSpr('t' + t, w, 22, g => {
      g.font = f;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.lineWidth = 4;
      g.lineJoin = 'round';
      g.strokeStyle = '#0a0b0b';
      g.strokeText(t, w / 2, 4);
      g.fillStyle = '#f3f3ee';
      g.fillText(t, w / 2, 4);
    });
  };
// Stadt oder Dorf zum Antippen: Name mit Zahl der Sportorte
const spStadt = (n, z, gr) => {
  const c0 = kSp.get('s' + n + z + gr + kRed);
  if (c0) return c0;
  const f = `700 ${gr ? 15 : 13}px Archivo,sans-serif`,
    a = kTw(n, f),
    q = String(kZa(z)),
    b = kTw(q, f),
    h = gr ? 34 : 29,
    w = a + b + 34;
  return kSpr('s' + n + z + gr + kRed, w, h, g => {
    g.fillStyle = '#0b0c0cf0';
    g.beginPath();
    g.roundRect(1, 1, w - 2, h - 2, h / 2);
    g.fill();
    g.lineWidth = 1.5;
    g.strokeStyle = '#ffffff30';
    g.stroke();
    g.fillStyle = kRed;
    g.beginPath();
    g.roundRect(w - b - 19, 4, b + 15, h - 8, (h - 8) / 2);
    g.fill();
    g.font = f;
    g.textBaseline = 'middle';
    g.fillStyle = '#f3f3ee';
    g.fillText(n, 11, h / 2 + 1);
    g.fillStyle = '#0a0b0b';
    g.fillText(q, w - b - 11.5, h / 2 + 1);
  });
};
// Gruppen einmal je halber Zoomstufe rechnen, nicht bei jedem Bild
let kGr = null;
function kGrup() {
  const l = kList(),
    zs = Math.round(K.z * 2) / 2,
    q = kGr;
  if (q && q.l0 === orte() && q.f == kF() && q.zs == zs) return q.c;
  const R = (156543.034 / 2 ** zs) * 36,
    m = new Map(),
    c = [];
  for (const o of l) {
    o._x ??= kX(o.lo);
    o._y ??= kY(o.la);
    const a = Math.floor(o._x / R),
      b = Math.floor(o._y / R);
    let t = null;
    if (zs < 16.5)
      for (let i = a - 1; i <= a + 1 && !t; i++)
        for (let j = b - 1; j <= b + 1 && !t; j++)
          for (const z of m.get(i + '|' + j) || [])
            if (Math.abs(z.x - o._x) < R && Math.hypot(z.x - o._x, z.y - o._y) < R) {
              t = z;
              break;
            }
    if (t) t.l.push(o);
    else {
      const z = { x: o._x, y: o._y, l: [o] };
      c.push(z);
      const k = a + '|' + b,
        v = m.get(k);
      v ? v.push(z) : m.set(k, [z]);
    }
  }
  c.sort((a, b) => b.l.length - a.l.length);
  kGr = { l0: orte(), f: kF(), zs, c };
  return c;
}
function kImg(n) {
  let i = kIm[n];
  if (!i) {
    i = kIm[n] = new Image();
    i.onload = () => kLive.neu();
    i.src = 'm/' + n + '.webp';
  }
  return i.complete && i.naturalWidth ? i : null;
}
let kO = null;
// Umgerechnete Streckenpunkte, damit lange Strecken nicht bei jedem Bild neu gerechnet werden
const kMk = new WeakMap(),
  kMerk = p => {
    let m = kMk.get(p);
    if (!m || m.length > p.length) kMk.set(p, (m = []));
    for (let i = m.length; i < p.length - 1; i += 2) m.push(kX(p[i + 1]), kY(p[i]));
    return m;
  };
const KSs = [...KS].sort((a, b) => a[1] - b[1]);
// Die große Karte wird mit Rand gezeichnet. Solange der reicht, schiebt das Handy nur das fertige Bild, erst danach entsteht ein neues
const kRd = 110;
let kR0 = null,
  kSeh = true;
const kCan = () => (trk.auf() ? $('tm') : $('km'));
function kSchieb() {
  const c = kCan(),
    o = kR0;
  if (!c || !o || o.c != c) return kDraw();
  const q = kres(),
    f = 2 ** (K.z - o.z),
    x = (o.x - K.x) / q,
    y = (K.y - o.y) / q,
    rx = (kW / 2 + kRd) * f - kW / 2,
    ry = (kH / 2 + kRd) * f - kH / 2;
  if (f > (kLive.fahrt ? 2.3 : 1.5) || Math.abs(x) > rx || Math.abs(y) > ry) return kDraw();
  c.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${f.toFixed(4)})`;
  o.alt = 1;
}
const kFest = () => kR0?.alt && kDraw();
function kDraw() {
  const c = kO ? kO.c : kCan();
  if (!c) return;
  const kM_ = kO || (trk.auf() ? trk.km() : kM),
    rd = kO ? 0 : kRd,
    box = kO ? c : c.parentElement,
    w0 = box.clientWidth,
    h0 = box.clientHeight;
  if (!w0 || !h0) return;
  // Beim Zeichnen zählt der Rand zur Karte, danach gilt wieder der sichtbare Teil
  kW = w0 + 2 * rd;
  kH = h0 + 2 * rd;
  kMal(c, kM_);
  kW = w0;
  kH = h0;
  if (rd) {
    for (const h of kHit)
      if (h.a != null) {
        h.a -= rd;
        h.b -= rd;
      }
    kR0 = { ...K, c };
    c.style.transform = '';
  }
}
function kMal(c, kM_) {
  // In der Bewegung reicht doppelte Schärfe, im Stand gibt es die volle
  const d = kO || kRuhig() ? kDpr() : Math.min(2, kDpr());
  if (c.width != Math.round(kW * d) || c.height != Math.round(kH * d)) {
    c.width = Math.round(kW * d);
    c.height = Math.round(kH * d);
  }
  const g = c.getContext('2d'),
    r = kres(),
    red = kRed;
  g.setTransform(d, 0, 0, d, 0, 0);
  g.fillStyle = '#141615';
  g.fillRect(0, 0, kW, kH);
  const x0 = K.x - (kW / 2) * r,
    y1 = K.y + (kH / 2) * r,
    x1 = x0 + kW * r,
    y0 = y1 - kH * r;
  for (const s of KSs) {
    if (kLive.an && s[1] > 7) continue;
    if ((s[1] > 5 && s[1] - K.z > 0.9) || K.z - s[1] > 3.1 || s[2] > x1 || s[4] < x0 || s[3] > y1 || s[5] < y0) continue;
    const i = kImg(s[0]);
    if (i) g.drawImage(i, (s[2] - x0) / r, (y1 - s[5]) / r, (s[4] - s[2]) / r + 0.6, (s[5] - s[3]) / r + 0.6);
  }
  kLive.tiles(g, x0, y1, r);
  if (!kO) kLive.ringe(g);
  const ln = (p, w, col) => {
    const m = kMerk(p);
    g.beginPath();
    let u = 0,
      v = 0;
    for (let i = 0; i < p.length - 1; i += 2) {
      const a = (m[i] - x0) / r,
        b = (y1 - m[i + 1]) / r;
      // Punkte, die auf demselben Fleck landen, braucht niemand
      if (i && i < p.length - 2 && Math.abs(a - u) + Math.abs(b - v) < 1.5) continue;
      i ? g.lineTo(a, b) : g.moveTo(a, b);
      u = a;
      v = b;
    }
    g.lineWidth = w;
    g.strokeStyle = col;
    g.lineJoin = g.lineCap = 'round';
    g.stroke();
  };
  kHit = [];
  for (const [id, x] of kM_?.k == 'spur' ? [] : kRou()) {
    const on = ext.route == id && kS == 'route';
    ln(x.pts, on ? 8 : 5, '#0a0b0bcc');
    ln(x.pts, on ? 5 : 3, on ? red : '#f3f3ee');
    kHit.push({ r: id, p: x.pts });
  }
  for (const p of kM_?.mehr || []) ln(p, 3, red + 'cc');
  if (kM_?.pts?.length) {
    ln(kM_.pts, 9, '#0a0b0bcc');
    if (kM_.farb) kM_.farb.forEach((f, i) => ln(kM_.pts.slice(i * 2, i * 2 + 4), 5, f));
    else ln(kM_.pts, 5, red);
    const f = (i, col) => {
      const [a, b] = kPx(kM_.pts[i], kM_.pts[i + 1]);
      g.beginPath();
      g.arc(a, b, 7, 0, 7);
      g.fillStyle = col;
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = '#0a0b0b';
      g.stroke();
    };
    f(0, '#f3f3ee');
    f(kM_.pts.length - 2, red);
  }
  // Punkte, bei wenig Platz als Gruppe
  const zu = ['ort', 'zeichnen', 'spur'].includes(kM_?.k),
    tb = [],
    frei = (x, y, w, h) => {
      if (tb.some(z => x < z[0] + z[2] && x + w > z[0] && y < z[1] + z[3] && y + h > z[1])) return 0;
      tb.push([x, y, w, h]);
      return 1;
    },
    nah = !kLive.grob();
  if (!zu && kLive.an && !nah && kF() != 'routen') {
    let n = 0;
    for (const q of kLive.staedte()) {
      q._x ??= kX(q[2]);
      q._y ??= kY(q[1]);
      const a = (q._x - x0) / r,
        b = (y1 - q._y) / r;
      if (a < 8 || b < 12 || a > kW - 8 || b > kH - 12) continue;
      const gr = q[4] > 2 && q[3] > 60,
        w1 = (q._w ??= (q[0].length + String(q[3]).length) * (gr ? 8.6 : 7.5) + 36),
        h1 = gr ? 40 : 35;
      if (!frei(a - w1 / 2, b - h1 / 2, w1, h1)) continue;
      const c = spStadt(q[0], q[3], gr);
      g.drawImage(c, a - c.w / 2, b - c.h / 2, c.w, c.h);
      kHit.push({ a, b, R: Math.max(24, c.h / 2), W: c.w / 2 + 4, st: q });
      if (++n > 45) break;
    }
  } else if (!zu) {
    const T1 = [];
    for (const q of kGrup()) {
      const a = (q.x - x0) / r,
        b = (y1 - q.y) / r;
      if (a < -30 || b < -30 || a > kW + 30 || b > kH + 40) continue;
      const one = q.l.length == 1,
        o = q.l[0],
        on = one && kS == o.id;
      tb.push([a - 15, b - 15, 30, 30]);
      const c = one ? spArt(o.k, on ? 1 : 0) : spZahl(q.l.length);
      g.drawImage(c, a - c.w / 2, b - c.h / 2, c.w, c.h);
      kHit.push({ a, b, R: 22, l: q.l });
      if (one && K.z >= 12.4) T1.push([o, a, b]);
    }
    let n = 0;
    for (const [o, a, b] of T1) {
      const c = spText(short(o.n, 24));
      if (!frei(a - c.w / 2, b + 17, c.w, 20)) continue;
      g.drawImage(c, a - c.w / 2, b + 15, c.w, c.h);
      if (++n > 40) break;
    }
  }
  if (kM_?.k == 'ort') {
    g.save();
    g.translate(kW / 2 - 24, kH / 2 - 44);
    g.scale(2, 2);
    const z = new Path2D(P.ziel);
    g.fillStyle = red;
    g.fill(z);
    g.lineWidth = 1.5;
    g.strokeStyle = '#0a0b0b';
    g.stroke(z);
    g.restore();
  }
  const me1 = kM_?.me || kMe?.p;
  if (me1) {
    const [a, b] = kPx(...me1),
      ac = Math.min(900, ((kM_?.me ? kM_.ac : kMe.a) || 0) / Math.cos(me1[0] * rad) / r),
      hd = kM_?.me ? kM_.hd : kMe.h;
    if (ac > 14) {
      g.beginPath();
      g.arc(a, b, ac, 0, 7);
      g.fillStyle = '#3d8bff26';
      g.fill();
      g.lineWidth = 1.5;
      g.strokeStyle = '#3d8bff88';
      g.stroke();
    }
    // Blickrichtung, sobald das Handy sie kennt
    if (hd != null) {
      const q = (hd - 90) * rad;
      g.beginPath();
      g.moveTo(a + Math.cos(q) * 22, b + Math.sin(q) * 22);
      g.lineTo(a + Math.cos(q - 0.62) * 12, b + Math.sin(q - 0.62) * 12);
      g.lineTo(a + Math.cos(q + 0.62) * 12, b + Math.sin(q + 0.62) * 12);
      g.closePath();
      g.fillStyle = '#3d8bff';
      g.fill();
    }
    g.beginPath();
    g.arc(a, b, 10, 0, 7);
    g.fillStyle = '#fff';
    g.fill();
    g.beginPath();
    g.arc(a, b, 7, 0, 7);
    g.fillStyle = '#3d8bff';
    g.fill();
  }
  const w = $('kgrob');
  if (w)
    w.hidden =
      kLive.an ||
      !!kLive.ziel ||
      !(K.z > 10.1 && !KS.some(s => s[1] >= 12 && K.x > s[2] && K.x < s[4] && K.y > s[3] && K.y < s[5]));
}
const kLim = () => {
  K.z = Math.max(3.6, Math.min(17.5, K.z));
  K.x = Math.max(-2900000, Math.min(4600000, K.x));
  K.y = Math.max(3180000, Math.min(11400000, K.y));
};
let kQ = 0;
const kGo = () => {
    kLim();
    if (!kQ)
      kQ = requestAnimationFrame(t => {
        kQ = 0;
        if (!kRuhig() && kR0) {
          // Ruckelt es beim Bewegen dauerhaft, genügt ein gröberes Bild
          if (kTz && t - kTz > 50 && t - kTz < 400 && ++kTn > 12) kQual = 2;
          kTz = t;
          return kSchieb();
        }
        kTz = 0;
        kDraw();
      });
    clearTimeout(kUpT);
    kUpT = setTimeout(kSteh, 160);
  },
  kRuhig = () => !kP.size && !kWurf && !kLive.fahrt;
let kTz = 0,
  kTn = 0,
  kWurf = 0,
  kSpaet = 0;
// Karte steht: scharf zeichnen, dann Orte und Liste nachholen
function kSteh() {
  kFest();
  if (!kRuhig()) return;
  kLive.lade();
  clearTimeout(kLiT);
  kLiT = setTimeout(kListe, 140);
}
let kLiT = 0;
// Schwung nach dem Loslassen
function kSchwung(vx, vy) {
  cancelAnimationFrame(kAn);
  let t0 = performance.now();
  kWurf = 1;
  const f = t => {
    const d = Math.min(50, Math.max(0, t - t0)),
      e = Math.exp(-d / 325);
    t0 = t;
    K.x -= vx * 325 * (1 - e) * kres();
    K.y += vy * 325 * (1 - e) * kres();
    vx *= e;
    vy *= e;
    kLim();
    if (Math.hypot(vx, vy) < 0.03) {
      kWurf = 0;
      return kGo();
    }
    kSchieb();
    kAn = requestAnimationFrame(f);
  };
  kAn = requestAnimationFrame(f);
}

function kZoom(f, px = kW / 2, py = kH / 2) {
  const r = kres(),
    z0 = K.z;
  K.z = Math.max(3.6, Math.min(17.5, K.z + f));
  const q = kres();
  K.x += (px - kW / 2) * (r - q);
  K.y -= (py - kH / 2) * (r - q);
  kGo();
  return z0;
}
let kAn = 0;
function kFly(x, y, z, ms = 320) {
  cancelAnimationFrame(kAn);
  const a = { ...K },
    t0 = performance.now();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || Math.hypot(x - a.x, y - a.y) / kres() > 9000) ms = 0;
  const f = t => {
    const u = ms ? Math.min(1, Math.max(0, (t - t0) / ms)) : 1,
      e = 1 - (1 - u) ** 3;
    kLive.fahrt = u < 1;
    const r0 = 156543.034 / 2 ** a.z,
      r1 = 156543.034 / 2 ** z,
      rn = r0 * (r1 / r0) ** e,
      m = Math.abs(r1 - r0) < 1e-6 ? e : (r0 - rn) / (r0 - r1);
    K.x = a.x + (x - a.x) * m;
    K.y = a.y + (y - a.y) * m;
    K.z = Math.log2(156543.034 / rn);
    if (u < 1) {
      kSchieb();
      kAn = requestAnimationFrame(f);
    } else kGo();
  };
  f(t0);
}
const kHin = l => {
  const x = l.map(o => kX(o.lo)),
    y = l.map(o => kY(o.la)),
    a = Math.min(...x),
    b = Math.max(...x),
    c = Math.min(...y),
    d = Math.max(...y);
  kFly(
    (a + b) / 2,
    (c + d) / 2,
    Math.max(K.z + 1, Math.min(17, Math.log2(156543.034 / Math.max((b - a) / (kW - 110), (d - c) / (kH - 150), 0.4)))),
  );
};
function kFit(p) {
  if (!p?.length) return;
  let a = 1e9,
    b = -1e9,
    c = 1e9,
    d = -1e9;
  for (let i = 0; i < p.length; i += 2) {
    a = Math.min(a, kX(p[i + 1]));
    b = Math.max(b, kX(p[i + 1]));
    c = Math.min(c, kY(p[i]));
    d = Math.max(d, kY(p[i]));
  }
  K.x = (a + b) / 2;
  K.y = (c + d) / 2;
  K.z = Math.min(15.5, Math.log2(156543.034 / Math.max((b - a) / ((kW || 360) - 70), (d - c) / ((kH || 440) - 110), 0.5)));
  kLim();
}
function kTap(px, py) {
  kFest();
  if (trk.auf()) return;
  if (kM?.k == 'zeichnen') {
    kM.pts.push(...kGeo(px, py).map(v => +v.toFixed(5)));
    kBar();
    return kGo();
  }
  if (kM?.k) return;
  const s1 = kHit.find(h => h.st && Math.abs(h.a - px) < h.W && Math.abs(h.b - py) < h.R);
  if (s1) {
    const [, la, lo, , g] = s1.st;
    return void kFly(kX(lo), kY(la), g > 3 ? 12.4 : g > 2 ? 13 : 13.8);
  }
  const q = kHit
    .filter(h => h.l)
    .map(h => [Math.hypot(h.a - px, h.b - py), h])
    .filter(z => z[0] < z[1].R + 6)
    .sort((a, b) => a[0] - b[0])[0]?.[1];
  if (q) {
    if (q.l.length > 1) {
      if (K.z > 16) return openS('khier', { ids: q.l.map(o => o.id).join(',') });
      return void kHin(q.l);
    }
    kS = q.l[0].id;
    kGo();
    return openS('ort', { id: kS });
  }
  let b = null,
    bd = 16;
  for (const h of kHit)
    if (h.r)
      for (let i = 0; i < h.p.length; i += 2) {
        const [a, c] = kPx(h.p[i], h.p[i + 1]),
          d = Math.hypot(a - px, c - py);
        if (d < bd) {
          bd = d;
          b = h.r;
        }
      }
  if (b) {
    ext.route = b;
    kS = 'route';
    kGo();
    openS('route', { id: b });
  }
}
function kInit(id = 'km') {
  const c = $(id);
  if (!c || c.dataset.on) return;
  c.dataset.on = 1;
  kP.clear();
  let mv = 0,
    t0 = 0,
    lt = 0,
    pd = 0;
  let bx = null,
    sp = [];
  const xy = e => {
    bx ??= c.parentElement.getBoundingClientRect();
    return [e.clientX - bx.left, e.clientY - bx.top];
  };
  c.style.cssText = `position:absolute;left:-${kRd}px;top:-${kRd}px;width:calc(100% + ${2 * kRd}px);height:calc(100% + ${2 * kRd}px);max-width:none`;
  c.addEventListener('pointerdown', e => {
    bx = null;
    sp = [];
    cancelAnimationFrame(kAn);
    kWurf = 0;
    kLive.fahrt = false;
    kWeg = 1;
    try {
      c.setPointerCapture(e.pointerId);
    } catch (z) {}
    kP.set(e.pointerId, xy(e));
    if (kP.size == 1) {
      mv = 0;
      t0 = Date.now();
    } else {
      mv = 99;
      const [a, b] = [...kP.values()];
      pd = Math.hypot(a[0] - b[0], a[1] - b[1]);
    }
  });
  c.addEventListener('pointermove', e => {
    const o = kP.get(e.pointerId);
    if (!o) return;
    const n = xy(e);
    if (kP.size == 1) {
      mv += Math.hypot(n[0] - o[0], n[1] - o[1]);
      if (mv > 5) {
        K.x -= (n[0] - o[0]) * kres();
        K.y += (n[1] - o[1]) * kres();
        if (kM?.k == 'gps') kM.frei = 1;
        trk.frei();
        sp.push([e.timeStamp, n[0], n[1]]);
        if (sp.length > 12) sp.shift();
        kGo();
      }
      kP.set(e.pointerId, n);
    } else {
      const A0 = [...kP.values()],
        m0 = [(A0[0][0] + A0[1][0]) / 2, (A0[0][1] + A0[1][1]) / 2];
      kP.set(e.pointerId, n);
      const A1 = [...kP.values()],
        m1 = [(A1[0][0] + A1[1][0]) / 2, (A1[0][1] + A1[1][1]) / 2],
        nd = Math.hypot(A1[0][0] - A1[1][0], A1[0][1] - A1[1][1]);
      K.x -= (m1[0] - m0[0]) * kres();
      K.y += (m1[1] - m0[1]) * kres();
      if (pd > 10 && nd > 10) kZoom(Math.log2(nd / pd), m1[0], m1[1]);
      pd = nd;
    }
  });
  const up1 = e => {
    const o = kP.get(e.pointerId);
    if (!o) return;
    kP.delete(e.pointerId);
    if (kP.size) return;
    if (kSpaet) setTimeout(() => kSpaet && !kP.size && ((kSpaet = 0), same()), 0);
    if (e.type != 'pointerup') return kGo();
    // Nur wer beim Loslassen noch zieht, gibt der Karte Schwung
    const z0 = sp.at(-1),
      a0 = sp.find(z => z0[0] - z[0] < 90);
    if (mv > 12 && mv < 99999 && a0 && z0[0] - a0[0] > 12 && e.timeStamp - z0[0] < 70) {
      const q = z0[0] - a0[0],
        x = (z0[1] - a0[1]) / q,
        y = (z0[2] - a0[2]) / q,
        v = Math.hypot(x, y);
      if (v > 0.15 && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
        const m = Math.min(1, 3.5 / v);
        return kSchwung(x * m, y * m);
      }
    }
    kGo();
    if (mv < 8 && Date.now() - t0 < 600) {
      if (Date.now() - lt < 280 && kM?.k != 'zeichnen') {
        lt = 0;
        const r = kres();
        return void kFly(K.x + ((o[0] - kW / 2) * r) / 2, K.y - ((o[1] - kH / 2) * r) / 2, Math.min(17.5, K.z + 1), 200);
      }
      lt = Date.now();
      kTap(o[0], o[1]);
    }
  };
  c.addEventListener('pointerup', up1);
  c.addEventListener('pointercancel', up1);
  c.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      bx = null;
      kZoom(-e.deltaY / 300, ...xy(e));
    },
    { passive: false },
  );
  c.addEventListener('keydown', e => {
    const s = 60 * kres(),
      m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
    if (m) {
      K.x += m[0];
      K.y += m[1];
      kGo();
      e.preventDefault();
    } else if (e.key == '+' || e.key == '-') kZoom(e.key == '+' ? 0.7 : -0.7);
  });
  kDraw();
}
addEventListener('resize', () => kDraw());
// Ist die Karte aus dem Bild gescrollt, ruht sie
const kIo = new IntersectionObserver(l => {
  kSeh = l.at(-1).isIntersecting;
  if (kSeh && $('km')) kDraw();
});
// Kommen während des Ziehens neue Daten, baut sich die Seite erst nach dem Loslassen neu auf. Die Karte selbst bleibt dabei stehen
const kRen0 = render;
render = () => {
  const a = $('km');
  if (a && kP.size && view == 'community' && ext.com == 'karte') {
    kSpaet = 1;
    return;
  }
  kRen0();
};
document.fonts?.ready?.then(() => {
  kSp.clear();
  kDraw();
});
const draw1 = draw;
let kAlt = null;
draw = () => {
  const n = $('km');
  if (n && kP.size) return;
  oM = null;
  if (n && n != kAlt) {
    if (kAlt) n.replaceWith(kAlt);
    else kAlt = n;
    kIo.disconnect();
    kIo.observe($('km').parentElement);
    kSeh = true;
  }
  draw1();
  kRed = getComputedStyle(document.documentElement).getPropertyValue('--red').trim() || '#ff2e63';
  kInit();
  if (n) kDraw();
  kBar();
  kListe();
  if ($('km')) {
    if (kLive.an) kLive.lade();
    kOrt();
  }
};

// ---------- Mein Standort: immer an, solange die Karte offen ist
let kMe = null,
  kWid = null,
  kWeg = 0,
  kNo = 0;
function kOrt() {
  if (kWid != null || !navigator.geolocation || window.claude) return;
  const l = LS('ap-wo');
  if (l && !kMe) {
    kMe = { p: l, a: 0, alt: 1 };
    if (!kWeg && !ext.kd) {
      ext.kd = 1;
      Object.assign(K, { x: kX(l[1]), y: kY(l[0]), z: 12.6 });
      kGo();
    }
  }
  kWid = navigator.geolocation.watchPosition(
    p => {
      const c = p.coords,
        neu = !kMe || kMe.alt;
      // Auf mehr als einen Kilometer genau heißt: das Handy gibt nur die Gegend weiter
      kNo = c.accuracy > 1200 ? 3 : 0;
      kMe = {
        p: [c.latitude, c.longitude],
        a: c.accuracy || 0,
        h: c.heading >= 0 && c.heading != null && c.speed > 0.6 ? c.heading : kKomp,
      };
      LS(
        'ap-wo',
        kMe.p.map(v => +v.toFixed(3)),
      );
      kNoB();
      if (!$('km')) {
        navigator.geolocation.clearWatch(kWid);
        kWid = null;
        return;
      }
      if (neu && !kWeg && !kM?.k) {
        ext.kd = 1;
        kFly(kX(c.longitude), kY(c.latitude), Math.max(12.8, Math.min(K.z, 15)));
      } else if (!kP.size) kGoN();
    },
    e => {
      if (e.code == 1) {
        navigator.geolocation.clearWatch(kWid);
        kWid = null;
        kNo = 1;
        kFrag().then(z => {
          // Nur weggetippt: dann darf die App noch einmal fragen
          if (kNo == 1 && z == 'prompt') kNo = 2;
          kNoB();
        });
      } else if (!kMe || kMe.alt) {
        kNo = 4;
        kNoB();
      }
    },
    { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 },
  );
  if ('ondeviceorientationabsolute' in window) kKompass();
}
const kGoN = () => {
    if (kSeh && !kQ)
      kQ = requestAnimationFrame(() => {
        kQ = 0;
        kDraw();
      });
  },
  kNoB = () => {
    const e = $('kb');
    $('kno')?.remove();
    if (kNo && e)
      e.insertAdjacentHTML(
        'beforebegin',
        `<button id="kno" ${kNo == 2 || kNo == 4 ? 'data-act="kfrag"' : 'data-sh="gpsno"'}>${
          [
            '',
            'Standort ist aus. So geht er an',
            'Standort erlauben',
            'Nur ungefährer Standort. Genauer machen',
            'Kein Signal. Noch einmal suchen',
          ][kNo]
        }</button>`,
      );
  };
// Was das Handy zur Erlaubnis sagt. Ändert sie sich in den Einstellungen, geht es von allein weiter
let kPerm = null;
const kFrag = async () => {
  try {
    if (!kPerm) {
      kPerm = await navigator.permissions.query({ name: 'geolocation' });
      kPerm.onchange = () => {
        if (kPerm.state != 'granted') return;
        kNeuO();
        if (sheet?.k == 'gpsno' && $('gp-r')) A.gpsan();
      };
    }
    return kPerm.state;
  } catch (e) {
    return '';
  }
};
function kNeuO() {
  kNo = 0;
  kNoB();
  if (kWid != null) navigator.geolocation.clearWatch(kWid);
  kWid = null;
  trk.neuGps();
  if ($('km')) {
    kWeg = 0;
    kMe = null;
    kOrt();
  }
}
// Kompass: auf Android ohne Frage, auf dem iPhone erst nach dem Tippen auf den Standort-Knopf
let kKomp = null,
  kKan = 0;
function kKompass() {
  if (kKan) return;
  kKan = 1;
  let t = 0;
  const f = e => {
    const h =
      e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? (360 - e.alpha + (screen.orientation?.angle || 0)) % 360 : null);
    if (h == null || Date.now() - t < 200 || !$('km')) return;
    t = Date.now();
    if (kKomp != null && Math.abs(((h - kKomp + 540) % 360) - 180) < 4) return;
    kKomp = h;
    if (kMe) kMe.h = h;
    if (kRuhig()) kGoN();
  };
  addEventListener('ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation', f);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && kWid != null) {
    navigator.geolocation.clearWatch(kWid);
    kWid = null;
  } else if (!document.hidden && $('km')) kOrt();
});
// ---------- Ansicht
const kDist = o => dist({ a: o.la * rad, o: o.lo * rad }, { a: kLa(K.y) * rad, o: kLo(K.x) * rad });
function kListe() {
  const e = $('kl');
  if (!e) return;
  const cx = kLo(K.x),
    cy = kLa(K.y),
    co = Math.cos(cy * rad),
    l = kF() == 'routen' ? [] : kLive.an && kLive.grob() ? [] : kList().map(o => [(o.la - cy) ** 2 + ((o.lo - cx) * co) ** 2, o]),
    n = ext.kn || 8,
    r = kRou();
  // Nur die nächsten nach vorn holen, tausende Orte ganz zu sortieren dauert zu lange
  if (n < 60)
    for (let i = 0; i < Math.min(n, l.length); i++) {
      let b = i;
      for (let j = i + 1; j < l.length; j++) if (l[j][0] < l[b][0]) b = j;
      [l[i], l[b]] = [l[b], l[i]];
    }
  else l.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < Math.min(n, l.length); i++) l[i][0] = kDist(l[i][1]);
  const hT =
    (l.length
      ? `<section class="card"><h2>In der Nähe der Kartenmitte</h2><div>${l
          .slice(0, n)
          .map(([d, o]) => {
            const v = rate(o.rk);
            return `<button class="it ki" data-act="kort" data-id="${esc(o.id)}"><span class="kd">${ic(KA[o.k][1])}</span><span><b>${esc(o.n)}</b><span class="mut">${KA[o.k][2]}, ${de(d, 1)} km${v.n ? `, ${de(v.avg, 1)} von 5` : ''}</span></span>${offT(o)}</button>`;
          })
          .join('')}</div>${l.length > n ? '<button data-act="kmehr">Mehr zeigen</button>' : ''}</section>`
      : kF() == 'routen' || kF() == 'alles'
        ? ''
        : `<section class="card"><p>Hier ist noch nichts eingetragen. Kennst du einen Ort? Tippe auf das Plus.</p></section>`) +
    (kF() == 'alles' || kF() == 'routen'
      ? `<section class="card"><h2>Routen</h2>${
          r.length
            ? `<div>${r
                .map(([i, x]) => {
                  const b = board(i)[0];
                  return `<button class="it ki" data-act="krou" data-id="${esc(i)}"><span class="kd">${ic('route')}</span><span><b>${esc(x.name)}</b><span class="mut">${de(num(x.km), 1)} km, ${b ? `gehört ${b.u == me() ? 'dir' : esc(who(b.u))}` : 'noch frei'}</span></span></button>`;
                })
                .join('')}</div>`
            : '<p class="mut">Noch keine Route. Zeichne deine Lieblingsstrecke oder lade eine Aufzeichnung hoch.</p>'
        }<button data-sh="kneu">${ic('plus')}Route anlegen</button></section>`
      : '') +
    (() => {
      const g = Object.entries(COM.gyms).filter(([, x]) => !okN(x.la));
      return g.length && ['alles', 'gym'].includes(kF())
        ? `<section class="card"><h2>Noch ohne Punkt</h2>${g.map(([i, x]) => `<div class="it"><div><b>${esc(x.name)}</b><span class="mut">${esc(x.place)}</span>${stars(rate('gym:' + i))}</div>${x.by == me() ? `<button data-act="kset" data-id="${esc(i)}">Auf die Karte</button>` : `<button data-sh="rate" data-id="gym:${esc(i)}">Bewerten</button>`}</div>`).join('')}</section>`
        : '';
    })();
  if (e.hT != hT) e.innerHTML = e.hT = hT;
}
const karteV = () => {
  const c = k => orte().filter(o => o.k == k).length;
  return `${seg('kf', [
    ['alles', 'Alles'],
    ...Object.keys(KA)
      .filter(k => kLive.an || c(k))
      .map(k => [k, KA[k][0]]),
    ['routen', 'Routen'],
  ])}<div id="ksw">${kLive.suche()}</div><div class="kw"><canvas id="km" tabindex="0" role="application" aria-label="Karte mit Sportorten und Routen. Pfeiltasten verschieben, Plus und Minus zoomen. Alle Orte stehen auch in der Liste darunter."></canvas><div class="kz"><button class="ico gl" data-act="kz" data-n="1" aria-label="Näher">${ic('plus')}</button><button class="ico gl" data-act="kz" data-n="-1" aria-label="Weiter weg">${ic('minus')}</button><button class="ico gl" data-act="kloc" aria-label="Mein Standort">${ic('ziel')}</button></div><p id="kgrob" hidden>Straßen sind hier in Claude nicht verfügbar. Such oben nach dem Ort, dann siehst du die Sportorte mit Entfernung.</p><div id="kb"></div><p class="kc">© GeoBasis-DE / <a href="https://www.bkg.bund.de" target="_blank" rel="noopener">BKG</a> (${today().slice(0, 4)}) <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Europa: © BKG (${today().slice(0, 4)}) <a href="https://www.govdata.de/dl-de/by-2-0" target="_blank" rel="noopener">dl-de/by-2-0</a>, <a href="https://sgx.geodatenzentrum.de/web_public/gdz/datenquellen/datenquellen_topplusopen_28.12.2026.pdf" target="_blank" rel="noopener">Datenquellen</a>. Farben verändert.${kLive.an ? ' Sportorte: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a>, ODbL' : ''}</p></div><div class="row"><button data-act="kreg" data-v="sw">Schweinfurt</button><button data-act="kreg" data-v="wue">Würzburg</button><button data-act="kreg" data-v="vol">Volkach</button><button data-act="kreg" data-v="eu">Europa</button></div><div id="kl"></div>`;
};
const com2 = V.community;
V.community = () => (ext.com == 'karte' ? com2() + karteV() : com2());
const pKm = p => {
  let s = 0;
  for (let i = 2; i < p.length; i += 2) s += dist({ a: p[i - 2] * rad, o: p[i - 1] * rad }, { a: p[i] * rad, o: p[i + 1] * rad });
  return s;
};
function kBar() {
  const e = $('kb');
  if (!e) return;
  const k = kM?.k;
  e.className = k ? 'on' : '';
  e.innerHTML = !k
    ? `<button class="p kplus" data-sh="kneu">${ic('plus')}Neu</button>`
    : k == 'ort'
      ? `<b>Schieb die Karte, bis der Pfeil auf dem Ort steht.</b><div class="row"><button class="p" data-act="korthier">Hier ist es</button><button data-act="kaus">Abbrechen</button></div>`
      : k == 'zeichnen'
        ? `<b>${kM.pts.length < 2 ? 'Tippe auf den Start, dann Kurve für Kurve entlang der Strecke.' : `${de(pKm(kM.pts), 2)} km`}</b><div class="row"><button class="p" data-act="kfertig" ${kM.pts.length < 4 ? 'disabled' : ''}>Fertig</button><button data-act="kweg1" ${kM.pts.length ? '' : 'disabled'}>Zurück</button><button data-act="kaus">Abbrechen</button></div>`
        : `<b id="kg">${gpsT()}</b><div class="row">${kM.pause ? '<button class="p" data-act="gpause">Weiter</button>' : '<button data-act="gpause">Pause</button>'}<button class="p" data-act="gstop">Beenden</button></div>`;
}
SH.kneu = () =>
  `<h2>Auf die Karte</h2><button class="pick" data-act="gps"><b>Route mit GPS aufzeichnen</b><span>Loslaufen, die Strecke zeichnet sich live auf die Karte.</span></button><button class="pick" data-act="kzei"><b>Route zeichnen</b><span>Tippe die Strecke auf der Karte an.</span></button><button class="pick" data-sh="newroute"><b>Route aus der Uhr</b><span>Aufzeichnung als GPX aus Garmin, Strava oder Komoot.</span></button><button class="pick" data-act="kneuort"><b>Ort eintragen</b><span>Gym, Schwimmbad, Bolzplatz, Kletterwand: alles, wo Sport geht.</span></button>`;
SH.khier = d =>
  `<h2>Mehrere Orte</h2>${d.ids
    .split(',')
    .map(ort)
    .filter(Boolean)
    .map(o => `<button class="pick" data-sh="ort" data-id="${esc(o.id)}"><b>${esc(o.n)}</b><span>${KA[o.k][2]}</span></button>`)
    .join('')}`;
SH.ort = d => {
  const o = ort(d.id);
  if (!o) return '<p>Diesen Ort gibt es nicht mehr.</p>';
  kS = o.id;
  const v = rate(o.rk),
    f = fotos(o.id),
    h = o.h.split('|'),
    i = (new Date().getDay() + 6) % 7,
    mine = o.by && o.by == me() && !o.st;
  return `<h2>${esc(o.n)}</h2><div class="row"><span class="chip">${KA[o.k][2]}</span>${offT(o)}</div>${f.length ? `<div class="kf">${f.map(x => `<figure><img src="${url(x.m)}" alt="Foto von ${esc(o.n)}" loading="lazy"><figcaption>${esc(who(x.by))}${x.by == me() ? `<button class="txt" data-act="kfw" data-id="${esc(x.id)}">Löschen</button>` : ''}</figcaption></figure>`).join('')}</div>` : ''}${kamP('k-f', '', `<label class="kup ff" for="k-f">${ic('cam')}<span>Galerie</span><input id="k-f" type="file" accept="image/*" multiple data-oid="${esc(o.id)}"></label>`)}
 <div>${stars(v)}</div>${cmt(v)}<button class="p" data-sh="rate" data-id="${esc(o.rk)}">Bewerten</button>
 <div>${o.ad ? `<div class="it"><div><b>Adresse</b><span class="mut">${esc(o.ad)}${o.ca ? '. Punkt auf der Karte ungefähr.' : ''}</span></div></div>` : ''}<div class="it"><div style="width:100%"><b>Öffnungszeiten</b>${
   h.length == 7
     ? `<table class="ko">${WD.map(
         (w, j) =>
           `<tr class="${j == i ? 'on' : ''}"><th>${w}</th><td>${
             h[j]
               ? h[j] == '00:00-24:00'
                 ? 'rund um die Uhr'
                 : h[j]
                     .split(',')
                     .map(x => esc(x.replace('-', ' bis ')))
                     .join('<br>')
               : 'geschlossen'
           }</td></tr>`,
       ).join('')}</table>${o.se ? `<span class="mut">Nur in der Saison, Monat ${o.se.replace('-', ' bis ')}.</span>` : ''}`
     : '<span class="mut">Noch nicht bekannt. Weißt du sie? Trag sie ein.</span>'
 }</div></div><div class="it"><div><b>Kosten</b><span class="mut">${esc(o.p) || 'Noch nicht bekannt.'}</span></div></div>${o.x ? `<div class="it"><div><b>Gut zu wissen</b><span class="mut">${esc(o.x)}</span></div></div>` : ''}</div>
 <div class="row">${o.web ? `<a class="kbt" href="${esc(o.web)}" target="_blank" rel="noopener">Website</a>` : ''}<a class="kbt" href="https://www.google.com/maps/dir/?api=1&destination=${o.la},${o.lo}" target="_blank" rel="noopener">Weg dorthin</a><button data-sh="ortb" data-id="${esc(o.id)}">Angaben ergänzen</button></div><button data-act="kinfo" data-id="${esc(o.id)}">Aktuelle Zeiten und Preise suchen</button><div id="k-info" class="mut" style="white-space:pre-line"></div><p class="mut">${o.q ? `Quelle: ${esc(o.q)}, ${o.sd || 'Stand Dezember 2026'}. ` : ''}Feiertage und Ferien können abweichen.</p>${mine ? `<button data-act="kweg" data-id="${esc(o.id)}">Ort löschen</button>` : ''}`;
};
SH.ortb = d => {
  const o = d.id
      ? ort(d.id)
      : { n: d.n || '', k: d.k || 'gym', ad: d.ad || '', h: d.h || '', p: d.p || '', web: d.web || '', x: '' },
    h = o.h.split('|');
  if (!o) return '';
  const u = h.length == 7;
  return `<h2>${d.id ? 'Angaben ergänzen' : 'Ort eintragen'}</h2><div class="g2">${
    d.id
      ? ''
      : fld('Name', 'o-n', `maxlength="80" value="${esc(o.n)}"`, 'f2') +
        sel(
          'Was ist es?',
          'o-k',
          Object.entries(KA).map(([k, v]) => [k, v[2]]),
          o.k,
          '',
          'f2',
        )
  }${fld('Adresse', 'o-ad', `maxlength="120" value="${esc(o.ad)}"`, 'f2')}${fld('Kosten', 'o-p', `maxlength="200" placeholder="Tageskarte 8 €, Monat 25 €" value="${esc(o.p)}"`, 'f2')}${fld('Website', 'o-w', `type="url" maxlength="200" placeholder="https://" value="${esc(o.web)}"`, 'f2')}</div><b>Öffnungszeiten</b><p class="mut">So schreiben: 9:00-21:00. Mehrere mit Komma. Leer heißt geschlossen. 0:00-24:00 heißt immer offen.</p><div class="g2">${WD.map((w, i) => fld(w, 'o-h' + i, `maxlength="60" value="${esc(u ? h[i] : '')}"`)).join('')}</div><button data-act="kalle">Montag für alle Tage übernehmen</button><button class="p" data-act="kosp" data-id="${esc(d.id || '')}" data-la="${esc(d.la || '')}" data-lo="${esc(d.lo || '')}">Speichern</button>`;
};
SH.route = d => {
  const x = COM.routes[d.id];
  if (!x) return '<p>Diese Route gibt es nicht mehr.</p>';
  ext.route = d.id;
  kS = 'route';
  const b = board(d.id),
    v = rate('route:' + d.id);
  return `<h2>${esc(x.name)}</h2><p>${x.type == 'bike' ? 'Radfahren' : 'Laufen'}, ${de(num(x.km), 1)} km</p><div>${stars(v)}</div>${cmt(v)}<button data-sh="rate" data-id="route:${esc(d.id)}">Bewerten</button><h2>${b[0] ? (b[0].u == me() ? 'Diese Route gehört dir' : `Gehört ${esc(who(b[0].u))}`) : 'Noch frei'}</h2>${b
    .slice(0, 20)
    .map(
      (e, i) =>
        `<div class="it ${e.u == me() ? 'me' : ''}"><span class="rk">${i + 1}</span>${av(e.u)}<div><b>${esc(who(e.u))}</b><span class="mut">${hms(e.sec / x.km)}/km, ${nice(e.date)}</span></div><b>${hms(e.sec)}</b></div>`,
    )
    .join(
      '',
    )}${fld('GPX mit deiner Zeit auswählen', 'c-try', 'type="file" accept=".gpx,application/gpx+xml,text/xml"')}<p class="mut">Zählt nur für die ganze Strecke und wenn das Tempo zur Sportart passt.</p>${x.by == me() ? `<button data-act="cdel" data-c="routes" data-id="${esc(d.id)}">Löschen</button>` : ''}`;
};
SH.ksuch = () =>
  `<h2>Orte suchen</h2><div class="g2">${fld('Stadt oder Ort', 'q-o', 'maxlength="60" placeholder="Bamberg"')}${sel(
    'Was?',
    'q-k',
    Object.entries(KA).map(([k, v]) => [k, v[2]]),
    'gym',
  )}</div><button class="p" data-act="ksu">Suchen</button><div id="q-out"></div><p class="mut">Die Suche läuft über dein eigenes Claude-Konto. Prüfe Zeiten und Preise auf der Website, bevor du losfährst.</p>`;
SH.rspeich = () => {
  const g = kM?.k == 'gps',
    km = pKm(kM?.pts || []);
  return `<h2>${g ? 'Geschafft' : 'Route speichern'}</h2><div class="nums">${stat(de(km, 2), 'Kilometer')}${g ? stat(hms(gpsSec()), 'Zeit') + stat(km > 0.05 ? hms(gpsSec() / km) : '0:00', 'pro km') : ''}</div><div class="g2">${fld('Name der Route', 'r-name', 'maxlength="60" placeholder="Mainrunde"')}${sel(
    'Sportart',
    'r-type',
    [
      ['run', 'Laufen'],
      ['bike', 'Radfahren'],
    ],
    kM?.ty || 'run',
  )}${
    g
      ? sel(
          'Anfang und Ende verbergen',
          'r-cut',
          [
            ['0.2', 'je 200 m weglassen'],
            ['0.5', 'je 500 m weglassen'],
            ['0', 'ganze Strecke zeigen'],
          ],
          '0.2',
          '',
          'f2',
        )
      : ''
  }</div>${g ? '<p class="mut">So sieht niemand, wo du wohnst.</p>' : ''}<button class="p" data-act="krsp">Als Route speichern</button>${g ? '<button data-act="gtrain">Nur als Training eintragen</button><button data-act="gverw">Verwerfen</button>' : ''}`;
};
const APOS = () =>
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1),
  SITE = 'https://clemensstumpf2007-maker.github.io/athletes-place/',
  schritt = l =>
    l.map((x, i) => `<div class="it"><div><b>${i + 1}. ${x[0]}</b><span class="mut">${x[1]}</span></div></div>`).join('');
SH.gpsno = () =>
  NAT
    ? `<h2>Standort einschalten</h2><p>Öffne die Einstellungen der App und wähle bei Standort „${natP == 'android' ? 'Bei Nutzung der App zulassen' : 'Beim Verwenden der App'}“ und „Genauer Standort“.</p><button class="p" data-act="natein">Einstellungen öffnen</button><button data-act="gpsan">Noch einmal prüfen</button><p id="gp-r" role="status"></p>`
    : window.claude
      ? `<h2>Standort geht nur auf der Website</h2><p>Du hast die App gerade in Claude offen. Claude gibt Seiten keinen Standort, deshalb kommt auch keine Frage.</p><a class="kbt p" href="${SITE}" target="_blank" rel="noopener">Website öffnen</a><p class="mut">Öffne sie in ${APOS() ? 'Safari' : 'Chrome'}, nicht im Fenster von Claude. Dann über Teilen auf den Home-Bildschirm legen.</p>`
      : `<h2>Standort einschalten</h2><button class="p" data-act="gpsan">${ic('ziel')}Standort jetzt erlauben</button><p id="gp-r" role="status"></p><h3>Es kommt keine Frage?</h3>${
          APOS() && (navigator.standalone || matchMedia('(display-mode:standalone)').matches)
            ? schritt([
                ['Ortungsdienste an', 'iPhone-Einstellungen, Datenschutz und Sicherheit, Ortungsdienste einschalten.'],
                [
                  'Safari-Websites erlauben',
                  'Gleiche Seite, weiter unten „Safari-Websites“: „Beim Verwenden der App“ wählen und „Genauer Standort“ einschalten. Das gilt auch für die App auf dem Startbildschirm.',
                ],
                [
                  'App ganz schließen',
                  'Wisch sie in der Übersicht nach oben weg und öffne sie neu. Dann fragt das iPhone noch einmal.',
                ],
              ])
            : APOS()
              ? schritt([
                  [
                    'In Safari öffnen',
                    'Aus Claude, Instagram oder WhatsApp heraus öffnet sich oft ein eigenes Fenster. Tippe dort auf das Kompass-Symbol oder kopiere die Adresse in Safari.',
                  ],
                  ['Ortungsdienste an', 'Einstellungen, Datenschutz und Sicherheit, Ortungsdienste einschalten.'],
                  [
                    'Safari erlauben',
                    'Gleiche Seite, weiter unten „Safari-Websites“: „Beim Verwenden der App“ wählen und „Genauer Standort“ einschalten.',
                  ],
                  [
                    'Für diese Seite erlauben',
                    'In Safari auf das Symbol neben der Adresse tippen, dann Website-Einstellungen, Standort, Erlauben.',
                  ],
                  ['Seite neu laden', 'Danach oben auf den Knopf tippen.'],
                ])
              : schritt([
                  [
                    'In Chrome öffnen',
                    'Aus anderen Apps heraus öffnet sich oft ein eigenes Fenster. Über die drei Punkte kommst du zu „In Chrome öffnen“.',
                  ],
                  ['Standort am Handy an', 'Schnelleinstellungen von oben herunterziehen und Standort einschalten.'],
                  [
                    'Für diese Seite erlauben',
                    'In Chrome auf das Symbol links neben der Adresse tippen, dann Berechtigungen, Standort, Zulassen.',
                  ],
                  [
                    'Chrome erlauben',
                    'Handy-Einstellungen, Apps, Chrome, Berechtigungen, Standort: zulassen und „Genauer Standort“ einschalten.',
                  ],
                  ['Seite neu laden', 'Danach oben auf den Knopf tippen.'],
                ])
        }`;
A.natein = () => natEin();
const KEINA = 'Es kommt keine Antwort. Meist ist das ein Fenster in einer anderen App. Geh die Schritte hier drunter durch.';
A.gpsan = () => {
  const e = $('gp-r');
  if (!navigator.geolocation) {
    e.textContent = 'Dieser Browser kann keinen Standort. Öffne die Seite in Safari oder Chrome.';
    return;
  }
  e.textContent = 'Warte auf deine Erlaubnis …';
  // Manche Fenster antworten nie. Dann sagt die App selbst, wie es weitergeht
  const w = setTimeout(() => {
    e.textContent = KEINA;
  }, 15000);
  navigator.geolocation.getCurrentPosition(
    p => {
      clearTimeout(w);
      if (p.coords.accuracy > 1200) {
        e.textContent = `Erlaubt, aber nur auf ${de(p.coords.accuracy / 1e3, 0)} km genau. Schalte „Genauer Standort“ ein, die Schritte stehen hier drunter.`;
        kNeuO();
        return;
      }
      e.textContent = `Klappt. Dein Standort ist auf ${Math.round(p.coords.accuracy)} m genau.`;
      kNeuO();
    },
    async x => {
      clearTimeout(w);
      if (x.code == 1 && (await kFrag()) == 'prompt') {
        e.textContent = 'Du hast die Frage weggetippt. Tippe noch einmal auf den Knopf und wähle „Zulassen“.';
        return;
      }
      e.textContent =
        x.code == 1
          ? 'Der Standort ist für diese Seite gesperrt. Dein Handy fragt dann nicht mehr. Geh die Schritte hier drunter durch.'
          : x.code == 3
            ? 'Noch kein Signal. Geh ans Fenster oder nach draußen und versuch es noch einmal.'
            : 'Dein Handy findet gerade keinen Standort. Sind die Ortungsdienste an?';
    },
    { enableHighAccuracy: true, timeout: 20000 },
  );
};

// ---------- GPS
let gW = null,
  gL = null;
const gpsSec = () => (kM?.k == 'gps' ? Math.round(((kM.pause || Date.now()) - kM.t0 - kM.off) / 1e3) : 0),
  gpsT = () => {
    const km = pKm(kM.pts),
      s = gpsSec();
    return `${de(km, 2)} km, ${hms(s)}${km > 0.1 ? `, ${hms(s / km)}/km` : ''}${kM.pts.length ? '' : '. Warte auf GPS …'}`;
  };
const gEnd = () => {
  if (gW != null) navigator.geolocation.clearWatch(gW);
  gW = null;
  gL?.release?.().catch(() => {});
  gL = null;
  try {
    localStorage.removeItem('ap-gps');
  } catch (e) {}
};
setInterval(() => {
  const e = $('kg');
  if (e && kM?.k == 'gps' && !kM.pause) e.textContent = gpsT();
}, 1000);
// Aufzeichnung als GPX, damit dieselben Prüfungen gelten wie bei einer hochgeladenen Datei
const kGpx = () =>
  new File(
    [
      `<gpx xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>${kM.ts.map((t, i) => `<trkpt lat="${kM.pts[i * 2]}" lon="${kM.pts[i * 2 + 1]}"><time>${new Date(t).toISOString()}</time></trkpt>`).join('')}</trkseg></trk></gpx>`,
    ],
    'a.gpx',
  );

const kAuf = v => {
    ext.com = 'karte';
    if (view != 'community') go('community');
    else {
      closeS();
      render();
    }
  },
  com0 = A.com;
const kklein = async f => {
  const b = await createImageBitmap(f, { imageOrientation: 'from-image' }),
    q = Math.min(1, 1600 / Math.max(b.width, b.height)),
    c = mkC(Math.round(b.width * q), Math.round(b.height * q));
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  return new File([await new Promise(r => c.toBlob(r, 'image/jpeg', 0.84))], 'ort.jpg', { type: 'image/jpeg' });
};
const hN = t => {
  t = t
    .trim()
    .replace(/\s*(–|bis)\s*/g, '-')
    .replace(/\s*Uhr/g, '')
    .replace(/\s/g, '');
  if (!t) return '';
  const o = t.split(',').map(x => x.match(/^(\d{1,2})(?::(\d\d))?-(\d{1,2})(?::(\d\d))?$/));
  return o.every(m => m && +m[1] < 25 && +m[3] < 25)
    ? o.map(m => `${p2(+m[1])}:${m[2] || '00'}-${p2(+m[3])}:${m[4] || '00'}`).join(',')
    : null;
};
const addr0 = A.addroute;
Object.assign(A, {
  com(b) {
    if (['routen', 'gyms'].includes(b.dataset.v)) b = { dataset: { ...b.dataset, v: 'karte' } };
    if (b.dataset.v != 'karte' && kM && kM.k != 'gps') kM = null;
    com0(b);
  },
  kz(b) {
    kFly(K.x, K.y, Math.max(3.6, Math.min(17.5, Math.round(K.z + +b.dataset.n))), 240);
  },
  kmehr() {
    ext.kn = (ext.kn || 8) + 20;
    kListe();
  },
  kreg(b) {
    const [la, lo, z] = {
      sw: [50.049, 10.219, 12.9],
      wue: [49.792, 9.94, 12.9],
      vol: [49.866, 10.226, 14.3],
      eu: [50.5, 11, 4.1],
    }[b.dataset.v];
    Object.assign(K, { x: kX(lo), y: kY(la), z });
    kGo();
  },
  kort(b) {
    const o = ort(b.dataset.id);
    if (!o) return;
    kS = o.id;
    Object.assign(K, { x: kX(o.lo), y: kY(o.la), z: Math.max(K.z, 14.6) });
    kGo();
    openS('ort', { id: o.id });
  },
  krou(b) {
    const x = COM.routes[b.dataset.id];
    if (!x) return;
    ext.route = b.dataset.id;
    kS = 'route';
    kFit(x.pts);
    kGo();
    openS('route', { id: b.dataset.id });
  },
  kloc() {
    if (!navigator.geolocation || window.claude) return openS('gpsno');
    if (
      kMe &&
      !kMe.alt &&
      Math.hypot(kX(kMe.p[1]) - K.x, kY(kMe.p[0]) - K.y) < 6 * kres() &&
      window.DeviceOrientationEvent?.requestPermission
    )
      window.DeviceOrientationEvent.requestPermission()
        .then(z => z == 'granted' && kKompass())
        .catch(() => {});
    if (kMe && !kMe.alt) return void kFly(kX(kMe.p[1]), kY(kMe.p[0]), Math.max(K.z, 14.5));
    kWeg = 0;
    kMe = null;
    if (kNo == 1 || kNo == 3) return openS('gpsno');
    kNo = 0;
    kNoB();
    say('Standort wird gesucht …');
    kOrt();
  },
  kfrag() {
    say('Standort wird gesucht …');
    kNeuO();
  },
  kaus() {
    kM = null;
    kBar();
    kGo();
  },
  kneuort() {
    kAuf();
    kM = { k: 'ort' };
    kBar();
    kGo();
  },
  kset(b) {
    kM = { k: 'ort', gy: b.dataset.id };
    closeS();
    $('km')?.scrollIntoView({ block: 'center' });
    kBar();
    kGo();
  },
  korthier() {
    const la = +kLa(K.y).toFixed(5),
      lo = +kLo(K.x).toFixed(5),
      g = kM.gy,
      v = kM.v;
    kM = null;
    kBar();
    kGo();
    if (g) {
      if (cput('gyms', g, { ...COM.gyms[g], la, lo })) {
        kS = 'gym:' + g;
        same();
        say('Ist jetzt auf der Karte.');
      }
      return;
    }
    openS('ortb', { la, lo, ...v });
  },
  kalle() {
    for (let i = 1; i < 7; i++) $('o-h' + i).value = G('o-h0');
  },
  kosp(b) {
    const id = b.dataset.id,
      h = [];
    for (let i = 0; i < 7; i++) {
      const t = hN(G('o-h' + i));
      if (t == null) return say(`Die Zeit am ${WD[i]} verstehe ich nicht. Schreib zum Beispiel 9:00-21:00.`);
      h.push(t);
    }
    let w = G('o-w');
    if (w && !/^https?:\/\//.test(w)) w = 'https://' + w;
    const o = { ad: G('o-ad'), p: G('o-p'), web: w, h: h.some(Boolean) ? h.join('|') : '', by: me(), at: Date.now() },
      c = id && ort(id);
    let k, ok;
    if (c) {
      if (c.gy) ok = cput('gyms', c.gy, { ...COM.gyms[c.gy], ...o, by: COM.gyms[c.gy].by, place: o.ad || COM.gyms[c.gy].place });
      else
        ok = cput(
          'spots',
          c.st ? 's_' + id : id,
          c.st ? { ...o, q: 'Community' } : { ...COM.spots[id], ...o, by: COM.spots[id].by },
        );
      k = id;
    } else {
      const n = G('o-n');
      if (!n) return say('Wie heißt der Ort?');
      k = 'o' + uid();
      ok = cput('spots', k, { ...o, n, k: G('o-k'), la: +b.dataset.la, lo: +b.dataset.lo });
    }
    if (!ok) return;
    kS = k;
    same();
    openS('ort', { id: k });
    say('Gespeichert.');
  },
  kweg(b) {
    if (!sure(b)) return;
    const o = ort(b.dataset.id);
    o?.gy ? cdel('gyms', o.gy) : cdel('spots', b.dataset.id);
    kS = null;
    closeS();
    same();
  },
  kfw(b) {
    if (!sure(b)) return;
    const x = COM.spots[b.dataset.id];
    cdel('spots', b.dataset.id);
    if (x?.m && assets) assets.delete(x.m).catch(() => {});
    openS('ort', sheet.d);
  },
  kinfo(b) {
    const o = ort(b.dataset.id);
    return busyB(b, 'Suche läuft …', async () => {
      if (!sample || !(await sample.limits()).webSearch)
        throw Error('Die Suche ist hier gerade nicht verfügbar. Schau auf der Website nach.');
      const r = await sample(
          `Suche im Web die aktuellen Öffnungszeiten und Preise von: ${o.n}, ${o.ad}. Nenne kurz: Öffnungszeiten je Wochentag, wichtigste Preise, Besonderheiten (Ferien, Umbau, Ermäßigung). Nenne nur, was du in der Suche findest, und sage, was unklar ist. Deutsch, kurze Zeilen, reiner Text ohne Markdown.`,
          { webSearch: true },
        ),
        e = $('k-info');
      if (!e) return;
      box(e, r.text);
      for (const s of (r.sources || []).slice(0, 4))
        if (/^https?:\/\//.test(s.url)) {
          const a = document.createElement('a');
          a.href = s.url;
          a.target = '_blank';
          a.rel = 'noopener';
          a.textContent = s.title || s.url;
          const p = document.createElement('p');
          p.append(a);
          e.append(p);
        }
    });
  },
  ksu(b) {
    const s = G('q-o'),
      k = G('q-k');
    if (!s) return say('In welcher Stadt soll ich suchen?');
    return busyB(b, 'Suche läuft …', async () => {
      if (!sample || !(await sample.limits()).webSearch) throw Error('Die Suche ist hier gerade nicht verfügbar.');
      const r = await sample(
          `Suche im Web nach Sportorten der Art "${KA[k][2]}" in: ${s}. Antworte nur mit einem JSON-Array mit höchstens 8 Einträgen, ohne weiteren Text: [{"n":"Name","ad":"Straße Hausnummer, PLZ Ort","p":"wichtigste Preise oder leer","web":"https-Adresse oder leer"}]. Nur Orte aus der Suche, nichts erfinden.`,
          { webSearch: true },
        ),
        m = r.text.match(/\[[\s\S]*\]/);
      let l = [];
      try {
        l = JSON.parse(m[0]);
      } catch (e) {
        throw Error('Dazu habe ich nichts Brauchbares gefunden.');
      }
      ext.kq = l
        .filter(x => x && x.n)
        .slice(0, 8)
        .map(x => ({
          n: String(x.n).slice(0, 80),
          ad: String(x.ad || '').slice(0, 120),
          p: String(x.p || '').slice(0, 200),
          web: /^https?:/.test(x.web) ? x.web : '',
          k,
        }));
      const e = $('q-out');
      if (e)
        e.innerHTML =
          ext.kq
            .map(
              (x, i) =>
                `<div class="it"><div><b>${esc(x.n)}</b><span class="mut">${esc(x.ad)}${x.p ? '<br>' + esc(x.p) : ''}</span>${x.web ? `<a href="${esc(x.web)}" target="_blank" rel="noopener">Website</a>` : ''}</div><button data-act="kq" data-n="${i}">Eintragen</button></div>`,
            )
            .join('') || '<p>Nichts gefunden.</p>';
    });
  },
  kq(b) {
    const v = ext.kq[+b.dataset.n];
    kAuf();
    kM = { k: 'ort', v };
    kBar();
    kGo();
    say('Schieb die Karte auf den Ort.');
  },
  kzei() {
    kAuf();
    kM = { k: 'zeichnen', pts: [] };
    kBar();
    kGo();
  },
  kweg1() {
    kM.pts.splice(-2);
    kBar();
    kGo();
  },
  kfertig() {
    openS('rspeich');
  },
  gps() {
    closeS();
    trkGo({ type: 'run', sport: 'Laufen', title: 'Laufen', date: today() });
  },
  gpause() {
    if (kM.pause) {
      kM.off += Date.now() - kM.pause;
      kM.pause = 0;
    } else kM.pause = Date.now();
    kBar();
  },
  gstop() {
    if (!kM.pause) kM.pause = Date.now();
    kBar();
    openS('rspeich');
  },
  gverw(b) {
    if (b.dataset.s != 1) {
      b.dataset.s = 1;
      b.textContent = 'Wirklich verwerfen?';
      return;
    }
    gEnd();
    kM = null;
    closeS();
    kBar();
    kGo();
  },
  gtrain() {
    const km = pKm(kM.pts),
      s = gpsSec(),
      ty = G('r-type');
    gEnd();
    kM = null;
    closeS();
    newL({
      type: ty,
      sport: ty == 'bike' ? 'Radfahren' : 'Laufen',
      title: ty == 'bike' ? 'Radfahren' : 'Laufen',
      km: de(km, 2).replace(/\./g, ''),
      dur: s < 3600 ? '0:' + hms(s).padStart(5, '0') : hms(s),
      t0: 0,
    });
  },
  async krsp() {
    const n = G('r-name'),
      ty = G('r-type');
    if (!n) return say('Gib der Route einen Namen.');
    const g = kM.k == 'gps';
    let x,
      id = 'r' + uid(),
      t = 'Route gespeichert.';
    try {
      if (g) {
        const f = await file(kGpx(), ty),
          cut = +G('r-cut'),
          km = f.km - 2 * cut;
        if (km < 0.5) return say('Die Strecke ist zu kurz. Sie braucht nach dem Kürzen mindestens 500 m.');
        x = {
          name: n,
          type: ty,
          km: Math.round(km * 100) / 100,
          pts: res(f, cut, f.km - cut, Math.max(0.05, km / 300)).flatMap(p => [+(p.a / rad).toFixed(5), +(p.o / rad).toFixed(5)]),
          by: me(),
          date: today(),
        };
        if (!cput('routes', id, x)) return;
        const s = !f.bad && match(x, f);
        if (s) t += ' ' + effort(id, s);
      } else {
        const km = pKm(kM.pts);
        if (km < 0.5) return say('Die Strecke ist kürzer als 500 m.');
        if (km > 300) return say('Die Strecke ist länger als 300 km.');
        x = {
          name: n,
          type: ty,
          km: Math.round(km * 100) / 100,
          pts: dicht(kM.pts, Math.max(0.05, km / 300)),
          by: me(),
          date: today(),
        };
        if (!cput('routes', id, x)) return;
      }
    } catch (e) {
      return say(e.message);
    }
    if (g) gEnd();
    kM = null;
    ext.route = id;
    kS = 'route';
    closeS();
    kFit(x.pts);
    same();
    say(t);
  },
  async addroute(b) {
    const o = ext.route;
    await addr0(b);
    if (ext.route != o && COM.routes[ext.route]) {
      kS = 'route';
      kFit(COM.routes[ext.route].pts);
      kGo();
    }
  },
});
// Gezeichnete Linie gleichmäßig unterteilen, damit Zeiten darauf gewertet werden können
function dicht(p, st) {
  const o = [p[0], p[1]];
  for (let i = 2; i < p.length; i += 2) {
    const d = dist({ a: p[i - 2] * rad, o: p[i - 1] * rad }, { a: p[i] * rad, o: p[i + 1] * rad }),
      n = Math.max(1, Math.round(d / st));
    for (let j = 1; j <= n; j++)
      o.push(+(p[i - 2] + ((p[i] - p[i - 2]) * j) / n).toFixed(5), +(p[i - 1] + ((p[i + 1] - p[i - 1]) * j) / n).toFixed(5));
  }
  return o;
}
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id != 'k-f' || !t.files.length) return;
  const id = t.dataset.oid,
    l = [...t.files].slice(0, 6);
  t.disabled = true;
  let n = 0;
  say('Foto wird hochgeladen …');
  for (const f of l)
    try {
      const k = await kklein(f),
        r = await up(k),
        m = typeof r == 'string' ? r : r.id;
      if (cput('spots', 'f' + uid() + n, { foto: id, m, by: me(), at: Date.now() + n })) n++;
    } catch (x) {
      say(
        x.message && !/decode|source image/i.test(x.message)
          ? x.message
          : 'Dieses Bild lässt sich nicht öffnen. Versuch ein JPG oder PNG.',
      );
      break;
    }
  t.disabled = false;
  t.value = '';
  if (n) {
    if (sheet?.k == 'ort') openS('ort', { id });
    say(n == 1 ? 'Foto ist drin.' : n + ' Fotos sind drin.');
  }
});
document.addEventListener(
  'close',
  e => {
    if (e.target.id == 'sheet' && kS && $('km')) {
      kS = null;
      kDraw();
    }
  },
  true,
);
// Startseite: Karte zum Antippen
const ho3 = V.home;
V.home = () => {
  const n = orte().length,
    o = orte().filter(x => offen(x)?.[0]).length;
  return hPlatz(
    ho3(),
    'bunt',
    `<button class="kt" data-act="com" data-v="karte"><img src="m/sw11.webp" alt="" loading="lazy"><i>${ic('ziel')}</i><i>${ic('ziel')}</i><i>${ic('ziel')}</i><span><b>Karte</b>${n} Sportorte, ${feier(today()) ? 'heute ist Feiertag' : o + ' jetzt offen'}</span></button>`,
  );
};
try {
  const g = LS('ap-gps');
  if (g?.pts?.length > 20) kM = { ...g, pause: g.pause || Date.now() };
} catch (e) {}
