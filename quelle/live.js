// Athletes Place: Sport in ganz Europa. Zwei Wege zum selben Ziel:
// 1. Als eigene Website (an=true) lädt die Karte Straßen und Sportorte live für den Ausschnitt, den man ansieht.
// 2. In Claude sind fremde Server gesperrt. Dort sucht Claude im Web nach den Sportorten eines Ortes.
const kLive = (() => {
  const an = !window.claude && /^https?:$/.test(location.protocol),
    OV = 'https://overpass.private.coffee/api/interpreter',
    CE = [0.1, 0.15];
  let osm = new Map(),
    ok = new Set(),
    busy1 = false,
    warte = 0,
    msg = '',
    fund = (() => {
      const f = LS('ap-fund');
      return Array.isArray(f) ? f : [];
    })(),
    ziel = null;
  // ---- Kartenkacheln der Bundeskarte TopPlusOpen, dunkel umgerechnet
  const T = new Map();
  let want = [],
    akT = 0,
    q1 = 0;
  const kGo0 = () => {
    // Neue Kacheln sammeln: während der Bewegung selten, sonst zügig
    if (!q1)
      q1 = setTimeout(
        () => {
          q1 = 0;
          if (document.hidden || (!trk.auf() && !kSeh)) return;
          if (kP.size || kWurf || L_.fahrt) return kGo0();
          requestAnimationFrame(() => kDraw());
        },
        kP.size || kWurf || L_.fahrt ? 140 : 110,
      );
  };
  // Kacheln nacheinander abdunkeln, höchstens drei je Bild, sonst hakt es beim Nachladen
  const roh = [];
  let rq = 0;
  const dunkel = () => {
    rq = 0;
    for (let n = 0; n < 3 && roh.length; n++) {
      const [t, i] = roh.shift();
      t.c = hell(i);
      t.i = null;
    }
    if (roh.length) rq = requestAnimationFrame(dunkel);
    kGo0();
  };
  function hell(i) {
    const c = mkC(256, 256),
      g = c.getContext('2d');
    g.drawImage(i, 0, 0);
    g.globalCompositeOperation = 'difference';
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = '#c9cecf';
    g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = '#121414';
    g.fillRect(0, 0, 256, 256);
    return c;
  }
  // Höchstens zehn Kacheln gleichzeitig, die Mitte zuerst. Was nicht mehr zu sehen ist, wird nicht mehr geladen
  function pump() {
    while (akT < 10 && want.length) {
      const [k, z, x, y] = want.shift();
      if (T.has(k)) continue;
      const t = { c: null, k };
      T.set(k, t);
      akT++;
      const i = new Image();
      i.crossOrigin = 'anonymous';
      const e = () => {
        akT--;
        pump();
      };
      t.i = i;
      laufend.add(t);
      i.onload = () => {
        if (!laufend.delete(t)) return;
        roh.push([t, i]);
        if (!rq) rq = requestAnimationFrame(dunkel);
        e();
      };
      i.onerror = () => {
        if (!laufend.delete(t)) return;
        setTimeout(() => {
          T.delete(k);
          kGo0();
        }, 6000);
        e();
      };
      i.src = `https://sgx.geodatenzentrum.de/wmts_topplus_open/tile/1.0.0/web_grau/default/WEBMERCATOR/${z}/${y}/${x}.png`;
    }
    if (T.size > 220) {
      let n = T.size - 180;
      for (const k of T.keys()) {
        if (n-- < 1) break;
        if (T.get(k).c) T.delete(k);
      }
    }
  }
  // Was nicht mehr im Bild ist, wird abgebrochen und macht Platz für das, was man jetzt ansieht
  const laufend = new Set();
  function stopp(br) {
    for (const t of laufend)
      if (!br.has(t.k)) {
        laufend.delete(t);
        T.delete(t.k);
        t.i.onload = t.i.onerror = null;
        t.i.src = '';
        t.i = null;
        akT--;
      }
  }
  const W0 = 20037508.34;
  function tiles(g, x0, y1, r) {
    if (!an || K.z < 5.2) return;
    const z = Math.max(5, Math.min(18, Math.round(K.z + (devicePixelRatio > 2.4 ? 0.35 : 0.2)))),
      br = new Set(),
      s = (2 * W0) / 2 ** z,
      a = Math.floor((x0 + W0) / s),
      b = Math.floor((x0 + kW * r + W0) / s),
      c = Math.floor((W0 - y1) / s),
      d = Math.floor((W0 - y1 + kH * r) / s),
      mx = (a + b) / 2,
      my = (c + d) / 2,
      L = [],
      G = [];
    for (let y = c; y <= d; y++)
      for (let x = a; x <= b; x++) {
        const k = z + '/' + y + '/' + x,
          t = br.add(k) && T.get(k),
          X = (x * s - W0 - x0) / r,
          Y = (y1 - (W0 - y * s)) / r,
          B = s / r + 0.6;
        if (t?.c) {
          T.delete(k);
          T.set(k, t);
          g.drawImage(t.c, X, Y, B, B);
          continue;
        }
        for (let u = 1; u < 6 && z - u > 5; u++) {
          const f = 2 ** u,
            p = T.get(z - u + '/' + (y >> u) + '/' + (x >> u));
          if (p?.c) {
            const q = 256 / f;
            g.drawImage(p.c, (x & (f - 1)) * q, (y & (f - 1)) * q, q, q, X, Y, B, B);
            break;
          }
        }
        if (!t) L.push([k, z, x, y, Math.hypot(x - mx, y - my)]);
        if (z > 9) {
          const v = z - 3,
            kx = x >> 3,
            ky = y >> 3,
            kk = v + '/' + ky + '/' + kx;
          br.add(kk);
          if (!T.has(kk) && !G.some(w => w[0] == kk)) G.push([kk, v, kx, ky]);
        }
      }
    if (L_.fahrt) return;
    want = [...G, ...L.sort((a, b) => a[4] - b[4])];
    stopp(br);
    pump();
  }
  // In Claude ohne Straßenkarte: Umgebung mit Entfernungsringen um den gesuchten Ort
  function ringe(g) {
    if (an || K.z < 10.1 || KS.some(s => s[1] >= 10 && K.x > s[2] && K.x < s[4] && K.y > s[3] && K.y < s[5])) return;
    const c = ziel ? [ziel.la, ziel.lo] : [kLa(K.y), kLo(K.x)],
      [x, y] = kPx(...c),
      km = 1000 / kres() / Math.cos(c[0] * rad),
      st = [0.5, 1, 2, 5, 10].find(v => v * km > 62) || 20;
    g.save();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '600 13px Archivo,sans-serif';
    for (let i = 1; i < 9; i++) {
      const R = st * i * km;
      g.beginPath();
      g.arc(x, y, R, 0, 7);
      g.strokeStyle = '#343a39';
      g.lineWidth = 1.2;
      g.stroke();
      const t = de(st * i) + ' km';
      g.fillStyle = '#141615';
      g.fillRect(x - 26, y - R - 9, 52, 18);
      g.fillStyle = '#a4aaa8';
      g.fillText(t, x, y - R);
    }
    if (ziel) {
      g.font = '400 24px Anton,sans-serif';
      g.fillStyle = '#f3f3ee';
      g.fillText(ziel.n.split(',')[0], x, y + st * km * 0.62);
    }
    g.restore();
  }
  // ---- Sportorte aus OpenStreetMap
  const SN = {
      soccer: 'Fußballplatz',
      football: 'Fußballplatz',
      tennis: 'Tennisplatz',
      padel: 'Padelplatz',
      basketball: 'Basketballplatz',
      volleyball: 'Volleyballplatz',
      beachvolleyball: 'Beachvolleyballfeld',
      table_tennis: 'Tischtennisplatte',
      climbing: 'Klettern',
      bouldering: 'Bouldern',
      swimming: 'Schwimmen',
      running: 'Laufbahn',
      athletics: 'Leichtathletikanlage',
      skateboard: 'Skatepark',
      multi: 'Bolzplatz',
      fitness: 'Fitness',
      gymnastics: 'Turnen',
      equestrian: 'Reiten',
      golf: 'Golf',
      surfing: 'Surfen',
      scuba_diving: 'Tauchen',
      sailing: 'Segeln',
      rowing: 'Rudern',
      canoe: 'Kanu',
      kitesurfing: 'Kitesurfen',
      windsurfing: 'Windsurfen',
      cycling: 'Radsport',
      bmx: 'BMX',
      boules: 'Boule',
      yoga: 'Yoga',
      boxing: 'Boxen',
      martial_arts: 'Kampfsport',
      badminton: 'Badminton',
      squash: 'Squash',
      handball: 'Handball',
      rugby: 'Rugby',
      field_hockey: 'Hockeyplatz',
      ice_skating: 'Eislaufen',
      ice_hockey: 'Eishockey',
      skiing: 'Skifahren',
      archery: 'Bogenschießen',
      minigolf: 'Minigolf',
      calisthenics: 'Calisthenics-Park',
    },
    LN = {
      fitness_centre: 'Fitnessstudio',
      sports_centre: 'Sportzentrum',
      sports_hall: 'Sporthalle',
      swimming_pool: 'Schwimmbecken',
      water_park: 'Freizeitbad',
      ice_rink: 'Eisbahn',
      stadium: 'Stadion',
      track: 'Laufbahn',
      pitch: 'Sportplatz',
      fitness_station: 'Fitness im Freien',
      golf_course: 'Golfplatz',
      horse_riding: 'Reitanlage',
      dance: 'Tanzschule',
      swimming_area: 'Badestelle',
      disc_golf_course: 'Discgolf',
      bowling_alley: 'Bowling',
      winter_sports: 'Skigebiet',
      beach: 'Strand',
      club: 'Sportverein',
    };
  function art1(t) {
    const l = t.leisure || '',
      s = (t.sport || '').split(';')[0];
    if (l == 'winter_sports' || /skiing/.test(s)) return 'ski';
    if (l == 'beach') return 'bad';
    if (l == 'fitness_centre') return 'gym';
    if (['swimming_pool', 'water_park', 'swimming_area'].includes(l) || s == 'swimming') return 'bad';
    if (/climb|boulder/.test(s)) return 'klettern';
    if (l == 'ice_rink' || /^ice|curling/.test(s)) return 'eis';
    if (/tennis|padel|squash|badminton|pickle/.test(s) && s != 'table_tennis') return 'tennis';
    if (l == 'track' || /running|athletics/.test(s)) return 'lauf';
    if (l == 'fitness_station' || /calisth|skate|parkour|table_tennis|bmx/.test(s)) return 'outdoor';
    if (/surf|sail|row|canoe|kayak|diving|kite|water_ski/.test(s)) return 'wasser';
    if (l == 'horse_riding' || s == 'equestrian') return 'reiten';
    if (/box|martial|judo|karate|taekwondo|aikido|wrestl|fencing/.test(s)) return 'kampf';
    if (l == 'dance' || /yoga|dance|pilates/.test(s)) return 'tanz';
    if (l == 'sports_hall' || l == 'sports_centre') return 'halle';
    if (l == 'pitch' || l == 'stadium') return 'platz';
    return 'sonst';
  }
  // Zeitangaben aus dem Kartendienst lesbar machen
  const TD = {
      Tu: 'Di',
      We: 'Mi',
      Th: 'Do',
      Su: 'So',
      PH: 'Feiertag',
      SH: 'Ferien',
      off: 'geschlossen',
      closed: 'geschlossen',
      Mar: 'Mär',
      May: 'Mai',
      Oct: 'Okt',
      Dec: 'Dez',
      sunrise: 'Sonnenaufgang',
      sunset: 'Sonnenuntergang',
    },
    zDe = t =>
      t
        .replace(/\b(Tu|We|Th|Su|PH|SH|off|closed|Mar|May|Oct|Dec|sunrise|sunset)\b/g, a => TD[a])
        .replace(/;\s*/g, '; ')
        .replace(/"/g, '');
  const TG = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  // Nur eindeutige Zeiten übernehmen, alles andere bleibt als Text stehen
  function zeiten(o) {
    if (!o) return '';
    o = o
      .replace(/[–—]/g, '-')
      .replace(/\s*-\s*/g, '-')
      .replace(/\s*,\s*/g, ',')
      .replace(/,(?=(?:(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)[-,]?)+[ :]*\d)/g, (m, i, t) => (/\d$/.test(t.slice(0, i)) ? ';' : ','))
      .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su):\s*/g, '$1 ')
      .replace(/\b(PH|SH),|,(PH|SH)\b/g, '')
      .replace(/(\d)\.(\d\d)\b/g, '$1:$2');
    if (/^24\/7;?$/.test(o.trim())) return Array(7).fill('00:00-24:00').join('|');
    const h = Array(7).fill('');
    for (const p of o
      .split(';')
      .map(x => x.trim())
      .filter(Boolean)) {
      if (/^(PH|SH)\b/.test(p)) continue;
      const m = p.match(
        /^((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:[-,](?:Mo|Tu|We|Th|Fr|Sa|Su))*(?:,PH)?)?\s*((?:\d\d?:\d\d-\d\d?:\d\d)(?:\s*,\s*\d\d?:\d\d-\d\d?:\d\d)*|off|closed)$/,
      );
      if (!m) return '';
      const d = new Set();
      for (const x of (m[1] || 'Mo-Su').replace(',PH', '').split(',')) {
        const [a, b] = x.split('-').map(y => TG.indexOf(y));
        if (b == null) d.add(a);
        else
          for (let i = a; ; i = (i + 1) % 7) {
            d.add(i);
            if (i == b) break;
          }
      }
      for (const i of d)
        h[i] = /off|closed/.test(m[2])
          ? ''
          : m[2]
              .replace(/\s/g, '')
              .split(',')
              .map(z =>
                z
                  .split('-')
                  .map(y => y.padStart(5, '0'))
                  .join('-'),
              )
              .join(',');
    }
    return h.some(Boolean) ? h.join('|') : '';
  }
  function aus(e) {
    const t = e.tags || {},
      la = e.lat ?? e.center?.lat,
      lo = e.lon ?? e.center?.lon;
    if (la == null || t.access == 'private' || t.access == 'no') return null;
    const s = (t.sport || '')
        .split(';')
        .map(x => SN[x])
        .filter(Boolean),
      h = zeiten(t.opening_hours),
      ad = [
        [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' '),
        [t['addr:postcode'], t['addr:city']].filter(Boolean).join(' '),
      ]
        .filter(Boolean)
        .join(', ');
    return {
      id: 'o' + e.type[0] + e.id,
      rk: 'spot:o' + e.type[0] + e.id,
      st: 1,
      n: String(nmG(t.name) || (['pitch', ''].includes(t.leisure || '') && s[0]) || LN[t.leisure] || s[0] || 'Sportort').slice(
        0,
        80,
      ),
      k: art1(t),
      la,
      lo,
      ad,
      h,
      p: t.charge || (t.fee == 'no' ? 'Kostenlos' : t.fee == 'yes' ? 'Kostenpflichtig, Preis nicht eingetragen' : ''),
      web: /^https?:/.test(t.website || t['contact:website'] || '') ? t.website || t['contact:website'] : '',
      x: [
        s.length ? 'Sportarten: ' + [...new Set(s)].join(', ') + '.' : '',
        !h && t.opening_hours ? 'Zeiten laut Eintrag: ' + zDe(t.opening_hours) : '',
        { customers: 'Nur für Gäste oder Mitglieder.' }[t.access] || '',
      ]
        .filter(Boolean)
        .join(' '),
      q: 'OpenStreetMap',
      sd: 'live geladen',
    };
  }
  // ---- Eigene Daten: ganz Europa fertig in Kacheln von einem halben Grad neben der Seite (Ordner o)
  const LEI = [
      '',
      'fitness_centre',
      'sports_centre',
      'sports_hall',
      'swimming_pool',
      'water_park',
      'ice_rink',
      'stadium',
      'track',
      'pitch',
      'fitness_station',
      'golf_course',
      'horse_riding',
      'dance',
      'swimming_area',
      'disc_golf_course',
      'bowling_alley',
      'winter_sports',
      'beach',
      'club',
    ],
    zu = new Map();
  let idx = null,
    idxP = null,
    akt = '',
    CE0 = 0.5;
  const index = () =>
    (idxP ??= fetch('o/i.json')
      .then(a => (a.ok ? a.json() : 0))
      .catch(() => 0)
      .then(j => {
        idx = j && j.z ? { ...j, z: new Set(j.z) } : 0;
        if (idx) {
          CE0 = j.g || 0.5;
          idv = new Set(j.v || []);
          if (LS('ap-od') != j.d + j.g) {
            LS('ap-od', j.d + j.g);
            window.caches?.delete('ap-o').catch(() => {});
          }
          kGo0();
        }
        return idx;
      }));
  const ausV = o =>
    aus({
      type: { n: 'node', w: 'way', r: 'relation' }[o[0][0]],
      id: o[0].slice(1),
      lat: o[1],
      lon: o[2],
      tags: {
        leisure: LEI[o[3]] || '',
        sport: o[4] || '',
        name: o[5] || '',
        'addr:street': o[6] || '',
        'addr:city': o[7] || '',
        opening_hours: o[8] || '',
        website: o[9] || '',
        ...(o[10] == '-' ? { fee: 'no' } : o[10] == '+' ? { fee: 'yes' } : { charge: o[10] || '' }),
        access: o[11] ? 'customers' : '',
      },
    });
  // Einträge wie „-“, „?“ oder „yes“ sind keine Namen
  function nmG(n) {
    n = String(n || '')
      .replace(/\s+/g, ' ')
      .trim();
    return /\p{L}/u.test(n) && !/^(yes|no|name|unnamed|unbenannt|unknown|unbekannt|ohne name|n\/?a|sans nom|tbd|test)$/i.test(n)
      ? n
      : '';
  }
  // Diese Orte heißen heute nur noch so
  const HEUTE = {
      Auschwitz: 'Oświęcim',
      Birkenau: 'Brzezinka',
      Litzmannstadt: 'Łódź',
      Gotenhafen: 'Gdynia',
      Leslau: 'Włocławek',
      Zichenau: 'Ciechanów',
      Saybusch: 'Żywiec',
      Welungen: 'Wieluń',
      Theresienstadt: 'Terezín',
    },
    heute = l => {
      for (const e of l) if (HEUTE[e[0]]) e[0] = HEUTE[e[0]];
      return l;
    };
  const nmO = o => {
    const l = LEI[o[3]] || '',
      s = (o[4] || '')
        .split(';')
        .map(x => SN[x])
        .filter(Boolean);
    return String(nmG(o[5]) || (['pitch', ''].includes(l) && s[0]) || LN[l] || s[0] || 'Sportort').slice(0, 80);
  };
  class OO {
    constructor(o) {
      this.r = o;
      this.id = 'o' + o[0];
      this.rk = 'spot:' + this.id;
      this.st = 1;
      this.n = nmO(o);
      this.k = art1({ leisure: LEI[o[3]] || '', sport: o[4] || '' });
      this.la = o[1];
      this.lo = o[2];
    }
    get v() {
      return (this._v ??= ausV(this.r) || {});
    }
    get h() {
      return this.v.h || '';
    }
    get ad() {
      return this.v.ad || '';
    }
    get p() {
      return this.v.p || '';
    }
    get web() {
      return this.v.web || '';
    }
    get x() {
      return this.v.x || '';
    }
    get q() {
      return 'OpenStreetMap';
    }
    get sd() {
      return 'Stand Dezember 2026';
    }
  }
  const ausO = o => new OO(o);
  // Übersicht: jede Stadt und jedes Dorf mit Zahl der Sportorte
  let uM = null,
    uL = 0;
  const vz = new Map();
  let stM = [],
    stK = '';
  function staedte() {
    if (!idx) return [];
    if (!uM && !uL) {
      uL = 1;
      fetch('o/u.json')
        .then(a => a.json())
        .then(j => {
          uM = heute(j);
          stK = '';
          kGo0();
        })
        .catch(() => {
          uL = 0;
        });
    }
    if (K.z < 7.2) return uM || [];
    const r = kres(),
      a0 = Math.floor(kLa(K.y - (kH / 2) * r) / 2),
      a1 = Math.floor(kLa(K.y + (kH / 2) * r) / 2),
      b0 = Math.floor(kLo(K.x - (kW / 2) * r) / 2),
      b1 = Math.floor(kLo(K.x + (kW / 2) * r) / 2),
      k = [];
    for (let a = a0; a <= a1; a++)
      for (let b = b0; b <= b1; b++) {
        const x = a + '_' + b;
        if (!idv.has(x)) continue;
        k.push(x);
        if (!vz.has(x) && !L_.fahrt) {
          vz.set(x, null);
          fetch(`o/v_${x}.json`)
            .then(q => q.json())
            .then(j => {
              vz.set(x, heute(j));
              stK = '';
              kGo0();
            })
            .catch(() => vz.delete(x));
        }
      }
    const kk = k.map(x => x + (vz.get(x) ? 1 : 0)).join();
    if (kk != stK) {
      stK = kk;
      const l = k.flatMap(x => vz.get(x) || []);
      stM = l.length ? l.sort((a, b) => b[3] * [1, 1.6, 3][b[4] - 2] - a[3] * [1, 1.6, 3][a[4] - 2]) : uM || [];
    }
    return stM;
  }
  let idv = new Set();
  const grob = () => an && !!idx && K.z < ZM();
  async function ladeO() {
    const r = kres() * 1.3,
      s = kLa(K.y - (kH / 2) * r),
      n = kLa(K.y + (kH / 2) * r),
      w = kLo(K.x - (kW / 2) * r),
      o = kLo(K.x + (kW / 2) * r),
      k = [];
    for (let a = Math.floor(s / CE0); a <= Math.floor(n / CE0); a++)
      for (let b = Math.floor(w / CE0); b <= Math.floor(o / CE0); b++) if (idx.z.has(a + '_' + b)) k.push(a + '_' + b);
    const f = k.filter(x => !zu.has(x));
    if (f.length) {
      stat1('Sportorte werden geladen …');
      await Promise.all(
        f.map(x =>
          fetch(`o/${x}.json`)
            .then(a => {
              if (!a.ok) throw 0;
              return a.json();
            })
            .then(j => {
              zu.set(x, j);
              if (f.length > 2) zeig(k, s, n, w, o);
            })
            .catch(() => {}),
        ),
      );
      while (zu.size > 40) zu.delete(zu.keys().next().value);
    }
    zeig(k, s, n, w, o);
    stat1(k.length && !k.some(x => zu.has(x)) ? 'Keine Verbindung. Die Sportorte fehlen gerade.' : '');
  }
  function zeig(k, s, n, w, o) {
    const q = [s, n, w, o].map(v => v.toFixed(3)).join() + k.map(x => (zu.has(x) ? 1 : 0)).join('');
    if (q == akt) return;
    akt = q;
    const m = new Map(),
      dop = new Map(),
      gleichN = (a, b) => a == b || (Math.min(a.length, b.length) > 4 && (a.startsWith(b) || b.startsWith(a)));
    for (const x of k)
      for (const e of zu.get(x) || []) {
        if (e[1] < s || e[1] > n || e[2] < w || e[2] > o) continue;
        const id = 'o' + e[0],
          y = osm.get(id) || ausO(e);
        if (nahO.some(z => Math.abs(z.la - y.la) < 0.0011 && Math.abs(z.lo - y.lo) < 0.0017 && z.k == y.k)) continue;
        // Derselbe Ort steht oft mehrfach drin: als Punkt, als Gebäude und in den eigenen Daten
        if (e[5]) {
          const q = (y.q1 ??= nrm(y.n));
          if (
            nahO.some(z => Math.abs(z.la - y.la) < 0.009 && Math.abs(z.lo - y.lo) < 0.014 && z.k == y.k && gleichN(nrm(z.n), q))
          )
            continue;
          const d = (dop.get(q) || []).find(z => Math.abs(z.la - y.la) < 0.0018 && Math.abs(z.lo - y.lo) < 0.0028);
          if (d) {
            if (e.length > d.r.length) {
              m.delete(d.id);
              m.set(id, y);
              dop.get(q).splice(dop.get(q).indexOf(d), 1, y);
            }
            continue;
          }
          dop.has(q) ? dop.get(q).push(y) : dop.set(q, [y]);
        }
        m.set(id, y);
      }
    osm = m;
    ver++;
    cEx = null;
    oM = null;
    kGo0();
    clearTimeout(kLiT);
    kLiT = setTimeout(kListe, 160);
  }
  const nahO = ORTE;
  // Ortsnamen: Dateien nach den ersten drei Buchstaben
  const nrm = s =>
    s
      .toLowerCase()
      .replace(/ß/g, 'ss')
      .replace(/ø/g, 'o')
      .replace(/ł/g, 'l')
      .replace(/đ|ð/g, 'd')
      .replace(/æ/g, 'ae')
      .replace(/œ/g, 'oe')
      .replace(/þ/g, 'th')
      .replace(/ı/g, 'i')
      .normalize('NFKD')
      .replace(/[^a-z0-9]/g, '');
  const lev = (a, b) => {
    let p = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] != b[j - 1]));
      p = c;
    }
    return p[b.length];
  };
  async function findO(t) {
    if (!(await index())) return null;
    const [a, ...z] = t.split(','),
      q = nrm(a),
      zz = nrm(z.join(''));
    if (q.length < 2) return [];
    const la0 = kMe?.p[0] ?? kLa(K.y),
      lo0 = kMe?.p[1] ?? kLo(K.x);
    const u = [
        q,
        nrm(a.replace(/ä/gi, 'ae').replace(/ö/gi, 'oe').replace(/ü/gi, 'ue')),
        nrm(a.replace(/ae/gi, 'a').replace(/oe/gi, 'o').replace(/ue/gi, 'u')),
        nrm(a.replace(/^st\.?\s+/i, 'Sankt ')),
        nrm(a.replace(/^sankt\s+/i, 'St ')),
      ],
      l = [];
    for (const x of new Set(u)) {
      const r = await fetch(`o/p_${x.slice(0, 3)}.json`);
      if (r.ok)
        for (const e of heute(await r.json())) {
          const g = e[6].includes(x),
            v = !g && x.length > 3 && e[6].some(y => y.startsWith(x));
          if (g || (v && e[3] > 2))
            l.push([
              e,
              (g ? 10 : 0) +
                e[3] * 2 -
                Math.min(1.8, Math.hypot(e[1] - la0, e[2] - lo0) * 0.12) +
                (zz && (nrm(e[4]).includes(zz) || nrm(e[5]).includes(zz)) ? 20 : 0),
            ]);
        }
    }
    if (!l.length && q.length > 4) {
      const r = await fetch(`o/p_${q.slice(0, 3)}.json`);
      if (r.ok)
        for (const e of await r.json()) {
          const m = Math.min(...e[6].map(y => (Math.abs(y.length - q.length) > 2 ? 9 : lev(y, q))));
          if (m <= (q.length > 7 ? 2 : 1)) l.push([e, e[3] - m * 4]);
        }
    }
    for (const x of l) x[0][4] = { 'Spanien Kanaren': 'Kanaren', 'Portugal Azoren': 'Azoren' }[x[0][4]] || x[0][4];
    return [...new Map(l.sort((x, y) => y[1] - x[1]).map(x => [x[0][0] + x[0][1], x[0]])).values()].slice(0, 7);
  }
  let treffer = [];
  const hin = e => kFly(kX(e[2]), kY(e[1]), e[3] > 3 ? 12.4 : e[3] > 2 ? 13 : 13.8);
  async function lade() {
    if (an && idx == null) {
      await index();
    }
    if (an && idx) {
      if (K.z < ZM() || !$('km') || busy1) return stat1('');
      busy1 = true;
      try {
        await ladeO();
      } finally {
        busy1 = false;
      }
      const r = kres();
      if (!lade.p || Math.abs(lade.p[0] - K.x) + Math.abs(lade.p[1] - K.y) > r * 40 || Math.abs(lade.p[2] - K.z) > 0.2) {
        lade.p = [K.x, K.y, K.z];
        setTimeout(lade, 150);
      }
      return;
    }
    if (!an || busy1 || K.z < 11.8 || !$('km') || Date.now() < warte) return;
    const r = kres(),
      s = kLa(K.y - (kH / 2) * r),
      n = kLa(K.y + (kH / 2) * r),
      w = kLo(K.x - (kW / 2) * r),
      o = kLo(K.x + (kW / 2) * r),
      mis = [];
    for (let a = Math.floor(s / CE[0]); a <= n / CE[0]; a++)
      for (let b = Math.floor(w / CE[1]); b <= o / CE[1]; b++) if (!ok.has(a + ',' + b)) mis.push([a, b]);
    if (!mis.length) return stat1('');
    const A0 = Math.min(...mis.map(x => x[0])),
      A1 = Math.max(...mis.map(x => x[0])) + 1,
      B0 = Math.min(...mis.map(x => x[1])),
      B1 = Math.max(...mis.map(x => x[1])) + 1,
      bb = [A0 * CE[0], B0 * CE[1], A1 * CE[0], B1 * CE[1]].map(v => v.toFixed(3)).join(',');
    busy1 = true;
    stat1('Sportorte werden geladen …');
    const qy = `[out:json][timeout:25][bbox:${bb}];(nwr[leisure~"^(fitness_centre|sports_centre|sports_hall|water_park|ice_rink|stadium|track|pitch|fitness_station|golf_course|horse_riding|dance|swimming_area|disc_golf_course|bowling_alley)$"][access!~"^(private|no)$"];nwr[leisure=swimming_pool][access~"^(yes|public|permissive|customers)$"];nwr[sport~"climbing|bouldering|surfing|scuba|sailing|rowing|canoe|kitesurfing|windsurfing"][!leisure];);out center tags 3000;`;
    try {
      const c = new AbortController(),
        t = setTimeout(() => c.abort(), 30000),
        a = await fetch(OV, { method: 'POST', body: new URLSearchParams({ data: qy }), signal: c.signal });
      clearTimeout(t);
      if (!a.ok) throw 0;
      const j = await a.json();
      if (j.remark && /error/.test(j.remark)) throw 0;
      for (const e of j.elements || []) {
        const x = aus(e);
        if (x && !ORTE.some(y => dist({ a: y.la * rad, o: y.lo * rad }, { a: x.la * rad, o: x.lo * rad }) < 0.12 && y.k == x.k))
          osm.set(x.id, x);
      }
      for (let a = A0; a < A1; a++) for (let b = B0; b < B1; b++) ok.add(a + ',' + b);
      while (osm.size > 6000) osm.delete(osm.keys().next().value);
      stat1('');
      cEx = null;
      kDraw();
      kListe();
    } catch (e) {
      warte = Date.now() + 15000;
      stat1('Der Kartendienst ist gerade voll. Neuer Versuch in 15 Sekunden.');
      setTimeout(lade, 15200);
    } finally {
      busy1 = false;
    }
    setTimeout(lade, 400);
  }
  const stat1 = t => {
    msg = t;
    const e = $('klm');
    if (e) {
      e.textContent = t || (an && !idx && K.z < ZM() ? 'Zoom näher ran, dann erscheinen alle Sportorte.' : '');
      e.hidden = !e.textContent;
    }
  };
  const ZM = () => (idx ? 10.6 : 11.8);
  let ver = 0;
  let cEx = null,
    cK = '';
  const orte1 = () => {
    const k = Object.keys(COM.spots).filter(i => i.startsWith('s_')).length + '|' + ver + '|' + osm.size + '|' + fund.length;
    if (!cEx || cK != k) {
      cK = k;
      cEx = [...osm.values(), ...fund].map(x =>
        COM.spots['s_' + x.id]
          ? {
              ...(x.v || x),
              ...kClean({ ...(x.v || x), ...COM.spots['s_' + x.id] }),
              la: x.la,
              lo: x.lo,
              id: x.id,
              rk: x.rk,
              st: 1,
            }
          : x,
      );
    }
    return cEx;
  };
  const suche = () =>
    `<form class="ksf" id="ksf"><label for="ks-o" class="vh">Stadt oder Dorf in Europa</label><input id="ks-o" type="search" maxlength="60" autocomplete="off" placeholder="Stadt oder Dorf in Europa" value="${esc(ext.kso || '')}"><button class="p">Suchen</button></form><p class="mut" id="klm" role="status" ${msg ? '' : 'hidden'}>${esc(msg)}</p>${treffer.length > 1 ? `<div class="seg" aria-label="Welcher Ort?">${treffer.map((e, i) => `<button data-act="kwahl" data-i="${i}" aria-pressed="${i == treffer.a}">${esc(e[0])}, ${esc(e[5] && treffer.some(x => x != e && x[4] == e[4] && x[0] == e[0]) ? 'bei ' + e[5] : e[4])}</button>`).join('')}</div>` : ''}${
      ziel && !an
        ? `<div class="row"><b>${esc(ziel.n)}</b>${
            Object.entries(KA)
              .filter(([k]) => !['sonst'].includes(k) && !ziel.k.includes(k))
              .slice(0, 14).length
              ? `<select id="ks-k" aria-label="Art der Sportorte">${opt([['', 'Quer durch alles'], ...Object.entries(KA).map(([k, v]) => [k, v[2]])], '')}</select><button data-act="kmehrs">Mehr davon suchen</button>`
              : ''
          }</div>`
        : ''
    }`;
  const hsh = s => [...lc(s)].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381).toString(36);
  // Suche in Claude: findet Ort und Sportmöglichkeiten im Web. Lage ist geschätzt und so gekennzeichnet
  async function suchC(o, k) {
    if (!sample) throw Error('Die Suche geht nur, wenn du in Claude angemeldet bist.');
    if (!(await sample.limits()).webSearch) throw Error('Die Websuche ist hier gerade nicht verfügbar.');
    stat1(`Claude sucht Sportorte in ${o} …`);
    const have = fund
        .filter(f => f.z == lc(o))
        .map(f => f.n)
        .slice(0, 40),
      r = await sample(
        `Suche im Web nach Orten zum Sporttreiben in "${o}" (Europa) und in der direkten Umgebung bis etwa 10 km. ${k ? `Nur diese Art: ${KA[k][2]}.` : 'Quer durch alles: Fitnessstudios, Schwimmbäder und Badestellen, Sportplätze, Sporthallen, Tennis und Padel, Klettern, Laufbahnen und Laufstrecken, Calisthenics-Parks, Wassersport, Reiten, Kampfsport, Yoga, Skigebiete, Radverleih.'} Auch kleine Vereine und Plätze in Dörfern. ${have.length ? 'Diese kenne ich schon, nenne andere: ' + have.join('; ') + '.' : ''} Nenne nur Orte, die du in der Suche gefunden hast. Antworte nur mit JSON, ohne weiteren Text: {"ort":{"n":"Name, Land","la":Breitengrad,"lo":Längengrad},"liste":[{"n":"Name","k":"${Object.keys(KA).join('|')}","la":Breitengrad oder null,"lo":Längengrad oder null,"ad":"Adresse","h":"Öffnungszeiten kurz oder leer","p":"Preis kurz oder leer","web":"https-Adresse oder leer"}]}. Höchstens 25 Einträge. Preise und Zeiten nur aus der Suche.`,
        { webSearch: true },
      ),
      m = r.text.match(/\{[\s\S]*\}/);
    let j;
    try {
      j = JSON.parse(m[0]);
    } catch (e) {
      throw Error('Dazu kam nichts Brauchbares zurück. Schreib den Ort mit Land, zum Beispiel „Cala Ratjada, Mallorca“.');
    }
    const L = j.ort || {},
      la = +L.la,
      lo = +L.lo;
    if (!(la > 27 && la < 72 && lo > -25 && lo < 46)) throw Error('Diesen Ort finde ich in Europa nicht. Schreib ihn mit Land.');
    const neu = [];
    for (const [i, x] of (j.liste || []).slice(0, 25).entries()) {
      if (!x?.n) continue;
      let a = +x.la,
        b = +x.lo;
      const gut = x.la != null && isFinite(a + b) && dist({ a: a * rad, o: b * rad }, { a: la * rad, o: lo * rad }) < 35;
      if (!gut) {
        const w = i * 2.4,
          d = 0.004 + 0.0011 * i;
        a = la + d * Math.sin(w);
        b = lo + d * 1.5 * Math.cos(w);
      }
      const id = 'c' + hsh(x.n + o);
      if (fund.some(f => f.id == id) || neu.some(f => f.id == id)) continue;
      neu.push({
        ...kClean({
          n: x.n,
          k: x.k,
          la: a,
          lo: b,
          ad: x.ad,
          p: x.p,
          web: x.web,
          x: x.h ? 'Zeiten: ' + String(x.h).slice(0, 200) : '',
          q: 'Websuche von Claude',
        }),
        id,
        rk: 'spot:' + id,
        st: 1,
        ca: 1,
        z: lc(o),
        sd: new Date().toLocaleDateString('de-DE', { month: 'long', year: 'numeric' }),
      });
    }
    fund = [...fund, ...neu].slice(-600);
    LS('ap-fund', fund);
    cEx = null;
    ziel = { n: String(L.n || o).slice(0, 60), o, la, lo, k: [...(ziel?.o == o ? ziel.k : []), k].filter(Boolean) };
    Object.assign(K, { x: kX(lo), y: kY(la), z: neu.length ? 12.4 : 11 });
    stat1('');
    return neu.length;
  }
  async function suchL(o) {
    stat1('Suche …');
    const f = await findO(o).catch(() => null);
    if (f?.length) {
      treffer = f;
      treffer.a = 0;
      hin(f[0]);
      stat1('');
      warte = 0;
      return;
    }
    treffer = [];
    const a = await fetch(
        'https://nominatim.openstreetmap.org/search?' +
          new URLSearchParams({ format: 'jsonv2', limit: 1, 'accept-language': 'de', q: o }),
      ).catch(() => ({})),
      j = a.ok ? await a.json() : [];
    stat1('');
    if (!j[0]) throw Error('Diesen Ort finde ich nicht. Versuch es mit Land dazu.');
    Object.assign(K, { x: kX(+j[0].lon), y: kY(+j[0].lat), z: 13 });
    warte = 0;
  }
  async function los(o, k, b) {
    if (!o) return say('Welche Stadt oder welches Dorf?');
    ext.kso = o;
    b.disabled = true;
    try {
      if (an) await suchL(o);
      else {
        const n = await suchC(o, k);
        say(n ? `${n} Sportorte gefunden. Die Punkte sind ungefähr.` : 'Nichts Neues gefunden.');
      }
      if (an && $('ksw')) {
        kWeg = 1;
        ext.kf = 'alles';
        document.querySelectorAll('[data-n=kf]').forEach(e => e.setAttribute('aria-pressed', e.dataset.v == 'alles'));
        $('ksw').innerHTML = suche();
        if (!treffer.length) kGo();
        $('km')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        return;
      }
      ext.kf = 'alles';
      if (view == 'community' && ext.com == 'karte') {
        same();
        $('km')?.scrollIntoView({ block: 'center' });
      }
      kGo();
    } catch (e) {
      stat1('');
      say(e.message || 'Die Suche hat nicht geklappt.');
    } finally {
      b.disabled = false;
    }
  }
  document.addEventListener('submit', e => {
    if (e.target.id != 'ksf') return;
    e.preventDefault();
    document.activeElement?.blur?.();
    los(G('ks-o'), '', e.target.querySelector('button'));
  });
  const L_ = {
    an,
    grob,
    staedte,
    index,
    fahrt: false,
    get stand() {
      return ver + '|' + fund.length + '|' + osm.size + '|' + Object.keys(COM.spots).length;
    },
    tiles,
    neu: kGo0,
    ringe,
    orte: orte1,
    lade,
    letzt: () => (treffer.length ? treffer[treffer.a || 0][0] : ''),
    suche,
    aus,
    zeiten,
    los,
    waehl(i) {
      treffer.a = +i;
      hin(treffer[i]);
    },
    get idx() {
      return idx;
    },
    get ziel() {
      return ziel;
    },
    get osm() {
      return osm;
    },
  };
  return L_;
})();
A.kmehrs = b => kLive.los(kLive.ziel.o, $('ks-k')?.value || '', b);

A.kwahl = b => {
  document.querySelectorAll('[data-act=kwahl]').forEach(x => x.setAttribute('aria-pressed', x == b));
  kLive.waehl(b.dataset.i);
};
