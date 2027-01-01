// Prüft den Tracker mit künstlichen Strecken, deren Länge, Höhe und Bewegungszeit bekannt sind. node gps.js   (AP=/pfad für eine andere Fassung)
const fs = require('fs'),vm = require('vm'),path = require('path'),AP = (process.env.AP || path.dirname(__dirname)) + '/';
let T0 = Date.UTC(2026, 5, 10, 21, 30), now = T0, perf = 1e5, KV = {}, cb = null, iv = [], saved = null, max = 5e6;
const el = () => new Proxy(function () {}, { get: (t, k) => (k in t && k != 'name' && k != 'length' ? t[k] : k == 'open' ? false : k == Symbol.toPrimitive ? () => '' : ['dataset', 'style', 'classList', 'parentElement'].includes(k) ? (t[k] = el()) : () => {}), set: (t, k, v) => ((t[k] = v), true) });
class D2 extends Date { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } }
function neu() {
  const L = {}, X = { console, Date: D2, performance: { now: () => perf }, document: { getElementById: i => (L[i] ??= el()), createElement: el, body: el(), addEventListener() {}, querySelectorAll: () => [], hidden: false, documentElement: el() }, localStorage: { getItem: k => KV[k] ?? null, setItem(k, v) { if (Object.entries(KV).reduce((a, [q, x]) => a + (q == k ? 0 : x.length), 0) + v.length > max) throw Error('voll'); KV[k] = String(v); }, removeItem: k => delete KV[k] }, navigator: { geolocation: { watchPosition: s => ((cb = s), 1), clearWatch() {}, getCurrentPosition() {} }, userAgent: '', platform: '' }, setInterval: f => (iv.push(f), iv.length), clearInterval() {}, setTimeout: () => 0, clearTimeout() {}, addEventListener() {}, matchMedia: () => ({}), isSecureContext: true };
  X.window = X; X.globalThis = X; iv = []; cb = null; vm.createContext(X);
  vm.runInContext(['nativ.js', 'data.js', 'more.js', 'engine.js'].filter(f => f != 'nativ.js').map(f => fs.readFileSync(AP + f, 'utf8')).join('\n') + `;var NAT=false,natP='',P={},K={x:0,y:0,z:15},A={savelog(){globalThis.AUS=JSON.parse(JSON.stringify(L));globalThis.TR=L.tr;L=null},free(){}},kX=x=>x,kY=x=>x,ic=()=>'',say=t=>(globalThis.MSG??=[]).push(t),closeS=()=>{},openS=()=>{},kInit=()=>{},kGo=()=>{},kDraw=()=>{},kmL=()=>[1,5,10],planned=()=>[],ohneZ=()=>true,keep=()=>{},same=()=>{},newL=o=>{globalThis.NEWL=o},opt=()=>'',mput=async(k,v)=>{(globalThis.IDB??={})[k]=v},mget=async k=>globalThis.IDB?.[k],kP=new Map(),render=()=>{},view='home',sheet=null,stat=()=>'';\n` + fs.readFileSync(AP + 'tracker.js', 'utf8') + ';globalThis.trk=trk;globalThis.G={gpx,dist,apply,put,get W(){return W},get mode(){return mode},set mode(v){mode=v}};', X);
  return X;
}
let sd = 7; const rnd = () => ((sd = (sd * 48271) % 2147483647), sd / 2147483647), gs = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(6.28318 * rnd());
// o: n Sekunden, v(i) m/s, kurve rad/s, rausch [langsam, schnell] m, hoehe(i,strecke), fehlt(i), sprung(i) m, uhr(i) ms, tempo: liefert das Handy Geschwindigkeit
function lauf(X, sport, o, weiter) {
  let x = 0, y = 0, h = 0.4, cx = 0, cy = 0, ca = 0, km = 0, mov = 0, up = 0, al0 = null, vm = 0;
  const [sc, sw] = o.rausch || [4, 1], a = Math.exp(-1 / (o.tau || 40)), b = Math.sqrt(1 - a * a);
  cx = gs() * sc; cy = gs() * sc; if (!weiter) X.trk.start({ type: sport == 'Laufen' ? 'run' : 'other', sport, title: sport });
  for (let i = 0; i < o.n; i++) {
    now += 1000; perf += 1000; if (o.uhr) now += o.uhr(i);
    const v = o.v(i); h += (o.kurve ?? 0.02) * Math.sin(i / 23) + 0.01 * gs(); x += v * Math.cos(h); y += v * Math.sin(h); km += v; if (v > 0.2) mov++; vm = Math.max(vm, v);
    const al = o.hoehe ? o.hoehe(i, km) : 200; if (al0 != null && al > al0) up += al - al0; al0 = al;
    cx = a * cx + b * sc * gs(); cy = a * cy + b * sc * gs(); ca = a * ca + b * 3.5 * gs();
    if (o.stopp && i == o.stopp[0]) X.trk.F.pause(el()); if (o.stopp && i == o.stopp[1]) X.trk.F.pause(el());
    if (!o.fehlt?.(i)) { const s = o.sprung?.(i) || 0; cb?.({ timestamp: now, coords: { latitude: 50 + (y + cy + sw * gs() + s) / 111195, longitude: 10 + (x + cx + sw * gs() + s * 0.6) / 111195 / Math.cos(50 * Math.PI / 180), accuracy: o.acc ? o.acc(i) : Math.max(4, (sc + sw) * 1.3), altitude: al + ca + gs(), altitudeAccuracy: 6, speed: o.tempo ? Math.max(0, v + gs() * 0.15) : null } }); }
    iv.forEach(f => f());
  }
  return { km: km / 1e3, mov, up, vm: vm * 3.6, n: o.n };
}
const ende = X => { X.trk.R.pause || X.trk.F.pause(el()); X.trk.F.ende(el()); return X.TR || X.NEWL; };
module.exports = { neu, lauf, ende, el, setz: o => { if (o.max) max = o.max; if (o.kv) KV = o.kv; if (o.vor) { now += o.vor; perf += o.vor; } return { KV, now }; } };
if (require.main === module) {
  let F = 0; const Z = (n, sport, o, g = 2, t = {}) => {
    KV = {}; sd = 7; now = T0; const e = []; let w, r, pn;
    for (let k = 0; k < (o.mal || 3); k++) { const X = neu(); w = lauf(X, sport, o); pn = X.trk.R.p.length; r = ende(X); r.km ??= 0; e.push(w.km ? ((r.km - w.km) / w.km) * 100 : r.km * 1000); }
    const m = e.reduce((a, b) => a + b, 0) / e.length, s = Math.max(...e.map(Math.abs)), ok = s <= g && (t.up == null || Math.abs((r.up || 0) - w.up) <= t.up) && (t.mov == null || Math.abs((r.mov || 0) - w.mov) <= t.mov) && (t.v == null || Math.abs((r.vmax || 0) - w.vm) <= t.v);
    F += !ok; console.log((ok ? 'ok   ' : 'FEHLT') + ' ' + n.padEnd(38), w.km ? `Strecke ${w.km.toFixed(2)} km, Fehler ${m.toFixed(1)} %, höchstens ${s.toFixed(1)} %` : `Stand: höchstens ${s.toFixed(0)} m dazuerfunden`, `| hoch ${r.up ?? '-'} statt ${w.up.toFixed(0)} | bewegt ${r.mov ?? '-'} statt ${w.mov} s | Spitze ${r.vmax ?? '-'} statt ${w.vm.toFixed(1)} | Punkte ${pn}`);
  };
  const j = i => 3 * (1 + 0.08 * Math.sin(i / 60)), ampel = i => (i % 400 < 60 ? 0 : 3);
  Z('Laufen, üblich', 'Laufen', { n: 3600, v: j }, 2, { up: 20, mov: 40, v: 2.5 });
  Z('Laufen, schnelles Rauschen 5 m', 'Laufen', { n: 3600, v: j, rausch: [3, 5] }, 2, { up: 20 });
  Z('Laufen, Rauschen 10 m', 'Laufen', { n: 3600, v: j, rausch: [9, 3] }, 3);
  Z('Laufen, Rauschen 30 m', 'Laufen', { n: 3600, v: j, rausch: [25, 8], acc: () => 35 }, 6);
  Z('Laufen hügelig', 'Laufen', { n: 3600, v: j, hoehe: (i, m) => 200 + 30 * Math.sin(m / 320) }, 2, { up: 60 });
  Z('Laufen mit Ampeln', 'Laufen', { n: 3600, v: ampel, tempo: 1 }, 2.5, { mov: 200 });
  Z('1 Stunde stehen', 'Laufen', { n: 3600, v: () => 0 }, 60);
  Z('1 Stunde stehen, 10 m, Tempo bekannt', 'Laufen', { n: 3600, v: () => 0, rausch: [9, 3], tempo: 1 }, 60);
  Z('Sehr langsam gehen', 'Walking', { n: 3600, v: () => 0.55 }, 6);
  Z('Spazieren', 'Walking', { n: 3600, v: () => 1.2 }, 3, { mov: 150 });
  Z('Stadt mit Sprüngen', 'Laufen', { n: 3600, v: j, rausch: [6, 2], sprung: i => (i % 300 > 280 && i % 300 < 288 ? 60 : 0) }, 4);
  Z('Tunnel je 90 s', 'Laufen', { n: 3600, v: j, fehlt: i => i % 900 > 800 && i % 900 < 890, kurve: 0.004 }, 3);
  Z('Gesperrt, 6 Minuten ohne GPS', 'Laufen', { n: 3600, v: j, fehlt: i => i > 1500 && i < 1860, kurve: 0.002 }, 3);
  Z('Pause 10 Minuten', 'Laufen', { n: 2400, v: i => (i > 900 && i < 1500 ? 0 : 3), stopp: [900, 1500] }, 2.5, { mov: 60 });
  Z('Uhr springt 1 h vor und zurück', 'Laufen', { n: 3600, v: j, uhr: i => (i == 1000 ? 36e5 : i == 2500 ? -36e5 : 0) }, 2, { mov: 60 });
  Z('Radfahren', 'Radfahren', { n: 3600, v: i => 7 + 2 * Math.sin(i / 50) }, 2, { mov: 40, v: 4 });
  Z('Ski 90 km/h, Lift', 'Ski alpin', { n: 3600, v: i => (i % 600 < 200 ? 22 + 3 * Math.sin(i / 20) : 3), kurve: 0.12, hoehe: i => { const q = i % 600; return q < 200 ? 2400 - 3 * q : 1800 + 1.5 * (q - 200); } }, 3, { up: 130, v: 8 });
  const t = Date.now(); Z('6 Stunden Rad, jede Sekunde', 'Radfahren', { n: 21600, v: i => 6.5 + 2 * Math.sin(i / 70), mal: 1 }, 2); console.log('Rechenzeit', Date.now() - t, 'ms');
  console.log(F ? F + ' Fälle daneben' : 'KEINE FEHLER'); process.exitCode = F ? 1 : 0;
}
