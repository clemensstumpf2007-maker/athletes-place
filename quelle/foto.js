// Athletes Place: Fotowand. Sportbilder posten, ansehen und Respekt geben.
P.wand = 'M3 5h8v9H3zM13 5h8v5h-8zM13 12h8v7h-8zM3 16h8v3H3z';
const LOOK = [
  ['', 'Original'],
  ['sw', 'Schwarz-Weiß'],
  ['hart', 'Dunkel'],
  ['pk', 'Pink'],
];
let WF = [];
const hidP = id => (S.hid || []).includes(id);
const wandA = () =>
  feedP().filter(
    p => p.ty == 'image' && (p.m || p.loc) && !hidP(p.id) && (!p.g || (COM.people[me()]?.groups || []).includes(p.g)),
  );
const wandL = () => {
  const f = ext.wf || 'neu',
    s = ext.ws || '',
    l = wandA().filter(
      p => (f == 'ich' ? p.by == me() : !p.priv) && (f != 'freunde' || S.follow.includes(p.by)) && (!s || p.sp == s),
    );
  return f == 'top'
    ? l
        .map(p => [liked(p.id), p])
        .sort((a, b) => b[0] - a[0] || b[1].at - a[1].at)
        .map(x => x[1])
    : l;
};
const ratio = p => Math.min(1.8, Math.max(0.56, +p.r || 1));
const wImg = p =>
  p.m
    ? `<img src="${url(p.m)}" alt="${esc(p.t || 'Bild von ' + (p.by == me() ? 'dir' : who(p.by)))}" loading="lazy" decoding="async">`
    : `<div class="wl" data-loc="${esc(p.id)}" data-ty="image"></div>`;
const wTile = p => {
  const n = p.priv ? 0 : liked(p.id);
  return `<button class="wt" data-act="wo" data-id="${esc(p.id)}" style="aspect-ratio:${ratio(p)}">${wImg(p)}<span>${esc(p.by == me() ? S.nick || 'Du' : who(p.by))}</span>${p.priv ? `<u>${ic('lock')}</u>` : n ? `<u>${ic('heart')}${n}</u>` : ''}</button>`;
};
function wandV() {
  const all = wandA(),
    l = wandL(),
    n = ext.wn || 24,
    f = ext.wf || 'neu',
    s = ext.ws || '',
    sp = [...new Set(all.map(p => p.sp).filter(Boolean))].sort(),
    wk = all
      .filter(p => !p.priv && p.at > Date.now() - 7 * 864e5)
      .map(p => [liked(p.id), p])
      .sort((a, b) => b[0] - a[0])[0],
    best = f == 'neu' && !s && all.length > 3 && wk?.[0] ? wk[1] : null,
    h = [0, 0],
    c = [[], []];
  for (const p of l.slice(0, n)) {
    if (p == best) continue;
    const i = h[0] <= h[1] ? 0 : 1;
    c[i].push(wTile(p));
    h[i] += 1 / ratio(p);
  }
  return `<button class="p" data-sh="foto">${ic('cam')}Bild posten</button>${
    all.length
      ? `<div class="seg">${[
          ['neu', 'Neu'],
          ['top', 'Beliebt'],
          ['freunde', 'Freunde'],
          ['ich', 'Meine'],
        ]
          .map(x => `<button data-act="set" data-n="wf" data-v="${x[0]}" aria-pressed="${f == x[0]}">${x[1]}</button>`)
          .join(
            '',
          )}</div>${sp.length > 1 || s ? `<div class="seg">${['', ...sp].map(x => `<button data-act="set" data-n="ws" data-v="${esc(x)}" aria-pressed="${s == x}">${x ? esc(x) : 'Alle Sportarten'}</button>`).join('')}</div>` : ''}${best ? `<div class="wbest">${wTile(best)}<b>Bild der Woche</b></div>` : ''}${l.length ? `<div class="wand"><div>${c[0].join('')}</div><div>${c[1].join('')}</div></div>${l.length > n ? '<button data-act="wmore">Mehr Bilder</button>' : ''}` : `<p class="mut">${f == 'freunde' ? 'Von deinen Freunden hängt hier noch nichts.' : f == 'ich' ? 'Du hast noch kein Bild gepostet.' : 'Hier hängt noch kein Bild.'}</p>`}`
      : `<div class="wleer"><div class="wand" aria-hidden="true"><div>${['zug3', 'laeufer', 'kick'].map(x => fImg(x)).join('')}</div><div>${['wasser', 'beu1', 'rad'].map(x => fImg(x)).join('')}</div></div><div><h2>Die Wand ist noch leer</h2><p>Häng dein erstes Sportbild auf: Training, Wettkampf, Aussicht nach dem Berglauf.</p></div></div>`
  }`;
}
const com1 = V.community;
V.community = () => (ext.com == 'wand' ? com1() + wandV() : com1());
// ---------- Vollbild
let wz = null;
const wOpen = () => wz && !$('sv').hidden && !!$('sv').querySelector('.wv');
function wvShow() {
  const e = $('sv'),
    p = wz.l.map(i => POSTS().find(x => x.id == i)).filter(Boolean)[wz.i];
  wz.l = wz.l.filter(i => POSTS().some(x => x.id == i));
  clearTimeout(svT);
  if (!p) return A.wx();
  const my = p.by == me(),
    n = liked(p.id),
    c = comms(p.id).length;
  e.hidden = false;
  document.body.style.overflow = 'hidden';
  wz.id = p.id;
  e.innerHTML = `<div class="svi foto wv">${wImg(p)}</div><button class="svl" data-act="wn" data-n="-1" aria-label="Vorheriges Bild"></button><button class="svr" data-act="wn" data-n="1" aria-label="Nächstes Bild"></button><div class="svh" style="top:max(14px,env(safe-area-inset-top))"><button class="row wby" data-act="wby" data-id="${esc(p.by)}">${av(p.by)}<span><b>${esc(my ? S.nick || 'Du' : who(p.by))}</b><br><small>${ago(p.at)}${p.priv ? ', nur für dich' : ''}</small></span></button><button class="ico gl" data-act="wx" aria-label="Schließen">${ic('x')}</button></div><div class="svt">${p.sp ? `<span class="chip" style="justify-self:start">${esc(p.sp)}</span>` : ''}${p.t ? `<p class="wtx">${esc(p.t)}</p>` : ''}<div class="row">${p.priv ? '' : `<button class="gl ${myLk(p.id) ? 'an' : ''}" data-act="wr" aria-pressed="${myLk(p.id)}" aria-label="Respekt geben, bisher ${n}">${ic('heart')}<i>${n}</i></button><button class="gl" data-sh="comments" data-id="${esc(p.id)}" aria-label="Kommentare, bisher ${c}">${ic('talk')}<i>${c}</i></button>`}<button class="gl" data-sh="wmenu" data-id="${esc(p.id)}" aria-label="Mehr">${ic('dots')}</button></div></div>`;
  locals();
  const nx = POSTS().find(x => x.id == wz.l[wz.i + 1]);
  if (nx?.m) new Image().src = url(nx.m);
}
SH.wmenu = d => {
  const p = POSTS().find(x => x.id == d.id);
  if (!p) return '<p>Dieses Bild wurde gelöscht.</p>';
  return p.by == me()
    ? `<h2>Dein Bild</h2>${p.priv ? `<button class="p" data-act="wpub" data-id="${esc(p.id)}">Für andere freigeben</button>` : `<button data-act="wpin" data-id="${esc(p.id)}">${ic('pin')}${p.pin ? 'Aus der Vitrine nehmen' : 'In die Vitrine'}</button>`}<button data-act="wdel" data-id="${esc(p.id)}">Löschen</button>`
    : `<h2>Bild</h2><p class="mut">Ausgeblendete Bilder siehst du nicht mehr. Andere sehen sie weiterhin.</p><button data-act="whid" data-id="${esc(p.id)}">Ausblenden</button>`;
};
// ---------- Posten. Jedes Bild wird neu gezeichnet: kleiner, mit Look, ohne Ortsdaten aus der Kamera.
function look(x, w, h, k) {
  if (!k) return;
  const d = x.getImageData(0, 0, w, h),
    a = d.data;
  let r = 9;
  for (let i = 0; i < a.length; i += 4) {
    r = (r * 16807) % 2147483647;
    const g = (r % 25) - 12,
      l = 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2],
      c = v => (v - 128) * 1.22 + 122;
    if (k == 'sw') a[i] = a[i + 1] = a[i + 2] = c(l) + g * 0.7;
    else if (k == 'pk') {
      const t = Math.min(1, Math.max(0, c(l) / 255));
      a[i] = t < 0.5 ? 20 + t * 2 * 235 : 255;
      a[i + 1] = t < 0.5 ? 10 + t * 72 : 46 + (t - 0.5) * 2 * 200;
      a[i + 2] = t < 0.5 ? 16 + t * 166 : 99 + (t - 0.5) * 2 * 150;
    } else for (let j = 0; j < 3; j++) a[i + j] = (a[i + j] * 0.62 + l * 0.38 - 128) * 1.25 + 96 + g;
  }
  x.putImageData(d, 0, 0);
}
function wDraw(b, k, max) {
  const s = Math.min(1, max / Math.max(b.width, b.height)),
    w = Math.round(b.width * s),
    h = Math.round(b.height * s),
    c = mkC(w, h),
    x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(b, 0, 0, w, h);
  look(x, w, h, k);
  return c;
}
const wPrev = () => {
  const e = $('w-p');
  if (!e) return;
  e.innerHTML = '';
  WF.forEach((f, i) => {
    const d = document.createElement('div'),
      c = wDraw(f.b, ext.wl || '', 520),
      b = document.createElement('button');
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', 'Vorschau Bild ' + (i + 1));
    b.className = 'ico gl';
    b.dataset.act = 'wrm';
    b.dataset.i = i;
    b.setAttribute('aria-label', 'Bild ' + (i + 1) + ' entfernen');
    b.innerHTML = ic('x');
    d.append(c, b);
    e.append(d);
  });
  const l = $('w-l');
  l.innerHTML = '';
  if (WF[0])
    LOOK.forEach(k => {
      const b = document.createElement('button');
      b.dataset.act = 'wlook';
      b.dataset.v = k[0];
      b.setAttribute('aria-pressed', (ext.wl || '') == k[0]);
      b.append(wDraw(WF[0].b, k[0], 150), k[1]);
      l.append(b);
    });
  $('w-go').disabled = !WF.length;
  $('w-n').textContent = WF.length ? (WF.length > 1 ? WF.length + ' Bilder posten' : 'Bild posten') : 'Erst ein Bild wählen';
  $('w-add').firstChild.textContent = WF.length ? 'Weitere Bilder' : 'Bilder auswählen';
};
SH.foto = () => {
  const my = COM.people[me()]?.groups || [];
  setTimeout(wPrev);
  return `<h2>Bild posten</h2><label class="wadd" for="w-f" id="w-add">Aus der Galerie<input type="file" id="w-f" accept="image/*" multiple></label><div id="w-p"></div><div id="w-l" role="group" aria-label="Look"></div><label for="w-t">Text<textarea id="w-t" maxlength="300" rows="2" placeholder="Was war da los?"></textarea></label>${sel('Sportart', 'w-sp', [['', 'Keine Angabe'], ...SPORT.map(x => x[0])], ext.ws || S.sports[0] || '')}${sel('Wer sieht das?', 'w-v', [['alle', 'Alle in der App'], ...(KT?.on ? [['folger', 'Nur Follower']] : []), ['ich', 'Nur ich'], ...my.map(i => ['g:' + i, 'Nur Gruppe ' + (COM.groups[i]?.name || 'Gruppe')])], 'alle')}<p class="mut">Ortsdaten aus der Kamera werden entfernt. Poste nur Bilder, mit denen alle darauf einverstanden sind.</p><button class="p" data-act="wsend" id="w-go" disabled><span id="w-n">Erst ein Bild wählen</span></button>`;
};
document.addEventListener('change', async e => {
  if (e.target.id != 'w-f') return;
  const fs = [...e.target.files];
  e.target.value = '';
  let bad = 0;
  for (const f of fs) {
    if (WF.length >= 10) {
      say('Höchstens 10 Bilder auf einmal.');
      break;
    }
    try {
      const b = await createImageBitmap(f),
        m = wDraw(b, '', 1800);
      b.close?.();
      WF.push({ b: m });
    } catch {
      bad++;
    }
  }
  wPrev();
  if (bad)
    say(
      bad > 1
        ? `${bad} Dateien lassen sich nicht öffnen. Versuch JPG oder PNG.`
        : 'Dieses Bild lässt sich nicht öffnen. Versuch ein JPG oder PNG.',
    );
});
const toB = c =>
  new Promise((r, j) => c.toBlob(b => (b ? r(b) : j(Error('Das Bild konnte nicht verarbeitet werden.'))), 'image/jpeg', 0.87));
const opn0 = openS;
openS = (k, d) => {
  if (k == 'foto' && sheet?.k != 'foto') WF = [];
  return opn0(k, d);
};
Object.assign(A, {
  wlook(b) {
    ext.wl = b.dataset.v;
    wPrev();
  },
  wrm(b) {
    WF.splice(+b.dataset.i, 1);
    wPrev();
  },
  wmore() {
    ext.wn = (ext.wn || 24) + 24;
    KT?.on && KT.mehr('image');
    same();
  },
  wsend(b) {
    const v = G('w-v'),
      t = G('w-t'),
      sp = G('w-sp');
    if (!WF.length) return say('Wähle zuerst ein Bild.');
    return busyB(b, v == 'ich' ? 'Moment …' : 'Wird hochgeladen …', async () => {
      const n = WF.length;
      while (WF.length) {
        const c = wDraw(WF.at(-1).b, ext.wl || '', 1800),
          f = await toB(c),
          o = { k: 'post', t, ty: 'image', r: +(c.width / c.height).toFixed(3), ...(sp ? { sp } : {}) };
        if (v == 'ich') {
          const id = 'pp' + uid();
          await mput(id, f);
          blobs[id] = f;
          if (!put(id, { ...o, kind: 'post', b: '', at: Date.now(), loc: true })) return;
        } else {
          o.m = await up(new File([f], 'bild.jpg', { type: 'image/jpeg' }));
          if (v.startsWith('g:')) o.g = v.slice(2);
          if (v == 'folger') o.si = v;
          if (!newPost(o)) return;
        }
        WF.pop();
      }
      closeS();
      ext.com = 'wand';
      ext.wf = v == 'ich' ? 'ich' : 'neu';
      ext.ws = '';
      go('community');
      say(v == 'ich' ? 'Nur für dich gespeichert.' : n > 1 ? `${n} Bilder hängen an der Wand.` : 'Dein Bild hängt an der Wand.');
    });
  },
  wo(b) {
    const l = wandL().map(p => p.id);
    wz = { l, i: Math.max(0, l.indexOf(b.dataset.id)) };
    wvShow();
  },
  wn(b) {
    if (!wz) return;
    const i = wz.i + +b.dataset.n;
    if (i < 0) return;
    if (i >= wz.l.length) return A.wx();
    wz.i = i;
    wvShow();
  },
  wx() {
    wz = null;
    svX();
    same();
  },
  wr() {
    const id = wz?.id;
    if (!id) return;
    const on = myLk(id);
    react(o => (o.l[id] ? delete o.l[id] : (o.l[id] = Date.now())));
    if (!on) burst(innerWidth / 2, innerHeight / 2);
    wvShow();
  },
  wby(b) {
    const u = b.dataset.id;
    A.wx();
    u == me() ? go('ich') : openS('person', { id: u });
  },
  whid(b) {
    S.hid = [...(S.hid || []), b.dataset.id].slice(-200);
    if (!saveS()) return;
    closeS();
    if (wz) wz.l = wz.l.filter(i => i != b.dataset.id);
    wz ? wvShow() : same();
    say('Ausgeblendet.');
  },
  wpin(b) {
    const id = b.dataset.id,
      o = clean(COM.posts[id]);
    delete o.id;
    if (o.pin) delete o.pin;
    else o.pin = 1;
    if (cput('posts', id, o) === false) return;
    closeS();
    say(o.pin ? 'Liegt jetzt in deiner Vitrine.' : 'Aus der Vitrine genommen.');
  },
  wdel(b) {
    if (!sure(b)) return;
    const id = b.dataset.id,
      p = COM.posts[id];
    if (p) {
      cdel('posts', id);
      if (p.m && assets) assets.delete(p.m).catch(() => {});
    } else {
      del(id);
      mput(id).catch(() => {});
    }
    closeS();
    if (wz) wz.l = wz.l.filter(i => i != id);
    wz ? wvShow() : same();
    say('Gelöscht.');
  },
  wpub(b) {
    const id = b.dataset.id,
      p = PP.find(x => x.id == id);
    return busyB(b, 'Wird freigegeben …', async () => {
      const f = blobs[id] || (await mget(id));
      if (!f) throw Error('Die Datei liegt auf einem anderen Gerät.');
      const m = await up(new File([f], 'bild.jpg', { type: 'image/jpeg' }));
      if (!newPost({ k: 'post', t: p.t, ty: 'image', m, r: p.r, ...(p.sp ? { sp: p.sp } : {}) })) return;
      del(id);
      mput(id).catch(() => {});
      closeS();
      wz ? A.wx() : same();
      say('Hängt jetzt für alle an der Wand.');
    });
  },
});
// Wischen im Vollbild, Pfeiltasten, frische Zahlen
let wTo = null;
$('sv').addEventListener(
  'touchstart',
  e => {
    wTo = wOpen() && e.touches.length == 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
  },
  { passive: true },
);
$('sv').addEventListener('touchend', e => {
  if (!wTo || !wOpen()) return;
  const t = e.changedTouches[0],
    x = t.clientX - wTo[0],
    y = t.clientY - wTo[1];
  wTo = null;
  if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y)) {
    e.preventDefault();
    A.wn({ dataset: { n: x < 0 ? 1 : -1 } });
  } else if (y > 90) {
    e.preventDefault();
    A.wx();
  }
});
const svn0 = A.svn;
A.svn = b => (wOpen() ? A.wn(b) : svn0(b));
const wNum = () => {
  if (wOpen() && wz.id) {
    const q = document.querySelectorAll('#sv .svt .row i');
    if (q.length == 2) {
      q[0].textContent = liked(wz.id);
      q[1].textContent = comms(wz.id).length;
    }
  }
};
const ren1 = render;
render = () => {
  ren1();
  wNum();
};
$('sheet').addEventListener('close', wNum);
// Einstiege: Plus, „Was von dir“, Startseite
const neu0 = SH.neu;
SH.neu = d =>
  neu0(d).replace(
    '</h2>',
    `</h2><button class="pick" data-sh="foto"><b>Sportbild</b><span>Für die Fotowand, mit Look nach Wahl.</span></button>`,
  );
const add0 = SH.add;
SH.add = d =>
  add0(d).replace(
    '<button class="p" data-sh="compose">Marke</button>',
    '<button class="p" data-sh="foto">Bild</button><button data-sh="compose">Marke</button>',
  );
const hom0 = V.home;
V.home = () => {
  const l = wandA()
      .filter(p => !p.priv && p.m)
      .slice(0, 3),
    h = hom0(),
    i = h.indexOf('</button>', h.indexOf('class="fyb"')) + 9,
    im =
      l.length == 3 ? l.map(p => `<img src="${url(p.m)}" alt="" loading="lazy">`) : ['zug3', 'wasser', 'rad'].map(n => fImg(n));
  return (
    h.slice(0, i) +
    `<button class="fyb" data-act="com" data-v="wand">${im.join('')}<span><b>Fotowand</b>${wandA().some(p => !p.priv) ? 'Sportbilder aus der Community' : 'Häng das erste Bild auf'}</span></button>` +
    h.slice(i)
  );
};
