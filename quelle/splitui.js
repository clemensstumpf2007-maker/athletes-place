// Athletes Place: Split wählen, Empfehlung für alle Sportarten zusammen, eigener Split
Object.assign(PAR, { split: 'plan', tagesform: 'home' });
const spWk = () => add(mon(today()), S.start ? 7 : 0),
  spDs = () => demands(spWk()),
  spBar = (k, sp) => `<span class="spd">${sp.d.map(y => `<i>${esc(spDay(k, y))}</i>`).join('')}</span>`;
const spMix = ds => {
  const g = ds.find(d => d.k == 'gym'),
    e = ds.filter(d => END[d.k]),
    b = ds.some(d => d.k == 'run' || d.k == 'bike' || (d.k == 'hab' && SPO(d.sport)[3])),
    o = [];
  if (g && b) o.push('Beintag und harte Ausdauertage liegen nach Möglichkeit nicht direkt hintereinander.');
  if (e.length > 1) o.push('Harte Einheiten verteilen sich auf alle Sportarten, nicht auf eine Hälfte der Woche.');
  if (ds.length > 2) o.push('Bei vielen Sportarten reicht pro Sportart weniger, wichtige Ziele bekommen mehr Einheiten.');
  return o;
};
V.split = () => {
  const ds = spDs(),
    P0 = spPlatz(),
    v = +(ext.sv || 0),
    em = spWahl(ds, 1, v),
    wa = spWahl(ds),
    sum = wa.reduce((a, x) => a + x.n, 0),
    es = em.reduce((a, x) => a + x.n, 0),
    w = week(spWk()),
    gl = ds.every((d, i) => S.split?.[spKeyD(d)] == em[i].sp.id),
    oz = S.sports.filter(s => !ds.some(d => spName(spKeyD(d)) == s || (d.k == 'gym' && s == 'Krafttraining'))).slice(0, 4);
  return (
    bk('Dein Split', 'plaene') +
    `<p>Du musst nicht an jedem möglichen Tag trainieren. Wähle pro Sportart, wie sich deine Woche aufteilt.</p>${S.plan?.mode == 'fix' ? `<div class="note"><b>Gerade läuft „${esc(S.plan.name)}“</b><p>Sobald du hier einen Split wählst, übernimmt wieder der automatische Plan.</p></div>` : ''}
 <section class="card sprec"><span class="chip">Empfohlen für dich</span><h2>${es} ${es == 1 ? 'Einheit' : 'Einheiten'} pro Woche</h2><div class="seg">${[
   ['-2', 'Weniger'],
   ['0', 'Empfohlen'],
   ['2', 'Mehr'],
 ]
   .map(x => `<button data-act="set" data-n="sv" data-v="${x[0]}" aria-pressed="${v == +x[0]}">${x[1]}</button>`)
   .join(
     '',
   )}</div>${ds.map((d, i) => `<div class="spz"><b>${em[i].n}× ${esc(spName(spKeyD(d)))}: ${esc(em[i].sp.n)}</b>${spBar(spKeyD(d), em[i].sp)}<p class="mut">${esc(em[i].why || '')}</p></div>`).join('')}${spMix(
   ds,
 )
   .map(t => `<p class="mut">${t}</p>`)
   .join(
     '',
   )}<button class="p" data-act="spalle" ${gl ? 'disabled' : ''}>${gl ? 'Ist übernommen' : 'So übernehmen'}</button></section>
 <h2>Selbst wählen</h2>${ds
   .map((d, i) => {
     const k = spKeyD(d),
       x = wa[i];
     return `<button class="pick" data-sh="splitw" data-id="${esc(k)}"><b>${esc(spName(k))}</b><span>${x.n}× pro Woche, ${esc(x.sp.n)}${x.own ? '' : ' (automatisch)'}</span>${spBar(k, x.sp)}</button>`;
   })
   .join(
     '',
   )}${oz.length ? `<p class="mut">Für ${oz.map(esc).join(', ')} hast du noch kein Ziel. Mit einem Ziel kannst du auch dafür einen Split wählen.</p><button data-sh="goal">Ziel hinzufügen</button>` : ''}
 <section class="card"><h2>Trainingstage pro Woche</h2><div class="seg">${[0, 2, 3, 4, 5, 6].map(n => `<button data-act="sptage" data-v="${n}" aria-pressed="${(S.tage || 0) == n}">${n || 'Automatisch'}</button>`).join('')}</div><p class="mut">${S.start && w.tage && w.moegl ? `Zeit hast du an ${w.moegl} ${w.moegl == 1 ? 'Tag' : 'Tagen'}, feste Termine eingerechnet. Nächste Woche trainierst du an ${w.tage}${w.moegl > w.tage ? ', der Rest ist frei' : ''}.` : `Zeit hast du an ${P0.tage} ${P0.tage == 1 ? 'Tag' : 'Tagen'}.`}</p>${sum > P0.n && P0.n ? `<div class="note"><b>Das passt noch nicht ganz</b><p>${sum} Einheiten gewählt, Platz ist für ${P0.n}. Die Einheiten wechseln sich dann ab.</p></div>` : ''}${S.start && ds.length && S.plan?.mode != 'fix' && w.ds && w.ds.every(d => !d.got) ? `<div class="note"><b>Kein Platz neben deinen festen Terminen</b><p>Wähle mehr Trainingstage oder trag mehr Zeiten ein.</p></div>` : ''}<button data-go="zeiten">Zeiten ändern</button></section>
 ${
   S.start && S.plan?.mode != 'fix'
     ? `<section class="card"><h2>So sieht deine nächste Woche aus</h2>${[0, 1, 2, 3, 4, 5, 6]
         .map(i => {
           const d = add(spWk(), i),
             l = keysOf(d)
               .map(k => w.days[k])
               .filter(Boolean);
           return `<div class="it"><span class="chip">${WD[i]}</span><div>${l.length ? l.map(s => `<b>${esc(s.title)}</b>`).join('') : '<span class="mut">Frei</span>'}</div></div>`;
         })
         .join('')}</section>`
     : ''
 }<button data-act="newplan">Ganzen Plan selbst bauen</button>`
  );
};
SH.splitw = d => {
  const k = d.id,
    ds = spDs(),
    q = ds.find(x => spKeyD(x) == k);
  if (!q) return '<p>Dafür gibt es gerade kein Ziel.</p>';
  const em = spWahl(ds, 1)[ds.indexOf(q)],
    cur = S.split?.[k],
    f = +(ext.sn || 0),
    l = spList(k),
    ns = [...new Set(l.map(x => x.d.length))].sort(),
    eg = typeof cur == 'object' && cur,
    z = x =>
      `<button class="pick" data-act="spnimm" data-k="${esc(k)}" data-v="${x.id}" aria-pressed="${cur == x.id}">${x.id == em.sp.id ? '<span class="chip leo"><b>Empfohlen</b></span>' : ''}<b>${esc(x.n)}</b><span>${x.d.length}× pro Woche. ${esc(x.x)}${x.l > S.sp.lvl ? ' Eher für Erfahrene.' : ''}</span>${spBar(k, x)}</button>`;
  return `<h2>Split für ${esc(spName(k))}</h2><p class="mut">${esc(em.why || '')}</p><div class="seg"><button data-act="spn" data-id="${esc(k)}" data-v="0" aria-pressed="${!f}">Alle ${l.length}</button>${ns.map(n => `<button data-act="spn" data-id="${esc(k)}" data-v="${n}" aria-pressed="${f == n}">${n}×</button>`).join('')}</div><button class="pick" data-act="spnimm" data-k="${esc(k)}" data-v="" aria-pressed="${!cur}"><b>Automatisch</b><span>Passt sich deinen Zielen, Zeiten und anderen Sportarten an.</span></button><button class="pick" data-sh="spliteig" data-id="${esc(k)}" aria-pressed="${!!eg}"><b>Eigener Split</b><span>${eg ? esc(short(eg.e.replace(/\n/g, ' · '), 90)) : 'Schreib ihn so auf, wie du ihn trainierst.'}</span></button>${[
    ...l,
  ]
    .filter(x => !f || x.d.length == f)
    .sort((a, b) => (b.id == em.sp.id) - (a.id == em.sp.id))
    .map(z)
    .join('')}`;
};
const SPB = {
  gym: 'Push: Brust, Schulter, Trizeps\nPull: Rücken, Bizeps\nBeine\nOberkörper: Bankdrücken 4x6, Klimmzüge 3x8, Schulterdrücken 3x10',
  run: 'Locker 8 km\nIntervalle 6x800 m\nLang 16 km',
  bike: 'Locker 60 min\nIntervalle 5x4 min\nLang 80 km',
  swim: 'Technik 1,5 km\nIntervalle 10x100 m\nLang 2,5 km',
};
const spVor = (k, t) => {
  const l = spLies(k, t);
  return l.length
    ? `<h3>So verstehe ich das: ${l.length}× pro Woche</h3>${l.map((x, i) => `<div class="it"><span class="chip">${i + 1}</span><div><b>${esc(x.t)}</b><span class="mut">${k == 'gym' ? (x.ex ? x.ex.map(e => `${esc(EX[e.id])} ${e.sets} × ${e.reps}`).join(', ') + (x.ex.length < 3 ? '. Der Rest wird passend ergänzt.' : '') : x.voll ? 'Ganzkörper, weil ich keine Muskelgruppe erkenne' : x.m.length > 9 ? 'Ganzkörper' : x.m.map(m => MU[m]).join(', ')) : END[k] ? `${Object.values(SUBN[k]).find(s => s[0] == x.s)[1]}${x.km ? `, ${de(x.km)} km` : x.min ? `, ${x.min} Min.` : ', Umfang rechnet die App'}` : x.min ? x.min + ' Min.' : 'Dauer nach deiner Zeit'}</span></div></div>`).join('')}`
    : '<p class="mut">Schreib pro Zeile ein Training.</p>';
};
SH.spliteig = d => {
  const k = d.id,
    c = S.split?.[k],
    t = typeof c == 'object' && c ? c.e : '';
  return `<h2>Eigener Split: ${esc(spName(k))}</h2><label for="sp-e">Ein Training pro Zeile, höchstens sieben<textarea id="sp-e" data-k="${esc(k)}" rows="6" maxlength="1200" placeholder="${esc(SPB[k] || 'Technik: Aufschlag 45 min\nMatch\nBeinarbeit 30 min')}">${esc(t)}</textarea></label><p class="mut">${k == 'gym' ? 'Muskelgruppen reichen. Schreibst du Übungen mit Sätzen dazu, zum Beispiel „Bankdrücken 4x8“, nimmt der Plan genau diese.' : END[k] ? 'Mit Kilometern oder Minuten gilt genau das. Ohne passt die App den Umfang an.' : 'Mit Minuten gilt genau diese Dauer.'}</p><div id="sp-v" aria-live="polite">${spVor(k, t)}</div><button class="p" data-act="speig" data-k="${esc(k)}">Übernehmen</button><button data-sh="splitw" data-id="${esc(k)}">Zurück zur Auswahl</button>`;
};
document.addEventListener('input', e => {
  if (e.target.id == 'sp-e' && $('sp-v')) $('sp-v').innerHTML = spVor(e.target.dataset.k, e.target.value);
});
const spSetz = (k, v) => {
  const o = { ...S.split };
  if (v) o[k] = v;
  else delete o[k];
  S.split = o;
  S.plan = { mode: 'auto' };
  S.start = S.start || today();
  return saveS();
};
Object.assign(A, {
  spalle() {
    const ds = spDs(),
      em = spWahl(ds, 1, +(ext.sv || 0));
    S.split = { ...S.split, ...Object.fromEntries(ds.map((d, i) => [spKeyD(d), em[i].sp.id])) };
    S.plan = { mode: 'auto' };
    S.start = S.start || today();
    if (saveS()) {
      same();
      say('Übernommen. Dein Plan ist angepasst.');
    }
  },
  spn(b) {
    ext.sn = +b.dataset.v;
    openS('splitw', { id: b.dataset.id });
  },
  spnimm(b) {
    if (spSetz(b.dataset.k, b.dataset.v)) {
      closeS();
      same();
      say('Dein Plan ist angepasst.');
    }
  },
  speig(b) {
    const k = b.dataset.k,
      t = G('sp-e');
    if (!spLies(k, t).length) return say('Schreib mindestens ein Training auf.');
    if (spSetz(k, { e: t.slice(0, 1200) })) {
      closeS();
      view == 'split' ? same() : go('split');
      say('Dein eigener Split ist drin.');
    }
  },
  sptage(b) {
    S.tage = +b.dataset.v;
    saveS();
    same();
  },
});
// Einstiege: Plan, Zeiten, nach der Einrichtung
{
  const p0 = V.plaene;
  V.plaene = () => {
    const ds = spDs(),
      wa = spWahl(ds);
    return p0()
      .replace(
        '</h1></div>',
        `</h1></div><button class="pick sprb" data-go="split"><b>Dein Split</b><span>${S.plan?.mode == 'fix' ? 'Aus Zielen und Sportarten zusammenstellen' : ds.map((d, i) => `${wa[i].n}× ${esc(spName(spKeyD(d)))}`).join(', ')}. Ändern, vergleichen oder selbst schreiben.</span></button>`,
      )
      .replace(/<span>(\d+)× von ideal (\d+)×<\/span>/g, (m, a, b) => `<span>${a == b ? a + '×' : `${a}× von ${b}×`}</span>`);
  };
}
