// athletesplace Pro: eigenes Profil wie eine Bühne. Marken bleiben, Zwischenzeiten laufen 24 Stunden, die Vitrine hebt sie auf.
P.pin = 'M12 3l2.600 5.600 6 .7-4.500 4.100 1.300 6.100L12 16.400 6.600 19.500l1.300-6.100L3.400 9.300l6-.7z';
P.lock = 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z';
P.vplay = 'M8 5l11 7-11 7z';
P.pal =
  'M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.600-2.200-.5-1.500.4-2.800 2-2.800H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10M7.500 12h.1M9.500 7.800h.1M14.500 7.800h.1';
// ---------- Farben
const TH = [
  ['Pink', '#ff2e63', '#ff7093', '#0a0b0b', '#161818', '#232727', '#2b2f2f'],
  ['Volt', '#c8ff1f', '#d8ff6b', '#090a08', '#151713', '#22251d', '#2c3026'],
  ['Glut', '#ff5a1f', '#ff8f66', '#0c0a09', '#191614', '#282320', '#332c28'],
  ['Kobalt', '#3d8bff', '#86b6ff', '#070a10', '#111722', '#1c2433', '#263043'],
  ['Gold', '#f0b93a', '#f7d483', '#0b0a07', '#181610', '#26231a', '#322e22'],
  ['Ultraviolett', '#a97bff', '#c8a9ff', '#0a0810', '#16131f', '#231f30', '#2f2a3f'],
  ['Mint', '#2fe6a7', '#83f1cb', '#070b0a', '#111816', '#1c2623', '#26322e'],
  ['Chrom', '#f3f3ee', '#ffffff', '#050505', '#131313', '#212121', '#2c2c2c'],
];
const theme = i => {
  const t = TH[i] || TH[0],
    s = document.documentElement.style;
  ['--red', '--redt', '--bg', '--card', '--soft', '--line'].forEach((k, j) =>
    i ? s.setProperty(k, t[j + 1]) : s.removeProperty(k),
  );
  i ? s.setProperty('--cobt', t[2]) : s.removeProperty('--cobt');
};
let thN = 0;
const thGo = () => {
  const i = +S.th || 0;
  if (i != thN) {
    thN = i;
    theme(i);
  }
};
SH.farben = () =>
  `<h2>Farbe</h2><div class="fw">${TH.map((t, i) => `<button data-act="th" data-v="${i}" aria-pressed="${(+S.th || 0) == i}" style="--c:${t[1]};--b:${t[3]}"><div>${fImg(['laeufer', 'heber', 'kick', 'hockey', 'start', 'ballett', 'football', 'parkour'][i])}<i>${ic('next')}</i></div><b>${t[0]}</b><u></u></button>`).join('')}</div>`;
// ---------- Öffentliches Profil. Werte kommen nur dazu, wenn das Profil freigeschaltet ist
function sync() {
  const old = COM.people[me()];
  if (mode == 'db' && !ready.people) return;
  const own = S.prof || S.pic || S.bio;
  if (!S.pub && !own && !old?.lifts) return;
  const n = {
      nick: S.nick || '',
      groups: old?.groups || [],
      ...(old?.img ? { img: old.img } : {}),
      ...(own || S.pub ? { pic: S.pic || '', bio: S.bio || '', cover: /^data:/.test(covN()) ? '' : covN(), folg: S.follow } : {}),
      ...(S.pub ? { region: S.region, sports: S.sports, ...myStats() } : {}),
    },
    st = o =>
      JSON.stringify(o || {}, (k, v) =>
        v && typeof v == 'object' && !Array.isArray(v)
          ? Object.fromEntries(
              Object.keys(v)
                .sort()
                .map(x => [x, v[x]]),
            )
          : v,
      );
  if (st(clean(n)) != st(old)) cput('people', me(), n);
}
const fans = u =>
  KT?.on && u == me()
    ? Array(KT.st?.fans || 0).fill(0)
    : Object.entries(COM.people)
        .filter(([i, p]) => i != u && Array.isArray(p.folg) && p.folg.includes(u))
        .map(x => x[0]);
const marks = u => feedP().filter(p => p.by == u),
  pins = u => POSTS().filter(p => p.by == u && p.pin && !p.priv),
  live = u => (storyBy()[u] || []).length > 0;
const tile = p =>
  `<button data-sh="mark" data-id="${esc(p.id)}" class="${p.m || p.loc ? '' : 'tx'}" aria-label="${esc(short(p.t || 'Marke', 40))}">${p.m ? (p.ty == 'video' ? `<video src="${url(p.m)}" muted playsinline preload="metadata"></video>` : `<img src="${url(p.m)}" alt="" loading="lazy">`) : p.loc ? media(p) : pImg(p.sp || 'Anderes', p.id) + `<b>${esc(short(p.t, 70))}</b>`}${p.ty == 'video' ? `<u>${ic('vplay')}</u>` : p.priv ? `<u>${ic('lock')}</u>` : ''}</button>`;
const vit = (u, mine) =>
  pins(u)
    .map(
      p =>
        `<button data-act="zz" data-id="${esc(u)}" data-p="${esc(p.id)}"><span class="vt">${p.m ? (p.ty == 'video' ? `<video src="${url(p.m)}" muted playsinline preload="metadata"></video>` : `<img src="${url(p.m)}" alt="">`) : pImg(p.sp || 'Anderes', p.id)}</span>${esc(short(p.t || 'Vitrine', 16))}</button>`,
    )
    .join('');
SH.mark = d => {
  const p = POSTS().find(x => x.id == d.id);
  return p ? post(p) : '<p>Diese Marke wurde gelöscht.</p>';
};
SH.neu = () =>
  `<h2>Was von dir</h2><button class="pick" data-sh="compose"><b>Marke</b><span>Bild, Video oder Text. Bleibt auf deinem Profil.</span></button><button class="pick" data-sh="compose" data-id="story"><b>Zwischenzeit</b><span>Ein Moment aus dem Training, nach 24 Stunden weg.</span></button><button class="pick" data-sh="compose" data-id="clip"><b>Clip</b><span>Video für den Wisch-Feed.</span></button>`;
SH.leute = d => {
  const l = d.id == 'fans' ? fans(me()) : S.follow;
  return `<h2>${d.id == 'fans' ? 'Deine Fans' : 'Du folgst'}</h2>${l.map(u => `<div class="it">${av(u)}<div><b>${esc(who(u))}</b></div><button data-sh="person" data-id="${esc(u)}">Ansehen</button></div>`).join('') || `<p class="mut">${d.id == 'fans' ? 'Noch niemand. Teile die App mit Freunden, dann können sie dir folgen.' : 'Du folgst noch niemandem.'}</p>`}`;
};
const pers0 = SH.person;
SH.person = d => {
  if (d.id == me()) return pers0(d);
  const p = COM.people[d.id] || {},
    m = marks(d.id),
    h = pers0(d),
    i = h.indexOf('</div>') + 6;
  return `<div class="row"><button class="pfp ${live(d.id) ? 'live' : ''}" ${live(d.id) ? `data-act="story"` : 'disabled'} data-id="${esc(d.id)}" aria-label="Zwischenzeit ansehen">${av(d.id)}</button><h2>${esc(who(d.id))}</h2></div><div class="pst"><div><b>${m.length}</b>Marken</div><div><b>${fans(d.id).length}</b>Fans</div><div><b>${Array.isArray(p.folg) ? p.folg.length : 0}</b>folgt</div></div>${p.bio ? `<p style="white-space:pre-line">${esc(String(p.bio).slice(0, 160))}</p>` : ''}${pins(d.id).length ? `<div class="hls">${vit(d.id)}</div>` : ''}${h.slice(i)}${m.length ? `<div class="ras">${m.slice(0, 30).map(tile).join('')}</div>` : ''}`;
};
const ich0 = V.ich;
V.ich = () => {
  const u = me(),
    m = marks(u),
    t = ext.itab || (m.length ? 'marken' : 'raster'),
    lv = live(u),
    h = (() => {
      const o = ext.itab;
      ext.itab = t;
      const r = ich0();
      ext.itab = o;
      return r;
    })(),
    a = h.indexOf('<div class="covt">'),
    b = h.indexOf('<div class="hls">'),
    c = h.indexOf('<div class="itb">'),
    d = h.indexOf('</div>', c) + 6;
  return (
    h.slice(0, a).replace('class="cov"', 'class="cov k"') +
    `</div><div class="idr">${lv ? `<button class="pfp live" data-act="story" data-id="${esc(u)}" aria-label="Deine Zwischenzeit ansehen">${av(u)}</button>` : `<label class="pfp gin" for="g-pic">${av(u)}<i>${ic('cam')}</i><span class="vh">Profilbild aus der Galerie wählen</span><input id="g-pic" type="file" accept="image/*"></label>`}<div class="pst"><div><b>${m.length}</b>Marken</div><button class="txt" style="display:block;text-align:left;padding:0;color:inherit;font-weight:500;font-size:14px" data-sh="leute" data-id="fans"><b>${fans(u).length}</b>Fans</button><button class="txt" style="display:block;text-align:left;padding:0;color:inherit;font-weight:500;font-size:14px" data-sh="leute" data-id="folg"><b>${S.follow.length}</b>Folgst du</button></div></div>
 <div class="nm"><h1 style="--e:${bE(S.nick || 'Dein Name')}">${esc(S.nick || 'Dein Name')}</h1>${S.bio ? `<p>${esc(S.bio)}</p>` : '<button class="txt" style="justify-self:start;padding:0" data-go="profil">Schreib etwas über dich</button>'}<p class="mut">${esc(S.sports.slice(0, 4).join(', '))}${S.region.lk ? '. ' + esc(S.region.lk) : ''}</p></div><div class="nums n3 gross">${stat(de(W.length, 0), W.length == 1 ? 'Einheit' : 'Einheiten')}${stat(streak(), streak() == 1 ? 'Woche in Folge' : 'Wochen in Folge')}${stat(score().t, 'Index')}</div>
 <div class="g2"><button class="p" data-sh="neu">${ic('plus')}Was von dir</button><button data-go="profil">Bearbeiten</button></div>
 ` +
    h.slice(b, c).replace('<div class="hls">', '<div class="hls">' + vit(u, 1)) +
    `<div class="itb" style="grid-template-columns:repeat(4,1fr)">${[
      ['marken', 'pin', 'Marken'],
      ['raster', 'grid', 'Training'],
      ['rekorde', 'cup', 'Rekorde'],
      ['werte', 'stat', 'Werte'],
    ]
      .map(
        x =>
          `<button data-act="set" data-n="itab" data-v="${x[0]}" aria-pressed="${t == x[0]}" style="flex-direction:column;gap:4px;font-size:13px">${ic(x[1])}${x[2]}</button>`,
      )
      .join('')}</div>${
      t == 'marken'
        ? `<div class="ras"><button class="nw" data-sh="compose" aria-label="Marke setzen">${ic('plus')}</button>${m
            .slice(0, ext.rasn || 12)
            .map(tile)
            .join('')}</div>${m.length ? '' : '<p class="mut">Setz deine erste Marke: ein Bild, ein Video oder ein Satz.</p>'}`
        : ''
    }` +
    h
      .slice(d)
      .replace(
        '<div class="tiles">',
        `<div class="tiles"><button data-sh="farben">${ic('pal')}Farbe</button><button data-act="shbib">${ic('send')}Index teilen</button>`,
      )
  );
};
// ---------- Zwischenzeiten im Vollbild
let zz = null;
const zzL = () => (zz ? (zz.p ? pins(zz.u) : storyBy()[zz.u] || []) : []);
function zzShow() {
  clearTimeout(svT);
  const l = zzL(),
    p = l[zz.i],
    e = $('sv');
  if (!p) return zzX();
  const mine = p.by == me(),
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    v = p.m && p.ty == 'video';
  e.hidden = false;
  document.body.style.overflow = 'hidden';
  e.innerHTML = `<div class="svi ${p.m ? 'foto' : ''}">${p.m ? (v ? `<video src="${url(p.m)}" autoplay playsinline ${ext.snd ? '' : 'muted'}></video>` : `<img src="${url(p.m)}" alt="">`) : pImg(p.sp || 'Anderes', p.id, '', 1)}</div><button class="svl" data-act="zzn" data-n="-1" aria-label="Zurück"></button><button class="svr" data-act="zzn" data-n="1" aria-label="Weiter"></button><div class="svb">${l.map((_, i) => `<i class="${i < zz.i ? 'on' : i == zz.i ? (calm || v ? 'on' : 'run') : ''}"></i>`).join('')}</div><div class="svh"><div class="row">${av(p.by)}<div><b>${esc(mine ? S.nick || 'Du' : who(p.by))}</b><br><span style="font-size:14px">${zz.p ? 'Vitrine, ' : ''}${ago(p.at)}</span></div></div><button class="ico gl" data-act="zzx" aria-label="Schließen">${ic('x')}</button></div><div class="svt">${p.t ? `<h2 lang="de" style="${p.t.length > 28 ? 'font-size:30px;line-height:1.15;text-transform:none' : ''}">${esc(p.t)}</h2>` : ''}<div class="row">${mine ? `<button class="gl" data-act="zzp">${ic('pin')}${p.pin ? 'Aus der Vitrine' : 'In die Vitrine'}</button><button class="gl" data-act="zzd">Löschen</button>` : `<button class="gl" data-act="zzl">${ic('heart')}${myLk(p.id) ? 'Respekt gegeben' : 'Respekt'}</button>`}</div></div>`;
  if (v) e.querySelector('video').onended = () => A.zzn({ dataset: { n: 1 } });
  else if (!calm) svT = setTimeout(() => A.zzn({ dataset: { n: 1 } }), 6000);
}
const zzX = () => {
  zz = null;
  svX();
  same();
};
Object.assign(A, {
  th(b) {
    S.th = +b.dataset.v;
    if (!saveS()) return;
    thGo();
    document.querySelectorAll('[data-act=th]').forEach(x => x.setAttribute('aria-pressed', x == b));
  },
  story(b) {
    closeS();
    zz = { u: b.dataset.id, i: 0 };
    zzShow();
  },
  zz(b) {
    closeS();
    zz = { u: b.dataset.id, p: 1 };
    zz.i = Math.max(
      0,
      zzL().findIndex(p => p.id == b.dataset.p),
    );
    zzShow();
  },
  zzx: zzX,
  zzn(b) {
    zz.i = Math.max(0, zz.i + +b.dataset.n);
    zz.i >= zzL().length ? zzX() : zzShow();
  },
  zzp() {
    const p = zzL()[zz.i],
      o = { ...COM.posts[p.id] };
    delete o.id;
    if (o.pin) delete o.pin;
    else o.pin = 1;
    if (cput('posts', p.id, o) === false) return;
    if (zz.p && !o.pin) return zzX();
    zzShow();
    say(o.pin ? 'Liegt jetzt in deiner Vitrine.' : 'Aus der Vitrine genommen.');
  },
  zzd(b) {
    const p = zzL()[zz.i];
    clearTimeout(svT);
    if (!sure(b)) return;
    cdel('posts', p.id);
    if (p.m && assets) assets.delete(p.m).catch(() => {});
    zzX();
    say('Gelöscht.');
  },
  zzl() {
    const p = zzL()[zz.i];
    react(o => (o.l[p.id] ? delete o.l[p.id] : (o.l[p.id] = Date.now())));
    zzShow();
  },
  nopic() {
    delete S.pic;
    if (saveS()) {
      sync();
      same();
    }
  },
});
const cov0 = A.cov;
A.cov = b => {
  cov0(b);
  if (S.prof) sync();
};
const fol0 = A.follow;
A.follow = b => {
  fol0(b);
  if (S.prof || S.pub) sync();
};
document.addEventListener('change', async e => {
  const f = e.target.id == 'p-pic' && e.target.files[0];
  if (!f) return;
  try {
    const b = await createImageBitmap(f),
      q = Math.min(b.width, b.height),
      c = mkC(240, 240);
    c.getContext('2d').drawImage(b, (b.width - q) / 2, (b.height - q) * 0.35, q, q, 0, 0, 240, 240);
    readP();
    S.pic = c.toDataURL('image/jpeg', 0.8);
    if (saveS()) {
      sync();
      same();
      say('Profilbild gespeichert.');
    }
  } catch {
    say('Dieses Bild lässt sich nicht öffnen. Versuch ein JPG oder PNG.');
  }
});
// Noch nicht gespeicherte Eingaben beim Bildwechsel behalten
const readP = () => {
  if ($('p-nick')) S.nick = G('p-nick');
  if ($('p-bio')) S.bio = G('p-bio').slice(0, 160);
};
const ren0 = render;
render = () => {
  thGo();
  ren0();
};
