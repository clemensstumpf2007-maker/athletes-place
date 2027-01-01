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
      XHR = window.XMLHttpRequest;
    let ses = LS(K),
      frisch = null,
      bildN = new Map(),
      bz = null,
      pz = null,
      lp = LS('ap-kp') || {},
      lw = Promise.resolve(),
      da = false,
      stJ = '',
      ende = {},
      ladt = {},
      st = null,
      on = false;
    const km = {},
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
        otp_expired: 'Dieser Link ist abgelaufen oder schon benutzt. Melde dich an oder fordere einen neuen an.',
        user_banned: 'Dieses Konto ist gesperrt.',
        signup_disabled: 'Gerade lassen sich keine neuen Konten erstellen.',
        email_provider_disabled: 'Gerade lassen sich keine neuen Konten erstellen.',
        same_password: 'Das ist dein altes Passwort.',
      };
    class Fe extends Error {
      constructor(t, c, n) {
        super(t);
        this.code = c;
        this.netz = n;
      }
    }
    // Warum gerade nichts geht: '' alles gut, 'netz' kein Empfang, 'server' der Server antwortet nicht oder macht Pause
    let aus = '',
      neuT = null;
    const KEIN = {
        netz: 'Keine Verbindung. Prüfe dein Netz und versuch es noch einmal.',
        server: 'Der Server antwortet gerade nicht. Dein Training läuft normal weiter. Versuch es später noch einmal.',
      },
      lage = async a => {
        // Ist die eigene Seite erreichbar, liegt es am Server und nicht am Empfang
        if (!a)
          a = !navigator.onLine
            ? 'netz'
            : await Promise.race([
                fetch('manifest.json?n=' + Date.now(), { method: 'HEAD', cache: 'no-store' }).then(
                  r => (r.ok ? 'server' : 'netz'),
                  () => 'netz',
                ),
                new Promise(r => setTimeout(r, 4000, 'netz')),
              ]);
        if (aus != a) {
          aus = a;
          hinw();
        }
        return new Fe(KEIN[a], '', 1);
      };
    const hinw = () => {
      let e = $('hinw');
      if (!on || !aus || !['community', 'chats', 'leute', 'person', 'konto', 'meldungen'].includes(view) || $('reel'))
        return e?.remove();
      if (!e) {
        e = document.createElement('div');
        e.id = 'hinw';
        e.className = 'note';
        e.setAttribute('role', 'status');
        const t = $('main').querySelector('.top');
        t ? t.after(e) : $('main').prepend(e);
      }
      e.innerHTML =
        aus == 'netz'
          ? '<b>Kein Empfang</b><p>Du siehst den letzten Stand. Was du schreibst, geht später raus.</p>'
          : '<b>Der Server macht gerade Pause</b><p>Dein Training läuft normal weiter. Die App versucht es von selbst wieder.</p>';
    };
    async function hol(p, o = {}, tok) {
      const h = { apikey: SB.key, ...o.headers },
        c = new AbortController(),
        zu = setTimeout(() => c.abort(), o.frist || 2e4);
      if (tok) h.Authorization = 'Bearer ' + tok;
      let r, t;
      try {
        r = await fetch(ST + p, { ...o, headers: h, signal: c.signal });
        t = await r.text();
      } catch (e) {
        throw await lage(navigator.onLine && c.signal.aborted ? 'server' : '');
      } finally {
        clearTimeout(zu);
      }
      let j = null;
      try {
        j = t ? JSON.parse(t) : null;
      } catch (e) {}
      // 540 meldet der Anbieter, wenn der Server wegen langer Ruhe pausiert
      if (r.status >= 500) throw Object.assign(await lage('server'), { s: r.status });
      if (aus) {
        aus = '';
        hinw();
      }
      if (!r.ok)
        throw Object.assign(
          new Fe(
            MSG[j?.error_code || j?.code] ||
              (['P0001', '28000'].includes(j?.code) ? j.message : '') ||
              (r.status == 429 ? MSG.schnell : 'Das hat nicht geklappt. Versuch es gleich noch einmal.'),
            j?.error_code || j?.code,
            r.status == 429,
          ),
          {
            s: r.status,
            tok: r.status == 401 || (r.status < 404 && /jwt|exp\b/i.test(j?.message || j?.msg || j?.error_code || '')),
          },
        );
      return j;
    }
    const js = b => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
    const kopfT = t => {
      try {
        return JSON.parse(
          new TextDecoder().decode(
            Uint8Array.from(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
          ),
        );
      } catch (e) {
        return null;
      }
    };
    const merk = j => {
      const d = j.user?.user_metadata || {};
      ses = {
        t: j.access_token,
        r: j.refresh_token,
        x: Date.now() + (j.expires_in || 3600) * 1e3,
        id: j.user?.id || ses?.id,
        m: j.user?.email || ses?.m,
        h: d.alt === true && /^[a-z0-9_.]{3,20}$/.test(d.h) ? d.h : j.user ? '' : ses?.h,
      };
      LS(K, ses);
      return ses;
    };
    // alt: dieses Zeichen hat der Server gerade abgelehnt. Fragen mehrere zugleich, wird nur einmal erneuert
    async function tok(alt) {
      if (!ses) throw new Fe('Melde dich zuerst an.', '28000');
      if (ses.t != alt && ses.x - Date.now() > 6e4) return ses.t;
      // Ein anderer Tab kann die Anmeldung schon erneuert haben
      const neuer = () => {
        const a = LS(K);
        return a?.id == ses?.id && a?.r && a.r != ses.r && a.x - Date.now() > 6e4 ? (ses = a) : null;
      };
      if (neuer()) return ses.t;
      frisch ??= hol('/auth/v1/token?grant_type=refresh_token', js({ refresh_token: ses.r }))
        .then(j => {
          if (!ses) throw new Fe('Melde dich zuerst an.', '28000');
          return merk(j);
        })
        .catch(e => {
          if (ses && !e.netz && neuer()) return ses;
          if (ses && !e.netz && e.s) {
            raus0();
            setTimeout(() => {
              if (!sheet && view != 'log')
                openS('konto', {
                  v: 'an',
                  t: 'Deine Anmeldung ist abgelaufen. Melde dich bitte neu an. Es ist nichts verloren.',
                });
              else say('Deine Anmeldung ist abgelaufen. Melde dich bitte neu an.');
            });
          }
          throw e;
        })
        .finally(() => (frisch = null));
      return (await frisch).t;
    }
    // Mit Anmeldung. Ist sie abgelaufen, auch wegen falscher Uhr im Handy, wird sie einmal erneuert
    async function mit(p, o) {
      const t = await tok();
      try {
        return await hol(p, o, t);
      } catch (e) {
        if (e.tok && ses) return hol(p, o, await tok(t));
        throw e;
      }
    }
    const rpc = (f, a = {}) => mit('/rest/v1/rpc/' + f, js(a));
    let sZ = 0;
    // Ohne Empfang reicht ein Hinweis, nicht einer für jeden Versuch
    const sag = e => {
      if (e.netz && Date.now() - sZ < 8000) return;
      if (e.netz) sZ = Date.now();
      say(e.message);
    };
    const tu = (f, a, ok) =>
      rpc(f, a)
        .then(r => {
          ok?.(r);
          return r;
        })
        .catch(e => {
          sag(e);
          if (!e.netz && on) takt(1);
          throw e;
        });
    // ---------- Daten vom Server in die App. Nichts davon wird ungeprüft übernommen
    const UU = /^[0-9a-f-]{36}$/,
      PI = { test: v => typeof v == 'string' && /^[a-z0-9]{4,40}$/.test(v) },
      tx = (v, n) => (typeof v == 'string' || typeof v == 'number' ? String(v).slice(0, n) : ''),
      zl = (v, n = 1e9) => (typeof v == 'number' && isFinite(v) && Math.abs(v) <= n ? v : 0),
      ob = v => (v && typeof v == 'object' && !Array.isArray(v) ? v : {}),
      je = (o, f) => {
        const n = {};
        for (const [k, v] of Object.entries(ob(o))) {
          const w = k == '__proto__' ? null : f(v, k);
          if (w != null) n[k] = w;
        }
        return n;
      };
    // Werte anderer Leute: nur bekannte Felder mit brauchbaren Zahlen
    const wert = x => {
      const o = {};
      if (x.region) o.region = { land: tx(x.region.land, 60), bl: tx(x.region.bl, 60), lk: tx(x.region.lk, 60) };
      if (Array.isArray(x.sports))
        o.sports = x.sports
          .map(s => tx(s, 40))
          .filter(Boolean)
          .slice(0, 30);
      if (x.lifts) o.lifts = je(x.lifts, (v, k) => (EX[k] && zl(v?.kg, 2000) > 0 ? { kg: v.kg, s: tx(v.s, 40) } : null));
      if (x.runs) o.runs = je(x.runs, (v, k) => (DIST[k] && zl(v?.sec, 1e6) > 0 ? { sec: v.sec, s: tx(v.s, 40) } : null));
      if (x.week) o.week = { m: tx(x.week.m, 10), n: zl(x.week.n, 200), km: zl(x.week.km, 5000), min: zl(x.week.min, 10080) };
      if (x.d)
        o.d = je(x.d, v =>
          je(v, a => (Array.isArray(a) && typeof a[0] == 'number' && isFinite(a[0]) ? [a[0], tx(a[1], 60), tx(a[2], 60)] : null)),
        );
      if (x.dj) o.dj = tx(x.dj, 4);
      return o;
    };
    const mensch = (u, x, voll) => {
      if (!UU.test(u) || !x) return;
      const o = COM.people[u] || {},
        n = {
          ...o,
          h: /^[a-z0-9_.]{3,20}$/.test(x.h) ? x.h : '',
          nick: tx(x.nick, 30),
          pv: /^[a-z0-9]{1,16}$/.test(x.pv) ? x.pv : '',
        };
      for (const k of ['privat', 'aus']) x[k] ? (n[k] = true) : delete n[k];
      if (voll) {
        for (const k of ['region', 'sports', 'lifts', 'runs', 'week', 'd', 'dj']) delete n[k];
        n.bio = tx(x.bio, 200);
        Object.assign(n, wert(x));
      }
      if (!n.pv) n.pic = n.pa = '';
      COM.people[u] = n;
    };
    const leute = l => {
      for (const u in ob(l)) mensch(u, l[u]);
    };
    // Profilbilder erst laden, wenn jemand wirklich zu sehen ist. Danach liegen sie auf dem Gerät
    let bT;
    const bild = u => {
      const p = COM.people[u];
      if (!on || !p?.pv || p.pa == p.pv || bildN.get(u + p.pv) > Date.now()) return;
      bildN.set(u + p.pv, Date.now() + 12e4);
      (bild.l ??= new Set()).add(u);
      clearTimeout(bT);
      bT = setTimeout(async () => {
        const l = [...bild.l],
          fehlt = [],
          da = (u, pv, pic) => {
            const p = COM.people[u];
            if (!p || !okPic(pic)) return;
            p.pic = pic;
            p.pa = pv;
            document.querySelectorAll('.av[data-av]').forEach(e => {
              if (e.dataset.av != u) return;
              e.querySelector('img')?.remove();
              e.insertAdjacentHTML('beforeend', `<img src="${pic}" alt="">`);
            });
          };
        bild.l.clear();
        for (const u of l) {
          const c = await mget('av:' + u).catch(() => null);
          c?.pv && c.pv == COM.people[u]?.pv ? da(u, c.pv, c.pic) : fehlt.push(u);
        }
        for (let i = 0; i < fehlt.length; i += 20)
          try {
            const b = await rpc('bilder', { ids: fehlt.slice(i, i + 20) });
            for (const u in b) {
              da(u, b[u][0], b[u][1]);
              if (okPic(b[u][1])) mput('av:' + u, { pv: b[u][0], pic: b[u][1] }).catch(() => {});
            }
          } catch (e) {}
      }, 80);
    };
    const auf = l => {
      const r = (COM.react[me()] ??= { l: {}, c: [] });
      for (const p of Array.isArray(l) ? l : []) {
        if (!PI.test(p?.id) || !UU.test(p.by)) continue;
        const m = typeof p.m == 'string' && /^[0-9a-f-]{36}\/[\w.-]{6,80}$/.test(p.m) ? p.m : '',
          ty = m && ['image', 'video'].includes(p.ty) ? p.ty : '';
        COM.posts[p.id] = {
          by: p.by,
          at: zl(p.at, 1e14),
          k: ['story', 'clip', 'pr'].includes(p.k) ? p.k : 'post',
          t: tx(p.t, 600),
          ty,
          lc: zl(p.lc),
          cc: zl(p.cc),
          ...(ty ? { m } : {}),
          ...(p.b ? { b: tx(p.b, 90) } : {}),
          ...(p.sp ? { sp: tx(p.sp, 40) } : {}),
          ...(zl(p.r) > 0 ? { r: p.r } : {}),
          ...(p.pin ? { pin: 1 } : {}),
          ...(p.si == 'folger' ? { si: p.si } : {}),
          ...(UU.test(p.g) ? { g: p.g } : {}),
        };
        p.ml ? (r.l[p.id] = zl(p.ml, 1e14) || 1) : delete r.l[p.id];
      }
    };
    const kom = l =>
      (Array.isArray(l) ? l : [])
        .filter(c => UU.test(c?.u) && zl(c.id, 1e15) > 0)
        .map(c => ({ id: c.id, u: c.u, t: tx(c.t, 300), at: zl(c.at, 1e14) }));
    const beitrag = async id => {
      const b = await rpc('beitrag', { pid: id });
      if (!b) return null;
      leute(b.l);
      auf([b.p]);
      km[id] = kom(b.k);
      return b;
    };
    // Gemeinsame Einträge: was nicht passt, fällt weg, damit ein einzelner Eintrag nie eine Ansicht lahmlegt
    const DOK = {
      routes: x =>
        Array.isArray(x.pts) && x.pts.length > 3 && x.pts.length < 6000 && x.pts.length % 2 == 0 && x.pts.every(n => zl(n, 180))
          ? { name: tx(x.name, 60) || 'Route', type: tx(x.type, 20), km: zl(x.km, 2000), pts: x.pts, date: tx(x.date, 10) }
          : null,
      gyms: x => ({
        ...Object.fromEntries(Object.entries(x).filter(([k, v]) => /^\w{1,12}$/.test(k) && /string|number/.test(typeof v))),
        name: tx(x.name, 60) || 'Gym',
        place: tx(x.place, 60),
      }),
      dishes: x => {
        const ing = je(x.ing, (g, f) => (Object.keys(F).includes(f) && zl(g, 5000) > 0 ? g : null));
        return Object.keys(ing).length && ['alles', 'veg', 'vegan'].includes(x.diet)
          ? { name: tx(x.name, 60) || 'Gericht', ing, slot: [0, 1, 2, 3].includes(x.slot) ? x.slot : 1, diet: x.diet }
          : null;
      },
      efforts: x => ({
        t: je(x.t, e => (zl(e?.sec, 1e6) > 0 && /^\d{4}-\d\d-\d\d$/.test(e.date) ? { sec: e.sec, date: e.date } : null)),
      }),
      ratings: x => ({ r: je(x.r, e => (zl(e?.s, 5) >= 1 ? { s: e.s, x: tx(e.x, 200) } : null)) }),
      spots: x =>
        Object.fromEntries(
          Object.entries(x).filter(
            ([k, v]) =>
              /^\w{1,12}$/.test(k) &&
              /string|number|boolean/.test(typeof v) &&
              (k != 'm' || /^[0-9a-f-]{36}\/[\w.-]{6,80}$/.test(v)),
          ),
        ),
      news: x => x,
    };
    const doks = async () => {
      const d = ob(await rpc('doks'));
      for (const c in DOK)
        COM[c] = je(d[c], (v, k) => {
          const n = /^[\w:-]{1,60}$/.test(k) && DOK[c](ob(v));
          return n ? { ...n, ...(UU.test(v.by) ? { by: v.by } : {}) } : null;
        });
      oM = null;
      try {
        kGo?.();
      } catch (e) {}
    };
    const rang = async () => {
      if (KTo.rgT > Date.now() - 6e5) return;
      KTo.rgT = Date.now();
      try {
        const l = ob(await rpc('rang'));
        for (const u in l) if (u != me()) mensch(u, l[u], 1);
        return 1;
      } catch (e) {
        KTo.rgT = 0;
      }
    };
    let zT,
      zO = 0;
    const zeig = () => {
      clearTimeout(zT);
      zT = setTimeout(() => {
        if (view == 'chat') return cDraw();
        zO = 1;
        if (sheet || busy() || !$('sv').hidden) return;
        zO = 0;
        if (['home', 'community', 'ich', 'chats', 'person', 'leute', 'konto'].includes(view)) same();
      }, 30);
    };
    $('sheet').addEventListener('close', () => zO && zeig());
    document.addEventListener('focusout', () => zO && setTimeout(zeig, 200));
    const feJ = {};
    async function feed(art = '', alt) {
      if (ladt[art]) return;
      ladt[art] = 1;
      try {
        const r = await rpc('feed', { art, vor: alt && ende[art] ? ende[art] : null, n: art == 'video' ? 20 : 30 }),
          l = Array.isArray(r.p) ? r.p : [],
          j = JSON.stringify(l),
          neu = alt || feJ[art] != j || KTo.fehl == 'f' + art;
        if (KTo.fehl == 'f' + art) KTo.fehl = null;
        if (!alt) {
          feJ[art] = j;
          const mn = l.length ? Math.min(...l.map(p => p.at)) : 0,
            d = new Set(l.map(p => p.id));
          for (const [i, p] of Object.entries(COM.posts))
            if (
              (!art || p.ty == art) &&
              art != 'folge' &&
              p.at >= mn &&
              !d.has(i) &&
              Date.now() - (p.neu || 0) > 15e3 &&
              !AUS().some(x => x.id == i)
            )
              delete COM.posts[i];
        }
        leute(r.l);
        auf(l);
        wartP();
        KTo.da[art] = 1;
        if (l.length && (alt || !ende[art])) ende[art] = Math.min(...l.map(p => p.at));
        if (alt) KTo.leer[art] = l.length < (art == 'video' ? 20 : 30);
        if (neu) zeig();
      } catch (e) {
        if (alt) sag(e);
        else if (!KTo.da[art]) {
          KTo.fehl = 'f' + art;
          zeig();
        }
      } finally {
        ladt[art] = 0;
      }
    }
    // Stand übernehmen, auch den zuletzt gemerkten
    const nimmSt = r => {
      const ids = l => (Array.isArray(l) ? l : []).filter(u => UU.test(u));
      st = {
        ...r,
        ich: { ...r.ich, h: tx(r.ich.h, 20), nick: tx(r.ich.nick, 30), bio: tx(r.ich.bio, 160) },
        folge: ids(r.folge),
        offen: ids(r.offen),
        block: ids(r.block),
        fans: zl(r.fans),
        meld: zl(r.meld),
        chats: (Array.isArray(r.chats) ? r.chats : [])
          .filter(c => UU.test(c?.id))
          .map(c => ({
            id: c.id,
            typ: c.typ == 'gruppe' ? 'gruppe' : 'dm',
            name: tx(c.name, 40),
            z: zl(c.z, 1e14),
            neu: zl(c.neu),
            anfrage: !!c.anfrage,
            ...(UU.test(c.u) ? { u: c.u } : {}),
            ...(c.l ? { l: { u: UU.test(c.l.u) ? c.l.u : '', t: tx(c.l.t, 80), at: zl(c.l.at, 1e14) } } : {}),
          })),
        mit: (Array.isArray(r.mit) ? r.mit : [])
          .filter(m => UU.test(m?.u))
          .map(m => ({ u: m.u, art: tx(m.art, 20), ziel: tx(m.ziel, 60), t: tx(m.t, 140), at: zl(m.at, 1e14) })),
      };
      S.follow = st.folge;
      leute(r.l);
      const i = st.ich;
      COM.people[me()] = {
        ...COM.people[me()],
        h: i.h,
        nick: i.nick,
        groups: st.chats.filter(c => c.typ == 'gruppe').map(c => c.id),
      };
      for (const c of st.chats) if (c.typ == 'gruppe') COM.groups[c.id] = { ...COM.groups[c.id], name: c.name };
    };
    async function stand() {
      const r = await rpc('stand'),
        j = JSON.stringify(r),
        vor = st;
      if (!on || !r?.ich || j == stJ) return st;
      stJ = j;
      nimmSt(r);
      LS('ap-st', { id: me(), r });
      // Auf einem anderen Gerät geändert: übernehmen, wenn hier nichts Eigenes offen ist
      if (S.kid == st.ich.id && !S.fremd) {
        const i = st.ich;
        let n = 0;
        for (const [k, v] of [
          ['nick', i.nick],
          ['bio', i.bio],
          ['pub', !!i.pub],
        ])
          if (k in lp && lp[k] !== v && (k == 'pub' ? !!S[k] : S[k] || '') === lp[k]) {
            S[k] = lp[k] = v;
            n = 1;
          }
        if (lp.pv && lp.pv != (i.pv || '') && bh(S.pic) == lp.pic) {
          const b = i.pv ? (await rpc('bilder', { ids: [i.id] }))[i.id] : null;
          b && okPic(b[1]) ? (S.pic = b[1]) : delete S.pic;
          lp.pic = bh(S.pic);
          n = 1;
        }
        lp.pv = i.pv || '';
        LS('ap-kp', lp);
        if (n) saveS();
      }
      if (vor) {
        const alt = Object.fromEntries(vor.chats.map(c => [c.id, c.neu])),
          c = st.chats.find(c => c.neu > (alt[c.id] || 0));
        if (c && view != 'chat' && view != 'chats')
          say(c.anfrage ? 'Neue Chat-Anfrage.' : `${cName(c)}: ${short(c.l?.t || 'Beitrag geteilt', 60)}`);
      }
      zeig();
      return st;
    }
    async function alles() {
      const s = await stand(),
        i = s.ich;
      if (S.kid != i.id) {
        // Neues Gerät: Name, Bild und Text aus dem Konto übernehmen. Training eines anderen Kontos bleibt hier, bis entschieden ist
        if (S.kid && (W.length || S.goals.length)) S.fremd = 1;
        S.kid = i.id;
        S.nick = i.nick;
        S.bio = i.bio;
        S.pub = !!i.pub;
        S.wolke = 0;
        S.cover = /^[a-z0-9]{1,20}$/.test(i.cover) ? i.cover : '';
        S.prof = 1;
        lp = {};
        LS('ap-kp', lp);
        delete S.pic;
        if (i.pv) {
          const b = (await rpc('bilder', { ids: [i.id] }))[i.id];
          if (b && okPic(b[1])) S.pic = b[1];
        }
        saveS();
        S.fremd ? spaeter('wechsel') : wolkeDa();
      } else if (S.wolke) ziehen();
      else if (S.fremd) spaeter('wechsel');
      await Promise.all([feed(''), doks().catch(() => {})]);
      sync();
      zeig();
      link();
    }
    // ---------- Nachfragen beim Server: oft, wenn gerade etwas passiert, selten in Ruhe, nie im Hintergrund
    let tT,
      tS = 0,
      tF = 0,
      fehler = 0,
      regt = Date.now(),
      cNeu = 0;
    for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => (regt = Date.now()), { passive: true, capture: true });
    const pause = () => {
      const ruh = Date.now() - regt;
      if (fehler) return Math.min(3e5, 8000 * 2 ** (fehler - 1));
      if (view == 'chat' && KTo.rid) {
        const r = Math.min(ruh, Date.now() - cNeu);
        return r < 6e4 ? 3000 : r < 3e5 ? 8000 : 2e4;
      }
      return ruh > 3e5 ? 12e4 : ['chats', 'community'].includes(view) ? 2e4 : 45e3;
    };
    const weiter = () => {
      clearTimeout(tT);
      if (on && !document.hidden) tT = setTimeout(takt, pause());
    };
    async function takt(jetzt) {
      if (!on || document.hidden) return;
      clearTimeout(tT);
      try {
        if (!da) await rein();
        else {
          if (view == 'chat' && KTo.rid) await cHol();
          if (jetzt || Date.now() - tS > (view == 'chat' ? 4e4 : 15e3)) {
            tS = Date.now();
            await stand();
          }
          if (Date.now() - tF > 9e4 && ['home', 'community'].includes(view) && scrollY < 200) {
            tF = Date.now();
            const a = view == 'community' ? { fyp: 'video', wand: 'image', feed: ext.fol ? 'folge' : '' }[ext.com] : '';
            if (a != null && a != 'video') await feed(a);
          }
          await leeren();
        }
        fehler = 0;
      } catch (e) {
        fehler++;
      }
      weiter();
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearTimeout(tT);
        sichern(1);
      } else {
        takt(1);
        if (da && S.wolke && Date.now() - zZ > 3e5) ziehen();
      }
    });
    addEventListener('online', () => {
      fehler = 0;
      if (!da) rein();
      else takt(1);
    });
    addEventListener('offline', () => on && lage('netz'));
    // ---------- Noch nicht gesendet: Beiträge und Nachrichten bleiben auf dem Gerät, bis der Server sie hat
    const AUS = () => (LS('ap-aus') || []).filter(x => x.u == me()),
      ausM = f => {
        const l = LS('ap-aus') || [];
        LS('ap-aus', f(l) || l);
      },
      ausW = (id, o) =>
        ausM(l => {
          const x = l.find(x => x.id == id);
          if (x) Object.assign(x, o);
        }),
      ausX = id => ausM(l => l.filter(x => x.id != id));
    const wartP = () => {
      for (const x of AUS())
        if (x.k == 'post') COM.posts[x.id] = { ...x.p, by: me(), at: x.at, lc: 0, cc: 0, w: x.f ? 2 : 1, wf: x.f || '' };
    };
    // Kam die Antwort nicht an, steht die Nachricht vielleicht trotzdem schon im Chat
    const gl = s =>
      String(s || '')
        .replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ')
        .trim();
    const schon = async x => {
      const c = await rpc('chat', { r: x.r, vor: 9e15, nach: x.n || null });
      return c?.n.find(m => m.u == x.u && m.id > (x.n || 0) && gl(m.t) == gl(x.t) && (m.d?.p || '') == (x.p || ''))?.id;
    };
    const fertig = (x, id) =>
      ausM(l => l.filter(y => y.id != x.id).map(y => (y.r && y.r == x.r && (y.n || 0) < id ? { ...y, n: id } : y)));
    let leert = null;
    const leeren = () =>
      (leert ??= (async () => {
        const los = async () => {
          for (let x; (x = AUS().find(x => !x.f));) {
            try {
              if (x.k == 'post') {
                await rpc('posten', { pid: x.id, p: x.p });
                ausX(x.id);
                const p = COM.posts[x.id];
                if (p) {
                  delete p.w;
                  p.neu = Date.now();
                }
                zeig();
              } else {
                let id = x.v ? await schon(x) : 0;
                if (!id) {
                  ausW(x.id, { v: 1 });
                  id = await rpc('senden', { r: x.r, txt: x.t, p: x.p || null });
                }
                fertig(x, id);
                if (KTo.rid == x.r && !cl.some(m => m.id == id)) {
                  cl = [...cl, { id, u: me(), t: x.t, d: x.p ? { p: x.p } : null, at: Date.now() }].sort((a, b) => a.id - b.id);
                  cNeu = Date.now();
                }
                cDraw();
              }
            } catch (e) {
              if (!on) return;
              if (e.netz) {
                cDraw();
                throw e;
              }
              ausW(x.id, { f: e.message });
              wartP();
              say(e.message);
              zeig();
              cDraw();
            }
          }
        };
        try {
          if (navigator.locks) await navigator.locks.request('ap-aus', los);
          else await los();
        } finally {
          leert = null;
        }
      })());
    // ---------- An- und Abmelden
    function an() {
      on = true;
      U = ses.id;
      for (const c in COM) COM[c] = {};
      COM.react[U] = { l: {}, c: [] };
      assets = { upload, delete: (...n) => lw.then(() => weg(...n)) };
      KTo.on = true;
      // Der letzte bekannte Stand, damit auch ohne Empfang nichts leer aussieht
      const a = LS('ap-st');
      if (a?.id == U && a.r?.ich) nimmSt(a.r);
      wartP();
    }
    // Was noch nicht gesendet ist, bleibt liegen und geht nach dem nächsten Anmelden raus
    function raus0(behalt) {
      on = KTo.on = da = false;
      ses = st = U = assets = null;
      if (!behalt)
        try {
          for (const k of [K, 'ap-kp', 'ap-st', 'ap-kh', 'ap-km']) localStorage.removeItem(k);
        } catch (e) {}
      clearTimeout(pz);
      clearTimeout(bz);
      lp = {};
      stJ = '';
      cl = [];
      cd = null;
      for (const k of ['rid', 'pid', 'pd', 'lr', 'lq', 'gl', 'ml', 'lt', 'rgT', 'fehl']) KTo[k] = null;
      for (const c in COM) COM[c] = {};
      Object.assign(COM, LS('ap-com') || {});
      for (const k in km) delete km[k];
      for (const k in gt) delete gt[k];
      ende = {};
      if (!behalt) {
        S.follow = [];
        saveS();
      }
    }
    // Fenster, die die App von selbst öffnet, warten, bis das offene zu ist und kein Training läuft
    const spaeter = (k, d) => {
      if (!on) return;
      if (sheet || ['log', 'onb'].includes(view) || (typeof trk != 'undefined' && trk?.auf?.()))
        return setTimeout(spaeter, 800, k, d);
      openS(k, d);
    };
    let neuF = 0;
    async function neuK(h) {
      if (S.kid && S.kid != ses.id) {
        if (W.length || S.goals.length) S.fremd = 1;
        Object.assign(S, { nick: '', bio: '', cover: '', pub: false, wolke: 0 });
        delete S.pic;
      }
      await rpc('konto_neu', { h, n: S.nick || h, alt: true });
      neuF = 1;
      LS('ap-kh', '');
      S.kid = ses.id;
      S.nick = S.nick || h;
      S.prof = 1;
      saveS();
    }
    let rT;
    async function rein() {
      clearTimeout(rT);
      if (!ses) return;
      if (!on) an();
      try {
        await alles();
        da = true;
        fehler = 0;
        tS = tF = Date.now();
        leeren().catch(() => {});
        weiter();
      } catch (e) {
        if (!ses) return;
        if (e.code == '28000') {
          // Der Name steht schon fest, wenn er beim Registrieren gewählt wurde
          const h = ses.h;
          if (h && !neuF && !/gesperrt/.test(e.message)) {
            ses.h = '';
            LS(K, ses);
            try {
              await neuK(h);
              return rein();
            } catch (f) {
              if (f.netz) ses.h = h;
            }
          }
          KTo.on = on = false;
          if (/gesperrt/.test(e.message) || neuF) openS('ksperr');
          else openS('kname', { h });
        } else rT = setTimeout(rein, Math.min(3e5, 8000 * 2 ** fehler++));
      }
    }
    // Andere Fenster der App: abgemeldet, neu angemeldet oder nur erneuert
    addEventListener('storage', e => {
      if (e.key != K) return;
      const a = LS(K);
      if (a?.id && a.id == ses?.id) return (ses = a);
      if (!a && !ses) return;
      if (!a) {
        raus0(1);
        S.follow = [];
        closeS();
        if (!busy()) same();
        return;
      }
      if (ses) return location.reload();
      ses = a;
      closeS();
      rein().then(() => on && (same(), say('Du bist angemeldet.')));
    });
    // Aufnahmen werden vor dem Senden verkleinert und neu gezeichnet. Dabei fallen auch Ortsdaten aus der Kamera weg
    async function bildK(f) {
      const k = new Uint8Array(await f.slice(0, 65536).arrayBuffer());
      let ex = f.type != 'image/jpeg';
      for (let i = 0; i < k.length - 4 && !ex; i++) ex = k[i] == 69 && k[i + 1] == 120 && k[i + 2] == 105 && k[i + 3] == 102;
      if (!ex && f.size < 9e5) return f;
      let b;
      try {
        b = await createImageBitmap(f, { imageOrientation: 'from-image' });
      } catch (e) {
        throw Error('Dieses Bild lässt sich nicht öffnen. Versuch ein JPG oder PNG.');
      }
      const c = wDraw(b, '', 1800);
      b.close?.();
      return new File([await toB(c)], 'bild.jpg', { type: 'image/jpeg' });
    }
    async function upload(f) {
      const E = { 'image/jpeg': 'jpg', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' },
        g = f;
      if (/^image\//.test(f.type)) f = await bildK(f);
      const ty = (f.type || '').split(';')[0],
        e = E[ty];
      if (!e) throw Error('Dieses Format geht nicht. Nimm JPG, PNG, MP4 oder MOV.');
      if (f.size > 25 * 1048576)
        throw Error('Die Datei ist größer als 25 MB. Kürze das Video oder nimm eine kleinere Auflösung.');
      // Scheitert der Beitrag danach, wird dieselbe Datei nicht noch einmal geschickt
      if (hoch.has(g)) return { id: hoch.get(g) };
      const n = `${me()}/${uid()}${Math.random().toString(36).slice(2, 8)}.${e}`,
        los = t =>
          new Promise((ja, nein) => {
            const x = new XHR();
            let w;
            const atem = () => {
              clearTimeout(w);
              w = setTimeout(() => x.abort(), 45e3);
            };
            x.open('POST', ST + '/storage/v1/object/medien/' + n);
            x.setRequestHeader('apikey', SB.key);
            x.setRequestHeader('Authorization', 'Bearer ' + t);
            x.setRequestHeader('Content-Type', ty);
            x.setRequestHeader('cache-control', 'max-age=31536000');
            x.upload.onprogress = e => {
              atem();
              const b = $('c-go') || $('w-go');
              if (b?.disabled && e.total > 3e5) b.textContent = `Wird hochgeladen … ${Math.round((e.loaded / e.total) * 100)} %`;
            };
            x.onloadend = () => {
              clearTimeout(w);
              if (x.status >= 200 && x.status < 300) return ja();
              if (!x.status || x.status >= 500) return lage(x.status ? 'server' : '').then(nein);
              nein(
                Object.assign(
                  new Fe(
                    x.status < 404
                      ? 'Das Hochladen hat nicht geklappt. Vielleicht ist dein Platz voll: bis 300 Dateien und 100 MB. Lösch alte Beiträge und versuch es noch einmal.'
                      : 'Das Hochladen hat nicht geklappt. Versuch es noch einmal.',
                  ),
                  { s: x.status, tok: x.status < 404 },
                ),
              );
            };
            atem();
            x.send(f);
          });
      const t = await tok();
      try {
        await los(t);
      } catch (e) {
        if (!e.tok) throw e;
        await los(await tok(t));
      }
      hoch.set(g, n);
      return { id: n };
    }
    const hoch = new WeakMap();
    const weg = (...n) =>
      mit('/storage/v1/object/medien', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefixes: n }),
      });
    // ---------- Schreiben
    const PK = ['nick', 'bio', 'pic', 'cover', 'folg', 'groups', 'img', 'h', 'pv', 'pa', 'privat', 'aus', '_'],
      bh = s => (s ? s.length + '.' + hash(s).toString(36) : '');
    let pP = null;
    // Nur was sich geändert hat, geht raus. So überschreibt ein zweites Gerät nichts mit alten Angaben
    const profS = () => {
      clearTimeout(pz);
      pz = setTimeout(async () => {
        if (!on || !pP) return;
        const q = pP,
          n = {};
        for (const k in q)
          if (lp[k] !== (k == 'werte' ? bh(q[k]) : k == 'pic' ? bh(q[k]) : q[k])) n[k] = k == 'werte' ? JSON.parse(q[k]) : q[k];
        if (!Object.keys(n).length) return (pP = null);
        try {
          await rpc('profil_setzen', { p: n });
          for (const k in n) lp[k] = k == 'werte' || k == 'pic' ? bh(q[k]) : q[k];
          if ('pic' in n) delete lp.pv;
          LS('ap-kp', lp);
          if (pP == q) pP = null;
        } catch (e) {
          if (e.netz) pz = setTimeout(profS, 3e4);
          else {
            pP = null;
            say(e.message);
          }
        }
      }, 1200);
    };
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
        if (alt && !alt.w) {
          COM.posts[id] = { ...clean(o), lc: alt.lc || 0, cc: alt.cc || 0 };
          tu('posten', { pid: id, p: o }).catch(() => {
            COM.posts[id] = alt;
            zeig();
          });
          return true;
        }
        ausM(l => [...l.filter(x => x.id != id), { k: 'post', u: me(), id, p: clean(o), at: Date.now() }]);
        wartP();
        leeren().catch(() => say('Dein Beitrag geht raus, sobald der Server wieder erreichbar ist.'));
        return true;
      }
      if (c == 'react') {
        const a = COM.react[me()] || { l: {} },
          n = clean(o);
        COM.react[me()] = { l: n.l || {}, c: [] };
        for (const i of new Set([...Object.keys(a.l || {}), ...Object.keys(n.l || {})])) {
          const y = !!n.l?.[i];
          if (!!a.l?.[i] == y) continue;
          const z = (an, d) => {
            const p = COM.posts[i];
            if (p) p.lc = Math.max(0, (p.lc || 0) + d);
            an ? (COM.react[me()].l[i] = Date.now()) : delete COM.react[me()].l[i];
          };
          z(y, y ? 1 : -1);
          tu('gefallen', { pid: i, an: y }).catch(() => {
            if (on && !!COM.react[me()]?.l[i] == y) {
              z(!y, y ? -1 : 1);
              zeig();
            }
          });
        }
        return true;
      }
      if (c == 'people') {
        const alt = COM.people[me()] || {};
        COM.people[me()] = { ...alt, ...clean(o), h: alt.h, groups: alt.groups };
        if (S.fremd) return true;
        const w = Object.fromEntries(Object.entries(o).filter(([k]) => !PK.includes(k)));
        pP = {
          nick: S.nick || '',
          bio: S.bio || '',
          cover: o.cover || '',
          pub: !!S.pub,
          werte: JSON.stringify(w),
          pic: okPic(S.pic) ? S.pic : '',
        };
        profS();
        return true;
      }
      const alt = COM[c][id];
      COM[c][id] = clean(o);
      tu('dok_setzen', { co: c, di: id, p: o }).catch(() => {
        alt ? (COM[c][id] = alt) : delete COM[c][id];
        oM = null;
        zeig();
      });
      return true;
    }
    function cdelK(c, id) {
      const alt = COM[c][id];
      delete COM[c][id];
      const zur = () => {
        if (alt) COM[c][id] = alt;
        zeig();
      };
      if (c != 'posts') return tu('dok_weg', { co: c, di: id }).catch(zur);
      const w = alt?.w;
      ausX(id);
      lw = tu('post_weg', { pid: id });
      lw.catch(() => w || zur());
    }
    // ---------- Training im Konto sichern, nur mit eigener Zustimmung
    let wS = '',
      sL = null,
      zZ = 0,
      wZ = 0;
    const paket = () => ({ v: 2, date: today(), S: { ...S, pic: undefined, cover: undefined }, W, C, FD, FT }),
      kern = () => JSON.stringify({ ...paket(), date: 0, S: { ...S, pic: 0, cover: 0, seen: 0, hid: 0, follow: 0 } });
    // Zwei Stände zusammenführen: fehlende Einträge kommen dazu, gelöschte bleiben gelöscht
    const misch = (d, neu) => {
      const tot = new Set([...(S.tot || []), ...(Array.isArray(d.S?.tot) ? d.S.tot : [])]);
      let n = 0;
      const F2 = [W, C, FD, FT].map((a, i) => {
        const kind = ['workout', 'check', 'food', 'fit'][i],
          m = new Map(a.map(x => [x.id, x]));
        for (const x of [d.W, d.C, d.FD, d.FT][i] || []) {
          if (!x || !/^[\w-]{1,60}$/.test(x.id || '') || (i < 3 && !/^\d{4}-/.test(x.date || ''))) continue;
          const da = m.has(x.id);
          if (da ? !neu : !i && a.some(y => y.date == x.date && same2(x, y))) continue;
          m.set(x.id, { ...x, kind, ...(i ? {} : { ex: (x.ex || []).filter(e => XD[e.id]) }) });
          if (!i && !da && !tot.has(x.id)) n++;
        }
        return [...m.values()].filter(x => !tot.has(x.id));
      });
      [W, C, FD, FT] = F2;
      W.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.at || 0) - (b.at || 0)));
      if (neu && d.S) {
        const { nick, bio, pic, cover, kid, follow, prof, seen, hid, pub } = S;
        S = { ...S0(), ...d.S, nick, bio, pic, cover, kid, follow, prof, seen, hid, pub, sp: { ...sp0(), ...d.S.sp } };
        delete S.fremd;
      }
      S.wolke = 1;
      S.tot = [...tot].slice(-400);
      bump();
      loc();
      return n;
    };
    const sichern = weg =>
      (sL ??= (async () => {
        try {
          if (!on || !S.wolke || S.fremd || !LS('ap-wd')) return;
          if (kern() == wS) return LS('ap-wd', 0);
          const t = await rpc('sich_holen', { nur_zeit: true });
          if (t && t.at != LS('ap-wz')) {
            const r = await rpc('sich_holen', { nur_zeit: false });
            if (r?.d) misch(r.d, 0);
          }
          const k = kern(),
            o = js({ p: paket() }),
            at = await mit('/rest/v1/rpc/sich_setzen', {
              ...o,
              frist: 6e4,
              ...(weg && o.body.length < 5e4 ? { keepalive: true } : {}),
            });
          wS = k;
          wZ = Date.now();
          LS('ap-wz', at);
          LS('ap-wd', kern() == k ? 0 : 1);
        } catch (e) {
          if (!e.netz && on) say(e.message);
        } finally {
          sL = null;
        }
      })());
    function bald() {
      if (!S.wolke) return;
      LS('ap-wd', 1);
      if (!on) return;
      clearTimeout(bz);
      bz = setTimeout(sichern, Math.max(1500, wZ + 2e4 - Date.now()));
    }
    // Neues von einem anderen Gerät holen
    async function ziehen() {
      zZ = Date.now();
      try {
        const t = await rpc('sich_holen', { nur_zeit: true });
        if (!t || t.at == LS('ap-wz')) return sichern();
        if (['log', 'onb', 'editor', 'zeiten', 'profil', 'ueber'].includes(view) || L) return setTimeout(ziehen, 6e4);
        const r = await rpc('sich_holen', { nur_zeit: false });
        if (!r?.d || !S.wolke) return;
        const offen = LS('ap-wd'),
          n = misch(r.d, !offen);
        LS('ap-wz', r.at);
        if (!offen) {
          wS = kern();
          LS('ap-wd', 0);
        } else sichern();
        zeig();
        if (n) say(n == 1 ? 'Ein Training von deinem anderen Gerät ist da.' : `${n} Trainings von deinem anderen Gerät sind da.`);
      } catch (e) {}
    }
    async function wolkeDa() {
      try {
        const r = await rpc('sich_holen', { nur_zeit: true });
        if (!r) return;
        KTo.wz = r.at;
        spaeter('wolke');
      } catch (e) {}
    }
    const d0 = del;
    del = id => {
      if (S.wolke) S.tot = [...(S.tot || []), id].slice(-400);
      d0(id);
    };
    const pu0 = put;
    put = (id, o) => {
      if (S.tot?.includes(id)) S.tot = S.tot.filter(x => x != id);
      return pu0(id, o);
    };
    // ---------- Chat
    let cd = null,
      cl = [];
    const cName = c => (c.typ == 'gruppe' ? c.name || 'Gruppe' : c.u ? who(c.u) : 'Gelöschtes Konto'),
      ungel = () => (st?.chats || []).reduce((a, c) => a + (c.neu || 0), 0);
    async function cHol(neu) {
      const r = KTo.rid,
        lz = cl.at(-1)?.id || null,
        x = await rpc('chat', { r, vor: null, nach: neu ? null : lz });
      if (KTo.rid != r || !on) return;
      KTo.fehl = null;
      if (!x) {
        KTo.rid = null;
        cd = null;
        say('Diesen Chat gibt es nicht mehr.');
        return go('chats');
      }
      leute(x.l);
      const n = nachr(x.n);
      cd = {
        r: {
          id: r,
          typ: x.r?.typ == 'gruppe' ? 'gruppe' : 'dm',
          name: tx(x.r?.name, 40),
          desc: tx(x.r?.desc, 140),
          m: x.r?.m == 'km' ? 'km' : 'n',
          goal: +x.r?.goal || 0,
          offen: !!x.r?.offen,
          anfrage: !!x.r?.anfrage,
        },
        m: (x.m || []).filter(m => UU.test(m?.u)).map(m => ({ u: m.u, chef: !!m.chef, ab: zl(m.ab, 1e14) })),
      };
      if (neu) KTo.cEnde = n.length < 60;
      cl = neu ? n : [...cl, ...n.filter(n => !cl.some(m => m.id == n.id))];
      // Schon angekommen, nur die Antwort ging verloren
      for (const w of AUS())
        if (w.r == r && w.v) {
          const m = n.find(m => m.u == me() && m.id > (w.n || 0) && gl(m.t) == gl(w.t) && (m.d?.p || '') == (w.p || ''));
          if (m) fertig(w, m.id);
        }
      if (n.length && !neu) cNeu = Date.now();
      if (cd.r.typ == 'gruppe') {
        COM.groups[r] = { ...cd.r, z: cd.m.length };
        for (const m of cd.m)
          if (COM.people[m.u] && !COM.people[m.u].groups?.includes(r))
            COM.people[m.u].groups = [...(COM.people[m.u].groups || []), r];
      }
      const c = st?.chats.find(c => c.id == r);
      if (c) delete c.neu;
      for (const p of new Set(cl.map(m => m.d?.p)))
        if (p && !COM.posts[p] && !(p in gt)) {
          gt[p] = 1;
          beitrag(p)
            .then(b => {
              if (!b) gt[p] = 0;
              cDraw();
            })
            .catch(() => delete gt[p]);
        }
      cDraw(neu || (n.length && n.some(m => m.u == me())));
    }
    const nachr = l =>
      (Array.isArray(l) ? l : [])
        .filter(m => zl(m?.id, 1e15) > 0)
        .map(m => ({
          id: m.id,
          u: UU.test(m.u) ? m.u : '',
          t: tx(m.t, 1000),
          at: zl(m.at, 1e14),
          d: PI.test(m.d?.p) ? { p: m.d.p } : null,
        }));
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
        alle = [
          ...cl,
          ...AUS()
            .filter(x => x.k == 'msg' && x.r == KTo.rid)
            .map(x => ({ id: x.id, u: me(), t: x.t, at: x.at, d: x.p ? { p: x.p } : null, f: x.f, w: 1 })),
        ],
        lz = [...cl].reverse().find(m => m.u == me()),
        ab = g ? 0 : cd?.m.find(m => m.u != me())?.ab || 0;
      for (const m of alle) {
        const t = tag(m.at),
          my = m.u == me();
        if (t != d) {
          h += `<div class="cta">${t}</div>`;
          d = t;
          u = '';
        }
        const e = m.u != u;
        u = m.u;
        h += `<div class="cb ${my ? 'my' : ''} ${e ? 'er' : ''}">${g && !my ? (e ? `<button class="cav" data-sh="person" data-id="${esc(m.u)}" aria-label="Profil von ${esc(who(m.u))}">${av(m.u)}</button>` : '<span class="cav"></span>') : ''}<button class="cbl" data-sh="nmenu" data-id="${m.id}">${g && !my && e ? `<b>${esc(who(m.u))}</b>` : ''}${m.t ? `<span>${esc(m.t)}</span>` : ''}<small>${m.w ? (m.f ? 'Nicht gesendet' : aus ? 'Wartet auf Empfang' : 'Wird gesendet') : zeit(m.at)}</small></button>${m.d?.p ? mini(m.d.p) : ''}</div>`;
        if (m == lz && ab >= m.at) h += '<div class="cge">Gelesen</div>';
      }
      return (
        h ||
        (cd
          ? '<p class="mut" style="text-align:center;margin:auto">Schreib die erste Nachricht.</p>'
          : KTo.fehl == 'chat'
            ? `<div style="margin:auto;text-align:center">${KTo.wieder()}</div>`
            : '<p class="mut" style="text-align:center;margin:auto">Lädt …</p>')
      );
    }
    function cDraw(runter) {
      const e = $('cl');
      if (!e) return;
      const u = runter || e.scrollHeight - e.scrollTop - e.clientHeight < 80,
        h = (cl.length && !KTo.cEnde ? '<button class="txt" data-act="calt">Ältere Nachrichten</button>' : '') + blasen();
      if (e._h != h) {
        // Kommt nur etwas dazu, bleibt der Rest stehen. Bei langen Chats spart das viel Arbeit
        const v = e._h;
        e._h = h;
        if (v && h.startsWith(v) && e.lastElementChild) e.insertAdjacentHTML('beforeend', h.slice(v.length));
        else e.innerHTML = h;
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
      KTo.fehl = null;
      KTo.cEnde = true;
      cl = [];
      cd = null;
      closeS();
      svX();
      go('chat');
      regt = cNeu = Date.now();
      try {
        await cHol(1);
      } catch (e) {
        if (KTo.rid != r) return;
        KTo.fehl = 'chat';
        cDraw();
      }
      weiter();
    }
    // Nachricht oder geteilter Beitrag. Liegt erst auf dem Gerät und geht dann raus
    const schreib = (r, t, p, n) => {
      const id = -Date.now() - Math.floor(Math.random() * 1000);
      ausM(l => [
        ...l,
        { k: 'msg', u: me(), id, r, t: t.trim().slice(0, 1000), p: p || '', n: n || cl.at(-1)?.id || 0, at: Date.now() },
      ]);
      cNeu = Date.now();
      cDraw(1);
      return leeren().then(
        () => weiter(),
        () => {},
      );
    };
    // ---------- Links: ein Beitrag, ein Profil oder eine Gruppe
    const lk0 = new URLSearchParams(location.search);
    for (const k of ['p', 'u', 'g'])
      if (lk0.get(k) && /^[a-z0-9_.]{3,40}$/i.test(lk0.get(k))) {
        try {
          sessionStorage.setItem('ap-lk', k + ':' + lk0.get(k));
          // Den Gruppennamen trägt die Einladung selbst mit, hinter dem #, damit er auf keinem Server landet
          const n = k == 'g' && new URLSearchParams(location.hash.slice(1)).get('n');
          n ? sessionStorage.setItem('ap-ln', n.slice(0, 40)) : sessionStorage.removeItem('ap-ln');
        } catch (e) {}
      }
    // Rückkehr aus einer E-Mail. Je nach Einstellung steht die Antwort hinter # oder ?
    {
      const h = new URLSearchParams(location.hash.slice(1)),
        w = k => h.get(k) || lk0.get(k),
        zeigA = t => nachStart(() => setTimeout(() => (ses ? say(t) : openS('konto', { v: 'an', t })), 300)),
        nimm = (j, art) => {
          const i = kopfT(j.access_token || '');
          if (!i?.sub || !j.refresh_token) return;
          const u = { ...j, user: { id: i.sub, email: i.email, user_metadata: i.user_metadata } };
          // Ein Link darf nie still das angemeldete Konto austauschen
          if (ses && ses.id != i.sub) {
            neuT = { u, art };
            return nachStart(() => setTimeout(openS, 600, 'kwechs', { m: i.email }));
          }
          merk(u);
          if (art == 'recovery') nachStart(() => setTimeout(openS, 300, 'pwneu', { n: 1 }));
          return 1;
        };
      if (h.get('access_token'))
        nimm(
          { access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') },
          h.get('type'),
        );
      else if (w('error_code') || w('error'))
        zeigA(MSG[w('error_code')] || 'Dieser Link geht nicht mehr. Melde dich an oder fordere einen neuen an.');
      else if (lk0.get('token_hash'))
        hol('/auth/v1/verify', js({ token_hash: lk0.get('token_hash'), type: lk0.get('type') || 'email' }))
          .then(j => nimm(j, lk0.get('type')) && rein())
          .catch(e => zeigA(e.message));
      else if (lk0.get('code')) zeigA('Deine E-Mail-Adresse ist bestätigt. Melde dich jetzt an.');
      if (h.get('access_token') || w('error_code') || w('error') || ['token_hash', 'code', 'p', 'u', 'g'].some(k => lk0.has(k)))
        history.replaceState(null, '', location.pathname);
    }
    // Link aus der Mail in einem Fenster geöffnet, in dem die App schon läuft
    addEventListener('hashchange', () => /access_token=|error_code=/.test(location.hash) && location.reload());
    async function link() {
      let l = null;
      try {
        l = sessionStorage.getItem('ap-lk');
      } catch (e) {}
      if (!l) return;
      if (!on) return openS('konto');
      try {
        sessionStorage.removeItem('ap-lk');
      } catch (e) {}
      const k = l[0],
        v = l.slice(2);
      try {
        if (k == 'g') return spaeter('geinl', { code: v });
        if (k == 'u') return persAuf(v);
        if (!(await beitrag(v))) return say('Diesen Beitrag gibt es nicht mehr, oder er ist nicht für dich freigegeben.');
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
        KTo.fehl = null;
        if (x) {
          KTo.pid = x.id;
          for (const k of ['n', 'fans', 'folgt']) x[k] = zl(x[k]);
          mensch(x.id, x.p, 1);
          auf(x.posts);
        }
        if (view == 'person') same();
      } catch (e) {
        if (KTo.pid != u || view != 'person') return;
        KTo.fehl = 'person';
        same();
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
      da: {},
      leer: {},
      get aus() {
        return aus;
      },
      get neuT() {
        return neuT;
      },
      get fest() {
        return da;
      },
      rpc,
      mit,
      tu,
      sag,
      hol,
      js,
      merk,
      leute,
      beitrag,
      feed,
      rang,
      stand,
      rein,
      raus0,
      neuK,
      takt,
      leeren,
      upload,
      weg,
      bald,
      misch,
      wolkeDa,
      cHol,
      cDraw,
      cName,
      chatAuf,
      schreib,
      AUS,
      ausW,
      ausX,
      nachr,
      persAuf,
      ungel,
      zeig,
      bild,
      hinw,
      wartP,
      cput: cputK,
      cdel: cdelK,
      // Statt endlosem Laden: was los ist und ein Knopf
      wieder: () => `<p>${KEIN[aus] || 'Das hat nicht geklappt.'}</p><button data-act="ktwied">Noch einmal versuchen</button>`,
      datei: id => ST + '/storage/v1/object/public/medien/' + String(id).split('/').map(encodeURIComponent).join('/'),
      mail: () => ses?.m,
      ses: () => ses,
      knopf() {
        const n = ungel();
        return `<button class="ico gl" style="position:relative" data-go="chats" aria-label="Chats, ${n} neu">${ic('chat')}${n ? `<span class="cnt">${n}</span>` : ''}</button>`;
      },
      mehr: a => feed(a, 1),
      // Gleiches zusammengefasst: „Ben und 3 andere“
      inbox() {
        const g = new Map();
        for (const m of st?.mit || []) {
          const k = ['like', 'komm'].includes(m.art) ? m.art + m.ziel : m.art + m.u + m.ziel,
            a = g.get(k);
          a ? (a.n++, a.at > m.at || (a.at = m.at)) : g.set(k, { u: m.u, at: m.at, art: m.art, id: m.ziel, m: m.t, n: 0 });
        }
        return [...g.values()].map(x => ({
          ...x,
          t:
            {
              folgt: 'folgt dir jetzt',
              anfrage: 'möchte dir folgen',
              angenommen: 'hat deine Anfrage angenommen',
              like: (x.n ? 'geben' : 'gibt') + ' dir Respekt' + (x.m ? `: ${short(x.m, 40)}` : ''),
              komm: x.n ? `haben kommentiert, zuletzt: ${short(x.m, 60)}` : `hat kommentiert: ${x.m}`,
              gruppe: `hat dich zu „${x.m}“ hinzugefügt`,
            }[x.art] || 'hat etwas geteilt',
        }));
      },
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
    `<label for="kt-p">${l}<input id="kt-p" name="password" type="password" autocomplete="${a}" minlength="8" maxlength="72"></label><button type="button" class="txt" data-act="ktzeig" style="justify-self:start;padding:0;min-height:40px">Passwort anzeigen</button>`;
  // Eingaben im Anmeldefenster überleben Schließen, Regeln lesen und Umschalten. Nur im Speicher, nie auf dem Gerät
  const regB = (h, l) => `<section class="card"><h2>${h}</h2>${l.map(x => `<p>${x}</p>`).join('')}</section>`,
    regT = () =>
      regB('Regeln', [
        'Sei fair. Keine Beleidigungen, kein Hass, keine Gewalt, keine Nacktheit.',
        'Poste nur Bilder und Videos, die dir gehören und mit denen alle darauf einverstanden sind.',
        'Keine Werbung für Doping, gefährliche Diäten oder verbotene Mittel.',
        'Du kannst alles melden und jeden blockieren. Wer gegen die Regeln verstößt, verliert Beiträge oder das Konto.',
      ]) +
      regB('Was gespeichert wird', [
        'Für dein Konto: E-Mail, verschlüsseltes Passwort, Nutzername, Name, Profilbild und dein Text.',
        'Was du teilst: Beiträge, Kommentare, Respekt, wem du folgst, Chats und Gruppen. Schaltest du dein Profil frei, auch Region, Sportarten und Bestwerte.',
        'Chats sind nicht Ende-zu-Ende-verschlüsselt. In der App sehen sie nur die Beteiligten, der Betreiber hat technisch Zugriff auf die Datenbank.',
        'Training, Körperdaten, Schlaf, Check-ins, Essen, Schmerz und Krankheit bleiben auf deinem Gerät. Nur wenn du „Training im Konto sichern“ einschaltest, liegen sie auch auf dem Server.',
        'Bilder und Videos liegen unter einer langen, zufälligen Adresse. Wer diese Adresse kennt, kann die Datei öffnen.',
      ]) +
      regB('Wo und wie lange', [
        'Die Daten liegen bei Supabase in einem Rechenzentrum in der EU. Kartenbilder kommen vom Bundesamt für Kartographie, die Seite selbst von GitHub. Dabei sehen diese Dienste deine IP-Adresse.',
        'Alles bleibt, bis du es löschst. Löschst du dein Konto, sind Profil, Beiträge, private Chats und Sicherung sofort weg. In Datenbank-Sicherungen des Anbieters können sie noch kurze Zeit liegen.',
      ]) +
      regB('Deine Rechte', [
        'Du kannst Auskunft, Berichtigung, Löschung und eine Kopie deiner Daten verlangen, Einwilligungen jederzeit zurücknehmen und dich bei einer Datenschutzbehörde beschweren.',
        SB.wer ? `Verantwortlich: ${esc(SB.wer)}` : 'Verantwortlich ist der Betreiber von Athletes Place.',
      ]) +
      `<p class="mut"><b>Bildnachweis</b><br>${BILDN}</p>`;
  let kfm = {},
    kmail = null;
  const mailf = `<label for="kt-m">E-Mail<input id="kt-m" name="username" type="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email"></label>`,
    lkT = () => {
      let h = '',
        n = '';
      try {
        h = sessionStorage.getItem('ap-lk') || '';
        n = sessionStorage.getItem('ap-ln') || '';
      } catch (e) {}
      return !h
        ? ''
        : h[0] == 'g'
          ? `Du bist ${n ? `in die Gruppe „${esc(n)}“` : 'in eine Gruppe'} eingeladen. Zum Beitreten brauchst du ein Konto.`
          : h[0] == 'u'
            ? `Um ${/^u:[0-9a-f-]{36}$/.test(h) ? 'dieses Profil' : '@' + esc(h.slice(2))} zu sehen, brauchst du ein Konto.`
            : 'Um diesen Beitrag zu sehen, brauchst du ein Konto.';
    };
  // ---------- Fenster
  Object.assign(SH, {
    konto: d => {
      const an = d.v == 'an',
        l = lkT();
      return `<h2>${an ? 'Anmelden' : 'Konto erstellen'}</h2>${d.t ? `<div class="note" role="status">${esc(d.t)}</div>` : ''}${l ? `<p>${l}</p>` : ''}<form id="kf">${an ? '' : `<label for="kt-h">Nutzername<input id="kt-h" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="20" placeholder="z. B. max.laeuft"></label><p class="mut" id="kt-hs" role="status">So finden dich andere. Dein echter Name muss es nicht sein.</p>`}${mailf}${an ? pwf('Passwort', 'current-password') : pwf('Passwort, mindestens 8 Zeichen', 'new-password')}${an ? '' : `<label class="sw" for="kt-a">Ich bin mindestens 16 Jahre alt<input type="checkbox" id="kt-a"></label><label class="sw" for="kt-r"><span>Ich akzeptiere <button type="button" class="txt" data-act="regeln">Regeln und Datenschutz</button></span><input type="checkbox" id="kt-r"></label>`}<p id="kt-f" role="alert"></p><button class="p" id="kt-go" data-act="${an ? 'ktan' : 'ktneu'}">${an ? 'Anmelden' : 'Konto erstellen'}</button></form><button data-sh="konto" data-v="${an ? '' : 'an'}">${an ? 'Neues Konto erstellen' : 'Ich habe schon ein Konto'}</button>${an && SB.mail ? '<button class="txt" data-act="ktpw">Passwort vergessen</button>' : ''}`;
    },
    regelk: () => `<h2>Regeln und Datenschutz</h2>${regT()}<button class="p" data-sh="konto">Zurück zur Anmeldung</button>`,
    kmail: () =>
      kmail
        ? `<h2>Schau in deine E-Mails</h2><p>Ein Link ist unterwegs an <b style="overflow-wrap:anywhere">${esc(kmail.m)}</b>. Öffne ihn, dann ist dein Konto fertig.</p><p class="mut">Nichts da? Schau im Spam nach. Den Link darfst du auch auf einem anderen Gerät öffnen. Komm danach hierher zurück.</p><p id="kt-f" role="alert"></p><button class="p" data-act="ktfert">Ich habe den Link geöffnet</button><button data-act="ktnoch" id="kt-no">E-Mail noch einmal senden</button><button class="txt" data-sh="konto">Andere E-Mail-Adresse</button>`
        : SH.konto({ v: 'an' }),
    kname: d =>
      `<h2>Dein Nutzername</h2><p>${d.h ? `@${esc(d.h)} ist inzwischen vergeben. Such dir einen anderen aus.` : 'Das fehlt noch, dann ist dein Konto fertig.'}</p><label for="kt-h">Nutzername<input id="kt-h" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="20" value="${esc(d.h ? '' : LS('ap-kh') || '')}"></label><p class="mut" id="kt-hs" role="status"></p><label class="sw" for="kt-a">Ich bin mindestens 16 Jahre alt<input type="checkbox" id="kt-a"></label><p id="kt-f" role="alert"></p><button class="p" data-act="ktname">Fertig</button><button data-act="ktraus">Abmelden</button>`,
    ksperr: () =>
      '<h2>Konto gesperrt</h2><p>Dieses Konto wurde wegen eines Verstoßes gegen die Regeln gesperrt. Dein Training auf diesem Gerät ist davon nicht betroffen.</p><button class="p" data-act="ktraus">Abmelden</button>',
    kwechs: d =>
      `<h2>Anderes Konto</h2><p>Der Link gehört zu <b style="overflow-wrap:anywhere">${esc(d.m || 'einem anderen Konto')}</b>. Angemeldet bist du gerade als ${esc(KT.mail() || 'jemand anderes')}.</p><p class="mut">Hast du den Link nicht selbst angefordert, bleib hier.</p><button class="p" data-act="close">Hier bleiben</button><button data-act="ktwj">Konto wechseln</button>`,
    wechsel: () =>
      `<h2>Training von vorher</h2><p>Auf diesem Gerät ${W.length == 1 ? 'liegt ein Training' : `liegen ${W.length} Trainings`} aus der Zeit vor diesem Konto. Wem gehören die Einträge?</p><button class="p" data-act="frbeh">Das sind meine</button><button data-act="backup">${ic('imp')}Erst eine Sicherung speichern</button><button data-act="frweg">Von diesem Gerät löschen</button><p class="mut">Bis du wählst, wird davon nichts geteilt und nichts im Konto gesichert.</p>`,
    geinl: d => {
      let n = '';
      try {
        n = sessionStorage.getItem('ap-ln') || '';
      } catch (e) {}
      return `<h2>${n ? esc(n) : 'Einladung'}</h2><p>Du bist in diese Gruppe eingeladen. Alle darin sehen deinen Namen, dein Profilbild und was du in der Gruppe schreibst.</p><button class="p" data-act="grein" data-c="${esc(d.code)}">Beitreten</button><button data-act="close">Jetzt nicht</button>`;
    },
    pwneu: d =>
      `<h2>Neues Passwort</h2>${d.n ? '<p>Du bist wieder angemeldet. Leg jetzt ein neues Passwort fest.</p>' : ''}<form id="kf"><input type="email" name="username" autocomplete="username" value="${esc(KT.mail() || '')}" hidden>${pwf('Neues Passwort, mindestens 8 Zeichen', 'new-password')}<p id="kt-f" role="alert"></p><button class="p" id="kt-go" data-act="ktpwneu">Speichern</button></form>`,
    kweg: () =>
      `<h2>Konto löschen</h2><p>Dein Profil, deine Beiträge, Kommentare, privaten Chats und die Sicherung im Konto werden sofort und endgültig gelöscht. Dein Training auf diesem Gerät bleibt.</p><label for="kt-w">Schreib zum Bestätigen deinen Nutzernamen<input id="kt-w" autocapitalize="none" autocomplete="off"></label><p id="kt-f" role="alert"></p><button data-act="ktweg">Konto endgültig löschen</button>`,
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
      const a = KT.AUS().find(x => x.id == d.id),
        m = a ? { ...a, w: 1 } : KT.cl.find(x => x.id == d.id);
      if (!m) return '<p>Diese Nachricht gibt es nicht mehr.</p>';
      const my = m.u == me();
      return `<h2>Nachricht</h2>${m.t ? `<p>${esc(m.t)}</p>` : ''}${m.t ? `<button data-act="ncopy" data-id="${m.id}">Kopieren</button>` : ''}${m.f ? `<p class="mut">${esc(m.f)}</p><button class="p" data-act="nneu" data-id="${m.id}">Noch einmal senden</button>` : ''}${my ? `<button data-act="nweg" data-id="${m.id}">${m.w ? 'Nicht senden' : 'Für alle löschen'}</button>` : `<button data-sh="melde" data-art="nachricht" data-id="${m.id}">Melden</button>`}`;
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
    return `<h2>Kommentare</h2><p>${esc(p.by == me() ? S.nick || 'Du' : who(p.by))}: ${esc(p.t || (p.ty == 'video' ? 'Video' : 'Bild'))}</p>${l ? l.map(c => `<div class="it">${av(c.u)}<div><b>${esc(c.u == me() ? S.nick || 'Du' : who(c.u))}</b>${esc(c.t)}<br><span class="mut">${ago(c.at)}</span></div>${c.u == me() || p.by == me() ? `<button class="ico" data-act="kwegk" data-id="${c.id}" data-p="${esc(d.id)}" aria-label="Kommentar löschen">${ic('x')}</button>` : `<button class="ico" data-sh="melde" data-art="kommentar" data-id="${c.id}" aria-label="Kommentar melden">${ic('dots')}</button>`}</div>`).join('') || '<p class="mut">Noch keine Kommentare.</p>' : '<div id="ko-lz"><p class="mut">Lädt …</p></div>'}<div class="hd"><input id="cm" maxlength="300" aria-label="Kommentar" placeholder="Kommentar"><button class="p" data-act="comment" data-id="${esc(d.id)}">Senden</button></div>`;
  };
  SH.inbox = (f => () => {
    if (!KT.on) return f();
    const l = KT.inbox();
    return `<h2>Mitteilungen</h2>${l.map(n => `<div class="it ${n.at > (KT.seh || 0) ? 'mneu' : ''}"><button class="exb zl" data-act="mito" data-art="${n.art}" data-u="${esc(n.u)}" data-id="${esc(n.id)}">${av(n.u)}<span><b>${esc(who(n.u))}${n.n ? ` und ${n.n == 1 ? 'eine andere Person' : n.n + ' andere'}` : ''}</b><span class="mut">${esc(n.t)}, ${ago(n.at)}</span></span></button>${n.art == 'anfrage' ? `<button class="p" data-act="anja" data-id="${esc(n.u)}">Annehmen</button><button class="ico" data-act="annein" data-id="${esc(n.u)}" aria-label="Ablehnen">${ic('x')}</button>` : n.art == 'folgt' && !S.follow.includes(n.u) ? folgB(n.u) : ''}</div>`).join('') || '<p class="mut">Noch nichts Neues. Hier siehst du Follower, Respekt und Kommentare.</p>'}`;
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
          KT.beitrag(d.id)
            .then(b => {
              if (!b) return;
              if (sheet?.k == 'comments' && sheet.d.id == d.id) {
                const t = G('cm'),
                  f = document.activeElement?.id == 'cm';
                o1('comments', { id: d.id, da: 1 });
                if (t) $('cm').value = t;
                if (f) $('cm').focus();
              }
            })
            .catch(e => {
              KT.sag(e);
              const l = $('ko-lz');
              if (l) l.innerHTML = KT.wieder();
            });
        return;
      }
      if (k == 'ginfo' && KT.cd) {
        KT.rang().then(n => n && sheet?.k == 'ginfo' && o1('ginfo'));
      }
    } else if (['people', 'newgroup', 'comments'].includes(k)) return o1('konto', {});
    return o1(k, d);
  };
  const fol = (v, u) =>
    KT.rpc('liste', { w: u, art: v })
      .then(r => {
        KT.leute(r.l);
        if ($('fo-l'))
          $('fo-l').innerHTML = r.i.map(x => zeile(x, x == me() ? '' : folgB(x))).join('') || '<p class="mut">Noch niemand.</p>';
      })
      .catch(() => {
        if ($('fo-l')) $('fo-l').innerHTML = KT.wieder();
      });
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
          ? KT.aus
            ? `<section class="card">${KT.wieder()}</section>`
            : '<p class="mut">Lädt …</p>'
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
      if (!x)
        return (
          bk('Profil', 'community') +
          (KT.fehl == 'person' ? `<section class="card">${KT.wieder()}</section>` : '<p class="mut">Lädt …</p>')
        );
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
      if (!KT.on) return bk('Konto', 'ich') + tor('Dein Konto');
      if (!i)
        return (
          bk('Konto', 'ich') +
          `<section class="card">${KT.aus ? KT.wieder() : '<p class="mut">Lädt …</p>'}</section><button data-act="ktraus">Abmelden</button>`
        );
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
      return bk('Regeln und Datenschutz', KT.on ? 'konto' : 'community') + regT();
    },
    meldungen() {
      const l = KT.ml;
      return (
        bk('Meldungen', 'konto') +
        (!l
          ? KT.aus
            ? KT.wieder()
            : '<p class="mut">Lädt …</p>'
          : l
              .map(
                m =>
                  `<section class="card"><span class="chip">${esc({ post: 'Beitrag', kommentar: 'Kommentar', person: 'Profil', nachricht: 'Nachricht', gruppe: 'Gruppe' }[m.art] || m.art)}</span><h2>${esc(m.grund)}</h2>${m.text ? `<p style="white-space:pre-line">${esc(m.text)}</p>` : ''}${m.post?.m ? (m.post.ty == 'video' ? `<video src="${url(m.post.m)}" controls playsinline style="width:100%"></video>` : `<img src="${url(m.post.m)}" alt="Gemeldetes Bild" style="width:100%">`) : ''}${m.post?.t ? `<p>${esc(m.post.t)}</p>` : ''}<p class="mut">${ago(m.at)}</p>${m.wer ? `<button data-sh="person" data-id="${esc(m.wer)}">Profil ansehen</button>` : ''}<div class="g2"><button data-act="mtun" data-id="${+m.id}" data-v="ok">Ist in Ordnung</button>${m.art == 'person' ? '' : `<button data-act="mtun" data-id="${+m.id}" data-v="loeschen">${m.art == 'gruppe' ? 'Gruppe löschen' : 'Löschen'}</button>`}${m.art == 'gruppe' ? '' : `<button data-act="mtun" data-id="${+m.id}" data-v="sperren">Konto sperren</button>`}</div></section>`,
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
        if (n == lN && $('le-l')) $('le-l').innerHTML = KT.wieder();
      }
    }, 250);
  };
  V.gruppe = () => {
    if (!KT.on) return bk('Gruppe', 'community') + tor('Trainiert zusammen');
    return V.chats();
  };
  const com = V.community,
    chK = a =>
      a +
      `<button class="ico" style="background:var(--card);margin-left:auto;position:relative" data-go="chats" aria-label="Chats">${ic('chat')}${KT.ungel() ? `<span class="cnt">${KT.ungel()}</span>` : ''}</button>`;
  // Ohne Konto: zeigen, was es gibt, und was auch so geht
  const GAST = {
      wand: ['Häng dein Bild auf', 'Auf der Fotowand landen Sportbilder von allen, die mitmachen.', 'laeufer', 'wasser', 'beu1'],
      fyp: [
        'Zeig, was du kannst',
        'Clips sind kurze Videos aus dem Training von allen, die mitmachen.',
        'boxen',
        'start',
        'kraft',
      ],
      feed: ['Trainier nicht allein', 'Folge deinen Leuten, gib Respekt und teile deine Rekorde.', 'start', 'zug3', 'rad'],
      gruppen: [
        'Trainiert zusammen',
        'Gründet eine Gruppe, setzt euch ein Wochenziel und schreibt euch.',
        'kick',
        'hockey',
        'rad',
      ],
    },
    gast = t => {
      const g = GAST[t] || GAST.feed;
      return `<section class="gast"><div aria-hidden="true">${g
        .slice(2)
        .map(n => fImg(n, 1))
        .join(
          '',
        )}</div><h2>${g[0]}</h2><p>${g[1]}</p><button class="p" data-sh="konto">Konto erstellen</button><button class="gl" data-sh="konto" data-v="an">Ich habe schon eins</button><small>Kostenlos, ab 16. Dein Training bleibt auf deinem Gerät, solange du nichts anderes einstellst.</small></section>
 <h2>Mit Konto</h2><div class="gk">${[
   ['laeufer', 'Bilder und Clips', 'Für alle, nur für Follower oder nur für deine Gruppe.'],
   ['hockey', 'Gruppen', 'Ein Wochenziel, ein Chat, eine eigene Rangliste.'],
   ['boxen', 'Chats', 'Schreib deinen Leuten direkt.'],
   ['rad', 'Vergleich', 'Deine Bestwerte neben denen, die du kennst.'],
 ]
   .map(x => `<div>${fImg(x[0], 1)}<b>${x[1]}</b><span>${x[2]}</span></div>`)
   .join('')}</div>
 <h2>Auch ohne Konto</h2><button class="pick" data-act="com" data-v="karte"><b>Karte</b><span>Sportorte, Routen und deine Strecken</span></button><button class="pick" data-act="com" data-v="rang"><b>Rangliste</b><span>Deine eigenen Bestwerte je Sportart</span></button><button class="txt" data-go="regeln">Regeln und Datenschutz</button>`;
    };
  V.community = () => {
    const t = ext.com;
    if (!KT.on && ['fyp', 'wand', 'feed', 'gruppen'].includes(t)) {
      return (
        `<div class="top"><h1>Community</h1></div>${seg('com', [
          ['fyp', 'Clips'],
          ['wand', 'Fotowand'],
          ['feed', 'Feed'],
          ['rang', 'Rangliste'],
          ['gruppen', 'Gruppen'],
          ['karte', 'Karte'],
        ])}` + gast(t)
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
            KT.gl = Object.fromEntries(
              Object.entries(g)
                .filter(([i]) => /^[0-9a-f-]{36}$/.test(i))
                .map(([i, x]) => [
                  i,
                  { name: String(x.name).slice(0, 40), desc: String(x.desc || '').slice(0, 140), z: +x.z || 0, dabei: !!x.dabei },
                ]),
            );
            KT.zeig();
          })
          .catch(() => {
            KT.fehl = 'gruppen';
            KT.zeig();
          });
      if (t == 'rang') KT.rang().then(n => n && KT.zeig());
    }
    if (t != 'gruppen')
      return com()
        .replace('data-sh="people" aria-label="Freunde finden"', 'data-go="leute" aria-label="Leute suchen"')
        .replace(/(<div class="top"><h1>Community<\/h1>)/, chK);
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
        .replace('data-sh="people"', 'data-go="leute"')
        .replace(/(<div class="top"><h1>Community<\/h1>)/, chK) +
      `<button class="p" data-sh="newgroup">${ic('plus')}Gruppe gründen</button>` +
      (!g
        ? KT.fehl == 'gruppen'
          ? `<section class="card">${KT.wieder()}</section>`
          : '<p class="mut">Lädt …</p>'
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
          ? `<button class="pick" data-go="konto"><b>Konto</b><span>${KT.st ? `@${esc(KT.st.ich.h)}, ` : ''}privat, Sicherung, Abmelden</span></button>`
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
      openS('regelk');
    },
    ktzeig(b) {
      const p = $('kt-p'),
        z = p.type == 'password';
      p.type = z ? 'text' : 'password';
      b.textContent = z ? 'Passwort verbergen' : 'Passwort anzeigen';
    },
    // Was gerade nicht ging, noch einmal
    ktwied() {
      KT.fehl = null;
      if (sheet) return openS(sheet.k, { ...sheet.d, da: 0 });
      if (view == 'chat' && KT.rid) return KT.chatAuf(KT.rid);
      if (view == 'person') return KT.persAuf(KT.pid);
      if (view == 'meldungen') return A.melda();
      KT.lt = null;
      KT.fest ? KT.takt(1) : KT.rein();
      same();
    },
    ktfert: b => wart(b, 'Moment …', () => bestaet()),
    ktnoch(b) {
      return wart(b, 'Moment …', async () => {
        await KT.hol('/auth/v1/resend?redirect_to=' + encodeURIComponent(w), KT.js({ type: 'signup', email: kmail.m }));
        kmail.z = Date.now();
        fe('Ist noch einmal unterwegs.');
      }).then(ktZ);
    },
    ktwj() {
      const { u, art } = KT.neuT || {};
      if (!u) return closeS();
      KT.raus0();
      KT.merk(u);
      closeS();
      return KT.rein().then(() => {
        same();
        art == 'recovery' ? openS('pwneu', { n: 1 }) : KT.on && say('Konto gewechselt.');
      });
    },
    frbeh() {
      delete S.fremd;
      saveS();
      closeS();
      sync();
      KT.wolkeDa();
    },
    frweg(b) {
      if (!b.dataset.sure) {
        b.dataset.sure = 1;
        b.textContent = `Wirklich ${W.length == 1 ? 'dieses Training' : `alle ${W.length} Trainings`} löschen?`;
        return;
      }
      const { nick, bio, pic, cover, kid, prof, pub, follow } = S;
      S = { ...S0(), nick, bio, pic, cover, kid, prof, pub, follow, onb: S.onb, wolke: 0 };
      W = [];
      C = [];
      FD = [];
      PP = [];
      FT = [];
      bump();
      saveS();
      closeS();
      go('home');
      say('Gelöscht.');
      KT.wolkeDa();
    },
    inbox() {
      KT.seh = S.seen || 0;
      openS('inbox');
      // Nach der Zeit des Servers, damit eine falsche Uhr im Handy nichts verschluckt
      S.seen = Math.max(S.seen && S.seen < Date.now() + 6e5 ? S.seen : 0, ...KT.inbox().map(n => n.at));
      saveS();
      same();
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
        // Name und Zustimmung reisen mit, so ist das Konto nach dem Link in jedem Browser sofort fertig
        const r = await KT.hol(
          '/auth/v1/signup?redirect_to=' + encodeURIComponent(w),
          KT.js({ email: m, password: p, data: { h, alt: true } }),
        );
        LS('ap-km', m);
        if (!r.access_token) {
          // Gibt es die Adresse schon, schickt der Server keine Mail und verrät es nur an dieser Stelle
          if ((r.user || r).identities?.length === 0) {
            openS('konto', {
              v: 'an',
              t: 'Zu dieser E-Mail gibt es schon ein Konto. Melde dich an oder setz das Passwort zurück.',
            });
            return;
          }
          LS('ap-kh', h);
          kmail = { m, p, z: Date.now() };
          openS('kmail');
          return;
        }
        KT.merk(r);
        try {
          await KT.neuK(h);
        } catch (e) {
          if (e.netz) throw e;
          return openS('kname', { h });
        }
        kfm = {};
        await nach();
        sync();
      });
    },
    ktan: b => {
      const m = G('kt-m'),
        p = $('kt-p').value;
      if (!m || !p) return fe('Gib E-Mail und Passwort ein.');
      return wart(b, 'Moment …', async () => {
        try {
          KT.merk(await KT.hol('/auth/v1/token?grant_type=password', KT.js({ email: m, password: p })));
        } catch (e) {
          if (e.code != 'email_not_confirmed') throw e;
          kmail = { m, p, z: 0 };
          openS('kmail');
          return fe('Deine E-Mail-Adresse ist noch nicht bestätigt.');
        }
        LS('ap-km', m);
        kfm = {};
        await nach();
      });
    },
    ktname: b => {
      const h = G('kt-h').toLowerCase();
      if (!hOk.test(h))
        return fe('Der Nutzername braucht 3 bis 20 Zeichen: Buchstaben ohne Umlaute, Zahlen, Punkt oder Unterstrich.');
      if (!$('kt-a').checked) return fe('Du musst mindestens 16 Jahre alt sein.');
      return wart(b, 'Moment …', async () => {
        await KT.neuK(h);
        kfm = {};
        await nach();
      });
    },
    ktpw: b => {
      const m = G('kt-m');
      if (!m) return fe('Gib zuerst deine E-Mail-Adresse ein.');
      return wart(b, 'Moment …', async () => {
        await KT.hol('/auth/v1/recover?redirect_to=' + encodeURIComponent(w), KT.js({ email: m }));
        fe('Wenn es zu dieser Adresse ein Konto gibt, ist jetzt ein Link unterwegs. Schau auch im Spam nach.');
      });
    },
    ktpwneu: b => {
      const p = $('kt-p').value;
      if (p.length < 8) return fe('Das Passwort braucht mindestens 8 Zeichen.');
      return wart(b, 'Moment …', async () => {
        await KT.mit('/auth/v1/user', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: p }),
        });
        closeS();
        say('Passwort geändert.');
      });
    },
    async ktraus(b) {
      const n = KT.AUS().length;
      if (n && b && !b.dataset.sure) {
        b.dataset.sure = 1;
        b.textContent = 'Trotzdem abmelden';
        return say(
          `${n == 1 ? 'Etwas ist' : n + ' Sachen sind'} noch nicht gesendet und ${n == 1 ? 'geht' : 'gehen'} erst nach dem nächsten Anmelden raus.`,
        );
      }
      const t = KT.ses()?.t;
      if (t) KT.hol('/auth/v1/logout?scope=local', { method: 'POST' }, t).catch(() => {});
      KT.raus0();
      closeS();
      go('ich');
      say('Abgemeldet. Dein Training bleibt auf diesem Gerät.');
    },
    ktweg(b) {
      if (G('kt-w').toLowerCase().replace(/^@/, '') != KT.st?.ich.h) return fe('Der Nutzername stimmt nicht.');
      return wart(b, 'Wird gelöscht …', async () => {
        for (let i = 0; i < 20; i++) {
          const l = await KT.mit('/storage/v1/object/list/medien', KT.js({ prefix: me(), limit: 100 }));
          if (!l?.length) break;
          await KT.weg(...l.map(x => me() + '/' + x.name));
        }
        await KT.rpc('konto_weg');
        for (const x of KT.AUS()) KT.ausX(x.id);
        KT.raus0();
        S.wolke = 0;
        delete S.kid;
        delete S.fremd;
        saveS();
        closeS();
        go('ich');
        say('Dein Konto ist gelöscht.');
      });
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
    wolkehol(b) {
      return busyB(b, 'Wird geholt …', async () => {
        const r = await KT.rpc('sich_holen', { nur_zeit: false });
        if (!r?.d) throw Error('Es gibt keine Sicherung mehr.');
        const o = S.onb;
        KT.misch(r.d, 1);
        S.onb ||= o;
        LS('ap-wz', r.at);
        saveS();
        sync();
        go('home');
        say('Dein Training ist da.');
      });
    },
    folg(b) {
      const u = b.dataset.id,
        an = !S.follow.includes(u) && !KT.st?.offen.includes(u);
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
        KT.beitrag(d.id)
          .then(x => {
            if (!x) return say('Diesen Beitrag gibt es nicht mehr.');
            openS(d.art == 'komm' ? 'comments' : 'beitrag', { id: d.id, da: 1 });
          })
          .catch(KT.sag);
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
          entw('cm:' + p, '');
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
        const r = d.r || (await KT.rpc('dm', { w: d.u })),
          c = await KT.rpc('chat', { r, vor: 9e15, nach: null });
        await KT.schreib(r, t, d.id, c?.n.at(-1)?.id);
        const x = KT.AUS().find(x => x.r == r && x.p == d.id);
        if (x?.f) {
          KT.ausX(x.id);
          throw Error(x.f);
        }
        b.classList.add('ok');
        b.querySelector('span:last-child').textContent = x ? 'Geht später raus' : 'Gesendet';
        KT.takt(1);
      })().catch(e => {
        b.disabled = false;
        KT.sag(e);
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
      entw(KT.rid, '');
      KT.schreib(KT.rid, t);
    },
    nneu(b) {
      KT.ausW(b.dataset.id, { f: undefined });
      closeS();
      KT.cDraw();
      KT.leeren().catch(() => {});
    },
    ncopy(b) {
      copyT([...KT.AUS(), ...KT.cl].find(m => m.id == b.dataset.id)?.t || '', 'Kopiert.');
      closeS();
    },
    nweg(b) {
      const i = +b.dataset.id,
        f = () => {
          KT.ausX(i);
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
    calt(b) {
      const y = $('cl').scrollHeight,
        r = KT.rid;
      if (b) b.disabled = true;
      KT.rpc('chat', { r, vor: KT.cl[0]?.id, nach: null })
        .then(x => {
          if (KT.rid != r || !x) return;
          const n = KT.nachr(x.n);
          KT.leute(x.l);
          KT.cEnde = n.length < 60;
          KT.cl = [...n, ...KT.cl];
          KT.cDraw();
          $('cl').scrollTop = $('cl').scrollHeight - y;
        })
        .catch(e => {
          if (b) b.disabled = false;
          KT.sag(e);
        });
    },
    postneu(b) {
      KT.ausW(b.dataset.id, { f: undefined });
      KT.wartP();
      same();
      KT.leeren().catch(() => {});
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
      b.disabled = true;
      KT.tu('gruppe_rein', b.dataset.c ? { r: null, code: b.dataset.c } : { r: b.dataset.id, code: null })
        .then(r => {
          KT.lt = null;
          KT.chatAuf(r);
          KT.stand().catch(() => {});
        })
        .catch(() => (b.disabled = false));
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
        .then(c => teileLink(`Komm in unsere Gruppe „${KT.cd.r.name}“`, `${w}?g=${c}#n=${encodeURIComponent(KT.cd.r.name)}`))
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
        const m = KT.cd?.m || [],
          n = m.filter(x => x.u != me());
        if (!n.length) say('Du bist allein in der Gruppe. Sie wird dann gelöscht.');
        else if (m.find(x => x.u == me())?.chef && !n.some(x => x.chef)) say(`Die Leitung geht dann an ${who(n[0].u)}.`);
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
  // Der Link in der Mail kann überall geöffnet worden sein. Zurück in der App reicht ein Blick auf den Server
  const bestaet = async still => {
      if (!kmail) return openS('konto', { v: 'an' });
      try {
        KT.merk(await KT.hol('/auth/v1/token?grant_type=password', KT.js({ email: kmail.m, password: kmail.p })));
      } catch (e) {
        if (still) return;
        throw e.code == 'email_not_confirmed' ? Error('Noch nicht bestätigt. Öffne zuerst den Link in der E-Mail.') : e;
      }
      kmail = null;
      kfm = {};
      await nach();
    },
    ktZ = () => {
      const b = $('kt-no');
      if (!b || !kmail) return;
      const s = Math.ceil((kmail.z + 6e4 - Date.now()) / 1e3);
      b.disabled = s > 0;
      b.textContent = s > 0 ? `Noch einmal senden in ${s} s` : 'E-Mail noch einmal senden';
      if (s > 0) setTimeout(ktZ, 1000);
    };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && sheet?.k == 'kmail') bestaet(1).catch(() => {});
  });
  // Angefangene Texte bleiben auf dem Gerät, bis sie gesendet sind
  const entw = (k, t) => {
      const o = LS('ap-entw') || {};
      if (t === undefined) return o[k] || '';
      t ? (o[k] = t) : delete o[k];
      const l = Object.keys(o);
      if (l.length > 30) delete o[l[0]];
      LS('ap-entw', o);
    },
    entK = id => (id == 'ct' ? KT.rid : id == 'cm' ? 'cm:' + sheet?.d.id : ['c-t', 'w-t'].includes(id) ? id : '');
  for (const [a, id] of [
    ['send', 'c-t'],
    ['wsend', 'w-t'],
  ]) {
    const f = A[a];
    A[a] = async b => {
      await f(b);
      if (!sheet) entw(id, '');
    };
  }
  const o2 = openS;
  openS = (k, d = {}) => {
    o2(k, d);
    for (const id of ['c-t', 'w-t', 'cm']) {
      const e = $(id);
      if (e && !e.value) e.value = entw(entK(id));
    }
    if (sheet?.k == 'konto') {
      if (!kfm.m) kfm.m = LS('ap-km') || '';
      for (const [f, v] of Object.entries(kfm)) {
        const e = $('kt-' + f);
        if (e) e.type == 'checkbox' ? (e.checked = v) : (e.value = v);
      }
    }
    if (sheet?.k == 'kmail') ktZ();
  };
  document.addEventListener('submit', e => {
    if (e.target.id == 'kf') e.preventDefault();
  });
  let hT;
  document.addEventListener('input', e => {
    const t = e.target,
      k = KT.on && entK(t.id);
    if (k) entw(k, t.value);
    if (/^kt-[hmpar]$/.test(t.id) && sheet?.k == 'konto') kfm[t.id.slice(3)] = t.type == 'checkbox' ? t.checked : t.value;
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
          KT.stand().catch(() => {});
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
          .catch(() => {
            S.wolke = 1;
            saveS();
            t.checked = true;
          });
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
      $('ct').value = t ?? entw(KT.rid);
      if (f) $('ct').focus();
      KT.cDraw(1);
    }
    if (view == 'leute' && KT.on && !KT.lr) leS();
    KT.hinw();
    if (!KT.on) document.body.classList.remove('fs');
  };
  // Tastatur auf dem iPhone: der Chat bleibt im sichtbaren Teil
  visualViewport?.addEventListener('resize', () => {
    document.documentElement.style.setProperty('--vh', visualViewport.height + 'px');
    const c = $('cl');
    if (c) c.scrollTop = c.scrollHeight;
  });
}
