// Athletes Place: Zielwelten. Jedes Ziel lebt als Aufstieg oder als Schwarm, der Fortschritt bewegt die Szene
const Welten = (() => {
  const S1 = 360,
    WH = '#f3f3ee',
    BL = '#0a0b0b',
    GO = '#ffd23c',
    PI = Math.PI,
    cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
    mix = (a, b, t) => a + (b - a) * t,
    io = t => {
      t = cl(t);
      return t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
    },
    ez = t => 1 - (1 - cl(t)) ** 3,
    bk = t => {
      t = cl(t) - 1;
      return 1 + 2.7 * t * t * t + 1.7 * t * t;
    },
    rnd1 = s => () => (s = (s * 16807) % 2147483647) / 2147483647,
    calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const rot = () => getComputedStyle(document.documentElement).getPropertyValue('--red').trim() || '#ff2e63',
    rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lauf = (c, x, y, k, ph, col = WH) => {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.strokeStyle = c.fillStyle = col;
    c.lineWidth = 4.6;
    c.lineCap = c.lineJoin = 'round';
    const s = Math.sin(ph),
      q = Math.cos(ph),
      L = p => {
        c.beginPath();
        p.forEach((a, i) => (i ? c.lineTo(...a) : c.moveTo(...a)));
        c.stroke();
      };
    c.beginPath();
    c.arc(5, -33, 5, 0, 7);
    c.fill();
    L([
      [2, -25],
      [-2, -10],
    ]);
    L([
      [2, -23],
      [2 + 8 * s, -17],
      [8 + 9 * s, -20 + 2 * q],
    ]);
    L([
      [2, -23],
      [2 - 8 * s, -16],
      [-1 - 9 * s, -10 - 3 * q],
    ]);
    L([
      [-2, -10],
      [-2 + 9 * s, -3],
      [-4 + 7 * s - 5 * Math.max(0, -q), 6 - 3 * Math.max(0, s)],
    ]);
    L([
      [-2, -10],
      [-2 - 9 * s, -3],
      [-4 - 7 * s - 5 * Math.max(0, q), 6 - 3 * Math.max(0, -s)],
    ]);
    c.restore();
  };
  // Formen für den Schwarm, gezeichnet auf 48 mal 48
  const st = (c, d, w = 4) => {
      c.lineWidth = w;
      c.stroke(new Path2D(d));
    },
    fl = (c, d) => c.fill(new Path2D(d), 'evenodd'),
    FM = {
      laufen: c => lauf(c, 24, 37, 1.12, 0.9),
      rad: c => {
        st(c, 'M3 31a9 9 0 1 0 18 0a9 9 0 1 0-18 0M27 31a9 9 0 1 0 18 0a9 9 0 1 0-18 0');
        st(c, 'M12 31l8-15h13l3 15M20 16l5 15H12M33 16l-8 15M30 11h7M16 12h8', 3.4);
      },
      wasser: c => {
        for (const y of [14, 25, 36]) st(c, `M3 ${y}c5-6 9-6 14 0s9 6 14 0 9-6 14 0`, 5);
      },
      hantel: c => {
        st(c, 'M3 24H45', 4);
        fl(c, 'M8 11h6v26H8zM34 11h6v26h-6zM16 16h4.500v16H16zM27.500 16H32v16h-4.500z');
      },
      kugel: c => fl(c, 'M16 18C13 2 35 2 32 18C41 24 38 40 32 44H16C10 40 7 24 16 18zM20 16H28C29 8 19 8 20 16z'),
      hand: c => {
        c.beginPath();
        c.arc(24, 35, 4.6, 0, 7);
        c.fill();
        st(c, 'M16 43L18 32 24 28 30 32 32 43M24 28L24 17 21 4M24 17L28 4', 5);
        st(c, 'M8 46H40', 3);
      },
      flamme: c => fl(c, 'M25 2c3 9 14 14 14 27a15 15 0 0 1-30 0c0-7 4-10 6-15 2 3 3 5 4 6 4-5 6-10 6-18z'),
      herz: c => fl(c, 'M24 42C4 28 3 16 9 11 14 6 21 8 24 14 27 8 34 6 39 11 45 16 44 28 24 42z'),
      berg: c => fl(c, 'M1 42L17 12 25 25 30 18 47 42z'),
      krone: c => fl(c, 'M5 40V14L15 24 24 8 33 24 43 14V40z'),
    };
  const art = g =>
    g.k == 'end'
      ? { run: 'laufen', bike: 'rad', swim: 'wasser' }[g.sport] || 'laufen'
      : g.k == 'lift'
        ? 'hantel'
        : g.k == 'mus'
          ? 'kugel'
          : g.k == 'bw'
            ? 'herz'
            : g.k == 'hab'
              ? { Laufen: 'laufen', Radfahren: 'rad', Schwimmen: 'wasser', Krafttraining: 'hantel' }[g.sport] || 'flamme'
              : /lauf|marathon|ultra|meter|km/i.test(g.name || '')
                ? 'laufen'
                : /gipfel|berg|everest|alpen/i.test(g.name || '')
                  ? 'berg'
                  : /kg|club|liegest/i.test((g.name || '') + (g.unit || ''))
                    ? 'hantel'
                    : 'hand';
  const pkt = {};
  function punkte(n) {
    if (pkt[n]) return pkt[n];
    const m = document.createElement('canvas');
    m.width = m.height = S1;
    const x = m.getContext('2d', { willReadFrequently: true });
    x.translate(42, 40);
    x.scale(5.75, 5.75);
    x.fillStyle = x.strokeStyle = '#fff';
    x.lineCap = x.lineJoin = 'round';
    FM[n](x);
    const d = x.getImageData(0, 0, S1, S1).data,
      p = [],
      r = rnd1(77);
    let q = 0;
    while (p.length < 1600 && q++ < 2e5) {
      const a = (r() * S1) | 0,
        b = (r() * S1) | 0;
      if (d[(b * S1 + a) * 4 + 3] > 128) p.push([a, b]);
    }
    return (pkt[n] = p);
  }
  const glut = (c, x, y, r, col, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col + '00');
    c.globalAlpha = a;
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.globalAlpha = 1;
  };
  const SZ = {
    auf() {
      const pk = [
          [0, 330],
          [50, 300],
          [84, 308],
          [128, 252],
          [160, 262],
          [196, 196],
          [222, 206],
          [262, 128],
          [284, 140],
          [318, 62],
        ],
        r = rnd1(8),
        sn = [...Array(80)].map(() => [r() * S1, r() * S1, 0.5 + r()]),
        fu = [],
        R = rot(),
        RR = /^#[0-9a-f]{6}$/i.test(R) ? rgb(R) : [255, 46, 99];
      let ge = 0;
      const pos = p => {
        const k = cl(p) * (pk.length - 1),
          i = Math.min(pk.length - 2, Math.floor(k)),
          f = k - i;
        return [mix(pk[i][0], pk[i + 1][0], f), mix(pk[i][1], pk[i + 1][1], f)];
      };
      return (c, o) => {
        const p = o.p,
          H = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], p)))})`,
          g = c.createLinearGradient(0, 0, 0, S1);
        g.addColorStop(0, H([6, 8, 16], RR));
        g.addColorStop(1, H([18, 22, 34], [255, 190, 120]));
        c.fillStyle = g;
        c.fillRect(0, 0, S1, S1);
        const [x, y] = pos(p),
          z = mix(2, 1.05, io(p));
        if (o.fin >= 0)
          for (let i = 0; i < 18; i++) {
            c.save();
            c.translate(250, 110);
            c.rotate((i * PI) / 9 + o.t * 0.12);
            c.fillStyle = '#fff5';
            c.globalAlpha = ez(o.fin);
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(-18, -420);
            c.lineTo(18, -420);
            c.fill();
            c.restore();
          }
        c.save();
        c.translate(180, 200);
        c.scale(z, z);
        c.translate(-mix(x, 190, p * 0.7), -mix(y, 190, p * 0.7));
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(250, mix(330, 96, p), 34, 0, 7);
        c.globalAlpha = cl(p * 1.4 - 0.2);
        c.fill();
        c.globalAlpha = 1;
        c.fillStyle = H(
          [26, 30, 44],
          RR.map(v => v * 0.74),
        );
        c.beginPath();
        c.moveTo(-200, 500);
        [
          [-200, 300],
          [-60, 210],
          [30, 250],
          [110, 170],
          [190, 230],
          [300, 150],
          [420, 240],
          [600, 190],
          [600, 500],
        ].forEach(v => c.lineTo(...v));
        c.fill();
        c.fillStyle = BL;
        c.beginPath();
        c.moveTo(-300, 600);
        c.lineTo(-300, 350);
        pk.forEach(v => c.lineTo(...v));
        c.lineTo(350, 120);
        c.lineTo(420, 190);
        c.lineTo(700, 360);
        c.lineTo(700, 600);
        c.fill();
        c.strokeStyle = R;
        c.lineWidth = 2.4;
        c.lineJoin = 'round';
        c.beginPath();
        for (let i = 0; i <= 40; i++) {
          const v = pos((p * i) / 40);
          i ? c.lineTo(...v) : c.moveTo(...v);
        }
        c.stroke();
        c.fillStyle = WH;
        c.beginPath();
        [
          [318, 62],
          [303, 86],
          [313, 82],
          [321, 92],
          [328, 76],
          [334, 88],
        ].forEach((v, i) => (i ? c.lineTo(...v) : c.moveTo(...v)));
        c.fill();
        if (o.fin >= 0) {
          const k = bk(o.fin / 0.5);
          c.fillStyle = WH;
          c.fillRect(326, 62 - 44 * k, 2.4, 44 * k);
          c.fillStyle = BL;
          c.beginPath();
          for (let i = 0; i <= 8; i++) c.lineTo(328 + i * 4 * k, 62 - 44 * k + Math.sin(o.t * 7 - i * 0.8) * 2.4);
          for (let i = 8; i >= 0; i--) c.lineTo(328 + i * 4 * k, 62 - 24 * k + Math.sin(o.t * 7 - i * 0.8) * 2.4);
          c.fill();
        } else glut(c, x + 4, y - 20, 46, GO, 0.35 * (1 - p));
        lauf(c, x, y - 5, 0.5, o.mv > 0.0006 ? o.t * 11 : 0.7);
        c.restore();
        c.strokeStyle = '#dfe6f5';
        c.lineWidth = 1.3;
        const s = 1 - p;
        for (const q of sn) {
          const a = ((q[0] + o.t * 260 * q[2] * s + o.t * 8) % (S1 + 40)) - 20,
            b = (q[1] + o.t * 150 * q[2] * s + o.t * 14 * q[2]) % S1;
          c.globalAlpha = 0.15 + 0.6 * s;
          c.beginPath();
          c.moveTo(a, b);
          c.lineTo(a - 14 * s - 1, b - 8 * s - 1);
          c.stroke();
        }
        c.globalAlpha = 1;
        if (o.fin >= 0 && !ge) {
          ge = 1;
          for (let i = 0; i < 90; i++) {
            const a = Math.random() * 2 * PI,
              v = 70 + Math.random() * 250;
            fu.push([230, 75, Math.cos(a) * v, Math.sin(a) * v, 0, [WH, BL, GO][i % 3]]);
          }
        }
        if (o.fin < 0) ge = 0;
        for (let i = fu.length; i--;) {
          const q = fu[i];
          q[4] += o.dt;
          if (q[4] > 1.6) {
            fu.splice(i, 1);
            continue;
          }
          q[3] += 170 * o.dt;
          q[0] += q[2] * o.dt;
          q[1] += q[3] * o.dt;
          c.globalAlpha = 1 - q[4] / 1.6;
          c.fillStyle = q[5];
          c.fillRect(q[0], q[1], 5, 5);
        }
        c.globalAlpha = 1;
      };
    },
    schwarm(o0) {
      const N = o0.n,
        R = rot(),
        z = [art(o0.g), 'berg', 'krone'].map(punkte),
        q = [...Array(N)].map((_, i) => ({ x: Math.random() * S1, y: Math.random() * S1, u: 0, v: 0, i, k: (i * 0.618) % 1 }));
      let f = -1,
        st0 = 0;
      return (c, o) => {
        c.fillStyle = '#08090a';
        c.fillRect(0, 0, S1, S1);
        const bu = v => {
          for (const p of q) {
            const x = p.x - 180,
              y = p.y - 180,
              l = Math.hypot(x, y) || 1;
            p.u += (x / l) * v * (0.6 + Math.random());
            p.v += (y / l) * v * (0.6 + Math.random());
          }
        };
        if (o.fin >= 0 && f < 0) {
          f = 1;
          bu(560);
        }
        if (o.fin < 0) f = -1;
        const s1 = o.p < 0.5 ? 0 : o.p < 0.97 ? 1 : 2;
        if (s1 != st0) {
          st0 = s1;
          bu(150);
        }
        const Z = z[s1],
          D = 0.955 ** (o.dt * 60);
        for (const p of q) {
          const an = p.k < 0.08 + o.p * 1.1;
          if (an) {
            const t = Z[p.i % Z.length],
              s = o.fin >= 0 ? 16 : 11;
            p.u += (t[0] - p.x) * s * o.dt;
            p.v += (t[1] - p.y) * s * o.dt;
          } else {
            const a = Math.sin(p.x * 0.013 + o.t * 0.5) + Math.cos(p.y * 0.017 - o.t * 0.4 + p.k * 2);
            p.u += Math.cos(a * 3) * 130 * o.dt;
            p.v += Math.sin(a * 3) * 130 * o.dt;
            if (p.x < 0 || p.x > S1) p.u *= -1;
            if (p.y < 0 || p.y > S1) p.v *= -1;
            p.x = cl(p.x, 0, S1);
            p.y = cl(p.y, 0, S1);
          }
          if (o.m) {
            const x = p.x - o.m[0],
              y = p.y - o.m[1],
              l = x * x + y * y;
            if (l < 3200) {
              const s = (3200 - l) * 0.022 * o.dt;
              p.u += x * s;
              p.v += y * s;
            }
          }
          p.u *= D;
          p.v *= D;
          p.x += p.u * o.dt;
          p.y += p.v * o.dt;
          c.fillStyle = o.fin >= 0 && p.i % 3 ? GO : p.i % 4 ? WH : R;
          const w = an ? 2.5 : 1.5;
          c.globalAlpha = an ? 0.95 : 0.45;
          c.fillRect(p.x, p.y, w, w);
        }
        c.globalAlpha = 1;
      };
    },
  };
  const welt = g =>
    SZ[g.w]
      ? g.w
      : g.k == 'end' ||
          (g.k == 'own' && /lauf|marathon|ultra|gipfel|berg|everest|alpen|höhen/i.test((g.name || '') + (g.unit || '')))
        ? 'auf'
        : 'schwarm';
  let L = [],
    raf = 0,
    la = 0;
  const mem = new Map();
  const step = (s, dt) => {
    const w = Math.round(s.c.clientWidth * Math.min(2, devicePixelRatio || 1));
    if (!w) return;
    if (s.c.width != w) s.c.width = s.c.height = w;
    s.t += dt;
    const al = s.p,
      d = s.z - s.p;
    s.p = Math.abs(d) < 0.002 ? s.z : s.p + Math.sign(d) * Math.min(Math.abs(d), Math.max(0.06, Math.abs(d) * 1.8) * dt);
    if (s.z >= 1 && s.p > 0.99) {
      s.p = 1;
      s.fin = s.fin < 0 ? 0 : s.fin + dt;
    } else s.fin = -1;
    const x = s.x;
    x.setTransform(w / S1, 0, 0, w / S1, 0, 0);
    x.save();
    s.f(x, { p: s.p, t: s.t, dt, fin: s.fin, m: s.m, mv: Math.abs(s.p - al) });
    x.restore();
    mem.set(s.key, s.p);
    const e = s.c.parentElement.querySelector('[data-zp]');
    if (e) {
      const v = Math.round(s.p * 100) + ' %';
      if (e.textContent != v) e.textContent = v;
    }
  };
  const run = n => {
    raf = 0;
    const dt = Math.max(0, Math.min(0.05, (n - la) / 1e3 || 0.016));
    la = n;
    L = L.filter(s => s.c.isConnected);
    if (!L.length) return;
    if (!document.hidden) for (const s of L) if (s.vis) step(s, dt);
    raf = requestAnimationFrame(run);
  };
  const io1 = new IntersectionObserver(
    e =>
      e.forEach(x => {
        const s = L.find(q => q.c == x.target);
        if (s) s.vis = x.isIntersecting;
      }),
    { rootMargin: '80px' },
  );
  function init() {
    for (const c of document.querySelectorAll('canvas.zw:not([data-on])')) {
      const g = S.goals.find(x => x.id == c.dataset.g);
      if (!g) continue;
      c.dataset.on = 1;
      const w = welt(g),
        n = c.dataset.n == '1' ? 1600 : 750,
        key = c.dataset.c + g.id + w,
        z = cl(prog(g)),
        v = c.dataset.v != null && !mem.has(key) ? +c.dataset.v : c.dataset.c == 'h' && mem.has(key) ? mem.get(key) : 0,
        s = { c, x: c.getContext('2d'), f: SZ[w]({ g, n }), z, p: v, t: 3, fin: -1, vis: true, m: null, key };
      L.push(s);
      if (calm()) {
        s.p = z;
        s.fin = z >= 1 ? 5 : -1;
        for (let i = 0; i < 150; i++) step(s, 0.03);
        L.pop();
        continue;
      }
      io1.observe(c);
      const xy = e => {
        const r = c.getBoundingClientRect();
        s.m = [((e.clientX - r.left) / r.width) * S1, ((e.clientY - r.top) / r.height) * S1];
      };
      c.addEventListener('pointermove', xy);
      for (const k of ['pointerleave', 'pointerup', 'pointercancel']) c.addEventListener(k, () => (s.m = null));
      if (c.dataset.n == '1')
        c.addEventListener('click', () => {
          s.p = 0;
          s.fin = -1;
        });
    }
    if (L.length && !raf) {
      la = performance.now();
      raf = requestAnimationFrame(run);
    }
  }
  return {
    init,
    welt,
    get L() {
      return L;
    },
    step,
    art,
    html: (g, ctx, n, v) =>
      `<canvas class="zw" data-g="${esc(g.id)}" data-c="${ctx}" data-n="${n}" ${v != null ? `data-v="${v}"` : ''} role="img" aria-label="${esc(gname(g))}: ${Math.round(prog(g) * 100)} Prozent geschafft"></canvas>`,
  };
})();
const zwK = (g, ctx, v) =>
  `<div class="zwk">${Welten.html(g, ctx, 0, v)}<b data-zp>${Math.round(prog(g) * 100)} %</b><button data-sh="gview" data-id="${esc(g.id)}" aria-label="${esc(gname(g))} öffnen"><span>${esc(gname(g))}</span><small>${esc(real(g))}</small></button></div>`;
const draw2 = draw;
draw = () => {
  draw2();
  Welten.init();
};
const opn2 = openS;
openS = (k, d) => {
  const r = opn2(k, d);
  Welten.init();
  return r;
};
// Startseite: Ziele als Welten zum Wischen
const ho6 = V.home;
V.home = () => {
  const h = ho6(),
    gs = gsort();
  if (!gs.length) return h;
  const t = lanes(gs);
  return h
    .replace(
      t,
      `<div class="zwr">${gs
        .slice(0, 8)
        .map(g => zwK(g, 'h'))
        .join('')}</div>`,
    )
    .replace(
      `<div>${gs
        .slice(0, ext.gall ? 99 : 3)
        .map(lane)
        .join(
          '',
        )}${gs.length > 3 && !ext.gall ? `<button class="txt" data-act="gall">Alle ${gs.length} Ziele zeigen</button>` : ''}</div>`,
      gs.length > 8 ? `<button class="txt" data-go="ich">Alle ${gs.length} Ziele zeigen</button>` : '',
    );
};
// Ziel ansehen: große Szene, Antippen spielt sie noch einmal
const gvi0 = SH.gview;
SH.gview = d => {
  const g = S.goals.find(x => x.id == d.id),
    h = gvi0(d);
  if (!g) return h;
  const w = Welten.welt(g);
  return h.replace(
    /<b class="big"[^>]*>[\s\S]*?<\/b>/,
    `<div class="zwk zgr">${Welten.html(g, 'g', 1)}<b data-zp>${Math.round(prog(g) * 100)} %</b></div><div class="tog">${[
      ['auf', 'Aufstieg'],
      ['schwarm', 'Schwarm'],
    ]
      .map(x => `<button data-act="gwelt" data-id="${esc(g.id)}" data-v="${x[0]}" aria-pressed="${w == x[0]}">${x[1]}</button>`)
      .join('')}</div>`,
  );
};
// Nach dem Training: nur Ziele, die sich dadurch bewegt haben
function zwVor(g, w) {
  const a = W;
  W = W.filter(x => x != w);
  bump();
  let p = 0;
  try {
    p = prog(g);
  } finally {
    W = a;
    bump();
  }
  return p;
}
const fer0 = V.fertig;
V.fertig = () => {
  const h = fer0(),
    w = W.find(x => x.id == ext.res);
  if (!w) return h;
  const l = S.goals
    .map(g => [g, zwVor(g, w), prog(g)])
    .filter(x => x[2] - x[1] > 0.004)
    .sort((a, b) => (b[2] >= 1) - (a[2] >= 1) || b[2] - b[1] - a[2] + a[1])
    .slice(0, 4);
  if (!l.length) return h;
  const i = h.indexOf('<section class="card"><div class="nums">');
  return i < 0
    ? h
    : h.slice(0, i) +
        `<section class="gls"><h2>${l[0][2] >= 1 ? 'Ziel erreicht' : 'Dein Ziel kommt näher'}</h2><div class="zwr">${l.map(x => zwK(x[0], 'f' + w.id, x[1].toFixed(3))).join('')}</div></section>` +
        h.slice(i);
};
A.gwelt = b => {
  S.goals = S.goals.map(g => (g.id == b.dataset.id ? { ...g, w: b.dataset.v } : g));
  if (!saveS()) return;
  same();
  openS('gview', { id: b.dataset.id });
};
