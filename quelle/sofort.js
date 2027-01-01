// Steht im Web ganz oben in der Seite und läuft vor dem Programm: Sofortbild, gemerkte Tipper, Rettung bei halbem Laden
(() => {
  const d = document,
    h = d.documentElement,
    v = h.dataset.v,
    q = new URLSearchParams(location.search),
    hol = k => localStorage.getItem(k),
    leer = k => [null, 'null'].includes(hol(k)),
    zwei = n => String(n).padStart(2, '0');
  const a = (window.ap0 = {
    v,
    bild: null,
    bereit: false,
    // Kurze Prüfzahl über die gespeicherten Daten
    pr(s) {
      let x = s.length;
      for (let i = 0, n = Math.max(1, x >> 17); i < s.length; i += n) x = (x * 31 + s.charCodeAt(i)) | 0;
      return s && x;
    },
    male() {
      const b = a.bild;
      if (!b) return;
      try {
        const m = d.getElementById('main'),
          n = d.getElementById('nav');
        m.innerHTML = b.h;
        n.innerHTML = b.n;
        n.style.setProperty('--i', b.i);
        n.hidden = false;
        for (const k in b.f) h.style.setProperty(k, b.f[k]);
      } catch (e) {
        a.bild = null;
      }
      h.classList.remove('sb');
    },
    da() {
      a.bereit = true;
      const t = a.tipp;
      a.tipp = [];
      try {
        sessionStorage.removeItem('ap-alt');
      } catch (e) {}
      for (const [e, s, i] of t) {
        const z = e.isConnected ? e : [...d.querySelectorAll('main button,nav button')].filter(x => sig(x) == s)[i];
        try {
          z?.click();
        } catch (f) {}
      }
    },
    tipp: [],
    // Programm nicht angekommen: gespeicherte Fassung nehmen, sonst die Einzeldateien der vorigen Fassung, sonst Bescheid sagen
    async rette(mix) {
      if (a.bereit || a.rettet) return;
      a.rettet = 1;
      let w = 0;
      try {
        w = +sessionStorage.getItem('ap-alt') || 0;
        sessionStorage.setItem('ap-alt', w + 1);
      } catch (e) {}
      const k = window.caches ? await caches.keys().catch(() => []) : [];
      let da = 0;
      for (const n of k) if (n.startsWith('ap-v-') && (await caches.match('./', { cacheName: n }))) da = n;
      if (da && w == (mix ? 1 : 0) && navigator.serviceWorker?.controller) {
        q.set('alt', 1);
        return location.replace('?' + q + location.hash);
      }
      if (mix && !w) {
        await Promise.all([fetch('./', { cache: 'reload' }), fetch('ap.js?v=' + v, { cache: 'reload' })]).catch(() => {});
        return location.reload();
      }
      if (!mix && k.includes('ap-p') && (await caches.match('start.js', { cacheName: 'ap-p' }))) {
        d.querySelectorAll('style').forEach(e => e.remove());
        const l = d.createElement('link');
        l.rel = 'stylesheet';
        l.href = 'app.css';
        d.head.append(l);
        a.bereit = true;
        for (const n of ALT) {
          const s = d.createElement('script');
          s.src = n + '.js';
          s.async = false;
          d.body.append(s);
        }
        return;
      }
      a.rettet = 0;
      const p = d.querySelector('main>p');
      if (p && !a.bild) {
        p.innerHTML = 'Keine Verbindung. Deine Daten sind sicher auf dem Gerät.<br><br><button>Noch einmal versuchen</button>';
        p.querySelector('button').onclick = () => location.reload();
      }
      try {
        sessionStorage.removeItem('ap-alt');
      } catch (e) {}
      addEventListener('online', () => a.bereit || location.reload());
    },
  });
  const ALT =
    'nativ data more moves engine care plans split ground app careui track pro insta social bild foto orte tracker live karte neu studio welten mehrlast galerie trackui rang teilen splitui form jahr netzdaten netz inst start'.split(
      ' ',
    );
  if (q.has('alt')) {
    q.delete('alt');
    history.replaceState(null, '', location.pathname + (q.size || String(q) ? '?' + q : '') + location.hash);
  }
  // Als App gestartet: Platz für Kamera und Leisten schon vor dem ersten Bild
  if (navigator.standalone || ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode:${m})`).matches)) {
    h.classList.add('allein');
    d.querySelector('meta[name=viewport]').content = 'width=device-width,initial-scale=1,viewport-fit=cover';
  }
  const sig = e => e.tagName + JSON.stringify(e.dataset) + (e.getAttribute('aria-label') || '');
  addEventListener(
    'click',
    e => {
      if (a.bereit) return;
      const b = e.target.closest?.('main button,nav button');
      if (!b || b.onclick) return;
      e.stopPropagation();
      e.preventDefault();
      // Doppelt getippt, weil noch nichts kam, zählt einmal
      if (a.tipp.at?.(-1)?.[0] != b)
        a.tipp.push([b, sig(b), [...d.querySelectorAll('main button,nav button')].filter(x => sig(x) == sig(b)).indexOf(b)]);
    },
    true,
  );
  try {
    const s = hol('ap-sb');
    if (s) {
      const b = JSON.parse(s),
        t = new Date();
      if (
        b.v == v &&
        b.d == t.getFullYear() + '-' + zwei(t.getMonth() + 1) + '-' + zwei(t.getDate()) &&
        b.k == (JSON.parse(hol('ap-konto'))?.id || '') &&
        b.p == a.pr(hol('ap-data') || '')
      ) {
        if (
          b.w == innerWidth &&
          ['', '#home'].includes(location.hash) &&
          !String(q) &&
          ['ap-log', 'ap-trk', 'ap-gps'].every(leer)
        ) {
          a.bild = b;
          h.classList.add('sb');
        }
      } else localStorage.removeItem('ap-sb');
    }
  } catch (e) {
    a.bild = null;
  }
  // Kommt das Programm nicht an, obwohl eine vollständige Fassung auf dem Gerät liegt, nicht länger warten
  setTimeout(async () => {
    if (
      !a.bereit &&
      window.caches &&
      navigator.serviceWorker?.controller &&
      (await caches.keys()).some(k => k.startsWith('ap-v-'))
    )
      a.rette();
  }, 7000);
})();
