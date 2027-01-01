// athletesplace Pro: Fotos zuerst. Startseite mit Wochen-Stories, Profil mit Raster und der Vollbild-Feed „Für dich“.
P.send = 'M21 3L3 10l7 3 3 7zM10 13L21 3';
P.info = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v5M12 7.500v.1';
P.grid = 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z';
const short = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const wVal = w =>
  w.km
    ? de(w.km, 1) + ' km'
    : w.type == 'gym' && w.ex?.length
      ? vol(w) >= 1000
        ? de(vol(w) / 1000) + ' t'
        : w.ex.length + ' Übungen'
      : Math.round((w.sec || 0) / 60) + ' Min.';
// ---------- Wochen-Stories
const weekD = () => Array.from({ length: 7 }, (_, i) => add(mon(today()), i));
const dayS = k => {
  const d = W.filter(w => w.date == k),
    p = planned(k);
  return { k, d, p, sp: d[0] ? fSp(d[0]) : p[0] ? fSp(p[0]) : null };
};
// Kurzer Wert fürs Wochenband: Kilometer, Tonnen oder Minuten
const wKurz = (w, d) =>
    d && w.type == 'gym' && vol(w) >= 1000
      ? de(vol(w) / 1000) + ' t'
      : w.km
        ? de(w.km, w.km < 10 ? 1 : 0) + ' km'
        : `${Math.round(d ? (w.sec || 0) / 60 : w.est || 0)} Min.`,
  dayC = x => {
    const w = x.d[0] || x.p[0],
      n = x.d.length + x.p.length;
    return `<button class="dst ${x.k == today() ? 'now' : ''} ${x.d.length ? 'ok' : ''} ${x.sp ? '' : 'off'}" data-act="svo" data-v="${x.k}" aria-label="${nice(x.k)}${x.d.length ? ', geschafft' : x.p.length ? ', geplant: ' + esc(x.p[0].title) : ', frei'}">${x.sp ? pImg(x.sp, x.d[0]?.id || x.k) : ''}<b>${WD[wd(x.k)]}</b>${x.d.length ? `<i>${ic('ok')}</i>` : n > 1 ? `<i class="n">${n}</i>` : ''}<small>${w ? wKurz(w, x.d.length) : 'frei'}</small></button>`;
  };
let svT,
  svI = 0;
const svDays = () => weekD().map(dayS);
function svShow() {
  const e = $('sv'),
    L1 = svDays(),
    x = L1[svI],
    p = x.p[0],
    w = x.d[0],
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  clearTimeout(svT);
  e.hidden = false;
  document.body.style.overflow = 'hidden';
  e.innerHTML = `<div class="svi">${pImg(x.sp || 'Yoga', w?.id || x.k, '', 1)}</div><button class="svl" data-act="svn" data-n="-1" aria-label="Vorheriger Tag"></button><button class="svr" data-act="svn" data-n="1" aria-label="Nächster Tag"></button><div class="svb">${L1.map((_, i) => `<i class="${i < svI ? 'on' : i == svI ? (calm ? 'on' : 'run') : ''}"></i>`).join('')}</div><div class="svh"><b>${x.k == today() ? 'Heute' : nice(x.k)}</b><button class="ico gl" data-act="svx" aria-label="Schließen">${ic('x')}</button></div><div class="svt"><h2 lang="de">${esc(w ? w.title : p ? p.title : 'Frei')}</h2>${
    w
      ? `<p>Geschafft: ${wVal(w)}${w.sec ? ', ' + Math.round(w.sec / 60) + ' Min.' : ''}</p><button class="p" data-act="result" data-id="${w.id}">Auswertung</button>`
      : p
        ? `<p>${meta(p)
            .map(m => (typeof m[0] == 'string' ? m[0] : m.join(' ')))
            .join(', ')}${p.time ? ', ' + esc(p.time) + ' Uhr' : ''}</p>${p.pnote ? `<p>${esc(p.pnote)}</p>` : ''}${
            x.p.length > 1
              ? `<p>Danach: ${x.p
                  .slice(1)
                  .map(s => esc(s.title))
                  .join(', ')}</p>`
              : ''
          }${x.k == today() ? `<button class="p" data-act="svs" data-k="${p.orig}" data-d="${p.date}">Starten</button>` : `<button class="gl" data-act="svd" data-k="${p.orig}" data-d="${p.date}">Ansehen</button>`}`
        : `<p>${x.k < today() ? 'An diesem Tag war nichts eingetragen.' : 'Erholung macht dich stärker.'}</p>`
  }</div>`;
  if (!calm) svT = setTimeout(() => (svI < 6 ? (svI++, svShow()) : svX()), 6000);
}
const svX = () => {
  clearTimeout(svT);
  $('sv').hidden = true;
  $('sv').innerHTML = '';
  document.body.style.overflow = '';
};
// Eigenes Training als Bild: antippen zeigt die Auswertung
const wZu = w =>
  `<div class="zk"><button data-act="result" data-id="${w.id}">${pImg(fSp(w), w.id)}<b class="big">${wVal(w)}</b><span>${esc(w.title)}</span><small>${w.date == today() ? 'heute' : nice(w.date)}</small>${prs(w).length ? '<i class="chip leo"><b>Neuer PR</b></i>' : ''}</button><button class="ico gl" data-act="tbild" data-id="${w.id}" aria-label="${esc(w.title)} als Bild teilen">${ic('send')}</button></div>`;
const TILES = [
  ['essen', 'food', 'Essen'],
  ['uebungen', 'gym', 'Übungen'],
  ['koerper', 'body', 'Schmerz und Stärkung'],
  ['krank', 'heart', 'Krank'],
  ['c:karte', 'map', 'Karte'],
  ['daten', 'imp', 'Daten und Uhr'],
  ['statistik', 'stat', 'Statistik'],
  ['technik', 'tech', 'Technik-Check'],
  ['kaufen', 'bag', 'Ausrüstung'],
];
const tileH = (x = [], ohne = []) =>
  `<div class="tiles">${[...TILES, ...x]
    .filter(t => !ohne.includes(t[0]))
    .map(
      t =>
        `<button ${t[0].startsWith('c:') ? `data-act="com" data-v="${t[0].slice(2)}"` : t[0].startsWith('s:') ? `data-sh="${t[0].slice(2)}"` : `data-go="${t[0]}"`}>${ic(t[1])}${t[2]}</button>`,
    )
    .join('')}</div>`;
const upB = () => {
  const un = unread();
  return `${KT?.web ? KT.knopf() : ''}<button class="ico gl" style="position:relative" data-act="inbox" aria-label="Nachrichten, ${un} neu">${ic('bell')}${un ? `<span class="cnt">${un}</span>` : ''}</button>`;
};
// Startseite aus festen Plätzen: Hier steht die Reihenfolge, spätere Dateien hängen ihre Teile mit hPlatz ein.
// Was eine Fläche hat, will etwas von dir (Frage oder Knopf), alles andere liegt direkt auf dem Grund
const hPlatz = (h, n, x) => (x ? h.replace(`<!--${n}-->`, () => `${x}<!--${n}-->`) : h),
  hZeile = (i, t, u, a, c = '') =>
    `<button class="hz ${c}" ${a}>${i}<span><b>${t}</b>${u ? `<small>${u}</small>` : ''}</span>${ic('next')}</button>`,
  nxZ = s =>
    `<button class="nz ${cls(s)}" data-sh="ses" data-k="${s.orig}" data-d="${s.date}"><b>${WD[wd(s.date)]}<small>${dt(s.date).getDate()}.</small></b><span><b>${esc(s.title)}</b><small>${s.time && planned(s.date).length > 1 ? esc(s.time) + ' Uhr, ' : ''}${meta(
      s,
    )
      .map(m => (typeof m[0] == 'string' ? m[0] : m.join(' ')))
      .join(', ')}</small></span>${ic('next')}</button>`;
V.home = () => {
  const pl = planned(today()),
    done = W.filter(w => w.date == today()),
    nx = upcoming(4).filter(s => s.date != today()),
    st = Object.keys(storyBy()),
    gs = gsort(),
    fp = feedP()
      .filter(p => !p.priv)
      .slice(0, 2),
    my = [...W].reverse().slice(0, 5),
    tip = gs.length ? advise()[0] : null,
    spH = done.length ? fSp(done.at(-1)) : S.sports[0] || 'Laufen',
    t0 = done.length ? 'Geschafft' : S.start ? 'Ruhetag' : 'Los gehts',
    v = vids()[0];
  return `<div class="hero0">${pl.length ? heroes(pl) : `<section class="hero rest">${gr(spH, done.at(-1)?.id || 'ruhe')}<div class="sp"></div><b>Heute</b><h2 style="--e:${bE(t0)}">${t0}</h2><p>${done.length ? done.map(w => esc(w.title)).join(', ') : S.start ? (nx[0] ? `Weiter geht es ${nice(nx[0].date)} mit ${esc(nx[0].title)}.` : 'Für die nächsten Tage ist nichts geplant.') : 'Wähle Ziele und Zeiten, dann steht hier jeden Tag, was dran ist.'}</p>${done.length ? `<button class="go" data-act="result" data-id="${done.at(-1).id}">Auswertung<i>${ic('next')}</i></button>` : `<button class="go" data-${S.start ? 'sh="add"' : 'go="onb"'}>${S.start ? 'Trotzdem eintragen' : 'Einrichten'}<i>${ic('next')}</i></button>`}</section>`}<div class="hbar"><div class="wm">${mark()}</div>${upB()}</div></div><div class="dsts" role="group" aria-label="Deine Woche">${svDays().map(dayC).join('')}</div>${
    st.length
      ? `<div class="sto"><button data-sh="neu"><span class="av">${ic('plus')}</span>Neu</button>${st.map(u => `<button data-act="story" data-id="${esc(u)}">${av(u)}${esc(u == me() ? 'Du' : who(u).split(' ')[0])}</button>`).join('')}</div>`
      : ''
  }<section class="hb heut"><!--form--><div class="paar"><button class="gpsb" data-sh="gps">${ic('ziel')}<span>Strecke aufzeichnen</span></button><!--extra--></div></section><section class="hb frag">${careHome()}${fitHome()}<!--frage-->${mode == 'local' && !kLive.an ? '<div class="note"><b>Nur auf diesem Gerät</b><p>Melde dich in Claude an und öffne die Seite neu, damit deine Daten überall gespeichert sind.</p></div>' : ''}</section><section class="gls"><div class="hd"><h2>${gs.length ? 'Deine Ziele' : 'Worauf arbeitest du hin?'}</h2>${gs.length ? '<button class="txt" data-sh="goal">Hinzufügen</button>' : ''}</div>${
    gs.length
      ? `<div class="zwr">${gs
          .slice(0, 8)
          .map(g => zwK(g, 'h'))
          .join(
            '',
          )}</div>${gs.length > 8 ? `<button class="txt" data-go="ich">Alle ${gs.length} Ziele zeigen</button>` : ''}${tip ? `<details class="tipp"><summary>Tipp: ${esc(tip[0])}</summary><p>${esc(tip[1])}</p></details>` : ''}`
      : `<button class="zl0" data-sh="goal">${fImg('start')}<b>Setz dein erstes Ziel</b><span>Ein Gewicht, eine Strecke, eine Gewohnheit. So viele du willst.</span><i>${ic('plus')}</i></button>`
  }</section><section class="hb nxt">${nx.length ? `<div class="hd"><h2>Als Nächstes</h2><button class="txt" data-go="plan">Kalender</button></div><div>${nx.slice(0, 3).map(nxZ).join('')}</div>` : ''}<!--neues--></section><!--jahr-->${
    my.length
      ? `<section class="hb zul"><div class="hd"><h2>Zuletzt</h2><button class="txt" data-go="statistik">Statistik</button></div><div class="zks">${my.map(wZu).join('')}</div></section>`
      : ''
  }<div class="bunt"><button class="fyb" data-act="com" data-v="fyp">${v ? `<video src="${url(v.m)}" muted playsinline preload="metadata"></video>` : fImg('boxen')}<span><b>Clips</b>${v ? 'Videos aus der Community' : 'Poste das erste Video'}</span></button><!--bunt--></div>${fp.map(post).join('')}<!--app-->${tileH([['plaetze', 'goal', 'Sportarten']], ['tagesform', 'c:karte'])}`;
};
// ---------- Profil
const covN = () => S.cover || pick(S.sports[0] || 'Laufen') || 'bahn';
const pbs = () => {
  const o = [];
  for (const t in XD) {
    let b = null;
    for (const w of W)
      for (const e of w.ex || [])
        if (e.id == t)
          for (const s of e.sets)
            if (num(s.kg) && (!b || num(s.kg) > b.kg || (num(s.kg) == b.kg && num(s.reps) > b.r)))
              b = { kg: num(s.kg), r: num(s.reps), d: w.date, w };
    if (b) o.push([EX[t], `${de(b.kg, 2)} kg × ${b.r}`, b]);
  }
  return o.sort((a, b) => b[2].kg - a[2].kg).slice(0, 12);
};
V.ich = () => {
  const n = streak(),
    sc = score(),
    m = myStats(),
    t = ext.itab || 'raster',
    l = [...W].reverse(),
    gs = gsort();
  return `<div class="cov">${fImg(covN(), 2)}<div class="hbar"><button class="ico gl" data-sh="cover" aria-label="Titelbild ändern">${ic('cam')}</button><button class="ico gl" data-go="profil" aria-label="Profil und Privatsphäre">${ic('set')}</button></div><div class="covt"><h1>${esc(S.nick || 'Dein Name')}</h1><p>${esc(S.sports.slice(0, 4).join(', ') || 'Wähle deine Sportarten')}${S.region.lk ? '<br>' + esc(S.region.lk) : ''}</p></div></div>
 <div class="pst"><div><b>${W.length}</b>Einheiten</div><div><b>${n}</b>${n == 1 ? 'Woche' : 'Wochen'} in Folge</div><div><b>${sc.t}</b>Index</div></div>
 <div class="g2"><button class="p" data-go="profil">Bearbeiten</button><button data-act="shbib">${ic('send')}Teilen</button></div>
 <div class="hls">${gs
   .map(g => {
     const pc = Math.round(prog(g) * 100),
       sp =
         g.k == 'end'
           ? END[g.sport].n
           : g.k == 'hab'
             ? g.sport || 'Anderes'
             : g.k == 'own'
               ? 'Calisthenics'
               : g.k == 'mus'
                 ? { br: 'K:bank', rü: 'K:zug', sh: 'K:druck', bi: 'K:arme', tr: 'K:arme' }[g.mus] || 'K:knie'
                 : kEx(g.ex || g.lift || g.id0) || 'Krafttraining';
     return `<button data-sh="gview" data-id="${g.id}"><span style="--p:${pc}%">${pImg(sp, g.id)}</span>${esc(short(gname(g), 18))}<b>${pc} %</b></button>`;
   })
   .join('')}<button data-sh="goal"><span class="nw">${ic('plus')}</span>Neues Ziel</button></div>
 <div class="itb">${[
   ['raster', 'grid', 'Bilder'],
   ['rekorde', 'cup', 'Rekorde'],
   ['werte', 'stat', 'Werte'],
 ]
   .map(x => `<button data-act="set" data-n="itab" data-v="${x[0]}" aria-pressed="${t == x[0]}">${ic(x[1])}${x[2]}</button>`)
   .join('')}</div>
 ${
   t == 'raster'
     ? l.length
       ? `<div class="ras">${l
           .slice(0, ext.rasn || 12)
           .map(
             w =>
               `<button data-act="result" data-id="${w.id}" aria-label="${esc(w.title)}, ${nice(w.date)}">${pImg(fSp(w), w.id)}<b>${wVal(w)}</b>${prs(w).length ? '<i></i>' : ''}</button>`,
           )
           .join('')}</div>${l.length > (ext.rasn || 12) ? '<button data-act="rasm">Mehr zeigen</button>' : ''}`
       : `<div class="ras">${(S.sports.length ? S.sports : ['Laufen', 'Krafttraining', 'Schwimmen'])
           .slice(0, 6)
           .map(s => `<button data-act="platz" data-v="${esc(s)}">${pImg(s)}<b>${esc(s)}</b></button>`)
           .join('')}</div><p class="mut">Jedes Training wird hier ein Bild. Trag dein erstes ein.</p>`
     : ''
 }
 ${
   t == 'rekorde'
     ? (() => {
         const p = pbs();
         return p.length
           ? `<section class="rek">${fImg('ruecken', 1)}<h2>Rekorde</h2></section><section class="card"><div>${p.map(x => `<div class="it"><div><b>${x[0]}</b><span class="mut">${nice(x[2].d)}</span></div><b class="big" style="font-size:24px">${x[1]}</b></div>`).join('')}</div></section>`
           : '<p class="mut">Sobald du Gewichte einträgst, stehen hier deine Bestwerte.</p>';
       })()
     : ''
 }
 ${t == 'werte' ? `<section class="card"><h2>Dein Index: <span class="foilt">${sc.t}</span></h2>${radar(sc.v)}<p class="mut">Eigener Richtwert der App aus sechs Bereichen, kein Test. Er wächst mit deinen Einträgen.</p></section><section class="card"><div class="nums">${stat(de(m.week.km), 'km diese Woche')}${stat(m.week.n, 'diese Woche')}</div><button data-go="statistik">Ganze Statistik</button></section>` : ''}
 ${tileH([
   ['plaetze', 'goal', 'Sportarten'],
   ['ueber', 'body', 'Körper und Ausstattung'],
 ])}`;
};
SH.cover = () =>
  `<h2>Titelbild</h2>${kamP('g-cov', '', `<label for="g-cov" class="kup ff">${ic('cam')}<span>Galerie</span><input id="g-cov" type="file" accept="image/*"></label>`)}<div class="ras">${Object.keys(
    PHX,
  )
    .map(
      n =>
        `<button data-act="cov" data-v="${n}" aria-label="Bild ${n}" ${covN() == n ? 'style="outline:4px solid var(--red);outline-offset:-4px"' : ''}>${fImg(n)}</button>`,
    )
    .join('')}</div><button data-go="plaetze">Eigene Fotos für Sportarten</button>`;

// ---------- Clips: Vollbild-Feed nur mit Videos, die Leute posten
P.son = 'M4 10v4h4l5 4V6l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11';
P.mute = 'M4 10v4h4l5 4V6l-5 4zM17 10l4 4M21 10l-4 4';
P.dots = 'M5 12h.1M12 12h.1M19 12h.1';
const vids = () => feedP().filter(p => p.ty == 'video' && p.m && !p.priv && !(S.hid || []).includes(p.id)),
  reelK = () =>
    vids()
      .map(p => p.id)
      .join() || 'leer';
const myLk = id => !!COM.react[me()]?.l?.[id];
function reelI(p) {
  return `<section class="rl vid" data-dbl="${esc(p.id)}"><video src="${url(p.m)}" loop playsinline ${ext.snd ? '' : 'muted'} preload="metadata" data-clip></video><div class="rail"><button data-sh="person" data-id="${esc(p.by)}" aria-label="Profil von ${esc(who(p.by))}">${av(p.by)}</button><button data-act="rclk" data-v="${esc(p.id)}" class="${myLk(p.id) ? 'on' : ''}" aria-label="Respekt geben">${ic('heart')}<span>${liked(p.id)}</span></button><button data-sh="comments" data-id="${esc(p.id)}" aria-label="Kommentare">${ic('talk')}<span>${comms(p.id).length}</span></button><button data-act="rson" aria-label="Ton an oder aus">${ic(ext.snd ? 'son' : 'mute')}<span>Ton</span></button><button data-sh="${p.by == me() ? 'pmenu' : 'vmenu'}" data-id="${esc(p.id)}" aria-label="Mehr">${ic('dots')}</button></div><div class="rtx">${p.sp ? `<span class="chip">${esc(p.sp)}</span>` : ''}<b>${esc(p.by == me() ? S.nick || 'Du' : who(p.by))}</b>${p.t ? `<p>${esc(p.t)}</p>` : ''}<span>${ago(p.at)}</span></div></section>`;
}
const reel0 = () =>
    `<section class="rl leer">${rbg('boxen')}<div class="rtx"><h2>Noch keine Videos</h2><p>Hier laufen Videos aus der Community. Zeig deinen Satz, deinen Lauf oder deinen Trick.</p><button class="p" data-sh="compose" data-id="clip">Video posten</button></div></section>`,
  rbg = n => fImg(n, 2, 'rbg');
const reelV = () => {
  const l = vids();
  return `<div id="reel" data-k="${esc(reelK())}" aria-label="Clips, nach oben wischen">${
    l.length
      ? l
          .slice(0, ext.rn || 6)
          .map(reelI)
          .join('')
      : reel0()
  }</div><div class="rtop"><div class="seg">${[
    ['fyp', 'Clips'],
    ['wand', 'Fotowand'],
    ['feed', 'Feed'],
    ['rang', 'Rangliste'],
    ['gruppen', 'Gruppen'],
    ['karte', 'Karte'],
  ]
    .map(x => `<button data-act="set" data-n="com" data-v="${x[0]}" aria-pressed="${x[0] == 'fyp'}">${x[1]}</button>`)
    .join(
      '',
    )}</div><button class="ico p" data-sh="compose" data-id="clip" aria-label="Video posten">${ic('plus')}</button></div>`;
};
function reelU() {
  const r = $('reel');
  if (!r) return;
  r.scrollTop = ext.rs || 0;
  r.addEventListener(
    'scroll',
    () => {
      ext.rs = r.scrollTop;
      if (r.scrollTop + r.clientHeight * 3 > r.scrollHeight) {
        const q = vids(),
          n = ext.rn || 6;
        if (n < q.length) {
          r.insertAdjacentHTML(
            'beforeend',
            q
              .slice(n, n + 6)
              .map(reelI)
              .join(''),
          );
          ext.rn = n + 6;
          r.querySelectorAll('[data-clip]').forEach(v => io.observe(v));
        }
      }
    },
    { passive: true },
  );
}
// Nur Zahlen auffrischen, damit ein laufendes Video nicht neu startet
function reelN() {
  document.querySelectorAll('.rl[data-dbl]').forEach(s => {
    const id = s.dataset.dbl,
      l = s.querySelector('[data-act=rclk]');
    l.classList.toggle('on', myLk(id));
    l.lastElementChild.textContent = liked(id);
    s.querySelector('[data-sh=comments] span').textContent = comms(id).length;
  });
}
const lkV = id => {
  react(o => (o.l[id] ? delete o.l[id] : (o.l[id] = Date.now())));
  reelN();
};
SH.vmenu = d =>
  `<h2>Video</h2><p class="mut">Ausgeblendete Videos siehst du nicht mehr. Andere sehen sie weiterhin.</p><button data-act="hidv" data-id="${esc(d.id)}">Ausblenden</button>`;
const burst = (x, y) => {
  const h = document.createElement('div');
  h.className = 'burst';
  h.innerHTML = ic('heart');
  h.style.left = x + 'px';
  h.style.top = y + 'px';
  document.body.append(h);
  navigator.vibrate?.(20);
  setTimeout(() => h.remove(), 800);
};
let tap = [0, 0, 0];
document.addEventListener('click', e => {
  const s = e.target.closest?.('.rl');
  if (!s || e.target.closest('button')) return;
  const n = Date.now();
  if (n - tap[0] < 340 && Math.abs(e.clientX - tap[1]) < 40) {
    const id = s.dataset.dbl;
    burst(e.clientX, e.clientY);
    if (id && !myLk(id)) lkV(id);
    tap = [0, 0, 0];
  } else {
    tap = [n, e.clientX, e.clientY];
    const v = s.querySelector('video');
    if (v) v.paused ? v.play().catch(() => {}) : v.pause();
  }
});
Object.assign(A, {
  svo(b) {
    svI = wd(b.dataset.v);
    svShow();
  },
  svn(b) {
    svI += +b.dataset.n;
    if (svI < 0) svI = 0;
    svI > 6 ? svX() : svShow();
  },
  svx: svX,
  svs(b) {
    svX();
    A.start(b);
  },
  svd(b) {
    svX();
    openS('ses', { k: b.dataset.k, d: b.dataset.d });
  },
  cov(b) {
    S.cover = b.dataset.v;
    saveS();
    closeS();
    same();
    scrollTo(0, 0);
  },
  rasm() {
    ext.rasn = (ext.rasn || 12) + 30;
    same();
  },
  rclk(b) {
    lkV(b.dataset.v);
  },
  rson() {
    ext.snd = !ext.snd;
    document.querySelectorAll('.rl video').forEach(v => (v.muted = !ext.snd));
    document.querySelectorAll('[data-act=rson]').forEach(b => (b.innerHTML = ic(ext.snd ? 'son' : 'mute') + '<span>Ton</span>'));
  },
  hidv(b) {
    S.hid = [...(S.hid || []), b.dataset.id].slice(-200);
    if (saveS()) {
      closeS();
      same();
      say('Ausgeblendet.');
    }
  },
  unlk(b) {
    S.lk = S.lk.filter(x => x != b.dataset.v);
    saveS();
    same();
  },
});
// Gemerktes steht bei den Übungen
const ueb0 = V.uebungen;
V.uebungen = () => {
  const l = (S.lk || []).filter(x => /^(ex|plan):/.test(x)).reverse(),
    h = ueb0();
  if (!l.length) return h;
  const c = `<section class="card"><h2>Gemerkt</h2><div>${l
      .slice(0, 12)
      .map(x => {
        const [t, i] = x.split(':');
        return t == 'ex'
          ? XD[i]
            ? `<div class="it"><button class="exb" data-sh="ex" data-id="${i}"><b>${EX[i]}</b></button><button class="ico" data-act="unlk" data-v="${x}" aria-label="Nicht mehr merken">${ic('x')}</button></div>`
            : ''
          : LIB[i]
            ? `<div class="it"><button class="exb" data-sh="lib" data-id="${i}"><b>${LIB[i][0]}</b><span class="mut">Plan</span></button><button class="ico" data-act="unlk" data-v="${x}" aria-label="Nicht mehr merken">${ic('x')}</button></div>`
            : '';
      })
      .join('')}</div></section>`,
    j = h.lastIndexOf('<section class="card">');
  return h.slice(0, j) + c + h.slice(j);
};
document.addEventListener('keydown', e => {
  if ($('sv').hidden) return;
  if (e.key == 'Escape') svX();
  if (e.key == 'ArrowRight') A.svn({ dataset: { n: 1 } });
  if (e.key == 'ArrowLeft') A.svn({ dataset: { n: -1 } });
});
