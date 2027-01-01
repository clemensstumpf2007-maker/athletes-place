// Lange und abgebrochene Aufzeichnungen: Platzbedarf, Neustart, voller Speicher, alte Daten. node gpsspeicher.js
const { neu, lauf, ende, el, setz } = require('./gps.js');
let F = 0; const ok = (n, b, x = '') => { F += !b; console.log((b ? 'ok   ' : 'FEHLT') + ' ' + n, x); }, gr = KV => Object.entries(KV).filter(([k]) => /^ap-trk/.test(k)).reduce((a, [, v]) => a + v.length, 0);
(async () => {
  let KV = {}; const v = i => 3 * (1 + 0.08 * Math.sin(i / 60));
  setz({ kv: KV }); let X = neu(); const w = lauf(X, 'Laufen', { n: 21600, v }); const n0 = X.trk.R.p.length, km0 = X.trk.R.km; ok('6 Stunden laufen', Math.abs(km0 / w.km - 1) < 0.02, `${n0} Punkte, gesichert ${(gr(KV) / 1e3).toFixed(0)} kB, je Sicherung ${(KV['ap-trk'].length / 1e3).toFixed(0)} kB`);
  // Absturz ohne Vorwarnung, 20 Sekunden später neu geöffnet
  setz({ vor: 20000 }); X = neu(); await X.trk.zurueck(); ok('nach Absturz da und läuft weiter', X.trk.R && !X.trk.R.pause && km0 - X.trk.R.km < 0.04, `verloren ${((km0 - X.trk.R.km) * 1000).toFixed(0)} m`);
  const w2 = lauf(X, 'Laufen', { n: 600, v }, 1); const r = ende(X); ok('Ende nach Neustart', r.km > km0 + w2.km * 0.95, r.km + ' km'); ok('aufgeräumt', gr(KV) == 0); ok('im Tagebuch klein', r.z.length < 6000, `${(r.z.length / 1e3).toFixed(1)} kB statt ${(JSON.stringify(r.p).length / 1e3).toFixed(1)} kB`);
  // Nur die Uhr, kein GPS
  setz({ kv: (KV = {}) }); X = neu(); lauf(X, 'Laufen', { n: 1800, v, fehlt: () => 1 }); X = neu(); await X.trk.zurueck(); ok('Uhr ohne GPS überlebt', X.trk.R?.p.length === 0 && !X.trk.R.pause);
  // Nach einem Tag wieder geöffnet
  setz({ kv: (KV = {}) }); X = neu(); lauf(X, 'Laufen', { n: 900, v }); setz({ vor: 26 * 36e5 }); X = neu(); await X.trk.zurueck(); const r3 = ende(X); ok('am nächsten Tag noch da, Zeit endet beim letzten Stand', r3.sec < 915 && r3.km > 2.5, r3.sec + ' s');
  // Speicher voll
  setz({ kv: (KV = {}), max: 25000 }); X = neu(); lauf(X, 'Laufen', { n: 10800, v }); const I = X.IDB, km = X.trk.R.km; ok('voll: Ausweichspeicher und Hinweis', I?.['ap-trk'] && X.MSG.some(m => /voll/.test(m))); X = neu(); X.IDB = I; await X.trk.zurueck(); ok('voll: alles wieder da', km - X.trk.R.km < 0.04, ((km - X.trk.R.km) * 1000).toFixed(0) + ' m');
  // Alte Einträge mit Punktliste
  setz({ kv: (KV = {}), max: 5e6 }); X = neu(); const alt = { id: 'x', date: '2026-01-01', tr: { km: 1, p: [[50.12345, 10.1, 0, 200, 0, 0], [50.1239, 10.1011, 9, 201, 10.5, 0.1], [50.12, 10.2, 20, null, 9.1, 0.25]] } }, vor = JSON.stringify(alt.tr.p); X.trk.pack(alt); ok('alte Strecke unverändert lesbar', JSON.stringify(alt.tr.p) == vor && !JSON.stringify(alt).includes('[['));
  X.G.mode = 'local'; X.G.put('y', { kind: 'workout', date: '2026-01-02', tr: { km: 1, p: JSON.parse(vor) } }); ok('Speichern packt', X.G.W[0].tr.z && X.G.W[0].tr.p.length == 3 && !KV['ap-data'].includes('"p":[['));
  console.log(F ? F + ' Fälle daneben' : 'KEINE FEHLER'); process.exitCode = F ? 1 : 0;
})();
