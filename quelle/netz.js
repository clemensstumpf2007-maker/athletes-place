// Athletes Place: Konto, Folgen, Beiträge, Chats und Gruppen auf der eigenen Website. Ohne Serveradresse bleibt alles wie vorher
P.chat = 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5';
P.such = 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13M15.500 15.500L21 21';
Object.assign(PAR, {
  chats: 'community',
  chat: 'community',
  leute: 'community',
  person: 'community',
  konto: 'ich',
  regeln: 'ich',
  meldungen: 'ich',
});
if (!window.claude && SB.url)
  KT = (() => {
    const K = 'ap-konto',
      ST = SB.url.replace(/\/$/, ''),
      AP = [];
    let ses = LS(K),
      frisch = null,
      bildN = new Set(),
      bz = null,
      pz = null,
      lp = LS('ap-kp') || '',
      ende = {},
      ladt = {},
      st = null,
      on = false,
      zuletzt = 0;
    const km = {},
      kid = () => ses?.id,
      MSG = {
        schnell: 'Das ging zu schnell. Warte kurz und versuch es noch einmal.',
        user_already_exists: 'Zu dieser E-Mail gibt es schon ein Konto. Melde dich an.',
        email_exists: 'Zu dieser E-Mail gibt es schon ein Konto. Melde dich an.',
        invalid_credentials: 'E-Mail oder Passwort stimmt nicht.',
        weak_password: 'Das Passwort ist zu schwach. Nimm mindestens 8 Zeichen, am besten mehr.',
        email_not_confirmed: 'Bestätige zuerst den Link in der E-Mail.',
        email_address_invalid: 'Diese E-Mail-Adresse geht nicht.',
        validation_failed: 'Prüfe E-Mail und Passwort.',
        over_email_send_rate_limit: 'Gerade gehen zu viele E-Mails raus. Versuch es in einer Stunde noch einmal.',
        over_request_rate_limit: 'Zu viele Versuche. Warte ein paar Minuten.',
        email_address_not_authorized: 'Der Mailversand ist noch nicht eingerichtet. Sag kurz dem Betreiber Bescheid.',
        otp_expired: 'Dieser Link ist abgelaufen. Melde dich an oder fordere einen neuen an.',
        same_password: 'Das ist dein altes Passwort.',
      };
    class Fe extends Error {
      constructor(t, c, n) {
        super(t);
        this.code = c;
        this.netz = n;
      }
    }
    async function hol(p, o = {}, tok) {
      const h = { apikey: SB.key, ...o.headers };
      if (tok) h.Authorization = 'Bearer ' + tok;
      let r;
      try {
        r = await fetch(ST + p, { ...o, headers: h });
      } catch (e) {
        throw new Fe('Keine Verbindung. Prüfe dein Netz und versuch es noch einmal.', '', 1);
      }
      const t = await r.text();
      let j = null;
      try {
        j = t ? JSON.parse(t) : null;
      } catch (e) {}
      if (!r.ok)
        throw Object.assign(
          new Fe(
            MSG[j?.error_code || j?.code] ||
              (['P0001', '28000'].includes(j?.code) ? j.message : '') ||
              (r.status == 429 ? MSG.schnell : 'Das hat nicht geklappt. Versuch es gleich noch einmal.'),
            j?.code || j?.error_code,
            r.status >= 500,
          ),
          { s: r.status },
        );
      return j;
    }
    const js = b => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
    const merk = j => {
      ses = {
        t: j.access_token,
        r: j.refresh_token,
        x: Date.now() + (j.expires_in || 3600) * 1e3,
        id: j.user?.id || ses?.id,
        m: j.user?.email || ses?.m,
      };
      LS(K, ses);
      return ses;
    };
    async function tok(neu) {
      if (!ses) throw new Fe('Melde dich zuerst an.', '28000');
      if (!neu && ses.x - Date.now() > 6e4) return ses.t;
      // Ein anderer Tab kann die Anmeldung schon erneuert haben
      const a = LS(K);
      if (a?.r && a.r != ses.r && a.x - Date.now() > 6e4) {
        ses = a;
        return ses.t;
      }
      frisch ??= hol('/auth/v1/token?grant_type=refresh_token', js({ refresh_token: ses.r }))
        .then(merk)
        .catch(e => {
          if (!e.netz && e.s < 500 && e.s != 429) {
            raus0();
            say('Bitte melde dich neu an.');
          }
          throw e;
        })
        .finally(() => (frisch = null));
      return (await frisch).t;
    }
    async function rpc(f, a = {}) {
      const r = t => hol('/rest/v1/rpc/' + f, js(a), t);
      try {
        return await r(await tok());
      } catch (e) {
        if (e.s == 401 && ses) return r(await tok(1));
        throw e;
      }
    }
    const tu = (f, a, ok) =>
      rpc(f, a)
        .then(r => {
          ok?.(r);
          return r;
        })
        .catch(e => {
          say(e.message);
          if (!e.netz) takt(1);
          throw e;
        });
    // ---------- Daten vom Server in die App
    const leute = l => {
      for (const u in l || {}) {
        const x = l[u],
          o = COM.people[u] || {};
        COM.people[u] = { ...o, ...x, pic: o.pv == (x.pv || '') ? o.pic : o.pic || '' };
        if (x.pv && o.pv != x.pv && u != me()) bildN.add(u);
      }
      bilder();
    };
    let bT;
    const bilder = () => {
      if (!bildN.size) return;
      clearTimeout(bT);
      bT = setTimeout(async () => {
        const l = [...bildN].slice(0, 60);
        l.forEach(u => bildN.delete(u));
        try {
          const b = await rpc('bilder', { ids: l });
          for (const u in b)
            if (COM.people[u]) {
              COM.people[u].pic = b[u][1];
              COM.people[u].pv = b[u][0];
            }
          zeig();
          if (bildN.size) bilder();
        } catch (e) {}
      }, 60);
    };
    const auf = l => {
      for (const p of l || []) {
        const { id, ml, ...o } = p;
        COM.posts[id] = o;
        const r = (COM.react[me()] ??= { l: {}, c: [] });
        ml ? (r.l[id] = ml) : delete r.l[id];
      }
    };
    let zT;
    const zeig = () => {
      clearTimeout(zT);
      zT = setTimeout(() => {
        if (view == 'chat') return cDraw();
        if (sheet || busy() || !$('sv').hidden) return;
        if (['home', 'community', 'ich', 'chats', 'person', 'leute', 'konto'].includes(view)) same();
      }, 30);
    };
    async function feed(art = '', alt) {
      if (ladt[art]) return;
      ladt[art] = 1;
      try {
        const l = Object.entries(COM.posts)
            .filter(([, p]) => !art || (art == 'folge' ? S.follow.includes(p.by) : p.ty == art))
            .map(([, p]) => p.at),
          r = await rpc('feed', { art, vor: alt && ende[art] ? ende[art] : null, n: art == 'video' ? 20 : 30 });
        if (!alt) {
          const mn = r.p.length ? Math.min(...r.p.map(p => p.at)) : 0,
            d = new Set(r.p.map(p => p.id));
          for (const [i, p] of Object.entries(COM.posts))
            if ((!art || p.ty == art) && art != 'folge' && p.at >= mn && !d.has(i) && Date.now() - p.at > 15e3)
              delete COM.posts[i];
        }
        leute(r.l);
        auf(r.p);
        if (r.p.length && (alt || !ende[art])) ende[art] = Math.min(...r.p.map(p => p.at));
        zeig();
      } catch (e) {
        if (alt) say(e.message);
      } finally {
        ladt[art] = 0;
      }
    }
    async function stand() {
      const r = await rpc('stand'),
        vor = st;
      st = r;
      S.follow = r.folge;
      leute(r.l);
      const i = r.ich;
      COM.people[me()] = {
        ...COM.people[me()],
        h: i.h,
        nick: i.nick,
        groups: r.chats.filter(c => c.typ == 'gruppe').map(c => c.id),
      };
      for (const c of r.chats) if (c.typ == 'gruppe') COM.groups[c.id] = { ...COM.groups[c.id], name: c.name };
      if (vor) {
        const n = ungel(),
          a = vor.chats.reduce((x, c) => x + (c.neu || 0), 0);
        if (n > a && view != 'chat' && view != 'chats') {
          const c = r.chats.find(c => c.neu);
          if (c) say(`${cName(c)}: ${short(c.l?.t || 'Beitrag geteilt', 60)}`);
        }
      }
      zeig();
      return r;
    }
    async function alles() {
      const s = await stand();
      // Neues Gerät: Name, Bild und Text aus dem Konto übernehmen
      const i = s.ich;
      if (S.kid != i.id) {
        S.kid = i.id;
        S.nick = i.nick;
        S.bio = i.bio;
        S.pub = i.pub;
        if (i.cover) S.cover = i.cover;
        S.prof = 1;
        delete S.pic;
        if (i.pv) {
          const b = await rpc('bilder', { ids: [i.id] });
          if (b[i.id]) S.pic = b[i.id][1];
        }
        saveS();
        wolkeDa();
      }
      await Promise.all([
        feed(''),
        rpc('doks').then(d => {
          for (const c in d) COM[c] = { ...d[c] };
          oM = null;
          cEx0();
        }),
        rpc('rang').then(l => {
          for (const u in l) {
            const o = COM.people[u] || {};
            if (u != me()) {
              COM.people[u] = { ...o, ...l[u], pic: o.pic || '' };
              if (l[u].pv && o.pv != l[u].pv) bildN.add(u);
            }
          }
          bilder();
        }),
      ]);
      sync();
      zeig();
      link();
    }
    const cEx0 = () => {
      try {
        kGo?.();
      } catch (e) {}
    };
    let tk = 0;
    async function takt(jetzt) {
      if (!on || (document.hidden && !jetzt)) return;
      tk++;
      try {
        if (view == 'chat' && KTo.rid) await cHol();
        if (jetzt || tk % 5 == 0) await stand();
        if (tk % 20 == 0 && ['home', 'community'].includes(view) && scrollY < 200) {
          const a = view == 'community' ? { fyp: 'video', wand: 'image' }[ext.com] || '' : '';
          if (a != 'video') await feed(a);
        }
      } catch (e) {}
    }
    setInterval(takt, 4000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) takt(1);
    });
    // ---------- An- und Abmelden
    function an() {
      on = true;
      U = ses.id;
      for (const c in COM) COM[c] = {};
      COM.react[U] = { l: {}, c: [] };
      assets = { upload, delete: weg };
      KTo.on = true;
    }
    function raus0() {
      on = false;
      KTo.on = false;
      ses = null;
      st = null;
      U = null;
      assets = null;
      try {
        localStorage.removeItem(K);
        localStorage.removeItem('ap-kp');
      } catch (e) {}
      lp = '';
      for (const c in COM) COM[c] = {};
      Object.assign(COM, LS('ap-com') || {});
      for (const k in km) delete km[k];
      ende = {};
      S.follow = [];
      S.wolke = 0;
      delete S.kid;
      saveS();
    }
    async function rein() {
      an();
      try {
        await alles();
      } catch (e) {
        if (e.code == '28000' && ses) {
          KTo.on = on = false;
          openS('kname');
        } else if (ses)
          setTimeout(() => {
            if (!st) rein();
          }, 15e3);
      }
    }
    async function upload(f) {
      const E = {
          'image/jpeg': 'jpg',
          'image/png': 'png',
          'image/webp': 'webp',
          'video/mp4': 'mp4',
          'video/webm': 'webm',
          'video/quicktime': 'mov',
        },
        ty = (f.type || '').split(';')[0],
        e = E[ty];
      if (!e) throw Error('Dieses Format geht nicht. Nimm JPG, PNG, MP4 oder MOV.');
      if (f.size > 25 * 1048576)
        throw Error('Die Datei ist größer als 25 MB. Kürze das Video oder nimm eine kleinere Auflösung.');
      const n = `${me()}/${uid()}${Math.random().toString(36).slice(2, 8)}.${e}`;
      await hol(
        '/storage/v1/object/medien/' + n,
        { method: 'POST', headers: { 'Content-Type': ty, 'cache-control': 'max-age=31536000' }, body: f },
        await tok(),
      );
      return { id: n };
    }
    async function weg(...n) {
      return hol(
        '/storage/v1/object/medien',
        { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: n }) },
        await tok(),
      );
    }
    // ---------- Schreiben
    const PK = ['nick', 'bio', 'pic', 'cover', 'folg', 'groups', 'img', 'h', 'pv', 'privat', 'aus', '_'];
    function cputK(c, id, o) {
      if (!on) {
        if (['posts', 'react', 'chat', 'groups', 'news'].includes(c)) {
          openS('konto');
          return false;
        }
        return null;
      }
      if (c == 'posts') {
        const alt = COM.posts[id];
        COM.posts[id] = { ...clean(o), lc: alt?.lc || 0, cc: alt?.cc || 0 };
        tu('posten', { pid: id, p: o }).catch(() => {
          if (!alt) {
            delete COM.posts[id];
            zeig();
          }
        });
        return true;
      }
      if (c == 'react') {
        const a = COM.react[me()] || { l: {} },
          n = clean(o);
        for (const i of new Set([...Object.keys(a.l || {}), ...Object.keys(n.l || {})])) {
          const x = !!a.l?.[i],
            y = !!n.l?.[i];
          if (x != y) {
            if (COM.posts[i]) COM.posts[i].lc = Math.max(0, (COM.posts[i].lc || 0) + (y ? 1 : -1));
            tu('gefallen', { pid: i, an: y }).catch(() => {});
          }
        }
        COM.react[me()] = { l: n.l || {}, c: [] };
        return true;
      }
      if (c == 'people') {
        const alt = COM.people[me()] || {};
        COM.people[me()] = { ...alt, ...clean(o), h: alt.h, groups: alt.groups };
        const w = Object.fromEntries(Object.entries(o).filter(([k]) => !PK.includes(k))),
          p = { nick: S.nick, bio: S.bio || '', cover: o.cover || '', pub: !!S.pub, werte: w, pic: okPic(S.pic) ? S.pic : '' },
          j = JSON.stringify(p);
        if (j != lp) {
          clearTimeout(pz);
          pz = setTimeout(
            () =>
              rpc('profil_setzen', { p })
                .then(() => {
                  lp = j;
                  LS('ap-kp', j);
                })
                .catch(e => e.netz || say(e.message)),
            1200,
          );
        }
        return true;
      }
      COM[c][id] = clean(o);
      tu('dok_setzen', { co: c, di: id, p: o }).catch(() => {});
      return true;
    }
    function cdelK(c, id) {
      delete COM[c][id];
      c == 'posts' ? tu('post_weg', { pid: id }).catch(() => {}) : tu('dok_weg', { co: c, di: id }).catch(() => {});
    }
    // ---------- Training im Konto sichern, nur mit eigener Zustimmung
    const paket = () => ({ v: 2, date: today(), S: { ...S, pic: undefined }, W, C, FD, FT });
    let wS = '';
    function bald() {
      if (!on || !S.wolke) return;
      clearTimeout(bz);
      bz = setTimeout(async () => {
        const d = JSON.stringify(paket());
        if (d == wS) return;
        try {
          const at = await rpc('sich_setzen', { p: JSON.parse(d) });
          wS = d;
          LS('ap-wz', at);
        } catch (e) {
          if (!e.netz) say(e.message);
        }
      }, 6000);
    }
    async function wolkeDa() {
      try {
        const r = await rpc('sich_holen', { nur_zeit: true });
        if (!r) return;
        S.wolke = 0;
        const hat = W.length || S.goals.length;
        if (hat && LS('ap-wz') == r.at) {
          S.wolke = 1;
          saveS();
          return;
        }
        KTo.wz = r.at;
        openS('wolke');
      } catch (e) {}
    }
    // ---------- Chat
    let cd = null,
      cl = [];
    const cName = c => (c.typ == 'gruppe' ? c.name || 'Gruppe' : c.u ? who(c.u) : 'Gelöschtes Konto'),
      ungel = () => (st?.chats || []).reduce((a, c) => a + (c.neu || 0), 0);
    async function cHol(neu) {
      const r = KTo.rid,
        x = await rpc('chat', { r, vor: null, nach: neu || !cl.length ? null : cl.at(-1).id });
      if (KTo.rid != r) return;
      if (!x) {
        KTo.rid = null;
        cd = null;
        say('Diesen Chat gibt es nicht mehr.');
        return go('chats');
      }
      leute(x.l);
      cd = x;
      const w = cl.length;
      cl = neu
        ? x.n
        : [...cl.filter(m => m.id > 0), ...x.n.filter(n => !cl.some(m => m.id == n.id)), ...cl.filter(m => m.id < 0)];
      if (x.r.typ == 'gruppe') {
        COM.groups[r] = { ...x.r, z: x.m.length };
        for (const m of x.m)
          COM.people[m.u] = { ...COM.people[m.u], groups: [...new Set([...(COM.people[m.u]?.groups || []), r])] };
      }
      const c = st?.chats.find(c => c.id == r);
      if (c) delete c.neu;
      const f = [...new Set(cl.map(m => m.d?.p).filter(p => p && !COM.posts[p] && !(p in gt)))];
      for (const p of f) {
        gt[p] = 1;
        rpc('beitrag', { pid: p })
          .then(b => {
            if (b) {
              leute(b.l);
              auf([b.p]);
            } else gt[p] = 0;
            cDraw();
          })
          .catch(() => {
            delete gt[p];
          });
      }
      cDraw(neu || x.n.length || w != cl.length);
    }
    const gt = {},
      zeit = t => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }),
      tag = t => {
        const k = key(new Date(t));
        return k == today() ? 'Heute' : k == add(today(), -1) ? 'Gestern' : nice(k);
      };
    const mini = id => {
      const p = COM.posts[id];
      return p
        ? `<button class="cpo" data-act="cpost" data-id="${esc(id)}">${p.m ? (p.ty == 'video' ? `<video src="${url(p.m)}" muted playsinline preload="metadata"></video>` : `<img src="${url(p.m)}" alt="">`) : ''}<span><b>${esc(p.by == me() ? 'Dein Beitrag' : who(p.by))}</b>${esc(short(p.t || (p.ty == 'video' ? 'Video' : 'Bild'), 90))}</span></button>`
        : `<span class="cpo"><span>${gt[id] === 0 ? 'Beitrag nicht mehr verfügbar' : 'Beitrag lädt …'}</span></span>`;
    };
    function blasen() {
      let d = '',
        u = '',
        h = '';
      const g = cd?.r.typ == 'gruppe',
        lz = cl.findLast?.(m => m.u == me() && m.id > 0),
        ab = g ? 0 : cd?.m.find(m => m.u != me())?.ab || 0;
      for (const m of cl) {
        const t = tag(m.at),
          my = m.u == me();
        if (t != d) {
          h += `<div class="cta">${t}</div>`;
          d = t;
          u = '';
        }
        const e = m.u != u;
        u = m.u;
        h += `<div class="cb ${my ? 'my' : ''} ${e ? 'er' : ''}">${g && !my ? (e ? `<button class="cav" data-sh="person" data-id="${esc(m.u)}" aria-label="Profil von ${esc(who(m.u))}">${av(m.u)}</button>` : '<span class="cav"></span>') : ''}<button class="cbl" data-sh="nmenu" data-id="${m.id}">${g && !my && e ? `<b>${esc(who(m.u))}</b>` : ''}${m.t ? `<span>${esc(m.t)}</span>` : ''}<small>${m.id < 0 ? (m.f ? 'Nicht gesendet' : '…') : zeit(m.at)}</small></button>${m.d?.p ? mini(m.d.p) : ''}</div>`;
        if (m == lz && ab >= m.at) h += '<div class="cge">Gelesen</div>';
      }
      return h || `<p class="mut" style="text-align:center;margin:auto">Schreib die erste Nachricht.</p>`;
    }
    function cDraw(runter) {
      const e = $('cl');
      if (!e) return;
      const u = runter || e.scrollHeight - e.scrollTop - e.clientHeight < 80,
        h = (cl.length >= 60 && !cl._e ? '<button class="txt" data-act="calt">Ältere Nachrichten</button>' : '') + blasen();
      if (e._h != h) {
        e._h = h;
        e.innerHTML = h;
        if (u) e.scrollTop = e.scrollHeight;
      }
      const k = $('ck');
      if (k && cd) {
        const n = kopf();
        if (k._h != n) {
          k._h = n;
          k.innerHTML = n;
        }
      }
      const a = $('ca');
      if (a) a.hidden = !cd?.r.anfrage;
    }
    const kopf = () => {
      const g = cd.r.typ == 'gruppe',
        a = cd.m.find(m => m.u != me())?.u;
      return g
        ? `<button data-sh="ginfo"><i class="gav">${esc((cd.r.name || 'G').slice(0, 1).toUpperCase())}</i><span><b>${esc(cd.r.name)}</b><small>${cd.m.length} ${cd.m.length == 1 ? 'Mitglied' : 'Mitglieder'}</small></span></button>`
        : a
          ? `<button data-sh="person" data-id="${esc(a)}">${av(a)}<span><b>${esc(who(a))}</b><small>@${esc(COM.people[a]?.h || '')}</small></span></button>`
          : '<b>Chat</b>';
    };
    async function chatAuf(r) {
      if (!r) return;
      KTo.rid = r;
      cl = [];
      cd = null;
      closeS();
      svX();
      go('chat');
      try {
        await cHol(1);
      } catch (e) {
        say(e.message);
      }
    }
    // ---------- Links: ein Beitrag, ein Profil oder eine Gruppe
    const lk0 = new URLSearchParams(location.search);
    for (const k of ['p', 'u', 'g'])
      if (lk0.get(k) && /^[a-z0-9_.]{3,40}$/i.test(lk0.get(k))) {
        try {
          sessionStorage.setItem('ap-lk', k + ':' + lk0.get(k));
        } catch (e) {}
      }
    // Rückkehr aus einer E-Mail: Konto bestätigt oder Passwort vergessen
    {
      const h = new URLSearchParams(location.hash.slice(1));
      if (h.get('access_token')) {
        let id;
        try {
          id = JSON.parse(atob(h.get('access_token').split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        } catch (e) {}
        if (id?.sub) {
          merk({
            access_token: h.get('access_token'),
            refresh_token: h.get('refresh_token'),
            expires_in: +h.get('expires_in'),
            user: { id: id.sub, email: id.email },
          });
          if (h.get('type') == 'recovery') setTimeout(() => openS('pwneu'), 1500);
        }
      }
      if (h.get('error_code')) {
        const m = MSG[h.get('error_code')] || 'Dieser Link geht nicht mehr. Melde dich an oder fordere einen neuen an.';
        setTimeout(() => say(m), 1500);
      }
      if (h.get('access_token') || h.get('error_code') || lk0.has('p') || lk0.has('u') || lk0.has('g'))
        history.replaceState(null, '', location.pathname);
    }
    async function link() {
      let l = null;
      try {
        l = sessionStorage.getItem('ap-lk');
      } catch (e) {}
      if (!l) return;
      if (!on) return openS('konto');
      sessionStorage.removeItem('ap-lk');
      const k = l[0],
        v = l.slice(2);
      try {
        if (k == 'g') return chatAuf(await rpc('gruppe_rein', { r: null, code: v }));
        if (k == 'u') return persAuf(v);
        const b = await rpc('beitrag', { pid: v });
        if (!b) return say('Diesen Beitrag gibt es nicht mehr, oder er ist nicht für dich freigegeben.');
        leute(b.l);
        auf([b.p]);
        km[v] = b.k;
        openS('beitrag', { id: v });
      } catch (e) {
        say(e.message);
      }
    }
    async function persAuf(u) {
      closeS();
      svX();
      if (typeof wz != 'undefined') wz = null;
      zz = null;
      if (u == me() || u == st?.ich.h) return go('ich');
      KTo.pid = u;
      KTo.pd = null;
      go('person');
      try {
        const x = await rpc('person', { w: u });
        if (KTo.pid != u) return;
        KTo.pd = x || 0;
        if (x) {
          KTo.pid = x.id;
          const o = COM.people[x.id] || {};
          COM.people[x.id] = { ...o, ...x.p, pic: o.pic || '' };
          if (x.p.pv && (o.pv != x.p.pv || !o.pic)) bildN.add(x.id);
          bilder();
          auf(x.posts);
        }
        if (view == 'person') same();
      } catch (e) {
        say(e.message);
      }
    }
    const KTo = {
      web: true,
      on: false,
      km,
      get st() {
        return st;
      },
      get cd() {
        return cd;
      },
      get cl() {
        return cl;
      },
      set cl(v) {
        cl = v;
      },
      rpc,
      tu,
      hol,
      js,
      merk,
      tok,
      leute,
      auf,
      feed,
      stand,
      alles,
      rein,
      raus0,
      takt,
      upload,
      weg,
      bald,
      paket,
      cHol,
      cDraw,
      cName,
      chatAuf,
      persAuf,
      link,
      ungel,
      zeig,
      cput: cputK,
      cdel: cdelK,
      datei: id => ST + '/storage/v1/object/public/medien/' + String(id).split('/').map(encodeURIComponent).join('/'),
      mail: () => ses?.m,
      ses: () => ses,
      knopf() {
        const n = ungel();
        return `<button class="ico gl" style="position:relative" data-go="chats" aria-label="Chats, ${n} neu">${ic('chat')}${n ? `<span class="cnt">${n}</span>` : ''}</button>`;
      },
      mehr: a => feed(a, 1),
      inbox: () =>
        (st?.mit || []).map(m => ({
          u: m.u,
          at: m.at,
          art: m.art,
          id: m.ziel,
          t:
            {
              folgt: 'folgt dir jetzt',
              anfrage: 'möchte dir folgen',
              angenommen: 'hat deine Anfrage angenommen',
              like: 'gibt dir Respekt' + (m.t ? `: ${short(m.t, 40)}` : ''),
              komm: `hat kommentiert: ${m.t}`,
              gruppe: `hat dich zu „${m.t}“ hinzugefügt`,
            }[m.art] || '',
        })),
    };
    if (ses) nachStart(rein);
    else setTimeout(link, 1800);
    return KTo;
  })();
if (KT) {
  const w = location.origin + location.pathname,
    tor = t =>
      `<section class="card tor"><h2>${t}</h2><p>Mit einem Konto kannst du posten, folgen, kommentieren, chatten und Gruppen gründen. Dein Training funktioniert auch ohne.</p><button class="p" data-sh="konto">Konto erstellen</button><button data-sh="konto" data-v="an">Ich habe schon eins</button></section>`;
  const teileLink = async (t, l) => {
    if (navigator.share)
      try {
        return await navigator.share({ title: 'Athletes Place', text: t, url: l });
      } catch (e) {
        if (e.name == 'AbortError') return;
      }
    copyT(l, 'Link kopiert.');
  };
  const zeile = (u, r) =>
      `<div class="it"><button class="exb zl" data-sh="person" data-id="${esc(u)}">${av(u)}<span><b>${esc(who(u))}</b><span class="mut">@${esc(COM.people[u]?.h || '')}</span></span></button>${r || ''}</div>`,
    folgB = (u, z = '') => {
      const f = S.follow.includes(u),
        o = KT.st?.offen.includes(u);
      return `<button data-act="folg" data-id="${esc(u)}" class="${f || o ? '' : 'p'}" ${z}>${f ? 'Gefolgt' : o ? 'Angefragt' : 'Folgen'}</button>`;
    };
  const pwf = (l, a) =>
    `<label for="kt-p">${l}<input id="kt-p" type="password" autocomplete="${a}" minlength="8" maxlength="72"></label>`;
  // ---------- Fenster
  Object.assign(SH, {
    konto: d => {
      const an = d.v == 'an',
        h = sessionStorage.getItem('ap-lk');
      return `<h2>${an ? 'Anmelden' : 'Konto erstellen'}</h2>${h && !an ? '<p>Du brauchst ein Konto, um das zu sehen.</p>' : ''}<form id="kf">${an ? '' : `<label for="kt-h">Nutzername<input id="kt-h" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="20" placeholder="z. B. max.laeuft"></label><p class="mut" id="kt-hs" role="status">So finden dich andere. Dein echter Name muss es nicht sein.</p>`}<label for="kt-m">E-Mail<input id="kt-m" type="email" autocomplete="email" autocapitalize="none" inputmode="email"></label>${an ? pwf('Passwort', 'current-password') : pwf('Passwort, mindestens 8 Zeichen', 'new-password')}${an ? '' : `<label class="sw" for="kt-a">Ich bin mindestens 16 Jahre alt<input type="checkbox" id="kt-a"></label><label class="sw" for="kt-r"><span>Ich akzeptiere <button type="button" class="txt" data-act="regeln">Regeln und Datenschutz</button></span><input type="checkbox" id="kt-r"></label>`}<p id="kt-f" role="alert"></p><button class="p" id="kt-go" data-act="${an ? 'ktan' : 'ktneu'}">${an ? 'Anmelden' : 'Konto erstellen'}</button></form><button data-sh="konto" data-v="${an ? '' : 'an'}">${an ? 'Neues Konto erstellen' : 'Ich habe schon ein Konto'}</button>${an && SB.mail ? '<button class="txt" data-act="ktpw">Passwort vergessen</button>' : ''}`;
    },
    kname: () =>
      `<h2>Dein Nutzername</h2><p>Das fehlt noch, dann ist dein Konto fertig.</p><label for="kt-h">Nutzername<input id="kt-h" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="20" value="${esc(LS('ap-kh') || '')}"></label><p class="mut" id="kt-hs" role="status"></p><label class="sw" for="kt-a">Ich bin mindestens 16 Jahre alt<input type="checkbox" id="kt-a"></label><p id="kt-f" role="alert"></p><button class="p" data-act="ktname">Fertig</button><button data-act="ktraus">Abmelden</button>`,
    pwneu: () =>
      `<h2>Neues Passwort</h2><form id="kf">${pwf('Neues Passwort, mindestens 8 Zeichen', 'new-password')}<p id="kt-f" role="alert"></p><button class="p" id="kt-go" data-act="ktpwneu">Speichern</button></form>`,
    kweg: () =>
      `<h2>Konto löschen</h2><p>Dein Profil, deine Beiträge, Kommentare, privaten Chats und die Sicherung im Konto werden sofort und endgültig gelöscht. Dein Training auf diesem Gerät bleibt.</p><label for="kt-w">Schreib zum Bestätigen deinen Nutzernamen<input id="kt-w" autocapitalize="none" autocomplete="off"></label><button data-act="ktweg">Konto endgültig löschen</button>`,
    wolke: () =>
      `<h2>Training im Konto gefunden</h2><p>In deinem Konto liegt eine Sicherung vom ${new Date(KT.wz).toLocaleDateString('de-DE')}, ${new Date(KT.wz).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr.</p><button class="p" data-act="wolkehol">Auf dieses Gerät holen</button><p class="mut">Trainings, die schon auf dem Gerät sind, bleiben erhalten.</p><button data-act="close">Jetzt nicht</button>`,
    teil: d => {
      const c = (KT.st?.chats || []).filter(c => !c.anfrage),
        da = new Set(c.map(x => x.u)),
        f = S.follow.filter(u => !da.has(u)).slice(0, 30);
      return `<h2>Teilen</h2><input id="te-t" maxlength="500" aria-label="Nachricht dazu" placeholder="Nachricht dazu, wenn du magst"><div class="tel">${c
        .slice(0, 30)
        .map(
          x =>
            `<button data-act="teilr" data-r="${x.id}" data-id="${esc(d.id)}">${x.typ == 'gruppe' ? `<i class="gav">${esc((x.name || 'G').slice(0, 1).toUpperCase())}</i>` : x.u ? av(x.u) : ''}<span>${esc(short(KT.cName(x), 14))}</span></button>`,
        )
        .join(
          '',
        )}${f.map(u => `<button data-act="teilr" data-u="${esc(u)}" data-id="${esc(d.id)}">${av(u)}<span>${esc(short(who(u), 14))}</span></button>`).join('')}</div>${c.length || f.length ? '' : '<p class="mut">Folge jemandem oder starte einen Chat, dann kannst du hier direkt teilen.</p>'}<button data-act="teill" data-id="${esc(d.id)}">${ic('send')}Link teilen</button><p class="mut">Den Link kann nur öffnen, wer ein Konto hat und den Beitrag sehen darf.</p>`;
    },
    pmehr: d => {
      const p = COM.posts[d.id];
      return p
        ? `<h2>Beitrag von ${esc(who(p.by))}</h2><button data-act="aushid" data-id="${esc(d.id)}">Ausblenden</button><button data-sh="melde" data-art="post" data-id="${esc(d.id)}">Melden</button><button data-act="blk" data-id="${esc(p.by)}">${esc(who(p.by))} blockieren</button>`
        : '<p>Diesen Beitrag gibt es nicht mehr.</p>';
    },
    melde: d =>
      `<h2>Melden</h2><p>Was stimmt nicht? Die andere Person erfährt nicht, wer gemeldet hat.</p><label for="me-t">Hinweis dazu, wenn du magst<input id="me-t" maxlength="300"></label>${['Spam oder Fake', 'Beleidigung oder Mobbing', 'Hass oder Gewalt', 'Nacktheit oder Sexuelles', 'Gefährlich, zum Beispiel Doping oder Essstörung', 'Etwas anderes'].map(g => `<button class="pick" data-act="meld" data-art="${esc(d.art)}" data-id="${esc(d.id)}" data-v="${g}"><b>${g}</b></button>`).join('')}`,
    beitrag: d => {
      const p = COM.posts[d.id];
      return p ? `<h2>Beitrag</h2>${post({ ...p, id: d.id })}` : '<p>Diesen Beitrag gibt es nicht mehr.</p>';
    },
    persmenu: d =>
      `<h2>${esc(who(d.id))}</h2><button data-act="teilu" data-id="${esc(d.id)}">${ic('send')}Profil teilen</button><button data-sh="melde" data-art="person" data-id="${esc(d.id)}">Melden</button>${KT.st?.block.includes(d.id) ? `<button data-act="unblk" data-id="${esc(d.id)}">Nicht mehr blockieren</button>` : `<button data-act="blk" data-id="${esc(d.id)}">Blockieren</button>`}`,
    nmenu: d => {
      const m = KT.cl.find(x => x.id == d.id);
      if (!m) return '<p>Diese Nachricht gibt es nicht mehr.</p>';
      const my = m.u == me();
      return `<h2>Nachricht</h2>${m.t ? `<p>${esc(m.t)}</p>` : ''}${m.t ? `<button data-act="ncopy" data-id="${m.id}">Kopieren</button>` : ''}${m.f ? `<button class="p" data-act="nneu" data-id="${m.id}">Noch einmal senden</button>` : ''}${my ? `<button data-act="nweg" data-id="${m.id}">Für alle löschen</button>` : `<button data-sh="melde" data-art="nachricht" data-id="${m.id}">Melden</button>`}`;
    },
    neuchat: () => {
      const l = S.follow;
      return `<h2>Neuer Chat</h2>${l.map(u => zeile(u, `<button class="p" data-act="dm" data-id="${esc(u)}">Schreiben</button>`)).join('') || '<p class="mut">Hier stehen alle, denen du folgst.</p>'}<button data-go="leute">${ic('such')}Leute suchen</button><button data-sh="newgroup">${ic('com')}Gruppe gründen</button>`;
    },
    newgroup: () =>
      `<h2>Gruppe gründen</h2><div class="g2">${fld('Name', 'n-name', 'maxlength="40"', 'f2')}${fld('Worum geht es?', 'n-desc', 'maxlength="140"', 'f2')}${sel(
        'Wochenziel zählt',
        'n-m',
        [
          ['n', 'Einheiten'],
          ['km', 'Kilometer'],
        ],
        'n',
      )}${fld('Ziel zusammen', 'n-goal', 'inputmode="numeric" placeholder="optional"')}</div><label class="sw" for="n-offen">Offen für alle<input type="checkbox" id="n-offen"></label><p class="mut">Offene Gruppen stehen in der Liste und jeder kann beitreten. In geschlossene kommt man nur mit Einladung.</p><button class="p" data-act="addgroup">Gründen</button>`,
    gset: () => {
      const r = KT.cd.r;
      return `<h2>Gruppe bearbeiten</h2><div class="g2">${fld('Name', 'n-name', `maxlength="40" value="${esc(r.name)}"`, 'f2')}${fld('Worum geht es?', 'n-desc', `maxlength="140" value="${esc(r.desc)}"`, 'f2')}${sel(
        'Wochenziel zählt',
        'n-m',
        [
          ['n', 'Einheiten'],
          ['km', 'Kilometer'],
        ],
        r.m,
      )}${fld('Ziel zusammen', 'n-goal', `inputmode="numeric" value="${+r.goal || ''}"`)}</div><label class="sw" for="n-offen">Offen für alle<input type="checkbox" id="n-offen" ${r.offen ? 'checked' : ''}></label><button class="p" data-act="gsetz">Speichern</button><button data-act="gloe">Gruppe löschen</button>`;
    },
    ginfo: () => {
      const x = KT.cd;
      if (!x) return '';
      const r = x.r,
        ich = x.m.find(m => m.u == me()),
        k = r.m || 'n',
        ids = x.m.map(m => m.u),
        sum = ids.reduce((a, u) => a + wkv(COM.people[u], k), 0),
        rk = rkRows(k, ranked(k, 'alle', ids));
      return `<h2>${esc(r.name)}</h2>${r.desc ? `<p>${esc(r.desc)}</p>` : ''}${+r.goal ? `<section class="card"><b>Wochenziel</b><p><b>${fmt(k, sum)}</b> von ${fmt(k, +r.goal)}</p><div class="pb"><i style="width:${Math.min(100, (sum / r.goal) * 100)}%"></i></div>${rk || '<p class="mut">Es zählen Mitglieder mit freigeschaltetem Profil.</p>'}</section>` : ''}<div class="g2"><button class="p" data-act="glink">${ic('send')}Einladen</button><button data-sh="gdazu">${ic('plus')}Hinzufügen</button></div><button data-sh="compose" data-id="g:${r.id}">Beitrag nur für die Gruppe</button><h3>${x.m.length} ${x.m.length == 1 ? 'Mitglied' : 'Mitglieder'}</h3>${x.m.map(m => zeile(m.u, m.chef ? '<span class="chip">Leitung</span>' : ich?.chef && m.u != me() ? `<button class="ico" data-act="gkick" data-id="${esc(m.u)}" aria-label="${esc(who(m.u))} entfernen">${ic('x')}</button>` : '')).join('')}${ich?.chef ? '<button data-sh="gset">Gruppe bearbeiten</button>' : `<button data-sh="melde" data-art="gruppe" data-id="${r.id}">Gruppe melden</button>`}<button data-act="gleave">Gruppe verlassen</button>`;
    },
    gdazu: () => {
      const da = new Set(KT.cd.m.map(m => m.u)),
        l = S.follow.filter(u => !da.has(u));
      return `<h2>Hinzufügen</h2><p class="mut">Direkt hinzufügen geht bei Leuten, die dir auch folgen. Allen anderen schickst du die Einladung.</p>${l.map(u => zeile(u, `<button data-act="gdaz" data-id="${esc(u)}">Hinzufügen</button>`)).join('')}<button data-act="glink">${ic('send')}Einladung teilen</button>`;
    },
    folgl: d => `<h2>${d.v == 'fans' ? 'Follower' : 'Folgt'}</h2><div id="fo-l"><p class="mut">Lädt …</p></div>`,
  });
  const S0k = { comments: SH.comments, vmenu: SH.vmenu, wmenu: SH.wmenu, leute: SH.leute };
  SH.comments = d => {
    if (!KT.on) return S0k.comments(d);
    const p = COM.posts[d.id],
      l = KT.km[d.id];
    if (!p) return '<p>Diesen Beitrag gibt es nicht mehr.</p>';
    return `<h2>Kommentare</h2><p>${esc(p.by == me() ? S.nick || 'Du' : who(p.by))}: ${esc(p.t || (p.ty == 'video' ? 'Video' : 'Bild'))}</p>${l ? l.map(c => `<div class="it">${av(c.u)}<div><b>${esc(c.u == me() ? S.nick || 'Du' : who(c.u))}</b>${esc(c.t)}<br><span class="mut">${ago(c.at)}</span></div>${c.u == me() || p.by == me() ? `<button class="ico" data-act="kwegk" data-id="${c.id}" data-p="${esc(d.id)}" aria-label="Kommentar löschen">${ic('x')}</button>` : `<button class="ico" data-sh="melde" data-art="kommentar" data-id="${c.id}" aria-label="Kommentar melden">${ic('dots')}</button>`}</div>`).join('') || '<p class="mut">Noch keine Kommentare.</p>' : '<p class="mut">Lädt …</p>'}<div class="hd"><input id="cm" maxlength="300" aria-label="Kommentar" placeholder="Kommentar"><button class="p" data-act="comment" data-id="${esc(d.id)}">Senden</button></div>`;
  };
  SH.inbox = (f => () => {
    if (!KT.on) return f();
    const l = KT.inbox();
    return `<h2>Mitteilungen</h2>${l.map(n => `<div class="it"><button class="exb zl" data-act="mito" data-art="${n.art}" data-u="${esc(n.u)}" data-id="${esc(n.id)}">${av(n.u)}<span><b>${esc(who(n.u))}</b><span class="mut">${esc(n.t)}, ${ago(n.at)}</span></span></button>${n.art == 'anfrage' ? `<button class="p" data-act="anja" data-id="${esc(n.u)}">Annehmen</button><button class="ico" data-act="annein" data-id="${esc(n.u)}" aria-label="Ablehnen">${ic('x')}</button>` : n.art == 'folgt' && !S.follow.includes(n.u) ? folgB(n.u) : ''}</div>`).join('') || '<p class="mut">Noch nichts Neues. Hier siehst du Follower, Respekt und Kommentare.</p>'}`;
  })(SH.inbox);
  for (const k of ['vmenu', 'wmenu'])
    SH[k] = d => {
      const h = S0k[k](d),
        p = COM.posts[d.id];
      return !KT.on || !p
        ? h
        : h +
            `<button data-sh="teil" data-id="${esc(d.id)}">${ic('send')}Teilen</button>` +
            (p.by == me()
              ? ''
              : `<button data-sh="melde" data-art="post" data-id="${esc(d.id)}">Melden</button><button data-act="blk" data-id="${esc(p.by)}">${esc(who(p.by))} blockieren</button>`);
    };
  const o1 = openS;
  openS = (k, d = {}) => {
    if (KT.on) {
      if (k == 'person') return KT.persAuf(d.id);
      if (k == 'people') return go('leute');
      if (k == 'leute') {
        o1('folgl', { v: d.id == 'fans' ? 'fans' : 'folgt', u: me() });
        return fol(d.id == 'fans' ? 'fans' : 'folgt', me());
      }
      if (k == 'folgl') {
        o1(k, d);
        return fol(d.v, d.u);
      }
      if (k == 'comments') {
        o1(k, d);
        if (!d.da)
          KT.rpc('beitrag', { pid: d.id })
            .then(b => {
              if (!b) return;
              KT.leute(b.l);
              KT.auf([b.p]);
              KT.km[d.id] = b.k;
              if (sheet?.k == 'comments' && sheet.d.id == d.id) {
                const t = G('cm'),
                  f = document.activeElement?.id == 'cm';
                o1('comments', { id: d.id, da: 1 });
                if (t) $('cm').value = t;
                if (f) $('cm').focus();
              }
            })
            .catch(e => say(e.message));
        return;
      }
      if (k == 'ginfo' && KT.cd) {
        KT.rpc('rang')
          .then(l => {
            let n = 0;
            for (const u in l)
              if (u != me() && COM.people[u] && !COM.people[u].week && l[u].week) {
                COM.people[u] = {
                  ...COM.people[u],
                  ...l[u],
                  pic: COM.people[u].pic,
                  pv: COM.people[u].pv,
                  groups: COM.people[u].groups,
                };
                n++;
              }
            if (n && sheet?.k == 'ginfo') o1('ginfo');
          })
          .catch(() => {});
      }
    } else if (['people', 'newgroup', 'comments'].includes(k)) return o1('konto', {});
    return o1(k, d);
  };
  const fol = (v, u) =>
    KT.rpc('liste', { w: u, art: v })
      .then(r => {
        KT.leute(r.l);
        if ($('fo-l'))
          $('fo-l').innerHTML =
            r.i.map(x => zeile(x, x == me() ? '' : v == 'fans' && u == me() ? `${folgB(x)}` : folgB(x))).join('') ||
            '<p class="mut">Noch niemand.</p>';
      })
      .catch(e => say(e.message));
  // ---------- Ansichten
  Object.assign(V, {
    chats() {
      if (!KT.on) return bk('Chats', 'community') + tor('Chatte mit deinen Leuten');
      const l = KT.st?.chats,
        z = c =>
          `<button class="chz" data-act="chauf" data-id="${c.id}">${c.typ == 'gruppe' ? `<i class="gav">${esc((c.name || 'G').slice(0, 1).toUpperCase())}</i>` : c.u ? av(c.u) : '<span class="av">?</span>'}<span><b>${esc(KT.cName(c))}</b><span class="mut">${c.l ? esc((c.l.u == me() ? 'Du: ' : c.typ == 'gruppe' && c.l.u ? who(c.l.u) + ': ' : '') + (c.l.t || 'Beitrag geteilt')) : 'Noch keine Nachricht'}</span></span><small>${ago(c.l?.at || c.z)}${c.neu ? `<i>${c.neu}</i>` : ''}</small></button>`,
        q = (l || []).filter(c => c.anfrage),
        n = (l || []).filter(c => !c.anfrage);
      return (
        bk('Chats', 'community', `<button class="ico p" data-sh="neuchat" aria-label="Neuer Chat">${ic('plus')}</button>`) +
        (!l
          ? '<p class="mut">Lädt …</p>'
          : `${q.length ? `<h2>Anfragen</h2><section class="card chl">${q.map(z).join('')}</section>` : ''}${n.length ? `<section class="card chl">${n.map(z).join('')}</section>` : q.length ? '' : '<section class="card"><h2>Noch keine Chats</h2><p>Schreib Freunden direkt oder gründe eine Gruppe.</p><button class="p" data-sh="neuchat">Chat starten</button></section>'}`)
      );
    },
    chat() {
      if (!KT.on || !KT.rid) return V.chats();
      return `<div class="cw"><header class="ch0"><button class="ico" data-zur data-go="chats" aria-label="Zurück">${ic('back')}</button><div id="ck"></div></header><div id="cl" role="log" aria-label="Nachrichten"></div><div id="ca" hidden><p>Diese Person folgst du nicht. Willst du den Chat annehmen?</p><div class="g2"><button class="p" data-act="cja">Annehmen</button><button data-act="cnein">Blockieren</button></div></div><div class="cin"><textarea id="ct" rows="1" maxlength="1000" aria-label="Nachricht" placeholder="Nachricht"></textarea><button class="ico p" data-act="csend" aria-label="Senden">${ic('send')}</button></div></div>`;
    },
    leute() {
      if (!KT.on) return bk('Leute', 'community') + tor('Finde deine Leute');
      return (
        bk('Leute', 'community') +
        `<div class="sf">${ic('such')}<input id="le-q" type="search" autocapitalize="none" autocorrect="off" maxlength="30" aria-label="Name oder Nutzername" placeholder="Name oder Nutzername" value="${esc(KT.lq || '')}"></div><button data-act="einlad">${ic('send')}Freunde einladen</button><section class="card" id="le-l">${leL()}</section>`
      );
    },
    person() {
      const id = KT.pid,
        x = KT.pd;
      if (!KT.on || !id) return V.home();
      if (x === 0) return bk('Profil', 'community') + '<section class="card"><p>Dieses Profil gibt es nicht.</p></section>';
      if (!x) return bk('Profil', 'community') + '<p class="mut">Lädt …</p>';
      const p = COM.people[id] || {},
        m = feedP().filter(q => q.by == id && !q.g),
        r = p.lifts || p.runs ? cmpL(p, myStats()) : [],
        lv = live(id);
      return (
        bk(
          '@' + esc(p.h || ''),
          'community',
          `<button class="ico" data-sh="persmenu" data-id="${esc(id)}" aria-label="Mehr">${ic('dots')}</button>`,
        ) +
        `<div class="idr2"><button class="pfp ${lv ? 'live' : ''}" ${lv ? 'data-act="story"' : 'disabled'} data-id="${esc(id)}" aria-label="Zwischenzeit ansehen">${av(id)}</button><div class="pst"><div><b>${x.n}</b>Beiträge</div><button data-sh="folgl" data-v="fans" data-u="${esc(id)}"><b>${x.fans}</b>Follower</button><button data-sh="folgl" data-v="folgt" data-u="${esc(id)}"><b>${x.folgt}</b>folgt</button></div></div><div class="nm"><h1>${esc(who(id))}</h1>${p.bio ? `<p style="white-space:pre-line">${esc(p.bio)}</p>` : ''}<p class="mut">${esc((p.sports || []).slice(0, 4).join(', '))}${p.region?.lk ? (p.sports?.length ? '. ' : '') + esc(p.region.lk) : ''}${x.folgtmir ? `${p.sports?.length || p.region?.lk ? '. ' : ''}Folgt dir` : ''}</p></div>${x.block ? `<button data-act="unblk" data-id="${esc(id)}">Nicht mehr blockieren</button>` : `<div class="g2">${folgB(id)}<button data-act="dm" data-id="${esc(id)}">${ic('chat')}Nachricht</button></div>`}
 ${x.zu ? `<section class="card tor">${ic('lock')}<h2>Privates Profil</h2><p>Folge ${esc(who(id))}, um Beiträge und Werte zu sehen.</p></section>` : `${pins(id).length ? `<div class="hls">${vit(id)}</div>` : ''}${m.length ? `<div class="ras">${m.slice(0, 60).map(tile).join('')}</div>` : '<p class="mut">Noch keine Beiträge.</p>'}${r.length ? `<section class="card"><h2>Ihr im Vergleich</h2><div>${r.map(z => `<div class="it"><div><b>${esc(z.s)}, ${z.d.n}</b></div><span style="text-align:right"><b>${rF(z.s, z.d, z.a)}</b><br><span class="mut">Du ${z.b != null ? rF(z.s, z.d, z.b) : '–'}</span></span></div>`).join('')}</div></section>` : ''}`}`
      );
    },
    konto() {
      const i = KT.st?.ich;
      if (!KT.on || !i) return bk('Konto', 'ich') + tor('Dein Konto');
      return (
        bk('Konto', 'ich') +
        `<section class="card"><h2>@${esc(i.h)}</h2><p class="mut">${esc(KT.mail() || '')}</p><label for="ko-h">Nutzername<input id="ko-h" autocapitalize="none" autocorrect="off" maxlength="20" value="${esc(i.h)}"></label><button data-act="ktah">Nutzernamen ändern</button><button data-act="teilu" data-id="${esc(me())}">${ic('send')}Profil teilen</button></section>
 <section class="card"><label class="sw" for="ko-p">Privates Profil<input type="checkbox" id="ko-p" ${i.privat ? 'checked' : ''}></label><p class="mut">Nur Follower, die du annimmst, sehen deine Beiträge und Werte. Name und Profilbild bleiben sichtbar.</p></section>
 <section class="card"><label class="sw" for="ko-w">Training im Konto sichern<input type="checkbox" id="ko-w" ${S.wolke ? 'checked' : ''}></label><p class="mut">Speichert Trainings, Ziele, Körperdaten, Schlaf, Check-ins, Essen, Schmerz- und Krankheitsangaben auf dem Server, damit du sie auf jedem Gerät hast. Darunter sind Gesundheitsdaten. Nur du kannst sie in der App abrufen. Schaltest du es aus, wird die Sicherung gelöscht. Fotos nur für dich bleiben auf dem Gerät.</p></section>
 ${KT.st.block.length ? `<section class="card"><h2>Blockiert</h2>${KT.st.block.map(u => zeile(u, `<button data-act="unblk" data-id="${esc(u)}">Freigeben</button>`)).join('')}</section>` : ''}
 ${i.admin ? `<button data-act="melda">Meldungen${KT.st.meld ? `: ${KT.st.meld} offen` : ''}</button>` : ''}<button data-go="regeln">Regeln und Datenschutz</button><button data-sh="pwneu">Passwort ändern</button><button data-act="ktraus">Abmelden</button><button class="txt" data-sh="kweg">Konto löschen</button>`
      );
    },
    regeln() {
      const b = (h, l) => `<section class="card"><h2>${h}</h2>${l.map(x => `<p>${x}</p>`).join('')}</section>`;
      return (
        bk('Regeln und Datenschutz', KT.on ? 'konto' : 'community') +
        b('Regeln', [
          'Sei fair. Keine Beleidigungen, kein Hass, keine Gewalt, keine Nacktheit.',
          'Poste nur Bilder und Videos, die dir gehören und mit denen alle darauf einverstanden sind.',
          'Keine Werbung für Doping, gefährliche Diäten oder verbotene Mittel.',
          'Du kannst alles melden und jeden blockieren. Wer gegen die Regeln verstößt, verliert Beiträge oder das Konto.',
        ]) +
        b('Was gespeichert wird', [
          'Für dein Konto: E-Mail, verschlüsseltes Passwort, Nutzername, Name, Profilbild und dein Text.',
          'Was du teilst: Beiträge, Kommentare, Respekt, wem du folgst, Chats und Gruppen. Schaltest du dein Profil frei, auch Region, Sportarten und Bestwerte.',
          'Chats sind nicht Ende-zu-Ende-verschlüsselt. In der App sehen sie nur die Beteiligten, der Betreiber hat technisch Zugriff auf die Datenbank.',
          'Training, Körperdaten, Schlaf, Check-ins, Essen, Schmerz und Krankheit bleiben auf deinem Gerät. Nur wenn du „Training im Konto sichern“ einschaltest, liegen sie auch auf dem Server.',
          'Bilder und Videos liegen unter einer langen, zufälligen Adresse. Wer diese Adresse kennt, kann die Datei öffnen.',
        ]) +
        b('Wo und wie lange', [
          'Die Daten liegen bei Supabase in einem Rechenzentrum in der EU. Kartenbilder kommen vom Bundesamt für Kartographie, die Seite selbst von GitHub. Dabei sehen diese Dienste deine IP-Adresse.',
          'Alles bleibt, bis du es löschst. Löschst du dein Konto, sind Profil, Beiträge, private Chats und Sicherung sofort weg. In Datenbank-Sicherungen des Anbieters können sie noch kurze Zeit liegen.',
        ]) +
        b('Deine Rechte', [
          'Du kannst Auskunft, Berichtigung, Löschung und eine Kopie deiner Daten verlangen, Einwilligungen jederzeit zurücknehmen und dich bei einer Datenschutzbehörde beschweren.',
          SB.wer ? `Verantwortlich: ${esc(SB.wer)}` : 'Verantwortlich ist der Betreiber von Athletes Place.',
        ]) +
        `<p class="mut"><b>Bildnachweis</b><br>${BILDN}</p>`
      );
    },
    meldungen() {
      const l = KT.ml;
      return (
        bk('Meldungen', 'konto') +
        (!l
          ? '<p class="mut">Lädt …</p>'
          : l
              .map(
                m =>
                  `<section class="card"><span class="chip">${esc({ post: 'Beitrag', kommentar: 'Kommentar', person: 'Profil', nachricht: 'Nachricht', gruppe: 'Gruppe' }[m.art] || m.art)}</span><h2>${esc(m.grund)}</h2>${m.text ? `<p style="white-space:pre-line">${esc(m.text)}</p>` : ''}${m.post?.m ? (m.post.ty == 'video' ? `<video src="${url(m.post.m)}" controls playsinline style="width:100%"></video>` : `<img src="${url(m.post.m)}" alt="Gemeldetes Bild" style="width:100%">`) : ''}${m.post?.t ? `<p>${esc(m.post.t)}</p>` : ''}<p class="mut">${ago(m.at)}</p>${m.wer ? `<button data-sh="person" data-id="${esc(m.wer)}">Profil ansehen</button>` : ''}<div class="g2"><button data-act="mtun" data-id="${m.id}" data-v="ok">Ist in Ordnung</button>${m.art == 'person' ? '' : `<button data-act="mtun" data-id="${m.id}" data-v="loeschen">Löschen</button>`}<button data-act="mtun" data-id="${m.id}" data-v="sperren">Konto sperren</button></div></section>`,
              )
              .join('') || '<section class="card"><p>Nichts offen.</p></section>')
      );
    },
  });
  const leL = () => {
    const r = KT.lr;
    return r ? r.map(u => zeile(u, folgB(u))).join('') || '<p class="mut">Niemanden gefunden.</p>' : '<p class="mut">Lädt …</p>';
  };
  let lT,
    lN = 0;
  const leS = () => {
    clearTimeout(lT);
    lT = setTimeout(async () => {
      const n = ++lN;
      try {
        const r = await KT.rpc('suche', { w: KT.lq || '' });
        if (n != lN) return;
        KT.leute(r.l);
        KT.lr = r.i;
        if ($('le-l')) $('le-l').innerHTML = leL();
      } catch (e) {
        say(e.message);
      }
    }, 250);
  };
  V.gruppe = () => {
    if (!KT.on) return bk('Gruppe', 'community') + tor('Trainiert zusammen');
    return V.chats();
  };
  const com = V.community;
  V.community = () => {
    const t = ext.com;
    if (!KT.on && ['fyp', 'wand', 'feed', 'gruppen'].includes(t)) {
      if (t == 'fyp') {
        ext.com = 'feed';
      }
      return (
        `<div class="top"><h1>Community</h1></div>${seg('com', [
          ['wand', 'Fotowand'],
          ['feed', 'Feed'],
          ['rang', 'Rangliste'],
          ['gruppen', 'Gruppen'],
          ['karte', 'Karte'],
        ])}` + tor(t == 'gruppen' ? 'Trainiert zusammen' : 'Sei dabei')
      );
    }
    if (!KT.on) return com();
    if (KT.lt != t) {
      KT.lt = t;
      if (t == 'fyp') KT.feed('video');
      if (t == 'wand') KT.feed('image');
      if (t == 'feed') KT.feed(ext.fol ? 'folge' : '');
      if (t == 'gruppen')
        KT.rpc('gruppen')
          .then(g => {
            KT.gl = g;
            KT.zeig();
          })
          .catch(() => {});
    }
    if (t != 'gruppen')
      return com()
        .replace('data-sh="people" aria-label="Freunde finden"', 'data-go="leute" aria-label="Leute suchen"')
        .replace(
          /(<div class="top"><h1>Community<\/h1>)/,
          `$1<button class="ico" style="background:var(--card);margin-left:auto;position:relative" data-go="chats" aria-label="Chats">${ic('chat')}${KT.ungel() ? `<span class="cnt">${KT.ungel()}</span>` : ''}</button>`,
        );
    ext.com = 'rang';
    const h = com();
    ext.com = t;
    const i = h.indexOf('</div>', h.indexOf('class="seg"')) + 6,
      g = KT.gl;
    return (
      h
        .slice(0, i)
        .replace('data-v="rang" aria-pressed="true"', 'data-v="rang" aria-pressed="false"')
        .replace('data-v="gruppen" aria-pressed="false"', 'data-v="gruppen" aria-pressed="true"')
        .replace('data-sh="people"', 'data-go="leute"') +
      `<button class="p" data-sh="newgroup">${ic('plus')}Gruppe gründen</button>` +
      (!g
        ? '<p class="mut">Lädt …</p>'
        : Object.entries(g)
            .sort((a, b) => b[1].dabei - a[1].dabei)
            .map(
              ([id, x]) =>
                `<section class="card"><div class="hd"><h2>${esc(x.name)}</h2><span class="chip">${x.z} dabei</span></div>${x.desc ? `<p>${esc(x.desc)}</p>` : ''}${x.dabei ? `<button class="p" data-act="chauf" data-id="${id}">Öffnen</button>` : `<button class="p" data-act="grein" data-id="${id}">Beitreten</button>`}</section>`,
            )
            .join('') ||
          '<section class="card"><p>Trainiert zusammen auf ein Wochenziel hin und schreibt euch. Gründe die erste Gruppe.</p></section>')
    );
  };
  const prof = V.profil;
  V.profil = () =>
    prof().replace(
      '</h1></div>',
      '</h1></div>' +
        (KT.on
          ? `<button class="pick" data-go="konto"><b>Konto</b><span>@${esc(KT.st?.ich.h || '')}, privat, Sicherung, Abmelden</span></button>`
          : tor('Noch kein Konto')),
    );
  // ---------- Aktionen
  const fe = t => {
      const e = $('kt-f');
      if (e) e.textContent = t;
      else say(t);
    },
    hOk = /^[a-z0-9_.]{3,20}$/,
    nach = async () => {
      closeS();
      await KT.rein();
      if (KT.on) {
        if (view == 'onb') return;
        same();
        say(`Willkommen, ${S.nick || 'schön dass du da bist'}.`);
      }
    };
  const wart = async (b, t, f) => {
    const o = b.innerHTML;
    b.disabled = true;
    b.textContent = t;
    fe('');
    try {
      return await f();
    } catch (e) {
      fe(e.message);
    } finally {
      if (b.isConnected) {
        b.disabled = false;
        b.innerHTML = o;
      }
    }
  };
  const L0 = A.like;
  Object.assign(A, {
    regeln() {
      closeS();
      go('regeln');
    },
    ktneu: b => {
      const h = G('kt-h').toLowerCase().replace(/^@/, ''),
        m = G('kt-m'),
        p = $('kt-p').value;
      if (!hOk.test(h))
        return fe('Der Nutzername braucht 3 bis 20 Zeichen: Buchstaben ohne Umlaute, Zahlen, Punkt oder Unterstrich.');
      if (!/^\S+@\S+\.\S+$/.test(m)) return fe('Gib deine E-Mail-Adresse ein.');
      if (p.length < 8) return fe('Das Passwort braucht mindestens 8 Zeichen.');
      if (!$('kt-a').checked) return fe('Du musst mindestens 16 Jahre alt sein.');
      if (!$('kt-r').checked) return fe('Bitte lies und akzeptiere Regeln und Datenschutz.');
      return wart(b, 'Moment …', async () => {
        if (!(await KT.hol('/rest/v1/rpc/handle_frei', KT.js({ h })))) throw Error('Dieser Nutzername ist schon vergeben.');
        const r = await KT.hol('/auth/v1/signup?redirect_to=' + encodeURIComponent(w), KT.js({ email: m, password: p }));
        if (!r.access_token) {
          LS('ap-kh', h);
          $('sh').innerHTML =
            `<h2>Schau in deine E-Mails</h2><p>Wir haben dir einen Link an ${esc(m)} geschickt. Öffne ihn, dann ist dein Konto fertig. Nichts da? Schau auch im Spam nach.</p><p class="mut">Nutzt du die App vom Startbildschirm? Dann bestätige erst den Link und melde dich danach hier an.</p><button class="p" data-act="close">Alles klar</button>`;
          return;
        }
        KT.merk(r);
        const n = S.nick,
          bio = S.bio,
          pic = S.pic,
          pub = S.pub,
          cv = S.cover;
        await KT.rpc('konto_neu', { h, n: n || h, alt: true });
        S.kid = KT.ses().id;
        S.nick = n || h;
        S.prof = 1;
        saveS();
        await nach();
        sync();
      });
    },
    ktan: b => {
      const m = G('kt-m'),
        p = $('kt-p').value;
      if (!m || !p) return fe('Gib E-Mail und Passwort ein.');
      return wart(b, 'Moment …', async () => {
        KT.merk(await KT.hol('/auth/v1/token?grant_type=password', KT.js({ email: m, password: p })));
        await nach();
      });
    },
    ktname: b => {
      const h = G('kt-h').toLowerCase();
      if (!hOk.test(h))
        return fe('Der Nutzername braucht 3 bis 20 Zeichen: Buchstaben ohne Umlaute, Zahlen, Punkt oder Unterstrich.');
      if (!$('kt-a').checked) return fe('Du musst mindestens 16 Jahre alt sein.');
      return wart(b, 'Moment …', async () => {
        await KT.rpc('konto_neu', { h, n: S.nick || h, alt: true });
        await nach();
      });
    },
    ktpw: b => {
      const m = G('kt-m');
      if (!m) return fe('Gib zuerst deine E-Mail-Adresse ein.');
      return wart(b, 'Moment …', async () => {
        await KT.hol('/auth/v1/recover?redirect_to=' + encodeURIComponent(w), KT.js({ email: m }));
        fe('Wenn es zu dieser Adresse ein Konto gibt, ist jetzt ein Link unterwegs.');
      });
    },
    ktpwneu: b => {
      const p = $('kt-p').value;
      if (p.length < 8) return fe('Das Passwort braucht mindestens 8 Zeichen.');
      return wart(b, 'Moment …', async () => {
        await KT.hol(
          '/auth/v1/user',
          { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: p }) },
          await KT.tok(),
        );
        closeS();
        say('Passwort geändert.');
      });
    },
    async ktraus() {
      try {
        await KT.hol('/auth/v1/logout?scope=local', { method: 'POST' }, KT.ses().t);
      } catch (e) {}
      KT.raus0();
      closeS();
      go('ich');
      say('Abgemeldet. Dein Training bleibt auf diesem Gerät.');
    },
    async ktweg(b) {
      if (G('kt-w').toLowerCase().replace(/^@/, '') != KT.st.ich.h) return say('Der Nutzername stimmt nicht.');
      b.disabled = true;
      try {
        for (let i = 0; i < 20; i++) {
          const l = await KT.hol('/storage/v1/object/list/medien', KT.js({ prefix: me(), limit: 100 }), await KT.tok());
          if (!l?.length) break;
          await KT.weg(...l.map(x => me() + '/' + x.name));
        }
        await KT.rpc('konto_weg');
        KT.raus0();
        closeS();
        go('ich');
        say('Dein Konto ist gelöscht.');
      } catch (e) {
        b.disabled = false;
        say(e.message);
      }
    },
    ktah() {
      const h = G('ko-h').toLowerCase().replace(/^@/, '');
      if (!hOk.test(h)) return say('3 bis 20 Zeichen: Buchstaben ohne Umlaute, Zahlen, Punkt oder Unterstrich.');
      KT.tu('profil_setzen', { p: { handle: h } })
        .then(async () => {
          await KT.stand();
          document.activeElement?.blur();
          same();
          say('Nutzername geändert.');
        })
        .catch(() => {});
    },
    async wolkehol(b) {
      b.disabled = true;
      try {
        const r = await KT.rpc('sich_holen', { nur_zeit: false }),
          d = r?.d;
        if (!d) throw Error('Es gibt keine Sicherung mehr.');
        const n = S.nick,
          pic = S.pic,
          k = S.kid,
          f = S.follow;
        ext.imp = { s: d };
        await A.impgo(
          Object.assign(document.createElement('button'), {}).cloneNode
            ? (() => {
                const x = document.createElement('button');
                x.dataset.v = '1';
                return x;
              })()
            : b,
        );
        S.nick = n;
        S.pic = pic;
        S.kid = k;
        S.follow = f;
        S.wolke = 1;
        saveS();
        LS('ap-wz', r.at);
        go('home');
        say('Dein Training ist da.');
      } catch (e) {
        b.disabled = false;
        say(e.message);
      }
    },
    folg(b) {
      const u = b.dataset.id,
        an = !S.follow.includes(u) && !KT.st.offen.includes(u);
      b.disabled = true;
      return KT.tu('folgen', { w: u, an })
        .then(r => {
          const s = KT.st;
          S.follow = S.follow.filter(x => x != u);
          s.offen = s.offen.filter(x => x != u);
          if (r == 'ja') S.follow.push(u);
          if (r == 'anfrage') s.offen.push(u);
          s.folge = S.follow;
          saveS();
          const n = document.createElement('div');
          n.innerHTML = folgB(u);
          b.replaceWith(n.firstChild);
          if (view == 'person' && !sheet) KT.persAuf(u);
          KT.feed('');
        })
        .catch(() => {
          b.disabled = false;
        });
    },
    follow: b => A.folg(b),
    anja(b) {
      KT.tu('anfrage', { w: b.dataset.id, ja: true })
        .then(async () => {
          await KT.stand();
          if (sheet?.k == 'inbox') openS('inbox');
        })
        .catch(() => {});
    },
    annein(b) {
      KT.tu('anfrage', { w: b.dataset.id, ja: false })
        .then(async () => {
          await KT.stand();
          if (sheet?.k == 'inbox') openS('inbox');
        })
        .catch(() => {});
    },
    mito(b) {
      const d = b.dataset;
      if (['like', 'komm'].includes(d.art))
        KT.rpc('beitrag', { pid: d.id })
          .then(x => {
            if (!x) return say('Diesen Beitrag gibt es nicht mehr.');
            KT.leute(x.l);
            KT.auf([x.p]);
            KT.km[d.id] = x.k;
            openS(d.art == 'komm' ? 'comments' : 'beitrag', { id: d.id });
          })
          .catch(e => say(e.message));
      else if (d.art == 'gruppe') KT.chatAuf(d.id);
      else KT.persAuf(d.u);
    },
    comment(b) {
      const t = G('cm'),
        p = b.dataset.id;
      if (!t) return;
      b.disabled = true;
      KT.tu('kommentieren', { pid: p, txt: t })
        .then(id => {
          (KT.km[p] ??= []).push({ id, u: me(), t, at: Date.now() });
          if (COM.posts[p]) COM.posts[p].cc = (COM.posts[p].cc || 0) + 1;
          openS('comments', { id: p, da: 1 });
          $('sheet').scrollTop = 1e6;
        })
        .catch(() => {
          b.disabled = false;
        });
    },
    kwegk(b) {
      const { id, p } = b.dataset;
      KT.tu('kommentar_weg', { kid: +id })
        .then(() => {
          KT.km[p] = (KT.km[p] || []).filter(c => c.id != id);
          if (COM.posts[p]) COM.posts[p].cc = Math.max(0, COM.posts[p].cc - 1);
          openS('comments', { id: p, da: 1 });
        })
        .catch(() => {});
    },
    like(b) {
      if (KT.on && sheet?.k == 'beitrag') {
        react(o => (o.l[b.dataset.id] ? delete o.l[b.dataset.id] : (o.l[b.dataset.id] = Date.now())));
        return openS('beitrag', sheet.d);
      }
      return L0(b);
    },
    fol() {
      ext.fol = !ext.fol;
      KT.on && KT.feed(ext.fol ? 'folge' : '');
      same();
    },
    blk(b) {
      if (!b.dataset.sure) {
        b.dataset.sure = 1;
        b.textContent = 'Wirklich blockieren?';
        return;
      }
      const u = b.dataset.id;
      KT.tu('blockieren', { w: u, an: true })
        .then(async () => {
          closeS();
          svX();
          if (typeof wz != 'undefined') wz = null;
          for (const i in COM.posts) if (COM.posts[i].by == u) delete COM.posts[i];
          await KT.stand();
          view == 'person' || view == 'chat' ? go('community') : same();
          say('Blockiert. Ihr seht euch nicht mehr.');
        })
        .catch(() => {});
    },
    unblk(b) {
      KT.tu('blockieren', { w: b.dataset.id, an: false })
        .then(async () => {
          closeS();
          await KT.stand();
          view == 'person' ? KT.persAuf(b.dataset.id) : same();
          say('Nicht mehr blockiert.');
        })
        .catch(() => {});
    },
    aushid(b) {
      S.hid = [...(S.hid || []), b.dataset.id].slice(-200);
      delete COM.posts[b.dataset.id];
      saveS();
      closeS();
      same();
      say('Ausgeblendet.');
    },
    meld(b) {
      const d = b.dataset;
      KT.tu('melden', { art: d.art, ziel: d.id, grund: d.v, txt: G('me-t') })
        .then(() => {
          closeS();
          say('Danke, wir sehen uns das an.');
        })
        .catch(() => {});
    },
    teilr(b) {
      const d = b.dataset,
        t = G('te-t');
      b.disabled = true;
      (async () => {
        const r = d.r || (await KT.rpc('dm', { w: d.u }));
        await KT.rpc('senden', { r, txt: t, p: d.id });
      })()
        .then(() => {
          b.classList.add('ok');
          b.querySelector('span:last-child').textContent = 'Gesendet';
          KT.takt(1);
        })
        .catch(e => {
          b.disabled = false;
          say(e.message);
        });
    },
    teill: b => teileLink(short(COM.posts[b.dataset.id]?.t || 'Schau dir das an', 80), `${w}?p=${b.dataset.id}`),
    teilu(b) {
      const i = b.dataset.id,
        h = i == me() ? KT.st.ich.h : COM.people[i]?.h;
      teileLink(`@${h} auf Athletes Place`, `${w}?u=${h}`);
    },
    einlad: () => teileLink('Folge mir auf Athletes Place', `${w}?u=${KT.st.ich.h}`),
    dm(b) {
      b.disabled = true;
      KT.tu('dm', { w: b.dataset.id })
        .then(r => KT.chatAuf(r))
        .catch(() => {
          b.disabled = false;
        });
    },
    chauf: b => KT.chatAuf(b.dataset.id),
    cpost(b) {
      const p = COM.posts[b.dataset.id];
      p && openS('beitrag', { id: b.dataset.id });
    },
    csend() {
      const e = $('ct'),
        t = e.value.trim();
      if (!t) return;
      e.value = '';
      e.style.height = '';
      e.focus();
      const m = { id: -Date.now(), u: me(), t, at: Date.now() };
      KT.cl.push(m);
      KT.cDraw(1);
      senden(m);
    },
    nneu(b) {
      const m = KT.cl.find(x => x.id == b.dataset.id);
      closeS();
      if (m) {
        delete m.f;
        KT.cDraw();
        senden(m);
      }
    },
    ncopy(b) {
      copyT(KT.cl.find(m => m.id == b.dataset.id)?.t || '', 'Kopiert.');
      closeS();
    },
    nweg(b) {
      const i = +b.dataset.id,
        f = () => {
          KT.cl = KT.cl.filter(m => m.id != i);
          closeS();
          KT.cDraw();
        };
      i < 0
        ? f()
        : KT.tu('nachricht_weg', { nid: i })
            .then(f)
            .catch(() => {});
    },
    calt() {
      const l = KT.cl,
        y = $('cl').scrollHeight;
      KT.tu('chat', { r: KT.rid, vor: l.find(m => m.id > 0)?.id, nach: null })
        .then(x => {
          const n = [...x.n, ...l];
          n._e = x.n.length < 60;
          KT.leute(x.l);
          KT.cl = n;
          KT.cDraw();
          $('cl').scrollTop = $('cl').scrollHeight - y;
        })
        .catch(() => {});
    },
    cja() {
      KT.tu('chat_ok', { r: KT.rid })
        .then(() => KT.cHol())
        .catch(() => {});
    },
    cnein() {
      const u = KT.cd?.m.find(m => m.u != me())?.u;
      u &&
        KT.tu('blockieren', { w: u, an: true })
          .then(async () => {
            await KT.stand();
            go('chats');
            say('Blockiert.');
          })
          .catch(() => {});
    },
    addgroup() {
      const n = G('n-name');
      if (!n) return say('Die Gruppe braucht einen Namen.');
      KT.tu('gruppe_neu', {
        p: { name: n, desc: G('n-desc'), m: G('n-m'), goal: num(G('n-goal')), offen: $('n-offen').checked },
        wen: [],
      })
        .then(async r => {
          KT.lt = null;
          await KT.stand();
          await KT.chatAuf(r);
          openS('ginfo');
        })
        .catch(() => {});
    },
    grein(b) {
      KT.tu('gruppe_rein', { r: b.dataset.id, code: null })
        .then(r => {
          KT.lt = null;
          KT.chatAuf(r);
          KT.stand();
        })
        .catch(() => {});
    },
    gdaz(b) {
      b.disabled = true;
      KT.tu('gruppe_dazu', { r: KT.rid, wen: [b.dataset.id] })
        .then(n => {
          if (n) {
            b.textContent = 'Dabei';
            KT.cHol();
          } else {
            b.disabled = false;
            say(`${who(b.dataset.id)} folgt dir nicht. Schick die Einladung.`);
          }
        })
        .catch(() => {
          b.disabled = false;
        });
    },
    glink() {
      KT.tu('gruppe_code', { r: KT.rid })
        .then(c => teileLink(`Komm in unsere Gruppe „${KT.cd.r.name}“`, `${w}?g=${c}`))
        .catch(() => {});
    },
    gkick(b) {
      if (!sure2(b)) return;
      KT.tu('gruppe_raus', { r: KT.rid, w: b.dataset.id })
        .then(async () => {
          await KT.cHol();
          openS('ginfo');
        })
        .catch(() => {});
    },
    gleave(b) {
      if (!b.dataset.sure) {
        b.dataset.sure = 1;
        b.textContent = 'Wirklich verlassen?';
        return;
      }
      KT.tu('gruppe_raus', { r: KT.rid, w: me() })
        .then(async () => {
          KT.rid = null;
          KT.lt = null;
          await KT.stand();
          go('chats');
        })
        .catch(() => {});
    },
    gsetz() {
      const n = G('n-name');
      if (!n) return say('Die Gruppe braucht einen Namen.');
      KT.tu('gruppe_setzen', {
        r: KT.rid,
        p: { name: n, desc: G('n-desc'), m: G('n-m'), goal: num(G('n-goal')), offen: $('n-offen').checked },
      })
        .then(async () => {
          KT.lt = null;
          await KT.cHol();
          openS('ginfo');
          say('Gespeichert.');
        })
        .catch(() => {});
    },
    gloe(b) {
      if (!sure(b)) return;
      KT.tu('gruppe_setzen', { r: KT.rid, p: { weg: true } })
        .then(async () => {
          KT.rid = null;
          KT.lt = null;
          await KT.stand();
          go('chats');
          say('Gruppe gelöscht.');
        })
        .catch(() => {});
    },
    melda() {
      KT.ml = null;
      go('meldungen');
      KT.tu('meldungen')
        .then(l => {
          KT.ml = l;
          same();
        })
        .catch(() => {});
    },
    mtun(b) {
      KT.tu('meldung_tun', { mid: +b.dataset.id, tun: b.dataset.v })
        .then(l => {
          // Die Datei zum gelöschten Beitrag muss die App selbst aus dem Speicher nehmen
          if (Array.isArray(l) && l.length) KT.weg(...l).catch(() => {});
          A.melda();
          KT.stand();
        })
        .catch(() => {});
    },
  });
  const sure2 = b => {
    if (b.dataset.sure) return true;
    b.dataset.sure = 1;
    b.style.background = 'var(--red)';
    say('Noch einmal tippen zum Entfernen.');
    return false;
  };
  const senden = m =>
    KT.rpc('senden', { r: KT.rid, txt: m.t, p: null })
      .then(id => {
        m.id = id;
        KT.cDraw();
      })
      .catch(e => {
        m.f = 1;
        KT.cDraw();
        say(e.message);
      });
  document.addEventListener('submit', e => {
    if (e.target.id == 'kf') e.preventDefault();
  });
  let hT;
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id == 'kt-h') {
      clearTimeout(hT);
      const h = t.value.trim().toLowerCase().replace(/^@/, ''),
        s = $('kt-hs');
      if (!hOk.test(h)) {
        s.textContent = h.length > 2 ? 'Nur Buchstaben ohne Umlaute, Zahlen, Punkt und Unterstrich.' : '';
        return;
      }
      hT = setTimeout(async () => {
        try {
          const f = await KT.hol('/rest/v1/rpc/handle_frei', KT.js({ h }));
          if ($('kt-hs') && $('kt-h').value.trim().toLowerCase().replace(/^@/, '') == h)
            $('kt-hs').textContent = f ? `@${h} ist frei.` : `@${h} ist schon vergeben.`;
        } catch (e) {}
      }, 400);
    } else if (t.id == 'le-q') {
      KT.lq = t.value;
      leS();
    } else if (t.id == 'ct') {
      t.style.height = 'auto';
      t.style.height = Math.min(140, t.scrollHeight) + 'px';
    }
  });
  document.addEventListener('keydown', e => {
    if (e.target.id == 'ct' && e.key == 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover)').matches) {
      e.preventDefault();
      A.csend();
    }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id == 'ko-p')
      KT.tu('profil_setzen', { p: { privat: t.checked } })
        .then(() => {
          KT.stand();
          say(t.checked ? 'Dein Profil ist jetzt privat.' : 'Dein Profil ist jetzt öffentlich.');
        })
        .catch(() => {
          t.checked = !t.checked;
        });
    if (t.id == 'ko-w') {
      S.wolke = t.checked ? 1 : 0;
      saveS();
      if (t.checked) {
        KT.bald();
        say('Dein Training wird jetzt im Konto gesichert.');
      } else
        KT.tu('sich_weg')
          .then(() => say('Sicherung im Konto gelöscht.'))
          .catch(() => {});
    }
  });
  const rn = render;
  render = () => {
    const c = view == 'chat' && KT.on && KT.rid,
      t = c && $('ct')?.value,
      f = document.activeElement?.id == 'ct';
    rn();
    document.body.classList.toggle('chatv', !!c);
    if (c) {
      $('nav').hidden = true;
      if (t) $('ct').value = t;
      if (f) $('ct').focus();
      KT.cDraw(1);
    }
    if (view == 'leute' && KT.on && !KT.lr) leS();
  };
  // Tastatur auf dem iPhone: der Chat bleibt im sichtbaren Teil
  visualViewport?.addEventListener('resize', () => {
    document.documentElement.style.setProperty('--vh', visualViewport.height + 'px');
    const c = $('cl');
    if (c) c.scrollTop = c.scrollHeight;
  });
}
