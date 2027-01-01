// Athletes Place: eigenständige App aus dem Browser. Startbildschirm, Vollbild, ohne Empfang nutzbar
{
  const web = !window.claude && !NAT && /^https?:$/.test(location.protocol),
    steht =
      NAT ||
      navigator.standalone === true ||
      ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode:${m})`).matches),
    ua = navigator.userAgent,
    innen =
      /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Snapchat|TikTok|musical_ly|Line\/|; wv\)/i.test(ua) ||
      (APOS() && !/Safari\//.test(ua));
  let frage = null,
    da = false;
  if (web) {
    // Vollbild mit eigenem Startbild. Auf dem iPhone zeichnet die Seite das Startbild passend zum Bildschirm
    const m = (n, c) => {
      if (document.querySelector(`meta[name="${n}"]`)) return;
      const e = document.createElement('meta');
      e.name = n;
      e.content = c;
      document.head.append(e);
    };
    m('theme-color', '#0b0c0c');
    m('mobile-web-app-capable', 'yes');
    m('apple-mobile-web-app-capable', 'yes');
    m('apple-mobile-web-app-title', 'Athletes');
    m('apple-mobile-web-app-status-bar-style', 'black');
    if (steht) {
      document.documentElement.classList.add('allein');
      document.querySelector('meta[name=viewport]').content = 'width=device-width,initial-scale=1,viewport-fit=cover';
      navigator.storage?.persist?.().catch(() => {});
      // Die wichtigsten Fotos in Ruhe vorladen, damit sie auch ohne Empfang da sind
      setTimeout(async () => {
        if (!navigator.onLine || navigator.connection?.saveData || LS('ap-vor2')) return;
        const l = [...document.images]
          .map(i => i.getAttribute('src'))
          .filter(x => /^[fs]\//.test(x || ''))
          .concat(
            'arena bahn becken fels halle meer netz raum ring schnee stadion strasse wald welle'
              .split(' ')
              .map(n => fsrc('~' + n, 1)),
            'start bahn laeufer nacht regen kopf kraft ruecken wald yoga rad schwimmen'.split(' ').map(n => fsrc(n, 1)),
          );
        for (const u of new Set(l)) await fetch(u).catch(() => {});
        LS('ap-vor2', 1);
      }, 6000);
    } else if (APOS())
      setTimeout(
        () =>
          ruheL(() => {
            const i = new Image();
            i.onload = () => {
              const d = devicePixelRatio || 3,
                w = Math.min(screen.width, screen.height),
                h = Math.max(screen.width, screen.height),
                c = document.createElement('canvas');
              c.width = w * d;
              c.height = h * d;
              const x = c.getContext('2d'),
                g = w * d * 0.62;
              x.fillStyle = '#0b0c0c';
              x.fillRect(0, 0, c.width, c.height);
              x.drawImage(i, (c.width - g) / 2, (c.height - g) / 2, g, g);
              const l = document.createElement('link');
              l.rel = 'apple-touch-startup-image';
              l.href = c.toDataURL('image/png');
              document.head.append(l);
            };
            i.src = 'app/bild/icon-512.png';
          }),
        2500,
      );
    addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      frage = e;
      if (!sheet && view == 'home' && !busy()) same();
    });
    addEventListener('appinstalled', () => {
      da = true;
      frage = null;
      if (sheet?.k == 'app') closeS();
      say('Athletes Place liegt jetzt auf deinem Startbildschirm.');
      if (view == 'home') same();
    });
    // Kurzbefehle vom App-Symbol
    const z = new URLSearchParams(location.search).get('auf');
    if (z) {
      history.replaceState(null, '', location.pathname + location.hash);
      addEventListener('load', () =>
        setTimeout(() => {
          if (view == 'onb' || view == 'log') return;
          if (z == 'karte') A.com({ dataset: { v: 'karte' } });
          else if (z == 'gps') openS('gps');
        }, 400),
      );
    }
  }
  // ---------- Speicher auf dem Gerät und neue Fassungen
  const V0 = document.documentElement.dataset.v || '',
    sw = kLive.an && isSecureContext && navigator.serviceWorker;
  if (sw) {
    let neu = false,
      zu = 0,
      geprueft = Date.now(),
      uhr = 0,
      gezeigt = false;
    const merkS = 'ap-weiter',
      tippt = () =>
        /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) ||
        [...document.querySelectorAll('input,textarea')].some(
          e => !/checkbox|radio|range|file|hidden/.test(e.type) && e.value != e.defaultValue,
        ),
      nimmtAuf = () => trk.auf() || !!trk.R || !!kM,
      // Nichts unterbrechen: kein Training offen, keine Aufnahme, kein Fenster, kein Text, kein Video
      ruhig = () =>
        !L &&
        !nimmtAuf() &&
        !busy() &&
        !tippt() &&
        !sheet &&
        !document.querySelector('dialog[open],#set,main button:disabled') &&
        $('sv').hidden &&
        !['chat', 'technik', 'fertig'].includes(view) &&
        !(view == 'community' && ext.com == 'karte') &&
        ![...document.querySelectorAll('video,audio')].some(v => !v.paused),
      laden = () => {
        try {
          sessionStorage.setItem(merkS, JSON.stringify([view, scrollY, Date.now()]));
        } catch (e) {}
        location.reload();
      },
      schau = () => {
        if (!neu) return;
        // Acht Sekunden ohne Tippen, dann ist auch die Sicherung im Konto durch
        if (ruhig() && (document.hidden || Date.now() - zu > 8000)) return laden();
        if (!ruhig() && !nimmtAuf() && !document.hidden && !gezeigt) {
          gezeigt = true;
          const b = document.createElement('button');
          b.id = 'neuv';
          b.textContent = 'Neue Version laden';
          b.onclick = e => {
            e.stopPropagation();
            if (tippt() || nimmtAuf()) return say('Speichere erst deine Eingabe, dann geht es weiter.');
            laden();
          };
          document.body.append(b);
          // Einmal kurz zeigen reicht, sonst verdeckt er Felder. Gewechselt wird ohnehin in der nächsten ruhigen Minute
          setTimeout(() => b.remove(), 12000);
        } else if (nimmtAuf()) $('neuv')?.remove();
      },
      da = () => {
        const b = new Set([...document.images].filter(i => i.complete && i.naturalWidth).map(i => i.currentSrc || i.src));
        try {
          for (let i = 0; i < 4; i++) for (const s of planned(add(today(), i))) b.add(phSrc(fSp(s), gnum(s)));
        } catch (e) {}
        sw.controller?.postMessage({ ap: 'da', v: V0, b: [...b].filter(u => !/^(data|blob):/.test(u)) });
      },
      pruef = () => {
        if (Date.now() - geprueft < 30 * 6e4 || !navigator.onLine) return;
        geprueft = Date.now();
        sw.getRegistration()
          .then(r => r?.update())
          .catch(() => {});
      };
    for (const n of ['pointerdown', 'keydown', 'scroll', 'input'])
      addEventListener(n, () => (zu = Date.now()), { passive: true });
    sw.addEventListener('message', e => {
      if (e.data?.ap != 'neu') return;
      if (!V0 || e.data.v == V0) return da();
      neu = true;
      schau();
      uhr ||= setInterval(schau, 3000);
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) pruef();
      schau();
    });
    addEventListener('pageshow', e => e.persisted && pruef());
    // Nach dem Wechsel an derselben Stelle weiter
    let w = null;
    try {
      w = JSON.parse(sessionStorage.getItem(merkS));
      sessionStorage.removeItem(merkS);
    } catch (e) {}
    nachStart(() => {
      if (w && w[0] == view && Date.now() - w[2] < 6e4) scrollTo(0, w[1]);
      // Erst nach dem Programm und den Bildern, damit der erste Besuch nicht langsamer wird
      const an = () =>
        ruheL(() => {
          const war = sw.controller;
          // Der Browser sieht von selbst erst spät nach, ob es etwas Neues gibt
          sw.register('sw.js')
            .then(r => war && r.update())
            .catch(() => {});
          da();
        });
      document.readyState == 'complete' ? an() : addEventListener('load', an);
    });
  }
  const hat = () => W.length || S.goals.length || S.onb,
    teil = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6l4-4 4 4M7 10H5v11h14V10h-2"/></svg>',
    kopf =
      '<div class="aph"><img src="app/bild/icon-180.png" alt="" width="72" height="72"><div><h2>Auf den Startbildschirm</h2><p>Eigenes Symbol, Vollbild ohne Browserleiste, öffnet auch ohne Empfang.</p></div></div>',
    sich = () =>
      hat()
        ? `<h3>Deine Einträge mitnehmen</h3><p>Das iPhone trennt die App vom Browser. Speichere erst die Sicherung und wähle sie nach dem ersten Öffnen aus. Fotos und Videos sind nicht dabei.</p><button data-act="backup">${ic('imp')}Sicherung speichern</button>`
        : '';
  SH.app = () =>
    window.claude
      ? `<h2>Auf den Startbildschirm</h2><p>Das geht von der Website aus, nicht aus Claude heraus. Öffne sie in ${APOS() ? 'Safari' : 'Chrome'} und tippe dort auf „Als App holen“.</p><a class="kbt p" href="${SITE}" target="_blank" rel="noopener">Website öffnen</a>${hat() ? `<h3>Deine Einträge mitnehmen</h3><p>Speichere hier die Sicherung und wähle sie in der neuen App aus. Fotos und Videos sind nicht dabei.</p><button data-act="backup">${ic('imp')}Sicherung speichern</button>` : ''}`
      : kopf +
        (innen
          ? `<p>Du bist gerade im Fenster einer anderen App. Dort lässt sich nichts auf den Startbildschirm legen.</p><button class="p" data-act="appadr">Adresse kopieren</button><p class="mut">Füge sie in ${APOS() ? 'Safari' : 'Chrome'} ein und tippe dort wieder auf „Als App holen“.</p>`
          : frage
            ? `<button class="p" data-act="appja">Jetzt holen</button>`
            : APOS()
              ? schritt([
                  [`Teilen antippen ${teil}`, 'Unten in der Leiste. Bei neueren iPhones steckt es hinter den drei Punkten.'],
                  ['„Zum Home-Bildschirm“ wählen', 'Etwas nach unten wischen. Steht es nicht da, tippe auf „Mehr“.'],
                  ['Hinzufügen', 'Falls ein Schalter „Als Web-App öffnen“ erscheint, lass ihn an.'],
                ]) + sich()
              : schritt([
                  ['Browser-Menü öffnen', 'Die drei Punkte oben rechts oder die drei Striche unten.'],
                  ['„App installieren“ antippen', 'Je nach Browser heißt es „Zum Startbildschirm hinzufügen“.'],
                  ['Bestätigen', 'Das Symbol liegt danach bei deinen Apps.'],
                ]));
  SH.einsp = () =>
    `<h2>Sicherung einspielen</h2><p>Wähle die Datei „athletesplace-…json“. Meist liegt sie unter Downloads.</p>${fld('Sicherung auswählen', 'fi-file', 'type="file" accept=".json,application/json"')}<div id="fi-out"></div>`;
  Object.assign(A, {
    async appja() {
      const f = frage;
      if (!f) return openS('app');
      frage = null;
      try {
        await f.prompt();
        const r = await f.userChoice;
        if (r?.outcome == 'accepted') closeS();
        else openS('app');
      } catch (e) {
        openS('app');
      }
    },
    appadr() {
      copyT(SITE, 'Adresse kopiert.');
    },
    appweg() {
      LS('ap-app', Date.now());
      same();
    },
  });
  const karte = () =>
      `<section class="card apk"><button class="ico ghost" data-act="appweg" aria-label="Hinweis ausblenden">${ic('x')}</button><img src="app/bild/icon-180.png" alt="" width="56" height="56"><div><b>Als App holen</b><span class="mut">Eigenes Symbol, Vollbild, auch ohne Empfang</span></div><button class="p" data-sh="app">So geht es</button></section>`,
    zeig = () => web && !steht && !da && !LS('ap-app');
  const h0 = V.home;
  V.home = () => {
    // Der Hinweis kommt erst, wenn jemand dabei ist, und nur nach einem Training oder am Wochenende
    const da3 = W.length > 2 && (wd(today()) > 4 || W.some(w => w.date == today()));
    return hPlatz(h0(), 'app', zeig() && da3 ? karte() : '');
  };
  const o0 = V.onb;
  V.onb = () => {
    const h = o0();
    if (ext.step || !web) return h;
    const i = h.lastIndexOf('<div class="hd onw">');
    if (steht) return h.slice(0, i) + `<button data-sh="einsp">${ic('imp')}Sicherung einspielen</button>` + h.slice(i);
    return zeig() ? h.slice(0, i) + karte() + h.slice(i) : h;
  };
  const p0 = V.profil;
  V.profil = () =>
    p0() +
    (steht
      ? ''
      : `<section class="card"><h2>Als App holen</h2><p>Athletes Place auf dem Startbildschirm, ohne Browserleiste.</p><button data-sh="app">So geht es</button></section>`);
}
