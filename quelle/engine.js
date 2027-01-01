// athletesplace Pro: Daten, Planung, Auswertung, GPS. Die Oberfläche steht in app.js und pro.js.
const $ = i => document.getElementById(i),
  esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const num = v => {
    const n = parseFloat(String(v ?? '').replace(',', '.'));
    return isFinite(n) ? n : 0;
  },
  de = (n, d = 1) => Number(n).toLocaleString('de-DE', { maximumFractionDigits: d });
const p2 = n => String(n).padStart(2, '0'),
  key = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()),
  dt = k => {
    const [a, b, c] = k.split('-');
    return new Date(a, b - 1, c);
  };
const add = (k, n) => {
    const d = dt(k);
    d.setDate(d.getDate() + n);
    return key(d);
  },
  today = () => key(new Date()),
  diff = (a, b) => Math.round((dt(b) - dt(a)) / 864e5),
  wd = k => (dt(k).getDay() + 6) % 7,
  mon = k => add(k, -wd(k));
const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  // Fest in UTC gerechnet: ein gemerkter Formatierer behält sonst nach einem Flug die alte Zeitzone
  nF = [{}, { year: 'numeric' }].map(
    x => new Intl.DateTimeFormat('de-DE', { weekday: 'short', day: 'numeric', month: 'short', ...x, timeZone: 'UTC' }),
  ),
  // Mit Jahr, wenn der Tag sonst verwechselt würde: anderes Jahr und mehr als ein halbes weg. j=1 immer, j=0 nie
  nice = (k, j) => {
    const [a, b, c] = k.split('-');
    j ??= a != today().slice(0, 4) && Math.abs(diff(today(), k)) > 180;
    return nF[+!!j].format(Date.UTC(a, b - 1, c));
  },
  // Ein Satz, der auf „Jan.“ endet, bekommt keinen zweiten Punkt
  punkt1 = t => t.replace(/\.\.(?=[\s<]|$)/g, '.'),
  // Ein Fenster, das vor Mitternacht aufging, gehört in der Nacht noch zum alten Tag. Am Morgen zählt der neue
  tagVon = k => (k && diff(k, today()) == 1 && new Date().getHours() < 4 ? k : today());
const hms = s => {
  s = Math.round(s);
  const h = Math.floor(s / 3600);
  return h ? h + ':' + p2(Math.floor((s % 3600) / 60)) + ':' + p2(s % 60) : Math.floor(s / 60) + ':' + p2(s % 60);
};
// ab Halbmarathon ist "3:00" Stunden:Minuten, darunter Minuten:Sekunden
const parseT = (v, D) => {
  const a = String(v).trim().split(':').map(num);
  return a.length == 3
    ? a[0] * 3600 + a[1] * 60 + a[2]
    : a.length == 2
      ? D >= 21
        ? a[0] * 3600 + a[1] * 60
        : a[0] * 60 + a[1]
      : a[0] * 60;
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const sp0 = () => ({
  far: {},
  diet: 'alles',
  alg: [],
  no: [],
  lim: [],
  eq: ['studio'],
  lvl: 2,
  arzt: false,
  roll: false,
  calm: false,
  ab: false,
});
const S0 = () => ({
  goals: [],
  avail: {},
  availB: {},
  profile: {},
  moved: {},
  plan: { mode: 'auto' },
  follow: [],
  region: {},
  pain: [],
  reha: [],
  rehaN: 3,
  ill: null,
  adj: null,
  supp: [],
  supD: {},
  fav: [],
  sports: [],
  pub: false,
  auto: false,
  sp: sp0(),
});
const sportOf = w =>
    w.sport || (w.type == 'gym' ? 'Krafttraining' : w.type == 'run' ? 'Laufen' : w.type == 'bike' ? 'Radfahren' : 'Anderes'),
  SPO = n => SPORT.find(x => x[0] == n) || SPORT.at(-1);
let KT = null,
  db = null,
  U = null,
  user = null,
  sample = null,
  assets = null,
  dl = null,
  mode = 'wait',
  W = [],
  C = [],
  FD = [],
  PP = [],
  FT = [],
  S = S0(),
  L = null;
let rev = 0;
const bump = () => {
  rev++;
};
const LS = (k, v) => {
  try {
    if (v === undefined) return JSON.parse(localStorage.getItem(k));
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {
    return null;
  }
};
let q = Promise.resolve();
const clean = o => JSON.parse(JSON.stringify(o));
function put(id, o) {
  if (mode == 'wait') {
    say('Deine Daten laden noch. Bitte gleich noch einmal speichern.');
    return false;
  }
  if (mode == 'db')
    q = q
      .then(() => db.doc(`data/users/${U}/${id}`).set(clean(o)))
      .catch(() => say('Speichern hat nicht geklappt. Prüfe die Verbindung und speichere noch einmal.'));
  apply(id, o);
  loc();
  return true;
}
function del(id) {
  if (mode == 'db') q = q.then(() => db.doc(`data/users/${U}/${id}`).delete()).catch(() => say('Löschen hat nicht geklappt.'));
  rev++;
  const f = a => a.filter(x => x.id != id);
  W = f(W);
  C = f(C);
  FD = f(FD);
  PP = f(PP);
  FT = f(FT);
  loc();
}
function apply(id, o) {
  o = clean(o);
  rev++;
  if (o.kind == 'settings') {
    S = { ...S0(), ...o };
    S.sp = { ...sp0(), ...o.sp };
    return;
  }
  o.id = id;
  const f = { check: C, food: FD, post: PP, fit: FT }[o.kind] || W,
    i = f.findIndex(x => x.id == id);
  i < 0 ? f.push(o) : (f[i] = o);
  if (f == W) W.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0)));
}
let loc0 = 0;
const loc = () => {
  if (mode == 'local') {
    if (LS('ap-data', { S, W, C, FD, PP, FT }) === null && !loc0) {
      loc0 = 1;
      say(
        'Der Speicher auf diesem Gerät ist voll, Neues wird nicht gesichert. Speichere jetzt eine Sicherung unter „Daten und Uhr“.',
      );
    }
    KT?.bald();
  }
};
const saveS = () => {
  // Neue Zeiten oder ein neuer Plan gelten ab heute, davor kann man nichts verpasst haben
  const p = hash(JSON.stringify([S.avail, S.availB, S.sp.ab, S.plan, S.tage, S.split]));
  if (S.psig && S.psig != p) S.neuab = today();
  S.psig = p;
  // Alte Verschiebungen werden nicht mehr gebraucht
  const a = add(mon(today()), -7);
  for (const k in S.moved) {
    const z = S.moved[k];
    if (k.slice(0, 10) < a && (z == 'skip' || z < a)) {
      S.moved = Object.fromEntries(Object.entries(S.moved).filter(x => x[0] != k));
      if (S.movedS) S.movedS = Object.fromEntries(Object.entries(S.movedS).filter(x => x[0] != k));
    }
  }
  return put('settings', { ...S, kind: 'settings' });
};
const age = () => num(S.profile.age),
  gentle = () => S.sp.arzt,
  cap = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Übungen passend zu Ausstattung und Körper
const hasEq = x => !x.q.length || x.q.includes('0') || S.sp.eq.includes('studio') || x.q.some(e => S.sp.eq.includes(e));
const allowed = id => {
  const x = XD[id];
  return (
    !!x &&
    (x.f.includes('h')
      ? rehaOk(id) && !painH(id)
      : hasEq(x) &&
        !painBlock(id) &&
        !x.j.some(j => S.sp.lim.includes(j)) &&
        (!S.sp.roll || x.f.includes('r')) &&
        !(S.sp.lvl < 2 && x.f.includes('a')) &&
        !(gentle() && /a|w/.test(x.f)))
  );
};
const isFav = id => (S.fav || []).includes(id),
  pool = () => Object.keys(XD).filter(id => (isFav(id) || !/h|n/.test(XD[id].f)) && allowed(id));
// Nächstliegender Ersatz: gleiches Muster, möglichst viele gleiche Hauptmuskeln
function subst(id) {
  if (allowed(id)) return id;
  const x = XD[id],
    sc = y => (y.p == x.p ? 4 : 0) + y.a.filter(m => x.a.includes(m)).length * 3 + (y.f.includes('m') ? 1 : 0);
  let b = null,
    bs = 2;
  for (const k of pool()) {
    const v = sc(XD[k]);
    if (v > bs) {
      bs = v;
      b = k;
    }
  }
  return b;
}

// ---------- Leistungsstand
const bw = () => num(S.profile.weight) || 75,
  own = t => (XD[t]?.f.includes('w') ? bw() : 0);
const e1 = (t, s) => {
  const r = num(s.reps),
    k = num(s.kg);
  return r < 1 || r > 12 || XD[t]?.f.includes('s') ? 0 : Math.max(0, (k + own(t)) * (r == 1 ? 1 : 1 + r / 30) - own(t));
};
const best = (w, t) => Math.max(0, ...(w.ex || []).filter(e => e.id == t).flatMap(e => e.sets.map(s => e1(t, s))));
const liftG = t => S.goals.find(g => g.k == 'lift' && g.ex == t);
function curLift(t) {
  const since = add(today(), -120),
    b = Math.max(0, ...W.filter(w => w.date >= since).map(w => best(w, t)));
  return liftG(t)?.start ? arbMax(t) : b;
}
// Arbeitsmaximum eines Kraftziels: jede Woche mit geschafften Sätzen hebt es ein wenig, verpasste Wiederholungen senken es
const stgK = () => [0.0085, 0.005, 0.003][S.sp.lvl - 1] * (age() >= 60 || (age() && age() < 18) ? 0.7 : 1);
function arbMax(t) {
  const g = liftG(t);
  if (!g?.start) return 0;
  const o = own(t),
    d0 = g.d0 || S.start || '',
    wo = new Set();
  let M = num(g.start) + o,
    l = '';
  for (const w of W) {
    if (w.date < d0) continue;
    const e = w.ex?.find(e => e.id == t);
    if (!e?.sets.length) continue;
    l = w.date;
    const z = num(e.goalReps),
      k = Math.max(...e.sets.map(s => num(s.kg))) + o,
      re = e.sets.reduce((a, s) => a + Math.min(z, num(s.reps)), 0);
    if (z && k >= M * 0.55) {
      if (re < z * e.sets.length * 0.9) M *= 0.975;
      else if (e.sets.every(s => num(s.reps) >= z) && !(w.rpe >= 9) && !wo.has(mon(w.date))) {
        wo.add(mon(w.date));
        M *= 1 + stgK();
      }
    }
    M = Math.max(Math.min(M, Math.max(num(g.target) + o, num(g.start) + o)), best(w, t) + o);
  }
  const p = l ? diff(l, mon(today())) : 0;
  return Math.max(0, M * (p > 84 ? 0.85 : p > 42 ? 0.9 : p > 21 ? 0.95 : 1) - o);
}
// Ausdauer je Sportart: Ermüdungs-Exponent, lockeres Tempo relativ zum langen Renntempo, Umfang
const END = {
  run: { n: 'Laufen', type: 'run', x: 1.06, ref: 42.195, min: 2, def: [380, 320, 270], dk: 10, step: 1 },
  bike: { n: 'Radfahren', type: 'bike', x: 1.05, ref: 90, min: 8, def: [160, 135, 116], dk: 40, step: 5 },
  swim: { n: 'Schwimmen', type: 'other', x: 1.07, ref: 3, min: 0.6, def: [1500, 1260, 1080], dk: 1, step: 0.1 },
};
const riegel = (T, a, b, x = 1.06) => T * (b / a) ** x;
const spKey = w => {
  const n = sportOf(w);
  return n == 'Laufen' || n == 'Trailrunning'
    ? 'run'
    : ['Radfahren', 'Spinning', 'Mountainbike', 'Handbike'].includes(n)
      ? 'bike'
      : n == 'Schwimmen'
        ? 'swim'
        : '';
};
// Weiteste Strecke bisher: eigene Angabe oder Tagebuch
const farOf = sp => Math.max(num(S.sp.far?.[sp]), 0, ...W.filter(w => spKey(w) == sp && w.km && !w.gpsBad).map(w => w.km));
// Früher gespeicherte Schätzwerte (altes Standardtempo) zählen nicht als echte Bestzeit
const oldGuess = g =>
  !g.v2 &&
  [
    [430, 365, 310],
    [175, 145, 122],
    [1500, 1260, 1080],
  ][['run', 'bike', 'swim'].indexOf(g.sport)].some(
    d => Math.abs(g.start - d * g.km * (g.km / END[g.sport].dk) ** (END[g.sport].x - 1)) < 3,
  );
// Ohne eigene Zeit schätzt die App: ältere, schwerere und weibliche Körper bekommen ein ruhigeres Standardtempo
const tempoF = sp => {
  const p = S.profile,
    h = num(p.height) / 100,
    b = sp == 'run' && h && num(p.weight) ? num(p.weight) / h / h : 0;
  return (
    (p.sex == 'f' ? 1.09 : p.sex == 'd' ? 1.04 : 1) * (1 + cap(age() - 40, 0, 45) * 0.007) * (1 + cap(b - 27, 0, 12) * 0.012)
  );
};
function startOf(g) {
  if (g.k && g.k != 'end') return g.start;
  if (g.start && !oldGuess(g)) return g.start;
  const E = END[g.sport],
    D = g.km,
    f = farOf(g.sport);
  let d = E.def[S.sp.lvl - 1];
  if (g.sport == 'run') {
    if (f >= 42) d = Math.min(d, 310);
    else if (f >= 21) d = Math.min(d, 330);
  }
  d *= tempoF(g.sport);
  const T = d * D * (D / E.dk) ** (E.x - 1);
  return Math.round(g.target ? Math.min(T, g.target * 1.1) : T);
}
function curEnd(g) {
  const D = g.km,
    E = END[g.sport];
  let T = startOf(g);
  for (const w of W)
    if (spKey(w) == g.sport && w.km >= Math.max(E.min * 1.4, D * 0.25) && w.sec && !w.gpsBad && w.date >= add(today(), -120))
      T = Math.min(T, riegel(w.sec, w.km, D, E.x));
  return T;
}
const isDone = w => !w.skip,
  weekN = n => W.filter(w => w.date >= mon(today()) && (!n || sportOf(w) == n)).length;
const curBW = g => num(S.profile.weight) || g.start;
const curOf = g =>
  g.k == 'lift'
    ? curLift(g.ex)
    : g.k == 'end'
      ? curEnd(g)
      : g.k == 'hab'
        ? weekN(g.sport)
        : g.k == 'bw'
          ? curBW(g)
          : g.k == 'mus'
            ? musSets(g.mus, mon(today()), today())
            : num(g.cur ?? g.start);
const musSets = (m, a, b) =>
  W.filter(w => w.date >= a && w.date <= b).reduce(
    (t, w) =>
      t +
      (w.ex || []).reduce(
        (u, e) => u + (XD[e.id]?.a.includes(m) ? e.sets.length : XD[e.id]?.b.includes(m) ? e.sets.length * 0.5 : 0),
        0,
      ),
    0,
  );
const musT = () => [8, 13, 16][S.sp.lvl - 1];
const kmN = d => ({ 5: '5 km', 10: '10 km', 21.0975: 'Halbmarathon', 42.195: 'Marathon' })[d] || de(d) + ' km';
const gname = g =>
  g.k == 'lift'
    ? `${EX[g.ex]} ${own(g.ex) ? '+' : ''}${de(g.target)} kg`
    : g.k == 'end'
      ? `${g.sport == 'run' ? (S.sp.roll ? 'Rollstuhl ' : '') : END[g.sport].n + ' '}${kmN(g.km)}${g.target ? ' unter ' + hms(g.target) : ' schaffen'}`
      : g.k == 'hab'
        ? `${g.n}× pro Woche ${g.sport || 'Sport'}`
        : g.k == 'mus'
          ? `${MU[g.mus]} aufbauen`
          : g.k == 'bw'
            ? `${de(g.target)} kg Körpergewicht`
            : `${g.name}: ${de(g.target)} ${g.unit || ''}`.trim();
const longest = g => farOf(g.sport);
const prog = g => {
  const c = curOf(g);
  if (g.k == 'hab') return Math.min(1, c / g.n);
  if (g.k == 'mus') return Math.min(1, c / musT());
  if (g.k == 'end' && !g.target) return Math.min(1, longest(g) / (g.km * 0.8));
  const a = startOf(g),
    d = g.target - a;
  return cap(d ? (c - a) / d : 1, 0, 1);
};
// Bekannte grobe Obergrenzen für Fortschritt pro Woche je Erfahrungsstufe
function real(g) {
  const t = g.date ? diff(today(), g.date) : 1,
    wo = g.k == 'hab' || g.k == 'mus';
  if (t < 0) return !wo && prog(g) >= 1 ? 'Ziel erreicht' : `Zeit abgelaufen am ${nice(g.date)}`;
  if (!t && !wo && prog(g) < 1) return 'Heute ist dein Tag';
  if (g.k == 'hab') return `Diese Woche ${curOf(g)} von ${g.n}`;
  if (g.k == 'mus') return `${de(curOf(g))} von ${musT()} Sätzen diese Woche`;
  if (g.k == 'own') return prog(g) >= 1 ? 'Ziel erreicht' : `Stand ${de(curOf(g))} ${g.unit || ''}`.trim();
  const w = Math.max(1, diff(today(), g.date) / 7),
    c = curOf(g);
  if (g.k == 'bw') {
    const d = (g.target - c) / w;
    return Math.abs(g.target - c) < 0.3
      ? 'Ziel erreicht'
      : d < -c * 0.0075 || d > c * 0.004
        ? 'Zu schnell geplant. Gib dir mehr Zeit'
        : 'Zeitraum passt';
  }
  if (g.k == 'end' && !g.target) {
    if (longest(g) >= g.km * 0.8) return 'Du bist bereit';
    // Wochen, bis der lange Teil in Zehn-Prozent-Schritten weit genug ist, dazu leichte Wochen und die Wochen vor dem Ziel
    const l = Math.max(longest(g), { run: 2.5, bike: 15, swim: 0.5 }[g.sport]),
      n = Math.max(0, Math.log((g.km * (g.km > 30 ? 0.66 : 0.8)) / l) / Math.log(1.1)) * 1.33 + zielW(g.sport, g.km).tp.length;
    return w < n * 0.6
      ? 'Sehr knapp geplant, mehr Zeit wäre realistischer'
      : w < n * 0.85
        ? 'Ambitioniert'
        : `Längste Strecke bisher ${de(longest(g))} km`;
  }
  const o = g.k == 'lift' ? own(g.ex) : 0,
    r = g.k == 'end' ? (c / g.target - 1) / w : ((g.target + o) / (c + o || 1) - 1) / w,
    lim = (g.k == 'end' ? 0.003 : 0.005) * [1.7, 1, 0.6][S.sp.lvl - 1];
  return r <= 0
    ? 'Ziel erreicht'
    : r < lim
      ? 'Zeitraum passt'
      : r < lim * 2
        ? 'Ambitioniert'
        : 'Sehr knapp geplant, mehr Zeit wäre realistischer';
}

// ---------- Wochenplanung
const wkNo = d => Math.max(0, Math.floor(diff(mon(S.start || today()), d) / 7)),
  isB = d => S.sp.ab && wkNo(d) % 2 == 1,
  avOf = d => (isB(d) ? S.availB : S.avail)?.[wd(d)];
const wt = g => ({ 1: 4, 2: 2, 3: 1 })[g.prio || 2];
const hash = s => [...s].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 5381);
const active = m => S.goals.filter(g => g.date > m);
// Freie Plätze: ein Tag kann eine zweite Einheit haben (Schlüssel: Datum#2)
const slots = (d, a = avOf(d)) =>
  !a?.on
    ? []
    : [
        { d, key: d, a },
        ...(a.on2
          ? [
              { d, key: d + '#2', a: { on: true, time: a.time2 || '18:00', min: a.min2 || 45, fix: a.fix2 || '' } },
              ...(a.x || [])
                .slice(0, 2)
                .map((y, j) => ({
                  d,
                  key: d + '#' + (j + 3),
                  a: { on: true, time: y.time || '12:00', min: y.min || 30, fix: y.fix || '' },
                })),
            ]
          : []),
      ];
// Alle Schlüssel eines Tages: bis zu vier feste Plätze und einzeln dazugeplante Einheiten
const keysOf = d => [d, d + '#2', d + '#3', d + '#4', ...(S.zus?.[d] || []).map(z => d + '#' + z.id)];
function demands(m) {
  const gs = active(m),
    ds = [],
    by = k => gs.filter(g => g.k == k),
    st = [...by('lift'), ...by('mus')],
    bwg = by('bw');
  if (st.length)
    ds.push({
      k: 'gym',
      ideal: st.length > 2 ? 4 : st.length > 1 ? 3 : 2,
      w: Math.max(...st.map(wt)),
      lifts: by('lift').sort((a, b) => wt(b) - wt(a)),
      mus: by('mus').map(g => g.mus),
    });
  for (const sp in END) {
    const e = gs.filter(g => g.k == 'end' && g.sport == sp).sort((a, b) => (a.date < b.date ? -1 : 1));
    if (e.length) {
      const g = hauptG(e, m),
        d = g.km,
        L = S.sp.lvl;
      ds.push({
        k: sp,
        ideal: sp == 'run' ? (L < 2 ? (d < 30 ? 3 : 4) : (d < 8 ? 3 : d < 30 ? 4 : 5) + (L > 2 && d < 30 ? 1 : 0)) : 3,
        w: Math.max(...e.map(wt)),
        g,
      });
    }
  }
  for (const g of by('hab')) {
    if (!g.sport) continue;
    const fx = [0, 1, 2, 3, 4, 5, 6].flatMap(i => slots(add(m, i))).filter(x => x.a.fix == g.sport).length,
      n = g.n - fx,
      ky = g.sport == 'Krafttraining' ? 'gym' : spKey({ sport: g.sport });
    if (n < 1) continue;
    const d = ky && ds.find(x => x.k == ky);
    if (d) {
      d.ideal = Math.max(d.ideal, n);
      d.min = Math.max(d.min || 0, n);
      d.w = Math.max(d.w, wt(g));
      continue;
    }
    ds.push(
      ky == 'gym'
        ? { k: 'gym', ideal: n, min: n, w: wt(g), lifts: [], mus: [] }
        : { k: 'hab', sport: g.sport, ideal: n, min: n, w: wt(g) },
    );
  }
  // Gerade erreichte Strecke: ein, zwei ruhige Einheiten halten die Form, bis ein neues Ziel kommt
  const vor = S.goals.filter(g => g.date && g.date <= m && diff(g.date, m) < 120);
  if (ds.length)
    for (const sp in END)
      if (!ds.some(d => d.k == sp) && vor.some(g => g.k == 'end' && g.sport == sp && diff(g.date, m) < 56))
        ds.push({ k: sp, ideal: 2, w: 1, g: null });
  if (!ds.length && !bwg.length) {
    // Ohne Ziel: weiter mit dem, was zuletzt Ziel war, sonst mit den gewählten Sportarten
    const l = [
      ...new Set([
        ...vor.map(g =>
          g.k == 'lift' || g.k == 'mus' ? 'Krafttraining' : g.k == 'end' ? END[g.sport].n : g.k == 'hab' ? g.sport : '',
        ),
        ...(S.sports || []),
      ]),
    ]
      .filter(n => n && SPORT.some(x => x[0] == n))
      .slice(0, 4);
    for (const n of l) {
      if ([0, 1, 2, 3, 4, 5, 6].some(i => slots(add(m, i)).some(x => x.a.fix == n))) continue;
      const ky = n == 'Krafttraining' ? 'gym' : spKey({ sport: n });
      if (ds.some(d => d.k == ky && ky)) continue;
      ds.push(
        ky == 'gym'
          ? { k: 'gym', ideal: l.length > 2 ? 2 : 3, w: 2, lifts: [], mus: [] }
          : ky
            ? { k: ky, ideal: l.length > 2 ? 2 : 3, w: 2, g: null }
            : { k: 'hab', sport: n, ideal: 2, w: 2 },
      );
    }
  }
  if (bwg.length || !ds.length) {
    const sp0 = (S.sports || []).map(n => spKey({ sport: n })).find(Boolean),
      c = sp0 && sp0 != 'run' ? sp0 : S.sp.roll || S.sp.lim.includes('kn') || S.sp.lim.includes('fs') ? 'bike' : 'run',
      w = bwg.length ? Math.max(...bwg.map(wt)) : 2;
    if (!ds.some(d => d.k == 'gym')) ds.push({ k: 'gym', ideal: bwg.length ? 3 : 2, w, lifts: [], mus: [] });
    if (!ds.some(d => END[d.k])) ds.push({ k: c, ideal: 2, w: w * 0.6, g: null });
  }
  return ds;
}
// Mehr Ziele als Tage: Punkte sammeln sich über die Wochen, so kommt jedes Ziel anteilig dran
function allot(ds, N, wk) {
  const got = ds.map(() => 0);
  if (!N || !ds.length) return got;
  if (ds.length > N) {
    const sum = ds.reduce((a, d) => a + d.w, 0),
      cr = ds.map(() => 0);
    let pick = [];
    for (let w = 0; w <= wk % 60; w++) {
      ds.forEach((d, i) => (cr[i] += Math.min(1, (d.w / sum) * N) + 0.02));
      pick = ds
        .map((_, i) => i)
        .sort((a, b) => cr[b] - cr[a] || a - b)
        .slice(0, N);
      pick.forEach(i => (cr[i] -= 1));
    }
    pick.forEach(i => (got[i] = 1));
    return got;
  }
  ds.forEach((_, i) => (got[i] = 1));
  for (let k = ds.length; k < N; k++) {
    let b = -1,
      bs = 0;
    ds.forEach((d, i) => {
      const v = ((d.ideal - got[i]) / d.ideal) * d.w + (got[i] < (d.min || 0) ? 9 : 0);
      if (v > bs + 1e-9) {
        bs = v;
        b = i;
      }
    });
    if (b < 0) break;
    got[b]++;
  }
  return got;
}
const schm = (m, occ, c, ziel = 1) => {
  const a = age(),
    soft = S.sp.lvl < 2 || a >= 60 || (a && a < 18);
  if (gentle()) return [2, 12, 0];
  if (soft)
    return [
      [2, 10, 0.62],
      [2, 8, 0.68],
      [3, 8, 0.7],
      [2, 8, 0.6],
    ][c];
  // Schwere Dreier und Vierer nur für Übungen mit Kraftziel, alles andere baut mit acht Wiederholungen auf
  if (!ziel) return c == 3 ? [2, 8, 0.62] : [3, 8, 0.7];
  return occ == 0
    ? [
        [3, 5, 0.77],
        [3, 4, 0.82],
        [3, 3, 0.86],
        [2, 5, 0.65],
      ][c]
    : occ == 1
      ? [
          [3, 8, 0.68],
          [3, 8, 0.71],
          [3, 6, 0.75],
          [2, 8, 0.6],
        ][c]
      : [
          [2, 5, 0.65],
          [2, 5, 0.67],
          [2, 4, 0.7],
          [2, 5, 0.6],
        ][c];
};
const rnd = (k, id) => {
  const s = XD[id].q.includes('lh') ? 2.5 : XD[id].f.includes('w') ? 1.25 : 1;
  return Math.max(0, Math.round(k / s) * s);
};
// Gängige Übungen zuerst, für den Einstieg und ab 60 geführte und einfache
const GUT = new Set(
    'squat bench dead press pull dip row lat crow drow legp rdl thrust trap dbench dpress mpress mshould incl dincl bulg lunge rlunge gsquat step legc slegc legx side cside face rear fly curl hcurl rope tri over calf scalf plank splank dbug pallof ccrunch captain hyper goblet blat brow bpress bshould push inv apull bridge sbridge box'.split(
      ' ',
    ),
  ),
  EIN = {
    sq: ['legp', 'hlegp', 'box', 'gsquat', 'bsquat'],
    hp: ['mpress', 'dbench', 'bpress', 'kpush'],
    hz: ['crow', 'mrow', 'drow', 'brow', 'trow', 'inv'],
    hi: ['thrust', 'rdl', 'bridge'],
    vp: ['mshould', 'dpress', 'bshould', 'land'],
    vz: ['lat', 'apullm', 'blat', 'apull'],
  },
  GRU = {
    sq: ['squat', 'legp', 'gsquat', 'box', 'bsquat'],
    hp: ['bench', 'dbench', 'mpress', 'push', 'bpress'],
    hz: ['row', 'crow', 'drow', 'brow', 'inv', 'trow'],
    hi: ['rdl', 'thrust', 'kbdl', 'sbridge', 'bridge'],
    vp: ['dpress', 'press', 'mshould', 'bshould', 'pike'],
    vz: ['lat', 'pull', 'apull', 'blat'],
  },
  // Kunststücke und Gewichtheben gehören nur auf Wunsch in den Plan
  KUNST = ['mu', 'clean', 'snatch', 'hold', 'lsit', 'thruster', 'burpee', 'wall', 'sled', 'swing'];
function gymWeek(k, m, d, endu, tage = []) {
  const wk = wkNo(m),
    blk = Math.floor(wk / 4),
    lz = d.lifts.some(g => g.date > m && diff(m, g.date) < 10),
    c = lz ? 3 : wk % 4,
    zart = S.sp.lvl < 2 || age() >= 60 || gentle(),
    P = pool().filter(
      id =>
        isFav(id) ||
        d.lifts.some(g => g.ex == id) ||
        !KUNST.includes(id) ||
        (id == 'swing' && !S.sp.eq.some(e => ['studio', 'lh', 'kh'].includes(e))),
    ),
    fo = tage.map(t => {
      if (!t?.m || t.m.length > 9) return null;
      const s = new Set(t.m);
      return P.filter(id => s.has(XD[id].a[0])).length < 3 ? null : s;
    }),
    ok = (i, id) => !fo[i] || fo[i].has(XD[id].a[0]) || (fo[i].size > 3 && XD[id].a[0] == 'ru' && fo[i].has('qu')),
    out = Array.from({ length: k }, () => []),
    notes = [];
  if (!k || !P.length) return { out, notes };
  let L = [];
  for (const g of d.lifts) {
    const s = subst(g.ex);
    if (!s) {
      notes.push([EX[g.ex], 'Mit deinen Angaben gibt es dafür gerade keine passende Übung.']);
      continue;
    }
    if (s != g.ex)
      notes.push([EX[g.ex] + ' angepasst', `Wegen deiner Angaben zu Körper oder Ausstattung steht ${EX[s]} im Plan.`]);
    if (!L.includes(s)) L.push(s);
  }
  if (!L.length) {
    const pt = S.sp.roll ? ['hp', 'hz', 'vp', 'vz'] : ['sq', 'hp', 'hz', 'hi', 'vp', 'vz'];
    for (const p of pt) {
      const v = (zart ? EIN : GRU)[p].filter(x => P.includes(x)),
        n = v.filter(x => S.sp.eq.length == 0 || XD[x].q.some(q => q != '0'));
      if (v.length) {
        L.push((n.length ? n : v)[zart ? 0 : blk % Math.min(2, (n.length ? n : v).length)]);
        continue;
      }
      const o = P.filter(x => XD[x].p == p && XD[x].f.includes('m')),
        o2 = o.filter(x => XD[x].q.some(q => q != '0'));
      const z = o2.length ? o2 : o;
      if (z.length)
        L.push(
          (z.filter(x => XD[x].q.some(q => ['lh', 'kh', 'st'].includes(q))).length
            ? z.filter(x => XD[x].q.some(q => ['lh', 'kh', 'st'].includes(q)))
            : z)[hash(p + S.sp.eq.join()) % 2] || z[0],
        );
    }
  }
  const cap2 = 2 * k,
    seq = [];
  if (L.length > cap2) {
    const st = ((d.lifts.length ? wk : blk) * cap2) % L.length;
    for (let i = 0; i < cap2; i++) seq.push(L[(st + i) % L.length]);
  } else {
    const mx = L.length == 1 && k >= 4 ? 3 : 2;
    for (let r = 0; r < mx; r++) for (const l of L) if (seq.length < cap2) seq.push(l);
  }
  const occ = {},
    cnt = {};
  for (const id of seq) {
    const o = occ[id] || 0;
    let b = -1,
      bs = 1e9;
    for (let i = 0; i < k; i++) {
      if (out[i].length > 1 || out[i].some(e => e.id == id) || (!ok(i, id) && (o || fo.some((_, j) => ok(j, id))))) continue;
      const near = [...out.entries()]
          .filter(([j, e]) => e.some(x => x.id == id))
          .reduce((a, [j]) => a + (Math.abs(i - j) == 1 ? 1 : 0), 0),
        v = out[i].length * 10 + near * 3 + (out[i].some(e => XD[e.id].p == XD[id].p) ? 6 : 0) + i * 0.1;
      if (v < bs) {
        bs = v;
        b = i;
      }
    }
    if (b < 0) continue;
    occ[id] = o + 1;
    const ziel = !!liftG(id),
      [s, r, p] = schm(id, o, c, ziel),
      sec = XD[id].f.includes('s'),
      vo = Math.max(0, diff(mon(today()), m) / 7),
      cu = curLift(id),
      g = liftG(id);
    let kg = null;
    if (p && !ziel && !sec) kg = nextKg(id, r);
    else if (p && cu && !sec) {
      let t = (cu + own(id)) * Math.min(1.15, (1 + stgK()) ** vo);
      if (g) t = Math.min(t, Math.max(cu, g.target) + own(id));
      kg = rnd(t * p - own(id), id) || null;
    }
    out[b].push({ id, sets: s, reps: sec ? 30 : r, kg, main: 1 });
    // gleiche Zählung in leichten Wochen, damit die Übungen im Vierwochenblock gleich bleiben
    XD[id].a.forEach(x => (cnt[x] = (cnt[x] || 0) + 3));
    XD[id].b.forEach(x => (cnt[x] = (cnt[x] || 0) + 1.5));
  }
  const bs = [6, 9, 12][S.sp.lvl - 1],
    T = {};
  for (const x in MU) {
    T[x] = (['bi', 'tr', 'wa'].includes(x) ? bs * 0.5 : bs) * (['qu', 'ha', 'gl', 'wa'].includes(x) && endu >= 3 ? 0.6 : 1);
    if (S.sp.roll && ['qu', 'ha', 'gl', 'wa'].includes(x)) T[x] = 0;
    if (d.mus.includes(x)) T[x] += 6;
    if (S.sp.roll && x == 'rü') T[x] *= 1.5;
  }
  const best1 = ['studio', 'kh', 'lh'].some(q => S.sp.eq.includes(q)),
    tier = x =>
      x.q.some(q => ['st', 'lh', 'kh', 'kb'].includes(q))
        ? 1.5
        : id0(x) && S.sp.lvl > 1 && best1
          ? -2
          : x.f.includes('w')
            ? 1.5
            : x.q.includes('ba')
              ? best1
                ? -2.5
                : 1
              : 0,
    id0 = x => ['apull', 'kpush', 'bsquat', 'trow', 'box', 'bridge', 'push', 'dpush', 'pike', 'bdip', 'dia'].includes(x.id),
    lei = x =>
      (GUT.has(x.id) ? 2.6 : 0) +
      (zart
        ? (x.q.includes('st') ? 1.5 : 0) -
          (x.q.includes('lh') && !x.q.includes('st') ? 3 : 0) -
          (['kbpress', 'sldl', 'pendsq', 'hack', 'dead', 'suit', 'mount'].includes(x.id) ? 3 : 0)
        : 0);
  const used = {};
  for (let r = 0; r < 8; r++)
    for (let i = 0; i < k; i++) {
      const S1 = out[i];
      if (S1.length >= (S.sp.lvl < 2 ? 7 : 9)) continue;
      let b = null,
        bv = -1e9;
      for (const id of P) {
        const x = XD[id];
        if (S1.some(e => e.id == id) || (x.f.includes('a') && S.sp.lvl < 3) || !ok(i, id)) continue;
        const mus =
          x.a.reduce((a, q) => a + Math.max(0, T[q] - (cnt[q] || 0)), 0) / x.a.length +
          (0.3 * x.b.reduce((a, q) => a + Math.max(0, T[q] - (cnt[q] || 0)), 0)) / (x.b.length || 1);
        if (mus <= 0 && !isFav(id) && (S1.length >= 6 || x.a.some(q => !T[q]))) continue;
        let v =
          (isFav(id) && !used[id] ? 14 : 0) +
          mus -
          (used[id] || 0) * 4 -
          S1.filter(e => XD[e.id].a.some(q => x.a.includes(q))).length * 2 -
          (x.p != 'iso' && x.p != 'co' && S1.some(e => XD[e.id].p == x.p && XD[e.id].a[0] == x.a[0]) ? 3 : 0) -
          (LEG(id) && S1.filter(e => LEG(e.id)).length > 1 ? 4 : 0) +
          tier(x) +
          lei(x) +
          (hash(id + blk) % 100) / 80;
        if (id == 'farmer') v -= 2;
        if (v > bv) {
          bv = v;
          b = id;
        }
      }
      if (!b) continue;
      const x = XD[b],
        st = 2,
        rp = x.f.includes('s') ? 30 : x.p == 'iso' ? 12 : 10;
      S1.push({ id: b, sets: st, reps: rp, kg: gentle() ? null : nextKg(b, rp) });
      used[b] = (used[b] || 0) + 1;
      x.a.forEach(q => (cnt[q] = (cnt[q] || 0) + st));
      x.b.forEach(q => (cnt[q] = (cnt[q] || 0) + st * 0.5));
    }
  const rk = e => (e.main ? 0 : XD[e.id].p == 'co' ? 3 : XD[e.id].p == 'iso' ? 2 : 1);
  out.forEach(o => o.sort((a, b) => rk(a) - rk(b)));
  return { out, notes };
}
// Kürzt ein Krafttraining auf die verfügbare Zeit: erst Supersätze, dann weniger Sätze, dann weniger Übungen
const warm = min => Math.min(age() >= 60 ? 10 : 8, Math.max(4, Math.round(min * 0.2)));
function fitT(ex, min) {
  ex = clean(ex).filter(e => XD[e.id]);
  const f0 = ex[0],
    mn = e => (e == f0 || e.main) && e.reps < 7,
    est = ss => warm(min) + ex.reduce((t, e) => t + e.sets * (mn(e) ? 3.6 : ss ? 1.7 : 2.6), 0);
  let ss = est(false) > min && ex.filter(e => !mn(e)).length > 1,
    g = 0;
  while (est(ss) > min && g++ < 60) {
    const ac = ex.filter(e => !mn(e)),
      l = ac.at(-1);
    if (l && ac.some(e => e.sets > 2)) ac.forEach(e => (e.sets = Math.min(e.sets, 2)));
    else if (l && ac.length > 2) ex.splice(ex.indexOf(l), 1);
    else {
      const big = ex.filter(mn).sort((a, b) => b.sets - a.sets)[0];
      if (big?.sets > 3) big.sets--;
      else if (l) ex.splice(ex.indexOf(l), 1);
      else if (ex.length > 1) ex.pop();
      else if (ex[0]?.sets > 1) ex[0].sets--;
      else break;
    }
  }
  const ac = ex.filter(e => !mn(e));
  if (ac.length < 2) ss = false;
  ex.forEach(e => delete e.sg);
  if (ss)
    ac.forEach((e, i) => {
      if (i < ac.length - (ac.length % 2)) e.sg = 1 + (i >> 1);
    });
  return { ex, ss, est: Math.round(est(ss)) };
}
const LEG = id => ['sq', 'hi', 'lu'].includes(XD[id]?.p);
// Nächster Schritt: nie mehr als etwa ein Zehntel auf einmal
const stufe = (id, k) => {
  const x = XD[id],
    g = LEG(id) ? (x?.q.includes('lh') || x?.q.includes('st') ? 5 : 2) : x?.q.includes('lh') ? 2.5 : 1;
  return Math.min(g, Math.max(x?.q.includes('lh') && k >= 20 ? 2.5 : 1, Math.round(k * 0.1)));
};
function nextKg(id, reps) {
  const l = lastEx(id);
  if (!l || XD[id]?.f.includes('s')) return null;
  const mx = e => Math.max(...e.sets.map(s => num(s.kg))),
    z0 = num(l.e.goalReps) || reps,
    ok = (e, z) => e.sets.every(s => num(s.reps) >= z),
    weit = e => e.sets.reduce((a, s) => a + Math.min(z0, num(s.reps)), 0) < z0 * e.sets.length * 0.75;
  let k = mx(l.e);
  if (!k) return null;
  if (ok(l.e, z0) && !(l.w.rpe >= 9)) k += stufe(id, k);
  else if (!ok(l.e, z0)) {
    const v = lastEx(id, l.w);
    // Deutlich verfehlt oder zweimal hintereinander nicht geschafft: etwas leichter neu aufbauen
    if (weit(l.e) || (v && mx(v.e) >= k && !ok(v.e, num(v.e.goalReps) || z0))) k *= 0.93;
  }
  const p = diff(l.w.date, today());
  if (p > 28) k *= p > 70 ? 0.8 : 0.9;
  if (z0 != reps) k = (k * (1 + z0 / 30)) / (1 + reps / 30);
  return rnd(k, id) || null;
}
const paceS = (sp, p) => (sp == 'run' ? hms(p) + '/km' : sp == 'bike' ? de(3600 / p, 0) + ' km/h' : hms(p / 10) + '/100 m');
// Trainingstempo: wer regelmäßig trainiert, wird in kleinen Schritten schneller, höchstens bis zum Zieltempo. Nach einer Pause ruhiger
function formT(sp, g, D) {
  const c = curEnd(g || { sport: sp, km: D, start: 0 }),
    st = stand(sp),
    p = st.n && st.p > 2 ? 1 + Math.min(0.06, (st.p - 2) * 0.015) : 1;
  if (!g?.target || gentle()) return c * p;
  const m0 = mon(today()),
    d0 = g.d0 || S.start || m0,
    wo = new Set();
  for (let i = W.length - 1; i >= 0 && W[i].date >= d0; i--)
    if (W[i].km && W[i].date < m0 && spKey(W[i]) == sp && !(W[i].rpe >= 9)) wo.add(mon(W[i].date));
  const n = wo.size + (wkM ? Math.max(0, diff(m0, wkM) / 7) : 0),
    t = startOf(g) * (1 - Math.min(0.06, n * [0.003, 0.002, 0.0012][S.sp.lvl - 1]));
  return Math.min(c, Math.max(g.target, t)) * p;
}
function endPace(sp, g, f) {
  const E = END[sp],
    D = g?.km || (sp == 'run' ? 10 : sp == 'bike' ? 40 : 1),
    T = formT(sp, g, D),
    P = d => riegel(T, D, d, E.x) / d;
  return f(P, D, T, E);
}
// Lockeres Tempo: schnelle Läufer bremsen stärker ab als langsame
const easyP = (sp, P) => {
  const m = P(END[sp].ref);
  return m * (sp == 'run' ? cap(1.2 - (m - 255) * 0.0012, 1.06, 1.2) : sp == 'bike' ? 1.15 : 1.1);
};
const easyPace = (sp = 'run') =>
  endPace(sp, S.goals.filter(g => g.k == 'end' && g.sport == sp).sort((a, b) => (a.date < b.date ? -1 : 1))[0], P =>
    easyP(sp, P),
  );
// ---------- Umfang: vom heutigen Stand in kleinen Schritten, vor dem Ziel weniger, danach Erholung
const weich = () => S.sp.lvl < 2 || age() >= 60 || (age() && age() < 18) || gentle();
// Lastwochen zwischen zwei Wochen, jede vierte Woche ist leicht
const lastN = w => w - Math.floor(w / 4);
// Was lief zuletzt? v Wochenumfang, l längste Einheit, p Wochen Pause, n Einheiten. Längere Pausen zählen ab
let stdC = {},
  stdK = '';
function stand(sp) {
  const k = rev + today() + (WL ? 1 : 0);
  if (stdK != k) {
    stdC = {};
    stdK = k;
  }
  if (stdC[sp]) return stdC[sp];
  const m0 = mon(today()),
    v = Array(13).fill(0),
    l = Array(13).fill(0);
  let n = 0,
    alt = false;
  for (let i = W.length - 1; i >= 0; i--) {
    const w = W[i],
      q = Math.ceil(diff(w.date, m0) / 7);
    if (q > 12) break;
    if (q < 1 || !w.km || w.gpsBad || spKey(w) != sp) continue;
    v[q] += w.km;
    l[q] = Math.max(l[q], w.km);
    n++;
    if (w.date < (S.start || m0)) alt = true;
  }
  const z = q => (q < 5 ? 1 : Math.max(0.5, 1 - (q - 4) * 0.06)),
    p = n ? v.findIndex(x => x > 0) - 1 : 99,
    pf = p < 2 ? 1 : p < 3 ? 0.85 : p < 4 ? 0.75 : 0.65,
    j = v.slice(1, 5).filter(x => x > 0),
    b3 = j
      .sort((a, b) => b - a)
      .slice(0, 3)
      .reduce((a, x, _, q) => a + x / q.length, 0);
  let vv = Math.max(...v.map((x, q) => x * z(q)));
  if (b3) vv = Math.min(vv, b3 * 1.2);
  return (stdC[sp] = { v: vv * pf, l: Math.max(...l.map((x, q) => x * z(q))) * pf, p, n, alt });
}
// Zielgruppe: ab Sp Wochen vorher wird gezielt aufgebaut, tp sind die Anteile der letzten Wochen
const zielW = (sp, D) =>
  sp == 'run'
    ? D >= 30
      ? { sp: 18, tp: [0.35, 0.55, 0.78] }
      : D >= 16
        ? { sp: 14, tp: [0.45, 0.7] }
        : { sp: D >= 8 ? 12 : 10, tp: [0.6] }
    : sp == 'bike'
      ? { sp: D >= 100 ? 16 : 12, tp: D > 60 ? [0.45, 0.7] : [0.6] }
      : { sp: 12, tp: D > 2 ? [0.5, 0.75] : [0.6] };
// Von mehreren Strecken führt die nächste. Ein größeres Ziel übernimmt, sobald sein Aufbau begonnen hat
const hauptG = (l, m) => l.reduce((a, g) => (g.km > a.km * 1.3 && diff(m, g.date) / 7 <= zielW(g.sport, g.km).sp ? g : a), l[0]);
// Nach einem Wettkampf: fr Tage ganz frei, ru Tage nur ruhig, f Anteil am Umfang
function nachW(d) {
  let r = null;
  for (const g of S.goals) {
    if (g.k != 'end' || !(g.date < d)) continue;
    const t = diff(g.date, d),
      c =
        g.sport == 'run'
          ? g.km >= 30
            ? 3
            : g.km >= 16
              ? 2
              : g.km >= 8
                ? 1
                : 0
          : g.sport == 'bike'
            ? g.km >= 150
              ? 2
              : g.km >= 60
                ? 1
                : 0
            : g.km >= 3
              ? 1
              : 0,
      fr = [1, 2, 3, 5][c],
      ru = [3, 5, 10, 16][c];
    if (t > [3, 5, 17, 24][c]) continue;
    const x = { c, fr: t <= fr, ru: t <= ru, f: t <= ru ? [0.8, 0.75, 0.6, 0.5][c] : 0.78 };
    if (!r || x.f < r.f || x.fr) r = x;
  }
  return r;
}
function volume(sp, g, date, wk, r) {
  const L = S.sp.lvl - 1,
    D = g?.km || 0,
    f = farOf(sp),
    a = age(),
    af = (a >= 70 ? 0.7 : a >= 60 ? 0.85 : 1) * (gentle() ? 0.8 : 1),
    m = mon(date),
    w0 = wkNo(mon(today())),
    st = stand(sp);
  const TB = {
    run: [
      [0.01, [12, 20, 30], [6, 9, 12]],
      [8, [20, 32, 48], [9, 13, 16]],
      [16, [26, 40, 58], [12, 18, 21]],
      [30, [34, 50, 72], [18, 22, 25]],
      [44, [45, 62, 90], [28, 32, 34]],
      [1e9, [55, 78, 110], [34, 40, 44]],
    ],
    bike: [
      [0.01, [40, 70, 100], [30, 45, 60]],
      [60, [80, 140, 200], [60, 90, 120]],
      [120, [120, 190, 270], [90, 120, 150]],
      [1e9, [170, 260, 350], [130, 170, 200]],
    ],
    swim: [
      [0.01, [1.5, 3, 4.5], [1, 1.6, 2.2]],
      [2, [3, 6, 10], [2, 2.8, 3.5]],
      [1e9, [5, 9, 14], [3.5, 4.5, 5]],
    ],
  }[sp].find(x => D < x[0]);
  let pk = TB[1][L] * af,
    mx = TB[2][L] * af;
  // Wer nur ankommen will, muss im Training nicht viel weiter als die Strecke selbst
  if (D && D < 16 && !g.target && sp == 'run') mx = Math.min(mx, D * 1.25);
  if (a && a < 18 && sp == 'run') {
    pk = Math.min(pk, 40);
    mx = Math.min(mx, 15);
  }
  const sh = { run: [3, 8, 14], bike: [20, 40, 70], swim: [0.6, 1.2, 2] }[sp][L],
    ob = { run: [8, 13, 18], bike: [40, 70, 110], swim: [1, 2, 3] }[sp][L],
    an = [1, 0.6, 0.46, 0.4, 0.36, 0.33][cap(r, 1, 6) - 1],
    l0 = (f ? cap(f * (sp == 'run' ? 0.75 : 0.65), Math.min(sh, f), ob) : sh) * af,
    v0 = l0 / an,
    inc = a >= 60 || (a && a < 18) || gentle() ? 1.06 : 1.08,
    plus = { run: 0.9, bike: 4, swim: 0.1 }[sp] * (a >= 60 || gentle() ? 0.6 : 1),
    neu = !st.alt && S.start && diff(S.start, mon(today())) < 21,
    log = st.n > 1,
    v1 = log ? Math.max(st.v, neu ? v0 : 0, v0 * 0.5) : v0,
    l1 = log ? Math.max(st.l, neu ? l0 : 0, l0 * 0.5) : l0,
    // so viele Steigerungen liegen zwischen heute und dieser Woche
    n = Math.max(0, lastN(wk + 1) - lastN(w0) - (log ? 0 : 1)),
    z = zielW(sp, D),
    wl = g?.date ? Math.round(diff(m, mon(g.date)) / 7) : 99,
    x = g?.date ? cap((z.sp - wl) / (z.sp - z.tp.length - 1), 0, 1) : D ? 1 : 0;
  pk = Math.max(pk, Math.min(v1, pk * 1.5));
  mx = Math.max(mx, Math.min(l1, mx * 1.15));
  const fl = D ? 1 : 1.6,
    v = Math.min(Math.max(v1 * inc ** n, v1 + plus * n), Math.max(pk * Math.min(1, (0.62 + 0.38 * x) * fl), Math.min(v1, pk))),
    anM = [1, 0.7, D >= 30 ? 0.64 : 0.58, 0.48, 0.42, 0.38][cap(r, 1, 6) - 1],
    long = Math.min(
      Math.max(l1 * inc ** n, l1 + plus * n),
      Math.max(mx * Math.min(1, (0.55 + 0.45 * x) * fl), Math.min(l1, mx)),
      Math.max(v * anM, l0 * 0.9),
    ),
    // kleinere Wettkämpfe auf dem Weg: in der Woche davor etwas weniger
    zw = S.goals.some(q => q != g && q.k == 'end' && q.date && q.date >= m && q.date <= add(m, 6)),
    tp = wl >= 0 && wl < z.tp.length ? z.tp[wl] : zw ? 0.75 : 1,
    nw = nachW(date),
    de4 = wk % 4 == 3 ? (v < (sp == 'run' ? 12 : sp == 'bike' ? 60 : 1.5) ? 0.85 : 0.75) : 1;
  return { v, long, f: Math.min(de4, tp, nw ? nw.f : 1), tp, wl, ru: !!nw?.ru, n };
}
// Laufen und Gehen im Wechsel, bis es am Stück geht. Alle vier Läufe eine Stufe weiter
const GEH = [
  [1.3, '1 Min. laufen, 2 Min. gehen'],
  [1.25, '2 Min. laufen, 2 Min. gehen'],
  [1.2, '3 Min. laufen, 2 Min. gehen'],
  [1.13, '4 Min. laufen, 1 Min. gehen'],
  [1.08, '6 Min. laufen, 1 Min. gehen'],
  [1.05, '8 Min. laufen, 1 Min. gehen'],
];
const gehS = (sp, g, m, r) => {
  if (sp != 'run' || S.sp.roll || S.sp.lvl > 1 || g?.start || farOf('run') >= 5) return null;
  const n = W.filter(w => spKey(w) == 'run').length + Math.max(0, diff(mon(today()), m) / 7) * r;
  return GEH[Math.floor(n / 4)] || null;
};
function endur(sp, sub, g, date, min, r, longMin, wk, nq = r > 2 ? 1 : 0) {
  return endPace(sp, g, (P, D, T, E) => {
    const ge = gehS(sp, g, mon(date), r),
      easy = easyP(sp, P) * (ge ? ge[0] : 1),
      left = g && g.date > date ? diff(date, g.date) : 999,
      c = wk % 4,
      slow = gentle(),
      L = S.sp.lvl - 1,
      V = volume(sp, g, date, wk, r),
      ww = left < 7,
      nb = Math.min(999, ...S.goals.filter(q => q.k == 'end' && q.date > date).map(q => diff(date, q.date)));
    const rd = x => Math.max(E.min, Math.round(x / E.step) * E.step),
      fit = p => Math.floor((min * 60) / p / E.step + 1e-6) * E.step;
    const mxm = sp == 'run' && D < 50 ? [185, 195, 205][L] : 999,
      lk = Math.min(V.long, (Math.min(longMin, mxm) * 60) / easy) * V.f,
      v = V.v * V.f,
      q0 = { run: [5, 8, 10], bike: [20, 30, 40], swim: [1, 1.8, 2.4] }[sp][L] + (sp == 'run' ? Math.min(4, V.n * 0.3) : 0),
      qk =
        Math.min(q0, r > 2 ? Math.max(V.v * 0.32, { run: 5, bike: 15, swim: 1 }[sp]) : q0) * (V.f < 1 ? Math.max(0.7, V.f) : 1),
      flo = Math.min({ run: [2, 5, 7], bike: [10, 20, 30], swim: [0.6, 1.2, 1.8] }[sp][L], V.long * 0.7) * V.f,
      lmin = sp == 'run' ? (D >= 21 ? [8, 13, 14] : D >= 10 ? [6, 9, 11] : [5, 7, 9])[L] : 0;
    // Wettkampfwoche: nichts Langes mehr, Tempo nur kurz und mit Abstand. Nach dem Wettkampf erst ruhig
    if (
      V.ru ||
      (ww && sub == 'long') ||
      (left < (D >= 30 && sp == 'run' ? 4 : 3) && sub != 'easy') ||
      (nb < 3 && sub != 'easy') ||
      (nb < 4 && sub == 'long')
    )
      sub = 'easy';
    let km,
      p = easy,
      t,
      x,
      seg;
    const u = E.step >= 5 ? 0 : 1;
    if (
      (sub == 'qual' || sub == 'tempo') &&
      (slow ||
        (S.sp.lvl < 2 && (stand(sp).n < 10 || farOf(sp) < (sp == 'run' ? 5 : 1)) && wk < 4) ||
        ge ||
        (min * 60) / easy < (sp == 'run' ? 5 : E.min * 2.2))
    )
      sub = 'easy';
    const st = sub == 'tempo' && c % 2 == 1 && r > 2;
    if (st) sub = 'easy';
    if (sub == 'long') {
      km = lk;
      t =
        sp == 'swim'
          ? 'Lange Einheit'
          : sp == 'bike'
            ? 'Lange Ausfahrt'
            : Math.round(km) >= (sp == 'run' ? Math.max(L ? 8 : 4, lmin * (V.f < 1 ? 0.7 : 1)) : 0)
              ? 'Langer Lauf'
              : 'Dauerlauf';
      const e = c == 2 && D > 20 && g?.target && sp == 'run' && V.wl < 14 && V.wl > 0 && !(age() && age() < 18);
      x = e
        ? `Letzte ${Math.max(2, Math.round(km / 4))} km im Zieltempo (${paceS(sp, g.target / D)}), sonst locker`
        : 'Gleichmäßig und locker, du kannst dich dabei unterhalten';
      seg = e
        ? [
            [0.75, 45],
            [0.25, 82],
          ]
        : [[1, 45]];
    } else if (sub == 'qual' && c % 2 == 0) {
      const q = P(sp == 'run' ? 5 : sp == 'bike' ? 20 : 0.4);
      p = q;
      t = 'Intervalle';
      if (sp == 'bike') {
        const n = cap(Math.floor((min - 25) / 7), 2, V.f < 1 ? 3 : [4, 6, 8][L]);
        km = Math.min(fit(easy), rd((25 * 60) / easy + n * ((4 * 60) / q + (3 * 60) / easy)));
        x = `15 Min. einfahren, ${n} × 4 Min. mit ${paceS(sp, q)}, je 3 Min. locker, ausfahren`;
        seg = [
          [15, 40],
          ...Array.from({ length: n }, () => [
            [4, 92],
            [3, 30],
          ]).flat(),
          [8, 35],
        ];
      } else if (sp == 'swim') {
        const n = cap(Math.round(qk * 5), 3, 16);
        km = Math.min(fit(easy), n * 0.1 + 0.4);
        const m = Math.max(2, Math.round((km - 0.4) * 10));
        x = `200 m einschwimmen, ${m} × 100 m in ${hms(q / 10)}, je 20 Sek. Pause, 200 m ausschwimmen`;
        seg = [
          [2, 40],
          ...Array.from({ length: m }, () => [
            [1, 92],
            [0.4, 25],
          ]).flat(),
          [2, 35],
        ];
      } else {
        const n = ww ? 3 : cap(Math.round([3, 4, 6][L] + V.n * 0.2), 3, 8);
        km = Math.min(fit(easy), Math.round(Math.min(n + 3, Math.max(5, qk + 1)) * (V.f < 1 && !ww ? 0.8 : 1)));
        const m = Math.max(1, Math.round(km - 3));
        x = `2 km einlaufen, ${m} × 1.000 m in ${paceS(sp, q)} mit 2 bis 3 Min. Trabpause, auslaufen`;
        seg = [
          [2, 40],
          ...Array.from({ length: m }, () => [
            [1, 95],
            [0.4, 28],
          ]).flat(),
          [1, 34],
        ];
      }
    } else if (sub == 'qual' || sub == 'tempo') {
      const d1 = D * (3600 / T) ** (1 / E.x),
        q = 3600 / d1;
      p = q;
      t = sp == 'bike' ? 'Schwellenfahrt' : sp == 'swim' ? 'Temposchwimmen' : 'Tempolauf';
      km = Math.min(ww ? Math.min(qk, 6) : qk, fit(easy));
      km = Math.min(rd(km), fit(easy));
      const f = km * (sp == 'run' ? 0.6 : 0.5);
      x = `Locker einrollen, ${de(Math.max(E.step >= 1 ? E.step : 0.2, Math.round(f / E.step) * E.step))} km in ${paceS(sp, q)}, locker ausklingen`;
      if (sp == 'run') x = x.replace('einrollen', 'einlaufen');
      seg = [
        [2, 40],
        [4, 78],
        [1.2, 34],
      ];
    } else {
      km = Math.min(Math.max(flo, Math.min((v - (r > 1 ? lk : 0) - nq * qk) / Math.max(1, r - 1 - nq), lk * 0.85)), fit(easy));
      if (ww)
        km = Math.min(
          fit(easy),
          Math.max(
            { run: [2, 4, 5], bike: [10, 15, 20], swim: [0.6, 0.8, 1] }[sp][L],
            Math.min(km, { run: left < 3 ? [3, 4, 5] : [4, 6, 8], bike: [15, 20, 30], swim: [0.8, 1, 1.4] }[sp][L]),
          ),
        );
      t = sp == 'bike' ? 'Lockere Fahrt' : sp == 'swim' ? 'Technik und locker' : 'Lockerer Lauf';
      x = slow
        ? 'Nur nach ärztlicher Freigabe, ganz ruhig'
        : st && !slow && sp == 'run'
          ? 'Ruhig, zum Schluss 5 × 20 Sek. zügige Steigerungen'
          : 'Ruhig bleiben, du sollst dich danach frisch fühlen';
      seg = [[1, 42]];
    }
    km = Math.min(rd(km), Math.max(E.step, fit(easy)));
    if (ge && ['Lockerer Lauf', 'Langer Lauf', 'Dauerlauf'].includes(t)) x = `Im Wechsel ${ge[1]}. ` + x;
    if (ww && t == 'Lockerer Lauf') x = 'Nur locker, damit du am Ziel frisch bist';
    else if (V.ru) x = 'Ganz ruhig. Dein Körper erholt sich noch vom Wettkampf';
    if (S.sp.roll && sp == 'run')
      t = t
        .replace('Dauerlauf', 'Dauerfahrt')
        .replace('Lauf', 'Fahrt')
        .replace('Lockerer', 'Lockere')
        .replace('Langer', 'Lange')
        .replace('TempoFahrt', 'Tempofahrt')
        .replace('Tempolauf', 'Tempofahrt');
    return {
      type: E.type,
      sp,
      sport: S.sp.roll ? (sp == 'run' ? 'Rollstuhlsport' : sp == 'bike' ? 'Handbike' : E.n) : E.n,
      title: t,
      km: Math.round(km * 10) / 10,
      pace: p,
      paceT: paceS(sp, p),
      text: x,
      seg,
      hard: t == 'Intervalle' || (t == 'Dauerlauf' && km > 9 && !slow) || /Tempo|Schwelle/.test(t) || t.startsWith('Lang'),
      est: Math.min(min, Math.max(1, Math.round((km * easy) / 60))),
    };
  });
}
const WC = new Map();
let WCr = -1;
// Der Wochenplan rechnet mit dem Tagebuch bis zum letzten Montag. So springt er nicht bei jedem Eintrag
let WL = null,
  bisK = '',
  bisW = null,
  bisL = [];
const bisMo = () => {
  const m = mon(today()),
    k = rev + m;
  if (bisK != k || bisW != W) {
    bisL = W.filter(w => w.date < m);
    bisK = k;
    bisW = W;
  }
  return bisL;
};
const week = m => {
  const p = wkM,
    neu = !WL;
  wkM = m;
  if (neu) {
    WL = W;
    W = bisMo();
  }
  try {
    return week0(m);
  } finally {
    wkM = p;
    if (neu) {
      W = WL;
      WL = null;
    }
  }
};
function week0(m) {
  if (WCr != rev + today()) {
    WC.clear();
    WCr = rev + today();
  }
  if (WC.has(m)) return WC.get(m);
  const r = { days: {}, notes: [] };
  WC.set(m, r);
  if (!S.start) return r;
  const wk = wkNo(m),
    D = [0, 1, 2, 3, 4, 5, 6].flatMap(i => slots(add(m, i)).map(x => ({ ...x, i }))),
    fx = D.filter(x => x.a.fix);
  const race = S.goals.filter(g => g.date && g.k != 'hab' && g.k != 'mus' && g.k != 'bw'),
    rOn = d => race.find(g => g.date == d),
    near = d => race.some(g => g.date == add(d, 1)) || !!nachW(d)?.fr;
  for (const x of fx)
    if (!rOn(x.d)) {
      const z = SPO(x.a.fix);
      r.days[x.key] = {
        type: z[1],
        sport: x.a.fix,
        fix: true,
        title: x.a.fix,
        text: 'Fester Termin',
        ex: z[1] == 'gym' ? [] : null,
        est: num(x.a.min) || 60,
      };
    }
  for (const d of [0, 1, 2, 3, 4, 5, 6].map(i => add(m, i))) {
    const g = rOn(d);
    if (!g) continue;
    r.days[d] =
      g.k == 'end'
        ? {
            type: END[g.sport].type,
            sp: g.sport,
            sport: END[g.sport].n,
            title: 'Wettkampftag',
            text: gname(g),
            km: g.km,
            pace: (g.target || curEnd(g)) / g.km,
            paceT: paceS(g.sport, (g.target || curEnd(g)) / g.km),
            est: Math.round((g.target || curEnd(g)) / 60),
            race: true,
            seg: [[1, 90]],
          }
        : g.k == 'lift'
          ? {
              type: 'gym',
              title: 'Tag der Wahrheit',
              text: gname(g),
              ex: [
                { id: subst(g.ex) || g.ex, sets: 3, reps: 1, kg: subst(g.ex) == g.ex && !gentle() ? g.target : null, main: 1 },
              ],
              est: 60,
              race: true,
            }
          : { type: 'other', sport: 'Anderes', title: 'Zieltag', text: gname(g), est: 60, race: true };
    // Mehrere Ziele am selben Tag: Triathlon oder ein Kraftwettkampf mit mehreren Übungen
    const al = race.filter(x => x.date == d);
    if (al.length > 1) {
      const e = al.filter(x => x.k == 'end').sort((a, b) => 'swim bike run'.indexOf(a.sport) - 'swim bike run'.indexOf(b.sport)),
        li = al.filter(x => x.k == 'lift').sort((a, b) => 'squat bench dead'.indexOf(a.ex) - 'squat bench dead'.indexOf(b.ex));
      if (e.length > 1)
        r.days[d] = {
          type: 'other',
          sport: e.length > 2 ? 'Triathlon' : 'Anderes',
          title: 'Wettkampftag',
          text: al.map(gname).join(', '),
          est: Math.round(e.reduce((a, x) => a + (x.target || curEnd(x)), 0) / 60) + 5,
          race: true,
        };
      else if (li.length > 1 && li.length == al.length)
        r.days[d] = {
          ...r.days[d],
          text: li.map(gname).join(', '),
          ex: li
            .map(x => {
              const q = subst(x.ex);
              return { id: q || x.ex, sets: 3, reps: 1, kg: q == x.ex && !gentle() ? x.target : null, main: 1 };
            })
            .filter((x, i, a) => a.findIndex(y => y.id == x.id) == i),
          est: 40 + li.length * 20,
        };
      else r.days[d] = { ...r.days[d], text: al.map(gname).join(', ') };
    }
    if (r.days[d].type == 'gym' && weich()) r.days[d].warn = 'Nur mit einer erfahrenen Person an deiner Seite.';
  }
  let fr = D.filter(x => !x.a.fix && !rOn(x.d) && !near(x.d));
  const busyD = new Set(Object.keys(r.days).map(k => k.slice(0, 10))),
    ds = S.plan?.mode == 'fix' ? [] : demands(m),
    wa = ds.length ? spWahl(ds) : [],
    wSum = wa.reduce((a, x) => a + x.n, 0),
    eig = wa.some(x => x.own),
    lim0 = gentle() ? 4 : eig && wSum > 4 ? 6 : Math.max([4, 6, 6][S.sp.lvl - 1], Math.min(6, busyD.size + 1)),
    lim = S.tage ? Math.max(busyD.size, Math.min(gentle() ? 4 : 6, S.tage)) : lim0,
    maxS = Math.max(
      gentle() ? 0 : 1,
      (gentle() ? 4 : Math.max(eig ? Math.min(12, wSum) : 0, [5, 9, 12][S.sp.lvl - 1])) - Object.keys(r.days).length,
    );
  ds.forEach((d, i) => {
    d.sp = wa[i].sp;
    d.ideal = wa[i].n;
    d.why = wa[i].why;
    d.own = wa[i].own;
  });
  if (S.plan?.mode == 'fix') {
    const seq = S.plan.seq || [],
      n = seq.length;
    if (!n) return r;
    const all = D.filter(x => !x.a.fix),
      N = all.length;
    all.forEach((x, i) => {
      if (rOn(x.d) || near(x.d)) return;
      let j = N <= n ? (wk * N + i) % n : seq.map((_, j) => Math.floor((j * N) / n)).indexOf(i);
      if (j < 0) return;
      const s = seq[j],
        min = num(x.a.min) || 60;
      if (s.type == 'other') {
        const z = SPO(s.sport);
        r.days[x.key] = {
          type: z[1] == 'gym' ? 'other' : z[1],
          sport: s.sport,
          title: s.title,
          text: s.text || '',
          est: Math.min(min, num(s.min) || 60),
          ex: null,
        };
        return;
      }
      if (s.type != 'gym' && s.sub) {
        const sp = s.type,
          g = s.D ? { k: 'end', sport: sp, km: num(s.D), target: 0, start: 0, v2: 1, date: '' } : null;
        r.days[x.key] = endur(sp, s.sub, g, x.d, min, seq.filter(q => q.type == s.type).length, min, wk);
        if (s.f) r.days[x.key].text = s.f + '. ' + r.days[x.key].text;
        return;
      }
      if (s.type != 'gym') {
        const sp = s.type == 'bike' ? 'bike' : s.type == 'swim' ? 'swim' : 'run',
          E = END[sp],
          p = easyPace(sp),
          km = Math.max(E.step, Math.min(num(s.km) || 5, Math.floor((min * 60) / p / E.step) * E.step));
        r.days[x.key] = {
          type: E.type,
          sp,
          sport: E.n,
          title: /^Lang|^Läng/.test(s.title) && (km < num(s.km) * 0.7 || (sp == 'run' && km < 4)) ? 'Lockerer Lauf' : s.title,
          km: Math.round(km * 10) / 10,
          pace: p,
          paceT: paceS(sp, p),
          text: s.text || 'Locker bleiben',
          est: Math.min(min, Math.max(1, Math.round((km * p) / 60))),
          seg: [[1, 45]],
        };
      } else {
        const fv = (S.fav || []).filter(id => allowed(id) && !seq.some(q => q.ex?.some(e => e.id == id))),
          gi = seq.slice(0, j).filter(q => q.type == 'gym').length,
          gn = seq.filter(q => q.type == 'gym').length,
          ex = [
            ...s.ex.slice(0, 1),
            ...fv
              .filter((_, i) => i % gn == gi % gn)
              .slice(0, 2)
              .map(id => ({ id, sets: 2, reps: XD[id].f.includes('s') ? 30 : 10 })),
            ...s.ex.slice(1),
          ]
            .map((e, i) => ({
              id: subst(e.id),
              sets: num(e.sets) || 3,
              reps: num(e.reps) || 10,
              kg: 0,
              main: i < 1,
              k: num(e.kg),
              o: e.id,
            }))
            .filter((e, i, a) => e.id && a.findIndex(y => y.id == e.id) == i)
            .map(({ k, o, ...e }) => ({
              ...e,
              kg: gentle() ? null : Math.max(o == e.id ? k : 0, nextKg(e.id, e.reps) || 0) || null,
            }));
        if (!ex.length) return;
        if (ex.some((e, i) => !s.ex.some(q => q.id == e.id)))
          r.notes.push(['Übungen getauscht', 'Einige Übungen aus dem Plan passen nicht zu deinen Angaben und wurden ersetzt.']);
        r.days[x.key] = { type: 'gym', sport: 'Krafttraining', title: s.title, ...fitT(ex, min) };
      }
    });
    return r;
  }
  // Mindestens ein ganzer Ruhetag, danach Obergrenze für Einheiten pro Woche
  const dm = d => fr.filter(x => x.d == d).reduce((a, x) => a + num(x.a.min || 60), 0),
    newD = [...new Set(fr.map(x => x.d))].filter(d => !busyD.has(d)).sort((a, b) => dm(b) - dm(a) || (a < b ? -1 : 1)),
    keepD = new Set([...busyD, ...tageW(newD, Math.max(0, lim - busyD.size), dm, busyD)]);
  r.moegl = new Set([...busyD, ...newD]).size;
  fr = fr.filter(x => keepD.has(x.d));
  if (fr.length > Math.max(0, maxS)) {
    const o = [...fr]
      .sort((a, b) => a.key.length - b.key.length || num(b.a.min || 60) - num(a.a.min || 60))
      .slice(0, Math.max(0, maxS));
    fr = fr.filter(x => o.includes(x));
  }
  const got = allot(ds, fr.length, S.sp.ab ? (wk >> 1) + (wk % 2) : wk);
  r.ds = ds.map((d, i) => ({ ...d, got: got[i] }));
  if (!fr.length) return r;
  if (ds.length > fr.length)
    r.notes.push([
      'Mehr Ziele als Termine',
      `${ds.length} Schwerpunkte teilen sich ${fr.length} ${fr.length == 1 ? 'Termin' : 'Termine'}. Sie wechseln sich wochenweise ab, wichtige Ziele kommen öfter dran.`,
    ]);
  if (eig && wSum > fr.length && ds.length <= fr.length)
    r.notes.push([
      'Dein Split braucht mehr Platz',
      `Gewählt sind ${wSum} Einheiten, diese Woche passen ${fr.length}. Der Rest wechselt durch. Trag mehr Zeiten ein oder nimm einen kleineren Split.`,
    ]);
  const items = [],
    gi = ds.findIndex(d => d.k == 'gym'),
    en = ds.reduce((a, d, i) => a + (END[d.k] ? got[i] : 0), 0);
  let gw = null;
  ds.forEach((d, i) => {
    if (d.k == 'gym' && got[i]) {
      const tg = spTage(d, got[i], wk);
      gw = gymWeek(got[i], m, d, en, tg);
      r.notes.push(...gw.notes);
      gw.out.forEach((ex, j) => {
        const T = tg[j];
        if (T.ex) {
          const own = T.ex
            .map((e, q) => ({ id: subst(e.id), sets: e.sets, reps: e.reps, main: q < 1 ? 1 : 0 }))
            .filter((e, q, a) => e.id && a.findIndex(y => y.id == e.id) == q)
            .map(e => ({ ...e, kg: gentle() ? null : nextKg(e.id, e.reps) || null }));
          if (own.length) ex = own.length > 2 ? own : [...own, ...ex.filter(e => !own.some(o => o.id == e.id))];
        }
        const lg = ex.filter(e => LEG(e.id) && e.main).length,
          lb = ex.filter(e => LEG(e.id)).length;
        items.push({
          t: 'gym',
          ex,
          leg: lg || (T.m?.length < 8 && T.m.includes('qu')) ? 1 : lb > 1 ? 0.5 : 0,
          push: ex.some(e => e.main && ['hp', 'vp'].includes(XD[e.id].p)),
          hard: 0,
          tt: T.m.length > 9 && !T.x ? '' : T.t,
        });
      });
    } else if (d.k == 'hab') {
      const z = SPO(d.sport),
        tg = spTage(d, got[i], wk),
        ag = agOf(d.sport);
      for (let j = 0; j < got[i]; j++) {
        const T = tg[j];
        items.push({
          t: 'hab',
          sport: d.sport,
          leg: T.c == 'T' || T.c == 'R' ? 0 : z[3],
          hard: T.c == 'T' || T.c == 'R' ? 0 : z[4],
          tt: T.c0 ? T.t : d.sp.d.length > 1 && T.c != 'S' ? `${d.sport}: ${AN[T.c]}` : d.sport,
          tx: T.c0 ? T.x : T.c == 'R' ? 'Ruhig und kurz, zum Erholen' : ag[T.c],
          mi: T.min,
        });
      }
    } else
      for (const [j, T] of spTage(d, got[i], wk).entries()) {
        const sub = T.s,
          nl = d.k == 'run' && S.sp.lim.some(l => l == 'kn' || l == 'fs');
        items.push({
          t: nl && sub != 'easy' && j % 2 == 1 ? 'alt' : 'end',
          sp: d.k,
          sub,
          g: d.g,
          r: got[i],
          hard: sub != 'easy',
          long: sub == 'long',
          leg: 0,
          own: d.own,
          e: T.x ? T : null,
        });
      }
  });
  // Harte Tage pro Woche begrenzen: Vereinstraining und Kurse zählen mit
  {
    const fh = D.filter(x => x.a.fix && r.days[x.key] && SPO(x.a.fix)[4] && SPO(x.a.fix)[1] != 'gym').length,
      hh = items.filter(x => x.t == 'hab' && x.hard).length;
    let q = Math.max(0, (age() >= 60 ? 1 : [1, 3, 4][S.sp.lvl - 1]) - fh - hh);
    for (const x of items)
      if (x.t == 'end' && ['qual', 'tempo'].includes(x.sub) && !x.e && !x.own && --q < 0) {
        x.sub = 'easy';
        x.hard = false;
      }
  }
  while (items.length < fr.length) items.push({ t: 'rest' });
  const mins = fr.map(x => num(x.a.min) || 60),
    fixN = D.filter(x => x.a.fix && r.days[x.key]).map(x => {
      const f = r.days[x.key],
        z = SPO(f.sport);
      return { i: x.i, t: 'fix', leg: z[3] && f.type != 'gym' ? 1 : 0, hard: z[4], sp2: z[3] && z[4] && x.i > 4 ? 1 : 0 };
    }),
    pair = (x, b, s) => {
      if (b.t == 'rest' || x.t == 'rest') return 0;
      let c = 0;
      if (!s) {
        if (x.t == 'gym' && b.t == 'gym') c += 12;
        if (x.hard && b.hard) c += 9;
        if (x.leg && (b.hard || b.leg) && b.t != 'gym') c += 7 * x.leg;
        if (x.leg && b.hard && b.t == 'end') c += 3;
        if (x.t == 'end' && b.t == 'end' && x.sp == b.sp) c += 3;
        if (x.long || b.long) c += 4;
        return c;
      }
      if (x.hard && b.hard) c += 7;
      if (x.leg && b.leg) c += 6 * Math.min(x.leg, b.leg);
      if (x.leg && b.hard && b.t != 'gym') c += (s > 0 ? 9 : 3) * x.leg;
      if (b.leg && x.hard && x.t != 'gym') c += (s < 0 ? 9 : 3) * b.leg;
      // Am Tag vor dem Spiel am Wochenende bleiben die Beine frisch
      if (b.sp2 && s == 1 && (x.hard || x.leg)) c += x.long || x.leg == 1 ? 16 : 6;
      if (x.push && b.push) c += 4;
      return c;
    },
    cost = a => {
      let c = 0;
      a.forEach((x, p) => {
        const i = fr[p].i,
          mi = mins[p];
        if (x.long) c -= (Math.min(mi, 240) / 10) * (x.sp == 'swim' ? 0.3 : 1);
        if (x.t == 'gym') c += mi < 40 ? 3 : 0;
        if (x.t == 'end' && !x.long && mi > 100) c += 1;
        for (let y = p + 1; y < a.length; y++) {
          const s = fr[y].i - i;
          if (s > 1) break;
          c += pair(x, a[y], s) + (s == 1 && x.t != 'rest' && a[y].t != 'rest' ? 1 : 0);
        }
        if (x.t != 'rest') c += Math.max(0, 45 - mi) / 12;
        for (const f of fixN) {
          const s = f.i - i;
          if (Math.abs(s) < 2) c += pair(x, f, s) + (s && x.t != 'rest' ? 1 : 0);
        }
      });
      return c;
    };
  let bestC = 1e9,
    ord = items,
    n = 0;
  const key = x => x.t + (x.sub || '') + (x.sp || '') + (x.sport || '') + (x.ex ? x.ex.map(e => e.id).join() : ''),
    perm = (a, k) => {
      if (k == a.length) {
        const c = cost(a);
        if (c < bestC - 1e-9) {
          bestC = c;
          ord = [...a];
        }
        return;
      }
      const seen = new Set();
      for (let i = k; i < a.length; i++) {
        const q = key(a[i]);
        if (seen.has(q)) continue;
        seen.add(q);
        [a[k], a[i]] = [a[i], a[k]];
        perm(a, k + 1);
        [a[k], a[i]] = [a[i], a[k]];
      }
    };
  if (items.length < 8) perm([...items], 0);
  else {
    let z = 7;
    const rn = () => (z = (z * 48271) % 2147483647) / 2147483647;
    for (let t = 0; t < 10; t++) {
      const a = [...items];
      if (t)
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(rn() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
      let c = cost(a),
        go = true;
      while (go) {
        go = false;
        for (let i = 0; i < a.length; i++)
          for (let j = i + 1; j < a.length; j++) {
            [a[i], a[j]] = [a[j], a[i]];
            const n = cost(a);
            if (n < c - 1e-9) {
              c = n;
              go = true;
            } else [a[i], a[j]] = [a[j], a[i]];
          }
      }
      if (c < bestC - 1e-9) {
        bestC = c;
        ord = a;
      }
    }
  }
  const lm = sp => {
      const i = ord.findIndex(x => x.long && x.sp == sp);
      return i < 0 ? 60 : mins[i];
    },
    ownN = active(m).filter(g => g.k == 'own' && g.n);
  ord.forEach((x, p) => {
    const f = fr[p];
    let mi = mins[p];
    if (x.t == 'rest') return;
    let s,
      ex = null;
    const sk = ownN.filter(
      (g, q) =>
        (p * ownN.length + q) % Math.max(1, Math.round((ord.length * ownN.length) / ownN.reduce((a, g) => a + num(g.n), 0))) ==
          0 || num(g.n) >= ord.length,
    );
    if (sk.length && mi >= 45) {
      ex = sk.slice(0, 2).map(g => g.name);
      mi -= 10;
    }
    if (x.t == 'gym') {
      const lr = race.find(g => g.k == 'end' && g.date > f.d && diff(f.d, g.date) < 8) || (nachW(f.d)?.c > 1 && nachW(f.d).ru),
        kz = race.some(g => g.k == 'lift' && g.date > f.d && diff(f.d, g.date) < 4);
      let e = x.ex;
      // Kurz vor und nach langen Wettkämpfen keine Beine, kurz vor dem Kraftziel nur wenige leichte Sätze
      if (lr) e = e.filter(q => !LEG(q.id) && !XD[q.id].a.some(a => ['qu', 'ha', 'gl', 'wa'].includes(a)));
      if (kz) e = e.filter(q => !['dead', 'sumo', 'trap'].includes(q.id)).slice(0, 4);
      if (e.length < (lr ? 3 : 1)) return;
      if (lr && /Bein|Unterk|Knie|Kreuz|\bPo\b|Ganz/.test(x.tt || '')) x.tt = 'Oberkörper und Rumpf';
      const z = fitT(e, mi);
      if (!z.ex.length) return;
      const a = z.ex.filter(q => q.main).map(q => EX[q.id]),
        up = z.ex.every(q => !LEG(q.id)),
        lo = z.ex.filter(q => LEG(q.id)).length >= z.ex.length / 2;
      s = {
        type: 'gym',
        sport: 'Krafttraining',
        title: x.tt
          ? x.tt
          : a[0] && ds[gi].lifts.length
            ? a.slice(0, 2).join(' und ')
            : up
              ? 'Oberkörper'
              : lo
                ? 'Beine und Rumpf'
                : 'Ganzkörper',
        light: wk % 4 == 3,
        ...z,
      };
    } else if (x.t == 'hab') {
      const z = SPO(x.sport);
      s = {
        type: z[1],
        sport: x.sport,
        title: x.tt || x.sport,
        text: x.tx || 'Deine Gewohnheit',
        est: Math.min(mi, x.mi || 60),
        ex: null,
      };
    } else if (x.t == 'alt') {
      s = {
        type: 'bike',
        sp: 'bike',
        sport: S.sp.roll ? 'Handbike' : 'Radfahren',
        title: 'Rad statt Lauf',
        km: Math.max(5, Math.floor((Math.min(mi, 60) * 60) / easyPace('bike') / 5) * 5),
        pace: easyPace('bike'),
        paceT: paceS('bike', easyPace('bike')),
        text: 'Ausdauer ohne Stoßbelastung, weil du Knie oder Fuß schonst',
        est: Math.min(mi, 60),
        seg: [[1, 50]],
      };
    } else {
      s = endur(
        x.sp,
        x.sub,
        x.g,
        f.d,
        mi,
        x.r,
        lm(x.sp),
        wk,
        ord.filter(q => q.t == 'end' && q.sp == x.sp && ['qual', 'tempo'].includes(q.sub)).length,
      );
      const sm = fixN.find(q => q.sp2 && q.i == f.i + 1);
      if (sm && !x.e && s.est > 40) {
        const k = 40 / s.est;
        s = {
          ...s,
          title: S.sp.roll ? 'Lockere Fahrt' : { run: 'Lockerer Lauf', bike: 'Lockere Fahrt' }[x.sp] || s.title,
          hard: false,
          km: Math.max(1, Math.round(s.km * k)),
          est: 40,
          pace: easyPace(x.sp),
          paceT: paceS(x.sp, easyPace(x.sp)),
          seg: [[1, 42]],
          text: 'Kurz und locker, morgen brauchst du frische Beine',
        };
      }
      if (x.e) {
        const p = easyPace(x.sp),
          k = x.e.km || (x.e.min ? Math.max(END[x.sp].min, Math.round(((x.e.min * 60) / p) * 10) / 10) : 0);
        if (k) {
          s.km = Math.round(k * 100) / 100;
          s.est = x.e.min || Math.max(1, Math.round((k * p) / 60));
        }
        s.title = x.e.t;
        s.text =
          (s.est > mi + 4 ? `Braucht etwa ${s.est} Min., eingetragen sind ${mi}. ` : '') +
          x.e.x +
          (x.sub == 'easy' || x.sub == 'long' ? `. Locker, etwa ${paceS(x.sp, p)}` : '');
        s.eig = 1;
      }
    }
    if (ex) {
      s.extra = ex;
      s.est = Math.min(num(f.a.min) || 60, s.est + 10);
    }
    r.days[f.key] = s;
  });
  // Was diese Woche besonders macht, in zwei, drei Worten
  const zl = race.filter(g => g.k == 'end' && g.date >= m && ds.some(d => d.g == g));
  r.ph = [1, 3, 5].some(i => nachW(add(m, i))?.ru)
    ? 'Erholung nach deinem Ziel'
    : zl.some(g => Math.round(diff(m, mon(g.date)) / 7) < zielW(g.sport, g.km).tp.length)
      ? 'Weniger Umfang vor deinem Ziel'
      : wk % 4 == 3
        ? 'Leichte Woche'
        : '';
  r.tage = new Set(Object.keys(r.days).map(k => k.slice(0, 10))).size;
  return r;
}
// Trainingstage aus den möglichen Tagen: genug Zeit, gut über die Woche verteilt
function tageW(l, n, dm, b) {
  if (l.length <= n) return l;
  if (!S.tage) return l.slice(0, n);
  let best = l.slice(0, n),
    bv = -1e9;
  for (let q = 0; q < 1 << l.length; q++) {
    const a = l.filter((_, i) => (q >> i) & 1);
    if (a.length != n) continue;
    const all = [...b, ...a].sort();
    let v = a.reduce((x, d) => x + Math.min(120, dm(d)) / 30, 0);
    for (let i = 1; i < all.length; i++) if (diff(all[i - 1], all[i]) == 1) v -= 1.5;
    if (v > bv + 1e-9) {
      bv = v;
      best = a;
    }
  }
  return best;
}
function base(k) {
  const date = k.slice(0, 10);
  if (k.slice(10, 12) == '#z') {
    const z = date >= today() && S.zus?.[date]?.find(x => '#' + x.id == k.slice(10));
    return z
      ? {
          type: z.type,
          sport: z.sport,
          title: z.title,
          text: 'Von dir dazugeplant',
          ex: z.type == 'gym' ? [] : null,
          est: num(z.est) || 30,
          min: num(z.est) || 30,
          time: '',
          fix: true,
          date,
          orig: k,
        }
      : null;
  }
  if (k.endsWith('#r'))
    return date < today() || !(S.reha || []).length || !rehaDays(mon(date)).includes(date) ? null : rehaSes(date);
  // Liegt der Start in der Zukunft, war die Uhr falsch gestellt. Dann gilt heute
  if (date < today() || !S.start || (date < S.start && S.start <= today())) return null;
  const s = week(mon(date)).days[k];
  if (!s) return null;
  const a = slots(date).find(x => x.key == k)?.a || {};
  return { ...s, time: a.time || '', min: num(a.min) || 60, date, orig: k };
}
const baseD = d => keysOf(d).map(base).filter(Boolean);
function feel(s) {
  if (s.date != today() || S.feel?.d != today() || S.feel.v != 'müde' || s.fix || s.race) return s;
  return s.type == 'gym'
    ? {
        ...s,
        eased: true,
        ex: s.ex.map(e => ({ ...e, sets: Math.max(1, e.sets - 1), kg: e.kg ? rnd(e.kg * 0.92, e.id) : e.kg })),
        est: Math.round(s.est * 0.75),
      }
    : {
        ...s,
        eased: true,
        title: s.km ? 'Lockere Einheit' : s.title,
        km: s.km ? Math.max(END[s.sp]?.step || 1, Math.round(s.km * 7) / 10) : s.km,
        pace: s.sp ? easyPace(s.sp) : s.pace,
        paceT: s.sp ? paceS(s.sp, easyPace(s.sp)) : '',
        text: 'Kürzer und ruhig, weil du heute müde bist',
        seg: [[1, 40]],
        est: Math.max(1, Math.round(s.est * 0.7)),
      };
}
// Übernommene Erkenntnisse: der Planer kennt nur diese fünf Änderungen, alles andere wird ignoriert
function nfS(s) {
  if (s.fix || s.race || !S.nf) return s;
  for (const id in S.nf) {
    const n = S.nf[id],
      f = n?.fx;
    if (n?.w != 'ja' || !f) continue;
    const v = num(f.v);
    if (f.t == 'runcap' && s.sp == 'run' && s.km && !/Intervall|Tempo/.test(s.title)) {
      const lg = Math.max(0, ...W.filter(w => w.type == 'run' && w.km && w.date >= add(today(), -30)).map(w => w.km)),
        mx = lg * (1 + cap(v, 5, 20) / 100) ** (1 + Math.floor(Math.max(0, diff(today(), s.date)) / 7));
      if (lg >= 2 && s.km > mx) {
        const km = Math.max(1, Math.floor(mx * 2) / 2);
        s = {
          ...s,
          est: Math.max(10, Math.round((s.est * km) / s.km)),
          km,
          pnote: s.pnote || 'Etwas kürzer, damit du deine Strecke in kleinen Schritten steigerst.',
        };
      }
    } else if (f.t == 'sets' && s.type == 'gym' && S.sp.lvl > 1 && !gentle()) {
      const a = (s.ex || []).filter(e => !e.main && !e.re),
        k = cap(v, -1, 1),
        m = Math.round(a.length * 2.6 * k);
      if (a.length && k && s.est + m <= (s.min || 60))
        s = { ...s, est: s.est + m, ex: s.ex.map(e => (e.main || e.re ? e : { ...e, sets: cap(e.sets + k, 1, 4) })) };
    } else if (
      f.t == 'addex' &&
      s.type == 'gym' &&
      XD[f.id] &&
      allowed(f.id) &&
      !s.ex?.some(e => e.id == f.id) &&
      s.ex?.some(
        e =>
          XD[e.id].a.some(m => XD[f.id].a.includes(m)) ||
          (LEG(e.id) && XD[f.id].a.some(m => ['qu', 'ha', 'gl', 'wa'].includes(m))),
      ) &&
      s.est + 5 <= (s.min || 60)
    )
      s = { ...s, est: s.est + 5, ex: [...s.ex, { id: f.id, sets: 2, reps: cap(v || 8, 3, 20), kg: null }] };
    else if (f.t == 'pace' && s.sp && s.pace && /Locker|Lang|Dauer/.test(s.title)) {
      const p = s.pace * (1 + cap(v, 0, 10) / 100);
      if ((s.est * p) / s.pace <= (s.min || 60))
        s = { ...s, pace: p, paceT: paceS(s.sp, p), est: Math.round((s.est * p) / s.pace) };
    } else if (f.t == 'note' && (!f.f || f.f == s.type || f.f == s.sp) && !s.pnote && f.x)
      s = { ...s, pnote: String(f.x).slice(0, 160) };
  }
  return s;
}
function planned(date) {
  const o = [],
    m = S.moved || {};
  for (const k of keysOf(date))
    if (!m[k]) {
      const b = base(k);
      b && o.push(b);
    }
  for (const f in m)
    if (m[f] == date && date >= today()) {
      const b = base(f) || (f.slice(0, 10) < date && S.movedS?.[f]);
      b && o.push({ ...b, date, orig: f });
    }
  const r = o
    .filter(s => !W.some(w => w.plan == s.orig))
    .map(s => (s.re ? s : [nfS, adjS, entS, illS, painS, feel].reduce((a, f) => a && f(a), s)))
    .filter(s => s && (s.fix || s.type != 'gym' || s.ex?.length));
  return rehaIn(r, date).sort((a, b) => ((a.time || '99') < (b.time || '99') ? -1 : 1));
}
const upcoming = n => {
  const o = [];
  for (let i = 0; i < 60 && o.length < n; i++) o.push(...planned(add(today(), i)));
  return o.slice(0, n);
};
const weekPlan = () => {
  const m = add(mon(today()), 7);
  return Array.from({ length: 7 }, (_, i) => baseD(add(m, i))).flat();
};

// ---------- Vergleich
const setsT = e => e.sets.map(s => (num(s.kg) ? de(s.kg, 2) + ' kg × ' : '') + s.reps).join(', ');
const lastEx = (id, b) => {
  const A = WL || W;
  for (let i = A.length - 1; i >= 0; i--) {
    const w = A[i];
    if (w.id == b?.id || (b && (w.date > b.date || (w.date == b.date && (w.at || 0) >= (b.at || 9e15))))) continue;
    const e = w.ex?.find(e => e.id == id);
    if (e) return { w, e };
  }
};
const vol = w =>
  (w.ex || []).reduce(
    (t, e) => t + (XD[e.id]?.f.includes('s') ? 0 : e.sets.reduce((a, s) => a + (num(s.kg) + own(e.id)) * num(s.reps), 0)),
    0,
  );
function prs(w) {
  const o = [],
    b = W.filter(x => x.id != w.id && (x.date < w.date || (x.date == w.date && (x.at || 0) < (w.at || 0))));
  for (const e of w.ex || []) {
    const n = best(w, e.id),
      p = Math.max(0, ...b.map(x => best(x, e.id)));
    if (p && n > p + 0.1) o.push(`${EX[e.id]}: geschätztes Maximum ${de(n)} kg (vorher ${de(p)} kg)`);
  }
  if (w.type == 'run' && w.km && !w.gpsBad)
    for (const k in DIST) {
      const D = DIST[k][1];
      if (w.km >= D && w.km < D * 1.1) {
        const t = (w.sec / w.km) * D,
          p = Math.min(
            ...b.filter(x => x.type == 'run' && !x.gpsBad && x.km >= D && x.km < D * 1.1).map(x => (x.sec / x.km) * D),
          );
        if (isFinite(p) && t < p) o.push(`${DIST[k][0]}: ${hms(t)} (vorher ${hms(p)})`);
      }
    }
  return o;
}
// Vergleich je Übung: Text, Veränderung in kg geschätztem Maximum, nächster Schritt
function compare(w) {
  return (w.ex || []).map(e => {
    const l = lastEx(e.id, w),
      n = best(w, e.id),
      p = l ? best(l.w, e.id) : 0,
      k = Math.max(...e.sets.map(s => num(s.kg))),
      inc = stufe(e.id, k);
    return {
      id: e.id,
      name: EX[e.id],
      now: setsT(e),
      last: l ? setsT(l.e) : '',
      d: n && p ? n - p : null,
      next:
        k && e.goalReps && !XD[e.id]?.f.includes('s')
          ? e.sets.every(s => num(s.reps) >= e.goalReps)
            ? `Nächstes Mal ${de(k + inc, 2)} kg`
            : `Bei ${de(k, 2)} kg bleiben, bis alle Sätze ${e.goalReps} Wiederholungen haben`
          : '',
    };
  });
}
const lastRun = w =>
  [...W]
    .reverse()
    .find(
      x =>
        x.id != w.id && x.type == w.type && x.km && x.sec && (x.date < w.date || (x.date == w.date && (x.at || 0) < (w.at || 0))),
    );

// ---------- Inhalte
const IPF =
    'den <a href="https://www.irishpowerliftingfederation.com/wp-content/uploads/2026/03/2026-IPF-Technical-Rulebook-effective-01-March-2026-v3.pdf" target="_blank" rel="noopener">IPF-Regeln (März 2026)</a>',
  ISF =
    'den <a href="https://cdn.sportdata.org/8aa571c3-00fa-48ba-92e6-be3c4b31356e/" target="_blank" rel="noopener">Regeln der Streetlifting-Föderation ISF (3.1)</a>';
const TECH = {
  bench: {
    src: IPF,
    c: [
      ['Stange berührt Brust oder Bauch, nicht den Gürtel', 1],
      ['Unterseite beider Ellbogen mindestens auf Schulterhöhe', 1],
      ['Oben sind beide Ellbogen gestreckt', 1],
      ['Niemand berührt Stange oder Person während der Wiederholung', 1],
      ['Stange liegt auf der Brust kurz still', 0],
      ['Kopf, Schultern und Gesäß bleiben auf der Bank', 0],
      ['Füße bleiben flach am Boden', 0],
      ['Stange sinkt beim Drücken nicht wieder ab', 0],
      ['Kein Einsinken oder Abprallen von der Brust', 0],
      ['Daumen umschließt die Stange, Zeigefinger höchstens 81 cm auseinander', 0],
    ],
  },
  squat: {
    src: IPF,
    c: [
      ['Hüftgelenk kommt tiefer als die Oberkante der Knie', 1],
      ['Am Ende stehen und Knie gestreckt', 1],
      ['Niemand berührt Stange oder Person während der Wiederholung', 1],
      ['Start aufrecht mit gestreckten Knien', 0],
      ['Kein zweites Federn unten, kein Absinken beim Aufstehen', 0],
      ['Keine Schritte während der Wiederholung', 0],
      ['Ellbogen stützen sich nicht auf den Beinen ab', 0],
      ['Hände bleiben an der Stange', 0],
    ],
  },
  dead: {
    src: IPF,
    c: [
      ['Am Ende aufrecht mit gestreckten Knien', 1],
      ['Stange wird mit beiden Händen kontrolliert abgelassen', 1],
      ['Niemand hilft beim Heben', 1],
      ['Schultern am Ende hinten', 0],
      ['Stange sinkt vor dem Endpunkt nicht ab', 0],
      ['Stange liegt nicht stützend auf den Oberschenkeln', 0],
      ['Keine Schritte während der Wiederholung', 0],
    ],
  },
  pull: {
    src: ISF,
    c: [
      ['Start im Hang mit gestreckten Ellbogen', 1],
      ['Kinn kommt über die Stange', 1],
      ['Keine fremde Hilfe, kein Kontakt mit Boden oder Gestell', 1],
      ['Kein Schwung aus Körper oder Beinen', 0],
      ['Beine zeigen gestreckt nach unten und sind nicht gekreuzt', 0],
      ['Kein Absinken und erneutes Ziehen', 0],
      ['Griff bleibt geschlossen und wechselt nicht', 0],
    ],
  },
  dip: {
    src: ISF,
    c: [
      ['Oberarm unten mindestens parallel zum Barren', 1],
      ['Oben sind beide Ellbogen gestreckt', 1],
      ['Keine fremde Hilfe, kein Kontakt mit Boden oder Gestell', 1],
      ['Oberkörper kippt nicht nach vorn, Schultern bleiben hinter dem Becken', 0],
      ['Kein Schwung aus Körper oder Beinen', 0],
      ['Kein Absinken und erneutes Drücken', 0],
      ['Schultern am Start tief und hinten', 0],
    ],
  },
  press: {
    c: [
      ['Stange startet auf Höhe der Schultern', 1],
      ['Oben sind beide Ellbogen gestreckt, Stange über dem Kopf', 1],
      ['Keine fremde Hilfe', 1],
      ['Knie bleiben die ganze Zeit gestreckt', 0],
      ['Oberkörper lehnt sich nicht stark zurück', 0],
      ['Stange sinkt beim Drücken nicht ab', 0],
    ],
  },
  row: {
    c: [
      ['Arme unten gestreckt', 1],
      ['Stange berührt Bauch oder untere Brust', 1],
      ['Keine fremde Hilfe', 1],
      ['Oberkörperwinkel bleibt fast gleich', 0],
      ['Kein Schwung aus Hüfte oder Knien', 0],
      ['Rücken bleibt gerade', 0],
    ],
  },
  push: {
    c: [
      ['Brust kommt bis knapp über den Boden oder berührt ihn', 1],
      ['Oben sind beide Ellbogen gestreckt', 1],
      ['Körper bildet durchgehend eine Linie', 0],
      ['Hüfte hängt nicht durch und schiebt nicht hoch', 0],
      ['Kein Ablegen am Boden', 0],
    ],
  },
};
// Supplemente: Name, Bereiche, Nutzen, Menge, Beachten. Quellen stehen in careui.js
const SUP = [
  [
    'Kreatin (Monohydrat)',
    ['kraft'],
    'Gut belegt für wiederholte, kurze, harte Belastungen und Muskelaufbau.',
    '3 bis 5 g am Tag. Eine Ladephase ist möglich, aber nicht nötig.',
    'Meist 1 bis 2 kg mehr Wasser im Körper, für den Marathon kann das stören. Bei Nierenerkrankung nur nach ärztlicher Rücksprache. Sag es vor einer Blutabnahme, der Kreatininwert kann steigen.',
  ],
  [
    'Koffein',
    ['kraft', 'ausdauer'],
    'Gut belegt für Ausdauer und viele andere Belastungen.',
    'Rund 200 mg etwa 60 Minuten vorher reichen meist, das sind ungefähr zwei Tassen Kaffee. In Studien 3 bis 6 mg pro kg.',
    'Höchstens 200 mg auf einmal und 400 mg am Tag. Kaffee, Tee, Cola, Energydrinks und Booster zählen mit. Nicht am Abend. In Schwangerschaft und Stillzeit höchstens 200 mg am Tag. Bei Herzrhythmusstörungen oder hohem Blutdruck vorher ärztlich klären.',
  ],
  [
    'Nitrat (Rote-Bete-Saft)',
    ['ausdauer'],
    'Kann Ausdauerleistungen etwas verbessern.',
    '310 bis 560 mg Nitrat, 2 bis 3 Stunden vorher.',
    'Das ist mehr, als die EFSA für jeden Tag ansetzt (3,7 mg pro kg). Nimm es nur gezielt, nicht dauerhaft, und teste es vorher im Training. Bei niedrigem Blutdruck, Nierensteinen oder Herzmedikamenten vorher ärztlich klären.',
  ],
  [
    'Beta-Alanin',
    ['kraft'],
    'Kleiner Nutzen bei harten Belastungen von wenigen Minuten.',
    'Etwa 65 mg pro kg am Tag, in Portionen bis 1,6 g, über 10 bis 12 Wochen.',
    'Kribbeln auf der Haut ist möglich und geht wieder weg. Mit kleineren Portionen wird es weniger.',
  ],
  [
    'Eiweißpulver',
    ['kraft'],
    'Praktisch, wenn du deinen Eiweißbedarf mit Essen nicht schaffst. Kein Muss.',
    '20 bis 40 g Eiweiß pro Portion. Die Uhrzeit ist fast egal.',
    'Zählt zum Tagesbedarf. Normales Essen wirkt genauso. Bei Nierenerkrankung vorher ärztlich klären.',
  ],
  [
    'Vitamin D',
    ['gesund'],
    'Wichtig für Knochen und Muskeln. Von Oktober bis März bildet die Haut hier kaum eigenes.',
    'Höchstens 800 IE (20 µg) am Tag, mehr empfiehlt das BfR ohne ärztlichen Rat nicht.',
    'Andere Präparate mit Vitamin D mitzählen. Die Obergrenze aus allen Quellen sind 4.000 IE (100 µg) am Tag, zu viel schadet den Nieren. Höhere Mengen nur nach Blutwert.',
  ],
  [
    'Eisen',
    ['gesund', 'ausdauer'],
    'Hilft nur bei Mangel. Frauen und Ausdauersportler sind häufiger betroffen.',
    'Keine Selbstdosierung. Erst Blutwerte wie Ferritin bestimmen lassen.',
    'Zu viel Eisen schadet. Müdigkeit allein beweist keinen Mangel.',
  ],
  [
    'Omega-3 (Fischöl, Algenöl)',
    ['gesund'],
    'Belege für schnellere Erholung nach dem Training sind schwach. Fetter Fisch, Leinöl und Rapsöl liefern es über das Essen.',
    'Höchstens 1,5 g EPA und DHA am Tag aus allen Quellen, empfiehlt das BfR.',
    'Hohe Mengen können bei Herzkranken Vorhofflimmern fördern. Bei Herzerkrankung oder Blutverdünnern vorher ärztlich klären.',
  ],
  [
    'Olivenöl und Rapsöl',
    ['gesund'],
    'Gute Alltagsöle mit vielen ungesättigten Fettsäuren. Sie ersetzen besser Butter, als dass sie dazukommen.',
    'Ein bis zwei Esslöffel am Tag passen gut in den Fettanteil.',
    'Öl ist sehr energiereich. Eine direkte Leistungssteigerung ist nicht zu erwarten.',
  ],
  [
    'Vitamin C hoch dosiert',
    ['gesund'],
    'Kann bei sehr hoher Belastung Erkältungen verringern. Erst bei Symptomen gestartet, hilft es nicht.',
    'In Studien 0,25 bis 1 g am Tag. Das BfR empfiehlt höchstens 250 mg aus Präparaten.',
    'Hohe Dosen können Trainingsanpassungen bremsen. Obst und Gemüse reichen meist.',
  ],
  [
    'Kollagen mit Vitamin C',
    ['gesund'],
    'Könnte Sehnen und Bänder unterstützen. Es gibt nur wenige Daten, ein Nutzen ist nicht gesichert.',
    '5 bis 15 g Gelatine mit 50 mg Vitamin C oder etwa 10 g Kollagenhydrolysat am Tag.',
    'Ersetzt keine Stärkungsübungen. Zählt kaum zum Eiweißbedarf. Kann aus Rind, Schwein oder Fisch sein.',
  ],
  [
    'Vitamin B12',
    ['gesund'],
    'Steckt fast nur in tierischen Lebensmitteln. Wer vegan isst, braucht dauerhaft ein Präparat. Vegetarisch kann es knapp werden.',
    'Der Bedarf liegt bei 4 µg am Tag, Präparate sollten höchstens 25 µg am Tag enthalten (BfR).',
    'Lass den Wert regelmäßig ärztlich prüfen. Ein Mangel schadet Blut und Nerven und fällt oft erst spät auf.',
  ],
];
// Kleine Blessuren: Name, was jetzt, was hilft, wann zum Arzt. Alles andere steht bei den Zonen in care.js
const PAIN = [
  [
    'Muskelkater',
    'Leicht trainieren oder eine andere Muskelgruppe nehmen.',
    'Lockere Bewegung, Schlaf, genug essen. Nach zwei bis vier Tagen meist weg.',
    'Extreme Schwellung, starke Schwäche oder dunkler Urin: sofort in die Notaufnahme.',
  ],
  [
    'Zerrung oder verstauchtes Gelenk',
    'Belastung stoppen, in den ersten Tagen schonen, dann schrittweise bewegen.',
    'Hochlagern und Druckverband in den ersten Tagen.',
    'Bluterguss mit Kraftverlust, Instabilität oder Auftreten unmöglich.',
  ],
];

// ---------- Ernährung
const lvD = { alles: 'vgfm', pesc: 'vgf', veg: 'vg', vegan: 'v' },
  foodOk = f =>
    !!FI[f] && !FI[f].a.some(a => S.sp.alg.includes(a)) && (lvD[S.sp.diet] || 'v').includes(FI[f].s) && !S.sp.no.includes(f);
const mealOk = m => {
  const k = Object.keys(m?.ing || {});
  return !!k.length && k.every(foodOk);
};
const kc = ing =>
  Object.entries(ing || {}).reduce(
    (a, [f, q]) => (F[f] ? a.map((x, j) => x + (F[f][j] * cap(num(q), 0, 5000)) / 100) : a),
    [0, 0, 0, 0],
  );
// Tagesbedarf. Ein Minus gibt es nur, wenn nichts dagegen spricht, höchstens 13 % und nie unter dem Grundumsatz
function nutri(p = S.profile) {
  const a = num(p.age),
    h = num(p.height),
    w = num(p.weight);
  if (a < 10 || a > 110 || h < 100 || h > 240 || w < 25 || w > 300) return null;
  const m = h / 100,
    bmi = w / m ** 2,
    jung = a < 18,
    mix = (x, y) => (p.sex == 'd' ? (x + y) / 2 : p.sex == 'f' ? y : x),
    // Grundumsatz nach Mifflin-St. Jeor. Unter 18 und ab 60 nach Henry (2005), dort liegt Mifflin oft zu niedrig
    mif = 10 * w + 6.25 * h - 5 * a + mix(5, -161),
    bmr = jung
      ? mix(15.6 * w + 266 * m + 299, 9.4 * w + 249 * m + 462)
      : a >= 60
        ? Math.max(mif, mix(11.4 * w + 541 * m - 256, 8.52 * w + 421 * m + 10.7))
        : mif,
    akt = cap(num(p.act) || 1.6, 1.2, 2.2),
    mo = mon(today()),
    trn = [0, 1, 2, 3, 4, 5, 6].reduce((s, i) => s + ES.sport(add(mo, i), w), 0) / 7,
    // Wer mehr trainiert als angegeben, bekommt das Training oben drauf
    tdee = Math.max(bmr * akt, bmr * 1.4 + trn) * (jung ? 1.01 : 1),
    unten = Math.min(tdee, Math.max(bmr, mix(1500, 1200))),
    g = S.goals.find(g => g.k == 'bw' && g.date > today()),
    halten = ' Hier steht dein Bedarf zum Halten.',
    nein = jung
      ? 'Unter 18 zählt Wachsen, nicht Abnehmen. Die Portionen geben dir, was dein Körper braucht.'
      : isIll() && S.ill.k != 'leicht'
        ? 'Solange du krank bist, pausiert das Abnehmen.'
        : S.noCut
          ? 'Abnehmen pausiert, damit dein Körper genug Energie zum Heilen hat.'
          : S.sp.arzt
            ? 'Abnehmen besprichst du in deiner Situation ärztlich.' + halten
            : a >= 65 && bmi < 30
              ? 'Ab 65 kostet Abnehmen leicht Muskeln und Knochen. Besprich es in deiner Praxis.' + halten
              : bmi < 20 || (g && g.target < w && g.target / m ** 2 < 18.5)
                ? 'Abnehmen ist bei deinen Angaben nicht sinnvoll.' + halten
                : '';
  let aim = g ? (Math.abs(g.target - w) < 0.3 ? 'h' : g.target < w ? 'a' : 'z') : ['a', 'z'].includes(p.aim) ? p.aim : 'h',
    note = '';
  if (aim == 'a' && nein) {
    aim = 'h';
    note = nein;
  }
  let k = aim == 'a' ? Math.max(tdee * 0.87, unten) : aim == 'z' ? tdee * 1.08 : tdee;
  // Eigener Wert: zählt, solange er im sinnvollen Bereich liegt
  const e = num(p.kcal);
  if (e > 0) {
    const z = Math.round(cap(e, nein ? k : Math.max(unten, tdee * 0.8), tdee * 1.3) / 10) * 10;
    if (Math.abs(z - e) > 10)
      note = `Dein eigener Wert liegt ${e < z ? 'unter' : 'über'} dem, was zu deinen Angaben passt. ${jung ? '' : `Gerechnet wird mit ${de(z, 0)} kcal. `}${e < z ? nein : ''}`;
    k = z;
  }
  const ref = Math.min(w, Math.max(h - 90, 45)),
    pr = Math.round(ref * ((S.sp.arzt ? 1.2 : jung || a >= 65 || akt < 1.5 ? 1.4 : 1.8) + (S.sp.diet == 'vegan' ? 0.1 : 0)));
  k = Math.min(6000, Math.max(k, pr * 4 + ref * 0.95 * 9 + 400));
  const f = Math.round(Math.max(ref * 0.95, (k * (jung ? 0.3 : 0.25)) / 9));
  if (!note && !jung && bmi < 18.5)
    note = 'Für deine Größe ist das eher wenig Gewicht. Iss lieber etwas mehr und sprich in deiner Praxis darüber.';
  return {
    bmr,
    tdee,
    aim,
    kcal: Math.round(k / 10) * 10,
    p: pr,
    f,
    c: Math.round((k - pr * 4 - f * 9) / 4),
    note: note.trim(),
    nein,
    min: unten,
    trn,
    w,
    eig: e > 0,
    viel: (e > 0 ? k : bmr * akt * (aim == 'a' ? 0.87 : 1)) > 2750,
  };
}
// Rechenhilfen für den Essensplan
const ES = {
  n: ['Frühstück', 'Mittag', 'Snack', 'Abend'],
  // Mahlzeit und Anteil am Tag. Wer viel braucht, bekommt einen zweiten Snack statt riesiger Teller
  teile: n =>
    n.viel
      ? [
          [0, 0.23],
          [2, 0.11],
          [1, 0.28],
          [2, 0.12],
          [3, 0.26],
        ]
      : [
          [0, 0.25],
          [1, 0.32],
          [2, 0.13],
          [3, 0.3],
        ],
  // Energie fürs Training an einem Tag, ohne Ruheumsatz: Erledigtes aus dem Tagebuch, dazu was noch geplant ist
  sport(d, w = bw()) {
    const e = (s, min) => (Math.max(0, SPO(s)[5] - 1) * w * num(min)) / 60;
    return (
      W.filter(x => x.date == d).reduce((a, x) => a + e(sportOf(x), num(x.sec) / 60), 0) +
      (d < today() ? [] : planned(d)).reduce((a, s) => a + (s.re ? 0 : e(sportOf(s), s.est)), 0)
    );
  },
  // Tage mit viel Training bekommen mehr, freie Tage etwas weniger. Über die Woche bleibt es beim Bedarf
  tag(n, d) {
    if (n.eig || n.std) return n;
    const k =
      Math.round(
        cap(n.kcal + (ES.sport(d, n.w) - n.trn) * 0.8, Math.max(Math.min(n.min, n.kcal), n.kcal * 0.9), n.kcal * 1.4) / 10,
      ) * 10;
    return { ...n, kcal: k, c: n.c + Math.round((k - n.kcal) / 4), mehr: k - n.kcal };
  },
  // Feste Nummer der Woche. So bleibt der Plan nach dem Neuladen gleich
  woche: m => Math.round(diff('2024-01-01', m) / 7),
  // Gerichte für eine Mahlzeit. Andere können nur Zutaten aus der Liste angeben, es kann also etwas fehlen:
  // Bei Allergien kommen fremde Gerichte nie von selbst in den Plan, sonst nur, wenn die angegebene Ernährung passt
  fremd: x =>
    x.by == me()
      ? ''
      : S.sp.alg.length
        ? 'al'
        : S.sp.diet == 'alles' || x.diet == 'vegan' || (x.diet == 'veg' && S.sp.diet != 'vegan')
          ? ''
          : 'di',
  gerichte: s => [
    ...ML.filter(m => m.s == s && mealOk(m)),
    ...Object.values(COM.dishes || {})
      .filter(x => x && typeof x.name == 'string' && +x.slot == s && mealOk(x) && kc(x.ing)[0] > 100 && !ES.fremd(x))
      .map(x => ({ s, n: x.name, ing: x.ing, by: x.by })),
  ],
  // Gerundet auf ganze Eier, halbe Löffel und fünf Gramm. Leinsamen höchstens 10 g je Mahlzeit (BfR: 15 bis 20 g am Tag)
  rund(f, q) {
    const u = FI[f]?.u || '',
      g = u[0] == 's' ? +u.slice(2) : q < 200 ? 5 : 10;
    return Math.min(f == 'Leinsamen' ? 10 : 2000, Math.max(g, Math.round(q / g) * g));
  },
  portion(m, sl, kcal) {
    const f = kcal / (kc(m.ing)[0] || 1),
      ing = Object.fromEntries(Object.entries(m.ing).map(([a, q]) => [a, ES.rund(a, num(q) * f)])),
      v = kc(ing);
    return { sl, n: m.n, f, k: v[0], p: v[1], c: v[2], ft: v[3], ing };
  },
  wurf(t) {
    let h = hash(t);
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    h = Math.imul(h ^ (h >>> 13), 3266489917);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  },
  // Aufzählung: a, b und c
  und: l => (l.length > 1 ? l.slice(0, -1).join(', ') + ' und ' + l.at(-1) : l[0] || ''),
  // Steckt ein gewähltes Allergen oft im gekauften Produkt? Kein Ausschluss, aber ein Hinweis. v: auch bei veganer Ernährung
  achte(f, v) {
    const z = new Set(S.sp.alg);
    if (z.has('er') || z.has('so')) z.add('lu');
    if (v && S.sp.diet == 'vegan') z.add('mi').add('ei');
    const l = (FI[f]?.o || []).filter(x => z.has(x));
    return l.length ? 'ohne ' + ES.und(l.map(x => (x == 'mi' ? 'Milch' : ALG[x]))) : '';
  },
  // Menge beim Kochen: Stück, Milliliter, Löffel oder Gramm
  menge(f, q) {
    const u = FI[f]?.u || '',
      g = +u.slice(2);
    if (u == 'ml') return `${q} ml ${f}`;
    if (u[0] == 's') return Math.round(q / g) > 1 ? `${Math.round(q / g)} Eier` : '1 Ei';
    if (u[0] == 'e') return `${q < g ? '1 TL' : Math.floor(q / g) + (q % g ? '½' : '') + ' EL'} ${f}`;
    return `${q} g ${f}`;
  },
  // Menge beim Einkaufen
  kauf(f, q) {
    const u = FI[f]?.u || '',
      g = +u.slice(2);
    if (u[0] == 's') return Math.ceil(q / g) + ' Stück';
    if (u[0] == 'd') return `${Math.max(1, Math.ceil(q / g - 0.2))} ${Math.ceil(q / g - 0.2) > 1 ? 'Dosen' : 'Dose'} (${q} g)`;
    return q >= 1000 ? `${de(q / 1000)} ${u == 'ml' ? 'l' : 'kg'}` : `${q} ${u == 'ml' ? 'ml' : 'g'}`;
  },
};
// Tagesvorschlag: aus den besten Losen die Kombination mit genug Eiweiß, ohne riesige Portionen und mit wenig Wiederholung.
// Die Auswahl hängt nicht am genauen Gewicht, damit der Plan nicht bei jedem Kilo springt. kcal: Bedarf genau dieses Tages
function dayMeals(n, seed, used = {}, kcal = n.kcal) {
  const T = ES.teile(n),
    G = [0, 1, 2, 3].map(ES.gerichte);
  if (G.some(g => !g.length)) return null;
  const need = Math.round((n.p * 100) / n.kcal) / 25,
    C = T.map(([s, x], i) =>
      G[s]
        .map(m => {
          const v = kc(m.ing),
            f = (n.kcal * x) / v[0];
          return {
            m,
            p: (x * v[1] * 4) / v[0],
            r: ES.wurf(`${seed}|${i}|${m.n}`) + (used[m.n] || 0) * 0.7 + Math.max(0, f - 1.9) * 2 + Math.max(0, 0.5 - f) * 2,
            z: Object.keys(m.ing).filter(a => m.ing[a] >= 80 && a != 'Gemüse'),
          };
        })
        .sort((a, b) => a.r - b.r)
        .slice(0, T.length > 4 ? 4 : 5),
    );
  let b = null,
    bs = 1e9;
  const go = (i, a, p, x) => {
    if (x >= bs) return;
    if (i == T.length) {
      const sc = x + Math.max(0, need - p) * 70 + Math.max(0, p - need * 1.5) * 15;
      if (sc < bs) {
        bs = sc;
        b = a;
      }
      return;
    }
    for (const c of C[i])
      go(
        i + 1,
        [...a, c],
        p + c.p,
        x + c.r + (a.some(y => y.m.n == c.m.n) ? 5 : 0) + (a.some(y => y.z.some(q => c.z.includes(q))) ? 0.3 : 0),
      );
  };
  go(0, [], 0, 0);
  return b.map((c, i) => ES.portion(c.m, T[i][0], kcal * T[i][1]));
}
// Ganze Woche. o: {m Montag, d {Tag: wie oft neu gewürfelt}, t {"Tag-Platz": gewähltes Gericht}}
function weekMeals(n, seed, o = {}) {
  const u = {},
    K = i => (o.m ? ES.tag(n, add(o.m, i)).kcal : n.kcal),
    r = [0, 1, 2, 3, 4, 5, 6].map(i => {
      const d = dayMeals(n, seed * 31 + i, u, K(i));
      d?.forEach(x => (u[x.n] = (u[x.n] || 0) + 1));
      return d;
    });
  for (const i in o.d || {}) if (r[i] && o.d[i]) r[i] = dayMeals(n, seed * 31 + +i + o.d[i] * 1009, u, K(+i));
  for (const k in o.t || {}) {
    const [i, j] = k.split('-').map(Number),
      x = r[i]?.[j],
      m = x && ES.gerichte(x.sl).find(y => y.n == o.t[k]);
    if (m) r[i][j] = ES.portion(m, x.sl, K(i) * ES.teile(n)[j][1]);
  }
  return r;
}
// Einkaufsliste nach Regal, in der Reihenfolge im Laden
const shop = wk => {
  const o = {};
  for (const d of wk) for (const m of d || []) for (const f in m.ing) o[f] = (o[f] || 0) + m.ing[f];
  const g = {};
  for (const r of ['Obst und Gemüse', 'Brot', 'Kühlung', 'Trocken', 'Sonstiges'])
    for (const f in o) if ((FI[f]?.g || 'Sonstiges') == r) (g[r] ??= []).push([f, o[f]]);
  return g;
};

// Ausrüstung: [Name, Anteil am Budget, 1 = von Anfang an nötig, gebraucht 1 gut / 0 lieber neu, worauf achten, Suchwort]
const GEAR = {
  Rennrad: [
    [
      'Rennrad',
      72,
      1,
      1,
      'Gebraucht prüfen: Risse und Dellen am Rahmen (bei Carbon besonders), Kettenverschleiß, Bremsen, ob alle Gänge schalten, Rahmennummer und Kaufbeleg.',
      'Rennrad',
    ],
    ['Helm', 9, 1, 0, 'Immer neu. Schäden nach einem Sturz sieht man oft nicht.', 'Rennradhelm'],
    ['Licht', 5, 1, 1, 'Für die Straße mit StVZO-Zulassung.', 'Fahrradlicht StVZO Set'],
    ['Radhose mit Polster', 6, 1, 0, 'Der größte Komfortgewinn auf längeren Touren.', 'Radhose Polster'],
    ['Pumpe, Schlauch, Reifenheber', 3, 1, 1, 'Schlauch passend zur Reifenbreite und Ventillänge.', 'Rennrad Pannenset'],
    ['Klickpedale und Schuhe', 5, 0, 1, 'Kann warten. Normale Pedale reichen am Anfang.', 'Rennradschuhe Klickpedale'],
  ],
  Laufen: [
    [
      'Laufschuhe',
      65,
      1,
      0,
      'Neu kaufen, auf Passform achten, eine Daumenbreite Platz vorn. Vorjahresmodelle sind oft deutlich günstiger.',
      'Laufschuhe Vorjahresmodell',
    ],
    ['Laufsocken und Shirt', 15, 1, 0, 'Funktionsstoff statt Baumwolle gegen Blasen.', 'Laufsocken Laufshirt'],
    ['GPS-Uhr', 20, 0, 1, 'Gebraucht gut: Akkulaufzeit testen und prüfen, ob sie vom alten Konto getrennt ist.', 'GPS Laufuhr'],
  ],
  'Krafttraining zu Hause': [
    [
      'Hantelscheiben und Stange',
      45,
      1,
      1,
      'Gebraucht sehr gut. Stange auf dem Boden rollen, sie darf nicht eiern. Bohrung prüfen: 30 oder 50 mm.',
      'Langhantel Set Gewichte',
    ],
    ['Bank', 18, 1, 1, 'Zulässige Belastung prüfen, Eigengewicht plus Hantel.', 'Hantelbank'],
    [
      'Rack mit Sicherheitsablagen',
      30,
      1,
      1,
      'Schweißnähte und Belastbarkeit prüfen. Allein nie ohne Ablagen schwer drücken.',
      'Power Rack',
    ],
    ['Bodenmatten', 7, 1, 1, 'Schützen Boden und Gewichte.', 'Gummimatte Fitness'],
  ],
  Fitnessstudio: [
    ['Feste Schuhe mit flacher Sohle', 50, 1, 0, 'Harte Sohle für Beugen und Heben.', 'Trainingsschuhe flache Sohle'],
    ['Gürtel', 30, 0, 1, 'Erst sinnvoll, wenn die Technik sitzt.', 'Gewichthebergürtel'],
    ['Zughilfen und Handgelenkbandagen', 20, 0, 1, 'Kein Muss.', 'Zughilfen Handgelenkbandagen'],
  ],
  Calisthenics: [
    ['Klimmzugstange', 45, 1, 1, 'Zur Wand oder Tür passend, Belastbarkeit prüfen.', 'Klimmzugstange'],
    ['Dip-Barren', 30, 1, 1, 'Auf festen Stand achten.', 'Dip Barren'],
    ['Widerstandsbänder', 15, 1, 0, 'Neu kaufen, altes Gummi kann reißen.', 'Klimmzugband Set'],
    ['Turnringe', 10, 0, 1, 'Gurte auf Risse prüfen.', 'Turnringe Holz'],
  ],
  Schwimmen: [
    ['Schwimmbrille', 30, 1, 0, 'Muss ohne Band kurz am Auge haften.', 'Schwimmbrille'],
    ['Badebekleidung', 50, 1, 0, 'Eng anliegend, chlorbeständig.', 'Schwimmhose Badeanzug Training'],
    ['Pull Buoy und Brett', 20, 0, 1, 'Liegt in vielen Bädern bereit.', 'Pull Buoy Schwimmbrett'],
  ],
  Fußball: [
    ['Fußballschuhe', 65, 1, 0, 'Sohle zum Platz: FG für Naturrasen, AG für Kunstrasen, TF für Hartplatz.', 'Fußballschuhe'],
    ['Schienbeinschoner', 12, 1, 1, 'Im Spielbetrieb Pflicht.', 'Schienbeinschoner'],
    ['Ball', 23, 0, 1, 'Größe 5 für Erwachsene.', 'Fußball Größe 5'],
  ],
  Tennis: [
    ['Schläger', 50, 1, 1, 'Gebraucht gut. Rahmen auf Haarrisse prüfen, neue Bespannung einplanen.', 'Tennisschläger'],
    ['Tennisschuhe', 38, 1, 0, 'Sohle passend zu Sand oder Hartplatz.', 'Tennisschuhe'],
    ['Bälle', 12, 1, 0, 'Neue Bälle springen deutlich besser.', 'Tennisbälle'],
  ],
  'Klettern und Bouldern': [
    ['Kletterschuhe', 45, 1, 1, 'Eng, aber ohne Schmerzen. Gebraucht nur mit dicker Sohle.', 'Kletterschuhe'],
    ['Gurt', 25, 1, 0, 'Nur neu. Alter und Schäden sind gebraucht nicht sicher erkennbar.', 'Klettergurt'],
    ['Sicherungsgerät und Karabiner', 22, 1, 0, 'Nur neu, vorher einen Sicherungskurs machen.', 'Sicherungsgerät Klettern'],
    ['Chalkbag', 8, 1, 1, 'Zum Bouldern reichen Schuhe und Chalk.', 'Chalkbag'],
  ],
  'Boxen und Kampfsport': [
    ['Boxhandschuhe', 45, 1, 0, 'Aus Hygienegründen neu. Zum Training oft 12 bis 16 oz.', 'Boxhandschuhe'],
    ['Bandagen', 8, 1, 0, 'Etwa 4 m Länge.', 'Boxbandagen'],
    ['Mundschutz', 10, 1, 0, 'Fürs Sparring Pflicht, immer neu.', 'Mundschutz Boxen'],
    ['Boxsack', 37, 0, 1, 'Halterung und Decke müssen das Gewicht tragen.', 'Boxsack'],
  ],
  Wandern: [
    ['Wanderschuhe', 50, 1, 0, 'Mit Wandersocken anprobieren, vorher einlaufen.', 'Wanderschuhe'],
    ['Regenjacke', 28, 1, 1, 'Bei gebrauchten Jacken Nähte und Beschichtung prüfen.', 'Regenjacke Outdoor'],
    ['Rucksack', 22, 1, 1, '20 bis 30 Liter für Tagestouren.', 'Wanderrucksack 25L'],
  ],
  Ski: [
    ['Skischuhe', 35, 1, 1, 'Passform ist wichtiger als Marke. Sohlen dürfen nicht spröde sein.', 'Skischuhe'],
    [
      'Ski mit Bindung',
      38,
      1,
      1,
      'Gebraucht gut. Bindung vor der ersten Fahrt im Fachgeschäft einstellen lassen.',
      'Ski mit Bindung',
    ],
    ['Helm', 12, 1, 0, 'Immer neu.', 'Skihelm'],
    ['Jacke und Hose', 15, 1, 1, 'Wassersäule und Nähte prüfen.', 'Skijacke Skihose'],
  ],
};
// ---------- Gemeinsame Daten
// Konto des Betreibers: nur dieses Konto wählt Bilder und gibt Trainingsvorschläge frei
const OWN = 'u_eDP06zKiyRByKn20dk3o4w';
const COM = {
    routes: {},
    gyms: {},
    dishes: {},
    efforts: {},
    ratings: {},
    people: {},
    posts: {},
    groups: {},
    react: {},
    chat: {},
  },
  ready = {},
  names = {};
const me = () => U || 'ich',
  who = i => (i == me() ? 'Du' : COM.people[i]?.nick || names[i] || 'Jemand');
async function loadNames(done) {
  if (!user?.profiles) return;
  const ids = [
    ...new Set([
      ...Object.keys(COM.efforts),
      ...Object.keys(COM.people),
      ...Object.keys(COM.react),
      ...Object.keys(COM.ratings),
      ...['routes', 'gyms', 'dishes', 'posts', 'groups', 'spots'].flatMap(k => Object.values(COM[k]).map(x => x.by)),
    ]),
  ].filter(i => i && !(i in names) && i != U);
  if (!ids.length) return;
  try {
    const p = await user.profiles(ids);
    for (const i of ids) names[i] = p[i]?.name || '';
    done();
  } catch (e) {}
}
function cput(c, id, o) {
  if (KT?.web) {
    const r = KT.cput(c, id, o);
    if (r != null) return r;
  }
  if (mode == 'wait' || (mode == 'db' && !ready[c])) {
    say('Die gemeinsamen Daten laden noch. Bitte gleich noch einmal versuchen.');
    return false;
  }
  COM[c][id] = clean(o);
  if (mode == 'db')
    q = q
      .then(() => db.doc(c + '/' + id).set(clean(o)))
      .catch(() => say('Speichern hat nicht geklappt. Zum Mitmachen brauchst du Bearbeitungsrechte für diese Seite.'));
  else LS('ap-com', COM);
  return true;
}
function cdel(c, id) {
  if (KT?.on) return KT.cdel(c, id);
  delete COM[c][id];
  if (mode == 'db') q = q.then(() => db.doc(c + '/' + id).delete()).catch(() => say('Löschen hat nicht geklappt.'));
  else LS('ap-com', COM);
}
const board = id =>
  Object.entries(COM.efforts)
    .filter(([, e]) => e.t?.[id])
    .map(([u, e]) => ({ u, ...e.t[id] }))
    .sort((a, b) => a.sec - b.sec);
const rate = k => {
  const a = Object.entries(COM.ratings)
    .filter(([, x]) => x.r?.[k])
    .map(([u, x]) => ({ u, ...x.r[k] }));
  return { a, n: a.length, avg: a.reduce((t, x) => t + num(x.s), 0) / (a.length || 1) };
};
const rad = Math.PI / 180,
  dist = (a, b) => {
    const x = (b.o - a.o) * Math.cos((a.a + b.a) / 2),
      y = b.a - a.a;
    return Math.sqrt(x * x + y * y) * 6371;
  };
const res = (g, a, b, st) => {
  const o = [];
  let i = 1;
  for (let d = a; d <= b + 1e-9; d += st) {
    while (i < g.cum.length - 1 && g.cum[i] < d) i++;
    const p = g.P[i - 1],
      n = g.P[i],
      f = Math.max(0, Math.min(1, (d - g.cum[i - 1]) / (g.cum[i] - g.cum[i - 1] || 1)));
    o.push({ a: p.a + (n.a - p.a) * f, o: p.o + (n.o - p.o) * f, t: p.t + (n.t - p.t) * f });
  }
  return o;
};
const rpts = x => {
  const o = [];
  for (let i = 0; i < x.pts.length; i += 2) o.push({ a: x.pts[i] * rad, o: x.pts[i + 1] * rad });
  return o;
};
// Zeit auf der Route: alle Routenpunkte müssen der Reihe nach innerhalb von 40 m passiert werden
function match(x, g) {
  const R = rpts(x),
    T = res(g, 0, g.km, 0.015),
    gap = Math.ceil((x.km / R.length + 0.3) / 0.015);
  let best = 0;
  for (let i = 0; i < T.length; i++) {
    if (dist(T[i], R[0]) > 0.04) continue;
    let j = i,
      ok = true;
    for (const p of R) {
      let k = j;
      while (k < T.length && k - j <= gap && dist(T[k], p) > 0.04) k++;
      if (k >= T.length || k - j > gap) {
        ok = false;
        break;
      }
      j = k;
    }
    if (ok) {
      const s = T[j].t - T[i].t;
      if (s > 0 && (!best || s < best)) best = s;
    }
  }
  return Math.round(best);
}
function effort(id, sec) {
  const o = clean(COM.efforts[me()] || { t: {} }),
    old = o.t[id]?.sec;
  if (old && old <= sec) return `Geschafft in ${hms(sec)}. Deine Bestzeit bleibt ${hms(old)}.`;
  const prev = board(id)[0];
  o.t[id] = { sec, date: today() };
  if (!cput('efforts', me(), o)) return '';
  return board(id)[0].u == me() && prev?.u != me()
    ? `${hms(sec)}. Die Route gehört jetzt dir.`
    : `${hms(sec)}. Platz ${board(id).findIndex(b => b.u == me()) + 1} auf dieser Route.`;
}
const file = async (f, t) => gpx(await f.text(), t);
// ---------- GPS-Prüfung
function gpx(txt, type) {
  const x = new DOMParser().parseFromString(txt, 'text/xml'),
    P = [...x.getElementsByTagNameNS('*', 'trkpt')]
      .map(p => ({
        a: (+p.getAttribute('lat') * Math.PI) / 180,
        o: (+p.getAttribute('lon') * Math.PI) / 180,
        t: Date.parse(p.getElementsByTagNameNS('*', 'time')[0]?.textContent) / 1000,
        c: num(p.getElementsByTagNameNS('*', 'cad')[0]?.textContent),
        h: parseFloat(p.getElementsByTagNameNS('*', 'ele')[0]?.textContent),
      }))
      .filter(p => isFinite(p.a + p.o));
  if (P.length < 10) throw Error('In der Datei stecken zu wenig GPS-Punkte.');
  let d = 0;
  const cum = [0];
  for (let i = 1; i < P.length; i++) {
    const p = P[i - 1],
      q = P[i],
      h = Math.sin((q.a - p.a) / 2) ** 2 + Math.cos(p.a) * Math.cos(q.a) * Math.sin((q.o - p.o) / 2) ** 2;
    d += 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
    cum.push(d);
  }
  if (!P.every(p => isFinite(p.t)))
    return { P, cum, km: d, sec: 0, bad: true, text: 'Die Datei enthält keine Zeiten. Die Bewegung lässt sich nicht prüfen.' };
  const sp = win => {
      const o = [];
      let j = 0;
      for (let i = 0; i < P.length; i++) {
        while (P[i].t - P[j].t > win) j++;
        const s = P[i].t - P[j].t;
        if (s >= win * 0.8) o.push(((cum[i] - cum[j]) / s) * 3600);
      }
      return o.sort((a, b) => a - b);
    },
    m1 = sp(60),
    m5 = sp(300),
    sec = P.at(-1).t - P[0].t,
    mv = m1.filter(v => v > 1.5),
    med = mv[Math.floor(mv.length / 2)] || 0,
    top = m1.at(-1) || 0,
    t5 = m5.at(-1) || 0,
    cad = P.map(p => p.c).filter(Boolean),
    ac = cad.reduce((a, b) => a + b, 0) / (cad.length || 1),
    step = ac > 120 ? ac : ac * 2;
  let is = top > 75 || med > 48 ? 'motor' : t5 > 24 || med > 19 ? 'bike' : med < 6.8 ? 'walk' : 'run';
  if (is == 'bike' && cad.length && step > 150 && med < 23 && t5 <= 24) is = 'run';
  const N = { motor: 'Auto, Bahn oder anderem Fahrzeug', bike: 'Radfahren', walk: 'Gehen oder Wandern', run: 'Laufen' },
    want = type == 'bike' ? 'bike' : 'run',
    good = type == 'other' || is == want || (want == 'run' && is == 'walk') || (want == 'bike' && is == 'run' && med > 11);
  return {
    P,
    cum,
    km: d,
    sec,
    bad: !good,
    text: `GPS-Check: ${good ? 'plausibel' : 'passt nicht zur gewählten Sportart'}. Das Muster sieht nach ${N[is]} aus (typisch ${de(med)} km/h, schnellste Minute ${de(top)} km/h${cad.length ? ', Schritt- oder Trittdaten vorhanden' : ''}).`,
  };
}

// ---------- Video-Check
async function frames(file) {
  const v = document.createElement('video');
  v.muted = true;
  v.playsInline = true;
  v.preload = 'auto';
  v.src = URL.createObjectURL(file);
  const ev = (e, ms = 15000) =>
    new Promise((r, j) => {
      const t = setTimeout(() => j(Error('Das Video lässt sich hier nicht lesen. Versuche es als MP4 (H.264).')), ms);
      v.addEventListener(
        e,
        () => {
          clearTimeout(t);
          r();
        },
        { once: true },
      );
      v.addEventListener(
        'error',
        () => {
          clearTimeout(t);
          j(Error('Das Video lässt sich hier nicht lesen. Versuche es als MP4 (H.264).'));
        },
        { once: true },
      );
    });
  await ev('loadeddata');
  if (!isFinite(v.duration) || v.duration > 40)
    throw Error('Bitte ein Video mit höchstens 40 Sekunden wählen, am besten nur eine Wiederholung.');
  const s = 480 / Math.max(v.videoWidth, v.videoHeight),
    w = Math.round(v.videoWidth * s),
    h = Math.round(v.videoHeight * s),
    out = [];
  for (let k = 0; k < 3; k++) {
    const c = document.createElement('canvas');
    c.width = w * 3;
    c.height = h * 2;
    const x = c.getContext('2d');
    for (let i = 0; i < 6; i++) {
      const n = k * 6 + i,
        p = ev('seeked');
      v.currentTime = (v.duration * (n + 0.5)) / 18;
      await p;
      const a = (i % 3) * w,
        b = Math.floor(i / 3) * h;
      x.drawImage(v, a, b, w, h);
      x.fillStyle = '#000';
      x.fillRect(a, b, 44, 30);
      x.fillStyle = '#fff';
      x.font = 'bold 22px sans-serif';
      x.fillText(n + 1, a + 8, b + 23);
    }
    out.push(await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82)));
  }
  URL.revokeObjectURL(v.src);
  return out;
}

// ---------- Planvorlagen
const X = s =>
    s.split(' ').map(t => {
      const [id, a, b] = t.split(':');
      return { id, sets: +a, reps: +b };
    }),
  Gy = (title, s) => ({ title, type: 'gym', ex: X(s) }),
  Ru = (title, km, text) => ({ title, type: 'run', km, text });
const LIB = [
  [
    'Ganzkörper Einstieg',
    'Kraft',
    'Drei Einheiten, alle großen Bewegungen, wenig Zeit pro Training.',
    [
      Gy('Ganzkörper A', 'squat:3:8 bench:3:8 lat:3:10 plank:3:40'),
      Gy('Ganzkörper B', 'rdl:3:10 press:3:8 crow:3:10 lunge:2:10'),
      Gy('Ganzkörper C', 'legp:3:10 incl:3:10 row:3:10 legr:3:12'),
    ],
  ],
  [
    'Push, Pull, Beine',
    'Muskelaufbau',
    'Klassische Aufteilung für drei bis sechs Tage.',
    [
      Gy('Push', 'bench:4:8 press:3:8 incl:3:10 side:3:15 tri:3:12'),
      Gy('Pull', 'dead:3:5 pull:3:8 row:3:10 face:3:15 curl:3:12'),
      Gy('Beine', 'squat:4:8 rdl:3:10 legp:3:12 legc:3:12 calf:4:15'),
    ],
  ],
  [
    'Ober- und Unterkörper',
    'Kraft',
    'Vier Einheiten, jede Muskelgruppe zweimal pro Woche.',
    [
      Gy('Oberkörper schwer', 'bench:4:5 row:4:6 press:3:8 pull:3:6 tri:2:12'),
      Gy('Unterkörper schwer', 'squat:4:5 rdl:3:8 legc:3:10 calf:3:12 plank:3:45'),
      Gy('Oberkörper Volumen', 'incl:3:10 lat:3:10 dip:3:10 crow:3:12 curl:3:12'),
      Gy('Unterkörper Volumen', 'dead:3:5 legp:3:12 lunge:3:10 legx:3:12 legr:3:12'),
    ],
  ],
  [
    'Grundübungen 5 × 5',
    'Kraft',
    'Zwei Einheiten im Wechsel, Gewicht steigt in kleinen Schritten.',
    [Gy('Tag A', 'squat:5:5 bench:5:5 row:5:5'), Gy('Tag B', 'squat:3:5 press:5:5 dead:2:5 pull:3:6')],
  ],
  [
    'Calisthenics Basis',
    'Körpergewicht',
    'Klimmzüge, Dips und Liegestütze sauber aufbauen.',
    [
      Gy('Zug und Rumpf', 'pull:4:5 crow:3:10 legr:3:10 plank:3:45'),
      Gy('Druck', 'dip:4:6 push:4:12 lunge:3:12 plank:3:45'),
      Gy('Alles zusammen', 'pull:3:5 dip:3:6 push:3:12 lunge:3:12 legr:3:10'),
    ],
  ],
  [
    'Erste 5 km',
    'Laufen',
    'Drei ruhige Läufe pro Woche mit Gehpausen.',
    [
      Ru('Laufen und Gehen', 3, 'Abwechselnd 3 Min. laufen und 1 Min. gehen'),
      Ru('Lockerer Lauf', 4, 'Gehpausen, wann immer du sie brauchst'),
      Ru('Längerer Lauf', 5, 'Sehr ruhig, du kannst dich dabei unterhalten'),
    ],
  ],
  [
    'Halbmarathon Basis',
    'Laufen',
    'Vier Läufe mit einer schnellen und einer langen Einheit.',
    [
      Ru('Lockerer Lauf', 7, 'Ruhig bleiben'),
      Ru('Intervalle', 9, '2 km einlaufen, 5 × 1.000 m zügig mit 2 Min. Trabpause, auslaufen'),
      Ru('Lockerer Lauf', 6, 'Ruhig bleiben'),
      Ru('Langer Lauf', 14, 'Gleichmäßig und locker'),
    ],
  ],
  [
    'Hybrid',
    'Kraft und Laufen',
    'Zwei Krafttage und zwei Läufe, gut neben einem anderen Sport.',
    [
      Gy('Oberkörper', 'bench:4:6 row:4:8 press:3:8 lat:3:10 face:2:15'),
      Ru('Intervalle', 8, '2 km einlaufen, 4 × 1.000 m zügig mit 2 Min. Trabpause, auslaufen'),
      Gy('Beine und Rumpf', 'squat:4:6 rdl:3:8 lunge:3:10 plank:3:45'),
      Ru('Langer Lauf', 12, 'Gleichmäßig und locker'),
    ],
  ],
];

// ---------- Auswertung
const loadOf = w => ((w.sec || 0) / 60) * (w.rpe || 5),
  kcalOf = w => Math.round((SPO(sportOf(w))[5] * bw() * (w.sec || 0)) / 3600);
const wkLoad = i => {
  const m = add(mon(today()), -7 * i),
    z = add(m, 6);
  return W.filter(w => w.date >= m && w.date <= z).reduce((a, w) => a + loadOf(w), 0);
};
function loadState() {
  const rl = i => {
      const z = add(today(), -7 * i),
        m = add(z, -6);
      return W.filter(w => w.date >= m && w.date <= z).reduce((a, w) => a + loadOf(w), 0);
    },
    n = rl(0),
    p = [1, 2, 3, 4].map(rl),
    k = p.filter(x => x > 0).length,
    a = p.reduce((x, y) => x + y, 0) / 4;
  return {
    n,
    a,
    k,
    r: k > 1 && a ? n / a : 0,
    t:
      k < 2
        ? 'Ab der dritten Trainingswoche siehst du hier, ob du zu schnell steigerst.'
        : n > a * 1.5
          ? 'Deutlich mehr als sonst. Plane jetzt ruhige Tage ein.'
          : n > a * 1.2
            ? 'Mehr als sonst. Achte auf Schlaf und Pausen.'
            : n < a * 0.6
              ? 'Weniger als sonst. Gut zur Erholung.'
              : 'Im gewohnten Bereich.',
  };
}
// athletesplace Index: eigener Richtwert aus sechs Bereichen, 0 bis 100
function score() {
  const f = S.profile.sex == 'f' ? 0.7 : S.profile.sex == 'd' ? 0.85 : 1,
    B = bw(),
    up = S.sp.roll,
    rf = up ? { bench: 1.6, press: 1, lat: 1.4, row: 1.3 } : { bench: 1.5, squat: 2, dead: 2.4, press: 1, pull: 0.6 },
    ls = Object.keys(rf)
      .map(k => curLift(k) / (B * rf[k] * f))
      .filter(x => x > 0)
      .sort((a, b) => b - a)
      .slice(0, 3),
    q = ls.length ? (ls.reduce((a, b) => a + b, 0) / Math.max(2, ls.length)) * 100 : 0;
  let e = 0;
  for (const [sp, D, T] of [
    ['run', 10, 2100],
    ['bike', 40, 3900],
    ['swim', 1, 840],
  ]) {
    const has =
      S.goals.some(g => g.k == 'end' && g.sport == sp && g.start) ||
      W.some(w => spKey(w) == sp && w.km >= END[sp].min * 1.4 && w.sec && !w.gpsBad);
    if (has) {
      const g = S.goals.find(g => g.k == 'end' && g.sport == sp && g.start),
        t = curEnd({ sport: sp, km: D, start: g ? riegel(g.start, g.km, D, END[sp].x) : 0 });
      e = Math.max(e, 100 - (t / (T * (S.profile.sex == 'f' ? 1.1 : 1)) - 1) * 90);
    }
  }
  const h =
      [0, 1, 2, 3].reduce((a, i) => {
        const m = add(mon(today()), -7 * i);
        return a + W.filter(w => w.date >= m && w.date <= add(m, 6)).reduce((x, w) => x + (w.sec || 0), 0);
      }, 0) /
      4 /
      3600,
    ws = Array.from({ length: 8 }, (_, i) => {
      const m = add(mon(today()), -7 * i);
      return new Set(W.filter(w => w.date >= m && w.date <= add(m, 6)).map(w => w.date)).size;
    }),
    k = (ws.reduce((a, x) => a + Math.min(1, x / 3), 0) / 8) * 100,
    sp = new Set(W.filter(w => w.date >= add(today(), -60)).map(sportOf)).size,
    gp = S.goals.filter(g => !['hab', 'mus'].includes(g.k)),
    pr = gp.length ? (gp.reduce((a, g) => a + prog(g), 0) / gp.length) * 100 : 0;
  const v = [
    ['Kraft', q],
    ['Ausdauer', e],
    ['Umfang', (h / 7) * 100],
    ['Konstanz', k],
    ['Vielfalt', (sp / 5) * 100],
    ['Ziele', pr],
  ].map(([n, x]) => [n, Math.round(cap(x || 0, 0, 100))]);
  return { v, t: Math.round(v.reduce((a, x) => a + x[1], 0) / 6) };
}
// Verlauf eines Ziels: gemessene Punkte und die Linie bis zum Zieldatum
function track(g) {
  const p = [];
  if (g.k == 'lift')
    for (const w of W) {
      const b = best(w, g.ex);
      b && p.push([w.date, b]);
    }
  else if (g.k == 'end' && g.target)
    for (const w of W)
      if (spKey(w) == g.sport && w.km >= Math.max(END[g.sport].min * 1.4, g.km * 0.25) && w.sec && !w.gpsBad)
        p.push([w.date, riegel(w.sec, w.km, g.km, END[g.sport].x)]);
      else;
  else if (g.h) p.push(...g.h);
  return p;
}
function advise() {
  const o = [],
    m = add(mon(today()), 7),
    w = week(m),
    p = Object.entries(w.days).map(([d, s]) => ({ ...s, date: d })),
    seen = new Set();
  for (const n of w.notes)
    if (!seen.has(n[0])) {
      seen.add(n[0]);
      o.push(n);
    }
  if (gentle())
    o.unshift(['Ruhiger Modus', 'Ohne Maximalversuche und Intervalle. Kläre deinen Plan mit deiner Praxis oder Hebamme.']);
  const um = S.goals.filter(g => g.date < today() && real(g) != 'Ziel erreicht');
  if (um.length)
    o.unshift([
      um.length == 1 ? gname(um[0]) : `${um.length} Ziele sind abgelaufen`,
      'Die Zeit ist um. Tipp auf das Ziel und gib ihm ein neues Datum oder nimm es heraus',
    ]);
  for (const g of S.goals) {
    if (g.date <= today()) continue;
    const t = real(g);
    if (/knapp|Ambi|schnell/.test(t))
      o.push([
        gname(g),
        t + (g.k == 'bw' ? '. Verschiebe das Datum.' : '. Verschiebe das Datum oder gib dem Ziel mehr Vorrang.'),
      ]);
    if (g.k == 'end' && num(g.km)) {
      const l = Math.max(
          0,
          ...Object.values(S.avail).flatMap(a =>
            a.on
              ? [[a.min, a.fix], ...(a.on2 ? [[a.min2, a.fix2], ...(a.x || []).map(y => [y.min, y.fix])] : [])].map(y =>
                  y[1] ? 0 : num(y[0]),
                )
              : [],
          ),
        ),
        k = g.km * (g.km > 30 && g.sport == 'run' ? 0.66 : 0.75),
        n = Math.min((k * easyPace(g.sport)) / 60, g.sport == 'bike' ? 300 : 180);
      if (l && l < n * 0.85)
        o.push([
          'Mehr Zeit für lange Einheiten',
          `Für ${kmN(g.km)} werden etwa ${de(Math.round(n / 10) * 10)} Minuten am Stück wichtig. Dein längster freier Termin hat ${l}.`,
        ]);
    }
  }
  for (const sp of new Set(S.goals.filter(g => g.k == 'end' && g.date > today()).map(g => g.sport)))
    if (!farOf(sp))
      o.unshift([
        sp == 'run' ? 'Wie weit bist du schon gelaufen?' : END[sp].n + ': Wie weit warst du schon?',
        'Trag deine weiteste Strecke unter „Körper und Ausstattung“ ein. Dann passen Umfang und Tempo besser zu dir.',
      ]);
  for (const d of w.ds || [])
    if (d.got && d.got < Math.min(2, d.ideal) && d.w >= 2)
      o.push([
        (d.k == 'gym' ? 'Kraft' : END[d.k]?.n || d.sport) + ' nur einmal pro Woche',
        'Für spürbaren Fortschritt sind zwei Einheiten besser. Ein weiterer Tag oder eine zweite Einheit am selben Tag würde helfen.',
      ]);
  if (w.moegl > w.tage)
    o.push([
      'Du musst nicht jeden Tag trainieren',
      `Der Plan nutzt ${w.tage} von ${w.moegl} möglichen Tagen. An den anderen erholst du dich.`,
    ]);
  if (p.some(s => s.ss)) o.push(['Supersätze sind aktiv', 'An kurzen Tagen wechseln sich zwei Nebenübungen ab.']);
  const l = W.slice(-3);
  if (l.length == 3 && l.every(x => x.rpe >= 9))
    o.unshift([
      'Dreimal am Limit',
      'Deine letzten Einheiten waren maximal anstrengend. Nimm das nächste Training bewusst leichter.',
    ]);
  if (loadState().r > 1.5) o.unshift(['Sehr viel auf einmal', loadState().t]);
  return o;
}
