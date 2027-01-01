// Athletes Place: Splits. Für jede Sportart mit Ziel wählt man, wie sich die Woche aufteilt. Freie Tage dürfen frei bleiben
const MG = { G: 'br,rü,sh,bi,tr,qu,ha,gl,wa,ru', O: 'br,rü,sh,bi,tr', U: 'qu,ha,gl,wa,ru', D: 'br,sh,tr', Z: 'rü,bi' };
const mgS = s => [...new Set(s.split('+').flatMap(x => (MG[x] || x).split(',')))];
// Kraft: Kürzel|Name|Text|Stufe|Tage (Titel=Muskeln)
const SPLG = `gk1|Einmal Ganzkörper|Erhält deine Kraft neben viel anderem Sport.|1|Ganzkörper=G
gk2|Ganzkörper A und B|Jeder Muskel zweimal pro Woche. Der beste Einstieg.|1|Ganzkörper A=G;Ganzkörper B=G
ou2|Oberkörper, Unterkörper|Kurz und klar getrennt, jeder Muskel einmal.|1|Oberkörper=O;Unterkörper=U
aus2|Kraft für Ausdauersport|Ein Beintag mit Rumpf, ein Oberkörpertag. Macht robust und lässt die Beine für Läufe und Fahrten frisch.|1|Beine und Rumpf=U;Oberkörper und Rumpf=O+ru
ok2|Zweimal Oberkörper|Wenn deine Beine im Fußball, beim Laufen oder auf dem Rad schon genug tun.|1|Oberkörper A=O;Oberkörper B=O
dz2|Drücken und Ziehen mit Beinen|Vorderseite und Rückseite im Wechsel.|2|Drücken und Beine vorn=D+qu;Ziehen und Beine hinten=Z+ha,gl,wa,ru
gk3|Dreimal Ganzkörper|Jeder Muskel dreimal, kurze Pausen zwischen den Reizen. Sehr gut für Kraft und Aufbau.|1|Ganzkörper A=G;Ganzkörper B=G;Ganzkörper C=G
ppl3|Push, Pull, Beine|Der Klassiker mit drei Tagen. Jeder Muskel einmal, dafür gründlich.|2|Push=D;Pull=Z;Beine=U
oug3|Oberkörper, Unterkörper, Ganzkörper|Jeder Muskel zweimal, trotzdem nur drei Tage.|2|Oberkörper=O;Unterkörper=U;Ganzkörper=G
sbd3|Kniebeuge, Bank, Kreuzheben|Ein Tag pro großer Übung. Für Kraftziele und Powerlifting.|2|Kniebeuge-Tag=qu,gl,wa,ru;Bank-Tag=D;Kreuzheben-Tag=ha,gl,rü,bi,ru
arn3|Brust und Rücken, Schultern und Arme, Beine|Gegenspieler zusammen, einmal pro Woche.|2|Brust und Rücken=br,rü;Schultern und Arme=sh,bi,tr;Beine=U
ok2u1|Zweimal Oberkörper, einmal Beine|Gut neben Laufen, Rad oder Ballsport.|1|Oberkörper A=O;Beine und Rumpf=U;Oberkörper B=O
po3|Zweimal Beine und Po, einmal Oberkörper|Schwerpunkt auf Gesäß und Oberschenkeln.|1|Beine und Po A=U;Oberkörper=O;Beine und Po B=U
ou4|Oberkörper, Unterkörper ×2|Vier Tage, jeder Muskel zweimal. Für die meisten die beste Mischung.|2|Oberkörper A=O;Unterkörper A=U;Oberkörper B=O;Unterkörper B=U
gk4|Viermal Ganzkörper, kurz|Vier kurze Einheiten statt drei langer.|2|Ganzkörper A=G;Ganzkörper B=G;Ganzkörper C=G;Ganzkörper D=G
pplg4|Push, Pull, Beine, Ganzkörper|Push Pull Beine plus ein zweiter Reiz für alles.|2|Push=D;Pull=Z;Beine=U;Ganzkörper=G
vh4|Vorderseite, Rückseite ×2|Brust, Schultern und Oberschenkel vorn gegen Rücken, Gesäß und hinten.|2|Vorderseite A=br,sh,qu;Rückseite A=rü,ha,gl,bi;Vorderseite B=br,sh,tr,qu;Rückseite B=rü,ha,gl,wa,ru
tg4|Torso, Arme und Beine ×2|Brust und Rücken frisch, Arme mit den Beinen.|2|Torso A=br,rü,sh;Arme und Beine A=bi,tr,qu,ha,gl;Torso B=br,rü,sh;Arme und Beine B=bi,tr,qu,ha,gl,wa
br4|Vier Muskelgruppen|Brust mit Trizeps, Rücken mit Bizeps, Beine, Schultern mit Rumpf.|2|Brust und Trizeps=br,tr;Rücken und Bizeps=rü,bi;Beine=U;Schultern und Rumpf=sh,ru
po4|Fokus Beine und Po|Dreimal Unterkörper mit einem Oberkörpertag.|2|Po und hinten=gl,ha,ru;Oberkörper=O;Oberschenkel vorn und Po=qu,gl,wa;Ganzer Unterkörper=U
okf4|Fokus Oberkörper|Dreimal Oberkörper, einmal Beine.|2|Push=D;Pull=Z;Beine=U;Oberkörper=O
sbd4|Kniebeuge, Bank, Kreuzheben, Bank|Vier Tage Powerlifting mit doppeltem Bankdrücken.|3|Kniebeuge-Tag=qu,gl,wa,ru;Bank schwer=D;Kreuzheben-Tag=ha,gl,rü,ru;Bank leicht und Rücken=D+rü,bi
pplou5|Push, Pull, Beine, Oberkörper, Unterkörper|Fünf Tage, jeder Muskel zweimal.|2|Push=D;Pull=Z;Beine=U;Oberkörper=O;Unterkörper=U
br5|Ein Muskel pro Tag|Brust, Rücken, Beine, Schultern, Arme. Der klassische Bodybuilding-Split.|3|Brust=br;Rücken=rü;Beine=U;Schultern und Rumpf=sh,ru;Arme=bi,tr
gk5|Fünfmal Ganzkörper, kurz|Jeden Tag wenig, in der Woche viel.|3|Ganzkörper A=G;Ganzkörper B=G;Ganzkörper C=G;Ganzkörper D=G;Ganzkörper E=G
okf5|Fokus Oberkörper, fünf Tage|Brust, Rücken und Schultern doppelt, Beine einmal.|3|Brust und Trizeps=br,tr;Rücken und Bizeps=rü,bi;Beine=U;Schultern und Arme=sh,bi,tr;Brust und Rücken=br,rü
po5|Fokus Beine und Po, fünf Tage|Drei Tage unten, zwei oben.|3|Po schwer=gl,ha;Push=D;Oberschenkel=qu,gl,wa;Pull=Z;Unterkörper leicht=U
ppl6|Push, Pull, Beine ×2|Sechs Tage, jeder Muskel zweimal. Nur wenn Kraft dein Hauptsport ist.|3|Push A=D;Pull A=Z;Beine A=U;Push B=D;Pull B=Z;Beine B=U
arn6|Brust und Rücken, Schultern und Arme, Beine ×2|Der Arnold-Split. Viel Umfang, viel Erholung nötig.|3|Brust und Rücken A=br,rü;Schultern und Arme A=sh,bi,tr;Beine A=U;Brust und Rücken B=br,rü;Schultern und Arme B=sh,bi,tr;Beine B=U
ou6|Oberkörper, Unterkörper ×3|Jeder Muskel dreimal, sechs kürzere Tage.|3|Oberkörper A=O;Unterkörper A=U;Oberkörper B=O;Unterkörper B=U;Oberkörper C=O;Unterkörper C=U`
  .split('\n')
  .map(l => {
    const [id, n, x, lv, d] = l.split('|');
    return {
      id,
      n,
      x,
      l: +lv,
      d: d.split(';').map(y => {
        const [t, m] = y.split('=');
        return { t, m: mgS(m) };
      }),
    };
  });
const SUBN = {
  run: { e: ['easy', 'Locker'], l: ['long', 'Lang'], q: ['qual', 'Intervalle'], t: ['tempo', 'Tempo'] },
  bike: { e: ['easy', 'Locker'], l: ['long', 'Lang'], q: ['qual', 'Intervalle'], t: ['tempo', 'Schwelle'] },
  swim: { e: ['easy', 'Technik'], l: ['long', 'Lang'], q: ['qual', 'Intervalle'], t: ['tempo', 'Tempo'] },
};
const SPLE = {
  run: `l1|Ein langer Lauf|Hält die Grundlage, wenn anderes wichtiger ist.|1|l
el|Kurz und lang|Ein lockerer und ein langer Lauf.|1|el
ql|Tempo und lang|Zwei Läufe mit klarer Aufgabe. Gut neben anderem Sport.|2|ql
eql|Klassisch|Locker, Intervalle oder Tempo, lang. Für die meisten Ziele richtig.|1|eql
eel|Nur locker|Dreimal ruhig, eine davon länger. Für Einstieg und Wiederkehr.|1|eel
qtl|Dreimal mit Aufgabe|Intervalle, Tempolauf, lang. Wenig Läufe, dafür hart.|3|qtl
eqel|80 zu 20|Viermal, davon nur einmal hart. Sehr verträglich.|2|eqel
eqtl|Tempo betont|Zwei harte Läufe, für 5 und 10 km auf Zeit.|3|eqtl
eeel|Grundlage|Viermal ruhig, baut Kilometer auf.|1|eeel
eqetl|Fünfmal klassisch|Intervalle, Tempolauf, langer Lauf, dazwischen locker.|3|eqetl
eqeel|Fünfmal 80 zu 20|Viel ruhig, ein harter Tag. Gut für Halbmarathon und Marathon.|2|eqeel
eeeel|Fünfmal Grundlage|Nur ruhige Kilometer.|2|eeeel
eqetel|Sechsmal, Leistung|Zwei harte Läufe, ein langer, drei lockere.|3|eqetel
eqeeel|Sechsmal 80 zu 20|Viel Umfang bei einem harten Tag.|3|eqeeel`,
  bike: `l1|Eine lange Ausfahrt|Am Wochenende raus.|1|l
el|Kurz und lang|Unter der Woche locker, am Wochenende länger.|1|el
ql|Intervalle und lang|Kurz und knackig auf der Rolle, dazu eine lange Fahrt.|2|ql
eql|Klassisch|Locker, Intervalle, lang.|1|eql
eel|Nur locker|Grundlage in drei Fahrten.|1|eel
qtl|Dreimal mit Aufgabe|Intervalle, Schwelle, lang. Für wenig Zeit.|3|qtl
eqel|80 zu 20|Viermal, nur einmal hart.|2|eqel
eqtl|Schwelle betont|Zwei harte Fahrten für mehr Leistung.|3|eqtl
eqetl|Fünfmal klassisch|Zwei harte, zwei lockere, eine lange Fahrt.|3|eqetl
eqeel|Fünfmal 80 zu 20|Viel Zeit im Sattel, ein harter Tag.|2|eqeel
eqetel|Sechsmal, Leistung|Für Rennen und lange Touren.|3|eqetel`,
  swim: `e1|Einmal Technik|Hält dein Gefühl fürs Wasser.|1|e
el|Technik und lang|Sauber schwimmen, dann Strecke.|1|el
eq|Technik und Intervalle|Kurze Einheiten mit Tempo.|2|eq
eql|Klassisch|Technik, Intervalle, lange Einheit.|1|eql
eel|Zweimal Technik, einmal lang|Wenn die Technik noch bremst.|1|eel
qtl|Dreimal mit Aufgabe|Intervalle, Tempo, lang.|3|qtl
eqel|Viermal ausgewogen|Zweimal Technik, einmal hart, einmal lang.|2|eqel
eqtl|Tempo betont|Für Bestzeiten.|3|eqtl
eqetl|Fünfmal klassisch|Zwei harte Einheiten, der Rest ruhig.|3|eqetl`,
};
for (const k in SPLE)
  SPLE[k] = SPLE[k].split('\n').map(l => {
    const [id, n, x, lv, d] = l.split('|');
    return { id, n, x, l: +lv, d: [...d].map(c => ({ t: SUBN[k][c][1], s: SUBN[k][c][0] })) };
  });
// Andere Sportarten: Technik, Kondition, Praxis, Athletik, Ruhig
const SPLA = [
  ['s1', 'Eine volle Einheit', 'Hält dich drin.', 1, 'S'],
  ['ts', 'Technik und Praxis', 'Einmal üben, einmal anwenden.', 1, 'TS'],
  ['ks', 'Kondition und Praxis', 'Fitter für das, was zählt.', 1, 'KS'],
  ['ss', 'Zweimal Praxis', 'Einfach machen, am besten im Verein.', 1, 'SS'],
  ['tks', 'Technik, Kondition, Praxis', 'Die runde Woche für die meisten.', 1, 'TKS'],
  ['tts', 'Zweimal Technik, einmal Praxis', 'Wenn du sauberer werden willst.', 1, 'TTS'],
  ['sas', 'Praxis und Athletik', 'Zweimal Praxis, dazu Kraft und Schnelligkeit.', 2, 'SAS'],
  ['tkas', 'Rundum', 'Technik, Kondition, Athletik und Praxis.', 2, 'TKAS'],
  ['tsks', 'Viel Praxis', 'Zweimal Praxis, dazu Technik und Kondition.', 2, 'TSKS'],
  ['tksas', 'Fünfmal', 'Wie im Verein: üben, fordern, spielen.', 3, 'TKSAS'],
  ['tksars', 'Sechsmal mit ruhigem Tag', 'Nur wenn das dein Hauptsport ist.', 3, 'TKSARS'],
].map(([id, n, x, l, d]) => ({ id, n, x, l, d: [...d].map(c => ({ c })) }));
const AN = { T: 'Technik', K: 'Kondition', S: 'Praxis', A: 'Athletik', R: 'Locker' };
const AG = {
  ball: [
    ['Fußball', 'Basketball', 'Handball', 'Volleyball', 'Hockey', 'American Football', 'Rugby'],
    {
      T: 'Ballkontrolle, Pässe und Abschluss, viele Wiederholungen ohne Druck',
      K: 'Kurze Sprints und Richtungswechsel, 10 bis 20 Sek. schnell, 40 Sek. Pause',
      S: 'Spiel oder Spielformen',
      A: 'Sprünge, Ausfallschritte, Rumpf und Landungen',
    },
  ],
  schlag: [
    ['Tennis', 'Badminton', 'Tischtennis', 'Squash', 'Padel'],
    {
      T: 'Grundschläge und Aufschlag, lange Ballwechsel auf Ziel',
      K: 'Beinarbeit: seitliche Schritte, kurze Antritte, 20 Sek. an, 40 Sek. Pause',
      S: 'Matchpraxis',
      A: 'Rumpfdrehung, Ausfallschritte, Schulter stabil',
    },
  ],
  kampf: [
    ['Boxen', 'Kickboxen', 'Judo', 'Brazilian Jiu-Jitsu', 'Karate', 'Ringen', 'Fechten'],
    {
      T: 'Grundtechniken langsam und sauber, Schatten oder Partnerübung',
      K: 'Runden: 3 Min. Arbeit, 1 Min. Pause am Sack, Dummy oder Seil',
      S: 'Sparring oder Randori mit Kontrolle',
      A: 'Hüfte, Rumpf, Griffkraft und Explosivität',
    },
  ],
  klett: [
    ['Klettern', 'Bouldern'],
    {
      T: 'Leichte Züge, leise Füße, Pausenpositionen',
      K: 'Viele leichte Routen am Stück, Pump aushalten',
      S: 'Projekte an deiner Grenze, lange Pausen',
      A: 'Zugkraft, Rumpf und Gegenspieler. Finger vorsichtig',
    },
  ],
  koerper: [
    ['Turnen', 'Calisthenics', 'Tanzen', 'Ballett', 'Parkour', 'Skateboard'],
    {
      T: 'Grundelemente sauber und frisch, viele Pausen',
      K: 'Durchläufe am Stück ohne lange Pause',
      S: 'Neues lernen und zusammensetzen',
      A: 'Rumpf, Stütz, Sprungkraft und Beweglichkeit',
    },
  ],
  wasser: [
    ['Surfen', 'Segeln', 'Stand-up-Paddling', 'Kanu', 'Tauchen'],
    {
      T: 'Ruhiges Wasser, saubere Technik und Balance',
      K: 'Paddel-Intervalle: 1 Min. zügig, 2 Min. locker',
      S: 'Raus aufs Wasser',
      A: 'Schulter, Rumpf und Balance an Land',
    },
  ],
  strecke: [
    [
      'Triathlon',
      'Trailrunning',
      'Mountainbike',
      'Handbike',
      'Rollstuhlsport',
      'Rudern',
      'Langlauf',
      'Wandern',
      'Walking',
      'Inlineskaten',
      'Eislaufen',
      'Leichtathletik',
    ],
    {
      T: 'Locker mit Blick auf die Technik',
      K: 'Intervalle: 4 bis 6 × 3 Min. zügig, dazwischen 2 Min. locker',
      S: 'Längere Einheit in ruhigem Tempo',
      A: 'Beine, Rumpf und Stabilität',
    },
  ],
  berg: [
    ['Ski alpin', 'Snowboard'],
    {
      T: 'Kurze Schwünge, eine Sache pro Abfahrt',
      K: 'Beinkraft-Ausdauer: Wandsitz, Sprünge, seitliche Schritte',
      S: 'Auf den Berg',
      A: 'Oberschenkel, Rumpf und Balance',
    },
  ],
  fit: [
    ['CrossFit', 'Hyrox', 'Aerobic', 'Seilspringen', 'Spinning', 'Gewichtheben'],
    {
      T: 'Bewegungen leicht und sauber üben',
      K: 'Intervalle: 40 Sek. an, 20 Sek. Pause, 15 bis 20 Min.',
      S: 'Ganzes Workout im Wettkampftempo',
      A: 'Schwere Grundübungen mit wenig Wiederholungen',
    },
  ],
  ruhig: [
    ['Yoga', 'Pilates', 'Mobilität', 'Golf', 'Bogenschießen', 'Reiten'],
    {
      T: 'Eine Sache genau üben',
      K: 'Fließend und etwas fordernder',
      S: 'Ganze Einheit',
      A: 'Rumpf, Hüfte und Schultern kräftigen',
    },
  ],
};
const agOf = s =>
  Object.values(AG).find(g => g[0].includes(s))?.[1] || {
    T: 'Eine Sache genau üben',
    K: 'Etwas schneller oder länger als sonst',
    S: 'Ganze Einheit',
    A: 'Kraft und Stabilität für deinen Sport',
  };
// ---------- Schlüssel, Auswahl, Empfehlung
const spKeyD = d => (d.k == 'hab' ? 'h:' + d.sport : d.k),
  spName = k => (k == 'gym' ? 'Kraft' : END[k]?.n || k.slice(2)),
  spList = k => (k == 'gym' ? SPLG : SPLE[k] || SPLA);
const spDay = (k, y) => y.t || AN[y.c];
function spGet(k, v) {
  if (!v) return null;
  if (typeof v == 'object') {
    const d = spLies(k, v.e || '');
    return d.length ? { id: 'eigen', n: 'Eigener Split', x: '', d, e: v.e } : null;
  }
  return spList(k).find(x => x.id == v) || null;
}
// Freie Plätze einer normalen Woche, ohne feste Termine
const spPlatz = () => {
  const f = A => {
      let d = 0,
        n = 0;
      for (let i = 0; i < 7; i++) {
        const a = A?.[i];
        if (!a?.on) continue;
        const l = [a.fix, ...(a.on2 ? [a.fix2, ...(a.x || []).slice(0, 2).map(y => y.fix)] : [])].filter(x => !x).length;
        if (l) {
          d++;
          n += l;
        }
      }
      return [d, n];
    },
    a = f(S.avail),
    b = S.sp.ab ? f(S.availB) : a;
  return { tage: Math.max(a[0], b[0]), n: Math.max(a[1], b[1]) };
};
const spEig = k => !!S.split?.[k];
// Wie viele Einheiten pro Woche sinnvoll sind, wenn alle Sportarten zusammen betrachtet werden
function spBudget(ds, plus = 0) {
  const P = spPlatz(),
    L = S.sp.lvl,
    dp = P.n - P.tage,
    fix = [0, 1, 2, 3, 4, 5, 6].filter(i => S.avail?.[i]?.on && S.avail[i].fix).length;
  let b = gentle() ? 3 : [3, 5, 6][L - 1] + (ds.length > 2 ? 1 : 0) + (dp > 1 ? L : 0) - (age() >= 60 ? 1 : 0);
  b = Math.max(
    b - Math.floor(fix * 0.67),
    2,
    ds.reduce((a, d) => a + (d.min || 1), 0),
  );
  const mx = gentle() ? 4 : Math.min([5, 9, 12][L - 1], dp ? 99 : 6);
  const tg = S.tage ? Math.min(P.n, S.tage * (dp ? 2 : 1)) : P.n;
  return cap(b + plus, 1, Math.max(1, Math.min(mx, tg)));
}
// Passender Split für n Einheiten. Rückgabe: Kürzel und Grund
function spPick(d, n, ds, got) {
  const k = spKeyD(d),
    L = S.sp.lvl,
    sum = f => ds.reduce((a, x, i) => a + (f(x) ? got[i] : 0), 0),
    en = sum(x => END[x.k]),
    bein = sum(x => x.k == 'run' || x.k == 'bike' || (x.k == 'hab' && SPO(x.sport)[3])),
    gy = sum(x => x.k == 'gym');
  n = cap(n, 1, 6);
  if (k == 'gym') {
    const li = d.lifts || [],
      mu = d.mus || [],
      un = mu.length && mu.every(m => ['qu', 'ha', 'gl', 'wa'].includes(m)),
      ob = mu.length && mu.every(m => ['br', 'rü', 'sh', 'bi', 'tr'].includes(m)),
      leg = li.some(g => LEG(g.ex));
    if (n == 1) return ['gk1', 'Einmal reicht, um Kraft zu halten, während der andere Sport vorgeht.'];
    if (n == 2 && li.some(g => !LEG(g.ex) && (g.prio || 2) < 3))
      return ['gk2', 'Dein Kraftziel kommt so zweimal pro Woche dran, die Beine bleiben dabei kurz.'];
    if (n == 2)
      return bein >= 3
        ? ['aus2', 'Du belastest die Beine schon viel. Ein Beintag genügt, der zweite Tag gehört dem Oberkörper.']
        : ['gk2', 'Bei zwei Tagen trifft Ganzkörper jeden Muskel zweimal.'];
    if (n == 3)
      return un
        ? ['po3', 'Dein Ziel sitzt im Unterkörper.']
        : bein >= 3 && !leg
          ? ['ok2u1', 'Beine arbeiten schon beim anderen Sport mit, deshalb nur ein Beintag.']
          : ['gk3', 'Dreimal Ganzkörper übt jede Bewegung am häufigsten.'];
    if (n == 4)
      return un
        ? ['po4', 'Dein Ziel sitzt im Unterkörper.']
        : ob || (bein >= 3 && !leg)
          ? ['okf4', 'Schwerpunkt oben, die Beine bekommen einen Tag.']
          : ['ou4', 'Jeder Muskel zweimal bei genug Erholung.'];
    return n == 5 ? ['pplou5', 'Fünf Tage, jeder Muskel zweimal.'] : ['ppl6', 'Sechs Tage, jeder Muskel zweimal.'];
  }
  if (END[k]) {
    const D = d.g?.km || 0,
      zeit = !!d.g?.target;
    if (k == 'swim')
      return [['e1'], ['el'], ['eql'], ['eqel'], ['eqetl'], ['eqetl']][n - 1][0] == 'e1'
        ? ['e1', 'Technik hält das Wassergefühl.']
        : [
            ['e1', 'el', 'eql', 'eqel', 'eqetl', 'eqetl'][n - 1],
            n == 2 ? 'Technik und Strecke bringen am Anfang am meisten.' : 'Technik, Tempo und Strecke im Wechsel.',
          ];
    if (n == 1) return ['l1', 'Bei nur einer Einheit bringt die lange am meisten.'];
    if (n == 2)
      return L > 1 && zeit
        ? ['ql', 'Zwei Einheiten mit klarer Aufgabe, weil du ein Zeitziel hast.']
        : ['el', 'Locker und lang legt die Grundlage.'];
    if (n == 3)
      return gentle() || (L < 2 && !zeit)
        ? ['eel', 'Zum Einstieg ruhig, der Umfang wächst langsam.']
        : ['eql', 'Locker, schnell, lang: damit wird alles einmal trainiert.'];
    if (n == 4)
      return L > 2 && zeit && D && D <= 12 && gy < 3
        ? ['eqtl', 'Für schnelle kurze Strecken zwei Tempoeinheiten.']
        : gentle() || L < 2
          ? [k == 'run' ? 'eeel' : 'eqel', 'Viele ruhige Einheiten sind am Anfang am besten.']
          : ['eqel', 'Nur ein harter Tag, so bleibt Kraft für den Rest.'];
    if (n == 5)
      return L > 2 && gy < 2
        ? ['eqetl', 'Zwei harte Tage verkraftest du mit deiner Erfahrung.']
        : ['eqeel', 'Ein harter Tag reicht, der Rest bleibt locker.'];
    return [k == 'run' && (L < 3 || gy > 1) ? 'eqeeel' : 'eqetel', 'Viel Umfang, gut verteilt.'];
  }
  return [
    ['s1', 'ts', 'tks', 'tkas', 'tksas', 'tksars'][n - 1],
    n == 1
      ? 'Eine ganze Einheit bringt mehr als eine halbe Übungsstunde.'
      : n == 2
        ? 'Einmal üben, einmal anwenden.'
        : 'Technik, Kondition und Praxis bringen dich zusammen weiter.',
  ];
}
// Für jeden Schwerpunkt der gewählte oder der empfohlene Split. frei=true: Empfehlung ohne die eigene Auswahl
function spWahl(ds, frei, plus = 0) {
  const B = spBudget(ds, plus),
    fest = ds.map(d => (frei ? null : spGet(spKeyD(d), S.split?.[spKeyD(d)]))),
    rest = ds.filter((_, i) => !fest[i]),
    R = Math.max(rest.length, B - fest.reduce((a, x) => a + (x ? x.d.length : 0), 0)),
    g0 = allot(
      rest.map(d => ({ ...d, ideal: Math.max(1, d.ideal + (plus > 0 ? 1 : 0)) })),
      R,
      0,
    );
  let j = 0;
  const got = ds.map((d, i) => (fest[i] ? fest[i].d.length : Math.max(1, g0[j++])));
  return ds.map((d, i) => {
    if (fest[i]) return { sp: fest[i], n: got[i], own: 1 };
    const [id, why] = spPick(d, got[i], ds, got),
      sp = spList(spKeyD(d)).find(x => x.id == id);
    return { sp, n: sp.d.length, why };
  });
}
// Diese Woche weniger Plätze als Tage im Split: Kraft und Praxis wechseln durch, bei Ausdauer bleibt das Wichtigste
function spTage(d, got, wk) {
  const l = d.sp.d,
    n = l.length;
  if (got >= n) return Array.from({ length: got }, (_, i) => l[i % n]);
  if (END[d.k]) {
    const w = { long: 0, qual: 1, tempo: 2, easy: 3 };
    return l
      .map((x, i) => [x, i])
      .sort((a, b) => w[a[0].s] - w[b[0].s] || a[1] - b[1])
      .slice(0, got)
      .sort((a, b) => a[1] - b[1])
      .map(x => x[0]);
  }
  const s = (wk * got) % n;
  return Array.from({ length: got }, (_, i) => l[(s + i) % n]);
}
// ---------- Eigener Split aus freiem Text: eine Zeile ist ein Training
const spNorm = s =>
  String(s)
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const MW = [
  ['ganzkoerper|full ?body|whole ?body|\\bgk\\b', MG.G],
  ['oberkoerper|upper|\\bok\\b', MG.O],
  ['unterkoerper|lower|\\bbeine?\\b|\\blegs?\\b|beintag|\\buk\\b', MG.U],
  ['push|drueck|druck', MG.D],
  ['pull|\\bzug|zieh', MG.Z],
  ['brust|chest', 'br'],
  ['\\bruecken|back|\\blat', 'rü'],
  ['nacken|traps', 'rü'],
  ['schulter|shoulder|\\bdelts?\\b', 'sh'],
  ['bizeps|biceps|\\bbizi', 'bi'],
  ['trizeps|triceps|\\btrizi', 'tr'],
  ['\\barme?\\b|\\barms?\\b', 'bi,tr'],
  ['\\bpo\\b|gesaess|glute|hintern|booty', 'gl'],
  ['oberschenkel|quad', 'qu,ha'],
  ['beinbeuger|hamstring', 'ha'],
  ['\\bwaden?\\b|calves', 'wa'],
  ['bauch|core|rumpf|\\babs\\b|sixpack', 'ru'],
  ['torso', 'br,rü,sh'],
  ['limbs|gliedmassen', 'bi,tr,qu,ha,gl,wa'],
].map(([r, m]) => [RegExp(r), m.split(',')]);
// Tippfehler: ein Buchstabe falsch, zu viel, zu wenig oder vertauscht
const spVok =
  'brust ruecken beine bizeps trizeps schulter schultern oberkoerper unterkoerper ganzkoerper bauch waden arme nacken bankdruecken kreuzheben kniebeuge kniebeugen klimmzuege schulterdruecken seitheben beinpresse beinstrecker beinbeuger wadenheben latzug rudern liegestuetze druecken druck ziehen locker intervalle tempo technik'.split(
    ' ',
  );
const spTipp = w => {
  if (w.length < 4 || /\d/.test(w) || spVok.includes(w)) return w;
  const nah = (a, b) => {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] == b[i]) i++;
    return (
      a.slice(i + 1) == b.slice(i + 1) ||
      a.slice(i) == b.slice(i + 1) ||
      a.slice(i + 1) == b.slice(i) ||
      (a[i] == b[i + 1] && a[i + 1] == b[i] && a.slice(i + 2) == b.slice(i + 2))
    );
  };
  return spVok.find(v => nah(w, v)) || w;
};
const spWort = t => spNorm(t).split(' ').map(spTipp).join(' ');
// So heißen Übungen im Alltag. Die erste, die zur Ausstattung passt, gewinnt
const EXA = [
  ['(kh|kurzhantel|db|dumbbell).*(bank|bench)', 'dbench'],
  ['schraeg.*(kh|kurzhantel)|(kh|kurzhantel).*schraeg', 'dincl,incl'],
  ['schraegbank|incline', 'incl,dincl'],
  ['enges? bank|close grip', 'cgb'],
  ['brustpresse|chest press', 'mpress'],
  ['^(flach)?bank(druecken)?$|^bench( ?press)?$|bankdruecken', 'bench,dbench,mpress'],
  ['bulgar', 'bulg'],
  ['front ?squat|frontkniebeuge', 'fsquat'],
  ['goblet', 'gsquat'],
  ['hack', 'hack'],
  ['kniebeuge|squat', 'squat,gsquat,bsquat'],
  ['rdl|rumaen|romanian', 'rdl,slrdl'],
  ['sumo', 'sumo'],
  ['trap ?bar', 'trap'],
  ['kreuzheben|deadlift', 'dead,rdl,kbdl'],
  ['hip ?thrust|hueftstoss|hueftheben', 'thrust,bridge'],
  ['beinpresse|leg ?press', 'legp'],
  ['beinstrecker|leg ?ext', 'legx'],
  ['beinbeuger|leg ?curl|beincurl', 'legc,slegc,blegc'],
  ['abduktor|abduct', 'abd'],
  ['adduktor|adduct', 'add'],
  ['ausfallschritt|lunge', 'lunge'],
  ['wadenheben|calf', 'calf'],
  ['seitheben|lateral|side raise', 'side,cside'],
  ['frontheben|front raise', 'front'],
  ['face ?pull', 'face'],
  ['reverse (fly|butterfly)|rear delt|hintere schulter', 'rear'],
  ['butterfly|\\bfl(y|ys|ies)\\b|fliegende', 'fly,dfly'],
  ['(kh|kurzhantel).*schulter', 'dpress'],
  ['schulterdruecken|overhead|\\bohp\\b|military|shoulder press|schulterpresse', 'press,dpress,mshould,bshould'],
  ['klimmzu|klimmzug|pull ?ups?|chin ?ups?', 'pull,apull,lat'],
  ['latzug|latziehen|lat ?pull', 'lat,blat'],
  ['(kh|kurzhantel|einarm).*rudern', 'drow'],
  ['kabelrudern|rudern.*(kabel|sitzend)|cable row|seated row', 'crow'],
  ['rudern|\\brows?\\b', 'row,drow,crow,brow,inv'],
  ['\\bdips?\\b', 'dip,bdip'],
  ['liegestuetz|push ?ups?', 'push,kpush'],
  ['hammer', 'hcurl'],
  ['curl', 'curl,bcurl'],
  ['(trizeps|triceps|trizepsdruecken).*seil|push ?downs?', 'rope,tri'],
  ['french|skull|stirndruecken', 'skull'],
  ['trizepsdruecken', 'tri,rope'],
  ['plank|unterarmstuetz', 'plank'],
  ['beinheben|leg raise', 'legr,legrl'],
  ['crunch|situps?|sit ups?', 'crunch,ccrunch'],
].map(([r, l]) => [RegExp(r), l.split(',')]);
const spEinM = { waden: 'calf', wade: 'calf', bizeps: 'curl', trizeps: 'tri', bauch: 'ccrunch' };
// Sätze: 4x8, 4x8-10 (oben zählt), 3 Sätze 8 Wdh, 3 sets of 8
const spSatz = p => {
  const m =
    p.match(/(\d+)\s*[x×*]\s*(\d+)(?:\s*(?:-|–|bis)\s*(\d+))?/i) ||
    p.match(/(\d+)\s*(?:sätze?|saetze?|sets?)\D{0,8}(\d+)(?:\s*(?:-|–|bis)\s*(\d+))?/i);
  return m && [cap(+m[1], 1, 8), cap(+(m[3] || m[2]), 1, 60)];
};
let EXN = null;
const exText = t => {
  EXN ??= Object.keys(EX).map(id => [id, spNorm(EX[id])]);
  const sz = spSatz(t),
    q = spWort(
      t
        .replace(/\d+\s*[x×*]\s*\d+(\s*(-|–|bis)\s*\d+)?\s*(wdh\.?|reps?|wiederholungen)?/gi, ' ')
        .replace(/\d+\s*(sätze?|saetze?|sets?|wdh\.?|reps?|wiederholungen)\b/gi, ' ')
        .replace(/@\s*\S+|\d+([.,]\d+)?\s*(kg|%|sek\.?|s)(?![a-z])|\brpe\s*\d+/gi, ' '),
    );
  if (sz && spEinM[q]) return spEinM[q];
  if (
    q.length < 3 ||
    q
      .split(' ')
      .every(w =>
        /^(brust|schultern?|bizeps|trizeps|ruecken|beine?|bauch|rumpf|core|po|gesaess|waden?|arme?|push|pull|legs?|day|(ober|unter|ganz)koerper|quads?|hamstrings?|beinbeuger|oberschenkel|nacken|chest|back|shoulders?|arms?|abs|glutes?|calves|upper|lower|fullbody|biceps|triceps|lat|latissimus|druecken|ziehen|druck|zug|vorn|hinten|vordere?|hintere?|und|mit|plus|tag|fokus|leicht|schwer|\d+|[ab])$/.test(
          w,
        ),
      )
  )
    return sz && q == 'beinbeuger' ? 'legc' : null;
  const g = EXN.find(x => x[1] == q);
  if (g) return g[0];
  const al = EXA.find(x => x[0].test(q));
  if (al) {
    const x = al[1].filter(i => EX[i]);
    return x.find(allowed) || x[0] || null;
  }
  if (q.length < 4) return null;
  const w = q.split(' ').filter(x => x.length > 3),
    l = EXN.filter(x => x[1].startsWith(q) || (w.length && w.every(y => x[1].includes(y)))).sort(
      (a, b) => allowed(b[0]) - allowed(a[0]) || XD[b[0]].f.includes('m') - XD[a[0]].f.includes('m') || a[1].length - b[1].length,
    );
  return l[0]?.[0] || null;
};
const spTyp =
    /^(push|pull|legs?|beine?|ok|uk|gk|upper|lower|oberkoerper|unterkoerper|ganzkoerper|torso|limbs|druecken|ziehen|fullbody)$/,
  spFrei = /^(pause|ruhe\w*|frei|rest\b.*|off|nichts|kein training|-+)\s*$/i,
  spWtag =
    /^(?:(?:mo|di|mi|do|fr|sa|so)\.?(?=\s|:|-|–|$)|(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)s?|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\s*(?:[:,\-–]\s*)?/i;
// Aus dem Text werden einzelne Trainings: Aufzählung, Wochentage, „OK/UK“, „PPL x2“, „3x pro Woche“, Überschrift mit Übungen darunter
function spZeilen(k, txt) {
  const o = [];
  for (const roh of String(txt).split('\n')) {
    let z = roh.trim();
    const punkt = /^[-•*–]\s*\S/.test(z);
    if (!z) {
      o.push(null);
      continue;
    }
    for (const t of z.split(
      /\s*[,;]\s*(?=(?:mo|di|mi|do|fr|sa|so|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\.?\s*:?\s+\S)/i,
    )) {
      z = t
        .replace(/^\s*(?:[-•*–]+\s*|\d+[.)]\s+|(?:tag|day|einheit|training)\s*\d+\s*[:.\-–]?\s*)/i, '')
        .replace(spWtag, '')
        .replace(/^\d\s*er[- ]?split\s*:?\s*/i, 'SPLIT ')
        .trim();
      const sp = z.startsWith('SPLIT ');
      if (sp) z = z.slice(6);
      if (!z || spFrei.test(z)) continue;
      // Wie oft: „3x Ganzkörper“, „GK 3x“, „PPL x2“, „3x pro Woche“
      const ex = k == 'gym' && exText(z.split(/[,;]/)[0]),
        mm =
          z.match(/(?:^|\s)([2-6])\s*(?:[x×]|mal)(?!\s*\d)(\s*(?:pro|die|in der|\/)\s*woche)?/i) ||
          z.match(/\s[x×]\s*([2-6])\s*$/i);
      let n = 1;
      if (mm && !ex && !/sprint|huegel|hügel/i.test(z)) {
        n = +mm[1];
        z = z.replace(mm[0], ' ').replace(/\s+/g, ' ').trim();
      }
      let l = [z];
      if (k == 'gym') {
        const q = spWort(z);
        if (/^(ppl|push pull (legs?|beine?))( split)?$/.test(q)) l = ['Push', 'Pull', 'Beine'];
        else if (/^arnold( split)?$/.test(q)) l = ['Brust und Rücken', 'Schultern und Arme', 'Beine'];
        else if (!ex && !z.includes(':') && !/\bund\b|[+&]/i.test(z)) {
          const w = q.split(' ');
          if (w.length > 1 && w.every(x => spTyp.test(x))) l = z.split(/[\s/,;|-]+/).filter(Boolean);
          else if (/[,;]/.test(z) && (sp || z.split(/[,;]/).every(x => spFrei.test(x.trim()) || spTyp.test(spWort(x)))))
            l = z.split(/\s*[,;]\s*/).filter(x => !spFrei.test(x));
        } else if (sp && /,/.test(z)) l = z.split(/\s*,\s*/);
      }
      for (let i = 0; i < n; i++)
        for (const x of l)
          o.push({ z: n > 1 && l.length < 2 && k == 'gym' ? `${x} ${'ABCDEF'[i]}` : x, ex: !!ex && l.length < 2, punkt });
    }
  }
  if (k != 'gym') return o.filter(Boolean).map(x => x.z);
  // Überschrift, darunter Übungen: gehört zusammen
  const kopf = o.some(
      (x, i) => x && !x.ex && !x.z.includes(',') && o[i + 1]?.ex && (o[i + 1].punkt || o[i + 2]?.ex || /:$/.test(x.z)),
    ),
    r = [];
  let auf = null;
  for (const x of o) {
    if (!x) continue;
    if (kopf && x.ex && auf && !/^[^,]*:/.test(x.z)) auf.l.push(x.z);
    else r.push((auf = { z: x.z, l: x.ex && !kopf ? [] : [] }));
    if (x.ex && auf.l.length == 0) auf = null;
  }
  return r.map(x => (x.l.length ? `${x.z.replace(/\s*:\s*$/, '')}: ${x.l.join(', ')}` : x.z.replace(/\s*:\s*$/, '')));
}
// Dauer in Minuten: 45 min, 1h, 1:30 h, 1,5 Std.
const spMin = z => {
  const a = z.match(/(\d+):(\d\d)\s*(?:h|std)/i),
    b = z.match(/(\d+(?:[.,]\d+)?)\s*(?:h|std\.?|stunden?)(?![a-zäöü])/i),
    c = z.match(/(\d{2,3})\s*(?:min|')/i),
    m = a ? +a[1] * 60 + +a[2] : b ? num(b[1]) * 60 : c ? +c[1] : 0;
  return m ? cap(Math.round(m), 10, 300) : 0;
};
const spTitel = t =>
  t
    .replace(/\bOK\b/, 'Oberkörper')
    .replace(/\bUK\b/, 'Unterkörper')
    .replace(/\bGK\b/, 'Ganzkörper');
// Gemerkt, weil jede Woche danach fragt. Neu gelesen, sobald sich Angaben ändern
let spMerk = new Map(),
  spMerkR = -1;
function spLies(k, txt) {
  if (spMerkR != rev) {
    spMerk.clear();
    spMerkR = rev;
  }
  const s = k + '|' + txt;
  if (!spMerk.has(s)) spMerk.set(s, spLesen(k, txt));
  return spMerk.get(s);
}
function spLesen(k, txt) {
  return spZeilen(k, txt)
    .slice(0, 7)
    .map(z => {
      const q = spWort(z);
      if (k == 'gym') {
        const i = z.indexOf(':'),
          t = (i > 0 ? z.slice(0, i) : z.split(/,| mit /)[0]).trim(),
          ex = [];
        for (const p of (i > 0 ? z.slice(i + 1) : z).split(/[,;]/)) {
          const id = exText(p),
            sz = spSatz(p);
          if (id && !ex.some(e => e.id == id))
            ex.push({ id, sets: sz ? sz[0] : 3, reps: sz ? sz[1] : XD[id].f.includes('s') ? 30 : 10 });
        }
        const qt = spWort(
            z
              .split(/[,:;]/)
              .filter(p => !exText(p))
              .join(' ') || z,
          ),
          m = [...new Set(MW.filter(w => w[0].test(qt)).flatMap(w => w[1]))];
        return {
          t: short0(spTitel(t) || 'Training', 40),
          m: m.length ? m : ex.length ? [...new Set(ex.flatMap(e => XD[e.id].a))] : mgS('G'),
          voll: !m.length && !ex.length,
          ex: ex.length ? ex : null,
          x: z,
        };
      }
      if (END[k]) {
        const iv = /\d\s*[x×]\s*\d/.test(z),
          o = z
            .replace(/\d+\s*[x×]\s*\d+(?:[.,]\d+)?\s*(?:km|m|min|sek|s|')?(?![a-zäöü])/gi, ' ')
            .replace(/@?\s*\d+:\d\d\s*(?:min)?\s*\/\s*km|@\s*\d+:\d\d/gi, ' '),
          s = /schwelle|threshold|sweet ?spot/.test(q)
            ? 'tempo'
            : /interval|sprint|vo2|fahrtspiel|huegel|\bberg|\bbahn\b/.test(q) || iv
              ? 'qual'
              : /tempo|zuegig|renn(?!rad)|wettkampf/.test(q)
                ? 'tempo'
                : /lang|long|\blr\b|\blala\b|durchschwimmen|am stueck|ausfahrt|\btour\b/.test(q)
                  ? 'long'
                  : 'easy',
          km = o.match(/(\d+(?:[.,]\d+)?)\s*(km|k|m)(?![a-zäöü])/i),
          ba = k == 'swim' && o.match(/(\d+)\s*bahnen/i);
        let n = km ? num(km[1]) : ba ? +ba[1] * 0.025 : 0;
        if (km && /^m$/i.test(km[2])) n /= 1000;
        if (iv && n <= 3 && k != 'swim') n = 0;
        return { t: short0(z, 34), s, km: Math.min(n, { run: 100, bike: 400, swim: 20 }[k]), min: n ? 0 : spMin(o), x: z };
      }
      return { t: short0(z.split(/[:,]/)[0], 34), x: z, min: spMin(z), c0: 1 };
    });
}
const short0 = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
