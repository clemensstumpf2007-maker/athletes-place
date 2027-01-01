// Athletes Place: Tracker in Ergebnis, Statistik und Karte einhängen
const fer2 = V.fertig;
V.fertig = () => {
  const h = fer2(),
    w = W.find(x => x.id == ext.res);
  if (!w?.tr?.p) return h;
  const i = h.indexOf('</div>') + 6,
    a = h.indexOf('<section class="card"><div class="nums">', i),
    e = a < 0 ? -1 : h.indexOf('</section>', a) + 10;
  return a < 0 ? h : h.slice(0, i) + trAus(w) + h.slice(i, a) + h.slice(e);
};
const sta0 = V.statistik;
V.statistik = () => {
  const h = sta0(),
    l = W.filter(w => w.tr);
  if (!l.length) return h;
  const by = {};
  for (const w of l) (by[sportOf(w)] ??= []).push(w);
  const j = h.indexOf('<section class="card"><h2>Belastung');
  const c = `<section class="card"><h2>Aufgezeichnet</h2><div class="trh"><canvas data-w="alle" role="img" aria-label="Alle deine Strecken in einer Gegend"></canvas><p class="kc">© GeoBasis-DE / BKG (${today().slice(0, 4)}), CC BY 4.0 und dl-de/by-2-0, verändert</p></div>${Object.entries(
    by,
  )
    .map(([s, a]) => {
      const S1 = k => a.reduce((q, w) => q + (w.tr[k] || 0), 0),
        b = {};
      for (const w of a) for (const k in w.tr.best) b[k] = Math.min(b[k] ?? 1e9, w.tr.best[k]);
      const pi = trk.pist(s),
        n = [
          [de(S1('km'), 1), 'km'],
          [a.length, a.length == 1 ? 'Einheit' : 'Einheiten'],
          ...(pi
            ? [
                [a.reduce((q, w) => q + (w.tr.ab?.length || 0), 0), 'Abfahrten'],
                [
                  de(
                    a.reduce((q, w) => q + (w.tr.ab?.reduce((y, x) => y + x.hm, 0) || 0), 0),
                    0,
                  ),
                  'Tiefenmeter',
                ],
              ]
            : [[de(S1('up'), 0), 'Höhenmeter']]),
          ...(trk.fuss(s) ? [] : [[de(Math.max(...a.map(w => w.tr.vmax)), 1), 'km/h Spitze']]),
        ];
      return `<h3>${esc(s)}</h3><div class="nums">${n.map(x => stat(x[0], x[1])).join('')}</div>${
        Object.keys(b).length
          ? `<div>${Object.entries(b)
              .map(([k, v]) => `<div class="it"><div><b>Schnellste ${de(+k)} km</b></div><b>${hms(v)}</b></div>`)
              .join('')}</div>`
          : ''
      }`;
    })
    .join('')}</section>`;
  return j < 0 ? h + c : h.slice(0, j) + c + h.slice(j);
};
const draw3 = draw;
draw = () => {
  draw3();
  trk.init();
};
const rsp0 = SH.rspeich;
SH.rspeich = d => (kM?.fertig ? rsp0(d).replace(/<button data-act="gtrain">[\s\S]*$/, '') : rsp0(d));
document.addEventListener(
  'close',
  e => {
    if (e.target.id == 'sheet' && kM?.fertig && !$('sheet').open)
      setTimeout(() => {
        if (kM?.fertig && !$('sheet').open) kM = null;
      }, 50);
  },
  true,
);
setTimeout(() => trk.zurueck(), 900);
