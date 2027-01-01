// Athletes Place: Ranglisten für jede Sportart.
// Disziplin: Schlüssel|Name|Art|Grenze|Quelle. Arten: z Zeit (weniger ist besser), s gehaltene Zeit, kg, km, hm, m Meter, cm, n Anzahl:Einheit, l Anzahl, weniger ist besser, g Klettergrad
// Grenze: etwas jenseits des Weltrekords, fängt Tippfehler ab. Quelle: D Distanz in km, T Gesamtzeit über diese Distanz, L längste Strecke, H Höhenmeter, M Feld aus dem Eintrag, X Übung, J Summe im Jahr, leer nur von Hand
const RLG = (() => {
  const R = {},
    lk = 'lk|Längste Strecke|km|',
    hm = 'hm|Meiste Höhenmeter|hm|25000|H',
    B = {
      Krafttraining:
        'bench|Bankdrücken|kg|520|X bench;squat|Kniebeuge|kg|600|X squat;dead|Kreuzheben|kg|530|X dead;drei|Dreikampf gesamt|kg|1400|S bench squat dead;press|Schulterdrücken|kg|250|X press;pull|Klimmzug mit Zusatzgewicht|kg|160|X pull;dip|Dip mit Zusatzgewicht|kg|200|X dip;rpull|Klimmzüge am Stück|n:Klimmzüge|250|R pull;rpush|Liegestütze am Stück|n:Liegestütze|11000|R push;plank|Plank|s|36000|R plank',
      Laufen:
        'z1|1 km|z|126|D 1;z3|3 km|z|430|D 3;z5|5 km|z|740|D 5;z10|10 km|z|1540|D 10;z15|15 km|z|2400|D 15;z21|Halbmarathon|z|3300|D 21.0975;z42|Marathon|z|6900|D 42.195;z50|Ultra 50 km|z|9000|D 50;z100|Ultra 100 km|z|20700|D 100;z161|Ultra 100 Meilen|z|37200|D 160.934;h24|24-Stunden-Lauf|km|330|;by|Backyard Ultra|n:Runden|140|;' +
        lk +
        '700|L;' +
        hm,
      Trailrunning:
        'z10|10 km|z|1540|D 10;z21|Halbmarathon|z|3300|D 21.0975;z42|Marathon|z|6900|D 42.195;z50|Ultra 50 km|z|9000|D 50;z100|Ultra 100 km|z|20700|D 100;z161|Ultra 100 Meilen|z|37200|D 160.934;' +
        lk +
        '700|L;' +
        hm,
      Walking:
        'z5|5 km|z|1050|D 5;z10|10 km|z|2200|D 10;z21|Halbmarathon|z|4800|D 21.0975;z42|Marathon|z|10500|D 42.195;' +
        lk +
        '250|L',
      Wandern: 'z50|50 km Marsch|z|9000|D 50;z100|100 km Marsch|z|20700|D 100;' + lk + '250|L;' + hm,
      Radfahren:
        'z10|10 km|z|530|D 10;z20|20 km|z|1080|D 20;z40|40 km|z|2280|D 40;z100|100 km|z|6000|D 100;z180|180 km|z|11800|D 180;z200|200 km|z|13400|D 200;z300|300 km|z|20500|D 300;' +
        lk +
        '1300|L;' +
        hm,
      Mountainbike: 'z20|20 km|z|1900|D 20;z50|50 km|z|5400|D 50;z100|100 km|z|11500|D 100;' + lk + '700|L;' + hm,
      Handbike: 'z10|10 km|z|750|D 10;z21|Halbmarathon|z|1650|D 21.0975;z42|Marathon|z|3250|D 42.195;' + lk + '700|L',
      Rollstuhlsport:
        'z5|5 km|z|490|D 5;z10|10 km|z|990|D 10;z21|Halbmarathon|z|2250|D 21.0975;z42|Marathon|z|4500|D 42.195;' + lk + '400|L',
      Spinning: 'watt|Watt im Schnitt|n:Watt|600|M watt',
      Triathlon:
        'sp|Sprintdistanz|z|2850|T 25.75;ol|Olympische Distanz|z|5650|T 51.5;mi|Mitteldistanz|z|11600|T 113;la|Langdistanz|z|25200|T 226',
      Schwimmen:
        'z50|50 m|z|19|D .05;z100|100 m|z|44|D .1;z200|200 m|z|98|D .2;z400|400 m|z|210|D .4;z800|800 m|z|440|D .8;z1500|1.500 m|z|850|D 1.5;br100|100 m Brust|z|54|;ru100|100 m Rücken|z|50|;sm100|100 m Schmetterling|z|47|;la200|200 m Lagen|z|108|;z5000|5 km Freiwasser|z|3000|D 5;z10000|10 km Freiwasser|z|6100|D 10;' +
        lk +
        '250|L',
      Rudern:
        'z500|500 m|z|68|D .5;z1000|1.000 m|z|150|D 1;z2000|2.000 m|z|315|D 2;z5000|5.000 m|z|860|D 5;z10000|10.000 m|z|1800|D 10;z21|Halbmarathon|z|3900|D 21.0975;' +
        lk +
        '400|L',
      Kanu:
        'z200|200 m|z|28|D .2;z500|500 m|z|84|D .5;z1000|1.000 m|z|170|D 1;z5000|5 km|z|1050|D 5;z10000|10 km|z|2200|D 10;' +
        lk +
        '450|L',
      'Stand-up-Paddling': 'z5000|5 km|z|1400|D 5;z10000|10 km|z|2900|D 10;' + lk + '250|L',
      Langlauf:
        'z5|5 km|z|600|D 5;z10|10 km|z|1200|D 10;z15|15 km|z|1850|D 15;z30|30 km|z|3800|D 30;z50|50 km|z|6400|D 50;' +
        lk +
        '500|L;' +
        hm,
      Eislaufen:
        'z500|500 m|z|32.5|D .5;z1000|1.000 m|z|64|D 1;z1500|1.500 m|z|98|D 1.5;z3000|3.000 m|z|208|D 3;z5000|5.000 m|z|350|D 5;z10000|10.000 m|z|730|D 10;' +
        lk +
        '300|L',
      Inlineskaten:
        'z5|5 km|z|380|D 5;z10|10 km|z|780|D 10;z21|Halbmarathon|z|1700|D 21.0975;z42|Marathon|z|3200|D 42.195;' + lk + '550|L',
      Skateboard: 'oll|Höchster Ollie|cm|130|',
      'Ski alpin':
        'abf|Abfahrten an einem Tag|n:Abfahrten|250|A n;tm|Tiefenmeter an einem Tag|hm|110000|A s;gr|Längste Abfahrt|hm|4000|A m',
      Snowboard:
        'abf|Abfahrten an einem Tag|n:Abfahrten|250|A n;tm|Tiefenmeter an einem Tag|hm|110000|A s;gr|Längste Abfahrt|hm|4000|A m',
      Leichtathletik:
        'l60|60 m|z|6.2|;l100|100 m|z|9.4|;l200|200 m|z|18.9|;l400|400 m|z|42.5|;l800|800 m|z|99|;l1500|1.500 m|z|204|;l3000|3.000 m|z|430|;l5000|5.000 m|z|740|;l10000|10.000 m|z|1540|;h100|100 m Hürden|z|11.9|;h110|110 m Hürden|z|12.5|;h400|400 m Hürden|z|45|;hoch|Hochsprung|m|2.5|;weit|Weitsprung|m|9.1|;drei|Dreisprung|m|18.6|;stab|Stabhochsprung|m|6.6|;kug|Kugelstoßen|m|24|;dis|Diskuswurf|m|79|;spe|Speerwurf|m|100|;ham|Hammerwurf|m|88|;zehn|Zehnkampf|n:Punkte|9400|;sieb|Siebenkampf|n:Punkte|7400|',
      Hyrox: 'ein|Einzel|z|3000|M zeit 60;dop|Doppel|z|2600|;sta|Staffel|z|2400|',
      CrossFit: 'fran|Fran|z|100|;grace|Grace|z|48|;hel|Helen|z|370|;murph|Murph|z|1850|;cin|Cindy|n:Runden|45|',
      Calisthenics:
        'rpull|Klimmzüge am Stück|n:Klimmzüge|250|R pull;rmu|Muscle-ups am Stück|n:Muscle-ups|70|R mu;rdip|Dips am Stück|n:Dips|600|R dip;rpush|Liegestütze am Stück|n:Liegestütze|11000|R push;plank|Plank|s|36000|R plank;hand|Handstand an der Wand|s|7200|R hold;hfrei|Handstand frei|s|3600|;lsit|L-Sit|s|900|R lsit;fl|Front Lever|s|200|;pl|Planche|s|120|',
      Gewichtheben: 'rei|Reißen|kg|230|M rei;sto|Stoßen|kg|272|M sto;zwei|Zweikampf|kg|500|S rei sto',
      Klettern: 'grad|Schwerste Route|g|9c|G;rt|Routen in einer Einheit|n:Routen|300|M rt',
      Bouldern: 'grad|Schwerster Boulder|g|9a+|G;rt|Boulder in einer Einheit|n:Boulder|400|M rt',
      Golf: 'g18|Runde über 18 Löcher|l:Schläge|55|O 18;g9|Runde über 9 Löcher|l:Schläge|25|O 9;hcp|Handicap|l:|-12|',
      Bogenschießen: 'ri|Meiste Ringe|n:Ringe|1440|M ri',
      Seilspringen: 'spr|Sprünge am Stück|n:Sprünge|35000|M spr',
      Surfen: 'we|Wellen in einer Einheit|n:Wellen|200|M we',
    };
  for (const s of ['Fußball', 'Handball', 'Hockey'])
    B[s] = 'js|Siege|n:Siege||J sieg;jt|Tore|n:Tore||J tore;jv|Vorlagen|n:Vorlagen||J vor';
  for (const s of ['Basketball', 'American Football', 'Rugby'])
    B[s] = 'js|Siege|n:Siege||J sieg;jt|Punkte|n:Punkte||J tore;jv|Vorlagen|n:Vorlagen||J vor';
  for (const s of [
    'Volleyball',
    'Tennis',
    'Badminton',
    'Tischtennis',
    'Squash',
    'Padel',
    'Boxen',
    'Kickboxen',
    'Judo',
    'Brazilian Jiu-Jitsu',
    'Karate',
    'Ringen',
    'Fechten',
  ])
    B[s] = 'js|Siege|n:Siege||J sieg';
  // Dabeibleiben zählt in jeder Sportart. Reha ist kein Wettbewerb.
  for (const x of SPORT) {
    if (x[0] == 'Physiotherapie') continue;
    const s = x[0];
    R[s] = (
      (B[s] ? B[s] + ';' : '') +
      (x[2] ? 'wk|Kilometer diese Woche|km||W;jk|Kilometer im Jahr|km||J km;' : '') +
      `jn|${s == 'Tauchen' ? 'Tauchgänge' : 'Einheiten'} im Jahr|n:${s == 'Tauchen' ? 'Tauchgänge' : 'Einheiten'}||J n;jh|Stunden im Jahr|n:Std.||J std;wo|Wochen in Folge|n:Wochen||F`
    )
      .split(';')
      .map(l => {
        const [k, n, a, li, q = ''] = l.split('|'),
          [art, ein = ''] = a.split(':'),
          [Q, ...p] = q.split(' ');
        return { k, n: /^j[stv]$/.test(k) ? n + ' im Jahr' : n, a: art, e: ein, li: art == 'g' ? li : li ? +li : null, Q, p };
      });
  }
  return R;
})();
const slg = s =>
    s
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z]/g, ''),
  rlF = (s, k) => (RLG[s] || []).find(x => x.k == k),
  wen = d => 'zl'.includes(d.a),
  dau = d => /^[JWF]$/.test(d.Q),
  kmL = s => (RLG[s] || []).filter(d => d.Q == 'D').map(d => +d.p[0]);
// ---------- Klettergrade, französisch und Fontainebleau. V-Grade werden umgerechnet
const GRK = [
    '4a',
    '4b',
    '4c',
    '5a',
    '5b',
    '5c',
    ...[6, 7, 8, 9].flatMap(n => ['a', 'a+', 'b', 'b+', 'c', 'c+'].map(x => n + x)),
  ].slice(0, -1),
  GRB = ['3', '4', '4+', '5', '5+', ...[6, 7, 8].flatMap(n => ['A', 'A+', 'B', 'B+', 'C', 'C+'].map(x => n + x)), '9A', '9A+'],
  GRV = ['4', '5', '5+', '6A', '6B', '6C', '7A', '7A+', '7B', '7C', '7C+', '8A', '8A+', '8B', '8B+', '8C', '8C+', '9A'],
  // Ungefähre Entsprechung in der UIAA-Skala, die in Deutschland an vielen Felsen steht
  UIAA = {
    '4a': '4',
    '4b': '4+',
    '4c': '5-',
    '5a': '5',
    '5b': '5+',
    '5c': '6-/6',
    '6a': '6+',
    '6a+': '7-',
    '6b': '7',
    '6b+': '7+',
    '6c': '7+/8-',
    '6c+': '8-',
    '7a': '8',
    '7a+': '8+',
    '7b': '8+/9-',
    '7b+': '9-',
    '7c': '9',
    '7c+': '9+',
    '8a': '10-',
    '8b': '10',
    '8b+': '10+',
    '8c': '11-',
    '9a': '11',
  },
  grL = s => (s == 'Bouldern' ? GRB : GRK);
const grI = (s, t) => {
  t = String(t || '').trim();
  const v = /^v(\d+)$/i.exec(t);
  if (v && s == 'Bouldern') t = GRV[+v[1]] || '';
  return grL(s).findIndex(x => x.toLowerCase() == t.toLowerCase());
};
// ---------- Werte aus dem Tagebuch: {w Wert, s Prüfung, d Datum}
function autoB(s, l = W) {
  const o = {},
    y = today().slice(0, 4),
    wo = mon(today()),
    ws = l.filter(w => sportOf(w) == s),
    ks = s == 'Calisthenics' ? l.filter(w => w.ex?.length) : ws,
    jw = ws.filter(w => w.date.slice(0, 4) == y);
  const nimm = (d, v, w, f = '') => {
    if (v == null || !isFinite(v) || (d.a == 'g' ? v < 0 : d.k != 'hcp' && v <= 0)) return;
    if (d.li != null && d.a != 'g' && (wen(d) ? v < d.li : v > d.li)) return;
    const a = o[d.k];
    if (!a || (wen(d) ? v < a.w : v > a.w) || (v == a.w && f && !a.s)) o[d.k] = { w: v, s: f, d: w?.date || today(), id: w?.id };
  };
  for (const d of RLG[s] || []) {
    const [p, p2] = d.p;
    if (d.Q == 'D' || d.Q == 'T')
      for (const w of ws) {
        if (w.gpsBad || !w.sec) continue;
        const D = +p,
          f = w.tr ? 'GPS geprüft' : w.gps ? 'GPS geprüft' : '';
        if (d.Q == 'D') {
          if (w.tr?.best?.[D]) nimm(d, w.tr.best[D], w, f);
          if (w.km >= D * 0.998 && w.km < D * 1.1) nimm(d, Math.round((w.sec / w.km) * D), w, f);
        } else if (Math.abs(w.km / D - 1) < 0.04) nimm(d, w.sec, w, f);
      }
    else if (d.Q == 'L')
      for (const w of ws) w.gpsBad || nimm(d, Math.round((w.km || 0) * 10) / 10, w, w.gps || w.tr ? 'GPS geprüft' : '');
    else if (d.Q == 'H')
      for (const w of ws) w.gpsBad || nimm(d, Math.round(w.tr?.up || num(w.m?.hm)), w, w.tr?.up ? 'GPS geprüft' : '');
    else if (d.Q == 'A')
      for (const w of ws) {
        const a = w.tr?.ab;
        nimm(
          d,
          p == 'n'
            ? a?.length || num(w.m?.abf)
            : p == 's'
              ? a?.reduce((q, x) => q + x.hm, 0) || num(w.m?.hm)
              : Math.max(0, ...(a || []).map(x => x.hm)),
          w,
          a?.length ? 'GPS geprüft' : '',
        );
      }
    else if (d.Q == 'M') for (const w of ws) nimm(d, num(w.m?.[p]) * (+p2 || 1), w);
    else if (d.Q == 'O') for (const w of ws) num(w.m?.loch) == +p && nimm(d, num(w.m?.sch), w);
    else if (d.Q == 'G') for (const w of ws) w.m?.grad && nimm(d, grI(s, w.m.grad), w);
    else if (d.Q == 'X')
      for (const w of ks)
        for (const e of w.ex || []) if (e.id == p) for (const x of e.sets) if (num(x.reps)) nimm(d, num(x.kg), w);
    if (d.Q == 'R')
      for (const w of ks) for (const e of w.ex || []) if (e.id == p) for (const x of e.sets) nimm(d, num(x.reps), w);
    if (d.Q == 'W')
      nimm(d, Math.round(ws.filter(w => w.date >= wo).reduce((a, w) => a + (w.gpsBad ? 0 : w.km || 0), 0) * 10) / 10);
    if (d.Q == 'J')
      nimm(
        d,
        p == 'n'
          ? jw.length
          : p == 'km'
            ? Math.round(jw.reduce((a, w) => a + (w.gpsBad ? 0 : w.km || 0), 0))
            : p == 'std'
              ? Math.round(jw.reduce((a, w) => a + (w.sec || 0), 0) / 3600)
              : p == 'sieg'
                ? jw.filter(w => w.m?.res == 's').length
                : jw.reduce((a, w) => a + num(w.m?.[p]), 0),
      );
    if (d.Q == 'F') {
      const m = new Set(ws.map(w => mon(w.date)));
      let k = m.has(wo) ? wo : add(wo, -7),
        n = 0;
      while (m.has(k)) {
        n++;
        k = add(k, -7);
      }
      nimm(d, n);
    }
  }
  if (s == 'Krafttraining')
    for (const k of LIFT) {
      const c = C.filter(c => c.ex == k && o[k] && c.kg >= o[k].w && /^(Clean|Unclean)/.test(c.res)).map(c => c.res);
      if (c.length) o[k].s = c.includes('Clean') ? 'Technik geprüft' : 'Im Video geprüft, Technik unsauber';
    }
  return o;
}
// Tagebuch und selbst Eingetragenes zusammen
function meinB(s, l) {
  const o = autoB(s, l),
    h = S.best?.[slg(s)] || {};
  for (const d of RLG[s] || []) {
    const x = h[d.k],
      a = o[d.k];
    if (x && (!a || (wen(d) ? x.w < a.w : x.w > a.w))) o[d.k] = { w: x.w, s: 'Selbst eingetragen', d: x.d, o: x.o || '', h: 1 };
  }
  for (const d of RLG[s] || [])
    if (d.Q == 'S') {
      const t = d.p.map(k => o[k]?.w),
        v = t.every(Boolean) ? t.reduce((a, b) => a + b, 0) : 0;
      if (v && !(o[d.k]?.w >= v))
        o[d.k] = {
          w: Math.round(v * 10) / 10,
          s: d.p.every(k => /^Technik/.test(o[k].s)) ? 'Technik geprüft' : '',
          d: d.p
            .map(k => o[k].d)
            .sort()
            .at(-1),
        };
    }
  return o;
}
const mySp = () =>
  [
    ...new Set([...S.sports, ...W.map(sportOf), ...Object.keys(S.best || {}).map(k => Object.keys(RLG).find(s => slg(s) == k))]),
  ].filter(s => RLG[s]);
// Kompakt fürs öffentliche Profil: d.<Sportart>.<Disziplin> = [Wert, Prüfung, Wettkampf]
const mySt0 = myStats;
myStats = () => {
  const d = {};
  for (const s of mySp()) {
    const b = meinB(s),
      o = {};
    for (const k in b) o[k] = [b[k].w, b[k].s, b[k].o || ''];
    if (Object.keys(o).length) d[slg(s)] = o;
  }
  return { ...mySt0(), d, dj: today().slice(0, 4) };
};
function rV(p, s, k) {
  const d = rlF(s, k),
    x = p?.d?.[slg(s)]?.[k];
  if (!d) return null;
  if (
    (d.Q == 'J' && p.dj != today().slice(0, 4)) ||
    ((d.Q == 'W' || d.Q == 'F') && p.week?.m != mon(today()) && !(d.Q == 'F' && p.week?.m == add(mon(today()), -7)))
  )
    return null;
  if (Array.isArray(x)) return { v: +x[0], s: String(x[1] || ''), o: String(x[2] || '') };
  const r = s == 'Laufen' ? p?.runs?.['r' + k.slice(1)] : null,
    l = s == 'Krafttraining' ? p?.lifts?.[k] : null;
  return r ? { v: r.sec, s: r.s || '', o: '' } : l ? { v: l.kg, s: l.s || '', o: '' } : null;
}
const zF = v =>
    v < 3600 && v % 1
      ? v < 60
        ? de(v, 2) + ' s'
        : Math.floor(v / 60) +
          ':' +
          p2(Math.floor(v % 60)) +
          ',' +
          String(Math.round((v % 1) * 100))
            .padStart(2, '0')
            .replace(/0$/, '')
      : v < 60
        ? de(v) + ' s'
        : hms(v),
  rF = (s, d, v) =>
    d.a == 'z'
      ? zF(v)
      : d.a == 's'
        ? v < 60
          ? de(v, 0) + ' s'
          : hms(v)
        : d.a == 'g'
          ? grL(s)[v] || '?'
          : d.a == 'hm'
            ? de(v, 0) + ' m'
            : d.a == 'm'
              ? Number(v).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m'
              : 'nl'.includes(d.a)
                ? de(v) +
                  (d.e
                    ? ' ' +
                      (v == 1
                        ? {
                            Einheiten: 'Einheit',
                            Siege: 'Sieg',
                            Tore: 'Tor',
                            Wochen: 'Woche',
                            Runden: 'Runde',
                            Punkte: 'Punkt',
                            Vorlagen: 'Vorlage',
                            Abfahrten: 'Abfahrt',
                            Tauchgänge: 'Tauchgang',
                            Routen: 'Route',
                            Wellen: 'Welle',
                          }[d.e] || d.e
                        : d.e)
                    : '')
                : de(v) + ' ' + d.a;
const gepr = s => /^(GPS|Technik geprüft|Im Video|Clean|Unclean)/.test(s);
const inR = (u, p, lvl) => {
  const r = S.region || {},
    q = p.region || {};
  return lvl == 'freunde'
    ? u == me() || S.follow.includes(u)
    : lvl == 'lk'
      ? !!r.lk && lc(q.lk) == lc(r.lk) && q.bl == r.bl
      : lvl == 'bl'
        ? !!r.bl && q.bl == r.bl
        : lvl == 'land'
          ? !!r.land && q.land == r.land
          : lvl == 'eu'
            ? EU.includes(q.land)
            : true;
};
let eigR = [-1];
const eigB = () => (eigR[0] === rev ? eigR : (eigR = [rev, myStats()]))[1];
// Die eigenen fünf besten Male. So hat die Liste auch ohne andere einen Sinn
const meinT = (s, d) =>
  (d.Q == 'S' || dau(d) || !d.Q
    ? []
    : W.filter(w => sportOf(w) == s || w.ex?.length)
        .map(w => autoB(s, [w])[d.k])
        .filter(Boolean)
  )
    .sort((a, b) => (wen(d) ? a.w - b.w : b.w - a.w))
    .slice(0, 5);
function rangL(s, k, lvl, ver) {
  const d = rlF(s, k),
    o = [];
  if (!d) return o;
  // Der eigene Stand kommt frisch aus dem Tagebuch. Solange das Profil privat ist, steht er nur hier auf dem Gerät
  for (const [u, p] of Object.entries({ ...COM.people, [me()]: { region: S.region, ...eigB() } })) {
    if (!inR(u, p, lvl)) continue;
    const x = rV(p, s, k);
    if (!x || !isFinite(x.v) || (ver && !gepr(x.s))) continue;
    if (d.li != null && d.a != 'g' && (wen(d) ? x.v < d.li : x.v > d.li)) continue;
    o.push({ u, ...x });
  }
  o.sort((a, b) => (wen(d) ? a.v - b.v : b.v - a.v));
  let r = 0;
  o.forEach((x, i) => {
    x.r = i && o[i - 1].v == x.v ? r : (r = i + 1);
  });
  return o;
}
const kannG = d => ['D', 'T', 'L', 'H', 'A', 'X'].includes(d.Q) || d.Q == 'S';
const rGo = (s, k) => `data-act="rlgo" data-s="${esc(s)}" data-k="${k}"`;
function rangV() {
  const S0 = mySp();
  if (!RLG[ext.rs]) ext.rs = S0[0] || 'Laufen';
  const s = ext.rs,
    D = RLG[s];
  if (!rlF(s, ext.rd))
    ext.rd = (
      D.find(
        d =>
          d.k ==
          { Laufen: 'z5', Trailrunning: 'z21', Radfahren: 'z40', Schwimmen: 'z100', Leichtathletik: 'l100', Triathlon: 'ol' }[s],
      ) || D[0]
    ).k;
  const d = rlF(s, ext.rd),
    ver = ext.ver && kannG(d),
    l = rangL(s, d.k, ext.lvl, ver),
    i = l.findIndex(x => x.u == me()),
    m = meinB(s)[d.k],
    vor =
      i > 0
        ? l
            .slice(0, i)
            .reverse()
            .find(x => x.v != l[i].v)
        : null,
    top = meinT(s, d),
    rest = SPORT.map(x => x[0])
      .filter(x => RLG[x] && !S0.includes(x))
      .sort((a, b) => a.localeCompare(b, 'de')),
    chip = x => `<button data-act="rldis" data-v="${x.k}" aria-pressed="${x.k == d.k}">${x.n}</button>`,
    wett = D.filter(x => !dau(x)),
    blei = D.filter(dau);
  return (
    (S.pub
      ? ''
      : `<div class="note"><b>Du bist noch nicht dabei</b><p>Schalte dein Profil frei, dann erscheinen deine Bestwerte in den Ranglisten.</p><div class="row"><button data-go="profil">Profil öffnen</button></div></div>`) +
    `<section class="card"><label for="rl-s">Sportart<select id="rl-s">${S0.length ? `<optgroup label="Deine Sportarten">${S0.map(x => `<option ${x == s ? 'selected' : ''}>${esc(x)}</option>`).join('')}</optgroup>` : ''}<optgroup label="${S0.length ? 'Alle anderen' : 'Alle Sportarten'}">${rest.map(x => `<option ${x == s ? 'selected' : ''}>${esc(x)}</option>`).join('')}</optgroup></select></label>${wett.length ? `<h2 class="h3">Disziplin</h2><div class="rld">${wett.map(chip).join('')}</div>` : ''}<h2 class="h3">Dabeibleiben</h2><div class="rld">${blei.map(chip).join('')}</div></section>
 <section class="card rlme"><div class="hd"><div><b class="big">${m ? rF(s, d, m.w) : 'Noch kein Wert'}</b><span class="mut">Du, ${d.n}${m?.s ? ', ' + esc(m.s) : ''}</span></div>${i >= 0 && l.length > 1 ? `<div style="text-align:right"><b class="big">${l[i].r}.</b><span class="mut">von ${l.length}</span></div>` : ''}</div>${vor ? `<p>${d.a == 'g' ? `Vor dir: ${rF(s, d, vor.v)}` : `Dir ${Math.abs(vor.v - l[i].v) == 1 && 'nl'.includes(d.a) ? 'fehlt' : 'fehlen'} ${rF(s, { ...d, a: d.a == 'z' ? 'z' : d.a }, Math.round(Math.abs(vor.v - l[i].v) * 100) / 100)} auf Platz ${vor.r}`}.</p>` : i == 0 && l.length > 1 ? '<p>Du führst diese Liste an.</p>' : ''}${dau(d) ? '<p class="mut">Zählt automatisch aus deinem Tagebuch.</p>' : `<button data-sh="best" data-s="${esc(s)}" data-k="${d.k}">Bestleistung eintragen</button>`}</section>
 <section class="card"><h2>${esc(d.n)}</h2>${seg('lvl', [
   ['freunde', 'Freunde'],
   ['lk', S.region.lk ? esc(S.region.lk) : 'Landkreis'],
   ['bl', S.region.bl || 'Bundesland'],
   ['land', S.region.land || 'Land'],
   ['eu', 'Europa'],
   ['alle', 'Weltweit'],
 ])}${kannG(d) ? `<label class="sw" for="ver">Nur geprüfte Leistungen<input type="checkbox" id="ver" ${ext.ver ? 'checked' : ''}></label>` : ''}${
   l.length
     ? l
         .slice(0, 100)
         .map(
           x =>
             `<div class="it ${x.u == me() ? 'me' : ''}"><span class="rk">${x.r}</span>${av(x.u)}<div><b>${esc(x.u == me() ? S.nick || 'Du' : who(x.u))}</b>${x.s || x.o ? `<span class="mut">${esc([x.o, x.s].filter(Boolean).join(', ').slice(0, 90))}</span>` : ''}</div><b>${rF(s, d, x.v)}</b></div>`,
         )
         .join('') + (i >= 100 ? `<p>Du stehst auf Platz ${l[i].r}.</p>` : '')
     : `<p class="mut">${['lk', 'bl', 'land'].includes(ext.lvl) && !S.region[ext.lvl] ? 'Trage zuerst deine Region im Profil ein.' : ver ? 'Hier hat noch niemand einen geprüften Wert.' : 'Hier hat noch niemand einen Wert.'}</p>`
 }</section>${
   top.length > 1
     ? `<section class="card"><h2>Deine besten ${top.length}</h2><div>${top.map((x, j) => `<button class="it ki" data-act="result" data-id="${esc(x.id)}"><span class="rk">${j + 1}</span><div><b>${rF(s, d, x.w)}</b><span class="mut">${nice(x.d)}</span></div></button>`).join('')}</div></section>`
     : ''
 }<details class="tipp"><summary>So wird verglichen</summary><p class="mut">Verglichen werden alle, die Zugriff auf diese App haben und ihr Profil freigeschaltet haben. Geprüft heißt: Technik im Video-Check oder Strecke per GPS. Selbst eingetragene Werte prüft niemand.</p></details>`
  );
}
// ---------- Bestleistung von Hand
// "45:30", "1:45" beim Halbmarathon (Stunden:Minuten), "10,95". Zu schnell gelesen heißt: es waren Stunden gemeint
function zeitP(t, d) {
  t = String(t || '')
    .trim()
    .replace(',', '.')
    .replace(/\s*(s|sek\.?|min\.?|h|std\.?)$/i, '');
  if (!/^\d+(:\d{1,2}){0,2}(\.\d+)?$/.test(t)) return 0;
  const p = t.split(':').map(Number);
  if (p.slice(1).some(x => x >= 60)) return 0;
  let v = p.reduce((a, x) => a * 60 + x, 0);
  if (d.a == 'z')
    while (p.length < 3 && v < d.li && v * 60 <= d.li * 12 && v) {
      v *= 60;
      p.push(0);
    }
  return Math.round(v * 100) / 100;
}
SH.best = q => {
  const s = q.s || ext.rs,
    D = (RLG[s] || []).filter(d => !dau(d)),
    d = rlF(s, ext.bk && D.some(x => x.k == ext.bk) ? ext.bk : q.k) || D[0];
  if (!d) return '<p>Für diese Sportart zählt alles automatisch aus deinem Tagebuch.</p>';
  const h = S.best?.[slg(s)]?.[d.k],
    alt = h ? (d.a == 'z' || d.a == 's' ? zF(h.w).replace(' s', '') : d.a == 'g' ? h.w : String(h.w).replace('.', ',')) : '',
    ein =
      {
        z: d.li < 50 ? 'Zeit in Sekunden' : 'Zeit',
        s: 'Zeit',
        kg: 'Kilogramm',
        km: 'Kilometer',
        hm: 'Meter',
        m: 'Meter',
        cm: 'Zentimeter',
      }[d.a] ||
      d.e ||
      d.n,
    ph =
      d.a == 'z'
        ? d.li < 50
          ? 'z. B. ' + de(Math.ceil(d.li * 1.35 * 10) / 10, 1)
          : 'z. B. ' + hms(Math.round((d.li * 1.9) / 10) * 10)
        : d.a == 's'
          ? 'z. B. 1:30'
          : '';
  return `<h2>Bestleistung eintragen</h2><input type="hidden" id="b-s" value="${esc(s)}">${
    D.length > 1
      ? sel(
          'Disziplin',
          'b-k',
          D.map(x => [x.k, x.n]),
          d.k,
        )
      : `<p><b>${d.n}</b></p>`
  }${
    d.a == 'g'
      ? sel(
          'Grad',
          'b-v',
          grL(s).map((x, i) => [i, x]),
          alt || 0,
        )
      : fld(
          ein,
          'b-v',
          `inputmode="${'zs'.includes(d.a) ? 'text' : 'decimal'}" autocomplete="off" maxlength="12" value="${esc(alt)}" placeholder="${ph}"`,
        )
  }<div class="g2">${fld('Datum', 'b-d', `type="date" max="${today()}" value="${h?.d || today()}"`)}${fld('Wettkampf oder Ort', 'b-o', `maxlength="40" value="${esc(h?.o || '')}" placeholder="optional"`)}</div><button class="p" data-act="bestsp">Speichern</button>${h ? `<button class="txt" data-act="bestweg" data-s="${esc(s)}" data-k="${d.k}">Eintrag löschen</button>` : ''}<p class="mut">${S.pub ? 'Andere sehen den Wert mit dem Hinweis „Selbst eingetragen“, auch den Wettkampf oder Ort.' : 'Solange dein Profil privat ist, siehst nur du den Wert.'}</p>`;
};
Object.assign(A, {
  rldis(b) {
    const x = [...document.querySelectorAll('.rld')].map(e => e.scrollLeft);
    ext.rd = b.dataset.v;
    same();
    document.querySelectorAll('.rld').forEach((e, i) => (e.scrollLeft = x[i] || 0));
  },
  rlgo(b) {
    ext.rs = b.dataset.s;
    if (b.dataset.k) ext.rd = b.dataset.k;
    ext.com = 'rang';
    closeS();
    go('community');
  },
  bestsp() {
    const s = $('b-s').value,
      k = $('b-k')?.value || sheet.d.k,
      d = rlF(s, k) || RLG[s].find(x => !dau(x)),
      r = $('b-v').value,
      v = d.a == 'g' ? +r : 'zs'.includes(d.a) ? zeitP(r, d) : Math.round(num(r) * 100) / 100;
    if (d.a != 'g' && (!String(r).trim() || (!v && d.k != 'hcp')))
      return say('zs'.includes(d.a) ? 'Schreib die Zeit zum Beispiel als 45:30 oder 1:45:30.' : 'Trag bitte eine Zahl ein.');
    if (d.li != null && d.a != 'g' && (wen(d) ? v < d.li : v > d.li))
      return say(`${rF(s, d, v)} wäre besser als der Weltrekord. Stimmt die Eingabe?`);
    const dd = $('b-d').value;
    S.best = {
      ...S.best,
      [slg(s)]: { ...S.best?.[slg(s)], [d.k]: { w: v, d: dd && dd <= today() ? dd : today(), o: $('b-o').value.trim() } },
    };
    saveS();
    ext.bk = '';
    ext.rs = s;
    ext.rd = d.k;
    sync();
    closeS();
    same();
    const b = meinB(s)[d.k];
    say(
      b.h
        ? `${d.n}: ${rF(s, d, v)} gespeichert.`
        : `Gespeichert. In der Rangliste zählt weiter dein besserer Wert ${rF(s, d, b.w)}.`,
    );
  },
  bestweg(b) {
    const g = slg(b.dataset.s),
      { [b.dataset.k]: _, ...r } = S.best?.[g] || {};
    S.best = { ...S.best, [g]: r };
    saveS();
    sync();
    closeS();
    same();
    say('Eintrag gelöscht.');
  },
});
document.addEventListener('change', e => {
  if (e.target.id == 'rl-s') {
    ext.rs = e.target.value;
    ext.rd = '';
    same();
  }
  if (e.target.id == 'b-k') {
    ext.bk = e.target.value;
    const s = $('b-s').value;
    openS('best', { s, k: ext.bk });
    ext.bk = '';
  }
});
// ---------- Vergleich mit einer Person: alles, was beide haben, dann der Rest
function cmpL(p, m) {
  const o = [];
  for (const s of Object.keys(RLG))
    for (const d of RLG[s]) {
      const a = rV(p, s, d.k);
      if (a) o.push({ s, d, a: a.v, b: rV(m, s, d.k)?.v ?? null });
    }
  return o.sort((x, y) => (y.b != null) - (x.b != null) || dau(x.d) - dau(y.d)).slice(0, 14);
}
// ---------- Nach dem Training: was davon Bestleistung ist
const fer3 = V.fertig;
V.fertig = () => {
  const h = fer3(),
    w = W.find(x => x.id == ext.res),
    s = w && sportOf(w);
  if (!w || !RLG[s]) return h;
  const b = meinB(s),
    l = RLG[s].filter(d => !dau(d) && b[d.k]?.id == w.id).slice(0, 5);
  if (!l.length) return h;
  const c = `<section class="card"><h2>Deine Bestleistung</h2><div>${l
      .map(d => {
        const a = S.pub ? rangL(s, d.k, 'alle') : [],
          r = a.length > 2 && a.find(x => x.u == me());
        return `<button class="it ki" ${rGo(s, d.k)}><div><b>${d.n}</b><span class="mut">${r ? `Platz ${r.r} von ${a.length}` : 'Dein bisher bester Wert'}</span></div><b>${rF(s, d, b[d.k].w)}</b></button>`;
      })
      .join('')}</div></section>`,
    e = h.lastIndexOf('</section>');
  return h.slice(0, e + 10) + c + h.slice(e + 10);
};
const pla3 = V.platz;
V.platz = () => {
  const s = ext.pl || 'Laufen',
    h = pla3();
  if (!RLG[s]) return h;
  const b = meinB(s),
    hat = RLG[s].filter(d => b[d.k]),
    // Im Mannschaftssport gibt es keine Einzelrekorde, dort stehen Siege, Tore und Einheiten
    l = hat.some(d => !dau(d)) ? hat.filter(d => !dau(d)) : hat.slice(0, 4),
    i = h.indexOf('</section>') + 10;
  return (
    h.slice(0, i) +
    `<section class="card"><h2>Bestleistungen</h2>${l.length ? `<div>${l.map(d => `<button class="it ki" ${rGo(s, d.k)}><div><b>${d.n}</b><span class="mut">${dau(d) ? '' : nice(b[d.k].d)}${b[d.k].o ? ', ' + esc(b[d.k].o) : ''}</span></div><b>${rF(s, d, b[d.k].w)}</b></button>`).join('')}</div>` : '<p class="mut">Nach deinem ersten Eintrag stehen hier deine Bestwerte.</p>'}<div class="g2"><button ${rGo(s, '')}>Rangliste</button>${RLG[s].some(d => !dau(d)) ? `<button data-sh="best" data-s="${esc(s)}">Eintragen</button>` : ''}</div></section>` +
    h.slice(i)
  );
};
