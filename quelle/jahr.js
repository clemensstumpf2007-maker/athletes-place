// Athletes Place: Dein Jahr. Rückblick zum Durchtippen und Teilen, dazu das ganze Jahr auf einer Seite
P.jahr = 'M4 20V10M9 20V4M14 20v-8M19 20V7';
PAR.jahr = 'ich';
const Jahr = (() => {
  const MN = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
    WT = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'],
    BG = '#0b0c0c',
    WH = '#f3f3ee',
    HE = '#f0efe9',
    PI = Math.PI;
  const jahre = () => [...new Set(W.map(w => w.date.slice(0, 4)))].sort().reverse(),
    std = () => {
      const y = today().slice(0, 4),
        n = k => W.filter(w => w.date.startsWith(k)).length;
      return +today().slice(5, 7) < 3 && n(y) < 3 && n(y - 1) > 2 ? String(y - 1) : y;
    };
  const kgS = (e, s) => num(s.kg) * num(s.reps);
  // War das Ziel in diesem Jahr geschafft? Zählt aus dem Tagebuch, damit ein Rückblick später gleich bleibt
  function geschafft(g, y) {
    const ab = g.d0 || S.start || '';
    if (g.k == 'hab' || g.k == 'mus') {
      // Gewohnheit: in mindestens drei von vier ganzen Wochen, ab vier Wochen
      const e = [y + '-12-31', g.date || '9', today()].sort()[0];
      let n = 0,
        j = 0;
      for (let m = mon(ab > y + '-01-01' ? ab : y + '-01-01'); add(m, 6) <= e; m = add(m, 7)) {
        const z = add(m, 6);
        n++;
        if (
          g.k == 'mus'
            ? musSets(g.mus, m, z) >= musT()
            : W.filter(w => w.date >= m && w.date <= z && (!g.sport || sportOf(w) == g.sport)).length >= g.n
        )
          j++;
      }
      return n > 3 && j / n >= 0.75;
    }
    const nur = g.k == 'end' && !g.target,
      t = nur ? g.km * 0.98 : num(g.target),
      hoch = nur || (g.k != 'end' && t > num(g.start)),
      p = nur ? W.filter(w => spKey(w) == g.sport && w.km && !w.gpsBad).map(w => [w.date, w.km]) : track(g);
    return p.find(x => x[0] >= ab && (hoch ? x[1] >= t - 1e-6 : x[1] <= t + 1e-6))?.[0].slice(0, 4) == y;
  }
  function daten(y) {
    const l = W.filter(w => w.date.startsWith(y)).sort((a, b) => (a.date < b.date ? -1 : 1)),
      a = y + '-01-01',
      e = y + '-12-31',
      sec = l.reduce((q, w) => q + (w.sec || 0), 0),
      sp = {},
      mo = Array(12).fill(0),
      wt = Array(7).fill(0),
      wo = {},
      tage = new Set(l.map(w => w.date));
    let km = 0,
      kg = 0,
      up = 0;
    const kmS = {};
    for (const w of l) {
      const s = sportOf(w);
      sp[s] = (sp[s] || 0) + (w.sec || 0);
      mo[+w.date.slice(5, 7) - 1] += (w.sec || 0) / 3600;
      wt[wd(w.date)]++;
      const m = mon(w.date);
      wo[m] = (wo[m] || 0) + (w.sec || 0) / 3600;
      if (w.km && !w.gpsBad) {
        km += +w.km;
        kmS[s] = (kmS[s] || 0) + +w.km;
      }
      up += w.tr?.up || 0;
      for (const x of w.ex || []) if (!XD[x.id]?.f.includes('s')) for (const s of x.sets || []) kg += kgS(x, s);
    }
    const wl = [];
    for (let m = mon(a); m <= e; m = add(m, 7)) wl.push([m, wo[m] || 0]);
    let sr = 0,
      bs = 0;
    for (const x of wl) {
      sr = x[1] || l.some(w => mon(w.date) == x[0]) ? sr + 1 : 0;
      bs = Math.max(bs, sr);
    }
    const re = [];
    const ids = new Set(l.flatMap(w => (w.ex || []).map(x => x.id)));
    for (const id of ids) {
      if (!XD[id]) continue;
      const m = l
        .map(w =>
          Math.max(
            0,
            ...(w.ex || []).filter(x => x.id == id).flatMap(x => (x.sets || []).filter(s => num(s.reps)).map(s => num(s.kg))),
          ),
        )
        .filter(Boolean);
      if (m.length > 1 && Math.max(...m) > m[0])
        re.push([EX[id], `${de(m[0])} auf ${de(Math.max(...m))} kg`, Math.max(...m) / m[0]]);
    }
    re.sort((p, q) => q[2] - p[2]);
    const la = [];
    for (const k in DIST) {
      const D = DIST[k][1],
        t = l.filter(w => w.type == 'run' && w.sec && w.km >= D && w.km < D * 1.1 && !w.gpsBad).map(w => (w.sec / w.km) * D);
      if (t.length) la.push([DIST[k][0], hms(Math.min(...t)), t.length > 1 && t[0] > Math.min(...t) ? 2 : 1]);
    }
    const lg = l.reduce((q, w) => (!q || (w.sec || 0) > (q.sec || 0) ? w : q), null),
      spl = Object.entries(sp).sort((p, q) => q[1] - p[1]),
      zi = S.goals.filter(g => geschafft(g, y)).map(gname),
      rec = [...la.sort((p, q) => q[2] - p[2]).slice(0, 2), ...re].slice(0, 5);
    return {
      y,
      l,
      n: l.length,
      sec,
      std: sec / 3600,
      tage,
      spl: sec
        ? spl
        : Object.entries(l.reduce((q, w) => ((q[sportOf(w)] = (q[sportOf(w)] || 0) + 1), q), {})).sort((p, q) => q[1] - p[1]),
      mo,
      wt,
      wl,
      bs,
      km,
      kmS,
      kg,
      up,
      rec,
      lg,
      zi,
      lauf: y == today().slice(0, 4) && today().slice(5) < '12-01',
    };
  }
  const typ = d => {
    const s = d.spl,
      g = d.spl.reduce((a, x) => a + x[1], 0) || 1,
      p = n => (s.find(x => x[0] == n)?.[1] || 0) / g,
      wk = (d.wt[5] + d.wt[6]) / d.n,
      W0 = d.wl.filter(x => x[0] <= today()).length;
    if (d.bs >= 20) return ['Das Uhrwerk', `${d.bs} Wochen am Stück ohne Pause. Auf dich ist Verlass.`];
    if (s.length >= 5) return ['Der Allrounder', `${s.length} Sportarten in einem Jahr. Dir wird nie langweilig.`];
    if (p('Krafttraining') > 0.65)
      return ['Die Eisenseele', `${Math.round(p('Krafttraining') * 100)} % deiner Zeit gehörte den Gewichten.`];
    if (wk > 0.55) return ['Der Wochenendheld', `${Math.round(wk * 100)} % deiner Trainings lagen auf Samstag und Sonntag.`];
    if (p('Laufen') + p('Trailrunning') > 0.6) return ['Der Dauerläufer', 'Schuhe an und los. Laufen war dein Ding.'];
    if (p('Radfahren') + p('Mountainbike') > 0.6) return ['Der Kilometerfresser', 'Am liebsten hast du auf dem Rad gesessen.'];
    if (d.std / d.n > 1.4) return ['Der Langstreckler', `${de(d.std / d.n, 1)} Stunden im Schnitt. Kurz kannst du nicht.`];
    if (s.length >= 3) return ['Der Mischer', `${s.length} Sportarten, ein Athlet. Gute Kombi.`];
    return ['Der Dranbleiber', `${d.tage.size} Tage, an denen du losgelegt hast statt liegen zu bleiben.`];
  };
  const wegV = k => {
    const o = [
      [1184, 'von Berlin nach Rom'],
      [878, 'von Berlin nach Paris'],
      [504, 'von München nach Berlin'],
      [304, 'von Frankfurt nach München'],
      [6200, 'von Frankfurt nach New York'],
      [2300, 'von Berlin nach Lissabon'],
    ]
      .sort((a, b) => b[0] - a[0])
      .find(x => k >= x[0] * 0.92);
    if (k >= 40075) return `${de(k / 40075, 1)}× um die Erde.`;
    return o
      ? k < o[0] * 1.15
        ? `Das ist etwa die Luftlinie ${o[1]}.`
        : `Das ist ${de(k / o[0], 1)}× die Luftlinie ${o[1]}.`
      : k >= 42
        ? `Das sind ${de(k / 42.195, 1)} Marathons.`
        : `Das sind ${Math.round(k / 0.4)} Stadionrunden.`;
  };
  const kgV = k =>
    k >= 10000
      ? `Etwa so viel wie ${Math.round(k / 5000)} Elefanten.`
      : k >= 2500
        ? `Etwa so viel wie ${de(k / 1300, 1)} Kleinwagen.`
        : `Etwa so viel wie ${Math.max(1, Math.round(k / 75))} Waschmaschinen.`;
  const T = (...a) => Teil.T(...a),
    PK = () => Teil.PK(),
    pf = (x, c, f = WH) => Teil.logo(x, 70, 120, 330, f, c),
    ea = (p, a = 0, b = 1) => {
      const t = Math.max(0, Math.min(1, (p - a) / (b - a)));
      return 1 - (1 - t) ** 3;
    },
    zeilen = (x, t, X, Y, s, o = {}) => {
      x.font = `${o.a || 700} ${s}px Archivo,Arial,sans-serif`;
      let z = '',
        y = Y;
      for (const w of String(t).split(' ')) {
        if (z && x.measureText(z + ' ' + w).width > (o.max || 940)) {
          T(x, z, X, y, s, { a: o.a || 700, c: o.c, al: o.al });
          z = w;
          y += s * 1.28;
        } else z = z ? z + ' ' + w : w;
      }
      T(x, z, X, y, s, { a: o.a || 700, c: o.c, al: o.al });
      return y;
    };
  const fl = (x, c) => {
    x.fillStyle = c;
    x.fillRect(0, 0, 1080, 1920);
  };
  // Jede Seite: [Kennung, Titel, zeigen?, zeichnen(x,d,p,bilder)]
  const SE = [
    [
      'start',
      'Dein Jahr',
      () => 1,
      (x, d, p, b) => {
        Teil.bild(x, 1080, 1920, { im: b[0], sw: 1 }, 0.2);
        x.fillStyle = Teil.ver(x, 0, 700, 0, 1920, [
          [0, '#0b0c0c00'],
          [0.75, BG],
        ]);
        x.fillRect(0, 0, 1080, 1920);
        x.fillStyle = Teil.ver(x, 0, 0, 0, 360, [
          [0, '#0b0c0cbb'],
          [1, '#0b0c0c00'],
        ]);
        x.fillRect(0, 0, 1080, 360);
        pf(x, PK());
        const q = ea(p, 0, 0.7);
        x.save();
        x.beginPath();
        x.rect(0, 1130, 1080, 540);
        x.clip();
        T(x, d.y, 540, 1655 + (1 - q) * 520, 560, { al: 'center', max: 980, c: PK() });
        x.restore();
        x.globalAlpha = ea(p, 0.45, 0.9);
        T(x, (S.nick ? S.nick + ', ' : '') + (d.lauf ? 'das ist dein Jahr bisher' : 'das war dein Jahr'), 540, 1772, 54, {
          al: 'center',
          a: 800,
          max: 940,
        });
        x.globalAlpha = 1;
      },
    ],
    [
      'tage',
      'Trainingstage',
      () => 1,
      (x, d, p) => {
        fl(x, HE);
        pf(x, PK(), BG);
        T(x, Math.round(d.tage.size * ea(p, 0, 0.8)), 62, 560, 400, { c: BG, max: 800 });
        T(x, d.tage.size == 1 ? 'Tag trainiert' : 'Tage trainiert', 70, 660, 64, { a: 800, c: BG });
        const n = Math.floor(12 * 31 * ea(p, 0.1, 0.95));
        let i = 0;
        for (let m = 0; m < 12; m++)
          for (let t = 1; t <= 31; t++, i++) {
            const k = `${d.y}-${p2(m + 1)}-${p2(t)}`,
              D = new Date(+d.y, m + 1, 0).getDate();
            if (t > D) continue;
            const an = d.tage.has(k) && i <= n;
            x.beginPath();
            x.arc(170 + (t - 1) * 28.3, 800 + m * 76, an ? 13 : 6, 0, 7);
            x.fillStyle = an ? PK() : '#0b0c0c33';
            x.fill();
            if (t == 1) T(x, MN[m], 70, 811 + m * 76, 30, { a: 700, c: '#0b0c0c' });
          }
        T(x, `${d.n} ${d.n == 1 ? 'Training' : 'Trainings'} insgesamt`, 70, 1800, 46, { a: 700, c: BG });
      },
    ],
    [
      'stunden',
      'Stunden',
      d => d.std >= 2,
      (x, d, p) => {
        fl(x, PK());
        pf(x, WH, BG);
        T(x, de(Math.round(d.std * ea(p, 0, 0.8))), 540, 1010, 720, { al: 'center', max: 980, c: BG });
        T(x, 'Stunden trainiert', 540, 1120, 76, { al: 'center', a: 800, c: BG });
        zeilen(
          x,
          d.std >= 36 ? `Das sind ${de(d.std / 24, 1)} Tage am Stück.` : `Das sind ${Math.round(d.std * 60)} Minuten.`,
          540,
          1200,
          46,
          { al: 'center', c: BG },
        );
        const mx = Math.max(...d.mo, 0.1),
          bi = d.mo.indexOf(mx);
        d.mo.forEach((v, i) => {
          const h = (v / mx) * 380 * ea(p, 0.2 + i * 0.03, 0.65 + i * 0.03);
          x.fillStyle = i == bi ? WH : BG;
          x.beginPath();
          x.roundRect(70 + i * 79.5, 1740 - h, 62, h, [14, 14, 0, 0]);
          x.fill();
          T(x, MN[i][0], 101 + i * 79.5, 1790, 34, { al: 'center', a: 800, c: BG });
        });
        T(x, `Dein stärkster Monat: ${new Date(+d.y, bi, 15).toLocaleDateString('de-DE', { month: 'long' })}`, 540, 1860, 38, {
          al: 'center',
          a: 700,
          c: BG,
          max: 960,
        });
      },
    ],
    [
      'sport',
      'Deine Sportarten',
      d => d.spl.length > 1,
      (x, d, p) => {
        fl(x, BG);
        const l = d.spl.slice(0, 6),
          g = l.reduce((a, q) => a + q[1], 0) || 1,
          F = [PK(), WH, '#4a5150', '#9aa19e', '#2a2f2e', '#c9ccc8'];
        pf(x, PK());
        T(x, d.spl.length + ' Sportarten', 70, 350, 130, { max: 940 });
        let y = 430;
        const H = 1920 - 430,
          mi = 130,
          fr = H - mi * l.length;
        l.forEach((q, i) => {
          const h = mi + (fr * q[1]) / g,
            e = ea(p, i * 0.08, 0.5 + i * 0.08),
            c = F[i],
            hell = i == 1 || i == 3 || i == 5;
          x.fillStyle = c;
          x.fillRect(0, y, 1080 * e, h + 1);
          x.globalAlpha = ea(p, 0.35 + i * 0.07, 0.8);
          const s = Math.min(210, h * 0.62),
            t = y + h / 2 + s * 0.37;
          T(x, q[0], 64, t, s, { c: hell || i == 0 ? BG : WH, max: 680 });
          T(x, Math.max(1, Math.round((q[1] / g) * 100)) + ' %', 1016, t, Math.min(110, h * 0.5), {
            al: 'right',
            c: hell || i == 0 ? BG : WH,
          });
          x.globalAlpha = 1;
          y += h;
        });
      },
    ],
    [
      'strecke',
      'Kilometer',
      d => d.km >= 10,
      (x, d, p) => {
        fl(x, BG);
        pf(x, PK());
        const pt = [];
        for (let i = 0; i <= 400; i++) {
          const t = i / 400,
            yy = 1240 - t * 860;
          pt.push([540 + Math.sin(t * 9.2 + 0.6) * 360 * (1 - t * 0.55), yy]);
        }
        const n = Math.max(2, Math.floor(401 * ea(p, 0, 0.9)));
        for (const [w, c] of [
          [150, '#1b1e1e'],
          [118, '#262a2a'],
        ]) {
          x.lineCap = 'round';
          x.lineJoin = 'round';
          for (let i = 1; i < pt.length; i += 2) {
            x.beginPath();
            x.moveTo(...pt[i - 1]);
            x.lineTo(...pt[Math.min(400, i + 1)]);
            x.lineWidth = w * (1 - i / 520);
            x.strokeStyle = c;
            x.stroke();
          }
        }
        for (let i = 1; i < n; i += 2) {
          x.beginPath();
          x.moveTo(...pt[i - 1]);
          x.lineTo(...pt[Math.min(n - 1, i + 1)]);
          x.lineWidth = 34 * (1 - i / 520);
          x.strokeStyle = PK();
          x.stroke();
        }
        x.beginPath();
        x.arc(...pt[n - 1], 26, 0, 7);
        x.fillStyle = WH;
        x.fill();
        const k = Math.round(d.km * ea(p, 0, 0.9));
        T(x, de(k), 62, 1600, 330, { max: 760 });
        const b =
          (Teil.T(x, '', 0, 0, 330), (x.font = '400 330px Anton,Impact,sans-serif'), Math.min(760, x.measureText(de(k)).width));
        T(x, 'km', 90 + b, 1600, 120, { c: PK() });
        const y = zeilen(x, wegV(d.km), 70, 1690, 46, {});
        const ks = Object.entries(d.kmS)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3);
        if (ks.length > 1)
          T(x, ks.map(q => `${q[0]} ${de(q[1], 0)}`).join(', ') + ' km', 70, y + 74, 38, { a: 600, c: '#9aa19e', max: 940 });
      },
    ],
    [
      'gewicht',
      'Bewegtes Gewicht',
      d => d.kg >= 1000,
      (x, d, p) => {
        fl(x, HE);
        pf(x, PK(), BG);
        const n = 13,
          F = [PK(), BG, '#9aa19e', BG],
          v = n * ea(p, 0, 0.85);
        x.fillStyle = '#0b0c0c14';
        x.fillRect(0, 1300, 1080, 620);
        x.fillStyle = '#8b918f';
        x.fillRect(526, 330, 28, 970);
        for (let i = 0; i < n; i++) {
          const q = Math.max(0, Math.min(1, v - i));
          if (!q) break;
          const w = [820, 820, 820, 740, 740, 660, 660, 560, 560, 460, 400, 330, 260][i],
            y = 1300 - (i + 1) * 64 - (1 - q) * 260;
          x.globalAlpha = q;
          x.fillStyle = F[i % 4];
          x.beginPath();
          x.roundRect(540 - w / 2, y, w, 58, 16);
          x.fill();
          x.globalAlpha = 1;
        }
        const t = d.kg / 1000;
        T(x, de(t * ea(p, 0, 0.85), t < 100 ? 1 : 0), 62, 1610, 270, { c: BG, max: 700 });
        x.font = '400 270px Anton,Impact,sans-serif';
        T(x, 'Tonnen', Math.min(700, x.measureText(de(t, t < 100 ? 1 : 0)).width) + 96, 1610, 110, { c: PK(), max: 260 });
        zeilen(x, 'So viel Gewicht hast du bewegt. ' + kgV(d.kg), 70, 1700, 46, { c: BG });
      },
    ],
    [
      'rekorde',
      'Bestwerte',
      d => d.rec.length,
      (x, d, p, b) => {
        Teil.bild(x, 1080, 1920, { im: b[1] || b[0], sw: 1 }, 0.25);
        x.fillStyle = '#0b0c0cc4';
        x.fillRect(0, 0, 1080, 1920);
        pf(x, PK());
        T(x, 'Besser als', 62, 540, 210, { max: 950 });
        T(x, 'je zuvor', 62, 750, 210, { c: PK(), max: 950 });
        d.rec.forEach((r, i) => {
          const q = ea(p, 0.15 + i * 0.1, 0.55 + i * 0.1),
            y = 930 + i * 180;
          x.globalAlpha = q;
          x.fillStyle = '#ffffff30';
          x.fillRect(70, y - 56, 940, 3);
          T(x, r[0], 70 + (1 - q) * 120, y + 22, 46, { a: 700, max: 940 });
          T(x, r[1], 70 + (1 - q) * 120, y + 98, 72, { c: PK(), max: 940 });
          x.globalAlpha = 1;
        });
      },
    ],
    [
      'rhythmus',
      'Dein Rhythmus',
      d => d.n >= 5,
      (x, d, p) => {
        fl(x, BG);
        pf(x, PK());
        const l = d.wl,
          mx = Math.max(...l.map(q => q[1]), 0.1),
          cx = 540,
          cy = 880,
          r = 210;
        l.forEach((q, i) => {
          const a = (i / l.length) * 2 * PI - PI / 2,
            h = (q[1] ? 40 + (q[1] / mx) * 230 : 10) * ea(p, (i / l.length) * 0.5, 0.5 + (i / l.length) * 0.5);
          x.beginPath();
          x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
          x.lineTo(cx + Math.cos(a) * (r + h), cy + Math.sin(a) * (r + h));
          x.lineWidth = q[1] ? 17 : 8;
          x.lineCap = 'round';
          x.strokeStyle = q[1] > mx * 0.72 ? WH : q[1] ? PK() : '#3a4040';
          x.stroke();
        });
        T(x, Math.round(d.bs * ea(p, 0, 0.9)), cx, cy + 62, 190, { al: 'center' });
        T(x, d.bs == 1 ? 'Woche' : 'Wochen', cx, cy + 118, 38, { al: 'center', a: 800 });
        T(x, 'am Stück aktiv', 62, 1530, 150, { max: 950 });
        const b = d.wt.indexOf(Math.max(...d.wt));
        zeilen(
          x,
          `Dein Lieblingstag war der ${WT[b]} mit ${d.wt[b]} ${d.wt[b] == 1 ? 'Training' : 'Trainings'}.${d.lg?.sec >= 3600 ? ` Am längsten warst du am ${nice(d.lg.date, 0)} dran: ${de(d.lg.sec / 3600, 1)} Stunden ${sportOf(d.lg)}.` : ''}`,
          70,
          1620,
          46,
          {},
        );
      },
    ],
    [
      'ziele',
      'Geschafft',
      d => d.zi.length,
      (x, d, p) => {
        fl(x, PK());
        pf(x, WH, BG);
        T(x, d.zi.length == 1 ? 'Ziel erreicht' : d.zi.length + ' Ziele erreicht', 62, 560, 230, { c: BG, max: 950 });
        d.zi.slice(0, 6).forEach((z, i) => {
          const q = ea(p, 0.15 + i * 0.1, 0.5 + i * 0.1),
            y = 760 + i * 180;
          x.globalAlpha = q;
          x.beginPath();
          x.arc(130, y, 54 * q, 0, 7);
          x.fillStyle = BG;
          x.fill();
          x.beginPath();
          x.moveTo(104, y + 2);
          x.lineTo(123, y + 22);
          x.lineTo(158, y - 18);
          x.lineWidth = 13;
          x.lineCap = x.lineJoin = 'round';
          x.strokeStyle = WH;
          x.stroke();
          T(x, z, 220, y + 26, 72, { c: BG, max: 790 });
          x.globalAlpha = 1;
        });
      },
    ],
    [
      'typ',
      'Dein Typ',
      d => d.n >= 5,
      (x, d, p, b) => {
        Teil.bild(x, 1080, 1920, { im: b[2] || b[0], sw: 1 }, 0.25);
        x.save();
        x.globalCompositeOperation = 'multiply';
        x.fillStyle = PK();
        x.fillRect(0, 0, 1080, 1920);
        x.restore();
        x.fillStyle = Teil.ver(x, 0, 800, 0, 1920, [
          [0, '#0b0c0c00'],
          [0.7, '#0b0c0ce6'],
          [1, BG],
        ]);
        x.fillRect(0, 0, 1080, 1920);
        pf(x, WH);
        const t = typ(d),
          [a, ...r] = t[0].split(' '),
          q = ea(p, 0.1, 0.7);
        T(x, `Dein ${d.y}er Typ`, 70, 1330, 48, { a: 800 });
        x.save();
        x.beginPath();
        x.rect(0, 1350, 1080, 330);
        x.clip();
        T(x, a + ' ' + r.join(' '), 62, 1600 + (1 - q) * 320, 250, { max: 955 });
        x.restore();
        x.globalAlpha = ea(p, 0.5, 1);
        zeilen(x, t[1], 70, 1730, 48, {});
        x.globalAlpha = 1;
      },
    ],
    [
      'alles',
      'Alles auf einen Blick',
      () => 1,
      (x, d, p, b) => {
        fl(x, BG);
        x.save();
        x.beginPath();
        x.rect(0, 0, 1080, 820);
        x.clip();
        Teil.bild(x, 1080, 900, { im: b[0], sw: 1 }, 0.25);
        x.restore();
        x.fillStyle = Teil.ver(x, 0, 300, 0, 822, [
          [0, '#0b0c0c00'],
          [1, BG],
        ]);
        x.fillRect(0, 300, 1080, 524);
        x.fillStyle = Teil.ver(x, 0, 0, 0, 300, [
          [0, '#0b0c0cbb'],
          [1, '#0b0c0c00'],
        ]);
        x.fillRect(0, 0, 1080, 300);
        pf(x, PK());
        T(x, (S.nick || 'Mein Jahr').toUpperCase(), 62, 740, 150, { max: 640 });
        T(x, d.y, 1018, 740, 190, { al: 'right', c: PK() });
        const v = [
          [de(d.tage.size), 'Trainingstage'],
          [de(d.std, 0), 'Stunden'],
          d.km >= 1 && [de(d.km, 0), 'Kilometer'],
          d.kg >= 1000 && [de(d.kg / 1000, d.kg < 1e5 ? 1 : 0), 'Tonnen bewegt'],
          [d.bs, 'Wochen am Stück'],
          d.up >= 50 && [de(d.up, 0), 'Höhenmeter'],
          d.zi.length && [d.zi.length, d.zi.length == 1 ? 'Ziel erreicht' : 'Ziele erreicht'],
          [d.spl.length, d.spl.length == 1 ? 'Sportart' : 'Sportarten'],
          [d.n, 'Trainings'],
        ]
          .filter(Boolean)
          .slice(0, 6);
        v.forEach((q, i) => {
          const e = ea(p, i * 0.07, 0.5 + i * 0.07),
            X = 70 + (i % 2) * 490,
            y = 1010 + Math.floor(i / 2) * 245;
          x.globalAlpha = e;
          T(x, q[0], X, y, 170, { max: 440 });
          T(x, q[1], X, y + 56, 38, { a: 700, c: '#c9ccc8', max: 440 });
          x.globalAlpha = 1;
        });
        x.fillStyle = PK();
        x.fillRect(0, 1640, 1080 * ea(p, 0.3, 0.9), 280);
        T(x, typ(d)[0], 62, 1800, 130, { c: BG, max: 955 });
        T(
          x,
          d.spl
            .slice(0, 3)
            .map(q => q[0])
            .join(', '),
          66,
          1866,
          42,
          { a: 700, c: BG, max: 950 },
        );
      },
    ],
  ];
  let R = null;
  const el = () => {
    let e = $('wr');
    if (!e) {
      e = document.createElement('div');
      e.id = 'wr';
      e.hidden = true;
      e.setAttribute('role', 'dialog');
      e.setAttribute('aria-modal', 'true');
      document.body.append(e);
    }
    return e;
  };
  async function auf(y = std()) {
    const d = daten(y);
    if (d.n < 3) return say('Dafür brauchst du mindestens drei Trainings in dem Jahr.');
    closeS();
    const e = el();
    e.hidden = false;
    document.body.style.overflow = 'hidden';
    const seiten = SE.filter(s => s[2](d)),
      ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
    R = { d, seiten, i: 0, b: [], ruhig, pause: ruhig, vor: document.activeElement };
    const me = R;
    e.setAttribute('aria-label', 'Dein Jahr ' + y);
    e.innerHTML = `<div class="svb">${seiten.map(() => '<i><u></u></i>').join('')}</div><div class="wrh"><b id="wr-t" aria-live="polite"></b><button class="ico gl" data-act="wrp" id="wr-p"></button><button class="ico gl" data-act="wrx" aria-label="Schließen">${ic('x')}</button></div><div class="wrc"><canvas id="wr-c" width="1080" height="1920" role="img"></canvas><button class="wrl" data-act="wrn" data-n="-1" aria-label="Zurück"></button><button class="wrr" data-act="wrn" data-n="1" aria-label="Weiter"></button></div><div class="wrf">${Teil.kann() ? `<button class="p" data-act="wrt">${ic('send')}Teilen</button>` : ''}<button class="${Teil.kann() ? '' : 'p'}" data-act="wrs">${ic('imp')}Sichern</button><button data-act="wrpo">Posten</button></div>`;
    const w3 = [];
    for (const s of d.spl
      .slice(0, 3)
      .map(q => q[0])
      .concat(d.spl[0][0], d.spl[0][0])
      .slice(0, 3)) {
      const k = d.l.filter(w => sportOf(w) == s);
      w3.push(k[w3.length % k.length]);
    }
    me.b = await Promise.all(
      w3.map(async w => {
        const o = {};
        try {
          await Teil.bereit(w, o);
        } catch (z) {}
        return o.im || null;
      }),
    );
    if (R != me) return;
    zeig(0);
    e.querySelector('[data-act=wrx]').focus();
  }
  const lies = (s, d) =>
    ({
      start: `Dein Jahr ${d.y}`,
      tage: `${d.tage.size} Trainingstage, ${d.n} Trainings`,
      stunden: `${Math.round(d.std)} Stunden trainiert`,
      sport: d.spl.map(q => q[0]).join(', '),
      strecke: `${Math.round(d.km)} Kilometer. ${wegV(d.km)}`,
      gewicht: `${de(d.kg / 1000, 1)} Tonnen bewegt. ${kgV(d.kg)}`,
      rekorde: d.rec.map(r => r[0] + ': ' + r[1]).join(', '),
      rhythmus: `${d.bs} Wochen am Stück aktiv`,
      ziele: 'Erreicht: ' + d.zi.join(', '),
      typ: typ(d).join('. '),
      alles: `${d.tage.size} Trainingstage, ${Math.round(d.std)} Stunden, ${Math.round(d.km)} Kilometer`,
    })[s];
  function mal(i, p, c = $('wr-c')) {
    const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    x.shadowColor = 'transparent';
    x.clearRect(0, 0, 1080, 1920);
    R.seiten[i][3](x, R.d, p, R.b);
  }
  const knopf = () => {
    const b = $('wr-p');
    if (!b) return;
    b.innerHTML = ic(R.pause ? 'wplay' : 'wpaus');
    b.setAttribute('aria-label', R.pause ? 'Weiterlaufen lassen' : 'Anhalten');
  };
  function zeig(i) {
    if (!R) return;
    cancelAnimationFrame(R.f);
    R.i = i;
    R.bl = null;
    const me = R,
      s = R.seiten[i],
      B = $('wr').querySelectorAll('.svb u');
    B.forEach((b, j) => (b.style.transform = `scaleX(${j < i ? 1 : 0})`));
    $('wr-t').textContent = s[1];
    $('wr-c').setAttribute('aria-label', lies(s[0], R.d));
    knopf();
    let z = 0,
      al = performance.now();
    const D = 1500,
      ALL = i == R.seiten.length - 1 ? 1500 : 6500;
    if (R.ruhig) z = D;
    const lauf = t => {
      if (R != me || me.i != i) return;
      const h = t - al;
      al = t;
      if (z < D || !me.pause) z += Math.min(h, 60);
      if (z - h <= D || h > 200) mal(i, Math.min(1, z / D));
      B[i].style.transform = `scaleX(${Math.min(1, z / ALL)})`;
      if (z >= D && !me.bl) {
        me.bl = blob();
        me.bl.catch(() => 0);
      }
      if (z >= ALL && !me.pause) {
        if (i < me.seiten.length - 1) return zeig(i + 1);
        return;
      }
      if (z >= ALL && i == me.seiten.length - 1) return;
      me.f = requestAnimationFrame(lauf);
    };
    me.f = requestAnimationFrame(lauf);
  }
  const blob = () =>
    new Promise((r, j) => {
      const c = mkC(1080, 1920);
      mal(R.i, 1, c);
      const n = `athletes-place-${R.d.y}-${R.seiten[R.i][0]}.jpg`;
      c.toBlob(
        b => (b ? r({ c, file: new File([b], n, { type: 'image/jpeg' }) }) : j(Error('Das Bild ließ sich nicht erstellen.'))),
        'image/jpeg',
        0.92,
      );
    });
  const zu = () => {
    if (!R) return;
    cancelAnimationFrame(R.f);
    const v = R.vor;
    R = null;
    const e = el();
    e.hidden = true;
    e.innerHTML = '';
    document.body.style.overflow = '';
    v?.isConnected && v.focus?.();
  };
  document.addEventListener('keydown', e => {
    if (!R || $('sheet')?.open) return;
    if (e.key == 'Escape') zu();
    else if (e.key == 'ArrowRight') A.wrn({ dataset: { n: 1 } });
    else if (e.key == 'ArrowLeft') A.wrn({ dataset: { n: -1 } });
    else if (e.key == 'Tab') {
      const l = [...el().querySelectorAll('button')],
        a = l.indexOf(document.activeElement);
      if (e.shiftKey && a <= 0) {
        l.at(-1).focus();
        e.preventDefault();
      } else if (!e.shiftKey && a == l.length - 1) {
        l[0].focus();
        e.preventDefault();
      }
    }
  });
  // Fitness: langsamer und schneller Schnitt der Belastung
  function kurve(y) {
    const a = y + '-01-01',
      e = y + '-12-31' < today() ? y + '-12-31' : today(),
      L = {};
    for (const w of W) L[w.date] = (L[w.date] || 0) + loadOf(w) / 4;
    let f = 0,
      m = 0;
    const o = [];
    for (let d = add(a, -120); d <= e; d = add(d, 1)) {
      const x = L[d] || 0;
      f += (x - f) / 42;
      m += (x - m) / 7;
      if (d >= a) o.push([d, f, m]);
      if (d == add(e, -28)) o.vor = [d, f, m];
    }
    return o;
  }
  return {
    auf,
    zu,
    zeig,
    mal,
    daten,
    typ,
    kurve,
    jahre,
    std,
    SE,
    MN,
    blob: () => R.bl || (R.bl = blob()),
    get R() {
      return R;
    },
    knopf,
  };
})();
P.wpaus = 'M8 5v14M16 5v14';
P.wplay = 'M7 5l12 7-12 7z';
Object.assign(A, {
  jahr(b) {
    return Jahr.auf(b.dataset.y || undefined);
  },
  wrx() {
    Jahr.zu();
  },
  wrn(b) {
    const R = Jahr.R;
    if (!R) return;
    const i = R.i + +b.dataset.n;
    if (i >= R.seiten.length) return Jahr.zu();
    Jahr.zeig(Math.max(0, i));
  },
  wrp() {
    const R = Jahr.R;
    R.pause = !R.pause;
    Jahr.knopf();
  },
  async wrt() {
    const R = Jahr.R;
    R.pause = true;
    Jahr.knopf();
    try {
      const r = await Jahr.blob();
      NAT ? await natTeil(r.file) : await navigator.share({ files: [r.file] });
    } catch (e) {
      if (e.name != 'AbortError' && !/cancel/i.test(e.message || ''))
        say(e.name == 'NotAllowedError' ? 'Tippe bitte noch einmal auf Teilen.' : 'Teilen hat nicht geklappt. Nimm „Sichern“.');
    }
  },
  wrs(b) {
    Jahr.R.pause = true;
    Jahr.knopf();
    return busyB(b, 'Moment …', async () => {
      if (!dl) throw Error('Sichern geht hier gerade nicht.');
      const r = await Jahr.blob();
      await dl.save({ filename: r.file.name, data: r.file });
      NAT || say('Bild gesichert.');
    });
  },
  wrpo(b) {
    return busyB(b, 'Moment …', async () => {
      const r = await Jahr.blob();
      kR = { file: r.file, c: r.c, ty: 'image' };
      Jahr.zu();
      openS('wohin');
    });
  },
  jy(b) {
    ext.jy = b.dataset.v;
    same();
  },
});
const jaK = y => {
  const d = Jahr.daten(y);
  return `<button class="jak" data-act="jahr" data-y="${y}"><b>${y}</b><span><strong>${d.lauf ? 'Dein Jahr bisher' : 'Dein Jahresrückblick'}</strong>${d.tage.size} Trainingstage, ${Math.round(d.std)} Stunden</span>${ic('next')}</button>`;
};
V.jahr = () => {
  // Auch ohne Training in diesem Jahr bleiben die alten Jahre wählbar
  const js = [...new Set([Jahr.std(), ...Jahr.jahre()])].sort().reverse(),
    y = js.includes(ext.jy) ? ext.jy : Jahr.std(),
    d = Jahr.daten(y),
    k = Jahr.kurve(y),
    nj = String(+today().slice(0, 4) + (today().slice(5) >= '12-01' ? 1 : 0)),
    zi = S.goals.filter(g => g.date && g.date >= today()).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!W.length)
    return (
      bk('Dein Jahr', 'ich') +
      `<section class="card"><h2>Noch leer</h2><p>Trag Trainings ein oder hol sie aus deiner bisherigen App, dann siehst du hier dein ganzes Jahr.</p><button class="p" data-sh="add">Training eintragen</button><button data-go="daten">Daten übernehmen</button></section>`
    );
  const L = k.at(-1) || [0, 0, 0],
    v = k.vor || L,
    fr = L[1] - L[2],
    mx = Math.max(1, ...k.map(x => Math.max(x[1], x[2]))),
    X = i => (i / Math.max(1, k.length - 1)) * 320,
    Y = q => 112 - (q / mx) * 104,
    ln = j => k.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(x[j]).toFixed(1)}`).join(''),
    g = d.spl.reduce((a, x) => a + x[1], 0) || 1,
    jetzt = y == today().slice(0, 4),
    tr = L[1] > v[1] * 1.06 ? 'steigt' : L[1] < v[1] * 0.94 ? 'sinkt' : 'hält sich',
    mm = Math.max(...d.mo, 0.1),
    F = ['var(--red)', 'var(--ink)', '#7d8583', '#4a5150', '#b9bdb9', '#5d6361'];
  return (
    bk('Dein Jahr', 'ich') +
    (js.length > 1
      ? `<div class="seg">${js
          .slice(0, 8)
          .map(j => `<button data-act="jy" data-v="${j}" aria-pressed="${j == y}">${j}</button>`)
          .join('')}</div>`
      : '') +
    (d.n > 2 ? jaK(y) : '') +
    `<section class="card"><h2>${jetzt ? `Deine Fitness ${tr}. ${fr > 4 ? 'Du bist frisch.' : fr < -8 ? 'Du bist gerade müde.' : 'Du bist gut im Rhythmus.'}` : `So lief dein ${y}`}</h2><div class="nums">${[
      [de(L[1], 0), 'Fitness'],
      [de(L[2], 0), 'Müdigkeit'],
      [(fr > 0 ? '+' : '') + de(fr, 0), 'Form'],
    ]
      .map(x => stat(x[0], x[1]))
      .join(
        '',
      )}</div><svg class="jkv" viewBox="0 0 320 130" role="img" aria-label="Fitness von ${de(k[0]?.[1] || 0, 0)} auf ${de(L[1], 0)}, Müdigkeit ${de(L[2], 0)}"><path d="${ln(1)}L${X(k.length - 1)} 112L0 112Z" fill="var(--red)" opacity=".22"/><path d="${ln(2)}" fill="none" stroke="var(--mut)" stroke-width="1.2"/><path d="${ln(1)}" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round"/><text x="0" y="128">${nice(k[0]?.[0] || today())}</text><text x="320" y="128" text-anchor="end">${jetzt ? 'heute' : '31. Dez.'}</text></svg><div class="row"><span class="jl"><i style="background:var(--red)"></i>Fitness</span><span class="jl"><i style="background:var(--mut)"></i>Müdigkeit</span></div><details><summary>Was heißt das?</summary><p>Fitness ist dein Trainingsschnitt über etwa sechs Wochen, Müdigkeit der über eine Woche. Die Form ist der Unterschied. Plus heißt ausgeruht, Minus heißt: viel trainiert. Das ist ein Richtwert aus Dauer und Anstrengung.</p></details></section>
 <section class="card"><h2>${d.tage.size} Trainingstage</h2><svg class="jtg" viewBox="0 0 424 70" role="img" aria-label="${d.tage.size} Trainingstage im Jahr ${y}">${(() => {
   let o = '';
   const a = y + '-01-01',
     m0 = mon(a);
   for (let t = a; t.startsWith(y); t = add(t, 1)) {
     const c = Math.floor(diff(m0, t) / 7),
       an = d.tage.has(t);
     o += `<rect x="${c * 8}" y="${wd(t) * 8}" width="6.500" height="6.500" rx="2" fill="${an ? 'var(--red)' : 'var(--soft)'}"/>`;
   }
   return o;
 })()}${Jahr.MN.map((n, i) => (i % 2 ? '' : `<text x="${Math.floor(diff(mon(y + '-01-01'), `${y}-${p2(i + 1)}-01`) / 7) * 8}" y="69">${n}</text>`)).join('')}</svg><div class="nums">${[
   [d.n, 'Trainings'],
   [de(d.std, 0), 'Stunden'],
   d.km >= 1 && [de(d.km, 0), 'Kilometer'],
   d.kg >= 1000 && [de(d.kg / 1000, 1), 'Tonnen'],
   [d.bs, 'Wochen am Stück'],
 ]
   .filter(Boolean)
   .map(x => stat(x[0], x[1]))
   .join('')}</div></section>
 ${
   d.spl.length
     ? `<section class="card"><h2>Deine Mischung</h2><div class="jmx" aria-hidden="true">${d.spl
         .slice(0, 6)
         .map((s, i) => `<i style="flex:${Math.max(0.02, s[1] / g)};background:${F[i]}"></i>`)
         .join('')}</div>${d.spl
         .slice(0, 6)
         .map(
           (s, i) =>
             `<div class="hd"><span class="jl"><i style="background:${F[i]}"></i>${esc(s[0])}</span><b>${Math.round((s[1] / g) * 100)} %</b></div>`,
         )
         .join('')}</section>`
     : ''
 }
 <section class="card"><h2>Stunden pro Monat</h2><div class="fmv j12">${d.mo.map((h, i) => `<div><small>${h >= 0.5 ? Math.round(h) : ''}</small><i style="height:${Math.max(2, (h / mm) * 100)}%" class="${h ? '' : 'l'}"></i><span>${Jahr.MN[i][0]}</span></div>`).join('')}</div></section>
 <section class="card"><div class="hd"><h2>Dein ${nj}</h2><button class="txt" data-sh="goal">Ziel hinzufügen</button></div>${zi.length ? zi.map(q => `<button class="fmg" data-sh="gview" data-id="${q.id}"><span class="hd"><b>${esc(gname(q))}</b><span>${(n => (!n ? 'heute' : n == 1 ? 'morgen' : n < 14 ? n + ' Tage' : Math.round(n / 7) + ' Wo.'))(diff(today(), q.date))}</span></span><div class="pb"><i style="width:${prog(q) * 100}%"></i></div><small>${nice(q.date, 1)}</small></button>`).join('') : '<p class="mut">Noch nichts geplant. Setz dir ein Ziel mit Datum, dann steht es hier.</p>'}</section>`
  );
};
TILES.unshift(['jahr', 'jahr', 'Dein Jahr']);
{
  const s0 = V.statistik;
  V.statistik = () =>
    s0().replace(
      '</h1></div>',
      '</h1></div><button class="pick" data-go="jahr"><b>Dein Jahr</b><span>Fitness, Trainingstage und Jahresrückblick</span></button>',
    );
  const h0 = V.home;
  V.home = () => {
    let h = h0();
    const m = today().slice(5),
      y = Jahr.std();
    if (
      (m < '12-01' && m > '01-31') ||
      W.filter(w => w.date.startsWith(m < '02' ? String(+today().slice(0, 4) - 1) : y)).length < 3
    )
      return h;
    const z = jaK(m < '02' ? String(+today().slice(0, 4) - 1) : y),
      i = h.indexOf('<button class="gpsb"');
    return i < 0 ? h : h.slice(0, i) + z + h.slice(i);
  };
}
