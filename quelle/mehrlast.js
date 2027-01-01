// Athletes Place: mehr gemacht als geplant? Die App bietet an, den Rest der Woche anzupassen. Ohne Ja ändert sich nichts.
// w ist das eingetragene Training. Ergebnis: Mehrminuten und die konkreten Änderungen mit vorher und nachher
function mehrLast(w) {
  if (!w || w.date != today() || !S.start || isIll()) return null;
  const pl = w.plan && !w.plan.includes('#z') ? base(w.plan) : null,
    ist = num(w.sec) / 60;
  let m = pl ? ist - num(pl.est) : ist;
  if (pl && pl.km && w.km > pl.km * 1.2 && w.km) m = Math.max(m, ((w.km - pl.km) * ist) / w.km);
  if (pl && m < Math.max(12, pl.est * 0.2) && !(w.km > pl.km * 1.2 && pl.km)) return null;
  const ruhig = /Yoga|Mobil|Dehn|Spazier|Wandern|Pilates|Physio/i.test(sportOf(w) + ' ' + w.title),
    last = m * (num(w.rpe) ? cap(w.rpe / 6, 0.4, 1.5) : ruhig ? 0.4 : 1);
  if (last < 18) return null;
  const hart = w.rpe >= 8 || ist >= 80 || /Intervall|Tempo/.test(w.title),
    sp = spKey(w),
    mus = w.type == 'gym' ? [...new Set((w.ex || []).flatMap(e => XD[e.id]?.a || []))] : ['qu', 'ha', 'gl', 'wa'],
    l = restW(today()).filter(s => !s.fix && !s.race && !s.re && s.orig != w.plan && !S.ent?.[s.orig]);
  let B = last * 0.7;
  const out = [],
    nimm = (s, x) => {
      const n = entA(s, x);
      if (beschr(n) == beschr(s)) return;
      out.push({ s, n, x });
      B -= Math.max(5, s.est - n.est);
    };
  const trifft = s => s.type == 'gym' && s.ex?.some(e => XD[e.id].a.some(q => mus.includes(q)));
  if (hart) {
    const s = l.find(s => diff(today(), s.date) <= 1 && (s.hard || (/^Lang/.test(s.title) && w.type != 'gym')));
    if (s) nimm(s, { k: 0.7, e: 1 });
  }
  const rang = s => (sp && s.sp == sp ? 0 : trifft(s) ? 1 : 2) + (/^Lang/.test(s.title) ? 0.5 : 0) + diff(today(), s.date) * 0.05;
  for (const s of [...l].sort((a, b) => rang(a) - rang(b))) {
    if (B < 8 || out.length > 2) break;
    if (
      out.some(o => o.s == s) ||
      (s.type != 'gym' && !s.km) ||
      /Intervall|Tempo|Schwelle/.test(s.title) ||
      (s.type == 'gym' && !trifft(s))
    )
      continue;
    const min = /^Lang/.test(s.title) ? 0.8 : 0.65;
    nimm(s, s.type == 'gym' ? { k: 0.8, m: mus } : { k: Math.max(min, 1 - B / s.est) });
  }
  return out.length ? { min: Math.round(m), neu: !pl, out: out.sort((a, b) => (a.s.date < b.s.date ? -1 : 1)) } : null;
}
const beschr = s =>
  s.type == 'gym'
    ? `${s.title}, ${(s.ex || []).reduce((a, e) => a + e.sets, 0)} Sätze`
    : s.km
      ? `${s.title}, ${de(s.km)} km`
      : `${s.title}, ${s.est} Min.`;
const mlC = (w, wo) => {
  const r = !S.entA?.[w.id] && mehrLast(w);
  return r
    ? `<section class="card ml"><h2>${r.neu ? 'Extra-Training' : 'Länger als geplant'}. Woche anpassen?</h2><p>${r.neu ? `Dieses Training stand nicht im Plan und bringt rund ${r.min} Minuten dazu.` : `Du hast rund ${r.min} Minuten mehr gemacht.`} Wenn du willst, nehme ich dafür ${r.out.length > 1 ? 'an diesen Tagen' : 'hier'} etwas raus:</p><div>${r.out.map(o => `<div class="it"><span class="chip">${o.s.date == today() ? 'Heute' : nice(o.s.date).replace(/ \S+$/, '')}</span><div><b>${esc(beschr(o.n))}</b><span class="mut">statt ${esc(beschr(o.s))}</span></div></div>`).join('')}</div><button class="p" data-act="mlja" data-id="${esc(w.id)}">Ja, Woche anpassen</button><button data-act="mlnein" data-id="${esc(w.id)}">Nein, Plan so lassen</button></section>`
    : '';
};
const fer1 = V.fertig;
V.fertig = () => {
  const h = fer1(),
    w = W.find(x => x.id == ext.res),
    c = w ? mlC(w) : '';
  if (!c) return h;
  const i = h.indexOf('<section class="card"><div class="nums">');
  return i < 0 ? h + c : h.slice(0, i) + c + h.slice(i);
};
const ho7 = V.home;
V.home = () => {
  const h = ho7(),
    w = W.filter(x => x.date == today() && !S.entA?.[x.id]).at(-1),
    c = w ? mlC(w) : '';
  return c ? h.replace('<button class="fyb"', c + '<button class="fyb"') : h;
};
const entK = () => Object.keys(S.ent || {}).filter(k => k.slice(0, 10) >= today()),
  pla1 = V.plan;
V.plan = () => {
  const h = pla1();
  if (!entK().length) return h;
  const i = h.lastIndexOf('<div class="row">');
  return h.slice(0, i + 17) + '<button data-act="mlweg">Anpassung zurücknehmen</button>' + h.slice(i + 17);
};
Object.assign(A, {
  mlja(b) {
    const w = W.find(x => x.id == b.dataset.id),
      r = w && mehrLast(w);
    if (!r) return same();
    S.ent = {
      ...Object.fromEntries(Object.entries(S.ent || {}).filter(([k]) => k.slice(0, 10) >= add(today(), -7))),
      ...Object.fromEntries(r.out.map(o => [o.s.orig, o.x])),
    };
    A.mlnein(b, 1);
  },
  mlnein(b, ja) {
    S.entA = { ...Object.fromEntries(Object.entries(S.entA || {}).slice(-20)), [b.dataset.id]: ja ? 'ja' : 'nein' };
    if (!saveS()) return;
    bump();
    same();
    say(ja ? 'Angepasst. Im Plan kannst du es zurücknehmen.' : 'Alles klar, dein Plan bleibt, wie er ist.');
  },
  mlweg() {
    S.ent = {};
    if (saveS()) {
      bump();
      same();
      say('Dein Plan ist wieder wie vorher.');
    }
  },
});
