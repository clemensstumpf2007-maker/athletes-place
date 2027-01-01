// Athletes Place: mehrere Trainings am Tag, neue Erkenntnisse als Vorschlag, Ziele-Sammlung
const isOwn = () => me() == OWN;
ext.kf ??= 'alles';
// ---------- Bilder stehen fest (FEST in ground.js), eine Auswahl gibt es nicht mehr
V.bilder = () => V.ich();
delete SH.bild;
delete SH.bildall;
const hideB = h => h.replace(/<button[^>]*data-sh="bild"[^>]*>[\s\S]*?<\/button>/g, '');
for (const k of ['home', 'ich', 'plan', 'platz', 'community', 'plaene', 'plaetze']) {
  const f = V[k];
  if (f)
    V[k] = () => {
      const h = f();
      return hideB(k == 'platz' ? h.replace(/<section class="card"><h2>Bild<\/h2>[\s\S]*?<\/section>/, '') : h);
    };
}
const ses0 = SH.ses;
SH.ses = d => {
  let h = hideB(ses0(d));
  if (String(d.k).includes('#z')) h += `<button data-act="zweg" data-k="${esc(d.k)}">Aus dem Plan nehmen</button>`;
  return h;
};

// ---------- Mehrere Trainings am selben Tag
const RAT = { gut: ['Bringt dich weiter', 'kon'], geht: ['Geht', ''], lass: ['Heute lieber nicht', 'klo'] };
function tagLage(d) {
  const p = planned(d).filter(s => !s.re),
    w = W.filter(x => x.date == d),
    all = [...p, ...w],
    k = p.filter(s => s.type == 'gym').length + w.filter(x => x.type == 'gym').length,
    h = p.filter(s => s.hard || s.race || s.type == 'gym').length + w.filter(x => x.type == 'gym' || num(x.rpe) >= 8).length;
  return {
    n: all.length,
    k,
    h,
    min: p.reduce((a, s) => a + num(s.est), 0) + w.reduce((a, x) => a + num(x.sec) / 60, 0),
    long: all.some(x => /Lang/.test(x.title || '')),
    e: all.length - k,
  };
}
function mehrO(d) {
  const t = tagLage(d),
    a = age(),
    zart = S.sp.lvl < 2 || u18() || a >= 60 || gentle(),
    krank = isIll(),
    muede = d == today() && S.feel?.d == d && S.feel.v == 'müde',
    viel = t.n >= 3 || t.min >= 150,
    bike = S.sp.roll
      ? 'Handbike'
      : S.sp.lim.includes('kn') || S.sp.lim.includes('fs')
        ? 'Radfahren'
        : S.sports.find(s => ['Laufen', 'Radfahren', 'Schwimmen'].includes(s)) || 'Laufen',
    ty = bike == 'Laufen' ? 'run' : bike == 'Schwimmen' ? 'other' : 'bike',
    o = [];
  const p = (id, t2, sp, type, min, r, x) =>
    o.push({
      id,
      t: t2,
      sp,
      type,
      min,
      r: krank ? 'lass' : muede && r == 'gut' && id != 'mob' ? 'geht' : r,
      x: krank ? 'Du bist krank gemeldet. Heute hilft dir nur Ruhe.' : x,
    });
  p('mob', 'Mobilität und Dehnen', 'Yoga', 'other', 20, 'gut', 'Kostet keine Kraft und passt zu jedem Tag. Gut am Abend.');
  p(
    'lok',
    'Locker ' + ({ Laufen: 'laufen', Schwimmen: 'schwimmen' }[bike] || 'radeln'),
    bike,
    ty,
    30,
    t.long || viel ? 'lass' : zart && t.n >= 2 ? 'lass' : t.e && zart ? 'geht' : 'gut',
    t.long
      ? 'Der lange Lauf reicht für heute. Mehr Kilometer erhöhen nur das Verletzungsrisiko.'
      : viel
        ? 'Du hast heute schon viel gemacht. Schlaf bringt dir jetzt mehr.'
        : 'Mehr Grundlage bei wenig Ermüdung. Du solltest dabei reden können.',
  );
  p(
    'kra',
    'Krafttraining',
    'Krafttraining',
    'gym',
    45,
    t.k ? (zart || viel ? 'lass' : 'geht') : viel ? 'lass' : 'gut',
    t.k
      ? zart || viel
        ? 'Zweimal Kraft am Tag ist zu viel für deinen Stand. Deine Muskeln wachsen in der Pause.'
        : 'Nur mit anderen Muskeln als vorhin, zum Beispiel erst Beine, dann Oberkörper.'
      : t.e
        ? 'Kraft und Ausdauer vertragen sich am selben Tag. Lass am besten mindestens 3 Stunden dazwischen.'
        : 'Ein guter Reiz, auch als kurze Einheit.',
  );
  p(
    'int',
    'Intervalle oder Sprints',
    bike,
    ty,
    40,
    zart || viel || t.h > 1 ? 'lass' : t.h ? (S.sp.lvl > 2 ? 'geht' : 'lass') : 'gut',
    t.h
      ? 'Zwei harte Einheiten am Tag sind etwas für sehr Erfahrene. Morgen dann unbedingt locker.'
      : zart
        ? 'Harte Einheiten lieber einzeln und ausgeruht.'
        : 'Ausgeruht bringt dir das am meisten. Mach es vor allem anderen.',
  );
  const sp = S.sports.find(s => !['Krafttraining', 'Laufen', 'Radfahren', 'Schwimmen', 'Handbike'].includes(s));
  if (sp)
    p(
      'spo',
      'Technik: ' + sp,
      sp,
      SPO(sp)[1],
      45,
      viel ? 'lass' : t.h > 1 ? 'geht' : 'gut',
      viel
        ? 'Müde lernst du Bewegungen schlechter und verletzt dich leichter.'
        : 'Technik lernst du am besten in kurzen, häufigen Einheiten.',
    );
  const q = { gut: 0, geht: 1, lass: 2 };
  return { t, o: o.sort((x, y) => q[x.r] - q[y.r]), zart, krank };
}
SH.mehr = d => {
  const k = d.d && d.d >= today() ? d.d : today(),
    { t, o, zart, krank } = mehrO(k),
    ho = k == today();
  return `<h2>Noch ein Training</h2><p>${ho ? 'Heute' : nice(k)}: ${t.n ? `${t.n} ${t.n == 1 ? 'Training' : 'Trainings'}, zusammen etwa ${Math.round(t.min)} Minuten.` : 'noch nichts geplant.'}</p>${o.map(x => `<div class="mo ${x.r}"><div class="hd"><b>${esc(x.t)}</b><span class="chip ${RAT[x.r][1]}">${RAT[x.r][0]}</span></div><p>${esc(x.x)}</p>${krank ? '' : `<div class="row"><button data-act="zplan" data-id="${x.id}" data-d="${k}">${x.min} Min. einplanen</button>${ho ? `<button data-act="free" data-v="${esc(x.sp)}">Jetzt starten</button>` : ''}</div>`}</div>`).join('')}
 <section><h2>So bringen dir zwei Einheiten mehr</h2><ul class="crit"><li>${ic('ok')}<span>Das Wichtigste zuerst, solange du frisch bist.</span></li><li>${ic('ok')}<span>Zwischen Kraft und Ausdauer mindestens 3 Stunden, bei zwei harten Einheiten besser 6 bis 8.</span></li><li>${ic('ok')}<span>Dazwischen richtig essen: Kohlenhydrate und Eiweiß.</span></li><li>${ic('ok')}<span>${zart ? 'Für dich reichen meist ein harter Reiz am Tag und zwei Ruhetage in der Woche.' : 'Höchstens zwei bis drei harte Tage in der Woche und mindestens ein Ruhetag.'}</span></li><li>${ic('x')}<span>Schläfst du schlecht, ist dein Ruhepuls hoch oder werden Gewichte weniger, lass die zweite Einheit weg.</span></li></ul><p class="mut">Zum Abstand: <a href="https://link.springer.com/article/10.1007/s40279-021-01587-7" target="_blank" rel="noopener">Schumann und andere, 2022</a> und <a href="https://link.springer.com/article/10.1007/s40279-021-01426-9" target="_blank" rel="noopener">Petré und andere, 2021</a>. Der Rest sind übliche Faustregeln.</p></section><button data-go="zeiten">Jede Woche mehrmals am Tag</button>`;
};
const mehrK = (d, t) =>
  `<button class="pick" data-sh="mehr" data-d="${d}"><b>${t}</b><span>Sieh, was dich weiterbringt und was zu viel ist</span></button>`;
const ho4 = V.home;
V.home = () =>
  hPlatz(
    ho4(),
    'extra',
    tagLage(today()).n && !isIll()
      ? `<button data-sh="mehr" data-d="${today()}">${ic('plus')}<span>Noch ein Training</span></button>`
      : '',
  );
const pla0 = V.plan;
V.plan = () => {
  const h = pla0(),
    i = h.lastIndexOf('<div class="row">');
  return ext.sel >= today() && i > 0 ? h.slice(0, i) + mehrK(ext.sel, 'Weiteres Training an diesem Tag') + h.slice(i) : h;
};
const avK = () => (S.sp.ab && ext.ab ? 'availB' : 'avail');

// ---------- Neue Erkenntnisse. fx beschreibt die Änderung, die der Planer versteht (nfS in engine.js)
const NEWS0 = [
  {
    id: 'n1',
    at: '2025-07-07',
    t: 'Lange Läufe in kleinen Schritten',
    x: 'Nicht die Wochenkilometer, sondern ein einzelner zu langer Lauf bringt Verletzungen: Wer mehr als 10 % über den längsten Lauf der letzten 30 Tage ging, verletzte sich deutlich öfter. Untersucht an 5.205 Läufern.',
    a: 'Dein Plan verlängert Läufe höchstens um 10 %.',
    fx: { t: 'runcap', v: 10 },
    q: ['British Journal of Sports Medicine, 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12421110'],
  },
  {
    id: 'n2',
    at: '2026-01-01',
    t: 'Ein Satz mehr lohnt sich, zehn nicht',
    x: 'Mehr Sätze pro Woche bringen mehr Muskeln, aber jeder weitere Satz bringt weniger als der davor. Wie du sie auf die Tage verteilst, ist weniger wichtig. Grundlage sind 67 Studien.',
    a: 'Zusatzübungen bekommen einen Satz mehr, wenn deine Zeit reicht.',
    fx: { t: 'sets', v: 1 },
    q: ['Pelland und andere, Meta-Regression', 'https://sportrxiv.org/index.php/server/preprint/view/460/967'],
  },
  {
    id: 'n3',
    at: '2019-02-26',
    t: 'Schutz für die Beinrückseite',
    x: 'Programme mit dem Nordic Curl halbieren ungefähr die Verletzungen an der Beinrückseite. Gut für alle, die sprinten, Fußball spielen oder viel laufen.',
    a: '2 × 5 Nordic Curls kommen an Beintagen dazu.',
    fx: { t: 'addex', id: 'nord', v: 5 },
    q: ['van Dyk und andere, 8.459 Sportler', 'https://bjsm.bmj.com/content/early/2019/02/26/bjsports-2018-100045.long'],
  },
];
const nOk = n =>
    n &&
    typeof n.t == 'string' &&
    typeof n.x == 'string' &&
    (!n.fx || (['runcap', 'sets', 'addex', 'note', 'pace'].includes(n.fx.t) && (n.fx.t != 'addex' || XD[n.fx.id]))),
  NEWS = () =>
    [
      ...Object.entries(COM.news)
        .map(([id, x]) => ({ ...x, id }))
        .filter(nOk),
      ...NEWS0,
    ].sort((a, b) => (String(a.at) < String(b.at) ? 1 : -1)),
  nLive = () => NEWS().filter(n => n.st != 'entwurf'),
  nWahl = n => S.nf?.[n.id],
  nMust = n => {
    const f = n.fx;
    if (!f) return true;
    const run =
        S.goals.some(g => g.k == 'end' && g.sport == 'run') || S.sports.includes('Laufen') || W.some(w => w.type == 'run'),
      gy = S.sports.includes('Krafttraining') || S.goals.some(g => ['lift', 'mus'].includes(g.k)) || W.some(w => w.type == 'gym');
    return f.t == 'runcap'
      ? run && !S.sp.roll
      : f.t == 'sets'
        ? gy && S.sp.lvl > 1 && !gentle()
        : f.t == 'addex'
          ? gy && allowed(f.id)
          : f.t == 'pace'
            ? run
            : true;
  };
const nNeu = () => nLive().filter(n => !nWahl(n) && nMust(n)),
  nCard = (n, klein) => {
    const w = nWahl(n)?.w;
    return `<section class="card nw1"><div class="hd"><b class="lbl">${n.st == 'entwurf' ? 'Entwurf, nur für dich sichtbar' : 'Neu für dein Training'}</b>${w ? `<span class="chip ${w == 'ja' ? 'kon' : ''}">${w == 'ja' ? 'Aktiv' : 'Abgelehnt'}</span>` : ''}</div><h2>${esc(n.t)}</h2><p>${esc(n.x)}</p>${n.a ? `<p><b>${esc(n.a)}</b></p>` : ''}${n.st == 'entwurf' ? `<div class="row"><button class="p" data-act="nfrei" data-id="${esc(n.id)}">Für alle freigeben</button><button data-act="nloe" data-id="${esc(n.id)}">Verwerfen</button></div>` : n.fx ? (w == 'ja' ? `<button data-act="nw" data-id="${esc(n.id)}" data-v="nein">Wieder ausschalten</button>` : `<div class="row"><button class="p" data-act="nw" data-id="${esc(n.id)}" data-v="ja">Ja, Plan anpassen</button>${w ? '' : `<button data-act="nw" data-id="${esc(n.id)}" data-v="nein">Nein danke</button>`}</div>`) : w ? '' : `<button data-act="nw" data-id="${esc(n.id)}" data-v="ja">Verstanden</button>`}${Array.isArray(n.q) && /^https?:/.test(n.q[1]) ? `<a href="${esc(n.q[1])}" target="_blank" rel="noopener">${esc(n.q[0] || 'Quelle')}</a>` : ''}${klein && nNeu().length > 1 ? `<button class="txt" data-sh="neues">Alle ${nNeu().length} neuen ansehen</button>` : ''}</section>`;
  };
SH.neues = () =>
  `<h2>Neues zum Training</h2><p>Dein Plan ändert sich nur, wenn du Ja sagst. Du kannst alles wieder ausschalten.</p>${
    isOwn()
      ? NEWS()
          .filter(n => n.st == 'entwurf')
          .map(n => nCard(n))
          .join('')
      : ''
  }${nLive()
    .filter(n => nMust(n) || nWahl(n))
    .map(n => nCard(n))
    .join('')}`;
const ho5 = V.home;
V.home = () => {
  const n = (isOwn() ? NEWS().filter(n => n.st == 'entwurf') : [])[0] || (S.onb || S.start ? nNeu()[0] : null),
    l = nNeu().length;
  return hPlatz(
    ho5(),
    'neues',
    n
      ? hZeile(
          `<i>${ic('bolt')}</i>`,
          esc(n.t),
          n.st == 'entwurf' ? 'Entwurf, nur für dich sichtbar' : `Neu für dein Training${l > 1 ? `, ${l} Vorschläge` : ''}`,
          'data-sh="neues"',
        )
      : '',
  );
};
TILES.splice(2, 0, ['s:neues', 'bolt', 'Neues zum Training']);

// ---------- Ziele-Sammlung: [Gruppe, Name, Einheit, Ziel, Üben je Woche, Wochen, Stufe 1-3, Text] oder [..., {end}]
const zE = (sport, km) => ({ sport, km }),
  ZI = [
    ['Körperkunst', 'Muscle-up', 'Stück', 1, 3, 20, 2, 'Über die Stange in einem Zug.'],
    ['Körperkunst', 'Freier Handstand', 'Sekunden', 30, 4, 24, 2, 'Ohne Wand, mitten im Raum.'],
    ['Körperkunst', 'Menschliche Flagge', 'Sekunden', 5, 3, 36, 3, 'Waagerecht an der Stange.'],
    ['Körperkunst', 'Front Lever', 'Sekunden', 5, 3, 40, 3, 'Waagerecht hängen, Bauch nach oben.'],
    ['Körperkunst', 'Pistol Squats je Bein', 'Stück', 10, 3, 16, 2, 'Kniebeugen auf einem Bein.'],
    ['Körperkunst', 'Spagat, Abstand zum Boden', 'cm', 0, 5, 30, 1, 'Trag ein, wie viele cm dir heute fehlen.', { start: 40 }],
    ['Kraft', '100 Liegestütze am Stück', 'Stück', 100, 4, 20, 2, 'Sauber, ohne Absetzen.'],
    ['Kraft', '20 Klimmzüge am Stück', 'Stück', 20, 3, 24, 2, 'Voll ausgehängt, ohne Schwung.'],
    ['Kraft', '2 Minuten an der Stange hängen', 'Sekunden', 120, 4, 14, 1, 'Griffkraft, die man überall merkt.'],
    ['Kraft', '450er-Club', 'kg gesamt', 450, 0, 52, 3, 'Kniebeuge, Bankdrücken und Kreuzheben zusammen.'],
    ['Ausdauer extrem', 'Erster Marathon', '', 0, 0, 24, 2, '42,195 km, einfach ankommen.', zE('run', 42.195)],
    ['Ausdauer extrem', 'Ultralauf 50 km', '', 0, 0, 36, 3, 'Weiter als ein Marathon, dafür langsamer.', zE('run', 50)],
    [
      'Ausdauer extrem',
      'Von Schweinfurt nach Würzburg laufen',
      '',
      0,
      0,
      30,
      3,
      'Etwa 45 km zu Fuß, Stadt zu Stadt.',
      zE('run', 45),
    ],
    ['Ausdauer extrem', '200 km Rad an einem Tag', '', 0, 0, 24, 2, 'Sonnenaufgang bis Sonnenuntergang.', zE('bike', 200)],
    ['Ausdauer extrem', '5 km Schwimmen', '', 0, 0, 26, 2, '200 Bahnen im 25-m-Becken.', zE('swim', 5)],
    [
      'Ausdauer extrem',
      'Halber Ironman',
      '',
      0,
      0,
      36,
      3,
      '1,9 km schwimmen, 90 km Rad, 21,1 km laufen.',
      { tri: [1.9, 90, 21.0975] },
    ],
    ['Ausdauer extrem', 'Ironman-Distanz', '', 0, 0, 52, 3, '3,8 km, 180 km und ein Marathon.', { tri: [3.8, 180, 42.195] }],
    ['Ausdauer extrem', 'Backyard Ultra', 'Runden', 10, 0, 36, 3, 'Jede Stunde 6,7 km, bis nichts mehr geht.'],
    ['Ausdauer extrem', 'Viertel-Everest', 'Höhenmeter', 2212, 1, 30, 2, '2.212 Höhenmeter an einem Tag, immer derselbe Berg.'],
    [
      'Speed',
      '5 km unter 20 Minuten',
      '',
      0,
      0,
      26,
      3,
      'Die Schallmauer für Hobbyläufer.',
      { sport: 'run', km: 5, target: 1200 },
    ],
    ['Speed', '10 km unter 45 Minuten', '', 0, 0, 26, 2, '4:30 pro Kilometer.', { sport: 'run', km: 10, target: 2700 }],
    ['Speed', '100 m unter 13 Sekunden', 'Sekunden', 13, 2, 20, 2, 'Auf der Bahn, mit Startkommando.', { start: 15 }],
    ['Speed', 'Dunken', 'cm über Ring', 15, 2, 40, 3, 'Trag ein, wie hoch du heute kommst.'],
    ['Hybrid', '5 km unter 25 und 100 kg Bankdrücken am selben Tag', 'Teile', 2, 0, 30, 3, 'Schnell und stark, ohne Ausrede.'],
    ['Hybrid', 'Marathon und 180 kg Kreuzheben in einem Jahr', 'Teile', 2, 0, 52, 3, 'Zwei Welten in einem Körper.'],
    ['Hybrid', 'Hyrox ins Ziel bringen', 'Wettkampf', 1, 0, 20, 2, '8 km laufen und 8 Stationen dazwischen.'],
    ['Entdecker', 'Jede Straße deiner Stadt laufen', 'Straßen', 200, 2, 52, 1, 'Nach jedem Lauf ein Stück Karte mehr.'],
    ['Entdecker', '12 Gipfel in 12 Monaten', 'Gipfel', 12, 0, 52, 1, 'Jeden Monat einer, egal wie hoch.'],
    ['Entdecker', 'Über die Alpen zu Fuß', 'Etappen', 7, 1, 36, 2, 'Eine Woche von Hütte zu Hütte.'],
    ['Skills', 'Doppelte Seilsprünge am Stück', 'Stück', 50, 4, 14, 1, 'Das Seil geht zweimal durch.'],
    ['Skills', 'Erste 7a klettern', 'Routen', 1, 3, 52, 3, 'Der Grad, über den alle reden.'],
  ];
const ZG = ['Alles', ...new Set(ZI.map(z => z[0]))],
  stT = ['', 'Für alle', 'Fortgeschritten', 'Hart'];
SH.ideen = () => {
  const g = ext.zg || 'Alles',
    l = ZI.map((z, i) => [z, i]).filter(([z]) => g == 'Alles' || z[0] == g);
  return `<h2>${ZI.length} besondere Ziele</h2><div class="seg">${ZG.map(x => `<button data-act="zg" data-v="${esc(x)}" aria-pressed="${g == x}">${esc(x)}</button>`).join('')}</div><button data-act="zrand">Überrasch mich</button>${l.map(([z, i]) => `<button class="pick" data-sh="idee" data-id="${i}"><b>${esc(z[1])}</b><span>${esc(z[7])}</span><span class="chip">${stT[z[6]]}, etwa ${z[5]} Wochen</span></button>`).join('')}`;
};
SH.idee = d => {
  const z = ZI[+d.id];
  if (!z) return '';
  const e = z[8] || {},
    own1 = !e.sport && !e.tri,
    hat = S.goals.some(g => g.name == z[1]);
  return `<h2>${esc(z[1])}</h2><p>${esc(z[7])}</p>${z[6] > S.sp.lvl ? '<div class="note"><p>Das liegt über deinem Stand. Gib dir mehr Zeit und steigere dich langsam.</p></div>' : ''}<div class="g2">${own1 ? fld(`Stand heute${z[2] ? ' (' + esc(z[2]) + ')' : ''}`, 'zi-s', `inputmode="decimal" value="${e.start ?? 0}"`) + fld('Dein Ziel', 'zi-z', `inputmode="decimal" value="${z[3]}"`) + fld('Üben pro Woche', 'zi-n', `inputmode="numeric" value="${z[4] || 0}"`) : ''}${fld('Bis wann', 'zi-d', `type="date" min="${add(today(), 7)}" value="${add(today(), z[5] * 7)}"`)}</div>${hat ? '<p class="mut">Dieses Ziel hast du schon.</p>' : ''}<button class="p" data-act="znimm" data-id="${d.id}">Das nehme ich</button><button data-sh="ideen">Andere ansehen</button>`;
};
const goal0 = SH.goal;
SH.goal = d => {
  const h = goal0(d),
    i = h.indexOf('</h2>') + 5;
  return (
    h.slice(0, i) +
    `<button class="pick zid" data-sh="ideen"><b>${ZI.length} besondere Ideen</b><span>Muscle-up, Ultralauf, jede Straße deiner Stadt</span></button>` +
    h.slice(i)
  );
};
Object.assign(A, {
  tagz(b) {
    ext.sel = b.dataset.k;
    ext.month = ext.sel.slice(0, 7);
    same();
    $('tagz')?.scrollIntoView({ behavior: 'smooth' });
  },
  zg(b) {
    ext.zg = b.dataset.v;
    openS('ideen');
  },
  zrand() {
    openS('idee', { id: Math.floor(Math.random() * ZI.length) });
  },
  znimm(b) {
    const z = ZI[+b.dataset.id],
      e = z[8] || {},
      date = G('zi-d'),
      n = Math.round(num(G('zi-n'))),
      B = { date, prio: 2, d0: today() };
    if (!date || date <= today()) return say('Wähle ein Datum in der Zukunft.');
    if (e.tri)
      S.goals = [
        ...S.goals,
        ...['swim', 'bike', 'run'].map((s, i) => ({
          id: 'g' + uid() + i,
          k: 'end',
          sport: s,
          km: e.tri[i],
          target: 0,
          start: 0,
          v2: 1,
          ...B,
        })),
      ];
    else if (e.sport)
      S.goals = [
        ...S.goals,
        { id: 'g' + uid(), k: 'end', sport: e.sport, km: e.km, target: e.target || 0, start: 0, v2: 1, ...B },
      ];
    else {
      const s = num(G('zi-s')),
        t = num(G('zi-z'));
      if (s == t) return say('Stand und Ziel sind gleich. Trag ein anderes Ziel ein.');
      if (n < 0 || n > 7) return say('Üben geht 0 bis 7 Mal pro Woche.');
      S.goals = [
        ...S.goals,
        { id: 'g' + uid(), k: 'own', name: z[1], unit: z[2], start: s, target: t, n, h: [[today(), s]], ...B },
      ];
    }
    if (saveS()) {
      closeS();
      same();
      say('Ziel gesetzt: ' + z[1] + '.');
    }
  },
  nw(b) {
    S.nf = { ...S.nf, [b.dataset.id]: { w: b.dataset.v, at: today(), fx: NEWS().find(n => n.id == b.dataset.id)?.fx || null } };
    if (!saveS()) return;
    bump();
    const k = sheet?.k,
      o = $('sheet').open;
    same();
    if (o && k == 'neues') openS('neues');
    say(b.dataset.v == 'ja' ? 'Übernommen. Dein Plan ist angepasst.' : 'Alles bleibt, wie es war.');
  },
  nfrei(b) {
    const x = clean(COM.news[b.dataset.id] || {});
    delete x.st;
    if (cput('news', b.dataset.id, x)) {
      same();
      if ($('sheet').open) openS('neues');
      say('Alle sehen den Vorschlag jetzt.');
    }
  },
  nloe(b) {
    if (!sure(b)) return;
    cdel('news', b.dataset.id);
    same();
    if ($('sheet').open) openS('neues');
  },
  zplan(b) {
    const d = b.dataset.d,
      x = mehrO(d).o.find(o => o.id == b.dataset.id);
    if (!x) return;
    const id = 'z' + uid(),
      l = S.zus?.[d] || [];
    if (l.length >= 3) return say('Mehr als drei zusätzliche Einheiten am Tag sind nicht sinnvoll.');
    S.zus = {
      ...Object.fromEntries(Object.entries(S.zus || {}).filter(([k]) => k >= add(today(), -14))),
      [d]: [...l, { id, type: x.type, sport: x.sp, title: x.t, est: x.min }],
    };
    if (saveS()) {
      bump();
      closeS();
      same();
      say(x.t + ' ist eingeplant.');
    }
  },
  zweg(b) {
    const [d, z] = b.dataset.k.split('#');
    S.zus = { ...S.zus, [d]: (S.zus?.[d] || []).filter(x => x.id != z) };
    if (saveS()) {
      bump();
      closeS();
      same();
      say('Aus dem Plan genommen.');
    }
  },
});
document.addEventListener('input', e => {
  const d = e.target.dataset.avx;
  if (!d) return;
  const [i, j, f] = d.split(','),
    k = avK(),
    a = S[k][i],
    x = clean(a.x || []);
  if (!x[j]) return;
  x[j][f] = f == 'min' ? +e.target.value : e.target.value;
  S[k] = { ...S[k], [i]: { ...a, x } };
  bump();
});
// Die Zeile des Tages zeigt Änderungen sofort
document.addEventListener('input', e => {
  const i = (e.target.dataset.av || e.target.dataset.avx || '').split(',')[0],
    z = i && $('zz-' + i);
  if (z) z.innerHTML = zZeile(S[avK()][i]);
});
