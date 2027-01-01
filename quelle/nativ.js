// Athletes Place: Brücke zur richtigen App (Android und iPhone). Im Browser ist NAT aus und nichts ändert sich
const NAT = !!window.Capacitor?.isNativePlatform?.() && typeof Capacitor.nativePromise == 'function',
  natP = NAT ? Capacitor.getPlatform() : '',
  natC = (p, m, o = {}) => Capacitor.nativePromise(p, m, o);
if (NAT) document.documentElement.classList.add('nat');
// Arbeit, die erst nach dem ersten Bild drankommt. Jeder Teil läuft für sich, damit Tippen dazwischen ankommt
let startL = [];
const nachStart = f => (startL ? startL.push(f) : f()),
  ruheL = f => (window.requestIdleCallback ? window.requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 200)),
  startAb = () => {
    const l = startL;
    startL = null;
    if (!l) return;
    let an = 0;
    const los = () => an++ || l.forEach(f => setTimeout(f));
    requestAnimationFrame(() => setTimeout(los));
    setTimeout(los, 400);
  };
// GPS, das bei gesperrtem Handy weiterläuft. Rückgabe ist die Nummer zum Abstellen
const natGps = (titel, punkt, nein) => {
    if (natP == 'android') natC('LocalNotifications', 'requestPermissions').catch(() => {});
    return Capacitor.nativeCallback(
      'BackgroundGeolocation',
      'addWatcher',
      {
        backgroundTitle: titel,
        backgroundMessage: 'Deine Strecke wird aufgezeichnet.',
        requestPermissions: true,
        stale: false,
        distanceFilter: 3,
      },
      (l, e) => {
        if (e) return nein(e);
        if (l)
          punkt(
            {
              latitude: l.latitude,
              longitude: l.longitude,
              accuracy: l.accuracy,
              altitude: l.altitude,
              altitudeAccuracy: l.altitudeAccuracy,
            },
            Math.min(Date.now(), l.time || Date.now()),
          );
      },
    );
  },
  natAus = id => natC('BackgroundGeolocation', 'removeWatcher', { id }).catch(() => {}),
  natEin = () => natC('BackgroundGeolocation', 'openSettings').catch(() => {});
const b64 = b =>
  new Promise((r, j) => {
    const f = new FileReader();
    f.onload = () => r(String(f.result).split(',')[1]);
    f.onerror = () => j(Error('Die Datei ließ sich nicht lesen.'));
    f.readAsDataURL(b);
  });
async function natTeil(file) {
  const { uri } = await natC('Filesystem', 'writeFile', { path: file.name, data: await b64(file), directory: 'CACHE' });
  await natC('Share', 'share', { files: [uri], dialogTitle: 'Teilen' });
}
// Android legt Dateien unter Dokumente ab, das iPhone zeigt das Teilen-Menü mit „Bild sichern“
async function natSich(o) {
  const f =
    o.data instanceof Blob ? new File([o.data], o.filename) : new File([o.data], o.filename, { type: 'application/json' });
  if (natP != 'android')
    return natTeil(f).catch(e => {
      if (!/cancel/i.test(e?.message || '')) throw e;
    });
  await natC('Filesystem', 'writeFile', {
    path: 'Athletes Place/' + f.name.replace(/(\.\w+)$/, `-${Date.now().toString(36)}$1`),
    data: await b64(f),
    directory: 'DOCUMENTS',
    recursive: true,
  });
  setTimeout(() => say('Gesichert unter Dokumente, Ordner Athletes Place.'), 60);
}
// Erkennungszeichen für den Home-Bildschirm, nur auf der eigenen Website
if (!window.claude && /^https?:$/.test(location.protocol) && !NAT)
  for (const [r, h] of [
    ['manifest', 'manifest.json'],
    ['apple-touch-icon', 'app/bild/icon-180.png'],
  ]) {
    if (document.querySelector(`link[rel="${r}"]`)) continue;
    const l = document.createElement('link');
    l.rel = r;
    l.href = h;
    document.head.append(l);
  }
// Selbsttest auf dem virtuellen Handy beim Bauen: startet eine Aufzeichnung und schreibt mit
if (NAT && /[?&]probe=1/.test(location.search))
  addEventListener('load', () =>
    setTimeout(() => {
      S.start = today();
      trkGo({ type: 'run', sport: 'Laufen', title: 'Probelauf' });
      const z = () =>
        console.log(
          'PROBE ' +
            JSON.stringify({
              s: Math.round((Date.now() - (trk.R?.t0 || 0)) / 1e3),
              p: trk.R?.p.length,
              km: trk.R?.km,
              zu: document.hidden,
              m: trk.R?.aus1 || '',
            }),
        );
      setInterval(z, 5000);
      z();
    }, 3500),
  );
