// Athletes Place: Ziele überall groß, GPS-Start auf der Startseite, Bilder zum Teilen je nach Sportart
if (NAT) dl = { save: natSich };
else if (kLive.an && !dl)
  dl = {
    save: async ({ filename, data }) => {
      const u = URL.createObjectURL(
          data instanceof Blob
            ? data
            : new Blob([data], { type: /\.ics$/.test(filename) ? 'text/calendar' : 'application/json' }),
        ),
        a = document.createElement('a');
      a.href = u;
      a.download = filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 60000);
    },
  };
// ---------- Ziele groß: Startseite direkt unter der Woche, Profil und Einrichten
const zwAll = ctx =>
  `<div class="zwr">${gsort()
    .map(g => zwK(g, ctx))
    .join('')}</div>`;
const tl_ho7 = V.home;
V.home = () => {
  let h = tl_ho7();
  const a = h.indexOf('<section class="gls">'),
    e = a < 0 ? -1 : h.indexOf('</section>', a) + 10,
    gps = `<button class="gpsb" data-sh="gps"><i>${ic('ziel')}</i><span><b>Strecke aufzeichnen</b>Live mit GPS und Karte</span></button>`;
  if (a < 0) return h;
  const g = h.slice(a, e);
  h = h.slice(0, a) + h.slice(e);
  const d = h.indexOf('<div class="dsts">'),
    i = h.indexOf('</div>', d);
  return d < 0 || i < 0 ? h + gps + g : h.slice(0, i + 6) + gps + g + h.slice(i + 6);
};
const tl_ich7 = V.ich;
V.ich = () => {
  const h = tl_ich7();
  if (!S.goals.length) return h;
  const a = h.indexOf('<div class="hls">'),
    e = h.indexOf('</div>', a);
  return a < 0
    ? h
    : h.slice(0, a) +
        `<section class="gls"><div class="hd"><h2>Deine Ziele</h2><button class="txt" data-sh="goal">Hinzufügen</button></div>${zwAll('i')}</section>` +
        h.slice(e + 6);
};
// ---------- GPS: so startet und misst es
SH.gps = () => {
  const l = [
    ...new Set([
      ...S.sports.filter(s => trk.RAUS.includes(s)),
      'Laufen',
      'Radfahren',
      'Wandern',
      'Trailrunning',
      'Walking',
      'Mountainbike',
      'Ski alpin',
      'Langlauf',
      'Inlineskaten',
      ...trk.RAUS,
    ]),
  ].filter(s => s != 'Anderes');
  return `<h2>Strecke aufzeichnen</h2>${kLive.an ? '<button data-sh="gpsno">Standort prüfen und erlauben</button>' : '<div class="note"><p>In Claude ist GPS gesperrt. Hier läuft nur die Uhr. Mit Karte und Kilometern misst die App nur auf deiner Website.</p><a class="kbt" href="' + SITE + '" target="_blank" rel="noopener">Website öffnen</a></div>'}<div class="tog">${l
    .slice(0, ext.gpsa ? 99 : 8)
    .map(s => `<button data-act="free" data-v="${esc(s)}">${esc(s)}</button>`)
    .join(
      '',
    )}${ext.gpsa ? '' : '<button class="txt" data-act="gpsa">Alle zeigen</button>'}</div><div class="it"><div><b>1. Sportart antippen</b><span class="mut">Karte und Uhr starten sofort.</span></div></div><div class="it"><div><b>2. Standort erlauben</b><span class="mut">Dein Handy fragt beim ersten Mal. Wähle „Erlauben“ und „Genauer Standort“.</span></div></div><div class="it"><div><b>3. ${NAT ? 'Handy sperren' : 'Taschenmodus antippen'}</b><span class="mut">${NAT ? 'Bildschirm aus und ab in die Tasche. Die App zeichnet weiter auf.' : 'Der Bildschirm wird schwarz und gesperrt, das GPS läuft weiter. Drück nicht die Seitentaste, sonst stoppt es.'}</span></div></div><div class="it"><div><b>4. Pause, dann Beenden</b><span class="mut">Danach siehst du die Auswertung und Bilder zum Teilen.</span></div></div>`;
};
A.gpsa = () => {
  ext.gpsa = 1;
  openS('gps');
};
const tl_add7 = SH.add;
SH.add = d =>
  tl_add7(d).replace(
    '<div class="seg"><button data-act="lnt"',
    `<button class="pick gpsp" data-sh="gps"><b>Strecke aufzeichnen</b><span>Live mit GPS und Karte</span></button><div class="seg"><button data-act="lnt"`,
  );

const Teil = (() => {
  const PI = Math.PI,
    BG = '#0b0c0c',
    WH = '#f3f3ee',
    GR = '#9aa19e',
    PK = () => getComputedStyle(document.documentElement).getPropertyValue('--red').trim() || '#ff2e63',
    rd = s => {
      let z = (hash(String(s)) % 2147483646) + 1;
      return () => (z = (z * 48271) % 2147483647) / 2147483647;
    };
  const G = {
      lauf: ['Laufen', 'Walking', 'Rollstuhlsport', 'Leichtathletik'],
      berg: ['Trailrunning', 'Wandern', 'Langlauf', 'Mountainbike'],
      rad: ['Radfahren', 'Handbike', 'Triathlon', 'Spinning', 'Inlineskaten', 'Skateboard', 'Reiten'],
      ski: ['Ski alpin', 'Snowboard'],
      schwimm: ['Schwimmen'],
      eis: ['Eislaufen'],
      wasser: ['Rudern', 'Kanu', 'Stand-up-Paddling', 'Surfen', 'Segeln', 'Tauchen'],
      kraft: ['Krafttraining', 'Gewichtheben', 'CrossFit', 'Calisthenics', 'Hyrox'],
      team: [
        'Fußball',
        'Basketball',
        'Handball',
        'Volleyball',
        'Hockey',
        'American Football',
        'Rugby',
        'Tennis',
        'Badminton',
        'Tischtennis',
        'Squash',
        'Padel',
      ],
      kampf: ['Boxen', 'Kickboxen', 'Judo', 'Brazilian Jiu-Jitsu', 'Karate', 'Ringen', 'Fechten'],
      wand: ['Klettern', 'Bouldern'],
    },
    grp = s => Object.keys(G).find(k => G[k].includes(s)) || 'form';
  const LI = {
    lauf: 'foto bib splits runden karte strecke',
    berg: 'foto gipfel linien karte splits strecke',
    rad: 'foto etappe tacho karte strecke',
    ski: 'foto abf piste karte',
    schwimm: 'foto bahnen welle karte',
    eis: 'foto runden tacho karte strecke',
    wasser: 'foto welle karte strecke',
    kraft: 'foto scheiben muskeln bon',
    team: 'foto tafel ticket kreis',
    kampf: 'foto fight tafel kreis',
    wand: 'foto wand ticket kreis',
    form: 'foto kreis ticket strecke',
  };
  const NM = {
    foto: 'Foto',
    bib: 'Startnummer',
    splits: 'Kilometer für Kilometer',
    runden: 'Stadionrunden',
    karte: 'Karte',
    strecke: 'Leuchtspur',
    gipfel: 'Gipfel',
    linien: 'Höhenlinien',
    etappe: 'Etappe',
    tacho: 'Tacho',
    abf: 'Abfahrten',
    piste: 'Piste',
    bahnen: 'Bahnen',
    welle: 'Welle',
    scheiben: 'Hantel',
    muskeln: 'Muskeln',
    bon: 'Kassenbon',
    tafel: 'Anzeigetafel',
    ticket: 'Ticket',
    fight: 'Kampfabend',
    wand: 'Kletterwand',
    kreis: 'Zeitkreis',
    plakat: 'Filmplakat',
    sticker: 'Sticker ohne Hintergrund',
  };
  // Strecke ohne Anfang und Ende, damit niemand sieht, wo du wohnst
  function pts(w, o) {
    const p = w.tr?.p;
    if (!p || p.length < 8) return null;
    if (!o.cut || trk.pist(sportOf(w))) return p;
    const n = p.at(-1)[5],
      q = p.filter(x => x[5] >= 0.2 && x[5] <= n - 0.2);
    return q.length > 6 ? q : null;
  }
  const hh = w => w.tr?.p?.some(x => x[3] != null),
    bar = w => {
      let b = null;
      for (const e of w.ex || [])
        if (XD[e.id]?.q.includes('lh'))
          for (const s of e.sets || [])
            if (num(s.kg) >= 25 && num(s.reps) && (!b || num(s.kg) > b.kg || (num(s.kg) == b.kg && num(s.reps) > b.r)))
              b = { id: e.id, kg: num(s.kg), r: num(s.reps) };
      return b;
    },
    lang = w => Math.round((w.sec || 0) / 60);
  const geht = {
    bib: w => w.km > 0,
    splits: w => w.tr?.spl?.length > 1,
    runden: w => w.km > 0,
    karte: (w, o) => pts(w, o) && !o.nk,
    strecke: (w, o) => pts(w, o),
    gipfel: w => hh(w) && w.tr.up >= 20,
    linien: (w, o) => pts(w, o),
    etappe: w => hh(w) && w.tr.up >= 20,
    tacho: w => w.km > 0 && w.sec > 0,
    abf: w => w.tr?.ab?.length,
    piste: (w, o) => pts(w, o),
    bahnen: w => w.km > 0,
    welle: () => 1,
    scheiben: w => bar(w),
    muskeln: w => w.ex?.length,
    bon: w => w.ex?.length,
    tafel: w => w.sec > 0,
    ticket: () => 1,
    fight: () => 1,
    wand: () => 1,
    kreis: w => w.sec > 0,
    foto: () => 1,
    plakat: () => 1,
    sticker: () => 1,
  };
  const liste = (w, o) => [...LI[grp(sportOf(w))].split(' '), 'plakat', 'sticker'].filter(d => geht[d](w, o));
  // Werte zum An- und Abwählen
  function werte(w) {
    const s = sportOf(w),
      t = w.tr,
      o = [],
      f = trk.fuss(s),
      pi = trk.pist(s),
      m = w.m || {},
      P = (k, v, l) => v && o.push([k, String(v), l]);
    if (w.km) P('km', de(w.km, s == 'Schwimmen' || w.km < 10 ? 2 : 1) + ' km', 'Strecke');
    if (w.type == 'gym' && w.ex?.length) {
      const v = vol(w);
      if (v) P('vol', v >= 1000 ? de(v / 1000) + ' t' : de(v, 0) + ' kg', 'bewegt');
      P(
        'satz',
        w.ex.reduce((a, e) => a + e.sets.length, 0),
        'Sätze',
      );
    }
    if (pi && t?.ab?.length) {
      P('abf', t.ab.length, 'Abfahrten');
      P(
        'tm',
        de(
          t.ab.reduce((a, x) => a + x.hm, 0),
          0,
        ) + ' m',
        'Tiefenmeter',
      );
    } else if (pi && m.abf) P('abf', m.abf, 'Abfahrten');
    if (w.sec) P('zeit', hms(w.sec), 'Zeit');
    if (w.km && w.sec && !pi)
      f || s == 'Schwimmen'
        ? s == 'Schwimmen'
          ? P('tempo', hms(w.sec / w.km / 10), 'pro 100 m')
          : P('tempo', hms(w.sec / w.km), 'pro km')
        : P('tempo', de((w.km / w.sec) * 3600, 1) + ' km/h', 'im Schnitt');
    if (!pi && (t?.up > 4 || num(m.hm))) P('up', de(t?.up > 4 ? t.up : num(m.hm), 0) + ' m', 'Höhenmeter');
    if (t?.vmax && (pi || !f)) P('vmax', de(t.vmax, 0) + ' km/h', 'Spitze');
    for (const x of mOf(s)) if (m[x[0]] && !['hm', 'abf'].includes(x[0])) P(x[0], mv(x, m[x[0]]), x[1].replace(/ \(.*\)/, ''));
    if (w.hr) P('hr', w.hr, 'Puls');
    for (const d of (RLG[s] || []).filter(d => d.Q == 'D' && t?.best?.[d.p[0]] && w.km > +d.p[0] * 1.05).slice(-2))
      P('b' + d.k, hms(t.best[d.p[0]]), 'Schnellste ' + d.n);
    if (!ohneZ() && w.sec) P('kcal', 'ca. ' + kcalOf(w), 'kcal');
    return o;
  }
  const wahl = (w, o) => {
    const l = werte(w);
    return o.st ? l.filter(x => o.st.includes(x[0])) : l.slice(0, 3);
  };
  // ---------- Zeichenhelfer, alles in 1080 Breite
  const F = (x, s, a) => (x.font = a ? `${a} ${s}px Archivo,Arial,sans-serif` : `400 ${s}px Anton,Impact,sans-serif`);
  function T(x, t, X, Y, s, o = {}) {
    t = String(t);
    F(x, s, o.a);
    if (o.max) {
      const b = x.measureText(t).width;
      if (b > o.max) {
        s = Math.floor((s * o.max) / b);
        F(x, s, o.a);
      }
    }
    x.textAlign = o.al || 'left';
    x.textBaseline = o.b || 'alphabetic';
    x.fillStyle = o.c || WH;
    x.fillText(t, X, Y);
    return s;
  }
  let lp = null;
  function logo(x, X, Y, w, c = WH, h = PK()) {
    lp ??= [new Path2D(LG), new Path2D(LP)];
    x.save();
    x.translate(X, Y);
    x.scale(w / 10652, w / 10652);
    x.fillStyle = c;
    x.fill(lp[0]);
    x.fillStyle = h;
    x.fill(lp[1]);
    x.restore();
  }
  const grau = (x, W, H) => {
    x.save();
    x.globalCompositeOperation = 'saturation';
    x.fillStyle = '#000';
    x.fillRect(0, 0, W, H);
    x.restore();
  };
  function bild(x, W, H, o, f = 0.3) {
    const i = o.im;
    if (!i) {
      x.fillStyle = '#1a1c1c';
      x.fillRect(0, 0, W, H);
      return;
    }
    const iw = i.width || i.naturalWidth,
      ih = i.height || i.naturalHeight,
      k = Math.max(W / iw, H / ih);
    x.drawImage(i, (W - iw * k) * (o.fo?.[0] ?? 0.5), (H - ih * k) * (o.fo?.[1] ?? f), iw * k, ih * k);
    if (o.sw) grau(x, W, H);
  }
  const ver = (x, X, Y, X2, Y2, l) => {
    const g = x.createLinearGradient(X, Y, X2, Y2);
    l.forEach(([a, c]) => g.addColorStop(a, c));
    return g;
  };
  const korn = (x, W, H, a = 0.05) => {
    const r = rd('k');
    x.save();
    x.globalAlpha = a;
    for (let i = 0; i < 9000; i++) {
      x.fillStyle = i % 2 ? '#fff' : '#000';
      x.fillRect(r() * W, r() * H, 2.4, 2.4);
    }
    x.restore();
  };
  // Strecke in ein Feld einpassen
  function proj(p, X, Y, W, H) {
    const la = p.map(q => q[0]),
      lo = p.map(q => q[1]),
      c = Math.cos(((Math.min(...la) + Math.max(...la)) / 2) * rad),
      x0 = Math.min(...lo) * c,
      x1 = Math.max(...lo) * c,
      y0 = Math.min(...la),
      y1 = Math.max(...la),
      k = Math.min(W / (x1 - x0 || 1e-6), H / (y1 - y0 || 1e-6));
    return q => [X + (W - (x1 - x0) * k) / 2 + (q[1] * c - x0) * k, Y + (H - (y1 - y0) * k) / 2 + (y1 - q[0]) * k];
  }
  function linie(x, p, f, w, c) {
    x.beginPath();
    p.forEach((q, i) => {
      const [a, b] = f(q);
      i ? x.lineTo(a, b) : x.moveTo(a, b);
    });
    x.lineWidth = w;
    x.strokeStyle = c;
    x.lineCap = x.lineJoin = 'round';
    x.stroke();
  }
  const mix = (a, b, t) => {
    const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)),
      A = h(a),
      B = h(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t))})`;
  };
  function bunt(x, p, f, w) {
    const v = p.map(q => q[4]).sort((a, b) => a - b),
      a = v[Math.floor(v.length * 0.08)],
      b = v[Math.floor(v.length * 0.92)] || 1;
    x.lineCap = 'round';
    x.lineWidth = w;
    for (let i = 1; i < p.length; i++) {
      const t = Math.max(0, Math.min(1, (p[i][4] - a) / (b - a || 1)));
      x.strokeStyle =
        t < 0.6
          ? mix('#7a0f30', PK().length == 7 ? PK() : '#ff2e63', t / 0.6)
          : mix(PK().length == 7 ? PK() : '#ff2e63', '#ffffff', (t - 0.6) / 0.4);
      x.beginPath();
      x.moveTo(...f(p[i - 1]));
      x.lineTo(...f(p[i]));
      x.stroke();
    }
  }
  const punkt = (x, a, r, c, d = BG) => {
    x.beginPath();
    x.arc(a[0], a[1], r, 0, 7);
    x.fillStyle = c;
    x.fill();
    x.lineWidth = r * 0.4;
    x.strokeStyle = d;
    x.stroke();
  };
  // Wertereihe, bricht nach drei Werten um
  function reihe(x, l, X, Y, W, o = {}) {
    const s = o.s || 76,
      n = Math.min(3, l.length) || 1,
      b = W / n;
    l.slice(0, 6).forEach((q, i) => {
      const c = X + b * (i % 3) + (o.mi ? b / 2 : 0),
        y = Y - (Math.ceil(l.length / 3) - 1 - Math.floor(i / 3)) * (s * 1.95);
      T(x, q[1], c, y - s * 0.52, s, { max: b - 24, c: o.c, al: o.mi ? 'center' : 'left' });
      T(x, q[2], c, y, s * 0.42, { a: 600, max: b - 24, c: o.c2 || '#c9cecb', al: o.mi ? 'center' : 'left' });
    });
  }
  const hoch = l => Math.ceil(l.length / 3) * 148,
    dat = w => new Date(w.date + 'T12:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }),
    tit = w => (w.title || sportOf(w)).toUpperCase(),
    unt = w => (w.title && w.title != sportOf(w) ? `${sportOf(w)}, ${dat(w)}` : dat(w));
  function profil(x, w, X, Y, W, H, fu, li, lw = 0) {
    const p = w.tr.p.filter(q => q[3] != null),
      a = p.map(q => q[3]),
      lo = Math.min(...a),
      hi = Math.max(...a),
      e = Math.max(hi - lo, 40),
      n = p.at(-1)[5] || 1,
      f = q => [X + (q[5] / n) * W, Y + H - ((q[3] - lo) / e) * H * 0.94 - H * 0.06];
    x.beginPath();
    x.moveTo(X, Y + H + 2);
    p.forEach(q => x.lineTo(...f(q)));
    x.lineTo(X + W, Y + H + 2);
    x.closePath();
    x.fillStyle = fu;
    x.fill();
    if (li) {
      x.beginPath();
      p.forEach((q, i) => (i ? x.lineTo(...f(q)) : x.moveTo(...f(q))));
      x.strokeStyle = li;
      x.lineWidth = lw;
      x.lineJoin = 'round';
      x.stroke();
    }
    const t = p.reduce((b, q) => (q[3] > b[3] ? q : b));
    return { top: f(t), hi, lo };
  }
  const grossK = w => {
    const l = werte(w),
      k = l.find(x => ['km', 'vol', 'abf'].includes(x[0])) || l[0] || ['', '', ''];
    return k;
  };
  // ---------- Karte: Kacheln der Bundeskarte, abgedunkelt. Ohne Freigabe fürs Speichern gibt es den Entwurf nicht
  const lad = (u, c) =>
    new Promise((r, j) => {
      const i = new Image();
      if (c) i.crossOrigin = 'anonymous';
      const t = setTimeout(() => j(0), 9000);
      i.onload = () => {
        clearTimeout(t);
        r(i);
      };
      i.onerror = () => {
        clearTimeout(t);
        j(0);
      };
      i.src = u;
    });
  async function karteB(W, H, p, X, Y, BW, BH) {
    const R0 = 20037508.34,
      xs = p.map(q => kX(q[1])),
      ys = p.map(q => kY(q[0])),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y0 = Math.min(...ys),
      y1 = Math.max(...ys),
      r = Math.max((x1 - x0) / BW, (y1 - y0) / BH, 1.1),
      L0 = (x0 + x1) / 2 - (X + BW / 2) * r,
      O = (y0 + y1) / 2 + (Y + BH / 2) * r,
      c = mkC(W, H),
      g = c.getContext('2d');
    g.fillStyle = '#141615';
    g.fillRect(0, 0, W, H);
    if (kLive.an) {
      const z = Math.max(3, Math.min(17, Math.round(Math.log2((2 * R0) / 256 / r) - 0.35))),
        s = (2 * R0) / 2 ** z,
        J = [];
      for (let y = Math.floor((R0 - O) / s); y <= (R0 - O + H * r) / s; y++)
        for (let x = Math.floor((L0 + R0) / s); x <= (L0 + W * r + R0) / s; x++)
          J.push(
            lad(
              `https://sgx.geodatenzentrum.de/wmts_topplus_open/tile/1.0.0/web_grau/default/WEBMERCATOR/${z}/${y}/${x}.png`,
              1,
            ).then(i => g.drawImage(i, (x * s - R0 - L0) / r, (O - (R0 - y * s)) / r, s / r + 0.7, s / r + 0.7)),
          );
      if (J.length > 140) throw 0;
      const e = await Promise.allSettled(J);
      if (e.filter(q => q.status == 'fulfilled').length < J.length * 0.7) throw 0;
      g.globalCompositeOperation = 'difference';
      g.fillStyle = '#fff';
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'multiply';
      g.fillStyle = '#b9bebf';
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
    } else {
      const z = Math.log2((2 * R0) / 256 / r),
        l = KS.filter(s => s[1] >= z - 2.4 && s[2] < L0 + W * r && s[4] > L0 && s[3] < O && s[5] > O - H * r).sort(
          (a, b) => a[1] - b[1],
        );
      if (!l.some(s => s[2] <= x0 && s[4] >= x0 && s[3] <= y0 && s[5] >= y0)) throw 0;
      for (const s of l) {
        const i = await lad('m/' + s[0] + '.webp');
        g.drawImage(i, (s[2] - L0) / r, (O - s[5]) / r, (s[4] - s[2]) / r + 0.7, (s[5] - s[3]) / r + 0.7);
      }
    }
    c.toDataURL('image/jpeg', 0.1);
    return { c, f: q => [(kX(q[1]) - L0) / r, (O - kY(q[0])) / r] };
  }
  // ---------- Entwürfe
  const E = {
    foto(x, W, H, w, o) {
      bild(x, W, H, o);
      const l = wahl(w, o),
        h = hoch(l);
      x.fillStyle = ver(x, 0, H - h - 620, 0, H, [
        [0, '#0b0c0c00'],
        [0.5, '#0b0c0ccc'],
        [1, '#0b0c0c'],
      ]);
      x.fillRect(0, H - h - 620, W, h + 620);
      x.fillStyle = ver(x, 0, 0, 0, 260, [
        [0, '#0b0c0caa'],
        [1, '#0b0c0c00'],
      ]);
      x.fillRect(0, 0, W, 260);
      logo(x, 70, 76, 400);
      const p = pts(w, o);
      if (p) {
        const f = proj(p, 720, 150, 290, 290);
        linie(x, p, f, 22, '#0b0c0c88');
        linie(x, p, f, 11, PK());
        punkt(x, f(p[0]), 11, WH);
      }
      const y = H - 90 - h;
      T(x, unt(w), 70, y - 20, 34, { a: 600, c: '#dfe2e0', max: 940 });
      T(x, tit(w), 66, y - 72, 150, { max: 948 });
      reihe(x, l, 70, H - 84, 960);
    },
    bib(x, W, H, w, o) {
      bild(x, W, H, o);
      x.fillStyle = '#0b0c0c8c';
      x.fillRect(0, 0, W, H);
      logo(x, W / 2 - 210, 90, 420);
      const h = Math.min(1010, H - 480),
        X = 90,
        Y = (H - h) / 2 + 20,
        B = 900;
      x.save();
      x.translate(W / 2, H / 2);
      x.rotate(-0.045);
      x.translate(-W / 2, -H / 2);
      x.shadowColor = '#000b';
      x.shadowBlur = 60;
      x.shadowOffsetY = 26;
      x.fillStyle = '#f4f3ee';
      x.beginPath();
      x.roundRect(X, Y, B, h, 22);
      x.fill();
      x.shadowColor = 'transparent';
      x.fillStyle = PK();
      x.beginPath();
      x.roundRect(X, Y, B, 150, [22, 22, 0, 0]);
      x.fill();
      T(x, tit(w), W / 2, Y + 112, 92, { al: 'center', c: BG, max: 660 });
      x.strokeStyle = '#0b0c0c14';
      x.lineWidth = 3;
      for (let i = 1; i < 5; i++) {
        x.beginPath();
        x.moveTo(X + (B * i) / 5 + ((i * 37) % 23), Y + 150);
        x.lineTo(X + (B * i) / 5 - ((i * 53) % 31), Y + h);
        x.stroke();
      }
      for (const [a, b] of [
        [X + 46, Y + 46],
        [X + B - 46, Y + 46],
        [X + 46, Y + h - 46],
        [X + B - 46, Y + h - 46],
      ]) {
        x.beginPath();
        x.arc(a, b, 17, 0, 7);
        x.fillStyle = '#2a2d2d';
        x.fill();
        x.lineWidth = 5;
        x.strokeStyle = '#a9adab';
        x.stroke();
      }
      const l = wahl(w, o).filter(q => q[0] != 'km'),
        zh = hoch(l),
        s = T(x, de(w.km, w.km < 100 ? 1 : 0), W / 2, 0, 1, { al: 'center' });
      const pl = h - 150 - zh - 150;
      T(x, de(w.km, w.km < 100 ? 1 : 0), W / 2, Y + 150 + pl * 0.86, Math.min(480, pl * 0.86), {
        al: 'center',
        c: BG,
        max: B - 90,
      });
      T(x, 'KILOMETER', W / 2, Y + 150 + pl + 48, 44, { al: 'center', c: '#555b58', a: 800 });
      reihe(x, l, X + 70, Y + h - 54, B - 140, { c: BG, c2: '#555b58', mi: 1, s: 70 });
      x.restore();
      T(x, (S.nick ? S.nick + ', ' : '') + dat(w), W / 2, H - 84, 38, { al: 'center', a: 600, max: 900 });
    },
    splits(x, W, H, w, o) {
      x.fillStyle = '#f0efe9';
      x.fillRect(0, 0, W, H);
      let l = w.tr.spl,
        u = l[0][0] == 5 ? 5 : 1;
      const mx = H > 1500 ? 21 : 14;
      if (l.length > mx) {
        const n = Math.ceil(l.length / mx),
          z = [];
        for (let i = 0; i < l.length; i += n) {
          const a = l.slice(i, i + n);
          z.push([a.at(-1)[0], a.reduce((q, b) => q + b[1], 0) / a.length, a.reduce((q, b) => q + (b[2] || 0), 0)]);
        }
        l = z;
      }
      logo(x, 70, 76, 380, BG);
      T(x, tit(w), 66, 300, 140, { c: BG, max: 948 });
      T(x, unt(w), 70, 352, 34, { a: 600, c: '#555b58', max: 940 });
      const st = wahl(w, o),
        yb = H - 110 - hoch(st),
        y0 = 420,
        h = (yb - y0 - 20) / l.length,
        f = trk.fuss(sportOf(w)),
        mn = Math.min(...l.map(q => q[1])),
        ma = Math.max(...l.map(q => q[1])),
        b = Math.min(h * 0.8, 74),
        fs = b * 0.62;
      l.forEach((q, i) => {
        const y = y0 + i * h + (h - b) / 2,
          k = 0.5 + (0.5 * (ma - q[1])) / (ma - mn || 1),
          be = q[1] == mn;
        T(x, de(q[0], q[0] % 1 ? 1 : 0), 150, y + b / 2, fs, { al: 'right', b: 'middle', c: '#555b58' });
        x.fillStyle = be ? PK() : BG;
        x.beginPath();
        x.roundRect(176, y, 834 * k, b, b * 0.22);
        x.fill();
        T(x, f ? hms(q[1] / (u || 1)) : de((3600 * u) / q[1], 1) + ' km/h', 176 + 834 * k - 22, y + b / 2 + 1, fs, {
          al: 'right',
          b: 'middle',
          c: be ? BG : WH,
        });
      });
      reihe(x, st, 70, H - 84, 960, { c: BG, c2: '#555b58' });
    },
    runden(x, W, H, w, o) {
      x.fillStyle = BG;
      x.fillRect(0, 0, W, H);
      const eis = sportOf(w) == 'Eislaufen',
        n = w.km / 0.4,
        l = wahl(w, o),
        B = 8,
        cx = W / 2,
        ym = H > 1500 ? H * 0.43 : 470,
        ro = H > 1500 ? 430 : 300,
        g = x.createRadialGradient(cx, ym, 50, cx, ym, 900);
      g.addColorStop(0, eis ? '#1d2a30' : '#3a0a1a');
      g.addColorStop(1, BG);
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      const lw = ro * 0.085,
        ov = (i, t) => {
          const r = ro * 0.56 - i * lw,
            s = ro * 0.52,
            L0 = 2 * PI * r + 4 * s;
          let q = t * L0;
          x.beginPath();
          x.moveTo(cx + r, ym + s);
          const st = [2 * s, PI * r, 2 * s, PI * r];
          let a = Math.min(q, st[0]);
          x.lineTo(cx + r, ym + s - a);
          q -= a;
          if (q > 0) {
            a = Math.min(q, st[1]);
            x.arc(cx, ym - s, r, 0, -a / r, true);
            q -= a;
          }
          if (q > 0) {
            a = Math.min(q, st[2]);
            x.lineTo(cx - r, ym - s + a);
            q -= a;
          }
          if (q > 0) {
            a = Math.min(q, st[3]);
            x.arc(cx, ym + s, r, PI, PI - a / r, true);
          }
        };
      const kr = Math.min(6, B),
        je = Math.max(1, Math.ceil(n / kr));
      x.save();
      x.translate(cx, ym);
      x.scale(1.55, 1);
      x.translate(-cx, -ym);
      x.lineCap = 'butt';
      for (let i = -1; i < kr - 1; i++) {
        ov(i, 1);
        x.lineWidth = lw * 0.86;
        x.strokeStyle = '#ffffff14';
        x.stroke();
        const t = Math.max(0, Math.min(1, (n - (i + 1) * je) / je));
        if (t > 0) {
          ov(i, t);
          x.strokeStyle = i % 2 ? WH : PK();
          x.stroke();
        }
      }
      x.restore();
      T(x, de(n, n < 100 ? 1 : 0), cx, ym + ro * 0.09, ro * 0.36, { al: 'center', max: ro * 0.8 });
      T(x, eis ? 'Eisrunden' : 'Stadionrunden', cx, ym + ro * 0.21, ro * 0.085, { al: 'center', a: 700, max: ro * 0.8 });
      logo(x, 70, 76, 400);
      const y = H - 90 - hoch(l);
      T(x, unt(w), 70, y - 20, 34, { a: 600, c: '#c9cecb', max: 940 });
      T(x, tit(w), 66, y - 72, 130, { max: 948 });
      reihe(x, l, 70, H - 84, 960);
    },
    karte(x, W, H, w, o) {
      const p = pts(w, o),
        l = wahl(w, o),
        h = hoch(l);
      x.drawImage(o.ka.c, 0, 0, W, H);
      const f = q => o.ka.f(q);
      linie(x, p, f, 26, '#0b0c0ccc');
      linie(x, p, f, 13, PK());
      punkt(x, f(p[0]), 15, WH);
      punkt(x, f(p.at(-1)), 15, PK(), WH);
      x.fillStyle = ver(x, 0, 0, 0, 330, [
        [0, '#0b0c0c'],
        [1, '#0b0c0c00'],
      ]);
      x.fillRect(0, 0, W, 330);
      x.fillStyle = ver(x, 0, H - h - 420, 0, H, [
        [0, '#0b0c0c00'],
        [0.5, '#0b0c0ce6'],
        [1, '#0b0c0c'],
      ]);
      x.fillRect(0, H - h - 420, W, h + 420);
      logo(x, 70, 76, 400);
      const y = H - 110 - h;
      T(x, unt(w), 70, y - 20, 34, { a: 600, c: '#dfe2e0', max: 940 });
      T(x, tit(w), 66, y - 72, 120, { max: 948 });
      reihe(x, l, 70, H - 104, 960);
      T(
        x,
        `© GeoBasis-DE / BKG (${today().slice(0, 4)}) CC BY 4.0, © BKG (${today().slice(0, 4)}) dl-de/by-2-0, Farben verändert`,
        70,
        H - 34,
        20,
        { a: 500, c: '#8d9491', max: 940 },
      );
    },
    strecke(x, W, H, w, o) {
      x.fillStyle = BG;
      x.fillRect(0, 0, W, H);
      const p = pts(w, o),
        l = wahl(w, o).filter(q => q[0] != grossK(w)[0]),
        g = grossK(w),
        h = hoch(l),
        yb = H - 90 - h - 370,
        f = proj(p, 110, 220, 860, yb - 280);
      for (const [a, b] of [
        [90, '14'],
        [56, '22'],
        [30, '44'],
      ])
        linie(x, p, f, a, (PK().length == 7 ? PK() : '#ff2e63') + b);
      bunt(x, p, f, 15);
      punkt(x, f(p[0]), 16, WH);
      logo(x, 70, 76, 400);
      T(x, g[1], 62, H - 150 - h, 280, { max: 950 });
      T(x, unt(w), 70, H - 64 - h, 34, { a: 600, c: '#c9cecb', max: 940 });
      reihe(x, l, 70, H - 74, 960);
    },
    gipfel(x, W, H, w, o) {
      x.fillStyle = ver(x, 0, 0, 0, H, [
        [0, '#0b0c0c'],
        [0.55, '#4a0f22'],
        [1, PK()],
      ]);
      x.fillRect(0, 0, W, H);
      x.beginPath();
      x.arc(W * 0.74, H > 1500 ? H * 0.36 : 560, H > 1500 ? 150 : 84, 0, 7);
      x.fillStyle = '#f3f3ee';
      x.fill();
      const r = rd(w.id);
      for (let k = 0; k < 3; k++) {
        const y = H * (0.42 + k * 0.07);
        x.beginPath();
        x.moveTo(0, H);
        let v = y;
        for (let i = 0; i <= 18; i++) {
          v = y + Math.sin(i * 1.3 + k * 2) * 46 + (r() - 0.5) * 120;
          x.lineTo((i / 18) * W, v);
        }
        x.lineTo(W, H);
        x.fillStyle = mix('#8c2242', '#2a0d16', k / 2);
        x.fill();
      }
      const l = wahl(w, o).filter(q => q[0] != 'up'),
        h = hoch(l),
        q = profil(x, w, 0, H * 0.5, W, H * 0.5 - h - 150, BG, WH, 7);
      x.fillStyle = BG;
      x.fillRect(0, H - h - 152, W, h + 152);
      x.strokeStyle = WH;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(...q.top);
      x.lineTo(q.top[0], q.top[1] - 86);
      x.stroke();
      x.fillStyle = PK();
      x.beginPath();
      x.moveTo(q.top[0], q.top[1] - 90);
      x.lineTo(q.top[0] + (q.top[0] > W * 0.85 ? -70 : 70), q.top[1] - 66);
      x.lineTo(q.top[0], q.top[1] - 42);
      x.fill();
      logo(x, 70, 76, 400);
      T(x, '+' + de(w.tr.up, 0) + ' m', 62, 370, 230, { max: 950 });
      T(x, `Höhenmeter, höchster Punkt ${de(q.hi, 0)} m`, 70, 428, 36, { a: 600, max: 940 });
      T(x, tit(w), 70, H - h - 100, 74, { max: 940 });
      T(x, unt(w), 70, H - h - 62, 30, { a: 600, c: '#c9cecb', max: 940 });
      reihe(x, l, 70, H - 58, 960, { s: 70 });
    },
    linien(x, W, H, w, o) {
      x.fillStyle = '#e9e6dc';
      x.fillRect(0, 0, W, H);
      const r = rd(w.id),
        M = [...Array(7)].map(() => [r() * W, r() * H, 180 + r() * 380, r() > 0.25 ? 1 : -0.7]),
        N = 54,
        cw = W / N,
        R = Math.ceil(H / cw),
        z = [];
      for (let j = 0; j <= R; j++)
        for (let i = 0; i <= N; i++)
          z.push(M.reduce((a, m) => a + m[3] * Math.exp(-((i * cw - m[0]) ** 2 + (j * cw - m[1]) ** 2) / m[2] ** 2), 0));
      for (let q = -14; q < 34; q++) {
        const v = q * 0.07;
        x.beginPath();
        for (let j = 0; j < R; j++)
          for (let i = 0; i < N; i++) {
            const a = z[j * (N + 1) + i],
              b = z[j * (N + 1) + i + 1],
              c = z[(j + 1) * (N + 1) + i + 1],
              d = z[(j + 1) * (N + 1) + i],
              P = [],
              K = (A, B, x0, y0, x1, y1) => {
                if (A < v != B < v) {
                  const t = (v - A) / (B - A);
                  P.push([(i + x0 + (x1 - x0) * t) * cw, (j + y0 + (y1 - y0) * t) * cw]);
                }
              };
            K(a, b, 0, 0, 1, 0);
            K(b, c, 1, 0, 1, 1);
            K(d, c, 0, 1, 1, 1);
            K(a, d, 0, 0, 0, 1);
            for (let e = 0; e + 1 < P.length; e += 2) {
              x.moveTo(...P[e]);
              x.lineTo(...P[e + 1]);
            }
          }
        x.lineWidth = q % 5 ? 2 : 5;
        x.strokeStyle = '#8a8069';
        x.globalAlpha = q % 5 ? 0.38 : 0.6;
        x.stroke();
      }
      x.globalAlpha = 1;
      const l = wahl(w, o),
        h = hoch(l),
        p = pts(w, o),
        yb = H - h - 330,
        f = proj(p, 130, 230, 820, yb - 290);
      linie(x, p, f, 30, '#e9e6dc');
      x.setLineDash([]);
      linie(x, p, f, 15, PK());
      punkt(x, f(p[0]), 17, BG, '#e9e6dc');
      punkt(x, f(p.at(-1)), 17, PK(), BG);
      x.fillStyle = BG;
      x.fillRect(0, H - h - 270, W, h + 270);
      logo(x, 70, 76, 400, BG);
      T(x, tit(w), 66, H - h - 120, 110, { max: 948 });
      T(x, unt(w), 70, H - h - 72, 32, { a: 600, c: '#c9cecb', max: 940 });
      reihe(x, l, 70, H - 66, 960);
    },
    etappe(x, W, H, w, o) {
      x.fillStyle = '#f0efe9';
      x.fillRect(0, 0, W, H);
      logo(x, 70, 76, 380, BG);
      T(x, tit(w), 66, 320, 170, { c: BG, max: 948 });
      T(x, unt(w), 70, 376, 36, { a: 600, c: '#555b58', max: 940 });
      const l = wahl(w, o),
        h = hoch(l),
        y = H * 0.42,
        ph = H - h - 190 - y;
      for (let i = 0; i < 7; i++) {
        x.fillStyle = '#0b0c0c12';
        x.fillRect(0, y + (ph * i) / 6, W, 2);
      }
      const q = profil(x, w, 0, y, W, ph, PK(), BG, 9),
        n = w.tr.p.at(-1)[5],
        st = [1, 2, 5, 10, 20, 25, 50].find(s => n / s < 7) || 100;
      for (let k = st; k < n; k += st) {
        const X = (k / n) * W;
        x.fillStyle = '#0b0c0c';
        x.fillRect(X - 1.5, y + ph - 34, 3, 34);
        T(x, k + ' km', X, y + ph - 46, 28, { al: 'center', a: 700, c: BG });
      }
      const X = Math.max(150, Math.min(W - 150, q.top[0]));
      x.strokeStyle = BG;
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(q.top[0], q.top[1] - 12);
      x.lineTo(q.top[0], q.top[1] - 60);
      x.stroke();
      x.fillStyle = BG;
      x.beginPath();
      x.roundRect(X - 120, q.top[1] - 138, 240, 80, 16);
      x.fill();
      T(x, de(q.hi, 0) + ' m', X, q.top[1] - 78, 54, { al: 'center' });
      x.fillStyle = BG;
      x.fillRect(0, y + ph, W, H - y - ph);
      reihe(x, l, 70, H - 74, 960);
    },
    tacho(x, W, H, w, o) {
      x.fillStyle = BG;
      x.fillRect(0, 0, W, H);
      const v = (w.km / w.sec) * 3600,
        vm = Math.max(w.tr?.vmax || 0, v),
        mx = [20, 30, 40, 60, 80, 100, 120].find(k => k >= vm * 1.05) || 150,
        cx = W / 2,
        cy = H * 0.44,
        r = Math.min(430, H * 0.3),
        A0 = PI * 0.78,
        A1 = PI * 2.22,
        an = q => A0 + (A1 - A0) * Math.min(1, q / mx),
        g = x.createRadialGradient(cx, cy, 60, cx, cy, r * 1.7);
      g.addColorStop(0, '#2b1118');
      g.addColorStop(1, BG);
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      x.lineWidth = 46;
      x.lineCap = 'butt';
      x.strokeStyle = '#ffffff14';
      x.beginPath();
      x.arc(cx, cy, r, A0, A1);
      x.stroke();
      x.strokeStyle = PK();
      x.beginPath();
      x.arc(cx, cy, r, A0, an(v));
      x.stroke();
      for (let k = 0; k <= mx; k += mx / 40) {
        const a = an(k),
          b = Math.round(k / (mx / 40)) % 8 == 0;
        x.strokeStyle = b ? WH : '#6b726f';
        x.lineWidth = b ? 7 : 3;
        x.beginPath();
        x.moveTo(cx + Math.cos(a) * (r - 46), cy + Math.sin(a) * (r - 46));
        x.lineTo(cx + Math.cos(a) * (r - (b ? 88 : 70)), cy + Math.sin(a) * (r - (b ? 88 : 70)));
        x.stroke();
        if (b)
          T(x, de(k, 0), cx + Math.cos(a) * (r - 130), cy + Math.sin(a) * (r - 130), 46, {
            al: 'center',
            b: 'middle',
            c: '#c9cecb',
          });
      }
      if (w.tr?.vmax) {
        const a = an(vm);
        x.save();
        x.translate(cx + Math.cos(a) * (r + 44), cy + Math.sin(a) * (r + 44));
        x.rotate(a + PI / 2);
        x.fillStyle = WH;
        x.beginPath();
        x.moveTo(0, 16);
        x.lineTo(-17, -16);
        x.lineTo(17, -16);
        x.fill();
        x.restore();
      }
      T(x, de(v, 1), cx, cy + 70, 230, { al: 'center', max: r * 1.05 });
      T(x, 'km/h im Schnitt', cx, cy + 128, 38, { al: 'center', a: 700 });
      if (w.tr?.vmax) T(x, `Spitze ${de(vm, 0)} km/h`, cx, cy + r * 0.6, 40, { al: 'center', a: 600, c: '#c9cecb' });
      logo(x, 70, 76, 400);
      const l = wahl(w, o),
        y = H - 90 - hoch(l);
      T(x, unt(w), 70, y - 20, 34, { a: 600, c: '#c9cecb', max: 940 });
      T(x, tit(w), 66, y - 72, 130, { max: 948 });
      reihe(x, l, 70, H - 84, 960);
    },
    abf(x, W, H, w, o) {
      x.fillStyle = ver(x, 0, 0, 0, H, [
        [0, '#dfe7ec'],
        [1, '#fbfcfc'],
      ]);
      x.fillRect(0, 0, W, H);
      const a = w.tr.ab.slice(0, H > 1500 ? 24 : 16),
        l = wahl(w, o).filter(q => q[0] != 'tm'),
        h = hoch(l),
        mx = Math.max(...a.map(q => q.hm)),
        y0 = 560,
        yh = H - h - 170 - y0 - 78,
        b = 940 / a.length,
        r = rd(w.id);
      logo(x, 70, 76, 380, BG);
      T(
        x,
        de(
          w.tr.ab.reduce((q, z) => q + z.hm, 0),
          0,
        ) + ' m',
        62,
        370,
        240,
        { c: BG, max: 950 },
      );
      T(x, 'Tiefenmeter, jede Linie eine Abfahrt', 70, 430, 36, { a: 600, c: '#4b5553', max: 940 });
      a.forEach((q, i) => {
        const X = 70 + b * (i + 0.5),
          L = (q.hm / mx) * yh,
          n = Math.max(3, Math.round(L / 74)),
          A = Math.min(b * 0.34, 46),
          f = q.hm == mx;
        x.beginPath();
        x.moveTo(X, y0);
        for (let k = 0; k < n; k++) {
          const s = k % 2 ? 1 : -1;
          x.quadraticCurveTo(X + s * A * (1.4 + r() * 0.7), y0 + ((k + 0.5) / n) * L, X, y0 + ((k + 1) / n) * L);
        }
        x.lineWidth = Math.min(15, b * 0.16 + 3);
        x.lineCap = 'round';
        x.strokeStyle = f ? PK() : BG;
        x.stroke();
        if (b > 62 || f)
          T(x, q.hm + ' m', X, y0 + L + 50, Math.min(34, Math.max(24, b * 0.36)), { al: 'center', c: f ? PK() : BG });
      });
      x.fillStyle = BG;
      x.fillRect(0, H - h - 170, W, h + 170);
      T(x, tit(w), 66, H - h - 86, 84, { max: 948 });
      T(x, unt(w), 70, H - h - 46, 28, { a: 600, c: '#c9cecb', max: 940 });
      reihe(x, l, 70, H - 54, 960, { s: 66 });
    },
    piste(x, W, H, w, o) {
      x.fillStyle = '#f6f8f8';
      x.fillRect(0, 0, W, H);
      const r = rd(w.id);
      x.strokeStyle = '#0b0c0c0d';
      x.lineWidth = 5;
      for (let i = 0; i < 46; i++) {
        const y = (i / 46) * H * 1.3 - 200;
        x.beginPath();
        x.moveTo(-20, y);
        x.bezierCurveTo(W * 0.3, y + 90 + r() * 50, W * 0.6, y - 60, W + 20, y + 130);
        x.stroke();
      }
      const p = pts(w, o),
        l = wahl(w, o),
        h = hoch(l),
        f = proj(p, 120, 240, 840, H - h - 640);
      linie(x, p, f, 34, '#fff');
      const a = p.map(q => q[3]);
      x.lineWidth = 13;
      x.lineCap = 'round';
      for (let i = 1; i < p.length; i++) {
        const d = (a[i] ?? 0) - (a[Math.max(0, i - 3)] ?? 0);
        x.setLineDash(d >= 0 ? [4, 24] : []);
        x.strokeStyle = d >= 0 ? '#8d9694' : PK();
        x.beginPath();
        x.moveTo(...f(p[i - 1]));
        x.lineTo(...f(p[i]));
        x.stroke();
      }
      x.setLineDash([]);
      punkt(x, f(p[0]), 18, BG, '#fff');
      logo(x, 70, 76, 380, BG);
      T(x, tit(w), 66, H - h - 250, 140, { c: BG, max: 948 });
      T(x, unt(w), 70, H - h - 198, 34, { a: 600, c: '#4b5553', max: 940 });
      x.fillStyle = PK();
      x.fillRect(70, H - h - 150, 46, 10);
      T(x, 'Abfahrt', 130, H - h - 134, 28, { a: 700, c: BG });
      x.fillStyle = '#8d9694';
      for (let i = 0; i < 3; i++) x.fillRect(290 + i * 18, H - h - 150, 9, 9);
      T(x, 'Lift', 356, H - h - 134, 28, { a: 700, c: BG });
      reihe(x, l, 70, H - 74, 960, { c: BG, c2: '#4b5553' });
    },
    bahnen(x, W, H, w, o) {
      x.fillStyle = ver(x, 0, 0, 0, H, [
        [0, '#0a2f3d'],
        [1, '#061217'],
      ]);
      x.fillRect(0, 0, W, H);
      const r = rd(w.id);
      x.strokeStyle = '#ffffff0f';
      x.lineWidth = 6;
      for (let i = 0; i < 90; i++) {
        const X = r() * W,
          Y = r() * H,
          s = 40 + r() * 90;
        x.beginPath();
        x.moveTo(X, Y);
        x.quadraticCurveTo(X + s * 0.5, Y + (r() - 0.5) * 70, X + s, Y + (r() - 0.5) * 30);
        x.stroke();
      }
      const l = wahl(w, o),
        h = hoch(l),
        n = Math.max(1, num(w.m?.bahn) || Math.round((w.km * 1000) / 50)),
        y0 = 470,
        y1 = H - h - 330,
        b = 6,
        bw = 940 / b;
      for (let i = 0; i <= b; i++)
        for (let y = y0 - 50; y < y1 + 50; y += 26) {
          x.fillStyle = Math.floor(y / 26) % 4 < 2 ? PK() : WH;
          x.beginPath();
          x.arc(70 + i * bw, y, 8, 0, 7);
          x.fill();
        }
      const je = Math.ceil(n / b),
        sp = Math.min(20, (bw - 46) / Math.max(1, je));
      let k = 0;
      x.lineCap = x.lineJoin = 'round';
      for (let i = 0; i < b && k < n; i++) {
        x.beginPath();
        const c = 70 + (i + 0.5) * bw - ((je - 1) * sp) / 2;
        for (let j = 0; j < je && k < n; j++, k++) {
          const X = c + j * sp,
            u = j % 2 ? y1 : y0,
            v = j % 2 ? y0 : y1;
          j ? x.lineTo(X, u) : x.moveTo(X, u);
          x.lineTo(X, v);
        }
        x.lineWidth = Math.max(3, sp * 0.5);
        x.strokeStyle = '#dff3f7';
        x.stroke();
      }
      logo(x, 70, 76, 400);
      T(x, n + (n == 1 ? ' BAHN' : ' BAHNEN'), 62, 330, 200, { max: 950 });
      T(x, num(w.m?.bahn) ? unt(w) : `so weit wie ${n} × 50 m, ${dat(w)}`, 70, 384, 34, { a: 600, c: '#bcd6dc', max: 940 });
      T(x, tit(w), 66, H - h - 130, 110, { max: 948 });
      reihe(x, l, 70, H - 74, 960);
    },
    welle(x, W, H, w, o) {
      x.fillStyle = ver(x, 0, 0, 0, H, [
        [0, '#0b0c0c'],
        [1, '#0a2a35'],
      ]);
      x.fillRect(0, 0, W, H);
      const r = rd(w.id),
        a = [r() * 6, r() * 6, r() * 6],
        l = wahl(w, o).filter(q => q[0] != grossK(w)[0]),
        h = hoch(l),
        g = grossK(w);
      for (let i = 0; i < 44; i++) {
        const y = H * 0.3 + i * ((H * 0.5) / 44);
        x.beginPath();
        for (let X = -10; X <= W + 10; X += 12) {
          const t = i / 44,
            u = X / W,
            z = Math.exp(-((u - 0.62) ** 2) / 0.05) * 190 * Math.sin(PI * Math.min(1, t * 1.4)),
            Y = y - z + Math.sin(u * 7 + a[0] + t * 5) * 22 + Math.sin(u * 15 + a[1] + t * 9) * 9;
          X < 0 ? x.moveTo(X, Y) : x.lineTo(X, Y);
        }
        x.lineWidth = i % 7 == 3 ? 8 : 3;
        x.strokeStyle = i % 7 == 3 ? PK() : mix('#3e7c8c', '#f3f3ee', Math.abs(Math.sin(i * 0.7)));
        x.globalAlpha = i % 7 == 3 ? 1 : 0.75;
        x.stroke();
      }
      x.globalAlpha = 1;
      x.fillStyle = ver(x, 0, H - h - 470, 0, H - h - 200, [
        [0, '#0a232c00'],
        [1, '#0a232c'],
      ]);
      x.fillRect(0, H - h - 470, W, h + 470);
      logo(x, 70, 76, 400);
      T(x, g[1], 62, H - h - 146, 250, { max: 950 });
      T(x, `${sportOf(w)}, ${dat(w)}`, 70, H - h - 58, 34, { a: 600, c: '#bcd6dc', max: 940 });
      reihe(x, l, 70, H - 74, 960);
    },
    scheiben(x, W, H, w, o) {
      x.fillStyle = '#e9e8e2';
      x.fillRect(0, 0, W, H);
      const b = bar(w),
        l = wahl(w, o),
        h = hoch(l),
        cy = H > 1500 ? H * 0.49 : H * 0.5,
        kl = H > 1500 ? 1 : 0.62;
      x.fillStyle = '#d8d6cd';
      x.fillRect(0, cy + 332 * kl, W, H);
      let r = (b.kg - 20) / 2;
      const S1 = [
          [25, '#d3203c', 330, 62],
          [20, '#1f55c4', 330, 54],
          [15, '#f2c230', 300, 48],
          [10, '#2f9a52', 260, 42],
          [5, '#f7f6f1', 190, 34],
          [2.5, '#17191a', 150, 28],
          [1.25, '#9aa19e', 120, 22],
        ],
        p = [];
      for (const s of S1)
        while (r >= s[0] - 1e-6 && p.length < 9) {
          p.push(s);
          r -= s[0];
        }
      x.fillStyle = ver(x, 0, cy - 15, 0, cy + 15, [
        [0, '#f8f8f6'],
        [0.5, '#a3a8a6'],
        [1, '#5d6361'],
      ]);
      x.fillRect(0, cy - 13, W, 26);
      x.fillStyle = ver(x, 0, cy - 46, 0, cy + 46, [
        [0, '#e8e9e7'],
        [0.5, '#8d9391'],
        [1, '#4b504f'],
      ]);
      x.fillRect(250, cy - 46, 32, 92);
      x.fillRect(282, cy - 24, W, 48);
      let X = 288;
      const br = p.reduce((a, s) => a + s[3] + 6, 0),
        k = Math.min(1.7 * kl, 650 / Math.max(br, 1));
      for (const s of p) {
        const B = s[3] * k,
          R = s[2] * kl;
        x.fillStyle = ver(x, X, 0, X + B, 0, [
          [0, '#ffffff55'],
          [0.18, '#ffffff00'],
          [0.8, '#00000000'],
          [1, '#0000004d'],
        ]);
        const g = x.fillStyle;
        x.fillStyle = s[1];
        x.beginPath();
        x.roundRect(X, cy - R, B, R * 2, 16);
        x.fill();
        x.fillStyle = g;
        x.fill();
        if (B > 40) {
          x.save();
          x.translate(X + B / 2, cy - R + 78 * kl);
          x.rotate(-PI / 2);
          T(x, de(s[0], 2), 0, 0, Math.min(48, B * 0.7), {
            al: 'center',
            b: 'middle',
            c: ['#f7f6f1', '#f2c230'].includes(s[1]) ? BG : WH,
          });
          x.restore();
        }
        X += B + 6 * k;
      }
      x.fillStyle = '#3a3e3d';
      x.beginPath();
      x.roundRect(X + 2, cy - 42, 46, 84, 8);
      x.fill();
      logo(x, 70, 76, 380, BG);
      T(x, de(b.kg, 2) + ' kg', 62, 350, 220, { c: BG, max: 950 });
      T(x, `${EX[b.id]}, ${b.r} ${b.r == 1 ? 'Wiederholung' : 'Wiederholungen'}`, 70, H > 1500 ? 430 : 424, 38, {
        a: 700,
        c: BG,
        max: 940,
      });
      const y = H - h - 220;
      x.fillStyle = BG;
      x.fillRect(0, y, W, H);
      T(x, tit(w), 66, y + 116, 92, { max: 948 });
      T(x, unt(w), 70, y + 158, 30, { a: 600, c: '#c9cecb', max: 940 });
      reihe(x, l, 70, H - 54, 960, { s: 70 });
    },
    muskeln(x, W, H, w, o) {
      x.fillStyle = BG;
      x.fillRect(0, 0, W, H);
      const g = x.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.42, 760);
      g.addColorStop(0, '#3a0d1c');
      g.addColorStop(1, BG);
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      const l = wahl(w, o),
        h = hoch(l),
        bh = H - h - 330 - 200,
        bw = Math.min(940, bh);
      if (o.mu) x.drawImage(o.mu, (W - bw) / 2, 200, bw, (bw * 222) / 220);
      logo(x, 70, 76, 400);
      T(x, tit(w), 66, H - h - 150, 120, { max: 948 });
      const t = Object.entries(o.mv || {})
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(q => MU[q[0]]);
      T(x, t.length ? `Vor allem ${t.join(', ')}` : unt(w), 70, H - h - 98, 34, { a: 600, c: '#dfe2e0', max: 940 });
      reihe(x, l, 70, H - 74, 960);
    },
    bon(x, W, H, w, o) {
      bild(x, W, H, o);
      x.fillStyle = '#0b0c0ca6';
      x.fillRect(0, 0, W, H);
      const e = w.ex.slice(0, H > 1500 ? 12 : 8),
        B = 780,
        X = (W - B) / 2,
        z = Math.min(82, (H - 980) / Math.max(1, e.length)),
        h = 560 + e.length * z + (w.ex.length > e.length ? 50 : 0),
        Y = (H - h) / 2,
        m = (t, a, y, s, al, c) => {
          x.font = `700 ${s}px "Courier New",Courier,monospace`;
          x.textAlign = al || 'left';
          x.textBaseline = 'alphabetic';
          x.fillStyle = c || '#1b1d1d';
          x.fillText(t, a, y, B - 90);
        },
        st = y => {
          x.setLineDash([12, 10]);
          x.strokeStyle = '#1b1d1d';
          x.lineWidth = 3;
          x.beginPath();
          x.moveTo(X + 44, y);
          x.lineTo(X + B - 44, y);
          x.stroke();
          x.setLineDash([]);
        };
      x.save();
      x.translate(W / 2, H / 2);
      x.rotate(0.025);
      x.translate(-W / 2, -H / 2);
      x.shadowColor = '#000c';
      x.shadowBlur = 50;
      x.shadowOffsetY = 24;
      x.fillStyle = '#f7f6f0';
      x.beginPath();
      x.moveTo(X, Y);
      for (let i = 0; i <= 26; i++) x.lineTo(X + (B * i) / 26, Y + (i % 2 ? 16 : 0));
      for (let i = 26; i >= 0; i--) x.lineTo(X + (B * i) / 26, Y + h - (i % 2 ? 16 : 0));
      x.closePath();
      x.fill();
      x.shadowColor = 'transparent';
      logo(x, W / 2 - 210, Y + 62, 420, BG);
      m(tit(w), W / 2, Y + 150, 36, 'center');
      m(dat(w), W / 2, Y + 192, 28, 'center', '#555b58');
      st(Y + 222);
      let y = Y + 222;
      for (const q of e) {
        y += z;
        const k = Math.max(0, ...q.sets.map(s => num(s.kg))),
          r = q.sets.map(s => num(s.reps)).filter(Boolean),
          n = `${q.sets.length} ${q.sets.length == 1 ? 'Satz' : 'Sätze'}${r.length ? `, bis ${Math.max(...r)}${XD[q.id]?.f.includes('s') ? ' s' : ' Wdh.'}` : ''}`;
        m(short(EX[q.id] || q.id, k ? 19 : 24), X + 48, y - z * 0.3, 31);
        m(
          k ? de(k, 2) + ' kg' : XD[q.id]?.f.includes('s') && r.length ? Math.max(...r) + ' s' : 'ohne Gewicht',
          X + B - 48,
          y - z * 0.3,
          31,
          'right',
        );
        if (z > 58) m(n, X + 48, y - z * 0.3 + 27, 23, 'left', '#555b58');
      }
      if (w.ex.length > e.length) {
        y += 50;
        m(`+ ${w.ex.length - e.length} weitere`, X + 48, y - 12, 27, 'left', '#555b58');
      }
      st(y + 20);
      const v = vol(w);
      m('BEWEGT', X + 48, y + 96, 48);
      m(
        v ? (v >= 1000 ? de(v / 1000) + ' t' : de(v, 0) + ' kg') : w.ex.reduce((a, q) => a + q.sets.length, 0) + ' Sätze',
        X + B - 48,
        y + 96,
        48,
        'right',
      );
      m('ZEIT', X + 48, y + 146, 30);
      m(w.sec ? hms(w.sec) : '–', X + B - 48, y + 146, 30, 'right');
      const r = rd(w.id);
      let a = X + 90;
      while (a < X + B - 96) {
        const q = 3 + Math.floor(r() * 4) * 3;
        x.fillStyle = '#1b1d1d';
        x.fillRect(a, y + 184, q, 86);
        a += q + 4 + r() * 9;
      }
      m('Umtausch ausgeschlossen', W / 2, y + 310, 25, 'center', '#555b58');
      x.restore();
    },
    tafel(x, W, H, w, o) {
      x.fillStyle = '#050606';
      x.fillRect(0, 0, W, H);
      const m = w.m || {},
        s = sportOf(w),
        re = { s: 'SIEG', u: 'REMIS', n: 'NIEDERLAGE' }[m.res] || s.toUpperCase(),
        st = m.sg || m.sv ? `${m.sg || 0}:${m.sv || 0}` : hms(w.sec),
        y = H > 1500 ? H * 0.17 : 200,
        h = H > 1500 ? H * 0.5 : H * 0.42,
        c = mkC(W, Math.round(h)),
        g = c.getContext('2d');
      g.fillStyle = '#120308';
      g.fillRect(0, 0, W, h);
      T(g, re, W / 2, h * 0.27, h * 0.23, { al: 'center', c: PK(), max: 900 });
      T(g, st, W / 2, h * 0.71, h * 0.38, { al: 'center', c: '#fff', max: 900 });
      T(g, m.sg || m.sv ? 'SÄTZE' : 'ZEIT', W / 2, h * 0.95, h * 0.16, { al: 'center', c: '#ffb13d', max: 900 });
      x.fillStyle = '#1c2020';
      x.beginPath();
      x.roundRect(30, y - 34, W - 60, h + 68, 30);
      x.fill();
      x.save();
      x.beginPath();
      x.rect(56, y, W - 112, h);
      x.clip();
      const px = g.getImageData(0, 0, W, Math.round(h)).data,
        D = 11;
      x.fillStyle = '#0a0507';
      x.fillRect(0, y, W, h);
      for (let b = D / 2; b < h; b += D)
        for (let a = D / 2; a < W; a += D) {
          const i = (Math.floor(b) * W + Math.floor(a)) * 4;
          x.fillStyle = `rgb(${Math.max(26, px[i])},${Math.max(14, px[i + 1])},${Math.max(18, px[i + 2])})`;
          x.beginPath();
          x.arc(a, y + b, D * 0.41, 0, 7);
          x.fill();
        }
      x.restore();
      for (const X of [150, W - 190]) {
        x.fillStyle = '#1c2020';
        x.fillRect(X, y + h + 34, 40, 60);
      }
      logo(x, 70, 76, 400);
      const l = wahl(w, o),
        q = H - 90 - hoch(l);
      T(x, unt(w), 70, q - 20, 34, { a: 600, c: '#c9cecb', max: 940 });
      T(x, tit(w), 66, q - 72, 110, { max: 948 });
      reihe(x, l, 70, H - 84, 960);
    },
    ticket(x, W, H, w, o) {
      x.fillStyle = PK();
      x.fillRect(0, 0, W, H);
      logo(x, W / 2 - 210, 100, 420, BG, WH);
      const h = Math.min(1360, H - 330),
        Y = (H - h) / 2 + 50,
        X = 110,
        B = 860,
        z = Y + h * 0.6,
        l = wahl(w, o);
      x.save();
      x.shadowColor = '#0008';
      x.shadowBlur = 50;
      x.shadowOffsetY = 20;
      const t = mkC(W, H),
        g = t.getContext('2d');
      g.fillStyle = '#f4f3ee';
      g.beginPath();
      g.roundRect(X, Y, B, h, 34);
      g.fill();
      g.globalCompositeOperation = 'destination-out';
      for (const a of [X, X + B]) {
        g.beginPath();
        g.arc(a, z, 34, 0, 7);
        g.fill();
      }
      for (let a = X + 58; a < X + B - 50; a += 28) {
        g.beginPath();
        g.arc(a, z, 6, 0, 7);
        g.fill();
      }
      g.globalCompositeOperation = 'source-atop';
      g.save();
      g.beginPath();
      g.rect(X, Y, B, h * 0.6 - 90);
      g.clip();
      g.translate(X, Y);
      bild(g, B, h * 0.6 - 90, o, 0.25);
      g.fillStyle = ver(g, 0, h * 0.2, 0, h * 0.6 - 90, [
        [0, '#0b0c0c00'],
        [1, '#0b0c0ce6'],
      ]);
      g.fillRect(0, 0, B, h * 0.6);
      g.restore();
      T(g, tit(w), X + 50, z - 130, 110, { max: B - 100 });
      x.drawImage(t, 0, 0);
      x.restore();
      T(x, dat(w), X + 50, z - 34, 36, { a: 800, c: BG, max: B - 420 });
      T(x, S.nick || 'Athletes Place', X + B - 50, z - 34, 36, { a: 800, c: BG, al: 'right', max: 340 });
      reihe(x, l, X + 50, z + 50 + hoch(l), B - 100, { c: BG, c2: '#555b58', s: 70 });
      const r = rd(w.id);
      let a = X + 50;
      const yb = Y + h - 150;
      if (yb > z + 80 + hoch(l))
        while (a < X + B - 60) {
          const q = 4 + Math.floor(r() * 4) * 4;
          x.fillStyle = BG;
          x.fillRect(a, yb, q, 100);
          a += q + 5 + r() * 10;
        }
    },
    fight(x, W, H, w, o) {
      bild(x, W, H, { ...o, sw: 1 }, 0.2);
      x.save();
      x.globalCompositeOperation = 'multiply';
      x.fillStyle = PK();
      x.fillRect(0, 0, W, H);
      x.restore();
      x.fillStyle = ver(x, 0, H * 0.35, 0, H * 0.8, [
        [0, '#0b0c0c00'],
        [1, '#0b0c0c'],
      ]);
      x.fillRect(0, 0, W, H);
      logo(x, W / 2 - 210, 90, 420, WH, WH);
      const l = wahl(w, o),
        h = hoch(l),
        y = H - h - 150;
      T(x, sportOf(w).toUpperCase(), W / 2, y - 150, 250, { al: 'center', max: 980 });
      x.fillStyle = WH;
      x.fillRect(70, y - 112, 940, 8);
      T(x, (S.nick ? S.nick + ', ' : '') + dat(w), W / 2, y - 46, 46, { al: 'center', a: 800, max: 900 });
      x.fillRect(70, y - 14, 940, 8);
      reihe(x, l, 70, H - 84, 940, { mi: 1, s: 84 });
    },
    wand(x, W, H, w, o) {
      x.fillStyle = '#23272a';
      x.fillRect(0, 0, W, H);
      const r = rd(w.id);
      for (let i = 0; i < 7; i++) {
        x.fillStyle = i % 2 ? '#2b3033' : '#1f2325';
        x.beginPath();
        const y = (i / 6) * H;
        x.moveTo(0, y - 150 + r() * 150);
        x.lineTo(W * 0.5, y - 100 + r() * 160);
        x.lineTo(W, y - 150 + r() * 150);
        x.lineTo(W, y + H / 6 + 120);
        x.lineTo(0, y + H / 6 + 120);
        x.fill();
      }
      for (let j = 0; j < H / 90; j++)
        for (let i = 0; i < 12; i++) {
          x.fillStyle = '#0006';
          x.beginPath();
          x.arc(45 + i * 90, 45 + j * 90, 5, 0, 7);
          x.fill();
        }
      const gf = (X, Y, s, c) => {
        const n = 7,
          a = r() * 6;
        x.beginPath();
        for (let i = 0; i <= n; i++) {
          const t = a + (i / n) * 2 * PI,
            q = s * (i % n ? 0.72 + 0.4 * Math.abs(Math.sin(i * 2.3 + a)) : 0.9);
          i
            ? x.quadraticCurveTo(
                X + Math.cos(t - 0.45) * q * 1.2,
                Y + Math.sin(t - 0.45) * q * 1.2,
                X + Math.cos(t) * q,
                Y + Math.sin(t) * q,
              )
            : x.moveTo(X + Math.cos(t) * q, Y + Math.sin(t) * q);
        }
        x.closePath();
        x.fillStyle = c;
        x.shadowColor = '#000a';
        x.shadowBlur = 22;
        x.shadowOffsetY = 12;
        x.fill();
        x.shadowColor = 'transparent';
        x.beginPath();
        x.arc(X, Y, 7, 0, 7);
        x.fillStyle = '#0008';
        x.fill();
      };
      for (let i = 0; i < 20; i++) gf(r() * W, r() * H * 0.8, 26 + r() * 30, ['#4a5257', '#5e676b', '#3c4347'][i % 3]);
      const l = wahl(w, o),
        h = hoch(l),
        n = 9;
      let X = W * 0.3;
      for (let i = 0; i < n; i++) {
        const Y = H - h - 420 - ((H - h - 700) * i) / (n - 1);
        gf(X, Y, 44 + r() * 26, PK());
        X = Math.max(140, Math.min(W - 140, X + (r() - 0.42) * 330));
      }
      x.fillStyle = ver(x, 0, H - h - 560, 0, H - h - 180, [
        [0, '#0b0c0c00'],
        [1, '#0b0c0c'],
      ]);
      x.fillRect(0, H - h - 560, W, h + 560);
      logo(x, 70, 76, 400);
      const g = w.m?.grad;
      T(x, g || tit(w), 62, H - h - 120, g ? 300 : 150, { max: 950 });
      T(x, unt(w), 70, H - h - 62, 34, { a: 600, c: '#c9cecb', max: 940 });
      reihe(
        x,
        l.filter(q => !g || q[0] != 'grad'),
        70,
        H - 74,
        960,
      );
    },
    kreis(x, W, H, w, o) {
      x.fillStyle = '#f0efe9';
      x.fillRect(0, 0, W, H);
      const mi = lang(w),
        l = wahl(w, o),
        h = hoch(l),
        cx = W / 2,
        cy = H > 1500 ? H * 0.4 : 500,
        R = H > 1500 ? 420 : 320,
        n = Math.ceil(mi / 60);
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * 2 * PI - PI / 2;
        for (let k = 0; k < Math.min(4, Math.max(1, n)); k++) {
          const an = mi > k * 60 + i,
            r0 = R - k * 66,
            L0 = i % 5 ? 40 : 54;
          x.beginPath();
          x.moveTo(cx + Math.cos(a) * (r0 - L0), cy + Math.sin(a) * (r0 - L0));
          x.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
          x.lineWidth = 20 - k * 4;
          x.lineCap = 'round';
          x.strokeStyle = an ? (i % 5 ? BG : PK()) : '#0b0c0c1c';
          x.stroke();
        }
      }
      T(x, mi, cx, cy + 66, n > 2 ? 170 : 230, { al: 'center', c: BG, max: R * 1.1 });
      T(x, mi == 1 ? 'Minute' : 'Minuten', cx, cy + 122, 42, { al: 'center', a: 800, c: BG });
      logo(x, 70, 76, 380, BG);
      T(x, tit(w), 66, H - h - 150, 150, { c: BG, max: 948 });
      T(x, unt(w), 70, H - h - 98, 34, { a: 600, c: '#555b58', max: 940 });
      reihe(x, l, 70, H - 74, 960, { c: BG, c2: '#555b58' });
    },
    plakat(x, W, H, w, o) {
      bild(x, W, H, { ...o, sw: 1 });
      x.save();
      x.globalCompositeOperation = 'multiply';
      x.fillStyle = PK();
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'lighten';
      x.fillStyle = '#1d0610';
      x.fillRect(0, 0, W, H);
      x.restore();
      korn(x, W, H);
      const s = sportOf(w).toUpperCase(),
        l = wahl(w, o),
        h = hoch(l);
      x.save();
      x.translate(W - 60, H - h - 170);
      x.rotate(-PI / 2);
      F(x, 100);
      const b = x.measureText(s).width,
        g = Math.min(300, (100 * (H - h - 430)) / b);
      T(x, s, 0, 0, g, { c: WH });
      x.restore();
      logo(x, 70, 76, 400, WH, WH);
      T(x, dat(w), 70, H - h - 120, 40, { a: 700, max: 700 });
      x.fillStyle = WH;
      x.fillRect(70, H - h - 94, 940, 6);
      reihe(x, l, 70, H - 74, 960);
    },
    sticker(x, W, H, w, o) {
      const l = wahl(w, o),
        p = pts(w, o);
      x.shadowColor = '#0009';
      x.shadowBlur = 26;
      let y = H * 0.16;
      if (p) {
        const f = proj(p, W / 2 - 260, y, 520, H * 0.34);
        linie(x, p, f, 20, PK());
        x.shadowColor = 'transparent';
        punkt(x, f(p[0]), 17, WH);
        x.shadowColor = '#0009';
        y += H * 0.34 + 70;
      } else y = H * 0.26;
      const s = Math.min(150, ((H * 0.86 - y) / Math.max(1, l.length)) * 0.62);
      for (const q of l) {
        T(x, q[2], W / 2, y + s * 0.36, s * 0.36, { al: 'center', a: 700, max: 900 });
        T(x, q[1], W / 2, y + s * 1.36, s, { al: 'center', max: 900 });
        y += s * 1.66;
      }
      logo(x, W / 2 - 210, y + 10, 420);
      x.shadowColor = 'transparent';
    },
  };
  // ---------- Vorbereiten und zeichnen
  let ow = null,
    O = null,
    kc = new Map();
  async function bereit(w, o) {
    try {
      await Promise.all([document.fonts?.load('80px Anton'), document.fonts?.load('600 30px Archivo')]);
    } catch (e) {}
    const s = sportOf(w);
    const nb = pick(fSp(w), w.id);
    o.fo = o.own || FOTO()[spB(fSp(w))] ? null : [(PHX[nb] || 50) / 100, (PHY[nb] ?? 30) / 100];
    if (o.own) o.im = o.own;
    else if (!o.im0) {
      try {
        const f = FOTO()[spB(fSp(w))];
        o.im0 = f ? await createImageBitmap(await mget('foto-' + spB(fSp(w)))) : await lad(phSrc(fSp(w), w.id));
      } catch (e) {
        try {
          o.im0 = await lad(phSrc(fSp(w), w.id));
        } catch (z) {
          o.im0 = null;
        }
      }
      o.im = o.im0;
    } else o.im = o.im0;
    if (w.ex?.length && !o.mu) {
      const v = {};
      for (const e of w.ex) {
        for (const m of XD[e.id]?.a || []) v[m] = (v[m] || 0) + e.sets.length;
        for (const m of XD[e.id]?.b || []) v[m] = (v[m] || 0) + e.sets.length * 0.4;
      }
      o.mv = v;
      const mx = Math.max(1, ...Object.values(v)),
        pk = PK().length == 7 ? PK() : '#ff2e63',
        fi = a =>
          `<circle cx="50" cy="17" r="10" fill="#2d3232"/><rect x="45" y="25" width="10" height="12" rx="4" fill="#2d3232"/>${a.map(([m, h]) => `<g fill="${m && v[m] ? mix('#5a2434', pk, v[m] / mx) : '#2d3232'}">${h}</g>`).join('')}`;
      try {
        o.mu = await lad(
          'data:image/svg+xml,' +
            encodeURIComponent(
              `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="1110" viewBox="0 0 220 222"><g>${fi(FRONT)}</g><g transform="translate(120 0)">${fi(BACK)}</g></svg>`,
            ),
        );
      } catch (e) {}
    }
  }
  async function kart(w, o) {
    const p = pts(w, o);
    if (!p || o.nk) return;
    const H = o.f == 'post' ? 1350 : 1920,
      k = w.id + H + o.cut + (o.st || []).length;
    if (kc.has(k)) {
      o.ka = kc.get(k);
      return;
    }
    const h = hoch(wahl(w, o));
    try {
      o.ka = await karteB(1080, H, p, 110, 260, 860, H - h - 700);
      kc.set(k, o.ka);
      if (kc.size > 4) kc.delete(kc.keys().next().value);
    } catch (e) {
      o.nk = 1;
    }
  }
  function mal(d, w, o, q = 1) {
    const H = o.f == 'post' ? 1350 : 1920,
      c = mkC(Math.round(1080 * q), Math.round(H * q)),
      x = c.getContext('2d');
    x.scale(q, q);
    x.textRendering = 'geometricPrecision';
    E[d](x, 1080, H, w, o);
    return c;
  }
  const neuO = w => ({ f: LS('ap-tf') || 'story', cut: LS('ap-tc') !== 0, sw: 0, st: null, own: null });
  async function zeig() {
    const w = W.find(x => x.id == ow),
      e = $('tb-r');
    if (!w || !e) return;
    const o = O;
    await bereit(w, o);
    if (geht.karte(w, o) && LI[grp(sportOf(w))].includes('karte')) await kart(w, o);
    if (o != O || !$('tb-r')) return;
    const l = liste(w, o);
    if (!l.includes(o.d)) o.d = l[0];
    e.dataset.f = o.f;
    e.innerHTML = '';
    for (const d of l) {
      const b = document.createElement('button');
      b.dataset.act = 'tbw';
      b.dataset.v = d;
      b.setAttribute('aria-pressed', d == o.d);
      b.setAttribute('aria-label', NM[d]);
      try {
        b.append(mal(d, w, o, 0.5));
      } catch (z) {
        console.warn(d, z);
        continue;
      }
      const s = document.createElement('span');
      s.textContent = NM[d];
      b.append(s);
      e.append(b);
    }
    const b = e.querySelector('[aria-pressed=true]');
    if (b) e.scrollLeft = b.offsetLeft - (e.clientWidth - b.offsetWidth) / 2;
    fertig();
  }
  let bl = null,
    bt = 0;
  function fertig() {
    clearTimeout(bt);
    bl = null;
    const o = O,
      w = W.find(x => x.id == ow);
    bt = setTimeout(() => {
      if (w && o == O && $('tb-r')) bl = blob(w, o);
    }, 260);
  }
  const blob = (w, o) =>
      new Promise((r, j) => {
        const c = mal(o.d, w, o),
          pn = o.d == 'sticker';
        c.toBlob(
          b =>
            b
              ? r({
                  c,
                  file: new File([b], `athletes-place-${o.d}.${pn ? 'png' : 'jpg'}`, { type: pn ? 'image/png' : 'image/jpeg' }),
                })
              : j(Error('Das Bild ließ sich nicht erstellen.')),
          pn ? 'image/png' : 'image/jpeg',
          0.92,
        );
      }),
    hol = () =>
      bl ||
      (bl = blob(
        W.find(x => x.id == ow),
        O,
      ));
  const kann = () => {
    if (NAT) return true;
    try {
      return !!navigator.canShare?.({ files: [new File(['x'], 'a.jpg', { type: 'image/jpeg' })] });
    } catch (e) {
      return false;
    }
  };
  // kleine Vorschau in der Auswertung
  async function mini() {
    for (const e of document.querySelectorAll('.tbm:not([data-on])')) {
      e.dataset.on = 1;
      const w = W.find(x => x.id == e.dataset.id);
      if (!w) continue;
      const o = neuO(w);
      o.f = 'post';
      o.nk = 1;
      await bereit(w, o);
      if (!e.isConnected) continue;
      for (const d of liste(w, o).slice(0, 3))
        try {
          e.append(mal(d, w, o, 0.3));
        } catch (z) {}
    }
  }
  return {
    T,
    logo,
    bild,
    ver,
    korn,
    PK,
    lad,
    E,
    NM,
    liste,
    werte,
    wahl,
    mal,
    zeig,
    mini,
    hol,
    kann,
    bereit,
    kart,
    neuO,
    grp,
    fertig,
    get O() {
      return O;
    },
    set O(v) {
      O = v;
    },
    get id() {
      return ow;
    },
    set id(v) {
      ow = v;
    },
  };
})();
SH.tbild = d => {
  const w = W.find(x => x.id == d.id);
  if (!w) return '';
  if (Teil.id != w.id || !Teil.O) {
    Teil.id = w.id;
    Teil.O = Teil.neuO(w);
  }
  const o = Teil.O,
    l = Teil.werte(w),
    a = Teil.wahl(w, o).map(x => x[0]);
  return `<h2>Bild zum Teilen</h2><div class="tbr" id="tb-r" data-f="${o.f}"><p class="mut">Entwürfe werden gezeichnet …</p></div><div class="g2">${Teil.kann() ? `<button class="p" data-act="tbteil">${ic('send')}Teilen</button><button data-act="tbsav">${ic('imp')}Sichern</button>` : `<button class="p f2" data-act="tbsav">${ic('imp')}Sichern</button>`}</div><button data-act="tbapp">In Athletes Place posten</button><b class="lbl">Format</b><div class="tog">${[
    ['story', 'Story 9:16'],
    ['post', 'Beitrag 4:5'],
  ]
    .map(x => `<button data-act="tbf" data-v="${x[0]}" aria-pressed="${o.f == x[0]}">${x[1]}</button>`)
    .join(
      '',
    )}</div><b class="lbl">Werte auf dem Bild</b><div class="tog">${l.map(x => `<button data-act="tbs" data-v="${x[0]}" aria-pressed="${a.includes(x[0])}">${esc(x[2])}</button>`).join('')}</div><b class="lbl">Eigenes Foto als Hintergrund</b>${kamP('tb-p', 'accept="image/*"', `<label for="tb-p" class="kup ff">${ic('grid')}<span>Galerie</span><input id="tb-p" type="file" accept="image/*"></label>`)}<label class="sw" for="tb-sw">Foto in Schwarz-Weiß<input type="checkbox" id="tb-sw" ${o.sw ? 'checked' : ''}></label>${w.tr?.p ? `<label class="sw" for="tb-cut">Anfang und Ende verbergen<input type="checkbox" id="tb-cut" ${o.cut ? 'checked' : ''}></label><p class="mut">Je 200 m fehlen im Bild, damit niemand sieht, wo du wohnst.</p>` : ''}`;
};
const tl_opn8 = openS;
openS = (k, d) => {
  const r = tl_opn8(k, d);
  if (k == 'tbild') Teil.zeig();
  return r;
};
const tl_drw8 = draw;
draw = () => {
  tl_drw8();
  Teil.mini();
};
Object.assign(A, {
  tbild(b) {
    openS('tbild', { id: b.dataset.id });
  },
  tbw(b) {
    Teil.O.d = b.dataset.v;
    document.querySelectorAll('#tb-r button').forEach(x => x.setAttribute('aria-pressed', x == b));
    b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    Teil.fertig();
  },
  tbf(b) {
    Teil.O.f = b.dataset.v;
    LS('ap-tf', b.dataset.v);
    document.querySelectorAll('[data-act=tbf]').forEach(x => x.setAttribute('aria-pressed', x == b));
    Teil.zeig();
  },
  tbs(b) {
    const o = Teil.O,
      w = W.find(x => x.id == Teil.id),
      v = b.dataset.v;
    let l = Teil.wahl(w, o).map(x => x[0]);
    l = l.includes(v) ? l.filter(x => x != v) : [...l, v];
    if (!l.length) return say('Ein Wert muss bleiben.');
    if (l.length > 6) return say('Höchstens sechs Werte passen aufs Bild.');
    o.st = l;
    b.setAttribute('aria-pressed', l.includes(v));
    Teil.zeig();
  },
  async tbteil() {
    try {
      const r = await Teil.hol();
      NAT ? await natTeil(r.file) : await navigator.share({ files: [r.file] });
    } catch (e) {
      if (e.name != 'AbortError' && !/cancel/i.test(e.message || ''))
        say(e.name == 'NotAllowedError' ? 'Tippe bitte noch einmal auf Teilen.' : 'Teilen hat nicht geklappt. Nimm „Sichern“.');
    }
  },
  tbsav(b) {
    return busyB(b, 'Wird gesichert …', async () => {
      if (!dl) throw Error('Sichern geht hier gerade nicht.');
      const r = await Teil.hol();
      await dl.save({ filename: r.file.name, data: r.file });
      NAT || say('Bild gesichert.');
    });
  },
  async tbapp(b) {
    if (Teil.O.d == 'sticker') return say('Der Sticker hat keinen Hintergrund. Nimm zum Posten einen anderen Entwurf.');
    return busyB(b, 'Moment …', async () => {
      const r = await Teil.hol();
      kR = { file: r.file, c: r.c, ty: 'image' };
      openS('wohin');
    });
  },
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id == 'tb-p' && t.files[0]) {
    try {
      const b = await createImageBitmap(t.files[0], { imageOrientation: 'from-image' }),
        k = Math.min(1, 2200 / Math.max(b.width, b.height)),
        c = mkC(Math.round(b.width * k), Math.round(b.height * k));
      c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
      b.close();
      Teil.O.own = c;
      Teil.zeig();
    } catch (z) {
      say('Dieses Bild lässt sich nicht lesen.');
    }
  }
  if (t.id == 'tb-sw') {
    Teil.O.sw = t.checked;
    Teil.zeig();
  }
  if (t.id == 'tb-cut') {
    Teil.O.cut = t.checked;
    LS('ap-tc', t.checked ? 1 : 0);
    Teil.O.nk = 0;
    Teil.zeig();
  }
});
// Einstiege: Auswertung und Training im Feed
const tl_fer8 = V.fertig;
V.fertig = () => {
  const h = tl_fer8(),
    w = W.find(x => x.id == ext.res);
  if (!w) return h;
  const c = `<section class="card tbc"><h2>Bild zum Teilen</h2><button class="tbm" data-act="tbild" data-id="${esc(w.id)}" aria-label="Entwürfe ansehen"></button><button class="p" data-act="tbild" data-id="${esc(w.id)}">${ic('send')}Alle Entwürfe ansehen</button></section>`,
    i = h.indexOf('<section class="trh">'),
    j =
      i < 0
        ? h.indexOf('<section class="card"><div class="nums">')
        : h.indexOf('</section>', h.indexOf('<section class="card"', i)) + 10;
  return j < 10
    ? h + c
    : i < 0
      ? h.slice(0, h.indexOf('</section>', j) + 10) + c + h.slice(h.indexOf('</section>', j) + 10)
      : h.slice(0, j) + c + h.slice(j);
};
