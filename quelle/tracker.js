// Athletes Place: Live-Tracker. Startet mit jeder Sportart draußen, zeichnet per GPS auf der Karte mit und wertet am Ende aus
const trk = (() => {
  const RAUS = [
      'Laufen',
      'Radfahren',
      'Trailrunning',
      'Walking',
      'Wandern',
      'Mountainbike',
      'Handbike',
      'Rollstuhlsport',
      'Ski alpin',
      'Snowboard',
      'Langlauf',
      'Inlineskaten',
      'Eislaufen',
      'Skateboard',
      'Rudern',
      'Kanu',
      'Stand-up-Paddling',
      'Surfen',
      'Segeln',
      'Reiten',
      'Golf',
      'Triathlon',
      'Anderes',
    ],
    FUSS = ['Laufen', 'Trailrunning', 'Walking', 'Wandern', 'Golf'],
    PIST = ['Ski alpin', 'Snowboard'],
    MAXV = {
      Laufen: 40,
      Trailrunning: 40,
      Walking: 15,
      Wandern: 20,
      Golf: 20,
      'Ski alpin': 140,
      Snowboard: 130,
      Radfahren: 110,
      Mountainbike: 100,
      Langlauf: 70,
      Rudern: 35,
      Kanu: 35,
      'Stand-up-Paddling': 30,
    };
  const fuss = s => FUSS.includes(s),
    pist = s => PIST.includes(s),
    D = (a, b) => dist({ a: a[0] * rad, o: a[1] * rad }, { a: b[0] * rad, o: b[1] * rad }),
    tempo = (km, s) => (km > 0.02 ? hms(s / km) : '–');
  let R = null,
    wid = null,
    wl = null,
    el = null,
    iv = 0;
  const jetzt = () => (R ? Math.max(0, ((R.pause || Date.now()) - R.t0 - R.off) / 1e3) : 0);
  // Punkt übernehmen: ungenaue und unmögliche Sprünge fallen raus. p = [Breite, Länge, Sekunde, Höhe oder null, Bruch]
  function punkt(c, nun = Date.now()) {
    if (!R) return;
    R.me = [c.latitude, c.longitude];
    R.ac = c.accuracy;
    R.ok = nun;
    const t = (nun - R.t0 - R.off) / 1e3,
      l = R.p.at(-1);
    if (!R.pause && c.accuracy <= 45) {
      const n = [
        +c.latitude.toFixed(6),
        +c.longitude.toFixed(6),
        +t.toFixed(1),
        c.altitude != null && isFinite(c.altitude) && (c.altitudeAccuracy ?? 0) < 40 ? +c.altitude.toFixed(1) : null,
        R.br ? 1 : 0,
        nun,
      ];
      if (!l) {
        R.p.push(n);
        R.br = 0;
      } else {
        const d = D(l, n) * 1000,
          dt = n[2] - l[2];
        if (dt > 0 && (R.br || d >= Math.max(8, Math.min(16, c.accuracy * 0.6)) || (dt > 20 && d > 2))) {
          if (R.br || (d / dt) * 3.6 <= (MAXV[R.sport] || 120)) {
            if (!R.br) R.km += d / 1000;
            R.p.push(n);
            R.br = 0;
            R.aus = 0;
            if (R.p.length % 8 == 0) merk();
            km();
          } else if (++R.aus > 4) {
            n[4] = 1;
            R.p.push(n);
            R.aus = 0;
          }
        }
      }
    }
    const h = R.p.slice(-14),
      a = h.find(x => h.at(-1)[2] - x[2] <= 15);
    R.v = h.length > 1 && t - h.at(-1)[2] < 12 && a != h.at(-1) ? (weg(h.slice(h.indexOf(a))) / (h.at(-1)[2] - a[2])) * 3600 : 0;
    if (!R.weg) {
      K.x = kX(c.longitude);
      K.y = kY(c.latitude);
      if (K.z < 14 || !R.zo) {
        K.z = pist(R.sport) ? 14.5 : 16;
        R.zo = 1;
      }
    }
    if (auf()) {
      kGo();
      mal();
    }
  }
  const weg = p => {
    let s = 0;
    for (let i = 1; i < p.length; i++) if (!p[i][4]) s += D(p[i - 1], p[i]);
    return s;
  };
  const merk = () => LS('ap-trk', { ...R, me: 0 });
  function km() {
    const k = Math.floor(R.km);
    if (k > (R.lk || 0)) {
      const t = jetzt(),
        s = t - (R.lt || 0);
      R.lk = k;
      R.lt = t;
      navigator.vibrate?.([80, 60, 80]);
      if (LS('ap-tts')) {
        try {
          const m = x => {
            x = Math.round(x);
            const h = Math.floor(x / 3600),
              n = Math.floor((x % 3600) / 60);
            return (h ? h + ' Stunden ' : '') + n + ' Minuten ' + (x % 60);
          };
          const u = new SpeechSynthesisUtterance(
            fuss(R.sport)
              ? `Kilometer ${k}. ${m(s)}. Gesamt ${m(t)}.`
              : `Kilometer ${k}. Schnitt ${de((R.km / t) * 3600, 1)} Kilometer pro Stunde.`,
          );
          u.lang = 'de-DE';
          speechSynthesis.speak(u);
        } catch (e) {}
      }
    }
  }
  // ---------- Auswertung einer Aufzeichnung, rein rechnerisch
  function werte(p, sport) {
    const n = p.length;
    if (n < 3) return null;
    const c = [0];
    for (let i = 1; i < n; i++) c.push(c[i - 1] + (p[i][4] ? 0 : D(p[i - 1], p[i])));
    const km = c.at(-1),
      T = p.at(-1)[2] - p[0][2],
      thr = fuss(sport) ? 1 : 2.5,
      mx = MAXV[sport] || 120;
    let mov = 0,
      luecke = 0;
    for (let i = 1; i < n; i++) {
      const dt = p[i][2] - p[i - 1][2];
      if (p[i][4]) continue;
      if (((c[i] - c[i - 1]) / dt) * 3600 > thr) mov += dt;
      if (dt > 60) luecke++;
    }
    // Tempo über 10 Sekunden geglättet
    const v = [];
    let j = 0;
    for (let i = 0; i < n; i++) {
      while (p[i][2] - p[j][2] > 12) j++;
      let a = j;
      for (let q = i; q > j; q--)
        if (p[q][4]) {
          a = q;
          break;
        }
      const dt = p[i][2] - p[a][2];
      v.push(dt >= 6 ? Math.min(mx, ((c[i] - c[a]) / dt) * 3600) : v.at(-1) || 0);
    }
    const vs = [...v].sort((a, b) => a - b),
      vmax = vs[Math.max(0, Math.floor(vs.length * 0.997) - 1)] || 0;
    // Höhe: Median über 5, dann geglättet. Auf und ab zählen erst ab 5 m, weil GPS-Höhe schwankt
    let up = 0,
      dn = 0,
      al = null,
      ab = null;
    if (p.filter(x => x[3] != null).length > n * 0.6) {
      let l = p.find(x => x[3] != null)[3];
      const r = p.map(x => (l = x[3] ?? l)),
        md = r.map(
          (_, i) =>
            [...r.slice(Math.max(0, i - 2), i + 3)].sort((a, b) => a - b)[
              Math.floor((Math.min(n, i + 3) - Math.max(0, i - 2)) >> 1)
            ],
        );
      let e = md[0];
      al = md.map(x => +(e += (x - e) * 0.35).toFixed(1));
      let b = al[0];
      for (const x of al) {
        if (x - b >= 5) {
          up += x - b;
          b = x;
        } else if (b - x >= 5) {
          dn += b - x;
          b = x;
        }
      }
      if (pist(sport)) {
        const L = [];
        let ri = 0,
          hi = 0,
          lo = 0;
        for (let i = 1; i < n; i++) {
          if (ri >= 0) {
            if (al[i] > al[hi]) hi = i;
            if (al[hi] - al[i] >= 20) {
              ri = -1;
              lo = i;
            }
          }
          if (ri < 0) {
            if (al[i] < al[lo]) lo = i;
            if (al[i] - al[lo] >= 20 || i == n - 1) {
              if (al[hi] - al[lo] >= 30) L.push([hi, lo]);
              ri = 1;
              hi = i;
            }
          }
        }
        ab = L.map(([a, b]) => ({
          km: +(c[b] - c[a]).toFixed(2),
          hm: Math.round(al[a] - al[b]),
          sec: Math.round(p[b][2] - p[a][2]),
          v: +Math.max(...v.slice(a, b + 1)).toFixed(1),
        }));
      }
    }
    const bei = k => {
        let i = c.findIndex(x => x >= k);
        if (i < 1) return p[0][2];
        const f = (k - c[i - 1]) / (c[i] - c[i - 1] || 1);
        return p[i - 1][2] + (p[i][2] - p[i - 1][2]) * f;
      },
      hB = k =>
        al
          ? al[
              Math.max(
                0,
                c.findIndex(x => x >= k),
              )
            ]
          : 0,
      spl = [];
    if (!pist(sport)) {
      const st1 = km > 60 ? 5 : 1;
      for (let k = st1; k <= km + 1e-9; k += st1)
        spl.push([k, Math.round(bei(k) - bei(k - st1)), al ? Math.round(hB(k) - hB(k - st1)) : 0]);
      const re = km % st1;
      if (re > 0.1)
        spl.push([
          +km.toFixed(2),
          Math.round(((p.at(-1)[2] - bei(km - re)) / re) * st1),
          al ? Math.round(al.at(-1) - hB(km - re)) : 0,
        ]);
    }
    const best = {};
    if (!pist(sport))
      for (const z of kmL(sport).sort((a, b) => a - b)) {
        if (km < z) break;
        let i = 0,
          b = 1e9;
        for (let j = 1; j < n; j++) {
          while (c[j] - c[i + 1] >= z) i++;
          if (c[j] - c[i] >= z) b = Math.min(b, ((p[j][2] - p[i][2]) * z) / (c[j] - c[i]));
        }
        if (b < 1e9) best[z] = Math.round(b);
      }
    const q = Math.max(1, Math.ceil(n / 320)),
      ix = [...Array(n).keys()].filter(i => i % q == 0 || i == n - 1 || p[i][4]);
    return {
      km: +km.toFixed(3),
      sec: Math.round(T),
      mov: Math.round(Math.min(T, mov)),
      vmax: +vmax.toFixed(1),
      up: Math.round(up),
      dn: Math.round(dn),
      hoch: al ? Math.round(Math.max(...al)) : null,
      spl: spl.slice(0, 120),
      best,
      ab,
      luecke,
      h: km > 0.2 ? Math.round(bei(km / 2)) : 0,
      p: ix.map(i => [
        p[i][0],
        p[i][1],
        Math.round(p[i][2]),
        al ? Math.round(al[i]) : null,
        Math.round(v[i] * 10) / 10,
        +c[i].toFixed(3),
      ]),
    };
  }
  // Klartext zur Einheit
  function urteil(w) {
    const t = w.tr,
      o = [],
      s = sportOf(w);
    if (!t) return o;
    if (t.ab?.length) {
      const b = t.ab.reduce((a, x) => (x.hm > a.hm ? x : a));
      o.push(
        `${t.ab.length} ${t.ab.length == 1 ? 'Abfahrt' : 'Abfahrten'} mit ${de(
          t.ab.reduce((a, x) => a + x.hm, 0),
          0,
        )} Tiefenmetern. Die längste ging ${b.hm} m runter, in der Spitze ${de(b.v, 0)} km/h.`,
      );
    } else if (t.km >= 2 && t.h) {
      const a = t.h / (t.km / 2),
        b = (t.sec - t.h) / (t.km / 2),
        d = ((a - b) / a) * 100;
      o.push(
        Math.abs(d) < 2
          ? 'Sehr gleichmäßig: beide Hälften fast gleich schnell.'
          : d > 0
            ? `Stark eingeteilt: Die zweite Hälfte war ${de(d, 0)} % schneller.`
            : `Die zweite Hälfte war ${de(-d, 0)} % langsamer. Geh den Anfang ruhiger an${t.up > t.km * 15 ? ', auch wenn hier die Höhenmeter mitspielen' : ''}.`,
      );
    }
    const st1 = t.sec - t.mov;
    if (st1 > 120 && st1 > t.sec * 0.08 && !t.ab)
      o.push(`${Math.round(st1 / 60)} Minuten standest du. In Bewegung waren es ${hms(t.mov)}.`);
    const l = W.filter(x => x.id != w.id && sportOf(x) == s && x.km > 0.5 && x.sec && x.date <= w.date).slice(-8);
    if (!t.ab && l.length > 2 && t.km > 1) {
      const a = l.reduce((q, x) => q + x.sec, 0) / l.reduce((q, x) => q + x.km, 0),
        d = ((a - w.sec / w.km) / a) * 100;
      if (Math.abs(d) >= 2)
        o.push(`${de(Math.abs(d), 0)} % ${d > 0 ? 'schneller' : 'ruhiger'} als dein Schnitt der letzten ${l.length} Einheiten.`);
    }
    for (const z in t.best) {
      const a = W.filter(x => x.id != w.id && sportOf(x) == s && x.tr?.best?.[z]).map(x => x.tr.best[z]);
      if (a.length && t.best[z] < Math.min(...a)) {
        o.push(`Neue Bestzeit über ${de(+z)} km: ${hms(t.best[z])}.`);
      }
    }
    if (t.luecke)
      o.push(`Es gab ${t.luecke == 1 ? 'eine Lücke' : t.luecke + ' Lücken'} im GPS. Dort zählt nur die gerade Linie.`);
    return o;
  }
  // ---------- Bildschirm
  function bau() {
    if (el) return;
    el = document.createElement('dialog');
    el.id = 'trk';
    el.setAttribute('aria-label', 'Live-Aufzeichnung');
    document.body.append(el);
    el.addEventListener('cancel', e => {
      e.preventDefault();
      klein();
    });
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-t]');
      if (b) F[b.dataset.t](b);
    });
    const pi = document.createElement('button');
    pi.id = 'tpill';
    pi.hidden = true;
    pi.onclick = () => zeig();
    document.body.append(pi);
  }
  // Taschenmodus: schwarz und gesperrt, der Bildschirm bleibt aber an. Nur so läuft das GPS im Browser weiter
  let ta = null;
  function tasche() {
    if (ta || !R) return;
    wach();
    ta = document.createElement('dialog');
    ta.id = 'tasch';
    ta.innerHTML = `<div class="tai"><b id="ta-z"></b><span id="ta-k"></span></div><div class="tau"><i></i><span>Zum Entsperren gedrückt halten</span></div>`;
    document.body.append(ta);
    ta.showModal();
    // Zurück-Taste: erst ein Hinweis, beim zweiten Mal entsperrt. Erzwingt der Browser das Schließen, wird trotzdem aufgeräumt
    let zr = 0;
    ta.addEventListener('cancel', e => {
      e.preventDefault();
      if (Date.now() - zr < 4000) return zu();
      zr = Date.now();
      say('Zum Entsperren gedrückt halten oder noch einmal zurück.');
    });
    ta.addEventListener('close', () => zu());
    ta.addEventListener('contextmenu', e => e.preventDefault());
    const z = () => {
        if (!R || !ta) return zu();
        const e = $('ta-z');
        e.textContent = hms(jetzt());
        $('ta-k').textContent = R.km > 0.01 ? de(R.km, 2) + ' km' : '';
        e.parentElement.style.transform = `translate(${Math.sin(Date.now() / 9e4) * 30}px,${Math.cos(Date.now() / 7e4) * 60}px)`;
      },
      i1 = setInterval(z, 1000);
    let t = 0;
    const ab = () => {
        clearTimeout(t);
        ta?.classList.remove('an');
      },
      zu = () => {
        clearInterval(i1);
        clearTimeout(t);
        ta?.close();
        ta?.remove();
        ta = null;
      };
    ta.addEventListener('pointerdown', e => {
      if (!e.isPrimary) return ab();
      ta.classList.add('an');
      t = setTimeout(zu, 1300);
    });
    for (const k of ['pointerup', 'pointercancel', 'pointerleave']) ta.addEventListener(k, ab);
    z();
    document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  }
  const auf = () => !!(R && el?.open);
  function ui() {
    const p = R.pause;
    el.innerHTML = `<div class="tk"><canvas id="tm" aria-label="Karte mit deiner Strecke"></canvas><div class="tk1"><button class="ico gl" data-t="klein" aria-label="Verkleinern, Aufzeichnung läuft weiter">${ic('down')}</button><b>${esc(R.title)}</b><button class="ico gl" data-t="ton" aria-pressed="${!!LS('ap-tts')}" aria-label="Ansage bei jedem Kilometer">${ic('ton')}</button></div><button class="ico gl tk2" data-t="mitte" aria-label="Auf mich zentrieren">${ic('ziel')}</button><p id="t-m" role="status" data-t="hilfe"></p><p class="kc">© GeoBasis-DE / <a href="https://www.bkg.bund.de" target="_blank" rel="noopener">BKG</a> (${today().slice(0, 4)}), CC BY 4.0 und dl-de/by-2-0, Farben verändert</p></div><div class="tp">${R.ziel ? `<p class="mut">${esc(R.ziel)}</p>` : ''}<div class="tz"><b id="t-z">0:00</b><b id="t-k">0,00<small> km</small></b></div><div class="tw" id="t-w"></div>${NAT ? '<p class="mut">Du kannst das Handy sperren. Die App zeichnet weiter auf.</p>' : p ? '' : '<button class="ttb" data-t="tasche">Taschenmodus: Bildschirm schwarz, GPS läuft</button>'}<div class="tb">${p ? `<button class="p" data-t="pause">Weiter</button><button class="ro" data-t="ende">Beenden</button>` : `<button class="p" data-t="pause">${ic('pause')}Pause</button>`}</div>${R.km < 0.05 && !p ? '<button class="txt" data-t="innen" id="t-in">Drinnen oder schon vorbei? Selbst eintragen</button>' : ''}${p && R.km < 0.2 ? '<button class="txt" data-t="weg">Verwerfen</button>' : ''}</div>`;
    if (!P.pause) P.pause = 'M8 4v16M16 4v16';
    kInit('tm');
    mal();
    kGo();
  }
  function mal() {
    if (!R) return;
    const pi = $('tpill'),
      t = jetzt();
    if (!auf()) {
      pi.hidden = false;
      pi.innerHTML = `<i></i>${esc(R.title)}, ${hms(t)}${R.km > 0.01 ? `, ${de(R.km, 2)} km` : ''}`;
      return;
    }
    pi.hidden = true;
    const z = $('t-z');
    if (!z) return;
    z.textContent = hms(t);
    $('t-k').innerHTML = `${de(R.km, 2)}<small> km</small>`;
    if (R.km > 0.05 && $('t-in')) $('t-in').hidden = true;
    const f = fuss(R.sport),
      n = R.p.length;
    if (n % 5 == 0 || !R.ze || (pist(R.sport) && Date.now() - R.zt > 5000)) {
      R.ze = werte(R.p, R.sport);
      R.zt = Date.now();
    }
    const e = R.ze,
      c = [];
    if (pist(R.sport))
      c.push(
        [de(R.v || 0, 0), 'km/h jetzt'],
        [de(e?.vmax || 0, 0), 'km/h Spitze'],
        [e?.ab?.length || 0, 'Abfahrten'],
        [e?.dn || 0, 'm runter'],
      );
    else if (f)
      c.push(
        [R.v > 1 ? hms(3600 / R.v) : '–', 'pro km jetzt'],
        [tempo(R.km, t), 'pro km im Schnitt'],
        [e?.up || 0, 'Höhenmeter'],
        [R.lk ? hms(R.lt / R.lk) : '–', 'letzte volle km'],
      );
    else
      c.push(
        [de(R.v || 0, 1), 'km/h jetzt'],
        [de(t > 20 ? (R.km / t) * 3600 : 0, 1), 'km/h im Schnitt'],
        [de(e?.vmax || 0, 1), 'km/h Spitze'],
        [e?.up || 0, 'Höhenmeter'],
      );
    if (f && e?.spl?.length > 1) c[3] = [hms(e.spl.filter(x => x[0] % 1 == 0).at(-1)?.[1] || 0), 'letzter km'];
    else if (f && !ohneZ()) c[3] = [kcal(t), 'kcal, geschätzt'];
    $('t-w').innerHTML = c.map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
    const m = $('t-m'),
      s = R.aus1
        ? R.aus1
        : R.pause
          ? 'Pausiert'
          : !R.ok
            ? 'Suche GPS …'
            : Date.now() - R.ok > 25000
              ? 'GPS-Signal weg. Die Zeit läuft weiter.'
              : R.ac > 45
                ? `GPS noch ungenau (${Math.round(R.ac)} m).`
                : '';
    m.textContent = s;
    m.hidden = !s;
  }
  const kcal = t => Math.round((SPO(R.sport)[5] * bw() * t) / 3600);
  function gps() {
    R.aus1 = '';
    const nein = () => {
      if (R)
        R.aus1 = window.claude
          ? 'Claude gibt Seiten keinen Zugriff auf GPS. Die Zeit läuft, die Strecke trägst du am Ende ein.'
          : 'Kein Standort. Tippe hier, dann zeige ich dir, wie er angeht. Die Zeit läuft schon.';
      mal();
    };
    if (NAT) {
      wid = natGps(R.title, punkt, e => {
        if (e.code == 'NOT_AUTHORIZED') nein();
      });
      return;
    }
    if (!navigator.geolocation) return nein();
    wid = navigator.geolocation.watchPosition(
      p => punkt(p.coords),
      e => {
        if (e.code == 1) nein();
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 30000 },
    );
  }
  const wach = () =>
    navigator.wakeLock
      ?.request('screen')
      .then(l => (wl = l))
      .catch(() => {});
  function start(o) {
    bau();
    R = {
      type: o.type,
      sport: o.sport || 'Laufen',
      title: o.title || o.sport,
      plan: o.plan || '',
      ziel: o.plan ? zielT(o) : '',
      t0: Date.now(),
      off: 0,
      pause: 0,
      p: [],
      km: 0,
      v: 0,
      aus: 0,
      lk: 0,
      lt: 0,
    };
    closeS();
    gps();
    wach();
    zeig();
    clearInterval(iv);
    iv = setInterval(mal, 1000);
    if (!window.claude)
      say(NAT ? 'Los geht’s. Du kannst das Handy sperren.' : 'Los geht’s. Für die Hosentasche gibt es den Taschenmodus.');
  }
  const zielT = o => {
    const s = planned(today()).find(x => x.orig == o.plan);
    return s ? [s.km ? de(s.km) + ' km' : s.est ? s.est + ' Min.' : '', s.paceT || ''].filter(Boolean).join(', ') : '';
  };
  let K0 = null;
  function zeig() {
    K0 ??= { ...K };
    R.weg = 0;
    if (!el.open) el.showModal();
    ui();
  }
  function klein() {
    el.close();
    if (K0) Object.assign(K, K0);
    K0 = null;
    mal();
    kDraw();
  }
  const gpsWeg = () => {
    if (wid != null) NAT ? natAus(wid) : navigator.geolocation?.clearWatch(wid);
    wid = null;
  };
  function aus() {
    gpsWeg();
    wl?.release?.().catch(() => {});
    wl = null;
    clearInterval(iv);
    try {
      localStorage.removeItem('ap-trk');
    } catch (e) {}
    R = null;
    if (el.open) el.close();
    $('tpill').hidden = true;
    if (K0) Object.assign(K, K0);
    K0 = null;
  }
  const gpxT = (p, t0) =>
    `<gpx xmlns="http://www.topografix.com/GPX/1/1"><trk><trkseg>${p.map(x => `<trkpt lat="${x[0]}" lon="${x[1]}"><time>${new Date(x[5] || t0 + x[2] * 1e3).toISOString()}</time></trkpt>`).join('')}</trkseg></trk></gpx>`;
  const F = {
    klein,
    mitte() {
      R.weg = 0;
      if (R.me) {
        K.x = kX(R.me[1]);
        K.y = kY(R.me[0]);
        kGo();
      }
    },
    ton(b) {
      LS('ap-tts', LS('ap-tts') ? 0 : 1);
      b.setAttribute('aria-pressed', !!LS('ap-tts'));
      say(LS('ap-tts') ? 'Ansage bei jedem Kilometer an.' : 'Ansage aus.');
    },
    tasche() {
      tasche();
    },
    hilfe() {
      klein();
      openS('gpsno');
    },
    pause() {
      if (R.pause) {
        R.off += Date.now() - R.pause;
        R.pause = 0;
        R.br = 1;
        if (wid == null) gps();
        wach();
      } else R.pause = Date.now();
      merk();
      ui();
    },
    weg(b) {
      if (!b.dataset.s) {
        b.dataset.s = 1;
        b.textContent = 'Wirklich verwerfen?';
        return;
      }
      aus();
      same();
    },
    innen() {
      const o = { type: R.type, sport: R.sport, title: R.title, plan: R.plan, nach: 1, date: key(new Date(R.t0)) };
      aus();
      newL(o);
    },
    ende() {
      const r = R,
        sec = Math.round(jetzt()),
        e = werte(r.p, r.sport);
      if (!e || e.km < 0.05) {
        const o = {
          type: r.type,
          sport: r.sport,
          title: r.title,
          plan: r.plan,
          nach: 1,
          date: key(new Date(r.t0)),
          dur: sec < 3600 ? '0:' + hms(sec).padStart(5, '0') : hms(sec),
          t0: 0,
        };
        aus();
        newL(o);
        return say('Die Zeit steht schon drin. Trag noch die Kilometer ein.');
      }
      let g = 'Live per GPS aufgezeichnet.',
        bad = false;
      e.ro = [];
      if (['run', 'bike'].includes(r.type))
        try {
          const f = gpx(gpxT(r.p, r.t0), r.type);
          bad = !!f.bad;
          if (f.text) g = f.text;
          if (!bad)
            for (const [i, x] of Object.entries(COM.routes))
              if (x.type == r.type && Array.isArray(x.pts) && x.pts.length > 3) {
                const s = match(x, f);
                if (s) e.ro.push([i, s]);
              }
        } catch (x) {}
      const alt = L;
      L = {
        id: 'w' + uid(),
        // Der Tag, an dem es losging, auch wenn es nach Mitternacht endet
        date: key(new Date(r.t0)),
        type: r.type,
        sport: r.sport,
        title: r.title,
        plan: r.plan,
        ex: [],
        km: de(e.km, 2).replace(/\./g, ''),
        dur: hms(sec).split(':').length == 3 ? hms(sec) : '0:' + hms(sec).padStart(5, '0'),
        gps: g,
        gpsBad: bad,
        t0: 0,
        tr: e,
      };
      aus();
      A.savelog();
      if (L) return;
      L = alt || null;
      keep();
    },
  };
  addEventListener('pagehide', () => R && merk());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (R) R.hid = Date.now();
      return;
    }
    if (R && !R.pause) {
      wach();
      if (NAT) return mal();
      const s = (Date.now() - (R.hid || Date.now())) / 1e3;
      if (s > 25 && R.p.length)
        say(
          `Das Handy war ${s < 90 ? Math.round(s) + ' Sekunden' : Math.round(s / 60) + ' Minuten'} aus. In der Zeit gab es kein GPS, dort zählt die gerade Linie.`,
        );
      if (wid != null && s > 25) {
        navigator.geolocation.clearWatch(wid);
        wid = null;
        gps();
      }
    }
  });
  // Nach einem Absturz oder Neuladen weitermachen
  function zurueck() {
    let r = LS('ap-trk');
    if (!r?.t0 || Date.now() - r.t0 > 18 * 3600e3 || r.p?.length < 5) {
      return;
    }
    bau();
    R = { ...r, pause: r.pause || r.ok || Date.now(), ze: null };
    clearInterval(iv);
    iv = setInterval(mal, 1000);
    zeig();
    say('Deine Aufzeichnung ist noch da.');
  }
  // Karte einer fertigen Strecke zeichnen: Farbe zeigt das Tempo
  function karte(c) {
    const w = c.dataset.w == 'alle' ? null : W.find(x => x.id == c.dataset.w),
      K1 = { ...K },
      w0 = kW,
      h0 = kH;
    kW = c.clientWidth;
    kH = c.clientHeight;
    if (!kW || !kH) return;
    try {
      if (w) {
        const p = w.tr.p,
          pts = p.flatMap(x => [x[0], x[1]]),
          v = p
            .map(x => x[4])
            .filter(x => x > 1)
            .sort((a, b) => a - b),
          a = v[Math.floor(v.length * 0.1)] || 0,
          b = v[Math.floor(v.length * 0.9)] || 1;
        kFit(pts);
        kO = {
          c,
          k: 'spur',
          pts,
          farb: p.slice(1).map(x => {
            const f = Math.max(0, Math.min(1, (x[4] - a) / (b - a || 1)));
            return `hsl(345 100% ${34 + f * 42}%)`;
          }),
        };
      } else {
        const l = W.filter(x => x.tr?.p?.length > 3),
          m = l.map(x => x.tr.p.flatMap(y => [y[0], y[1]])),
          z = m.at(-1);
        const n = m.filter(y => D(y, z) < 40);
        kFit(n.flat());
        kO = { c, k: 'spur', mehr: n };
      }
      kDraw();
    } finally {
      kO = null;
      Object.assign(K, K1);
      kW = w0;
      kH = h0;
    }
  }
  function init() {
    for (const c of document.querySelectorAll('canvas[data-w]:not([data-on])')) {
      c.dataset.on = 1;
      for (const t of [0, 500, 1600, 4000]) setTimeout(() => c.isConnected && karte(c), t);
    }
  }
  return {
    auf,
    km: () => ({ k: 'spur', pts: R.p.flatMap(x => [x[0], x[1]]), me: R.me }),
    frei: () => {
      if (R) R.weg = 1;
    },
    start,
    punkt,
    werte,
    urteil,
    init,
    zurueck,
    fuss,
    pist,
    RAUS,
    F,
    get R() {
      return R;
    },
  };
})();
// Einstieg: jede Sportart draußen startet sofort im Tracker
function trkGo(o) {
  if (!trk.RAUS.includes(o.sport) || (o.date && o.date != today())) return false;
  if (trk.R) {
    say('Es läuft schon eine Aufzeichnung.');
    trk.start && $('tpill')?.click();
    return true;
  }
  trk.start(o);
  return true;
}
// Linie über die Strecke: Tempo oder Höhe
const trL = (w, i, name, ein, inv) => {
  const p = w.tr.p.filter(x => x[i] != null),
    km = w.tr.km || 1;
  if (p.length < 8) return '';
  let v = p.map(x => (inv ? (x[4] > 1.5 ? Math.min(60 / x[4], 20) : null) : x[i]));
  const g = v.map((_, j) => {
      const a = v.slice(Math.max(0, j - 3), j + 4).filter(x => x != null);
      return a.length ? a.reduce((q, x) => q + x, 0) / a.length : null;
    }),
    k = g.filter(x => x != null);
  if (k.length < 8) return '';
  const s = [...k].sort((a, b) => a - b),
    lo = s[Math.floor(s.length * 0.02)],
    hi = s[Math.floor(s.length * 0.98)],
    sp = hi - lo || 1,
    X = x => ((x[5] / km) * 300).toFixed(1),
    Y = y => {
      let f = cap((y - lo) / sp, 0, 1);
      if (inv) f = 1 - f;
      return (84 - f * 76).toFixed(1);
    },
    pt = p.map((x, j) => (g[j] == null ? null : X(x) + ',' + Y(g[j]))).filter(Boolean),
    F1 = y => (inv ? hms(y * 60) : de(y, i == 4 ? 1 : 0));
  return `<section class="card"><div class="hd"><h2>${name}</h2><span class="mut">${F1(inv ? hi : lo)} bis ${F1(inv ? lo : hi)} ${ein}</span></div><svg class="trl" viewBox="0 0 300 92" preserveAspectRatio="none" role="img" aria-label="${name} über die Strecke, ${F1(lo)} bis ${F1(hi)} ${ein}"><path d="M0,92 L${pt.join(' L')} L300,92Z" fill="var(--red)" opacity=".18"/><path d="M${pt.join(' L')}" fill="none" stroke="var(--red)" stroke-width="2.500" vector-effect="non-scaling-stroke"/></svg><div class="hd mut"><span>0 km</span><span>${de(km, 1)} km</span></div></section>`;
};
function trAus(w) {
  const t = w.tr,
    s = sportOf(w),
    f = trk.fuss(s),
    pi = trk.pist(s),
    u = trk.urteil(w),
    mn = Math.min(...t.spl.map(x => x[1])),
    mxs = Math.max(...t.spl.map(x => x[1])),
    st1 = t.spl[0]?.[0] == 5 ? 5 : 1;
  return `<section class="trh"><canvas data-w="${esc(w.id)}" role="img" aria-label="Karte deiner Strecke. Hell heißt schnell"></canvas><p class="kc">© GeoBasis-DE / <a href="https://www.bkg.bund.de" target="_blank" rel="noopener">BKG</a> (${today().slice(0, 4)}), CC BY 4.0 und dl-de/by-2-0, Farben verändert. Hell heißt schnell.</p></section>
 <section class="card"><div class="nums">${stat(de(t.km, 2), 'Kilometer')}${stat(hms(w.sec), 'Zeit')}${pi ? stat(t.ab?.length || 0, 'Abfahrten') + stat(de(t.ab?.reduce((a, x) => a + x.hm, 0) || t.dn, 0), 'Tiefenmeter') : f ? stat(hms(w.sec / w.km), 'pro km') : stat(de(t.mov ? (t.km / t.mov) * 3600 : 0, 1), 'km/h in Bewegung')}${f ? '' : stat(de(t.vmax, 1), 'km/h Spitze')}${pi || !t.p.some(x => x[3] != null) ? '' : stat(t.up, 'Höhenmeter')}${t.sec - t.mov > 60 ? stat(hms(t.mov), 'in Bewegung') : ''}${ohneZ() ? '' : stat('ca. ' + kcalOf(w), 'kcal')}</div>${u.map(x => `<p>${esc(x)}</p>`).join('')}<div class="tog" role="group" aria-label="Wie anstrengend war es?">${[
   [3, 'Leicht'],
   [5, 'Mittel'],
   [8, 'Hart'],
   [10, 'Maximal'],
 ]
   .map(x => `<button data-act="trrpe" data-id="${esc(w.id)}" data-v="${x[0]}" aria-pressed="${w.rpe == x[0]}">${x[1]}</button>`)
   .join('')}</div></section>
 ${(t.ro || [])
   .filter(x => COM.routes[x[0]])
   .map(([i, q]) => {
     const e = COM.efforts[me()]?.t?.[i]?.sec;
     return `<section class="card"><b>${esc(COM.routes[i].name)}</b><p>Diese Route steckt in deiner Strecke: ${hms(q)}.</p>${e && e <= q ? `<p class="mut">Deine Bestzeit bleibt ${hms(e)}.</p>` : `<button data-act="trro" data-id="${esc(i)}" data-v="${q}">In die Rangliste eintragen</button>`}</section>`;
   })
   .join('')}
 ${t.ab?.length ? `<section class="card"><h2>Abfahrten</h2>${t.ab.map((x, i) => `<div class="it"><span class="rk">${i + 1}</span><div><b>${x.hm} m runter</b><span class="mut">${de(x.km, 1)} km in ${hms(x.sec)}</span></div><b>${de(x.v, 0)} km/h</b></div>`).join('')}</section>` : ''}
 ${pi ? trL(w, 4, 'Geschwindigkeit', 'km/h') : f ? trL(w, 4, 'Tempo', 'pro km', 1) : trL(w, 4, 'Geschwindigkeit', 'km/h')}${trL(w, 3, 'Höhe', 'm')}
 ${t.spl.length > 1 ? `<section class="card"><h2>${st1 == 5 ? 'Alle 5 Kilometer' : 'Kilometer für Kilometer'}</h2><div class="spl">${t.spl.map(x => `<div><span>${de(x[0], x[0] % 1 ? 2 : 0)}</span><i style="width:${(45 + (55 * (mxs - x[1])) / (mxs - mn || 1)).toFixed(0)}%" class="${x[1] == mn ? 'on' : ''}"><b>${f ? hms(x[1] / st1) : de((st1 / x[1]) * 3600, 1) + ' km/h'}</b></i><span class="mut">${x[2] > 0 ? '+' : ''}${x[2]} m</span></div>`).join('')}</div></section>` : ''}
 ${
   Object.keys(t.best).length
     ? `<section class="card"><h2>Schnellste Abschnitte</h2><div class="nums">${Object.entries(t.best)
         .map(([k, v]) => stat(hms(v), de(+k) + ' km'))
         .join('')}</div></section>`
     : ''
 }
 <section class="card"><h2>Claude schaut drauf</h2><p class="mut">Einschätzung zu dieser Einheit und was als Nächstes sinnvoll ist. An Claude gehen nur Werte, nicht deine Strecke.</p><button data-act="trai" data-id="${esc(w.id)}">Auswerten lassen</button><div id="tr-ai" style="white-space:pre-line">${esc(t.ai || '')}</div></section><button data-act="trweg" data-id="${esc(w.id)}">Als Route auf die Karte</button>`;
}
Object.assign(A, {
  trrpe(b) {
    const w = W.find(x => x.id == b.dataset.id);
    if (!w) return;
    const { id, ...o } = w;
    if (put(id, { ...o, rpe: +b.dataset.v })) {
      bump();
      same();
    }
  },
  trro(b) {
    say(effort(b.dataset.id, +b.dataset.v) || 'Eintragen hat nicht geklappt.');
    same();
  },
  trai(b) {
    const w = W.find(x => x.id == b.dataset.id);
    return busyB(b, 'Claude rechnet …', async () => {
      if (!sample) throw Error('Das geht nur, wenn du in Claude angemeldet bist.');
      const t = w.tr,
        r = await sample(
          `Du bist Trainer. Werte diese Einheit aus, höchstens 6 kurze Sätze auf Deutsch, du-Form, ohne Markdown: was gut war, was auffällt, was als Nächstes sinnvoll ist. Keine Diagnosen, nichts erfinden. Sport: ${sportOf(w)}, ${t.km} km in ${hms(w.sec)}, in Bewegung ${hms(t.mov)}, Spitze ${t.vmax} km/h, hoch ${t.up} m, runter ${t.dn} m, Anstrengung ${w.rpe || 'nicht angegeben'} von 10. Abschnitte (km, Sekunden, Höhe): ${JSON.stringify(t.spl.slice(0, 45))}. Abfahrten: ${JSON.stringify((t.ab || []).slice(0, 30))}. Bisherige Einheiten: ${
            W.filter(x => sportOf(x) == sportOf(w) && x.id != w.id)
              .slice(-8)
              .map(x => `${x.date}: ${x.km} km in ${hms(x.sec || 0)}`)
              .join('; ') || 'keine'
          }. Kontext: ${ctx()}`,
        ),
        e = $('tr-ai');
      if (!e) return;
      box(e, r.text);
      const { id, ...o } = W.find(x => x.id == w.id);
      put(id, { ...o, tr: { ...o.tr, ai: r.text.slice(0, 1500) } });
    });
  },
  trweg(b) {
    const w = W.find(x => x.id == b.dataset.id);
    if (!w) return;
    const t0 = dt(w.date).getTime() + 36e5 * 12;
    kM = {
      k: 'gps',
      pts: w.tr.p.flatMap(x => [x[0], x[1]]),
      ts: w.tr.p.map(x => t0 + x[2] * 1e3),
      t0,
      off: 0,
      pause: t0 + w.sec * 1e3,
      ty: w.type == 'bike' || /rad|bike/i.test(sportOf(w)) ? 'bike' : 'run',
      fertig: 1,
    };
    openS('rspeich');
  },
});
