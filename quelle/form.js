// Athletes Place: Dein Tag. Tagesform im Vergleich zum eigenen Schnitt, Tagesablauf, Gewohnheiten und Jahresziele
P.form = 'M12 21a9 9 0 1 1 9-9M12 7v5l3 2';
const fmD = () => S.form || {},
  fmZ = () => num(S.schlafZ) || 8,
  FQ = [
    ['q', 'Schlafqualität', ['Schlecht', 'Mäßig', 'Okay', 'Gut', 'Super']],
    ['en', 'Energie', ['Leer', 'Wenig', 'Okay', 'Viel', 'Voll']],
    ['mk', 'Muskelkater', ['Keiner', 'Wenig', 'Etwas', 'Viel', 'Sehr viel']],
    ['st', 'Stress', ['Keiner', 'Wenig', 'Etwas', 'Viel', 'Sehr viel']],
  ];
const fitD = (k, d) => fitAll(k).find(x => x[0] == d)?.[1];
function fmTeile(d, c) {
  const z = fmZ(),
    sl = Math.round(Math.min(1, c.sl / z) * 62 + ((c.q - 1) / 4) * 38),
    r = k => {
      const h = fitAll(k)
          .filter(x => x[0] < d && x[0] >= add(d, -30))
          .map(x => x[1]),
        t = fitD(k, d);
      return t && h.length > 6 ? t / avgN(h) - 1 : null;
    },
    hr = r('hrv'),
    rh = r('rhr');
  let er = 100 - (c.mk - 1) * 18;
  if (hr != null || rh != null) {
    const v = [hr != null ? 72 + hr * 160 : null, rh != null ? 72 - rh * 320 : null].filter(x => x != null);
    er = er * 0.4 + cap(avgN(v), 10, 100) * 0.6;
  }
  const ls = loadState(),
    g = W.filter(w => w.date == add(d, -1)).reduce((a, w) => a + loadOf(w), 0),
    bl = cap((ls.r > 1.5 ? 45 : ls.r > 1.2 ? 66 : 86) - Math.min(24, g / 28), 15, 100),
    gf = 100 - ((5 - c.en) * 14 + (c.st - 1) * 11);
  return [
    ['Schlaf', sl, 0.35],
    ['Erholung', Math.round(cap(er, 5, 100)), 0.25],
    ['Belastung', Math.round(bl), 0.2],
    ['Gefühl', Math.round(cap(gf, 5, 100)), 0.2],
  ];
}
const fmWert = t => Math.round(t.reduce((a, x) => a + x[1] * x[2], 0));
function fmStand(d = today()) {
  const c = fmD()[d];
  if (!c) return null;
  const t = fmTeile(d, c),
    p = c.p || fmWert(t),
    h = Object.entries(fmD())
      .filter(([k]) => k < d && k >= add(d, -28))
      .map(x => x[1].p)
      .filter(Boolean),
    b = h.length > 4 ? Math.round(avgN(h)) : null,
    df = b == null ? null : p - b,
    sch = pauseT() || (S.feel?.d == d && ['schmerz', 'krank'].includes(S.feel.v)),
    // Angeschlagen, im Wiedereinstieg, mit Schmerzen oder im ruhigen Modus gibt es kein „Vollgas“
    sacht = isIll() || gentle() || (!!S.ill && ramp(d) > 0) || actP().some(p => plv(p) >= 4);
  const st = sch
    ? 'ruhe'
    : isIll() || p < 45 || (df != null && df <= -10) || c.sl < 5
      ? 'ruhig'
      : !sacht && (p >= 78 || (df != null && df >= 5 && p >= 60))
        ? 'voll'
        : 'plan';
  return {
    c,
    t,
    p,
    b,
    n: h.length,
    df,
    st,
    ti: {
      ruhe: 'Heute zählt nur Erholung',
      ruhig: 'Heute besser ruhiger',
      plan: 'Guter Tag für deinen Plan',
      voll: 'Bereit für Vollgas',
    }[st],
    un:
      df == null
        ? `Noch ${5 - h.length} ${5 - h.length == 1 ? 'Check-in' : 'Check-ins'}, dann vergleiche ich mit deinem Schnitt.`
        : df
          ? `${Math.abs(df)} ${Math.abs(df) == 1 ? 'Punkt' : 'Punkte'} ${df > 0 ? 'über' : 'unter'} deinem Schnitt.`
          : 'Genau in deinem Schnitt.',
  };
}
const ring = (p, b, g = 150) => {
  const r = 62,
    u = 2 * Math.PI * r,
    a = b != null ? (((b / 100) * 360 - 90) * Math.PI) / 180 : 0;
  return `<svg class="ring" viewBox="0 0 150 150" style="width:${g}px" role="img" aria-label="Tagesform ${p} von 100${b != null ? `, Schnitt ${b}` : ''}"><circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--soft)" stroke-width="13"/><circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--red)" stroke-width="13" stroke-linecap="round" stroke-dasharray="${(u * p) / 100} ${u}" transform="rotate(-90 75 75)"/>${b != null ? `<line x1="${75 + Math.cos(a) * 52}" y1="${75 + Math.sin(a) * 52}" x2="${75 + Math.cos(a) * 72}" y2="${75 + Math.sin(a) * 72}" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>` : ''}<text x="75" y="92" text-anchor="middle" fill="var(--ink)" font-family="Anton,Archivo Black,sans-serif" font-size="50">${p}</text></svg>`;
};
const hhmm = m => {
    m = ((Math.round(m) % 1440) + 1440) % 1440;
    return p2(Math.floor(m / 60)) + ':' + p2(m % 60);
  },
  mmO = t => {
    const [a, b] = String(t).split(':').map(Number);
    return a * 60 + (b || 0);
  };
// Tagesablauf aus Aufstehzeit, Training und Schlafziel
function ablauf() {
  const o = [],
    w = mmO(S.wach || '07:00'),
    p = planned(today()).filter(s => !s.re),
    h = W.filter(x => x.date == today());
  o.push([w, 'Aufstehen', 'Tageslicht und ein Glas Wasser']);
  for (const s of p) {
    const t = mmO(s.time || '18:00');
    if (t - w > 150) o.push([t - 120, 'Letzte größere Mahlzeit', 'Etwa zwei Stunden vor dem Training']);
    o.push([t, s.title, `${Math.round(s.est)} Min.`, s]);
  }
  const sp = h.length && !p.length ? null : p.at(-1),
    hart = p.some(s => s.hard || s.race || s.type == 'gym'),
    bett = w + 1440 - (fmZ() * 60 + (hart ? 30 : 15));
  o.push([bett - 45, 'Runterfahren', 'Licht dimmen, Handy weg']);
  o.push([bett, 'Schlafen gehen', `Für ${de(fmZ())} Stunden Schlaf${hart ? ', heute mit etwas Reserve' : ''}`]);
  return o.sort((a, b) => a[0] - b[0]);
}
// Gewohnheiten für jeden Tag
const GWV = [
  '2 Liter trinken',
  '8 Stunden schlafen',
  '10 Minuten dehnen',
  'Obst und Gemüse',
  '20 Minuten rausgehen',
  '10 Seiten lesen',
  '30 Minuten lernen',
  'Kein Handy im Bett',
  'Kein Alkohol',
  '5 Minuten durchatmen',
];
const gwAn = (id, d) => (S.gwD?.[d] || []).includes(id),
  gwS = id => {
    let n = 0,
      d = today();
    if (!gwAn(id, d)) d = add(d, -1);
    while (gwAn(id, d)) {
      n++;
      d = add(d, -1);
    }
    return n;
  };
const gwZ = g => {
  const m = mon(today());
  return `<div class="gw"><button data-act="gwt" data-id="${g.id}" aria-pressed="${gwAn(g.id, today())}" aria-label="${esc(g.n)} heute ${gwAn(g.id, today()) ? 'erledigt' : 'offen'}">${ic('ok')}</button><div><b>${esc(g.n)}</b><span class="gwp" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(i => `<i class="${gwAn(g.id, add(m, i)) ? 'on' : ''} ${add(m, i) == today() ? 'h' : ''}"></i>`).join('')}</span></div>${gwS(g.id) > 1 ? `<span class="chip">${gwS(g.id)} Tage</span>` : ''}</div>`;
};
V.tagesform = () => {
  const f = fmStand(),
    pl = planned(today()).filter(s => !s.re && !s.fix && !s.race),
    le = (S.feel?.d == today() && S.feel.v == 'müde') || isIll(),
    gs = gsort().filter(g => !g.date || g.date >= today()),
    J =
      gs
        .filter(g => g.date)
        .map(g => g.date.slice(0, 4))
        .sort()[0] || String(+today().slice(0, 4) + (today().slice(5) >= '12-01' ? 1 : 0)),
    hs = Object.entries(fmD())
      .filter(([k]) => k >= add(today(), -13))
      .sort((a, b) => (a[0] < b[0] ? -1 : 1)),
    jz = new Date().getHours() * 60 + new Date().getMinutes(),
    ab = ablauf(),
    nx = ab.findIndex(x => x[0] >= jz);
  return (
    bk('Dein Tag', 'home') +
    (f
      ? `<section class="card fmk"><div class="fmr">${ring(f.p, f.b)}<div><h2>${f.ti}</h2><p>${f.un}</p></div></div><div class="fmt">${f.t.map(x => `<div><span class="hd"><span>${x[0]}</span><b>${x[1]}</b></span><div class="pb"><i style="width:${x[1]}%"></i></div></div>`).join('')}</div>${f.st == 'ruhe' ? '<p>Kein Training, bis es dir besser geht. Bei starken oder ungewohnten Beschwerden geh zum Arzt, bei Brustschmerz, Atemnot oder Ohnmacht ruf die 112.</p>' : f.st == 'ruhig' ? (pl.length ? (le ? '<p>Dein Training heute ist schon leichter eingestellt.</p>' : `<p>${f.c.sl < 5 ? 'Du hast wenig geschlafen, heute keine Maximalversuche. ' : ''}Willst du das Training heute leichter machen?</p><button class="p" data-act="feel" data-v="müde">Heute leichter</button>`) : '<p>Heute steht nichts an. Ein Spaziergang und früh ins Bett reichen.</p>') : f.st == 'voll' ? `<p>${pl.length ? 'Zieh dein Training voll durch. Wenn es leicht fällt, nimm beim letzten Satz oder Abschnitt etwas mehr.' : 'Heute ist frei. Wenn du Lust hast, passt auch ein Training.'}</p>${pl.length ? '' : `<button data-sh="mehr">Training dazunehmen</button>`}` : '<p>Trainiere nach Plan und hör auf dein Gefühl.</p>'}<button data-sh="checkin">Check-in ändern</button></section>`
      : `<section class="card"><h2>Wie bist du drauf?</h2><p>Fünf kurze Fragen, dann weißt du, ob heute Vollgas oder ruhig dran ist.</p><button class="p" data-sh="checkin">Check-in machen</button></section>`) +
    `<section class="card"><h2>Dein Tagesablauf</h2><div class="abl">${ab.map((x, i) => `<div class="${i == nx ? 'nx' : i < nx || nx < 0 ? 'vb' : ''}"><b>${hhmm(x[0])}</b><span>${x[3] ? `<button class="txt" data-sh="ses" data-k="${x[3].orig}" data-d="${x[3].date}">${esc(x[1])}</button>` : esc(x[1])}<small>${esc(x[2])}</small></span></div>`).join('')}</div><div class="g2"><label for="fm-w">Aufstehen<input id="fm-w" type="time" value="${esc(S.wach || '07:00')}"></label>${sel(
      'Schlafziel',
      'fm-z',
      [7, 7.5, 8, 8.5, 9, 9.5, 10].map(x => [x, de(x) + ' Std.']),
      fmZ(),
    )}</div></section>
 <section class="card"><div class="hd"><h2>Jeden Tag</h2><button class="txt" data-sh="gwneu">Hinzufügen</button></div>${(S.gw || []).map(gwZ).join('') || '<p class="mut">Kleine Dinge, die dich deinen Zielen näher bringen. Hak sie jeden Tag ab.</p>'}</section>
 ${
   hs.length > 1
     ? `<section class="card"><h2>Letzte zwei Wochen</h2><div class="fmv">${Array.from({ length: 14 }, (_, i) =>
         add(today(), i - 13),
       )
         .map(d => {
           const c = fmD()[d];
           return `<div><i style="height:${c ? c.p : 3}%" class="${c ? '' : 'l'}"></i><span>${WD[wd(d)][0]}</span></div>`;
         })
         .join('')}</div>${(() => {
         const s = hs.map(x => x[1].sl).filter(Boolean);
         return s.length > 2 ? `<p class="mut">Im Schnitt ${de(avgN(s))} Stunden Schlaf, dein Ziel sind ${de(fmZ())}.</p>` : '';
       })()}</section>`
     : ''
 }
 <section class="card"><div class="hd"><h2>Deine Ziele ${J}</h2><button class="txt" data-sh="goal">Hinzufügen</button></div>${gs.map(g => `<button class="fmg" data-sh="gview" data-id="${g.id}"><span class="hd"><b>${esc(gname(g))}</b><span>${Math.round(prog(g) * 100)} %</span></span><div class="pb"><i style="width:${prog(g) * 100}%"></i></div><small>${g.date ? `${nice(g.date, 1)}. ` : ''}${esc(real(g))}</small></button>`).join('') || '<p class="mut">Noch kein Ziel. Was willst du ${J} schaffen?</p>'}</section><p class="mut">Die Tagesform ist ein Richtwert aus deinen Angaben, Trainings und Uhr-Daten. Sie ist keine medizinische Messung.</p>`
  );
};
SH.checkin = () => {
  const t = tagVon(sheet?.t),
    o = fmD()[t],
    u = fitD('sl', t),
    v = (ext.ci ??= { sl: o?.sl || u || fmZ(), q: o?.q || 3, en: o?.en || 3, mk: o?.mk || 1, st: o?.st || 2 });
  return `<h2>Check-in</h2><div class="cis"><b>Schlaf</b><div class="cin2"><button class="ico" data-act="cisl" data-n="-0.5" aria-label="Weniger">−</button><b class="big" id="ci-s" aria-live="polite">${de(v.sl)} Std.</b><button class="ico" data-act="cisl" data-n="0.5" aria-label="Mehr">+</button></div>${u ? '<p class="mut">Aus deinen Uhr-Daten übernommen.</p>' : ''}</div>${FQ.map(([k, n, l]) => `<div class="cis"><b>${n}</b><div class="ci5">${l.map((t, i) => `<button data-act="ciq" data-k="${k}" data-v="${i + 1}" aria-pressed="${v[k] == i + 1}">${t}</button>`).join('')}</div></div>`).join('')}<button class="p" data-act="cisave">Fertig</button><div class="g2"><button data-go="koerper">Mir tut etwas weh</button><button data-go="krank">Ich bin krank</button></div>`;
};
SH.gwneu = () =>
  `<h2>Jeden Tag</h2>${(S.gw || []).length ? `${S.gw.map(g => `<div class="it"><div><b>${esc(g.n)}</b></div><button class="ico" data-act="gwweg" data-id="${g.id}" aria-label="${esc(g.n)} entfernen">${ic('x')}</button></div>`).join('')}` : ''}<div class="row">${GWV.filter(
    n => !(S.gw || []).some(g => g.n == n),
  )
    .map(n => `<button data-act="gwadd" data-v="${esc(n)}">${n}</button>`)
    .join(
      '',
    )}</div>${fld('Eigene Gewohnheit', 'gw-n', 'maxlength="40" placeholder="z. B. Schule vorbereiten"')}<button class="p" data-act="gwadd">Hinzufügen</button>`;
{
  const o0 = openS;
  openS = (k, d) => {
    if (k == 'checkin' && sheet?.k != 'checkin') ext.ci = null;
    return o0(k, d);
  };
}
Object.assign(A, {
  cisl(b) {
    const v = ext.ci;
    v.sl = cap(Math.round(v.sl * 2) / 2 + +b.dataset.n, 0, 14);
    $('ci-s').textContent = de(v.sl) + ' Std.';
  },
  ciq(b) {
    ext.ci[b.dataset.k] = +b.dataset.v;
    b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x == b));
  },
  cisave() {
    const c = { ...ext.ci },
      d = tagVon(sheet?.t),
      o = {};
    c.p = fmWert(fmTeile(d, c));
    for (const k in fmD()) if (k >= add(d, -120)) o[k] = S.form[k];
    S.form = { ...o, [d]: c };
    if (S.feel?.d != d) S.feel = { d, v: 'okay' };
    if (!saveS()) return;
    closeS();
    view == 'home' || view == 'tagesform' ? 0 : go('tagesform');
    same();
    const f = fmStand(d);
    say(`${f.p} von 100. ${f.ti}.`);
  },
  gwt(b) {
    const d = today(),
      l = S.gwD?.[d] || [],
      i = b.dataset.id,
      o = {};
    for (const k in S.gwD || {}) if (k >= add(d, -400)) o[k] = S.gwD[k];
    S.gwD = { ...o, [d]: l.includes(i) ? l.filter(x => x != i) : [...l, i] };
    if (!l.includes(i)) navigator.vibrate?.(15);
    saveS();
    same();
  },
  gwadd(b) {
    const n = (b.dataset.v || G('gw-n')).slice(0, 40);
    if (!n) return say('Schreib auf, was du jeden Tag machen willst.');
    if ((S.gw || []).length >= 12) return say('Zwölf reichen. Nimm erst eine andere heraus.');
    S.gw = [...(S.gw || []), { id: 'h' + uid(), n }];
    if (saveS()) {
      openS('gwneu');
      same();
    }
  },
  gwweg(b) {
    S.gw = S.gw.filter(g => g.id != b.dataset.id);
    saveS();
    openS('gwneu');
    same();
  },
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id == 'fm-w' && t.value) {
    S.wach = t.value;
    saveS();
    same();
  } else if (t.id == 'fm-z') {
    S.schlafZ = +t.value;
    saveS();
    same();
  }
});
{
  const h0 = V.home;
  V.home = () => {
    let h = h0();
    const f = fmStand(),
      k = `<button class="fmh" data-go="tagesform" ${f ? '' : 'data-neu="1"'}>${f ? ring(f.p, f.b, 84) : `<i>${ic('form')}</i>`}<span><b>${f ? f.ti : 'Wie ist deine Form heute?'}</b><small>${f ? f.un : 'Kurzer Check-in, dann weißt du es'}</small></span>${ic('next')}</button>`;
    h = h.replace(/<div><b class="lbl">Wie fühlst du dich\?<\/b><div class="seg">[\s\S]*?<\/div><\/div>/, '');
    const i = h.indexOf('<button class="gpsb"');
    return i < 0 ? h : h.slice(0, i) + k + h.slice(i);
  };
}
TILES.unshift(['tagesform', 'form', 'Dein Tag'], ['split', 'cal', 'Split']);
