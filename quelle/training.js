// Athletes Place: Training mitschreiben. Unten sitzt immer derselbe große Knopf für den nächsten Satz, darüber Gewicht, Wiederholungen und Pause.
// Ein Satz ist geschafft, wenn er abgehakt ist (ok 1). Getippte Wiederholungen zählen beim Speichern auch ohne Haken (ok 2), nur vorgestellte Werte nicht (ok 0)
const sOk = s => num(s.reps) > 0 && (s.ok === 1 || s.ok === undefined),
  sZ = s => num(s.reps) > 0 && s.ok !== 0,
  kT = v => String(v ?? '').replace('.', ','),
  lKg = s => (s.kg !== '' && s.kg != null ? num(s.kg) : (s.pk ?? null)),
  lWd = (e, s) => num(s.reps) || num(s.pr) || (XD[e.id]?.f.includes('s') ? 30 : 10),
  lSz = (i, j) => (String(j)[0] == 'w' ? L.ex[i]?.wu?.[String(j).slice(1)] : L.ex[i]?.sets[j]),
  lFolge = e => [...(e.wu || []).map((s, j) => ['w' + j, s]), ...e.sets.map((s, j) => [String(j), s])],
  lGr = i => (L.ex[i]?.sg ? L.ex.map((_, k) => k).filter(k => L.ex[k].sg == L.ex[i].sg) : [i]),
  // Töne, Bildschirm und Pausenlängen gelten für dieses Handy
  lOpt = o => (o ? LS('ap-pause', { ...lOpt(), ...o }) : { ton: 1, an: 1, ex: {}, ...LS('ap-pause') });
// Nächster offener Satz: erst die gewählte Übung, dann die folgenden. Im Supersatz ist dran, wer weniger Sätze hat
function lNext() {
  const n = L.ex?.length || 0,
    a = Math.min(L.a || 0, n - 1);
  for (let k = 0; k < n; k++) {
    let b = null;
    for (const i of lGr((a + k) % n)) {
      const l = lFolge(L.ex[i]),
        x = l.find(y => !sOk(y[1])),
        d = l.filter(y => sOk(y[1])).length;
      if (x && (!b || d < b.d)) b = { i, j: x[0], s: x[1], d };
    }
    if (b) return b;
  }
  return null;
}
const lZahl = () => [
  (L.ex || []).reduce((a, e) => a + e.sets.filter(sOk).length, 0),
  (L.ex || []).reduce((a, e) => a + e.sets.length, 0),
];
// Sätze kurz: „5 × 5 mit 100 kg“, bei ungleichen Wiederholungen „5, 4, 5 mit 100 kg“
const sKurz = l => {
  const g = [];
  for (const s of l) {
    const k = num(s.kg);
    g.at(-1)?.k === k ? g.at(-1).r.push(num(s.reps)) : g.push({ k, r: [num(s.reps)] });
  }
  return g
    .map(x => (x.r.every(y => y == x.r[0]) ? `${x.r.length} × ${x.r[0]}` : x.r.join(', ')) + (x.k ? ` mit ${de(x.k, 2)} kg` : ''))
    .join('; ');
};
// Was nicht sein kann, wird freundlich abgelehnt
function lPruef(id, s) {
  const k = String(s.kg ?? '').trim(),
    r = String(s.reps ?? '').trim(),
    mx = RLG.Krafttraining.find(d => d.Q == 'X' && d.p[0] == id)?.li || 700;
  if (k && !/^\d*([.,]\d*)?$/.test(k)) return 'Beim Gewicht gehen nur Zahlen, zum Beispiel 62,5.';
  if (num(k) > mx) return `${de(num(k))} kg bei ${EX[id]}? Prüf bitte die Eingabe.`;
  if (r && !/^\d+$/.test(r)) return 'Bei den Wiederholungen gehen nur ganze Zahlen.';
  if (num(r) > (XD[id]?.f.includes('s') ? 36000 : 2000)) return `${de(num(r))} Wiederholungen? Prüf bitte die Eingabe.`;
  return '';
}
// Dauer verstehen: 90, 1:30, 1:30:00, 1h30, 2 Std. Mit Strecke entscheidet das Tempo, ob Minuten oder Stunden gemeint sind
function dauer(t, km = 0) {
  t = String(t ?? '')
    .trim()
    .toLowerCase();
  if (!t) return 0;
  if (/^\d+([.,]\d+)?\s*(m|min\.?|minuten)?$/.test(t)) return Math.round(num(t) * 60);
  const m = /^(\d+(?:[.,]\d+)?)\s*(?:h|std\.?|stunden?)\s*(?:(\d{1,2})\s*(?:m|min\.?|minuten)?)?$/.exec(t);
  if (m) return Math.round(num(m[1]) * 3600 + num(m[2]) * 60);
  if (!/^\d+:\d{1,2}(:\d{1,2})?$/.test(t)) return NaN;
  const a = t.split(':').map(Number);
  if (a.length == 3) return a[0] * 3600 + a[1] * 60 + a[2];
  const s = a[0] * 60 + a[1];
  return (km > 0 ? s / km < 40 : a[0] <= 12) ? s * 60 : s;
}
const dauT = s =>
  s >= 3600
    ? `${Math.floor(s / 3600)} Std. ${Math.floor((s % 3600) / 60)} Min.`
    : `${Math.floor(s / 60)} Min.${s % 60 ? ` ${s % 60} Sek.` : ''}`;
const durH = () => {
  const s = dauer(L.dur, num(L.km));
  return isNaN(s)
    ? 'Schreib zum Beispiel 90 oder 1:30.'
    : s > 86400
      ? 'Mehr als 24 Stunden gehen nicht.'
      : s
        ? 'Das sind ' + dauT(s)
        : '';
};

// ---------- Pause: gemerkt ist der Zeitpunkt, an dem sie endet. So stimmt sie nach Sperre, App-Wechsel und Neuladen
let lAc = null,
  lTon = null,
  lVib = 0,
  lWl = null,
  lWn = 0,
  lHand = 0;
const lStumm = () => {
  clearTimeout(lVib);
  lTon?.forEach(o => {
    try {
      o.stop();
    } catch (e) {}
  });
  lTon = null;
};
function lWeck() {
  lStumm();
  const s = (L.rt - Date.now()) / 1e3;
  if (!(s > 0)) return;
  lVib = setTimeout(lUhr, s * 1e3 + 20);
  if (!lOpt().ton) return;
  // Der Ton hängt an der Uhr des Lautsprechers, nicht an der Seite. Musik läuft weiter
  try {
    lAc ??= new (window.AudioContext || window.webkitAudioContext)();
    lAc.resume();
    lTon = [0, 0.22].map((d, k) => {
      const o = lAc.createOscillator(),
        g = lAc.createGain(),
        t = lAc.currentTime + s + d;
      o.frequency.value = k ? 1175 : 880;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g).connect(lAc.destination);
      o.start(t);
      o.stop(t + 0.2);
      return o;
    });
  } catch (e) {}
}
function lPause(i) {
  const e = L.ex[i];
  L.ri = e.id;
  L.rd = lOpt().ex[e.id] || (i ? 90 : 150);
  L.rt = Date.now() + L.rd * 1e3;
  L.rs = 0;
  lWeck();
}
// Bildschirm bleibt an, solange hier trainiert wird. Nach 15 Minuten ohne Berührung darf er ausgehen
function lWach() {
  const an =
    L && L.type == 'gym' && L.t0 && !L.nach && view == 'log' && !document.hidden && lOpt().an && Date.now() - lHand < 9e5;
  if (!an && lWl) {
    lWl.release().catch(() => {});
    lWl = null;
  }
  if (an && !lWl && Date.now() > lWn && navigator.wakeLock) {
    lWn = Date.now() + 6e4;
    navigator.wakeLock
      .request('screen')
      .then(w => {
        lWl = w;
        w.addEventListener('release', () => {
          lWl = null;
          lWn = 0;
        });
      })
      .catch(() => {});
  }
}
function lUhr() {
  lWach();
  if (!L) return;
  const r = L.rt ? Math.ceil((L.rt - Date.now()) / 1e3) : 0;
  if (L.rt && r <= 0 && !L.rs) {
    L.rs = 1;
    keep();
    if (r > -4)
      try {
        navigator.vibrate?.([220, 120, 220]);
      } catch (e) {}
  }
  if (L.rt && r < -600) L.rt = 0;
  const c = $('clock'),
    p = $('lp-t');
  if (c && L.t0 && L.type == 'gym') c.textContent = hms((Date.now() - L.t0) / 1e3);
  if (p) {
    p.textContent = r > 0 ? hms(r) : 'Weiter geht es';
    $('lpan').classList.toggle('los', r <= 0);
    $('lp-b').style.width = Math.max(0, Math.min(100, (r / (L.rd || 90)) * 100)) + '%';
  }
}
setInterval(lUhr, 1000);
document.addEventListener('visibilitychange', () => {
  lWn = 0;
  lUhr();
});

// ---------- Anzeige
const lStp = (f, v, u, l) =>
  `<div class="lst"><button data-act="lst" data-f="${f}" data-n="-1" aria-label="${l} weniger">−</button><button class="lv" data-act="lfeld" data-f="${f}" aria-label="${l} tippen"><b id="lp-${f}">${v}</b><span>${u}</span></button><button data-act="lst" data-f="${f}" data-n="1" aria-label="${l} mehr">+</button></div>`;
// Scheiben je Seite, nur wenn es mit einer 20-kg-Stange genau aufgeht
const lSch = (e, k) => {
  if (!XD[e.id]?.q.includes('lh') || !(k > 20)) return '';
  const p = plates(k);
  return Math.abs(20 + 2 * p.reduce((a, b) => a + b, 0) - k) < 0.01 ? `je Seite ${p.map(x => de(x, 2)).join(' + ')}` : '';
};
const lSatzN = x =>
  x.j[0] == 'w' ? `Aufwärmen ${+x.j.slice(1) + 1} von ${L.ex[x.i].wu.length}` : `Satz ${+x.j + 1} von ${L.ex[x.i].sets.length}`;
function lPanH() {
  const x = lNext();
  if (!x)
    return L.ex.length
      ? `<button class="lgo" data-act="lende">${ic('ok')}${L.at ? 'Änderungen speichern' : 'Training beenden'}</button>`
      : '';
  const e = L.ex[x.i],
    k = lKg(x.s),
    sek = XD[e.id]?.f.includes('s');
  return `${
    L.rt
      ? `<div class="lp1"><div><b id="lp-t"></b><span>Pause, dann ${esc(EX[e.id])}</span></div><button data-act="lrz" data-n="-15" aria-label="15 Sekunden weniger">−15</button><button data-act="lrz" data-n="15" aria-label="15 Sekunden mehr">+15</button><button data-act="lrw">Weiter</button></div><div class="lpb"><i id="lp-b"></i></div>`
      : `<div class="lp1"><div><b>${esc(EX[e.id])}</b><span>${lSatzN(x)}<em id="lp-s">${lSch(e, k) ? ', ' + lSch(e, k) : ''}</em></span></div></div>`
  }<div class="lp2">${lStp('kg', k == null ? '–' : de(k, 2), own(e.id) ? 'kg extra' : 'kg', 'Gewicht')}${lStp('reps', lWd(e, x.s), sek ? 'Sek.' : 'Wdh.', sek ? 'Sekunden' : 'Wiederholungen')}</div><button class="lgo" id="lgo" data-act="tick" data-i="${x.i}" data-j="${x.j}" data-g="1">${ic('ok')}${x.j[0] == 'w' ? 'Aufwärmsatz' : 'Satz ' + (+x.j + 1)} geschafft</button>`;
}
// Nur die Zahlen auffrischen, damit Knöpfe beim Halten und Felder beim Tippen stehen bleiben
function lPanU() {
  const x = lNext(),
    g = $('lgo');
  if (!x || !g || g.dataset.i != x.i || g.dataset.j != x.j) {
    if ($('lpan')) $('lpan').innerHTML = lPanH();
    return lUhr();
  }
  const e = L.ex[x.i],
    k = lKg(x.s);
  $('lp-kg').textContent = k == null ? '–' : de(k, 2);
  $('lp-reps').textContent = lWd(e, x.s);
  if ($('lp-s')) $('lp-s').textContent = lSch(e, k) ? ', ' + lSch(e, k) : '';
}
const lRow = (e, i, j, s, nx) => {
  const w = j[0] == 'w',
    n = w ? +j.slice(1) + 1 : +j + 1,
    nm = `${w ? 'Aufwärmsatz' : 'Satz'} ${n}`;
  return `<div class="set ${w ? 'wu' : ''} ${nx ? 'jetzt' : ''}"><b>${w ? 'A' : ''}${n}</b><input id="s${i}-${j}-kg" inputmode="decimal" enterkeyhint="next" autocomplete="off" maxlength="7" aria-label="${nm} kg" placeholder="${s.pk != null ? de(s.pk, 2) : '–'}" value="${esc(kT(s.kg))}" data-s="${i},${j},kg"><input id="s${i}-${j}-r" inputmode="numeric" enterkeyhint="done" autocomplete="off" maxlength="5" aria-label="${nm} ${XD[e.id]?.f.includes('s') ? 'Sekunden' : 'Wiederholungen'}" placeholder="${s.pr || '–'}" value="${esc(s.reps)}" data-s="${i},${j},reps"><button data-act="tick" data-i="${i}" data-j="${j}" class="${sOk(s) ? 'on' : ''}" aria-pressed="${sOk(s)}" aria-label="${nm} geschafft">${ic('ok')}</button></div>`;
};
function lEx(e, i, offen, nx) {
  const d = e.sets.filter(sOk).length,
    n = e.sets.length,
    plan =
      d == n ? sKurz(e.sets) : `${n} × ${e.sets[0]?.pr || '–'}${lKg(e.sets[0] || {}) ? `, ${de(lKg(e.sets[0]), 2)} kg` : ''}`;
  if (!offen)
    return `<button class="lzu ${d == n ? 'ok' : ''}" data-act="lauf" data-i="${i}" aria-label="${esc(EX[e.id])} öffnen, ${d} von ${n} Sätzen"><i>${d == n ? ic('ok') : i + 1}</i><span><b>${EX[e.id]}</b><small>${plan}</small></span><em>${d}/${n}</em></button>`;
  const l = lastEx(e.id, L);
  return `<div class="luo"><div class="hd"><div class="exn"><span><h2>${EX[e.id]}</h2>${howB(e.id)}</span></div><button class="ico" data-sh="lueb" data-i="${i}" aria-label="${EX[e.id]}: tauschen, aufwärmen, entfernen">${ic('dots')}</button></div><p class="mut">${l ? 'Letztes Mal ' + sKurz(l.e.sets) : 'Zum ersten Mal'}</p><div class="set h"><span></span><span>${own(e.id) ? 'kg extra' : 'kg'}</span><span>${XD[e.id]?.f.includes('s') ? 'Sekunden' : 'Wdh.'}</span><span></span></div>${lFolge(
    e,
  )
    .map(([j, s]) => lRow(e, i, j, s, nx && nx.i == i && nx.j == j))
    .join(
      '',
    )}<div class="row"><button data-act="addset" data-i="${i}">Satz dazu</button>${n > 1 ? `<button data-act="rmset" data-i="${i}">Satz weg</button>` : ''}${L.nach || L.at ? `<button data-act="lalle" data-i="${i}">Alle abhaken</button>` : ''}</div></div>`;
}
const lDat = () =>
    `<section class="card"><b>Wann war das?</b><div class="tog">${[
      [0, 'Heute'],
      [1, 'Gestern'],
      [2, 'Vorgestern'],
    ]
      .map(x => `<button data-act="ldat" data-v="${x[0]}" aria-pressed="${L.date == add(today(), -x[0])}">${x[1]}</button>`)
      .join(
        '',
      )}</div>${fld('Anderer Tag', 'l-date', `type="date" data-l="date" min="1970-01-01" max="${today()}" value="${L.date}"`)}</section>`,
  lRpe = act =>
    `<div class="g2 lrp">${[
      [3, 'Leicht'],
      [5, 'Mittel'],
      [7, 'Hart'],
      [9, 'Maximal'],
    ]
      .map(x => `<button data-act="${act}" data-v="${x[0]}" aria-pressed="${L.rpe == x[0]}">${x[1]}</button>`)
      .join('')}</div>`,
  lName = () =>
    fld('Name', 'l-title', `data-l="title" maxlength="60" value="${esc(L.title)}"`, 'f2') +
    sel(
      'Sportart',
      'l-sport',
      SPORT.map(x => x[0]),
      sportOf(L),
      'data-lsp',
      'f2',
    );
V.log = () => {
  const g = L.type == 'gym',
    sp = SPO(sportOf(L)),
    alt = L.t0 && Date.now() - L.t0 > 216e5 && !L.nach,
    kopf = (m, r) =>
      `<div class="bar2 hd"><button class="ico" data-act="mini" aria-label="Verkleinern, Training läuft weiter">${ic('down')}</button><div class="lz">${m}</div>${r}</div>`,
    note = alt
      ? `<div class="note"><b>Noch offen vom ${nice(L.date)}</b><p>Speichere dieses Training oder verwirf es.</p></div>`
      : '';
  if (g) {
    const [n, t] = lZahl(),
      x = lNext(),
      a = x ? lGr(x.i) : [],
      auf = L.at ? L.ex.map((_, k) => k) : L.zu == null ? a : [...new Set([...lGr(L.zu), ...a])],
      o = [];
    for (let i = 0; i < L.ex.length; i++) {
      const gr = lGr(i);
      if (gr[0] != i && gr.includes(i)) continue;
      const of = gr.some(k => auf.includes(k));
      o.push(
        `<section class="card lu ${of ? 'on' : ''}">${gr.length > 1 ? `<p class="lss"><b>Supersatz</b> Abwechselnd, Pause erst nach ${gr.length == 2 ? 'beiden' : 'allen'}</p>` : ''}${gr.map(k => lEx(L.ex[k], k, of, x)).join('')}</section>`,
      );
    }
    // Leeres Training: eines der letzten noch einmal machen
    const vor = L.ex.length
      ? []
      : [...W]
          .reverse()
          .filter((w, i, l) => w.ex?.length && l.findIndex(y => y.title == w.title) == i)
          .slice(0, 3);
    return `${kopf(`<b id="clock">${L.at ? 'Bearbeiten' : L.t0 ? hms((Date.now() - L.t0) / 1e3) : 'Nachtragen'}</b><span>${n} von ${t} Sätzen</span>`, `<button class="p" data-act="lende">Fertig</button>`)}${note}<div class="hd"><h1 class="ltt" lang="de">${esc(L.title || 'Krafttraining')}</h1><button class="ico" data-sh="lang" aria-label="Name, Datum, Ton und Bildschirm">${ic('set')}</button></div>${L.nach || L.at ? lDat() : ''}${o.join('')}${vor
      .map(
        w =>
          `<button class="pick" data-act="lwie" data-id="${esc(w.id)}"><b>Wie ${nice(w.date)}</b><span>${esc(w.title)}: ${w.ex
            .map(e => EX[e.id])
            .filter(Boolean)
            .slice(0, 4)
            .join(', ')}</span></button>`,
      )
      .join(
        '',
      )}<div class="g2"><button data-act="edpick" data-v="log">${ic('plus')}Übung</button><button data-sh="scan">${ic('cam')}Gerät</button></div><div class="lpl"></div><div class="lpan ${L.ex.length ? '' : 'leer'}" id="lpan">${lPanH()}</div>`;
  }
  const s = sportOf(L),
    l = [...W].reverse().find(w => w.id != L.id && sportOf(w) == s && w.sec),
    seit = L.t0 && !L.nach ? Math.round((Date.now() - L.t0) / 6e4) : 0,
    lm = l ? Math.round(l.sec / 60) : 0,
    c = [...new Set([...(seit >= 10 && seit < 600 ? [seit] : []), ...(lm >= 5 ? [lm] : []), 30, 45, 60, 90, 120])].slice(0, 6),
    sw = s == 'Schwimmen';
  return `${kopf(`<b id="clock">${esc(s)}</b>${L.at ? '<span>Bearbeiten</span>' : ''}`, '<button class="p" data-act="savelog">Speichern</button>')}${note}${L.nach || L.at ? lDat() : ''}
 <section class="card"><b>Wie lange?</b><div class="tog">${c.map(m => `<button data-act="ldur" data-v="${m}" aria-pressed="${dauer(L.dur, num(L.km)) == m * 60}">${m} Min.${m == seit ? ' seit Start' : m == lm ? ' wie zuletzt' : ''}</button>`).join('')}</div><div class="g2">${fld('Dauer', 'l-dur', `data-l="dur" autocomplete="off" maxlength="12" placeholder="90 oder 1:30" value="${esc(L.dur)}"`)}${sp[2] ? fld(sw ? 'Strecke in m' : 'Strecke in km', 'l-km', `inputmode="decimal" autocomplete="off" maxlength="8" data-l="${sw ? 'mt' : 'km'}" value="${esc(sw ? (num(L.km) ? String(Math.round(num(L.km) * 1000)) : '') : kT(L.km))}"`) : ''}</div><p class="mut" id="l-durh" aria-live="polite">${durH()}</p>${sp[2] ? `<button data-go="daten">Aus Screenshot oder Strava holen</button>${fld('GPX auswählen', 'l-gpx', 'type="file" accept=".gpx,application/gpx+xml,text/xml"')}${L.gps ? `<p class="mut">${esc(L.gps)}</p>` : ''}` : ''}</section>
 ${metF()}<section class="card"><b>Wie anstrengend war es?</b>${lRpe('rpe')}</section><section class="card">${fld('Notiz', 'l-note', `data-l="note" maxlength="500" value="${esc(L.note || '')}" placeholder="optional"`)}<details><summary>Name und Sportart</summary><div class="g2">${lName()}</div></details></section><button class="txt" data-act="${L.at ? 'dellog' : 'cancel'}">${L.at ? 'Training löschen' : 'Training verwerfen'}</button><div class="lpl"></div><div class="lpan"><button class="lgo" data-act="savelog">${ic('ok')}Speichern</button></div>`;
};

// ---------- Fenster
// Ersatz, wenn das Gerät besetzt ist: gleiches Muster und gleiche Muskeln zuerst
const lErs = id => {
  const x = XD[id],
    w = y =>
      (y.p == x.p ? 4 : 0) + y.a.filter(m => x.a.includes(m)).length * 3 + (lastEx(y.id) ? 2 : 0) + (y.f.includes('m') ? 1 : 0);
  return pool()
    .filter(k => k != id && !L.ex.some(e => e.id == k) && XD[k].a.some(m => x.a.includes(m)))
    .sort((a, b) => w(XD[b]) - w(XD[a]))
    .slice(0, 5);
};
Object.assign(SH, {
  lueb(d) {
    const i = +d.i,
      e = L?.ex?.[i];
    if (!e) return '';
    return `<h2>${EX[e.id]}</h2>${XD[e.id]?.q.includes('lh') || (lKg(e.sets[0] || {}) || 0) >= 30 ? `<button data-act="lwarm" data-i="${i}">${e.wu?.length ? 'Aufwärmsätze entfernen' : 'Aufwärmsätze dazu'}</button>` : ''}<b>Gerät besetzt? Tausch sie</b><div>${lErs(
      e.id,
    )
      .map(k => {
        const l = lastEx(k);
        return `<div class="it"><button class="exb" data-act="ltau" data-i="${i}" data-v="${k}"><b>${EX[k]}</b><span class="mut">${l ? 'Letztes Mal ' + sKurz(l.e.sets) : XD[k].a.map(m => MU[m]).join(', ')}</span></button></div>`;
      })
      .join(
        '',
      )}</div><button data-act="edpick" data-v="lw:${i}">Alle Übungen</button><button class="txt" data-act="rmex" data-i="${i}">Übung entfernen</button>`;
  },
  lang() {
    const o = lOpt();
    return `<h2>Dieses Training</h2><div class="g2">${lName()}${fld('Datum', 'l-date', `type="date" data-l="date" min="1970-01-01" max="${today()}" value="${L.date}"`)}${L.t0 ? '' : fld('Dauer', 'l-dur', `data-l="dur" maxlength="12" placeholder="90 oder 1:30" value="${esc(L.dur)}"`)}</div><label class="sw" for="lo-ton">Ton am Ende der Pause<input type="checkbox" id="lo-ton" data-lo="ton" ${o.ton ? 'checked' : ''}></label><label class="sw" for="lo-an">Bildschirm bleibt an<input type="checkbox" id="lo-an" data-lo="an" ${o.an ? 'checked' : ''}></label><button class="p" data-act="close">Fertig</button><button class="txt" data-act="${L.at ? 'dellog' : 'cancel'}">${L.at ? 'Training löschen' : 'Training verwerfen'}</button>`;
  },
  ende() {
    const [n, t] = lZahl();
    return `<h2>Wie anstrengend war es?</h2><p>${n} von ${t} Sätzen${L.t0 ? ` in ${Math.round(lDau() / 60)} Minuten` : ''}. Ein Tipp speichert dein Training.</p>${lRpe('lrpe')}${n < t ? `<button data-act="lalle">Die ${t - n} offenen auch abhaken</button>` : ''}${fld('Notiz', 'l-note', `data-l="note" maxlength="500" value="${esc(L.note || '')}" placeholder="optional"`)}<button class="txt" data-act="savelog">Ohne Angabe speichern</button>`;
  },
});
SH.quit = SH.lang;
// Wer erst Stunden später auf Fertig tippt, hat nicht so lange trainiert: Dann zählt der letzte Haken
const lDau = () => {
  const e = L.tl && Date.now() - L.tl > 12e5 ? L.tl : Date.now();
  return Math.min(6 * 3600, Math.max(0, Math.round((e - L.t0) / 1e3)));
};

// ---------- Eingaben
const lSetz = (i, j, f, v) => {
  const s = lSz(i, j);
  if (!s) return;
  if (f == 'reps' && !sOk(s) && s.ok !== 1) s.ok = num(v) ? 2 : 0;
  s[f] = v;
  // Neues Gewicht gilt auch für die nächsten offenen Sätze
  if (f == 'kg' && String(j)[0] != 'w')
    for (let k = +j + 1; k < L.ex[i].sets.length; k++) {
      const y = L.ex[i].sets[k];
      if (sOk(y) || (y.kg !== '' && y.kg != null)) break;
      y.pk = num(v) || null;
      const o = $(`s${i}-${k}-kg`);
      if (o) o.placeholder = y.pk != null ? de(y.pk, 2) : '–';
    }
  keep();
  lPanU();
};
const lNeu = (id, n = 3, pr = 0) => {
  const l = lastEx(id)?.e.sets;
  return {
    id,
    goalReps: pr || undefined,
    sets: Array.from({ length: l && !pr ? l.length : n }, (_, j) => {
      const s = l?.[j] || l?.at(-1);
      return { kg: '', reps: '', pk: num(s?.kg) || null, pr: pr || s?.reps || (XD[id].f.includes('s') ? 30 : 10) };
    }),
  };
};
const lWarm = e => {
  const k = lKg(e.sets[0] || {}) || 0,
    st = XD[e.id].q.includes('lh') ? 20 : 0;
  return [
    [0.4, 5],
    [0.6, 3],
    [0.8, 2],
  ]
    .map(([f, r]) => ({ kg: '', reps: '', pk: Math.max(st, Math.round((k * f) / 2.5) * 2.5), pr: r }))
    .filter((s, j, a) => s.pk < k && s.pk && (!j || s.pk != a[j - 1].pk));
};
const lAb = (e, s) => {
  s.reps = String(lWd(e, s));
  if ((s.kg === '' || s.kg == null) && s.pk != null) s.kg = kT(s.pk);
  s.ok = 1;
};
let lT = 0;
Object.assign(A, {
  tick(b) {
    const i = +b.dataset.i,
      j = b.dataset.j,
      e = L.ex[i],
      s = lSz(i, j);
    if (!s) return;
    // Doppeltes Tippen auf den großen Knopf hakt nicht gleich zwei Sätze ab
    if (b.dataset.g && Date.now() - lT < 350) return;
    lT = Date.now();
    if (sOk(s)) {
      s.ok = 0;
      keep();
      return same();
    }
    const f = lPruef(e.id, s);
    if (f) {
      say(f);
      return $(`s${i}-${j}-${num(s.kg) || /\D/.test(s.kg) ? 'kg' : 'r'}`)?.focus();
    }
    lAb(e, s);
    L.tl = Date.now();
    L.a = i;
    L.zu = null;
    const x = lNext();
    if (L.t0 && !L.nach) {
      // Im Supersatz kommt erst die andere Übung, dann die Pause
      const gr = lGr(i),
        da = k => lFolge(L.ex[k]).filter(y => sOk(y[1])).length;
      if (!x || (gr.length > 1 && gr.includes(x.i) && da(x.i) < da(i))) {
        L.rt = 0;
        lStumm();
      } else lPause(i);
    }
    const neu = x && !lGr(i).includes(x.i);
    if (x) L.a = x.i;
    keep();
    navigator.vibrate?.(15);
    same();
    if (neu || !x) (document.querySelector('.lu.on') || $('lpan')).scrollIntoView({ block: 'start' });
    lUhr();
  },
  lst(b, halt) {
    if (!halt && b.dataset.h) return delete b.dataset.h;
    const x = lNext();
    if (!x) return;
    const e = L.ex[x.i],
      n = +b.dataset.n,
      sek = XD[e.id]?.f.includes('s');
    let v;
    if (b.dataset.f == 'kg') {
      const k = lKg(x.s) || 0,
        st = XD[e.id]?.q.includes('lh') || k >= 10 || own(e.id) ? 2.5 : 1;
      v = Math.max(0, Math.round((k + n * st) * 100) / 100);
    } else v = Math.max(1, lWd(e, x.s) + n * (sek ? 5 : 1));
    if (x.s.ok === undefined) x.s.ok = 0;
    const ok = x.s.ok;
    lSetz(x.i, x.j, b.dataset.f, kT(v));
    x.s.ok = ok;
    keep();
    const o = $(`s${x.i}-${x.j}-${b.dataset.f == 'kg' ? 'kg' : 'r'}`);
    if (o) o.value = kT(v);
    navigator.vibrate?.(8);
  },
  lfeld(b) {
    const x = lNext();
    x && lWahl($(`s${x.i}-${x.j}-${b.dataset.f == 'kg' ? 'kg' : 'r'}`));
  },
  lrz(b) {
    const n = +b.dataset.n;
    L.rt = Math.max(Date.now(), L.rt) + n * 1e3;
    L.rd = Math.max(15, L.rd + n);
    L.rs = 0;
    lOpt({ ex: { ...lOpt().ex, [L.ri]: L.rd } });
    lWeck();
    keep();
    lUhr();
  },
  lrw() {
    L.rt = 0;
    lStumm();
    keep();
    same();
  },
  lauf(b) {
    const i = +b.dataset.i;
    // Offene Übung antippen heißt: die kommt jetzt. Eine fertige klappt nur zum Ansehen auf
    if (L.ex[i].sets.some(s => !sOk(s))) {
      L.a = i;
      L.zu = null;
    } else L.zu = i;
    keep();
    same();
  },
  addset(b) {
    const e = L.ex[b.dataset.i],
      l = e.sets.at(-1) || {};
    e.sets.push({ kg: '', reps: '', pk: lKg(l), pr: num(l.pr) || num(l.reps) || '' });
    L.a = +b.dataset.i;
    L.zu = null;
    keep();
    same();
  },
  rmset(b) {
    const alt = clean(L.ex),
      s = L.ex[b.dataset.i].sets.pop();
    keep();
    same();
    if (sZ(s)) lRueck('Satz entfernt.', alt);
  },
  rmex(b) {
    const alt = clean(L.ex),
      n = EX[L.ex[b.dataset.i].id];
    L.ex.splice(b.dataset.i, 1);
    L.a = 0;
    L.zu = null;
    keep();
    closeS();
    same();
    lRueck(n + ' entfernt.', alt);
  },
  ltau(b) {
    const i = +b.dataset.i,
      alt = clean(L.ex),
      e = L.ex[i],
      d = e.sets.filter(sZ),
      n = { ...lNeu(b.dataset.v, Math.max(1, e.sets.length - d.length), num(e.goalReps) || num(e.sets[0]?.pr)), sg: e.sg };
    // Schon geschaffte Sätze bleiben stehen
    if (d.length) {
      e.sets = d;
      L.ex.splice(i + 1, 0, n);
      L.a = i + 1;
    } else {
      L.ex[i] = n;
      L.a = i;
    }
    L.zu = null;
    keep();
    closeS();
    same();
    lRueck(EX[n.id] + ' ist jetzt dran.', alt);
  },
  lwarm(b) {
    const e = L.ex[b.dataset.i];
    if (e.wu?.length) delete e.wu;
    else {
      e.wu = lWarm(e);
      if (!e.wu.length) {
        delete e.wu;
        return say('Bei diesem Gewicht brauchst du keine Aufwärmsätze.');
      }
    }
    L.a = +b.dataset.i;
    L.zu = null;
    keep();
    closeS();
    same();
  },
  lalle(b) {
    for (const e of b.dataset.i == null ? L.ex : [L.ex[b.dataset.i]]) for (const s of e.sets) if (!sOk(s)) lAb(e, s);
    keep();
    sheet?.k == 'ende' ? (openS('ende'), $('main').isConnected && render()) : same();
  },
  lwie(b) {
    const w = W.find(x => x.id == b.dataset.id);
    L.ex = w.ex
      .filter(e => XD[e.id])
      .map(e => ({
        id: e.id,
        goalReps: e.goalReps,
        sets: e.sets.map(s => ({ kg: '', reps: '', pk: num(s.kg) || null, pr: s.reps })),
      }));
    L.title = w.title;
    L.a = 0;
    keep();
    same();
  },
  ldat(b) {
    L.date = add(today(), -b.dataset.v);
    keep();
    same();
  },
  ldur(b) {
    L.dur = b.dataset.v;
    keep();
    same();
  },
  lrpe(b) {
    L.rpe = +b.dataset.v;
    A.savelog();
  },
  lende() {
    if (L.at) return A.savelog();
    if (!L.ex.some(e => e.sets.some(sZ))) return say('Hake zuerst einen Satz ab.');
    openS('ende');
  },
});
const lRueck = (t, alt) =>
  sayZ(t, () => {
    if (!L) return;
    L.ex = alt;
    keep();
    if (view == 'log') same();
  });
// Plus und Minus gedrückt halten zählt weiter
let lH = 0;
document.addEventListener('pointerdown', e => {
  lHand = Date.now();
  const b = e.target.closest?.('[data-act=lst]');
  if (!b) return;
  delete b.dataset.h;
  clearTimeout(lH);
  let n = 0;
  const f = () => {
    if (!b.isConnected) return;
    b.dataset.h = 1;
    A.lst(b, 1);
    lH = setTimeout(f, ++n > 8 ? 60 : 130);
  };
  lH = setTimeout(f, 450);
});
for (const e of ['pointerup', 'pointercancel', 'contextmenu']) document.addEventListener(e, () => clearTimeout(lH));
// Frisch angetippt ist der alte Wert ausgewählt und wird überschrieben. Nach dem Neuzeichnen bleibt die Schreibstelle
const lWahl = t => {
  t?.focus();
  t?.select();
};
document.addEventListener('pointerdown', e => {
  const t = e.target;
  if (t.matches?.('.set input') && document.activeElement != t) t.addEventListener('click', () => t.select(), { once: true });
});
document.addEventListener('keydown', e => {
  const d = e.target.matches?.('.set input') && e.target.dataset.s;
  if (e.key != 'Enter' || !d) return;
  const [i, j, f] = d.split(',');
  f == 'kg' ? lWahl($(`s${i}-${j}-r`)) : sOk(lSz(i, j)) ? e.target.blur() : A.tick({ dataset: { i, j } });
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset?.lo) {
    lOpt({ [t.dataset.lo]: t.checked ? 1 : 0 });
    lWn = 0;
    lWach();
    if (t.dataset.lo == 'ton' && L?.rt) lWeck();
  }
  if (L && t.matches?.('.set input')) {
    const [i, j] = t.dataset.s.split(','),
      f = lSz(i, j) && lPruef(L.ex[i].id, lSz(i, j));
    t.setAttribute('aria-invalid', !!f);
    if (f) say(f);
  }
});
