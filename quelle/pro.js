// athletesplace Pro: Marke, Grafiken, Home, Plan, Profil, Statistik, Essen, Einrichtung. Ergänzt V, SH und A aus app.js.
Object.assign(P, {
  week: 'M4 5h16v16H4zM4 10h16M8 14h3M13 14h3M8 17h3',
  cart: 'M3 4h3l3 11h9l3-8H7M10 20a1 1 0 1 0 0-1M17 20a1 1 0 1 0 0-1',
  bolt: 'M13 2L5 13h6l-1 9 8-12h-6z',
});
const FIELD = { gym: 'var(--cob)', run: 'var(--red)', bike: 'var(--red)', other: 'var(--mint)' },
  LC = ['var(--red)', '#ecece6', '#ffd23c', '#39b8f0', '#5fd27a', '#ff8a3c', '#b58cff', '#8b9593'];
const exSel = (l, id, a = '') =>
  `<label for="${id}">${l}<select id="${id}" ${a}><option value="">Auswählen</option>${Object.entries(MU)
    .map(
      ([m, n]) =>
        `<optgroup label="${n}">${Object.values(XD)
          .filter(x => x.a[0] == m)
          .map(x => `<option value="${x.id}">${x.n}</option>`)
          .join('')}</optgroup>`,
    )
    .join('')}</select></label>`;

// ---------- Logo: ein „a“ aus Laufbahn-Oval und Zielgerade
const LG =
    'M306 0 0 700H141L414 67H333L609 700H739L434 0ZM1106 700V110H874V0H1467V110H1235V700ZM2199 700V0H2329V700ZM1707 700V0H1837V700ZM1826 400V289H2209V400ZM2584 700V0H2713V590H3079V700ZM3319 700V0H3830V109H3448V591H3844V700ZM3438 398V291H3787V398ZM4316 700V110H4084V0H4677V110H4445V700ZM4917 700V0H5428V109H5047V591H5442V700ZM5037 398V291H5385V398ZM5973 710Q5891 710 5816 686Q5741 663 5697 626L5742 525Q5785 558 5847 580Q5908 602 5973 602Q6028 602 6062 590Q6096 578 6112 558Q6128 537 6128 511Q6128 479 6105 460Q6082 440 6046 429Q6009 417 5965 407Q5920 397 5876 384Q5831 370 5794 348Q5758 327 5735 291Q5712 255 5712 199Q5712 142 5743 95Q5773 47 5836 19Q5898 -10 5994 -10Q6057 -10 6119 6Q6181 22 6227 52L6186 153Q6139 125 6089 111Q6040 98 5993 98Q5940 98 5906 111Q5872 124 5856 145Q5841 166 5841 193Q5841 225 5863 244Q5886 264 5923 275Q5960 286 6004 296Q6049 307 6093 320Q6138 333 6174 354Q6211 375 6234 411Q6256 447 6256 502Q6256 558 6226 605Q6195 653 6132 681Q6069 710 5973 710Z',
  LP =
    'M6776 700V0H7064Q7157 0 7223 30Q7290 60 7326 116Q7362 172 7362 249Q7362 326 7326 382Q7290 438 7223 468Q7157 498 7064 498H6848L6906 437V700ZM6906 451 6848 388H7058Q7144 388 7188 351Q7231 315 7231 249Q7231 182 7188 146Q7144 110 7058 110H6848L6906 46ZM7617 700V0H7747V590H8112V700ZM8578 0 8272 700H8413L8686 67H8605L8882 700H9011L8706 0ZM9595 710Q9515 710 9446 683Q9378 657 9328 608Q9277 560 9249 494Q9221 428 9221 350Q9221 272 9249 206Q9277 140 9328 92Q9379 43 9447 17Q9516 -10 9596 -10Q9682 -10 9753 20Q9824 49 9873 107L9789 186Q9751 145 9704 124Q9657 104 9602 104Q9548 104 9502 122Q9456 140 9423 173Q9389 206 9370 251Q9352 296 9352 350Q9352 404 9370 449Q9389 494 9423 527Q9456 560 9502 578Q9548 596 9602 596Q9657 596 9704 576Q9751 555 9789 513L9873 593Q9824 650 9753 680Q9682 710 9595 710ZM10128 700V0H10638V109H10257V591H10652V700ZM10247 398V291H10596V398Z';
const mark = (c = 'currentColor', h = 'var(--red)') =>
  `<svg viewBox="-16 -16 10684 732" role="img" aria-label="Athletes Place"><path fill="${c}" d="${LG}"/><path fill="${h}" d="${LP}"/></svg>`;
// Punkt und Pfad auf einem Stadionoval, Start unten rechts, gegen den Uhrzeigersinn
const stad = (x, y, w, h) => {
  const r = h / 2,
    a = x + r,
    b = x + w - r;
  return `M${b} ${y + h}A${r} ${r} 0 0 0 ${b} ${y}L${a} ${y}A${r} ${r} 0 0 0 ${a} ${y + h}Z`;
};
function stadP(x, y, w, h, t) {
  const r = h / 2,
    s = w - h,
    c = Math.PI * r,
    L = 2 * (s + c),
    b = x + w - r,
    a = x + r;
  let d = (((t % 1) + 1) % 1) * L;
  if (d <= c) {
    const f = Math.PI / 2 - d / r;
    return [b + Math.cos(f) * r, y + r + Math.sin(f) * r];
  }
  d -= c;
  if (d <= s) return [b - d, y];
  d -= s;
  if (d <= c) {
    const f = -Math.PI / 2 - d / r;
    return [a + Math.cos(f) * r, y + r + Math.sin(f) * r];
  }
  d -= c;
  return [a + d, y + h];
}
function lanes(gs) {
  const n = Math.min(8, Math.max(3, gs.length)),
    pt = n > 5 ? 10 : n > 4 ? 12 : n > 3 ? 14 : 16,
    sw = pt - 3,
    W0 = 360,
    H0 = 244,
    inn = H0 - 16 - 2 * n * pt,
    fs = Math.min(60, inn * 0.5),
    o = [];
  for (let i = 0; i < n; i++) {
    const k = n - 1 - i,
      x = 8 + k * pt,
      y = 8 + k * pt,
      w = W0 - 16 - 2 * k * pt,
      h = H0 - 16 - 2 * k * pt,
      g = gs[i],
      d = stad(x, y, w, h),
      p = g ? prog(g) : 0,
      [px, py] = stadP(x, y, w, h, Math.min(0.999, p));
    o.push(
      `<path d="${d}" fill="none" stroke="${g ? '#262a2a' : '#191c1c'}" stroke-width="${sw}"/>${g && p > 0.004 ? `<path class="pr" d="${d}" pathLength="100" fill="none" stroke="${LC[i]}" stroke-width="${sw}" stroke-linecap="butt" stroke-dasharray="${p * 100} 100"/>` : ''}${g ? `<circle cx="${px}" cy="${py}" r="${sw / 2 + 2.5}" fill="${LC[i]}" stroke="#0a0b0b" stroke-width="3"/>` : ''}`,
    );
  }
  const nx = S.goals
      .filter(g => !['hab', 'mus'].includes(g.k) && g.date >= today())
      .sort((a, b) => (a.date < b.date ? -1 : 1))[0],
    lx = W0 - 8 - (H0 - 16) / 2,
    num1 = nx ? String(diff(today(), nx.date)).replace(/^0$/, 'Heute') : '';
  return `<svg class="track" viewBox="0 0 ${W0} ${H0}" role="img" aria-label="${gs.length} Ziele als Laufbahnen">${o.join('')}<path d="M${lx} ${H0 - 8 - n * pt + sw / 2 + 1}V${H0 - 4}" stroke="#ecece6" stroke-width="3"/>${nx ? `<text x="180" y="${H0 / 2 + fs * 0.28}" text-anchor="middle" font-size="${fs}">${num1}</text><text x="180" y="${H0 / 2 + fs * 0.28 + 19}" text-anchor="middle" font-size="14" style="font-family:Archivo,sans-serif;font-weight:700;fill:var(--mut)">${num1 == 'Heute' ? 'ist dein Tag' : num1 == '1' ? 'Tag bis zum Ziel' : 'Tage bis zum Ziel'}</text>` : `<text x="180" y="131" text-anchor="middle" font-size="24">Bahn frei</text>`}</svg>`;
}
const lane = (g, i) =>
  `<button class="ln" data-sh="gview" data-id="${g.id}"><span class="no" style="background:${LC[i % 8]}">${i + 1}</span><span><b>${esc(gname(g))}</b><span class="mut">${esc(real(g))}</span></span><span class="pc">${Math.round(prog(g) * 100)}%</span></button>`;
const tagL0 = k => dt(k).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
// Abgelaufene Ziele stehen hinten
const gsort = () =>
  [...S.goals].sort(
    (a, b) => (a.date < today()) - (b.date < today()) || (a.prio || 2) - (b.prio || 2) || (a.date < b.date ? -1 : 1),
  );

// ---------- Bild zur Einheit
function plates(kg) {
  let r = Math.max(0, (kg - 20) / 2);
  const o = [];
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25])
    while (r >= p - 1e-6 && o.length < 8) {
      o.push(p);
      r -= p;
    }
  return o;
}
const PC = {
  25: ['#e0301e', 104, 18],
  20: ['#2b56e8', 104, 16],
  15: ['#f2c21a', 92, 14],
  10: ['#1f9a55', 80, 13],
  5: ['#fff', 58, 11],
  2.5: ['#3a3f3f', 44, 9],
  1.25: ['#b9a9a4', 36, 8],
};
function art(s) {
  const e = s.ex?.[0],
    k = e?.kg;
  if (s.type == 'gym') {
    const p = e && XD[e.id]?.q.includes('lh') && k >= 20 ? plates(k) : [20, 10, 5];
    let g = '',
      x = 252;
    for (const v of p) {
      const [c, h, w] = PC[v],
        q = z =>
          `<rect x="${z}" y="${60 - h / 2}" width="${w}" height="${h}" rx="3.500" fill="${c}"/><rect x="${z + w * 0.62}" y="${60 - h / 2}" width="${w * 0.38}" height="${h}" rx="3" fill="#0003"/><rect x="${z + 1.5}" y="${63 - h / 2}" width="2" height="${h - 6}" rx="1" fill="#fff6"/>`;
      g += q(x) + q(400 - x - w);
      x += w + 2;
    }
    return `<svg class="art" viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect x="-200" y="55" width="800" height="10" fill="#c9cdca"/><rect x="-200" y="56.500" width="800" height="2.500" fill="#fff5"/><rect x="240" y="44" width="11" height="32" rx="2" fill="#c9cdca"/><rect x="149" y="44" width="11" height="32" rx="2" fill="#c9cdca"/>${g}</svg>`;
  }
  const b = s.seg || [[1, 45]],
    t = b.reduce((a, x) => a + x[0], 0);
  let x = 0;
  return `<svg class="art" viewBox="0 0 400 112" preserveAspectRatio="none" aria-hidden="true">${b
    .map(v => {
      const w = (v[0] / t) * 400,
        h = v[1] * 1.1,
        o = `<path d="M${x + 1} 112V${112 - h}H${x + Math.max(3, w - 1)}V112Z" fill="${v[1] > 60 ? 'var(--red)' : '#ecece6'}" opacity="${v[1] > 60 ? 1 : 0.4}"/>`;
      x += w;
      return o;
    })
    .join('')}</svg>`;
}
const meta = s =>
  s.type == 'gym' && s.ex?.length
    ? [
        [s.ex.length, s.ex.length == 1 ? 'Übung' : 'Übungen'],
        [s.ex.reduce((a, e) => a + e.sets, 0), 'Sätze'],
        [s.est + ' Min.', 'geplant'],
      ]
    : s.km
      ? [
          [de(s.km) + ' km', 'Strecke'],
          ...(s.paceT ? [[s.paceT, s.hard && !s.race && !s.title.startsWith('Lang') ? 'im schnellen Teil' : 'Tempo']] : []),
          [hms(s.est * 60).replace(/:00$/, s.est < 60 ? ' Min.' : ' Std.'), s.race ? 'erwartet' : 'geplant'],
        ]
      : [[s.est + ' Min.', s.fix ? 'fester Termin' : 'geplant']];
// Zahl des Tages, die auf den Boden gemalt wird
const gnum = s =>
  s.km ? de(s.km) : s.type == 'gym' && s.ex?.[0]?.kg ? de(s.ex[0].kg) : s.ex?.length ? String(s.ex.length) : String(s.est);
const slide = s =>
  `<div class="slide gl" data-k="${s.orig}" data-d="${s.date}"><span>Zum Start ziehen</span><i>${ic('next')}</i><input type="range" min="0" max="100" value="0" aria-label="${esc(s.title)} starten, nach rechts ziehen"></div>`;
const hero = (s, i) =>
    `<section class="hero ${cls(s)}" aria-label="${esc(s.title)}">${gr(fSp(s), gnum(s), '', i)}<div class="hd"><b>${s.date == today() ? 'Heute' : nice(s.date)}${s.time ? ', ' + esc(s.time) + ' Uhr' : ''}</b><button class="ico ghost wb" data-sh="bild" data-id="${esc(fSp(s))}" aria-label="Bild wechseln">${ic('cam')}</button><button class="ico ghost" data-sh="ses" data-k="${s.orig}" data-d="${s.date}" aria-label="Einzelheiten und Verschieben">${ic('set')}</button></div><div class="sp"></div><h2 class="${s.title.length > 11 ? 'l' : ''}" lang="de">${esc(s.title)}</h2>${s.text && !s.fix ? `<p>${esc(s.text)}</p>` : ''}${s.seg?.length > 1 ? art(s) : ''}<div class="k">${meta(
      s,
    )
      .map(m => `<div><b>${m[0]}</b><span>${m[1]}</span></div>`)
      .join(
        '',
      )}</div>${s.warn ? `<p class="warn">${esc(s.warn)}</p>` : ''}${s.pnote ? `<p>${esc(s.pnote)}</p>` : ''}${s.eased ? '<p>Leichter, weil du heute müde bist.</p>' : ''}${s.extra ? `<p>Danach 10 Minuten: ${s.extra.map(esc).join(', ')}</p>` : ''}${s.fix ? `<button class="go" data-act="start" data-k="${s.orig}" data-d="${s.date}">Eintragen<i>${ic('next')}</i></button>` : slide(s)}</section>`,
  heroes = l => (l.length > 1 ? `<div class="duo">${l.map(hero).join('')}</div>` : l.map(hero).join(''));
const sesRow = s =>
  `<div class="it"><span class="chip ${cls(s)}">${s.date == today() ? 'Heute' : nice(s.date).replace(/ \S+$/, '')}</span><div><b>${esc(s.title)}</b><span class="mut">${s.time && planned(s.date).length > 1 ? esc(s.time) + ' Uhr, ' : ''}${meta(
    s,
  )
    .map(m => (typeof m[0] == 'string' ? m[0] : m.join(' ')))
    .join(
      ', ',
    )}</span></div><button class="ico" data-sh="ses" data-k="${s.orig}" data-d="${s.date}" aria-label="${esc(s.title)} öffnen">${ic('next')}</button></div>`;

// ---------- Startnummer mit Folie
const met = (a, b, c) => `linear-gradient(115deg,${a},${b} 18%,${c} 34%,${a} 50%,${b} 66%,${c} 82%,${a})`,
  tier = t =>
    t < 20
      ? ['Kreide', met('#ecece6', '#ffffff', '#d5d6cf')]
      : t < 40
        ? ['Bronze', met('#d98f5e', '#f7c9a0', '#b56a3c')]
        : t < 60
          ? ['Silber', met('#c3ccd6', '#f8fbff', '#98a4b3')]
          : t < 80
            ? ['Gold', met('#f0b93a', '#fff0b3', '#d18f1a')]
            : ['Leopard', 'var(--leo)'];
const bibN = () => String(1000 + [...String(me() + (S.nick || ''))].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9000, 17));
function radar(v) {
  const c = [190, 136],
    R = 88,
    p = (i, r) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 3;
      return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
    },
    poly = f =>
      v
        .map((x, i) =>
          p(i, f(x))
            .map(n => n.toFixed(1))
            .join(' '),
        )
        .join('L');
  return `<svg class="radar" viewBox="0 0 380 276" role="img" aria-label="${v.map(x => x.join(' ')).join(', ')}"><defs><linearGradient id="fo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--red)"/><stop offset="1" stop-color="#ff8fab"/></linearGradient></defs>${[0.25, 0.5, 0.75, 1].map(k => `<path d="M${poly(() => R * k)}Z" fill="none" stroke="var(--line)" stroke-width="2"/>`).join('')}<path d="M${poly(x => Math.max(4, (R * x[1]) / 100))}Z" fill="url(#fo)" fill-opacity=".85"/>${v
    .map((x, i) => {
      const [a, b] = p(i, R + 16);
      return `<text x="${a}" y="${b + (i == 0 ? -8 : i == 3 ? 14 : 0)}" text-anchor="${i == 0 || i == 3 ? 'middle' : i < 3 ? 'start' : 'end'}">${x[0]} ${x[1]}</text>`;
    })
    .join('')}</svg>`;
}
document.addEventListener('pointermove', e => {
  const b = e.target.closest?.('[data-bib]');
  if (!b) return;
  const r = b.getBoundingClientRect(),
    x = (e.clientX - r.left) / r.width,
    y = (e.clientY - r.top) / r.height;
  b.style.setProperty('--ry', (x - 0.5) * 16 + 'deg');
  b.style.setProperty('--rx', (0.5 - y) * 12 + 'deg');
  b.style.setProperty('--x', x * 100 + '%');
});
document.addEventListener('pointerout', e => {
  const b = e.target.closest?.('[data-bib]');
  if (b && !b.contains(e.relatedTarget)) {
    b.style.setProperty('--ry', '0deg');
    b.style.setProperty('--rx', '0deg');
  }
});

// ---------- Muskelkarte (vorn und hinten)
const el = (m, x, y, a, b, r = 0) => [m, `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${r} ${x} ${y})"/>`],
  pa = (m, d) => [m, `<path d="${d}"/>`],
  mir = s =>
    s.flatMap(([m, h]) => [
      [m, h],
      [m, `<g transform="matrix(-1 0 0 1 100 0)">${h}</g>`],
    ]);
const FRONT = [
    ...mir([
      pa('br', 'M49 44C40 41 31 44 29 52C31 62 42 64 49 60Z'),
      el('sh', 24.5, 48, 7.5, 8.5, 18),
      el('bi', 21, 68, 5.2, 12, 8),
      el('', 16, 94, 4.3, 14, 8),
      pa('ru', 'M49 63H40C38 72 38 84 41 98L49 104Z'),
      pa('qu', 'M48 110C40 104 32 108 31 122C30 138 34 154 40 158C47 156 49 136 48 110Z'),
      el('wa', 38.5, 184, 5.5, 17, 2),
      el('', 37, 211, 5, 4),
    ]),
  ],
  BACK = [
    ...mir([
      pa('rü', 'M49 34C42 37 34 40 31 46C31 62 37 80 49 92Z'),
      el('sh', 24.5, 48, 7.5, 8.5, 18),
      el('tr', 20.5, 68, 5.4, 12.5, 8),
      el('', 16, 94, 4.3, 14, 8),
      pa('rü', 'M49 94L41 84C40 92 40 98 42 102L49 104Z'),
      el('gl', 39.5, 115, 10, 11),
      pa('ha', 'M48 128C41 126 33 126 32 132C32 146 35 158 40 162C47 160 49 144 48 128Z'),
      el('wa', 38, 183, 6.5, 16, 2),
      el('', 37, 211, 5, 4),
    ]),
  ];
function body(v) {
  const T = musT(),
    f = m => {
      if (!m) return '#232727';
      const x = Math.min(1, (v[m] || 0) / T);
      return x <= 0 ? '#2d3232' : `color-mix(in oklab,var(--red) ${Math.round(25 + x * 75)}%,#2d3232)`;
    },
    fig = a =>
      `<circle cx="50" cy="17" r="10" fill="#232727"/><rect x="45" y="25" width="10" height="12" rx="4" fill="#232727"/>${a.map(([m, h]) => `<g fill="${f(m)}">${h}</g>`).join('')}`;
  return `<svg viewBox="0 0 220 222" style="width:100%;max-height:340px" role="img" aria-label="Sätze pro Muskel diese Woche"><g>${fig(FRONT)}</g><g transform="translate(120 0)">${fig(BACK)}</g></svg>`;
}

// ---------- Diagramme
const loadCh = () => {
  const w = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(i => {
      const m = add(mon(today()), -7 * i),
        z = add(m, 6),
        a = { gym: 0, run: 0, other: 0 };
      for (const x of W)
        if (x.date >= m && x.date <= z)
          a[x.type == 'gym' ? 'gym' : spKey(x) == 'run' || x.type == 'bike' ? 'run' : 'other'] += loadOf(x);
      return { m, a, t: a.gym + a.run + a.other };
    }),
    mx = Math.max(1, ...w.map(x => x.t)),
    s = 36;
  const tx = x => `Woche ab ${dt(x.m).getDate()}.${dt(x.m).getMonth() + 1}.: ${de(x.t, 0)} Punkte`;
  return `<p class="scv">${tx(w[9])}</p><svg class="scr" data-t="${esc(JSON.stringify(w.map(tx)))}" viewBox="0 0 360 196" style="width:100%" role="img" aria-label="Belastung der letzten zehn Wochen">${w
    .map((x, i) => {
      let y = 168,
        o = '<g>';
      for (const k of ['run', 'gym', 'other']) {
        const h = (x.a[k] / mx) * 150;
        if (h > 0.5) {
          y -= h;
          o += `<rect x="${i * s + 4}" y="${y}" width="${s - 8}" height="${Math.max(1, h - 2)}" rx="3" fill="${FIELD[k]}"/>`;
        }
      }
      return (
        (o != '<g>' ? o : `<g><rect x="${i * s + 4}" y="164" width="${s - 8}" height="4" rx="2" fill="var(--soft)"/>`) +
        `<text x="${i * s + s / 2}" y="188" text-anchor="middle" font-size="12.500" fill="${i == 9 ? 'var(--ink)' : 'var(--mut)'}">${i % 2 ? `${dt(x.m).getDate()}.${dt(x.m).getMonth() + 1}.` : ''}</text></g>`
      );
    })
    .join(
      '',
    )}</svg><div class="row mut"><span class="dots"><i class="run"></i></span>Ausdauer<span class="dots"><i class="gym"></i></span>Kraft<span class="dots"><i></i></span>Anderes</div>`;
};
// Das Jahr als eine Stadionrunde: 53 Wochen, je heller, desto mehr Zeit
function yearT() {
  const y = dt(today()).getFullYear(),
    j = y + '-01-01',
    m0 = mon(j),
    h = Array(53).fill(0);
  for (const w of W)
    if (w.date >= j && w.date <= y + '-12-31') {
      const i = Math.floor(diff(m0, w.date) / 7);
      if (i >= 0 && i < 53) h[i] += (w.sec || 0) / 3600;
    }
  const mx = Math.max(2, ...h),
    nw = Math.floor(diff(m0, today()) / 7),
    d = stad(20, 20, 320, 172),
    [x, yy] = stadP(20, 20, 320, 172, (nw + 0.5) / 53),
    su = h.reduce((a, b) => a + b, 0);
  return `<svg class="track" viewBox="0 0 360 212" role="img" aria-label="${de(su, 0)} Stunden Sport in ${y}">${h.map((v, i) => `<path d="${d}" pathLength="53" fill="none" stroke="${v ? `color-mix(in oklab,var(--red) ${Math.round(30 + (v / mx) * 70)}%,#2d3232)` : i <= nw ? '#262a2a' : '#191c1c'}" stroke-width="${v ? 16 + (v / mx) * 16 : 12}" stroke-dasharray=".82 52.180" stroke-dashoffset="${-i}"/>`).join('')}<circle cx="${x}" cy="${yy}" r="8" fill="#ecece6" stroke="#0a0b0b" stroke-width="3"/><text x="180" y="108" text-anchor="middle" font-size="46">${de(su, 0)} Std.</text><text x="180" y="134" text-anchor="middle" font-size="16" style="font-family:Archivo,sans-serif;font-weight:700;fill:var(--mut)">Sport in ${y}</text></svg>`;
}
function traj(g) {
  const lift = g.k == 'lift',
    s0 = startOf(g),
    up = g.target > s0,
    pts = track(g),
    d0 = g.d0 || S.start || today(),
    D = Math.max(7, diff(d0, g.date)),
    fv = v => (g.k == 'end' ? hms(v) : de(v) + (lift || g.k == 'bw' ? ' kg' : g.unit ? ' ' + g.unit : '')),
    all = [s0, g.target, ...pts.map(p => p[1])],
    a = Math.min(...all),
    z = Math.max(...all),
    X = k => 12 + 336 * Math.max(0, Math.min(1, diff(d0, k) / D)),
    Y = v => {
      const t = (v - a) / (z - a || 1);
      return 150 - (g.k == 'end' ? 1 - t : t) * 116;
    },
    n = X(today());
  return `<svg viewBox="0 0 360 184" style="width:100%" role="img" aria-label="Verlauf ${esc(gname(g))}"><path d="M${X(d0)} ${Y(s0)}L${X(g.date)} ${Y(g.target)}" stroke="var(--mut)" stroke-width="2.500" stroke-dasharray="2 7" stroke-linecap="round"/><path d="M${n} 20V158" stroke="var(--line)" stroke-width="2"/>${pts.length > 1 ? `<path d="M${pts.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L')}" fill="none" stroke="var(--red)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` : ''}${pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="5" fill="var(--red)"/>`).join('')}<circle cx="${X(g.date)}" cy="${Y(g.target)}" r="8" fill="#ffd23c"/><g font-size="13" font-weight="700" fill="var(--mut)"><text x="12" y="178">${fv(s0)}</text><text x="348" y="${Y(g.target) + (up || g.k == 'end' ? -14 : 24)}" text-anchor="end" fill="#ffd23c">${fv(g.target)}</text><text x="${Math.max(104, Math.min(330, n))}" y="178" text-anchor="middle">heute</text></g></svg>`;
}

// ---------- Formularbausteine
const tog = (o, on, act, x = '') =>
  `<div class="tog">${o.map(([k, n]) => `<button data-act="${act}" data-v="${esc(k)}" ${x} aria-pressed="${on.includes(k)}">${esc(n)}</button>`).join('')}</div>`;
const lvlF = () =>
  `<b>Wie erfahren bist du?</b><div class="tog">${[
    [1, 'Einstieg'],
    [2, 'Regelmäßig'],
    [3, 'Sehr erfahren'],
  ]
    .map(x => `<button data-act="lvl" data-v="${x[0]}" aria-pressed="${S.sp.lvl == x[0]}">${x[1]}</button>`)
    .join('')}</div>`;
const eqF = () =>
  `<b>Was steht dir zur Verfügung?</b><p class="mut">Übungen nur mit dem eigenen Körper gehen immer.</p>${tog(Object.entries(EQ), S.sp.eq, 'eq')}`;
const limF = () =>
  `<b>Was willst du schonen?</b><p class="mut">Übungen, die dort stark belasten, werden ersetzt.</p>${tog(Object.entries(LIM), S.sp.lim, 'lim')}<label class="sw" for="f-roll">Ich trainiere im Rollstuhl<input type="checkbox" id="f-roll" data-sp="roll" ${S.sp.roll ? 'checked' : ''}></label><label class="sw" for="f-arzt">Ruhiger Modus<input type="checkbox" id="f-arzt" data-sp="arzt" ${S.sp.arzt ? 'checked' : ''}></label><p class="mut">Für Schwangerschaft, Herzerkrankung, nach einer Operation oder wenn dich jemand medizinisch begleitet. Ohne Intervalle und schwere Gewichte. Kläre vorher, was erlaubt ist.</p>`;
const FAR = {
    run: [
      [0, 'Noch keine Angabe'],
      [3, 'Bis 5 km'],
      [5, '5 km'],
      [10, '10 km'],
      [21.1, 'Halbmarathon'],
      [42.2, 'Marathon oder mehr'],
    ],
    bike: [
      [0, 'Noch keine Angabe'],
      [15, 'Bis 20 km'],
      [20, '20 km'],
      [50, '50 km'],
      [100, '100 km'],
      [180, '180 km oder mehr'],
    ],
    swim: [
      [0, 'Noch keine Angabe'],
      [0.3, 'Bis 500 m'],
      [0.5, '500 m'],
      [1, '1 km'],
      [2, '2 km'],
      [3.8, '3,8 km oder mehr'],
    ],
  },
  farSel = (sp, id, a = '') =>
    sel(
      { run: 'Weitester Lauf bisher', bike: 'Weiteste Radtour bisher', swim: 'Weiteste Schwimmstrecke bisher' }[sp],
      id,
      FAR[sp],
      num(S.sp.far?.[sp]),
      a,
      a ? 'f2' : '',
    );
const farF = () => {
  const l = Object.keys(END).filter(k => S.goals.some(g => g.k == 'end' && g.sport == k) || S.sports.includes(END[k].n));
  return l.length ? `<div class="g2">${l.map(k => farSel(k, 'f-far-' + k, `data-far="${k}"`)).join('')}</div>` : '';
};
const foodF = () =>
  `<b>Allergien und Unverträglichkeiten</b>${tog(Object.entries(ALG), S.sp.alg, 'alg')}<b>Ernährung</b><div class="tog">${Object.entries(
    DIETS,
  )
    .map(x => `<button data-act="diet" data-v="${x[0]}" aria-pressed="${S.sp.diet == x[0]}">${x[1]}</button>`)
    .join('')}</div><label for="f-no">Das mag ich nicht<select id="f-no"><option value="">Lebensmittel auswählen</option>${opt(
    Object.keys(F).filter(f => !S.sp.no.includes(f)),
    '',
  )}</select></label>${S.sp.no.length ? `<div class="tog">${S.sp.no.map(f => `<button data-act="nofood" data-v="${esc(f)}" aria-pressed="true">${esc(f)} ${ic('x')}</button>`).join('')}</div>` : ''}<label class="sw" for="f-calm">Essen ohne Zahlen zeigen<input type="checkbox" id="f-calm" data-sp="calm" ${S.sp.calm ? 'checked' : ''}></label><p class="mut">Dann siehst du Ideen und Einkaufsliste, aber keine Kalorien.</p>`;
const bodyF = () => {
  const p = S.profile;
  return (
    sel(
      'Geschlecht',
      'b-sex',
      [
        ['m', 'Mann'],
        ['f', 'Frau'],
        ['d', 'Divers'],
      ],
      p.sex,
    ) +
    fld('Alter', 'b-age', `inputmode="numeric" value="${esc(p.age || '')}"`) +
    fld('Größe in cm', 'b-height', `inputmode="numeric" value="${esc(p.height || '')}"`) +
    fld('Gewicht in kg', 'b-weight', `inputmode="decimal" value="${esc(p.weight || '')}"`) +
    sel(
      'Alltag und Training',
      'b-act',
      [
        [1.4, 'Viel Sitzen, wenig Sport'],
        [1.6, '3 bis 4 Einheiten pro Woche'],
        [1.75, '5 bis 6 Einheiten pro Woche'],
        [1.9, 'Körperliche Arbeit, viel Sport'],
      ],
      p.act || 1.6,
      '',
      'f2',
    )
  );
};
const readB = () => {
    if (!$('b-age')) return;
    const p = { ...S.profile };
    for (const k of ['sex', 'age', 'height', 'weight', 'act', 'aim', 'kcal']) if ($('b-' + k)) p[k] = G('b-' + k);
    S.profile = p;
    bump();
  },
  readO = () => {
    if ($('o-nick')) S.nick = G('o-nick');
    readB();
  };
const sportsF = () => {
  const top = [
      'Krafttraining',
      'Laufen',
      'Radfahren',
      'Schwimmen',
      'Fußball',
      'Hyrox',
      'CrossFit',
      'Calisthenics',
      'Tennis',
      'Klettern',
      'Boxen',
      'Yoga',
    ],
    l = shAll ? SPORT.map(x => x[0]) : [...new Set([...top, ...S.sports])];
  return (
    tog(
      l.map(x => [x, x]),
      S.sports,
      'sport',
    ) + (shAll ? '' : `<button class="txt" data-act="allsp">Alle ${SPORT.length} Sportarten zeigen</button>`)
  );
};
// Zeiten: eine Zeile pro Tag, Einzelheiten erst beim Antippen. Ein Tag hat bis zu vier Einheiten
const zMin = [20, 30, 45, 60, 75, 90, 120, 150, 180, 240],
  zTeile = a =>
    !a?.on
      ? []
      : [
          { time: a.time || '18:00', min: a.min || 60, fix: a.fix || '' },
          ...(a.on2
            ? [
                { time: a.time2 || '18:00', min: a.min2 || 45, fix: a.fix2 || '' },
                ...(a.x || []).slice(0, 2).map(y => ({ time: y.time || '12:00', min: y.min || 30, fix: y.fix || '' })),
              ]
            : []),
        ],
  zTag = l => ({
    on: true,
    time: l[0].time,
    min: l[0].min,
    fix: l[0].fix,
    on2: !!l[1],
    ...(l[1] ? { time2: l[1].time, min2: l[1].min, fix2: l[1].fix } : {}),
    x: l.slice(2, 4),
  }),
  zZeile = a =>
    zTeile(a)
      .sort((x, y) => (x.time < y.time ? -1 : 1))
      .map(y => `<span><b>${esc(y.time)}</b> ${num(y.min)} Min.${y.fix ? ` <i>${esc(y.fix)}</i>` : ''}</span>`)
      .join('');
const timesF = () => {
  const b = S.sp.ab && ext.ab,
    src = b ? S.availB : S.avail,
    feld = (i, j, y) => {
      const d = WD[i],
        at = f => (j < 2 ? `data-av="${i},${f}${j ? '2' : ''}"` : `data-avx="${i},${j - 2},${f}"`),
        n = j ? `${d} ${j + 1}. Einheit` : d;
      return `<div class="ztf"><input type="time" ${at('time')} aria-label="${n} Uhrzeit" value="${esc(y.time)}"><select ${at('min')} aria-label="${n} Dauer">${opt(
        zMin.map(m => [m, m + ' Min.']),
        y.min,
      )}</select><select class="f2" ${at('fix')} aria-label="${n} Inhalt">${opt([['', 'Frei für den Plan'], ...SPORT.map(x => [x[0], 'Fester Termin: ' + x[0]])], y.fix)}</select>${j ? `<button class="txt f2" data-act="zraus" data-i="${i}" data-j="${j}">${j + 1}. Einheit entfernen</button>` : ''}</div>`;
    };
  return `<section class="card zts"><details class="tipp"><summary>So funktioniert es</summary><p class="mut">Tippe links auf jeden Tag, an dem du trainieren kannst. Der Plan nutzt nur so viele, wie du brauchst. Tippe auf die Zeit, um sie zu ändern, mehrere Einheiten am Tag anzulegen oder Vereinstraining und Kurse als festen Termin einzutragen. Der Plan arbeitet darum herum.</p></details><label class="sw" for="f-ab">Jede zweite Woche ist anders<input type="checkbox" id="f-ab" data-sp="ab" ${S.sp.ab ? 'checked' : ''}></label>${S.sp.ab ? `<div class="tog"><button data-act="abw" data-v="" aria-pressed="${!b}">Woche A</button><button data-act="abw" data-v="1" aria-pressed="${!!b}">Woche B</button></div>` : ''}${WD.map(
    (d, i) => {
      const a = src?.[i] || {},
        l = zTeile(a),
        auf = a.on && ext.za === i,
        vor = [1, 2, 3, 4, 5, 6].map(q => (i - q + 7) % 7).find(q => src?.[q]?.on);
      return `<div class="zt"><button class="ztd" data-act="day" data-i="${i}" aria-pressed="${!!a.on}" aria-label="${d}, ${a.on ? 'an' : 'aus'}">${d}</button>${
        a.on
          ? `<button class="ztz" data-act="zauf" data-i="${i}" aria-expanded="${auf}"><span id="zz-${i}">${zZeile(a)}</span>${ic('down')}</button>`
          : '<span class="mut">Frei</span>'
      }${
        auf
          ? `<div class="zta">${l.map((y, j) => feld(i, j, y)).join('')}<div class="tog">${l.length < 4 ? `<button data-act="day3" data-i="${i}">Weitere Einheit</button>` : ''}${vor != null ? `<button data-act="zkop" data-i="${i}" data-v="${vor}">Wie ${WD[vor]}</button>` : ''}<button data-act="zkop" data-i="${i}" data-v="wo">Für Mo bis Fr</button></div></div>`
          : ''
      }</div>`;
    },
  ).join('')}</section>`;
};
// ---------- Ansichten
// Eine Woche auf einen Blick: Tag antippen zeigt ihn groß, Training antippen öffnet es zum Starten und Verschieben
const wochK = (m, t) => {
  const ph = S.plan?.mode == 'fix' ? '' : week(m).ph;
  return `<section class="card wkp"><div class="hd"><h2>${t}</h2>${ph ? `<span class="chip">${ph}</span>` : ''}</div>${[
    0, 1, 2, 3, 4, 5, 6,
  ]
    .map(i => {
      const k = add(m, i),
        w = W.filter(x => x.date == k),
        p = planned(k);
      return `<div class="wkd ${k == today() ? 'now' : ''}"><button data-act="tagz" data-k="${k}" aria-label="${nice(k)} ansehen">${WD[i]}<b>${dt(k).getDate()}</b></button><div>${w.map(x => `<button class="wks ok" data-act="result" data-id="${esc(x.id)}"><b>${esc(x.title)}</b><span>${ic('ok')}${x.km ? de(x.km) + ' km' : x.sec ? Math.round(x.sec / 60) + ' Min.' : ''}</span></button>`).join('')}${p.map(s => `<button class="wks ${cls(s)}" data-sh="ses" data-k="${esc(s.orig)}" data-d="${s.date}"><b>${esc(s.title)}</b><span>${s.km ? de(s.km) + ' km' : s.est + ' Min.'}</span></button>`).join('')}${!w.length && !p.length ? `<span class="mut">${k < today() ? '' : 'Frei'}</span>` : ''}</div></div>`;
    })
    .join('')}</section>`;
};
// Verschieben mit einem Tipp: die nächsten zehn Tage, belegte Tage sind markiert
const mvTage = s =>
  `<b>Verschieben auf</b><div class="tog mvt">${Array.from({ length: 10 }, (_, i) => add(today(), i))
    .filter(k => k != s.date)
    .map(k => {
      const n = planned(k).filter(x => !x.re).length + W.filter(w => w.date == k).length;
      return `<button data-act="nopemv" data-k="${esc(s.orig)}" data-d="${s.date}" data-v="${k}" aria-label="${nice(k)}, ${n ? n + ' geplant' : 'frei'}">${WD[wd(k)]} ${dt(k).getDate()}.<span>${n ? n + ' geplant' : 'frei'}</span></button>`;
    })
    .join('')}</div>`;
const libList = () => {
  const q = lc(ext.lq || '').trim(),
    k = ext.lcat;
  let l = LIB.map((p, i) => [p, i]).filter(
    ([p]) =>
      (q || k == 'Alle' || k == 'Für dich' || p[1] == k) &&
      (!q || lc(p[0] + ' ' + p[2] + ' ' + p[1] + ' ' + (p[4].sp || '')).includes(q)),
  );
  if (k == 'Für dich' && !q) l = l.sort((a, b) => libFit(b[0]) - libFit(a[0])).slice(0, 10);
  const n = ext.ln || 14;
  return (
    l
      .slice(0, n)
      .map(
        ([p, i]) =>
          `<button class="pick" data-sh="lib" data-id="${i}" aria-pressed="${S.plan?.mode == 'fix' && S.plan.name == p[0]}"><b>${p[0]}</b><span>${p[2]}</span><span class="mut">${p[3].length} Einheiten, ${lvN(p[4].l)}</span></button>`,
      )
      .join('') +
    (l.length > n
      ? `<button data-act="lmore">Weitere ${l.length - n} zeigen</button>`
      : l.length
        ? ''
        : '<p class="mut">Dazu gibt es noch keinen Plan. Bau dir einen eigenen.</p>')
  );
};
Object.assign(V, {
  home() {
    const pl = planned(today()),
      done = W.filter(w => w.date == today()),
      nx = upcoming(5).filter(s => s.date != today()),
      st = storyBy(),
      ib = inbox(),
      un = unread(),
      m = mon(today()),
      tip = advise()[0],
      gs = gsort(),
      fp = feedP()
        .filter(p => !p.priv)
        .slice(0, 2),
      ls = loadState();
    return `<div class="top"><div class="wm">${mark()}</div><button class="ico" style="position:relative" data-act="inbox" aria-label="Nachrichten, ${un} neu">${ic('bell')}${un ? `<span class="av" style="position:absolute;top:-4px;right:-4px;width:24px;height:24px;font-size:14px;background:var(--red);color:var(--on)">${un}</span>` : ''}</button></div>
 <div class="seg" style="gap:14px;padding-block:3px"><button class="txt" style="flex-direction:column;background:none;gap:6px;color:var(--ink)" data-sh="compose" data-id="story"><span class="av" style="width:62px;height:62px;background:var(--soft)">${ic('plus')}</span>Zwischenzeit</button>${Object.entries(
   st,
 )
   .map(
     ([u]) =>
       `<button class="txt" style="flex-direction:column;background:none;gap:6px;color:var(--ink)" data-act="story" data-id="${esc(u)}"><span style="padding:4px;border-radius:50%;background:var(--foil)">${av(u, 'width:54px;height:54px;font-size:24px')}</span>${esc(u == me() ? 'Du' : who(u).split(' ')[0])}</button>`,
   )
   .join('')}</div>
 ${careHome()}${fitHome()}${mode == 'local' ? '<div class="note"><b>Nur auf diesem Gerät</b><p>Melde dich in Claude an und öffne die Seite neu, damit deine Daten überall gespeichert sind.</p></div>' : ''}
 ${heroes(pl)}${!pl.length ? `<section class="hero rest">${gr(done.length ? sportOf(done.at(-1)) : S.sports[0] || 'Laufen', done.length ? '1' : '')}<b>Heute</b><div class="sp"></div><h2>${done.length ? 'Geschafft' : S.start ? 'Ruhetag' : 'Kein Plan'}</h2><p>${done.length ? done.map(w => esc(w.title)).join(', ') : S.start ? (nx[0] ? `Weiter geht es ${nice(nx[0].date)} mit ${esc(nx[0].title)}.` : 'Für die nächsten Tage ist nichts geplant.') : 'Wähle Ziele und Zeiten, dann steht hier jeden Tag, was dran ist.'}</p>${done.length ? `<button class="go" data-act="result" data-id="${done.at(-1).id}">Auswertung<i>${ic('next')}</i></button>` : `<button class="go" data-${S.start ? 'sh="add"' : 'go="onb"'}>${S.start ? 'Trotzdem eintragen' : 'Einrichten'}<i>${ic('next')}</i></button>`}</section>` : ''}
 ${
   pl.length && S.feel?.d != today()
     ? `<section class="card"><h2>Wie fühlst du dich?</h2><div class="g2" style="gap:8px">${[
         ['frisch', 'Frisch'],
         ['okay', 'Okay'],
         ['müde', 'Müde'],
         ['schmerz', 'Schmerzen'],
         ['krank', 'Krank'],
       ]
         .map(
           f =>
             `<button ${f[0] == 'krank' ? 'class="f2"' : ''} ${f[0] == 'schmerz' ? 'data-go="koerper"' : f[0] == 'krank' ? 'data-go="krank"' : `data-act="feel" data-v="${f[0]}"`}>${f[1]}</button>`,
         )
         .join('')}</div></section>`
     : ''
 }
 ${S.feel?.d == today() && ['schmerz', 'krank'].includes(S.feel.v) ? `<div class="note"><b>${S.feel.v == 'krank' ? 'Heute ist Pause dran' : 'Trainiere nicht in den Schmerz hinein'}</b><p>${S.feel.v == 'krank' ? 'Mit Fieber oder Infekt gehört Sport nicht auf den Plan. Verschiebe die Einheit und steig leicht wieder ein, wenn du ein bis zwei Tage beschwerdefrei bist.' : 'Schau, was du anpassen kannst und wann du es abklären solltest.'}</p><div class="row">${S.feel.v == 'krank' ? pl.map(s => `<button data-act="skip" data-k="${s.orig}">${esc(s.title)} auslassen</button>`).join('') : '<button data-go="koerper">Hinweise ansehen</button>'}</div></div>` : ''}
 <section class="bandr bone"><div class="hd"><h2>Startliste der Woche</h2><button class="txt" data-go="plan">Kalender</button></div><div class="wk">${Array.from(
   { length: 7 },
   (_, i) => {
     const k = add(m, i);
     return `<button class="${k == today() ? 'now' : ''}" data-act="calday" data-k="${k}" aria-label="${nice(k)}">${WD[i]}<b>${dt(k).getDate()}</b><span class="dots">${W.filter(
       w => w.date == k,
     )
       .map(() => '<i class="ok"></i>')
       .join('')}${planned(k)
       .map(s => `<i class="${cls(s)}"></i>`)
       .join('')}</span></button>`;
   },
 ).join('')}</div>${nx.length ? `<div>${nx.slice(0, 3).map(sesRow).join('')}</div>` : ''}</section>
 <div><h1>${S.nick ? `<span class="tat">${esc(S.nick)}</span><br>` : ''}${gs.length > 1 ? gs.length + ' Ziele, eine Bahn' : gs.length ? 'deine Bahn' : 'Bahn frei'}</h1></div>${lanes(gs)}${
   gs.length
     ? `<div>${gs
         .slice(0, ext.gall ? 99 : 3)
         .map(lane)
         .join(
           '',
         )}${gs.length > 3 && !ext.gall ? `<button class="txt" data-act="gall">Alle ${gs.length} Ziele zeigen</button>` : ''}</div>`
     : '<button class="p" data-sh="goal">Erstes Ziel setzen</button>'
 }
 ${tip ? `<div class="note"><b>${esc(tip[0])}</b><p>${esc(tip[1])}</p><div class="row"><button data-go="plaene">Plan ansehen</button></div></div>` : ''}
 ${W.length ? `<section class="card"><div class="hd"><h2>Belastung</h2><button class="txt" data-go="statistik">Statistik</button></div>${loadCh()}<p>${ls.t}</p></section>` : ''}
 <section class="card"><div class="hd"><h2>Nachrichten</h2>${ib.length ? '<button class="txt" data-act="inbox">Alle</button>' : ''}</div>${ib.length ? `<div>${ib.slice(0, 3).map(inRow).join('')}</div>` : '<p class="mut">Hier landen Kommentare, PRs von Freunden und Neues aus deinen Gruppen.</p>'}</section>
 <div class="hd"><h2>Aus der Community</h2><button class="txt" data-go="community">Alles ansehen</button></div>${fp.length ? fp.map(post).join('') : `<section class="card"><p>Noch keine Marken. Teile dein erstes Training oder tritt einer Gruppe bei.</p><div class="row"><button class="p" data-sh="compose">Marke erstellen</button><button data-act="com" data-v="gruppen">Gruppen</button></div></section>`}
 <div class="hd"><h2>Deine Plätze</h2><button class="txt" data-go="plaetze">Alle Sportarten</button></div><div class="gal">${(S.sports.length ? S.sports : ['Laufen', 'Krafttraining', 'Basketball', 'Schwimmen', 'Klettern']).map(placeB).join('')}</div>
 <div class="tiles">${[
   ['essen', 'food', 'Essen'],
   ['technik', 'tech', 'Technik'],
   ['koerper', 'body', 'Schmerz und Stärkung'],
   ['uebungen', 'gym', 'Übungen'],
   ['daten', 'heart', 'Fitnessdaten'],
   ['krank', 'bell', 'Krank'],
   ['kaufen', 'bag', 'Ausrüstung'],
 ]
   .map(t => `<button data-go="${t[0]}">${ic(t[1])}${t[2]}</button>`)
   .join('')}</div>`;
  },
  plan() {
    const [y, m] = ext.month.split('-').map(Number),
      f = key(new Date(y, m - 1, 1)),
      n = new Date(y, m, 0).getDate();
    let c = WD.map(d => `<b>${d}</b>`).join('') + '<span></span>'.repeat(wd(f));
    for (let i = 0; i < n; i++) {
      const k = add(f, i);
      c += `<button data-act="sel" data-k="${k}" class="${k == ext.sel ? 'sel now' : k == today() ? 'now' : ''}" aria-label="${nice(k)}">${i + 1}<span class="dots">${W.filter(
        w => w.date == k,
      )
        .map(() => '<i class="ok"></i>')
        .join('')}${planned(k)
        .map(s => `<i class="${cls(s)}"></i>`)
        .join('')}</span></button>`;
    }
    const pl = planned(ext.sel),
      dn = W.filter(w => w.date == ext.sel),
      wm = mon(ext.sel),
      m0 = mon(today()),
      rest =
        wm == m0 || wm == add(m0, 7)
          ? []
          : [0, 1, 2, 3, 4, 5, 6]
              .map(i => add(wm, i))
              .filter(k => k != ext.sel)
              .flatMap(planned);
    return `<div class="top"><h1>Plan</h1><button data-go="zeiten" class="ico" aria-label="Trainingszeiten">${ic('set')}</button></div><div class="g2 plk"><button class="pick" data-go="plaene"><b>${esc(S.plan?.mode == 'fix' ? S.plan.name : 'Automatischer Plan')}</b><span>Ansehen oder wechseln</span></button><button class="pick" data-go="split"><b>Split</b><span>Wie oft und was</span></button></div>
 ${S.start ? wochK(m0, 'Diese Woche') + wochK(add(m0, 7), 'Nächste Woche') : ''}
 <section class="card"><div class="hd"><button class="ico" data-act="mon" data-n="-1" aria-label="Vorheriger Monat">${ic('back')}</button><h2>${new Date(y, m - 1, 1).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</h2><button class="ico" data-act="mon" data-n="1" aria-label="Nächster Monat">${ic('next')}</button></div><div class="cal">${c}</div><div class="row mut"><span class="dots"><i class="run"></i></span>Ausdauer<span class="dots"><i class="gym"></i></span>Kraft<span class="dots"><i></i></span>Anderes<span class="dots"><i class="ok"></i></span>Geschafft</div></section><div id="tagz"></div>
 ${heroes(pl)}${dn.map(w => `<section class="card"><div class="hd"><h2>${esc(w.title)}</h2><button class="txt" data-act="result" data-id="${w.id}">Auswertung</button></div></section>`).join('')}${!pl.length && !dn.length ? `<section class="card"><h2>${nice(ext.sel)}</h2><p class="mut">Kein Training geplant.</p></section>` : ''}${rest.length ? `<section class="card"><h2>Rest der Woche</h2><div>${rest.map(sesRow).join('')}</div></section>` : ''}<div class="row">${dl ? '<button data-act="ics">In meinen Handy-Kalender</button>' : ''}${Object.keys(S.moved || {}).length ? '<button data-act="unmove">Verschiebungen zurücknehmen</button>' : ''}</div>`;
  },
  plaene() {
    const fx = S.plan?.mode == 'fix',
      ad = advise(),
      wp = weekPlan(),
      wk = S.start ? week(add(mon(today()), 7)) : {},
      ds = wk.ds || [];
    return (
      bk('Dein Plan', 'plan') +
      `<section class="card"><h2>${esc(fx ? S.plan.name : 'Automatischer Plan')}</h2><p class="mut">${fx ? 'Die Einheiten verteilen sich der Reihe nach auf deine freien Tage. Gewichte steigen, sobald du alle Wiederholungen schaffst.' : 'Entsteht aus Zielen, Zeiten, Ausstattung und Tagesform. Jede vierte Woche ist leichter.'}</p>${ds.length && !fx ? `<b>So teilt sich nächste Woche auf</b>${ds.map(d => `<div class="vs"><span class="hd"><b>${d.k == 'gym' ? 'Kraft' : END[d.k]?.n || esc(d.sport)}</b><span>${d.got}× von ideal ${d.ideal}×</span></span><div class="pb"><i style="width:${Math.min(100, (d.got / d.ideal) * 100)}%;background:${d.k == 'gym' ? 'var(--cob)' : END[d.k] ? 'var(--red)' : 'var(--mint)'}"></i></div></div>`).join('')}` : ''}${wp.length ? `<div>${wp.map(sesRow).join('')}</div>` : '<p>Es fehlen noch Trainingstage.</p>'}<div class="row"><button data-act="edplan">${fx ? 'Bearbeiten' : 'Als eigenen Plan bearbeiten'}</button><button data-go="zeiten">Zeiten</button><button data-go="uebungen">Übungen</button><button data-go="ueber">Körper und Ausstattung</button></div></section>
 <section class="card"><h2>Was besser geht</h2>${ad.length ? `<div>${ad.map(a => `<div class="it"><div><b>${esc(a[0])}</b><span class="mut">${esc(a[1])}</span></div></div>`).join('')}</div>` : '<p class="mut">Verteilung und Umfang passen zu deinen Zielen.</p>'}<button class="p" data-sh="coach">Claude zum Plan fragen</button></section>
 <h2>Anderen Plan wählen</h2><button class="pick" data-act="auto" aria-pressed="${!fx}"><b>Automatisch nach meinen Zielen</b><span>Mischt alle Sportarten und passt sich jede Woche an.</span></button><button class="pick" data-act="newplan"><b>Eigenen Plan bauen</b><span>Selbst zusammenstellen oder als Text einfügen.</span></button>
 <h2>${LIB.length} fertige Pläne</h2>${fld('Suche', 'lq', `type="search" placeholder="Marathon, Zuhause, Tennis …" value="${esc(ext.lq || '')}"`)}${seg(
   'lcat',
   LCAT.map(c => [c, c]),
 )}<div id="libl" class="libl">${libList()}</div>`
    );
  },
  zeiten() {
    return (
      bk('Deine Zeiten', 'plan') + timesF() + '<div class="stick"><button class="p" data-act="avail">Speichern</button></div>'
    );
  },
  ueber() {
    return (
      bk('Über dich', 'ich') +
      `<section class="card">${lvlF()}${farF()}${eqF()}</section><section class="card">${limF()}</section><section class="card">${foodF()}</section><section class="card"><h2>Körperdaten</h2><div class="g2">${bodyF()}</div></section><p class="mut">Diese Angaben sieht niemand außer dir. Nur wenn du Claude zum Plan fragst, gehen Einschränkungen und Ausstattung mit.</p><button class="p" data-act="ubs">Speichern</button>`
    );
  },
  fertig() {
    const w = W.find(x => x.id == ext.res);
    if (!w) return V.home();
    const p = prs(w),
      v = {};
    for (const e of w.ex || []) for (const m of XD[e.id]?.a || []) v[m] = (v[m] || 0) + e.sets.length * 3;
    return (
      bk(ext.fresh ? 'Im Ziel' : esc(w.title), 'home') +
      `${p.length ? `<section class="hero foil"><b>Persönlicher Rekord</b><h2>Neuer PR</h2>${p.map(t => `<p>${esc(t)}</p>`).join('')}</section>` : ''}${lackC()}<section class="card"><div class="nums">${
        w.type == 'gym' && w.ex.length
          ? stat(
              w.ex.reduce((a, e) => a + e.sets.length, 0),
              w.ex.length == 1 && w.ex[0].sets.length == 1 ? 'Satz' : 'Sätze',
            ) + stat(de(vol(w), 0), 'kg bewegt')
          : ''
      }${w.km ? stat(de(w.km, 2), 'Kilometer') : ''}${w.sec ? stat(Math.round(w.sec / 60), 'Minuten') + (ohneZ() ? '' : stat('ca. ' + kcalOf(w), 'kcal')) : ''}${w.hr ? stat(w.hr, 'Puls im Schnitt') : ''}</div>${w.gps ? `<p class="mut">${esc(w.gps)}</p>` : ''}${w.note ? `<p>${esc(w.note)}</p>` : ''}${mCmp(w)}</section>${cmpH(w) ? `<section class="card"><h2>Gegen dich selbst</h2><div>${cmpH(w)}</div></section>` : ''}${w.ex?.length ? `<section class="card"><h2>Das hast du trainiert</h2>${body(v)}</section>` : ''}${
        w.rpe
          ? ''
          : `<section class="card"><b>Wie anstrengend war es?</b><div class="tog">${[
              [3, 'Leicht'],
              [5, 'Mittel'],
              [7, 'Hart'],
              [9, 'Maximal'],
            ]
              .map(x => `<button data-act="trrpe" data-id="${w.id}" data-v="${x[0]}">${x[1]}</button>`)
              .join('')}</div></section>`
      }${(n => (n ? `<section class="card"><h2>Als Nächstes</h2><div>${sesRow(n)}</div></section>` : ''))(ext.fresh && upcoming(1)[0])}<div class="row"><button class="p" data-act="sharew" data-id="${w.id}">In der Community teilen</button><button data-act="edit" data-id="${w.id}">Bearbeiten</button><button data-act="dellog" data-id="${w.id}">Löschen</button></div>`
    );
  },
  profil() {
    const r = S.region;
    return (
      bk('Profil', 'ich') +
      `<section class="card"><div class="row">${av(me(), 'width:84px;height:84px;font-size:36px')}<div style="flex:1">${kamP('g-pic', '', `<label for="g-pic" class="kup ff">${ic('cam')}<span>Galerie</span><input id="g-pic" type="file" accept="image/*"></label>`, 'user')}</div></div>${S.pic ? '<button class="txt" data-act="nopic">Profilbild entfernen</button>' : ''}<button data-sh="cover">${ic('cam')}Titelbild wählen</button></section><section class="card"><div class="g2">${fld('Dein Name in der App', 'p-nick', `maxlength="30" value="${esc(S.nick || '')}"`, 'f2')}<label class="f2" for="p-bio">Über dich<textarea id="p-bio" maxlength="160" placeholder="Was treibst du, worauf arbeitest du hin?">${esc(S.bio || '')}</textarea></label>${sel('Land', 'p-land', [['', 'Auswählen'], ...EU, 'Land außerhalb Europas'], r.land)}${sel('Bundesland', 'p-bl', [['', 'Keins'], ...BL], r.bl)}${fld('Landkreis oder Stadt', 'p-lk', `maxlength="40" value="${esc(r.lk || '')}"`, 'f2')}</div></section><section class="card"><h2>Was andere sehen</h2><label class="sw" for="p-pub">Profil freischalten<input type="checkbox" id="p-pub" ${S.pub ? 'checked' : ''}></label><p class="mut">Name, Profilbild, „Über dich“ und wem du folgst sehen alle mit Zugriff auf die App. Freigeschaltet zeigt es dazu Region, Sportarten, Bestwerte und deine Wochensumme in Ranglisten und Gruppen. Körperdaten, Allergien, Essen, Notizen und Kalender bleiben immer privat.</p><label class="sw" for="p-auto">Neue PRs automatisch posten<input type="checkbox" id="p-auto" ${S.auto ? 'checked' : ''}></label></section><button class="p" data-act="prof">Speichern</button><button data-act="reonb">Einrichtung noch einmal durchgehen</button>`
    );
  },
  statistik() {
    const r = ext.range,
      t = today(),
      b = [];
    if (r == 'woche')
      for (let i = 0; i < 7; i++) {
        const k = add(mon(t), i);
        b.push([WD[i], k, k]);
      }
    else if (r == 'monat')
      for (let i = 5; i >= 0; i--) {
        const k = add(mon(t), -7 * i);
        b.push([`${dt(k).getDate()}.${dt(k).getMonth() + 1}.`, k, add(k, 6)]);
      }
    else if (r == 'jahr')
      for (let i = 11; i >= 0; i--) {
        const d = new Date();
        d.setDate(1);
        d.setMonth(d.getMonth() - i);
        b.push([d.toLocaleDateString('de-DE', { month: 'narrow' }), key(d), key(new Date(d.getFullYear(), d.getMonth() + 1, 0))]);
      }
    else
      for (let i = 4; i >= 0; i--) {
        const y = dt(t).getFullYear() - i;
        b.push([y, y + '-01-01', y + '-12-31']);
      }
    const M = {
        n: ['Einheiten', () => 1],
        km: ['Kilometer', w => w.km || 0],
        vol: ['Bewegte kg', vol],
        min: ['Minuten', w => (w.sec || 0) / 60],
      },
      sum = (a, z, g) => W.filter(w => w.date >= a && w.date <= z).reduce((s, w) => s + g(w), 0),
      a = b[0][1],
      z = b.at(-1)[2],
      tot = k => sum(a, z, M[k][1]);
    ext.bars = b.map(x => [x[0], sum(x[1], x[2], M[ext.met][1])]);
    const has = Object.keys(EX).filter(k => !XD[k].f.includes('s') && W.some(w => best(w, k)));
    if (!has.includes(ext.lift)) ext.lift = has[0] || 'bench';
    ext.line = W.map(w => [w.date, best(w, ext.lift)]).filter(x => x[1]);
    ext.sh = `${de(tot('n'))} Einheiten, ${de(tot('km'))} km, ${de(tot('vol'), 0)} kg bewegt, ${de(tot('min'), 0)} Minuten`;
    const sp = {},
      mv = {};
    for (const w of W) if (w.date >= a) sp[sportOf(w)] = (sp[sportOf(w)] || 0) + (w.sec || 0) / 3600;
    for (const k in MU) mv[k] = musSets(k, add(t, -6), t);
    const mx = Math.max(0.1, ...Object.values(sp)),
      rn =
        W.some(w => spKey(w) == 'run' && w.sec && w.km >= 3 && !w.gpsBad) ||
        S.goals.some(g => g.k == 'end' && g.sport == 'run' && g.start),
      gt = S.goals.filter(g => ['lift', 'bw', 'own'].includes(g.k) || (g.k == 'end' && g.target)),
      ls = loadState(),
      rgn = S.goals.find(g => g.k == 'end' && g.sport == 'run' && g.start);
    return (
      bk('Statistik', 'ich') +
      `${yearT()}<section class="card"><h2>Belastung</h2>${loadCh()}<p>${ls.t}</p><p class="mut">Minuten mal Anstrengung, gestapelt pro Woche.</p></section>
 ${gt.length ? `<h2>Auf Kurs?</h2><div class="snap">${gt.map(g => `<section class="card"><b>${esc(gname(g))}</b>${traj(g)}<p class="mut">${esc(real(g))}</p></section>`).join('')}</div>` : ''}
 <section class="card"><h2>Muskeln der letzten 7 Tage</h2>${body(mv)}<div class="g2" style="gap:6px 16px">${Object.entries(MU)
   .map(([k, n]) => `<span class="hd" style="font-size:15px"><span>${n}</span><b>${de(mv[k])}</b></span>`)
   .join('')}</div><p class="mut">Sätze pro Muskel. Volle Farbe ab ${musT()} Sätzen.</p></section>
 ${seg('range', [
   ['woche', 'Woche'],
   ['monat', '6 Wochen'],
   ['jahr', 'Jahr'],
   ['alles', '5 Jahre'],
 ])}<section class="card"><div class="nums">${Object.keys(M)
   .map(k => stat(de(tot(k), k == 'km' ? 1 : 0), M[k][0]))
   .join('')}</div>${seg(
   'met',
   Object.entries(M).map(([k, v]) => [k, v[0]]),
 )}<svg class="ch" id="bars" role="img" aria-label="Balkendiagramm ${M[ext.met][0]}"></svg><button data-act="shstat">Mit Freunden teilen</button></section>
 ${
   Object.keys(sp).length
     ? `<section class="card"><h2>Deine Sportarten</h2>${Object.entries(sp)
         .sort((a, b) => b[1] - a[1])
         .map(
           ([k, v]) =>
             `<div class="vs"><span class="hd"><b>${esc(k)}</b><span>${de(v)} Std.</span></span><div class="pb"><i style="width:${(v / mx) * 100}%"></i></div></div>`,
         )
         .join('')}</section>`
     : ''
 }
 ${
   rn
     ? `<section class="card"><h2>Was du heute laufen könntest</h2><div>${Object.values(DIST)
         .map(
           ([n, d]) =>
             `<div class="it"><div><b>${n}</b></div><b class="big" style="font-size:24px">${hms(curEnd({ sport: 'run', km: d, start: rgn ? riegel(rgn.start, rgn.km, d) : 0 }))}</b></div>`,
         )
         .join(
           '',
         )}</div><p class="mut">Hochgerechnet aus deinen Läufen. Lange Strecken brauchen zusätzlich Ausdauertraining.</p></section>`
     : ''
 }
 <section class="card"><h2>Kraftverlauf</h2>${
   has.length
     ? sel(
         'Übung',
         's-lift',
         has.map(k => [k, EX[k]]),
         ext.lift,
         'data-x="lift"',
       )
     : ''
 }${ext.line.length > 1 ? '<svg class="ch" id="line" role="img" aria-label="Verlauf des geschätzten Maximums"></svg><p class="mut">Geschätztes Maximum für eine Wiederholung (Epley-Formel).</p>' : '<p class="mut">Ab zwei Einträgen mit derselben Übung erscheint hier die Kurve.</p>'}</section>
 <section class="card"><h2>Alle Trainings</h2><div>${
   [...W]
     .reverse()
     .slice(0, ext.more || 12)
     .map(
       w =>
         `<div class="it"><span class="chip ${cls({ ...w, sp: spKey(w) })}">${nice(w.date).slice(4)}</span><div><b>${esc(w.title)}</b><span class="mut">${w.km ? de(w.km, 1) + ' km' : w.ex?.length ? de(vol(w), 0) + ' kg bewegt' : w.sec ? Math.round(w.sec / 60) + ' Min.' : ''}</span></div><button class="ico" data-act="result" data-id="${w.id}" aria-label="Auswertung">${ic('next')}</button></div>`,
     )
     .join('') || '<p class="mut">Noch nichts eingetragen.</p>'
 }</div>${W.length > (ext.more || 12) ? '<button data-act="more">Mehr anzeigen</button>' : ''}</section>`
    );
  },
  onb() {
    const s = (ext.step = Math.min(4, ext.step)),
      sl = S.sports.length ? S.sports : ['Krafttraining', 'Laufen'],
      eq = S.sp.eq.includes('studio') ? 'studio' : S.sp.eq.length || ext.oheim ? 'heim' : 'ohne',
      min = Object.values(S.avail).find(a => a.on && !a.fix)?.min || 60,
      tage = (an, x) =>
        `<div class="ota">${WD.map((d, i) => `<button ${x} data-i="${i}" aria-pressed="${!!an(S.avail[i] || {})}">${d}</button>`).join('')}</div>`,
      T = ['Was machst du?', 'Was willst du schaffen?', 'Wo stehst du?', 'Wann hast du Zeit?', 'Dein Plan steht'],
      B = [
        () =>
          `<section class="hero run ohe">${gr('Laufen', '1')}<div class="sp"></div><h2>Dein Platz.<br>Deine Bahn.</h2><p>In einer Minute steht dein Plan.</p></section><section class="card">${sportsF()}</section>`,
        () =>
          sl
            .slice(0, 6)
            .map(
              x =>
                `<section class="ozi">${gr(x)}<h2 lang="de">${esc(x)}</h2><div>${zQ(x)
                  .map(
                    (q, i) =>
                      `<button data-act="zq" data-s="${esc(x)}" data-i="${i}" aria-pressed="${!!zqHat(q[1])}">${esc(q[0])}</button>`,
                  )
                  .join('')}</div></section>`,
            )
            .join('') +
          `<button data-sh="goal">${ic('plus')}Eigenes Ziel</button>` +
          (S.goals.length ? `<h2>${S.goals.length == 1 ? 'Dein Ziel' : `Deine ${S.goals.length} Ziele`}</h2>${zwAll('o')}` : ''),
        () =>
          `<section class="card">${lvlF()}<b>Wo trainierst du Kraft?</b><div class="tog">${[
            ['studio', 'Fitnessstudio'],
            ['heim', 'Zuhause mit Geräten'],
            ['ohne', 'Ohne Geräte'],
          ]
            .map(x => `<button data-act="oeq" data-v="${x[0]}" aria-pressed="${eq == x[0]}">${x[1]}</button>`)
            .join('')}</div>${
            eq == 'heim'
              ? `<b>Was hast du da?</b>${tog(
                  Object.entries(EQ).filter(x => x[0] != 'studio'),
                  S.sp.eq,
                  'eq',
                )}`
              : ''
          }${farF()}</section><details class="card"><summary>Etwas schonen, Rollstuhl, ruhiger Modus</summary><div>${limF()}</div></details>`,
        () =>
          `<section class="card"><b>An diesen Tagen kannst du</b>${tage(a => a.on, 'data-act="day"')}<b>Wie lange meistens?</b><div class="tog">${[30, 45, 60, 90].map(m => `<button data-act="odau" data-v="${m}" aria-pressed="${min == m}">${m} Min.</button>`).join('')}</div>${sl
            .filter(x => [MT.team, MT.netz, MT.kampf].includes(MOF[x]))
            .slice(0, 3)
            .map(
              x => `<b>${esc(x)} im Verein? Feste Tage</b>${tage(a => a.on && a.fix == x, `data-act="ofix" data-v="${esc(x)}"`)}`,
            )
            .join(
              '',
            )}</section><details class="card"><summary>Uhrzeiten und mehrere Einheiten am Tag</summary><div>${timesF()}</div></details>`,
        () => {
          const l = Array.from({ length: 7 }, (_, i) => planned(add(today(), i))).flat(),
            h = l[0]?.date == today();
          return `${l[0] ? hideB(hero(l[0])).replace(/<div class="slide gl"[\s\S]*?<\/div>/, '') : ''}${l.length > 1 ? `<section class="card"><h2>Danach</h2><div>${l.slice(1).map(sesRow).join('')}</div></section>` : ''}${l.length ? '' : '<section class="card"><p>Wähle mindestens einen Tag, dann entsteht dein Plan.</p></section>'}<button data-act="oend" data-v="split">Anders aufteilen</button>${h ? `<button data-act="oend">Später, zur Startseite</button>` : ''}`;
        },
      ],
      l0 = s == 4 && planned(today())[0];
    obSich();
    return `<div class="wm">${mark()}</div><div class="steps" role="img" aria-label="Schritt ${s + 1} von 5">${T.map((_, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div><h1>${T[s]}</h1>${B[s]()}<div class="hd onw">${s ? '<button data-act="ostep" data-n="-1">Zurück</button>' : '<button data-act="oskip">Später</button>'}<button class="p" ${l0 ? 'data-act="oend" data-v="start"' : 'data-act="ostep" data-n="1"'}>${s == 4 ? (l0 ? 'Jetzt starten' : 'Los geht es') : s == 3 ? 'Plan erstellen' : s == 1 && !S.goals.length ? 'Ohne Ziel weiter' : 'Weiter'}</button></div>`;
  },
});

// ---------- Einrichten: Ziele zum Antippen, [Name, Ziel, Wochen]
const zQ = s => [
    ...({
      Laufen: [5, 10, 21.0975, 42.195].map((km, i) => [kmN(km), { k: 'end', sport: 'run', km }, [10, 12, 18, 26][i]]),
      Radfahren: [50, 100].map((km, i) => [km + ' km', { k: 'end', sport: 'bike', km }, [10, 16][i]]),
      Schwimmen: [1, 2].map((km, i) => [km + ' km', { k: 'end', sport: 'swim', km }, [10, 18][i]]),
      Krafttraining: [
        ['Mehr Brust', { k: 'mus', mus: 'br' }, 16],
        ['Breiter Rücken', { k: 'mus', mus: 'rü' }, 16],
        ['Starke Beine', { k: 'mus', mus: 'qu' }, 16],
      ],
      Calisthenics: [['Muscle-up', { k: 'own', name: 'Muscle-up', unit: 'Stück', start: 0, target: 1, n: 3 }, 20]],
      Klettern: [['7a klettern', { k: 'own', name: 'Erste 7a klettern', unit: 'Routen', start: 0, target: 1, n: 3 }, 52]],
      Hyrox: [['Ins Ziel', { k: 'own', name: 'Hyrox ins Ziel bringen', unit: 'Wettkampf', start: 0, target: 1, n: 0 }, 20]],
    }[s] || []),
    ['2× pro Woche', { k: 'hab', sport: s, n: 2 }, 26],
  ],
  zqHat = q => S.goals.find(g => ['k', 'sport', 'km', 'mus', 'name', 'n'].every(f => q[f] == null || g[f] == q[f])),
  zqNeu = ([, q, w], auto) => ({
    id: 'g' + uid(),
    ...q,
    ...(q.k == 'end' ? { target: 0, start: 0, v2: 1 } : q.k == 'own' ? { h: [[today(), q.start]] } : {}),
    date: add(today(), w * 7),
    prio: 2,
    d0: today(),
    ...(auto ? { auto } : {}),
  }),
  // Entwurf der Einrichtung: liegt nur auf diesem Gerät und ist nach dem Neuladen wieder da
  obSich = () => S.onb || LS('ap-onb', { s: ext.step, S });
for (const e of ['input', 'change']) document.addEventListener(e, () => view == 'onb' && setTimeout(obSich, 0));

// ---------- Plätze: eine Seite pro Sportart
const placeB = (s, i) =>
    `<button data-act="platz" data-v="${esc(s)}">${gr(s, '', '', i == null ? 'k' : 'g')}<span>${esc(s)}</span></button>`,
  mv = (f, v) => (f[2] == 's' ? { s: 'Gewonnen', u: 'Unentschieden', n: 'Verloren' }[v] || '' : v);
const metF = () => {
  const f = mOf(sportOf(L)),
    l = lastSp(L, sportOf(L));
  return f.length
    ? `<section class="card"><h2>${esc(sportOf(L))}</h2><div class="g2">${f
        .map(x =>
          x[0] == 'grad'
            ? sel(
                x[1],
                'm-grad',
                [
                  ['', 'Offen'],
                  ...(L.m?.grad && grI(sportOf(L), L.m.grad) < 0 ? [L.m.grad] : []),
                  ...grL(sportOf(L)).map(y => [y, UIAA[y] && sportOf(L) == 'Klettern' ? `${y} (UIAA ${UIAA[y]})` : y]),
                ],
                L.m?.grad || l?.m.grad || '',
                'data-m="grad"',
              )
            : x[2] == 's'
              ? sel(
                  x[1],
                  'm-' + x[0],
                  [
                    ['', 'Offen'],
                    ['s', 'Gewonnen'],
                    ['u', 'Unentschieden'],
                    ['n', 'Verloren'],
                  ],
                  L.m?.[x[0]],
                  `data-m="${x[0]}"`,
                )
              : fld(
                  x[1],
                  'm-' + x[0],
                  `${x[2] == 't' ? 'maxlength="60"' : 'inputmode="decimal"'} data-m="${x[0]}" value="${esc(L.m?.[x[0]] || '')}" placeholder="${esc(l?.m[x[0]] && x[2] != 's' ? 'zuletzt ' + l.m[x[0]] : '')}"`,
                ),
        )
        .join('')}</div></section>`
    : '';
};
// Was die Balken einer Sportart zeigen: das, was sich wirklich unterscheidet. Sind alle Einheiten gleich lang, zählt die Häufigkeit
function plWert(w) {
  const l = w.slice(-12),
    anders = f => {
      const v = l.map(f),
        a = Math.max(...v);
      return l.length > 1 && v.every(x => x > 0) && a - Math.min(...v) > a * 0.08;
    },
    nimm = (t, f, u) => [t, l.map(x => [`${nice(x.date)}: ${u(f(x))}`, f(x)])],
    min = x => Math.round((x.sec || 0) / 60),
    km = x => x.km || 0;
  if (anders(km)) return nimm('Kilometer je Einheit', km, v => de(v) + ' km');
  if (anders(min)) return nimm('Minuten je Einheit', min, v => v + ' Min.');
  if (!w.length) return ['', []];
  const o = [];
  for (let i = 9; i >= 0; i--) {
    const a = add(mon(today()), -7 * i),
      n = w.filter(x => x.date >= a && x.date <= add(a, 6)).length;
    o.push([`Woche ab ${nice(a)}: ${n} ${n == 1 ? 'Einheit' : 'Einheiten'}`, n]);
  }
  return ['Einheiten pro Woche', o];
}
const mCmp = w => {
  const f = mOf(sportOf(w)).filter(x => w.m?.[x[0]]),
    l = lastSp(w, sportOf(w));
  return f.length
    ? `<div>${f
        .map(x => {
          const a = num(w.m[x[0]]),
            b = num(l?.m[x[0]]),
            d = a - b,
            up = x[2] == 'n' ? d > 0 : d < 0;
          return `<div class="it"><div><b>${x[1]}</b>${l?.m[x[0]] ? `<span class="mut">Letztes Mal ${esc(mv(x, l.m[x[0]]))}</span>` : ''}</div><b>${esc(mv(x, w.m[x[0]]))}</b>${b && d && 'nl'.includes(x[2]) ? `<span class="chip ${up ? 'up' : ''}">${d > 0 ? '+' : '−'}${de(Math.abs(d))}</span>` : ''}</div>`;
        })
        .join('')}</div>`
    : '';
};
Object.assign(V, {
  plaetze() {
    const q = lc(ext.pq);
    return (
      bk('Plätze', 'ich') +
      `<p>Tippe auf eine Sportart für Bestwerte, Verlauf und dein eigenes Bild.</p><section class="card"><h2>Deine Bilder überall</h2><p>Wähle mehrere Fotos auf einmal. Danach ordnest du sie den Sportarten zu.</p>${fld('Aus der Galerie', 'pf-m', 'type="file" accept="image/*" multiple')}</section>${S.sports.length ? `<div class="gal">${S.sports.map(placeB).join('')}</div>` : ''}<h2>Alle ${SPORT.length} Sportarten</h2><div class="gg">${SPORT.map(x => placeB(x[0])).join('')}</div><p class="mut">${BILDN}</p>`
    );
  },
  platz() {
    const s = ext.pl || 'Laufen',
      w = W.filter(x => sportOf(x) == s),
      h = w.reduce((a, x) => a + (x.sec || 0), 0) / 3600,
      km = w.reduce((a, x) => a + (x.km || 0), 0),
      f = mOf(s),
      wn = w.filter(x => x.m?.res),
      nx = upcoming(20).find(x => sportOf(x) == s),
      long = w.reduce((a, x) => ((x.sec || 0) > (a?.sec || 0) ? x : a), null),
      [plT, pts] = plWert(w),
      mx = Math.max(0.1, ...pts.map(x => x[1]));
    return `<section class="hero" style="margin-top:-16px">${gr(s, w.length ? String(w.length) : '')}<div class="hd"><button class="ico ghost" data-zur data-go="plaetze" aria-label="Zurück">${ic('back')}</button><button class="ghost" data-act="favsp" data-v="${esc(s)}">${S.sports.includes(s) ? 'Deine Sportart' : 'Zu meinen Sportarten'}</button></div><div class="sp"></div><h2 class="${s.length > 9 ? 'l' : ''}" lang="de">${esc(s)}</h2><div class="k"><div><b>${w.length}</b><span>${w.length == 1 ? 'Einheit' : 'Einheiten'}</span></div><div><b>${de(h)}</b><span>Stunden</span></div>${km ? `<div><b>${de(km, 0)}</b><span>Kilometer</span></div>` : ''}${wn.length ? `<div><b>${wn.filter(x => x.m.res == 's').length}/${wn.length}</b><span>gewonnen</span></div>` : ''}</div><button class="go" data-act="free" data-v="${esc(s)}">Jetzt eintragen<i>${ic('plus')}</i></button></section>
 ${nx ? `<section class="card"><h2>Als Nächstes</h2><div>${sesRow(nx)}</div></section>` : ''}${
   pts.length > 1
     ? `<section class="card"><h2>${plT}</h2><p class="scv">${esc(pts.at(-1)[0])}</p><svg class="scr" data-t="${esc(JSON.stringify(pts.map(x => x[0])))}" viewBox="0 0 360 150" style="width:100%" role="img" aria-label="${plT}">${pts
         .map((x, i) => {
           const c = 360 / pts.length,
             H = Math.max(6, (x[1] / mx) * 140);
           return `<g><rect x="${i * c + 3}" y="${150 - H}" width="${c - 6}" height="${H}" rx="${Math.min(8, c / 4)}" fill="${i == pts.length - 1 ? 'var(--red)' : 'var(--cob)'}"/></g>`;
         })
         .join('')}</svg></section>`
     : ''
 }
 ${
   f.some(x => w.some(y => y.m?.[x[0]])) || long
     ? `<section class="card"><h2>Bestwerte</h2><div>${long ? `<div class="it"><div><b>Längste Einheit</b><span class="mut">${nice(long.date)}</span></div><b>${Math.round(long.sec / 60)} Min.</b></div>` : ''}${f
         .filter(x => 'nlt'.includes(x[2]))
         .map(x => {
           const v = w.filter(y => y.m?.[x[0]]);
           if (!v.length) return '';
           const b =
             x[2] == 't'
               ? v.at(-1)
               : v.reduce((a, y) => ((num(y.m[x[0]]) - num(a.m[x[0]])) * (x[2] == 'l' ? -1 : 1) > 0 ? y : a));
           return `<div class="it"><div><b>${x[1]}</b><span class="mut">${x[2] == 't' ? 'zuletzt, ' : ''}${nice(b.date)}</span></div><b>${esc(b.m[x[0]])}</b></div>`;
         })
         .join('')}</div></section>`
     : ''
 }
 <section class="card"><h2>Bild</h2><button class="p" data-sh="bild" data-id="${esc(s)}">Aus Vorschlägen wählen</button><p>Lade ein eigenes Foto hoch. Das Bild bleibt auf diesem Gerät.</p><label class="sw" for="f-fcol">Schwarz-Weiß mit Korn<input type="checkbox" id="f-fcol" ${ext.fcol ? '' : 'checked'}></label>${fld('Aus der Galerie', 'pf', 'type="file" accept="image/*"')}${FOTO()[s] ? '<button data-act="nofoto">Foto entfernen</button>' : ''}</section>${GEAR[{ Krafttraining: 'Fitnessstudio', Radfahren: 'Rennrad' }[s] || s] ? '<button data-act="gearsp">Ausrüstung für diese Sportart</button>' : ''}`;
  },
});
// ---------- Fenster
Object.assign(SH, {
  ses(d) {
    const s = planned(d.d).find(x => x.orig == d.k);
    if (!s) return '<p>Diese Einheit ist nicht mehr geplant.</p>';
    return `<h2>${esc(s.title)}</h2>${s.warn ? `<div class="note"><b>${esc(s.warn)}</b></div>` : ''}${s.pnote ? `<p>${esc(s.pnote)}</p>` : ''}${s.type == 'gym' ? (s.ex?.length ? `<div>${s.ex.map(e => `<div class="it"><div class="exn"><span><b>${EX[e.id]}</b>${howB(e.id)}</span><span class="mut">${[e.re ? 'Stärkung' : e.nt ? 'Nachgeholt' : XD[e.id].a.map(m => MU[m]).join(', '), e.pn ? 'geschont' : '', e.sg ? `Supersatz ${e.sg}` : ''].filter(Boolean).join(', ')}</span></div><b>${e.sets} × ${e.reps}${XD[e.id].f.includes('s') ? ' Sek.' : ''}${e.kg ? `<br>${own(e.id) ? '+' : ''}${de(e.kg, 2)} kg` : ''}</b></div>`).join('')}</div>` : '<p class="mut">Fester Termin ohne Vorgabe.</p>') : `${s.seg ? `<div style="background:${FIELD[cls(s)]};border-radius:18px;padding:14px 14px 0">${art(s)}</div>` : ''}<p>${s.km ? `<b>${de(s.km)} km.</b> ` : ''}${esc(s.text)}</p>`}${s.type == 'gym' && s.ex?.length ? `<details class="tipp"><summary>${s.ss ? 'Aufwärmen und Supersatz' : 'Aufwärmen'}</summary><p class="mut">Vorher fünf bis zehn Minuten locker bewegen, dann in leichten Sätzen zum Arbeitsgewicht.${s.ss ? ' Übungen im gleichen Supersatz abwechseln.' : ''}</p></details>` : ''}<button class="p" data-act="start" data-k="${s.orig}" data-d="${s.date}">${s.fix ? 'Eintragen' : 'Starten'}</button><button data-sh="bild" data-id="${esc(fSp(s))}">${ic('cam')}Bild ändern</button>${mvTage(s)}${fld('Oder an einem anderen Datum', 'mv', `type="date" min="${today()}" value="${s.date}" data-k="${s.orig}" data-d="${s.date}"`)}${s.date == today() && !s.fix ? `<button data-sh="nope" data-k="${s.orig}" data-d="${s.date}">Heute geht es nicht</button>` : `<button data-act="skip" data-k="${s.orig}">Auslassen</button>`}`;
  },
  goal(d) {
    const c = ext.gc || 'lift',
      dd = fld('Bis wann', 'g-date', `type="date" min="${add(today(), 7)}" value="${add(today(), 84)}"`),
      ex = d.ex || (S.goals.some(g => g.k == 'lift' && g.ex == 'bench') ? 'squat' : 'bench'),
      kann = curLift(ex),
      B = {
        lift: () =>
          exSel('Übung', 'g-ex').replace('<label', '<label class="f2"').replace(`value="${ex}"`, `value="${ex}" selected`) +
          fld('Zielgewicht in kg', 'g-target', `inputmode="decimal" value="${kT(d.target || '')}"`) +
          fld('Heute schaffst du, in kg', 'g-start', `inputmode="decimal" value="${kann ? kT(Math.round(kann * 2) / 2) : ''}"`) +
          fld('So oft am Stück', 'g-wd', 'inputmode="numeric" value="1"') +
          dd,
        end: () =>
          sel(
            'Sportart',
            'g-sport',
            Object.entries(END).map(([k, v]) => [k, v.n]),
            ext.gsp || 'run',
            'data-gsp',
          ) +
          fld(
            'Strecke in km',
            'g-km',
            'inputmode="decimal" list="g-dl" placeholder="' + { run: '10', bike: '90', swim: '1,5' }[ext.gsp || 'run'] + '"',
          ) +
          `<datalist id="g-dl">${{ run: ['5', '10', '21,0975', '42,195'], bike: ['40', '90', '180'], swim: ['0,4', '1,5', '3,8'] }[ext.gsp || 'run'].map(x => `<option value="${x}">`).join('')}</datalist>` +
          fld('Zielzeit (h:mm:ss)', 'g-target', 'placeholder="leer = einfach schaffen"') +
          farSel(ext.gsp || 'run', 'g-far') +
          fld('Beste Zeit bisher (h:mm:ss)', 'g-start', 'placeholder="optional"') +
          fld('Bestzeit auf km', 'g-ref', 'inputmode="decimal" placeholder="Zielstrecke"') +
          dd,
        hab: () =>
          sel('Sportart', 'g-sport2', [['', 'Jeder Sport'], ...SPORT.map(x => x[0])], '') +
          fld('Mal pro Woche', 'g-n', 'inputmode="numeric"') +
          dd,
        mus: () => sel('Muskelgruppe', 'g-mus', Object.entries(MU), 'br') + dd,
        bw: () =>
          fld('Gewicht heute in kg', 'g-start', `inputmode="decimal" value="${esc(S.profile.weight || '')}"`) +
          fld('Zielgewicht in kg', 'g-target', 'inputmode="decimal"') +
          (num(S.profile.age) ? '' : fld('Alter', 'g-age', 'inputmode="numeric"')) +
          (num(S.profile.height) ? '' : fld('Größe in cm', 'g-hgt', 'inputmode="numeric"')) +
          dd,
        own: () =>
          fld('Was willst du schaffen?', 'g-name', 'maxlength="40" placeholder="Handstand halten"', 'f2') +
          fld('Einheit', 'g-unit', 'maxlength="12" placeholder="Sekunden"') +
          fld('Üben pro Woche', 'g-n', 'inputmode="numeric" placeholder="optional"') +
          fld('Stand heute', 'g-start', 'inputmode="decimal"') +
          fld('Zielwert', 'g-target', 'inputmode="decimal"') +
          dd,
      };
    return `<h2>Neues Ziel</h2><div class="tog">${[
      ['lift', 'Kraft'],
      ['end', 'Strecke'],
      ['hab', 'Gewohnheit'],
      ['mus', 'Muskel'],
      ['bw', 'Körpergewicht'],
      ['own', 'Eigenes'],
    ]
      .map(x => `<button data-act="gc" data-v="${x[0]}" aria-pressed="${c == x[0]}">${x[1]}</button>`)
      .join('')}</div><div class="g2">${B[c]()}${sel(
      'Vorrang',
      'g-prio',
      [
        [1, 'Hoch'],
        [2, 'Normal'],
        [3, 'Nebenbei'],
      ],
      2,
    )}</div><div class="tog">${[8, 12, 26, 52].map(w => `<button data-act="gda" data-v="${w}">${w == 52 ? '1 Jahr' : w == 26 ? 'Halbes Jahr' : w + ' Wochen'}</button>`).join('')}</div><p class="mut" id="g-fb" aria-live="polite"></p><button class="p" data-act="addg">Ziel speichern</button>${c == 'end' ? '<button data-act="tri">Triathlon anlegen (1,5 / 40 / 10 km)</button>' : ''}`;
  },
  gview(d) {
    const g = S.goals.find(x => x.id == d.id);
    if (!g) return '';
    const t = ['lift', 'bw', 'own'].includes(g.k) || (g.k == 'end' && g.target);
    return `<h2>${esc(gname(g))}</h2><b class="big" style="font-size:64px"><span class="foilt">${Math.round(prog(g) * 100)}%</span></b><p>${g.date < today() && real(g) != 'Ziel erreicht' ? `Die Zeit war am ${tagL0(g.date)} um. Gib dem Ziel unten ein neues Datum oder nimm es heraus.` : `${esc(real(g))}. Bis ${tagL0(g.date)}.`}</p>${t ? traj(g) : ''}${g.k == 'own' || g.k == 'bw' ? `${fld(`Neuer Stand (${esc(g.k == 'bw' ? 'kg' : g.unit || 'Wert')})`, 'g-cur', 'inputmode="decimal"')}<button class="p" data-act="gcur" data-id="${g.id}">Stand speichern</button>` : ''}${t ? fld(`Ziel ändern (${g.k == 'end' ? 'h:mm:ss' : g.k == 'own' ? esc(g.unit || 'Wert') : 'kg'})`, 'g-nt', `${g.k == 'end' ? '' : 'inputmode="decimal"'} value="${g.k == 'end' ? hms(g.target) : kT(g.target)}" data-gt="${g.id}"`) : ''}<b>Vorrang</b><div class="tog">${[
      [1, 'Hoch'],
      [2, 'Normal'],
      [3, 'Nebenbei'],
    ]
      .map(
        x =>
          `<button data-act="gprio" data-id="${g.id}" data-v="${x[0]}" aria-pressed="${(g.prio || 2) == x[0]}">${x[1]}</button>`,
      )
      .join(
        '',
      )}</div>${fld('Neues Datum', 'g-nd', `type="date" min="${add(today(), 1)}" value="${g.date}" data-gid="${g.id}"`)}<button data-act="delg" data-id="${g.id}">Ziel entfernen</button>`;
  },
});

// Ziel aus dem Formular lesen. Ein Text heißt: Das fehlt noch. Nur mit echt ändert sich dabei etwas
function zEntw(echt) {
  const c = ext.gc || 'lift',
    date = G('g-date');
  let g = { id: 'g' + uid(), k: c, date, prio: +G('g-prio'), d0: today() };
  if (!date || date <= today()) return 'Wähle ein Datum in der Zukunft.';
  if (c == 'lift') {
    g = {
      ...g,
      ex: G('g-ex'),
      target: num(G('g-target')),
      start: Math.round(e1(G('g-ex'), { kg: G('g-start'), reps: num(G('g-wd')) || 1 }) * 2) / 2,
    };
    if (num(G('g-wd')) > 12) return 'Trag höchstens 12 Wiederholungen ein, sonst wird die Schätzung ungenau.';
    if (!g.ex) return 'Wähle eine Übung.';
    if (!g.target || (!g.start && !own(g.ex))) return 'Trag ein, was du heute schaffst und was dein Ziel ist.';
    if (g.start >= g.target) return 'Dein Stand ist schon so gut wie das Ziel.';
    if (g.target > 600) return 'Prüfe das Gewicht, das wäre über dem Weltrekord.';
    if (echt) S.goals = S.goals.filter(x => !(x.k == 'lift' && x.ex == g.ex));
  }
  if (c == 'end') {
    const km = num(G('g-km')),
      fr = num(G('g-far'));
    g = { ...g, sport: G('g-sport'), km, target: Math.round(parseH(G('g-target'), km)), start: 0, v2: 1 };
    const rf = num(G('g-ref')) || km,
      st = parseH(G('g-start'), rf);
    if (st) g.start = Math.round(riegel(st, rf, km, END[g.sport].x));
    if (!(km > 0) || km > 1000) return 'Bitte eine Strecke in km eintragen.';
    const lo = { run: 125, bike: 50, swim: 520 }[g.sport];
    for (const v of [g.target, g.start])
      if (v && (v / km < lo || v / km > lo * 8))
        return 'Zeit und Strecke passen nicht zusammen. Schreib zum Beispiel 0:45:00 oder 3:30:00.';
    if (fr && echt) sp('far', { ...S.sp.far, [g.sport]: fr });
    if (g.target && g.start && g.start <= g.target) return 'Deine aktuelle Zeit ist schon schneller als das Ziel.';
  }
  if (c == 'hab') {
    g = { ...g, sport: G('g-sport2'), n: Math.round(num(G('g-n'))) };
    if (g.n < 1 || g.n > 14) return 'Trage 1 bis 14 Mal pro Woche ein.';
  }
  if (c == 'mus') g.mus = G('g-mus');
  if (c == 'bw') {
    g = { ...g, start: num(G('g-start')), target: num(G('g-target')) };
    if (g.start < 30 || g.target < 30 || g.start == g.target) return 'Bitte Gewicht heute und Ziel eintragen.';
    const P = { ...S.profile, weight: String(g.start) };
    if (G('g-age')) P.age = G('g-age');
    if (G('g-hgt')) P.height = G('g-hgt');
    const x = bwZiel(g.start, g.target, date, P);
    if (x?.d) {
      if (echt) $('g-date').value = x.d;
      return `Das wäre zu schnell. Ich habe den ${nice(x.d).replace(/^\S+ /, '')} ${x.d.slice(0, 4)} eingetragen. Passt das, speichere noch einmal.`;
    }
    if (x) return x.t;
    if (echt) S.profile = P;
    g.h = [[today(), g.start]];
    if (echt) S.goals = S.goals.filter(x => x.k != 'bw');
  }
  if (c == 'own') {
    g = { ...g, name: G('g-name'), unit: G('g-unit'), start: num(G('g-start')), target: num(G('g-target')), n: num(G('g-n')) };
    if (!g.name || g.start == g.target) return 'Bitte Namen, Stand und einen anderen Zielwert eintragen.';
    g.h = [[today(), g.start]];
  }
  return g;
}
// Einschätzung schon beim Ausfüllen
const zFb = () => {
  const e = $('g-fb'),
    g = e && zEntw();
  if (e)
    e.textContent =
      typeof g == 'string' || ['hab', 'mus', 'own'].includes(g.k) ? '' : `${gname(g)} bis ${nice(g.date)}: ${real(g)}.`;
};
document.addEventListener('input', () => sheet?.k == 'goal' && zFb());
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id == 'g-ex' && t.value) {
    const k = curLift(t.value);
    $('g-start').value = k ? kT(Math.round(k * 2) / 2) : '';
    zFb();
  }
  if (!t.dataset?.gt) return;
  const g = S.goals.find(x => x.id == t.dataset.gt),
    v = g.k == 'end' ? Math.round(parseH(t.value, g.km)) : num(t.value);
  if (!(v > 0) && g.k != 'own') return say('Trag bitte einen Zielwert ein.');
  if (v == startOf(g)) return say('Das ist dein Startwert. Nimm ein anderes Ziel.');
  if (g.k == 'lift' && v > 600) return say('Prüf bitte das Gewicht, das wäre über dem Weltrekord.');
  const x = g.k == 'bw' && bwZiel(curBW(g), v, g.date, S.profile);
  if (x) return say(x.t || `Bis ${nice(g.date)} wäre das zu schnell. Nimm zuerst ein späteres Datum.`);
  S.goals = S.goals.map(x => (x == g ? { ...x, target: v, fin: 0 } : x));
  saveS();
  openS('gview', { id: g.id });
  same();
  say('Ziel geändert.');
});
// Ein erreichtes Ziel wird genau einmal gefeiert
const zFeier = () => {
  const g = S.goals.find(
    g =>
      !g.fin &&
      (['lift', 'bw', 'own'].includes(g.k) || (g.k == 'end' && g.target)) &&
      /^Ziel erreicht/.test(real(g)) &&
      prog(g) >= 0.99,
  );
  if (!g) return;
  S.goals = S.goals.map(x => (x == g ? { ...x, fin: today() } : x));
  saveS();
  setTimeout(() => sheet || openS('zfin', { id: g.id }), 700);
};
const zMehr = g => rnd(g.target * 1.05 + 2, g.ex);
SH.zfin = d => {
  const g = S.goals.find(x => x.id == d.id);
  if (!g) return '';
  const w = Math.max(1, Math.round(diff(g.d0 || today(), today()) / 7));
  return `<h2 class="zfh">Ziel erreicht</h2>${zwK(g, 'z', 0)}<p>${esc(gname(g))}. Geschafft in ${w} ${w == 1 ? 'Woche' : 'Wochen'}.</p>${g.k == 'lift' ? `<button class="p" data-act="gneu" data-id="${g.id}">Nächstes Ziel: ${de(zMehr(g), 2)} kg</button>` : '<button class="p" data-sh="goal">Nächstes Ziel setzen</button>'}<button data-act="close">Stehen lassen</button><button class="txt" data-act="delg" data-id="${g.id}">Aus der Liste nehmen</button>`;
};
// ---------- Aktionen
const tg = (a, v) => (a.includes(v) ? a.filter(x => x != v) : [...a, v]),
  sp = (k, v) => {
    S.sp = { ...S.sp, [k]: v };
    bump();
  },
  parseH = (v, km) => {
    const a = String(v).trim();
    if (!a) return 0;
    const p = a.split(':').map(num);
    return p.length == 3
      ? p[0] * 3600 + p[1] * 60 + p[2]
      : p.length == 2
        ? (p[0] * 3600 + p[1] * 60) / ((p[0] * 3600 + p[1] * 60 > km * 1100 && p[0] > 9) || p[0] > 12 ? 60 : 1)
        : p[0] * 60;
  };
let cdT;
function countdown(f, s) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return f();
  const o = document.createElement('button');
  o.id = 'set';
  o.innerHTML = gr(sportOf(s), gnum(s)) + '<b></b>';
  document.body.append(o);
  paint();
  const w = ['Auf die<br>Plätze', 'Fertig', 'Los'];
  let i = 0,
    dn = 0;
  const end = () => {
      if (dn) return;
      dn = 1;
      clearInterval(cdT);
      o.remove();
      f();
    },
    st = () => {
      if (i > 2) return end();
      const b = document.createElement('b');
      b.innerHTML = w[i];
      o.lastChild.replaceWith(b);
      o.classList.toggle('z', i++ == 2);
      navigator.vibrate?.(i > 2 ? 60 : 18);
    };
  o.onclick = end;
  st();
  cdT = setInterval(st, 650);
}
const capU = () => {
  const c = $('cap');
  if (!c) return;
  let h = '',
    live = false,
    pc = 0;
  if (L && view != 'log') {
    const r = Math.ceil(((L.rt || 0) - Date.now()) / 1e3),
      n = (L.ex || []).reduce((a, e) => a + e.sets.filter(s => num(s.reps)).length, 0),
      t = (L.ex || []).reduce((a, e) => a + e.sets.length, 0);
    live = true;
    h = `<b>${r > 0 ? 'Pause ' + hms(r) : L.t0 ? hms((Date.now() - L.t0) / 1e3) : 'Offen'}</b><span>${esc(L.title || sportOf(L))}${t ? `, ${n} von ${t} Sätzen` : ''}</span>`;
  } else if (!L && !['onb', 'editor', 'zeiten', 'platz'].includes(view) && !(view == 'home' && scrollY < innerHeight * 1.4)) {
    const s = pauseT() ? null : planned(today())[0];
    if (s) {
      const [a, b] = (s.time || '').split(':').map(Number),
        m = s.time ? a * 60 + b - new Date().getHours() * 60 - new Date().getMinutes() : 0;
      pc = m > 0 ? Math.max(4, 100 - m / 7.2) : 100;
      h = `<b>${esc(s.title)}</b><span>${m > 0 ? (m < 60 ? `in ${m} Min.` : `in ${Math.floor(m / 60)} Std. ${m % 60 ? (m % 60) + ' Min.' : ''}`) : 'heute dran'}</span>`;
    }
  }
  c.classList.toggle('off', !h);
  c.classList.toggle('live', live);
  if (h) {
    c.style.setProperty('--p', pc);
    const x = '<i></i>' + h;
    if (c.dataset.h != x) {
      c.dataset.h = x;
      c.innerHTML = x;
    }
  }
};
setInterval(() => capU(), 1000);
let sf = 0;
addEventListener(
  'scroll',
  () => {
    if (sf) return;
    sf = requestAnimationFrame(() => {
      sf = 0;
      capU();
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      document.querySelectorAll('.hero>.gr').forEach(g => {
        const r = g.getBoundingClientRect();
        if (r.bottom < -50 || r.top > innerHeight + 50) return;
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        g.style.setProperty('--rot', p * -14 + 'deg');
        g.style.setProperty('--ty', p * -46 + 'px');
      });
    });
  },
  { passive: true },
);
// Regler: erst am Ende startet das Training, sonst federt er zurück
document.addEventListener('input', e => {
  const s = e.target.closest?.('.slide');
  if (!s) return;
  const v = +e.target.value;
  s.classList.remove('back');
  s.style.setProperty('--v', v / 100);
  if (v > 92 && !s.dataset.go) {
    s.dataset.go = 1;
    navigator.vibrate?.(30);
    A.start({ dataset: { k: s.dataset.k, d: s.dataset.d } });
    setTimeout(() => {
      delete s.dataset.go;
      e.target.value = 0;
      s.style.setProperty('--v', 0);
    }, 600);
  }
});
document.addEventListener('change', e => {
  const s = e.target.closest?.('.slide');
  if (!s || s.dataset.go) return;
  const v = +e.target.value;
  e.target.value = 0;
  s.classList.add('back');
  s.style.setProperty('--v', 0);
  if (v < 14) {
    s.classList.add('nudge');
    setTimeout(() => s.classList.remove('nudge'), 520);
  }
});
document.addEventListener('pointerdown', e => {
  const r = e.target.closest?.('.slide input');
  if (r && e.clientX > r.getBoundingClientRect().left + 90) {
    e.preventDefault();
    const s = r.parentElement;
    s.classList.add('nudge');
    setTimeout(() => s.classList.remove('nudge'), 520);
  }
});
// Mit dem Finger über Diagramme fahren
const scrub = e => {
  const s = e.target.closest?.('.scr');
  if (!s) return;
  const t = JSON.parse(s.dataset.t),
    r = s.getBoundingClientRect(),
    i = cap(Math.floor(((e.clientX - r.left) / r.width) * t.length), 0, t.length - 1);
  if (s.dataset.i == i) return;
  s.dataset.i = i;
  [...s.children].forEach((g, j) => (g.style.opacity = j == i ? 1 : 0.35));
  s.parentElement.querySelector('.scv').textContent = t[i];
};
document.addEventListener('pointermove', scrub);
document.addEventListener('pointerdown', scrub);
document.addEventListener('pointerout', e => {
  const s = e.target.closest?.('.scr');
  if (s && !s.contains(e.relatedTarget)) {
    [...s.children].forEach(g => (g.style.opacity = ''));
    delete s.dataset.i;
  }
});
document.addEventListener('input', e => {
  const m = e.target.dataset?.m;
  if (m && L) {
    L.m = { ...L.m, [m]: e.target.value };
    keep();
  }
});
document.addEventListener('change', async e => {
  if (e.target.id != 'pf' || !e.target.files[0]) return;
  const s = ext.pl;
  say('Dein Bild wird entwickelt …');
  try {
    const b = await fotoLook(e.target.files[0], ext.fcol);
    await mput('foto-' + s, b);
    delete fotoU[s];
    LS('ap-foto', { ...FOTO(), [s]: 1 });
    render();
    scrollTo(0, 0);
    say('Dein Platz hat jetzt dein Bild.');
  } catch (x) {
    say('Das Bild lässt sich hier nicht verarbeiten. Versuche es als JPEG oder PNG.');
  }
});
Object.assign(A, {
  platz(b) {
    ext.pl = b.dataset.v;
    go('platz');
  },
  mini() {
    go('home');
  },
  cap() {
    L
      ? go('log')
      : (() => {
          const s = planned(today())[0];
          s && openS('ses', { k: s.orig, d: s.date });
        })();
  },
  favsp(b) {
    S.sports = tg(S.sports, b.dataset.v);
    saveS();
    same();
  },
  nofoto() {
    const f = FOTO();
    delete f[ext.pl];
    LS('ap-foto', f);
    mput('foto-' + ext.pl).catch(() => {});
    same();
  },
  gearsp() {
    const s = ext.pl;
    ext.gear.sport = { Krafttraining: 'Fitnessstudio', Radfahren: 'Rennrad' }[s] || s;
    ext.gshow = 0;
    go('kaufen');
  },
  zauf(b) {
    ext.za = ext.za === +b.dataset.i ? null : +b.dataset.i;
    same();
  },
  day3(b) {
    const i = b.dataset.i,
      k = avK(),
      l = zTeile(S[k][i]);
    if (l.length > 3) return;
    l.push({ time: l.some(y => y.time < '12:00') ? (l.length > 1 ? '12:00' : '18:00') : '07:00', min: 45, fix: '' });
    S[k] = { ...S[k], [i]: zTag(l) };
    bump();
    same();
  },
  zraus(b) {
    const i = b.dataset.i,
      k = avK();
    S[k] = { ...S[k], [i]: zTag(zTeile(S[k][i]).filter((_, j) => j != b.dataset.j)) };
    bump();
    same();
  },
  // Zeiten übernehmen: vom Tag davor oder für alle Wochentage. Feste Termine bleiben, wo sie sind
  zkop(b) {
    const i = +b.dataset.i,
      k = avK(),
      frei = a => zTeile(a).map(y => ({ ...y, fix: '' })),
      fest = a => zTeile(a).some(y => y.fix),
      o = { ...S[k] };
    if (b.dataset.v == 'wo') {
      for (let q = 0; q < 5; q++) if (q != i && !fest(o[q])) o[q] = zTag(frei(S[k][i]));
      say('Für Montag bis Freitag übernommen. Tage mit festem Termin bleiben.');
    } else o[i] = zTag(frei(S[k][b.dataset.v]));
    S[k] = o;
    bump();
    same();
  },
  gall() {
    ext.gall = 1;
    same();
  },
  allsp() {
    readO();
    shAll = true;
    same();
  },
  lvl(b) {
    readO();
    sp('lvl', +b.dataset.v);
    same();
  },
  eq(b) {
    readO();
    sp('eq', tg(S.sp.eq, b.dataset.v));
    same();
  },
  lim(b) {
    readO();
    sp('lim', tg(S.sp.lim, b.dataset.v));
    same();
  },
  alg(b) {
    readO();
    sp('alg', tg(S.sp.alg, b.dataset.v));
    same();
  },
  diet(b) {
    readO();
    sp('diet', b.dataset.v);
    same();
  },
  nofood(b) {
    readO();
    sp('no', tg(S.sp.no, b.dataset.v));
    same();
  },
  abw(b) {
    ext.ab = b.dataset.v;
    same();
  },
  ubs() {
    readB();
    if (saveS()) {
      go('ich');
      say('Gespeichert. Plan und Essen sind angepasst.');
    }
  },
  reonb() {
    ext.step = 0;
    go('onb');
  },
  feel(b) {
    S.feel = { d: today(), v: b.dataset.v };
    saveS();
    same();
    if (b.dataset.v == 'müde') say('Dein Training heute ist jetzt leichter.');
  },
  start(b) {
    const s = planned(b.dataset.d).find(x => x.orig == b.dataset.k);
    if (!s) return;
    closeS();
    const f = () =>
      newL({
        plan: s.orig,
        date: s.date > today() ? today() : s.date,
        type: s.type,
        sport: s.sport || '',
        title: s.title,
        km: '',
        ...(s.fix && s.est ? { dur: String(s.est) } : {}),
        ex: (s.ex || []).map(e => {
          const l = lastEx(e.id)?.e,
            n = {
              id: e.id,
              goalReps: e.reps,
              sg: e.sg,
              sets: Array.from({ length: e.sets }, (_, j) => ({
                kg: '',
                reps: '',
                pk: e.kg || num((l?.sets[j] || l?.sets.at(-1))?.kg) || null,
                pr: e.reps,
              })),
            };
          if (l?.wu) n.wu = lWarm(n);
          return n;
        }),
      });
    s.fix ? f() : countdown(f, s);
  },
  gc(b) {
    ext.gc = b.dataset.v;
    openS('goal');
  },
  gprio(b) {
    S.goals = S.goals.map(g => (g.id == b.dataset.id ? { ...g, prio: +b.dataset.v } : g));
    saveS();
    openS('gview', { id: b.dataset.id });
    same();
  },
  addg() {
    const g = zEntw(1);
    if (typeof g == 'string') return say(g);
    S.goals = [...S.goals, g];
    bump();
    if (view == 'onb' || saveS()) {
      closeS();
      same();
      say('Ziel gespeichert.');
    }
  },
  gda(b) {
    $('g-date').value = add(today(), b.dataset.v * 7);
    zFb();
  },
  tri() {
    const date = G('g-date');
    if (!date || date <= today()) return say('Wähle zuerst das Datum.');
    S.goals = [
      ...S.goals.filter(g => g.k != 'end'),
      ...[
        ['swim', 1.5],
        ['bike', 40],
        ['run', 10],
      ].map(([s, km]) => ({ id: 'g' + uid(), k: 'end', sport: s, km, target: 0, start: 0, v2: 1, date, prio: 2, d0: today() })),
    ];
    if (saveS()) {
      closeS();
      same();
      say('Drei Bahnen für deinen Triathlon angelegt.');
    }
  },
  gcur(b) {
    const v = num(G('g-cur'));
    if (!v) return say('Trage deinen neuen Stand ein.');
    S.goals = S.goals.map(g =>
      g.id == b.dataset.id ? { ...g, cur: v, h: [...(g.h || []).filter(x => x[0] != today()), [today(), v]].slice(-60) } : g,
    );
    if (S.goals.find(g => g.id == b.dataset.id).k == 'bw') S.profile = { ...S.profile, weight: String(v) };
    saveS();
    closeS();
    same();
    zFeier();
  },
  gneu(b) {
    const g = S.goals.find(x => x.id == b.dataset.id);
    ext.gc = 'lift';
    openS('goal', { ex: g.ex, target: zMehr(g) });
    zFb();
  },
  delg(b) {
    const alt = S.goals,
      fest = () => {
        bump();
        view == 'onb' || saveS();
        same();
      };
    S.goals = S.goals.filter(g => g.id != b.dataset.id);
    closeS();
    fest();
    sayZ('Ziel entfernt.', () => {
      S.goals = alt;
      fest();
    });
  },
  sport(b) {
    readO();
    S.sports = tg(S.sports, b.dataset.v);
    same();
  },
  ostep(b) {
    const n = ext.step + +b.dataset.n,
      vor = +b.dataset.n > 0;
    if (n > 4) return A.oend();
    // Gute Vorgaben statt leerer Seiten: jede gewählte Sportart zweimal pro Woche und ab heute jeden zweiten Tag
    if (vor && n == 1) {
      const a = S.goals.filter(g => !g.auto || S.sports.includes(g.auto));
      if (!S.onb && !a.some(g => !g.auto))
        for (const x of S.sports.slice(0, 4)) if (!a.some(g => g.auto == x)) a.push(zqNeu(zQ(x).at(-1), x));
      S.goals = a;
    }
    if (vor && n == 3 && !Object.values(S.avail).some(a => a.on))
      S.avail = Object.fromEntries([0, 2, 4].map(i => [(wd(today()) + i) % 7, { on: true, time: '18:00', min: 60, fix: '' }]));
    if (n == 4) S.start = S.start || today();
    bump();
    if (S.onb) saveS();
    ext.step = n;
    render();
    scrollTo(0, 0);
  },
  oend(b) {
    const s = planned(today())[0];
    S.onb = 1;
    S.start = S.start || today();
    for (const g of S.goals) delete g.auto;
    if (!saveS()) return;
    LS('ap-onb', null);
    ext.step = 0;
    go(b?.dataset.v == 'split' ? 'split' : 'home');
    if (b?.dataset.v == 'start' && s) A.start({ dataset: { k: s.orig, d: s.date } });
  },
  oskip() {
    S.onb = 1;
    saveS();
    LS('ap-onb', null);
    ext.step = 0;
    go('home');
  },
  zq(b) {
    const x = b.dataset.s,
      q = zQ(x)[b.dataset.i],
      h = zqHat(q[1]);
    // Ein eigenes Ziel ersetzt die Vorgabe für diese Sportart
    S.goals = h ? S.goals.filter(g => g != h) : [...S.goals.filter(g => g.auto != x), zqNeu(q)];
    bump();
    same();
  },
  oeq(b) {
    ext.oheim = b.dataset.v == 'heim';
    sp('eq', b.dataset.v == 'studio' ? ['studio'] : b.dataset.v == 'ohne' ? [] : S.sp.eq.filter(e => e != 'studio'));
    same();
  },
  odau(b) {
    S.avail = Object.fromEntries(Object.entries(S.avail).map(([i, a]) => [i, a.fix ? a : { ...a, min: +b.dataset.v }]));
    bump();
    same();
  },
  ofix(b) {
    const i = b.dataset.i,
      a = S.avail[i] || { time: '18:00' },
      an = a.on && a.fix == b.dataset.v;
    S.avail = { ...S.avail, [i]: an ? { ...a, on: false, fix: '' } : { ...a, on: true, min: 90, fix: b.dataset.v } };
    bump();
    same();
  },
  day(b) {
    const i = b.dataset.i,
      k = S.sp.ab && ext.ab ? 'availB' : 'avail',
      v = [1, 2, 3, 4, 5, 6].map(q => S[k]?.[(i - q + 7) % 7]).find(x => x?.on && !x.fix),
      a = S[k]?.[i] || { time: v?.time || '18:00', min: v?.min || 60 };
    S[k] = { ...S[k], [i]: { ...a, on: !a.on } };
    bump();
    same();
  },
  avail() {
    S.start = S.start || today();
    saveS() && (go('plan'), say('Zeiten gespeichert.'));
  },
  body() {
    readB();
    saveS();
    say(nutri() ? 'Gespeichert.' : 'Bitte Alter, Größe und Gewicht prüfen.');
    same();
  },
  shbib() {
    const s = score();
    openS('compose', { t: `Mein Athletes Place Index ${s.t}: ${s.v.map(x => x.join(' ')).join(', ')}` });
  },
});
const copyT = (t, m) =>
  navigator.clipboard
    .writeText(t)
    .then(() => say(m))
    .catch(() => say('Kopieren wurde blockiert.'));
document.addEventListener('change', e => {
  const t = e.target,
    d = t.dataset;
  if (d.far) {
    readO();
    sp('far', { ...S.sp.far, [d.far]: num(t.value) });
    same();
  } else if (d.sp) {
    readO();
    sp(d.sp, t.checked);
    same();
  } else if (t.id == 'f-no' && t.value) {
    readO();
    sp('no', [...S.sp.no, t.value]);
    same();
  } else if ('gsp' in d) {
    ext.gsp = t.value;
    openS('goal');
  } else if (d.gid && t.value > today()) {
    S.goals = S.goals.map(g => (g.id == d.gid ? { ...g, date: t.value } : g));
    saveS();
    openS('gview', { id: d.gid });
    same();
  }
});

const NAV = [['home', 'home', 'Home'], ['plan', 'cal', 'Plan'], 0, ['community', 'com', 'Community'], ['ich', 'me', 'Du']],
  PAR = {
    plaene: 'plan',
    editor: 'plan',
    uebungen: 'plan',
    krank: 'ich',
    daten: 'ich',
    zeiten: 'plan',
    gruppe: 'community',
    fertig: 'home',
    statistik: 'ich',
    essen: 'ich',
    koerper: 'ich',
    technik: 'ich',
    kaufen: 'ich',
    profil: 'ich',
    plaetze: 'ich',
    platz: 'ich',
    ueber: 'ich',
  };
