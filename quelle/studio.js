// Athletes Place: Studio. Fotos und Videos aufnehmen und bearbeiten, alles auf dem Gerät
Object.assign(P, {
  stift: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  undo: 'M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12',
  redo: 'M15 7l5 5-5 5M20 12H10a6 6 0 0 0 0 12',
  crop: 'M6 2v16h16M2 6h16v16',
  look: 'M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18',
  regler: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  fx: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
  txt: 'M5 5h14M12 5v14M9 19h6',
  smile: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 14c2 3 6 3 8 0M9 9h.1M15 9h.1',
  rahmen: 'M3 3h18v18H3zM7 7h10v10H7z',
  schere: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6M8 8l12 11M8 16L20 5',
  ton: 'M4 9v6h4l5 4V5L8 9zM17 9c1.500 2 1.500 4 0 6',
  play: 'M7 4l13 8-13 8z',
  pause: 'M8 4v16M16 4v16',
  video: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
});
const Studio = (() => {
  const FS = `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D T;uniform mat3 M,B;uniform vec2 S,O;uniform float br,co,sa,wa,sh,hi,vi,gr,sp,fa,bw,tm,fit,tt,fx,fs;uniform vec3 tl,th;
float rn(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+tt*3.1)*43758.5453);}
bool aus(vec2 u){return u.x<0.||u.y<0.||u.x>1.||u.y>1.;}
vec3 g(vec2 p){vec2 u=(M*vec3(p,1.)).xy;if(aus(u)){if(fit<.5)return vec3(0.);vec2 v=(B*vec3(p,1.)).xy,d=vec2(.022,.022);vec3 c=vec3(0.);for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)c+=textureLod(T,clamp(v+d*vec2(i,j),0.,1.),5.).rgb;return c/25.*.45;}return texture(T,u).rgb;}
void main(){vec2 p=q;if(fx==2.){float b=floor(p.y/O.y*22.);if(rn(vec2(b,floor(tt*9.)))>1.-.3*fs)p.x+=(rn(vec2(b,3.))-.5)*O.x*.16*fs;}if(fx==4.)p.x=O.x*.5+abs(p.x-O.x*.5);if(fx==5.)p=O*.5+(p-O*.5)*(1.-.10*fs*pow(.5+.5*cos(tt*12.566),6.));
vec3 c;if(fx==1.||fx==2.){float d=O.x*(fx==1.?.006:.014)*fs;c=vec3(g(p+vec2(d,0.)).r,g(p).g,g(p-vec2(d,0.)).b);}else if(fx==3.){c=vec3(0.);for(int i=0;i<10;i++)c+=g(O*.5+(p-O*.5)*(1.-float(i)*.014*fs));c/=10.;}else c=g(p);
if(sp>0.){float e=O.x/900.;c+=(c*4.-g(p+vec2(e,0.))-g(p-vec2(e,0.))-g(p+vec2(0.,e))-g(p-vec2(0.,e)))*sp*.55;}
c=max(c,0.)*exp2(br);c*=vec3(1.+wa*.2,1.+wa*.02,1.-wa*.2);float l=dot(c,vec3(.299,.587,.114));c+=sh*.4*pow(1.-clamp(l,0.,1.),3.)*(c+.12);c-=hi*-.35*pow(clamp(l,0.,1.),3.)*c;c=(c-.5)*(1.+co)+.5;l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.+sa);c=mix(c,vec3(l),bw);float k=clamp(l,0.,1.);c=mix(c,k<.5?mix(tl,th,k*2.):mix(th,vec3(1.),(k-.5)*1.7),tm);c=c*(1.-fa*.22)+fa*.13;
if(fx==1.){c*=1.-.16*fs*step(.5,fract(p.y/O.y*220.));c+=(rn(vec2(floor(p.y/O.y*400.),1.))-.5)*.10*fs;}
vec2 v=(q/O-.5)*vec2(1.,1.1);c*=1.-vi*1.5*smoothstep(.12,.78,dot(v,v)*1.9);c+=(rn(floor(q/O.x*620.))-.5)*gr*.42;o=vec4(clamp(c,0.,1.),1.);}`;
  const VS = `#version 300 es
in vec2 a;uniform vec2 O;out vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5)*O;gl_Position=vec4(a,0.,1.);}`;
  const ADJ = [
    ['br', 'Helligkeit', -1, 1],
    ['co', 'Kontrast', -0.6, 0.8],
    ['sa', 'Farbe', -1, 1],
    ['wa', 'Wärme', -1, 1],
    ['sh', 'Schatten', -1, 1],
    ['hi', 'Lichter', -1, 1],
    ['sp', 'Schärfe', 0, 1],
    ['fa', 'Matt', 0, 1],
    ['vi', 'Rand dunkel', 0, 1],
    ['gr', 'Korn', 0, 1],
  ];
  const LK = [
    ['', 'Original', {}],
    ['sw', 'Schwarz-Weiß', { bw: 1, co: 0.25, gr: 0.25 }],
    ['dunkel', 'Dunkel', { br: -0.35, co: 0.28, sa: -0.4, vi: 0.4, gr: 0.2 }],
    ['pink', 'Pink', { tm: 1, co: 0.2, tl: [0.07, 0.03, 0.06], th: [1, 0.18, 0.39] }],
    ['beton', 'Beton', { sa: -0.72, co: 0.22, fa: 0.25, gr: 0.3 }],
    ['flut', 'Flutlicht', { br: 0.18, co: 0.35, wa: -0.35, sa: -0.2, vi: 0.35 }],
    ['gold', 'Goldene Stunde', { wa: 0.6, sa: 0.15, sh: 0.2, fa: 0.15 }],
    ['kalt', 'Kalt', { wa: -0.6, sa: -0.25, co: 0.15 }],
    ['film', 'Film', { fa: 0.55, sa: -0.15, wa: 0.18, gr: 0.4 }],
    ['nacht', 'Nacht', { br: -0.25, wa: -0.5, co: 0.35, vi: 0.6 }],
    ['pop', 'Knallig', { sa: 0.55, co: 0.2, sp: 0.25 }],
    ['noir', 'Noir', { bw: 1, co: 0.6, br: -0.15, vi: 0.55, gr: 0.45 }],
    ['blau', 'Kobalt', { tm: 1, co: 0.2, tl: [0.02, 0.04, 0.12], th: [0.24, 0.5, 1] }],
    ['saeure', 'Säure', { tm: 0.85, co: 0.3, tl: [0.03, 0.05, 0.02], th: [0.72, 1, 0.1] }],
  ];
  const FX = [
      [0, 'Keiner'],
      [1, 'VHS'],
      [2, 'Störung'],
      [3, 'Zoom-Zug'],
      [4, 'Spiegel'],
      [5, 'Pulsieren'],
    ],
    RT = [
      ['orig', 'Original'],
      ['0.5625', '9:16'],
      ['0.8', '4:5'],
      ['1', '1:1'],
      ['1.7778', '16:9'],
      ['0.6667', '2:3'],
    ],
    COL = ['#f3f3ee', '#0a0b0b', '#ff2e63', '#ffd23c', '#c8ff1f', '#39b8f0', '#ff8a3c', '#b58cff'],
    FO = [
      ['Anton', 'Plakat'],
      ['Archivo', 'Klar'],
      ['Pirata One', 'Gotik'],
      ['Georgia', 'Magazin'],
      ['Courier New', 'Schreibmaschine'],
    ],
    STY = [
      ['', 'Pur'],
      ['box', 'Kasten'],
      ['rand', 'Umriss'],
      ['schein', 'Leuchten'],
    ],
    SPR = [
      'NEUER PR',
      'GESCHAFFT',
      'LEG DAY',
      'RUHETAG',
      'EINER GEHT NOCH',
      'OHNE AUSREDE',
      'TAG 1',
      'VORHER',
      'NACHHER',
      'GAME DAY',
    ],
    EMO = ['🔥', '💪', '🏆', '⚡', '🥇', '👊', '😤', '🎯', '💦', '🖤', '🏃', '🏋️', '🚴', '🏊', '⚽', '🥊'];
  const el = document.createElement('dialog');
  el.id = 'studio';
  el.setAttribute('aria-label', 'Foto und Video bearbeiten');
  document.body.append(el);
  let src = null,
    vid = null,
    D = null,
    HI = [],
    HP = 0,
    tab = '',
    sel = -1,
    fin = null,
    raf = 0,
    GL = null,
    gc = null,
    run = false,
    cur = 0,
    ac = null,
    nodes = new Map(),
    vorher = false,
    brush = { c: '#ff2e63', w: 0.012, m: 'stift' },
    exp = false,
    mus = null,
    dirty = true;
  const D0 = () => ({
    rot: 0,
    fl: 0,
    an: 0,
    ra: 'orig',
    zo: 1,
    px: 0,
    py: 0,
    fit: 0,
    lk: '',
    ls: 1,
    ad: {},
    fx: 0,
    fs: 0.7,
    it: [],
    st: [],
    fr: '',
    seg: null,
    sp: 1,
    vo: 1,
    mv: 0.8,
    fi: 0,
  });
  const cp = o => JSON.parse(JSON.stringify(o)),
    push = () => {
      HI = HI.slice(0, HP + 1);
      HI.push(cp(D));
      if (HI.length > 60) HI.shift();
      HP = HI.length - 1;
      knopf();
      dirty = true;
    },
    knopf = () => {
      const u = el.querySelector('[data-q=undo]'),
        r = el.querySelector('[data-q=redo]');
      if (u) u.disabled = HP < 1;
      if (r) r.disabled = HP >= HI.length - 1;
    };
  const q$ = s => el.querySelector(s),
    sw = () => (vid ? vid.videoWidth || 16 : src.width),
    shh = () => (vid ? vid.videoHeight || 9 : src.height);
  function dim(max) {
    const o = D.rot % 2,
      a = (o ? shh() : sw()) / (o ? sw() : shh()),
      r = D.ra == 'orig' ? a : +D.ra,
      big = Math.min(max, vid ? 1280 : Math.max(900, Math.max(sw(), shh())));
    let w = r >= 1 ? big : big * r,
      h = r >= 1 ? big / r : big;
    return [Math.max(2, Math.round(w / 2) * 2), Math.max(2, Math.round(h / 2) * 2)];
  }
  // ---------- Bildkern auf der Grafikkarte
  function gl() {
    if (GL) return GL;
    gc = document.createElement('canvas');
    const g = gc.getContext('webgl2', { preserveDrawingBuffer: true, premultipliedAlpha: false });
    if (!g) return null;
    const mk = (t, s) => {
        const x = g.createShader(t);
        g.shaderSource(x, s);
        g.compileShader(x);
        if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x));
        return x;
      },
      p = g.createProgram();
    g.attachShader(p, mk(g.VERTEX_SHADER, VS));
    g.attachShader(p, mk(g.FRAGMENT_SHADER, FS));
    g.linkProgram(p);
    g.useProgram(p);
    const b = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, b);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(p, 'a');
    g.enableVertexAttribArray(a);
    g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const t = g.createTexture();
    g.bindTexture(g.TEXTURE_2D, t);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
    const u = {};
    GL = { g, p, U: n => (u[n] ??= g.getUniformLocation(p, n)), src: null };
    return GL;
  }
  function geo(W, H, fit, zo, px, py) {
    const a = ((D.rot * 90 + D.an) * Math.PI) / 180,
      c = Math.cos(a),
      s = Math.sin(a),
      w = sw(),
      h = shh(),
      W1 = W * Math.abs(c) + H * Math.abs(s),
      H1 = W * Math.abs(s) + H * Math.abs(c),
      k = (fit ? Math.min(W1 / w, H1 / h) : Math.max(W1 / w, H1 / h)) * zo,
      mx = Math.max(0, (w - W1 / k) / 2),
      my = Math.max(0, (h - H1 / k) / 2),
      cx = w / 2 + (fit ? (px * w) / 2 : px * mx),
      cy = h / 2 + (fit ? (py * h) / 2 : py * my),
      f = D.fl ? -1 : 1;
    // Ausgabepunkt nach Bildpunkt: drehen, spiegeln, verschieben, auf 0..1 bringen
    const A00 = (f * c) / k / w,
      A01 = (f * s) / k / w,
      A10 = -s / k / h,
      A11 = c / k / h;
    return {
      m: [A00, A10, 0, A01, A11, 0, cx / w - (A00 * W) / 2 - (A01 * H) / 2, cy / h - (A10 * W) / 2 - (A11 * H) / 2, 1],
      k,
      mx,
      my,
      w,
      h,
    };
  }
  function par() {
    const p = {
      br: 0,
      co: 0,
      sa: 0,
      wa: 0,
      sh: 0,
      hi: 0,
      vi: 0,
      gr: 0,
      sp: 0,
      fa: 0,
      bw: 0,
      tm: 0,
      tl: [0, 0, 0],
      th: [1, 1, 1],
    };
    if (vorher) return p;
    const l = LK.find(x => x[0] == D.lk)?.[2] || {};
    for (const k in l) p[k] = Array.isArray(l[k]) ? l[k] : l[k] * D.ls;
    for (const k in D.ad) p[k] += D.ad[k];
    return p;
  }
  function bild(ctx, W, H, t, neu = true) {
    const G = gl();
    if (!G) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      const k = Math.max(W / sw(), H / shh());
      ctx.drawImage(vid || src, (W - sw() * k) / 2, (H - shh() * k) / 2, sw() * k, shh() * k);
      return;
    }
    const { g, U } = G;
    if (gc.width != W || gc.height != H) {
      gc.width = W;
      gc.height = H;
    }
    g.viewport(0, 0, W, H);
    const s = vid || src;
    if (neu || G.src != s)
      try {
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, s);
        g.generateMipmap(g.TEXTURE_2D);
        G.src = s;
      } catch (e) {}
    const z = geo(W, H, D.fit, D.zo, D.px, D.py),
      b = geo(W, H, 0, 1, 0, 0),
      p = par();
    g.uniformMatrix3fv(U('M'), false, z.m);
    g.uniformMatrix3fv(U('B'), false, b.m);
    g.uniform2f(U('O'), W, H);
    g.uniform2f(U('S'), z.w, z.h);
    for (const k in p) Array.isArray(p[k]) ? g.uniform3fv(U(k), p[k]) : g.uniform1f(U(k), p[k]);
    g.uniform1f(U('fit'), D.fit ? 1 : 0);
    g.uniform1f(U('tt'), t % 60);
    g.uniform1f(U('fx'), vorher ? 0 : D.fx);
    g.uniform1f(U('fs'), D.fs);
    g.drawArrays(g.TRIANGLES, 0, 3);
    ctx.drawImage(gc, 0, 0);
  }
  // ---------- Zeichnen, Text, Sticker, Rahmen
  let tmp = null,
    pix = null;
  function striche(ctx, W, H) {
    for (const m of ['pixel', 'rest']) {
      const l = D.st.filter(s => (s.m == 'pixel') == (m == 'pixel'));
      if (!l.length) continue;
      const zug = (c, s) => {
        c.beginPath();
        s.p.forEach((p, i) => (i ? c.lineTo(p[0] * W, p[1] * H) : c.moveTo(p[0] * W, p[1] * H)));
        if (s.p.length < 2) c.lineTo(s.p[0][0] * W + 0.1, s.p[0][1] * H);
        c.lineWidth = s.w * W;
        c.lineCap = c.lineJoin = 'round';
      };
      if (m == 'pixel') {
        tmp ??= document.createElement('canvas');
        pix ??= document.createElement('canvas');
        tmp.width = W;
        tmp.height = H;
        const n = 34;
        pix.width = n;
        pix.height = Math.round((n * H) / W);
        const p = pix.getContext('2d');
        p.drawImage(ctx.canvas, 0, 0, pix.width, pix.height);
        const c = tmp.getContext('2d');
        c.strokeStyle = '#000';
        for (const s of l) {
          zug(c, s);
          c.stroke();
        }
        c.globalCompositeOperation = 'source-in';
        c.imageSmoothingEnabled = false;
        c.drawImage(pix, 0, 0, W, H);
        c.globalCompositeOperation = 'source-over';
        ctx.drawImage(tmp, 0, 0);
      } else
        for (const s of l) {
          ctx.save();
          zug(ctx, s);
          ctx.strokeStyle = s.c;
          if (s.m == 'marker') ctx.globalAlpha = 0.45;
          if (s.m == 'neon') {
            ctx.shadowColor = s.c;
            ctx.shadowBlur = s.w * W * 2.2;
            ctx.stroke();
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = '#fff';
            ctx.lineWidth *= 0.38;
          }
          ctx.stroke();
          ctx.restore();
        }
    }
  }
  const LGP = new Path2D(LG),
    LPP = new Path2D(LP);
  function eins(ctx, o, W, H, mark1) {
    const m = Math.min(W, H),
      fs1 = o.s * m;
    ctx.save();
    ctx.translate(o.x * W, o.y * H);
    ctx.rotate(o.r || 0);
    let w, h;
    if (o.t == 'logo') {
      w = fs1 * 7;
      h = w * 0.069;
      const k = w / 10652;
      ctx.translate(-w / 2, -h / 2);
      ctx.scale(k, k);
      ctx.fillStyle = o.c;
      ctx.shadowColor = '#000a';
      ctx.shadowBlur = fs1 * 0.3;
      ctx.fill(LGP);
      ctx.fillStyle = '#ff2e63';
      ctx.fill(LPP);
      ctx.scale(1 / k, 1 / k);
      ctx.translate(w / 2, h / 2);
    } else if (o.t == 'werte') {
      const z = o.v,
        F = n => `400 ${n}px Anton,sans-serif`;
      let x = 0;
      ctx.textBaseline = 'alphabetic';
      const a = z.map(v => {
          ctx.font = F(fs1 * 1.3);
          const p = ctx.measureText(v[0]).width;
          ctx.font = `600 ${fs1 * 0.38}px Archivo,sans-serif`;
          return Math.max(p, ctx.measureText(v[1]).width);
        }),
        gap = fs1 * 0.6;
      w = a.reduce((p, c) => p + c, 0) + gap * (z.length - 1);
      h = fs1 * 2;
      x = -w / 2;
      ctx.shadowColor = '#000c';
      ctx.shadowBlur = fs1 * 0.35;
      z.forEach((v, i) => {
        ctx.fillStyle = o.c;
        ctx.font = F(fs1 * 1.3);
        ctx.fillText(v[0], x, fs1 * 0.35);
        ctx.font = `600 ${fs1 * 0.38}px Archivo,sans-serif`;
        ctx.fillText(v[1], x, fs1 * 0.85);
        x += a[i] + gap;
      });
    } else {
      const L = String(o.v || '')
        .split('\n')
        .slice(0, 8);
      ctx.font = `${o.f == 'Archivo' ? 800 : 400} ${fs1}px "${o.f}",sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lh = fs1 * 1.18;
      w = Math.max(fs1, ...L.map(t => ctx.measureText(t).width));
      h = lh * L.length;
      const hell = ['#0a0b0b'].includes(o.c) ? '#f3f3ee' : '#0a0b0b';
      L.forEach((t, i) => {
        const y = (i - (L.length - 1) / 2) * lh;
        if (o.y1 == 'box' && t) {
          const b = ctx.measureText(t).width;
          ctx.fillStyle = o.c;
          ctx.beginPath();
          ctx.roundRect
            ? ctx.roundRect(-b / 2 - fs1 * 0.25, y - lh / 2, b + fs1 * 0.5, lh + 1, fs1 * 0.12)
            : ctx.rect(-b / 2 - fs1 * 0.25, y - lh / 2, b + fs1 * 0.5, lh + 1);
          ctx.fill();
          ctx.fillStyle = hell;
        } else ctx.fillStyle = o.c;
        if (o.y1 == 'rand') {
          ctx.lineWidth = fs1 * 0.09;
          ctx.strokeStyle = o.c;
          ctx.lineJoin = 'round';
          ctx.strokeText(t, 0, y);
        } else {
          if (o.y1 == 'schein') {
            ctx.shadowColor = o.c;
            ctx.shadowBlur = fs1 * 0.5;
            ctx.fillText(t, 0, y);
          } else if (o.y1 != 'box' && o.t != 'emo') {
            ctx.shadowColor = '#0009';
            ctx.shadowBlur = fs1 * 0.18;
          }
          ctx.fillText(t, 0, y);
          ctx.shadowBlur = 0;
        }
      });
    }
    o.b = [w / m, h / m];
    if (mark1) {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ff2e63';
      ctx.lineWidth = Math.max(2, m * 0.005);
      ctx.setLineDash([m * 0.02, m * 0.015]);
      ctx.strokeRect(-w / 2 - m * 0.025, -h / 2 - m * 0.02, w + m * 0.05, h + m * 0.04);
    }
    ctx.restore();
  }
  function rahmen(ctx, W, H) {
    const m = Math.min(W, H);
    if (!D.fr) return;
    ctx.save();
    if (D.fr == 'weiss' || D.fr == 'schwarz' || D.fr == 'pink') {
      const b = m * (D.fr == 'pink' ? 0.02 : 0.045);
      ctx.strokeStyle = { weiss: '#f3f3ee', schwarz: '#0a0b0b', pink: '#ff2e63' }[D.fr];
      ctx.lineWidth = b * 2;
      ctx.strokeRect(0, 0, W, H);
    } else if (D.fr == 'polaroid') {
      ctx.fillStyle = '#f3f3ee';
      const b = m * 0.05;
      ctx.fillRect(0, 0, W, b);
      ctx.fillRect(0, 0, b, H);
      ctx.fillRect(W - b, 0, b, H);
      ctx.fillRect(0, H - b * 3.4, W, b * 3.4);
    } else if (D.fr == 'film') {
      ctx.fillStyle = '#0a0b0b';
      const b = m * 0.085;
      ctx.fillRect(0, 0, b, H);
      ctx.fillRect(W - b, 0, b, H);
      ctx.fillStyle = '#f3f3ee';
      for (let y = b * 0.3; y < H; y += b) for (const x of [b * 0.28, W - b * 0.72]) ctx.fillRect(x, y, b * 0.44, b * 0.5);
    } else if (D.fr == 'kino') {
      ctx.fillStyle = '#000';
      const h = H * 0.1;
      ctx.fillRect(0, 0, W, h);
      ctx.fillRect(0, H - h, W, h);
    }
    ctx.restore();
  }
  function alles(ctx, W, H, t, mark1, neu) {
    bild(ctx, W, H, t, neu);
    if (vorher) return;
    striche(ctx, W, H);
    rahmen(ctx, W, H);
    D.it.forEach((o, i) => {
      if ((vid && !exp && !(sel == i) && !sicht(o, t)) || (vid && exp && !sicht(o, t))) return;
      eins(ctx, o, W, H, mark1 && i == sel);
    });
  }
  const sicht = (o, t) => (o.von == null || t >= o.von - 0.02) && (o.bis == null || t <= o.bis + 0.02);
  // ---------- Video: Teile, Zeit, Ton
  const segs = () => D.seg || [],
    dauer = () => segs().reduce((a, s) => a + (s.b - s.a), 0),
    vorZeit = i =>
      segs()
        .slice(0, i)
        .reduce((a, s) => a + (s.b - s.a), 0),
    jetzt = () => (vid ? vorZeit(cur) + Math.max(0, vid.currentTime - (segs()[cur]?.a || 0)) : 0);
  const V = [];
  const wahl = i => {
    cur = Math.max(0, Math.min(segs().length - 1, i));
    const s = segs()[cur];
    if (!s) return;
    const n = V[s.f].v;
    if (vid && vid != n) vid.pause();
    vid = n;
    vid.playbackRate = D.sp;
  };
  const seek = (v, t) =>
    new Promise(r => {
      if (Math.abs(v.currentTime - t) < 0.015 && v.readyState > 1) return r();
      const f = () => {
          clearTimeout(z);
          v.removeEventListener('seeked', f);
          r();
        },
        z = setTimeout(f, 3000);
      v.addEventListener('seeked', f);
      v.currentTime = t;
    });
  async function spring(t) {
    let i = 0;
    while (i < segs().length - 1 && t >= vorZeit(i + 1)) i++;
    wahl(i);
    await seek(vid, Math.min(segs()[i].b - 0.02, segs()[i].a + t - vorZeit(i)));
    dirty = true;
  }
  function tonAn() {
    if (!vid && !V.length) return;
    try {
      ac ??= new (window.AudioContext || webkitAudioContext)();
      ac.resume();
      for (const x of [...V.map(v => v.v), ...(mus ? [mus] : [])])
        if (!nodes.has(x)) {
          const s = ac.createMediaElementSource(x),
            g = ac.createGain();
          s.connect(g);
          g.connect(ac.destination);
          nodes.set(x, g);
        }
      laut();
    } catch (e) {}
  }
  const laut = () => {
    for (const [x, g] of nodes) g.gain.value = x == mus ? D.mv : D.vo;
  };
  async function spiel(an = !run) {
    if (!vid || exp) return;
    run = an;
    if (run) {
      tonAn();
      if (jetzt() >= dauer() - 0.06) await spring(0);
      vid.playbackRate = D.sp;
      await vid.play().catch(() => {
        run = false;
      });
      if (mus) {
        mus.currentTime = (jetzt() / D.sp) % (mus.duration || 1);
        mus.play().catch(() => {});
      }
    } else {
      vid.pause();
      mus?.pause();
    }
    const b = q$('[data-q=play]');
    if (b) {
      b.innerHTML = ic(run ? 'pause' : 'play');
      b.setAttribute('aria-label', run ? 'Pause' : 'Abspielen');
    }
  }
  let wech = false;
  async function lauf() {
    raf = requestAnimationFrame(lauf);
    if (exp || !D) return;
    if (vid && run && !wech) {
      const s = segs()[cur];
      if (s && (vid.currentTime >= s.b - 0.03 || vid.ended)) {
        wech = true;
        if (cur < segs().length - 1) {
          vid.pause();
          wahl(cur + 1);
          await seek(vid, segs()[cur].a);
          if (run) vid.play().catch(() => {});
        } else {
          await spring(0);
          if (run) vid.play().catch(() => {});
          if (mus) mus.currentTime = 0;
        }
        wech = false;
      }
      dirty = true;
      const p = q$('#q-pos');
      if (p && document.activeElement != p) p.value = jetzt();
      uhr();
    }
    if (D.fx && !vid && [2, 5].includes(D.fx) && !matchMedia('(prefers-reduced-motion:reduce)').matches) dirty = true;
    if (dirty) {
      dirty = false;
      mal();
    }
  }
  const uhr = () => {
    const e = q$('#q-uhr');
    if (e) e.textContent = `${de(jetzt() / D.sp, 1)} von ${de(dauer() / D.sp, 1)} Sek.`;
  };
  function mal() {
    const c = q$('#q-c');
    if (!c || !c.isConnected) return;
    const b = q$('.qs').getBoundingClientRect(),
      [W, H] = dim(2000),
      k = Math.min(b.width / W, b.height / H),
      d = Math.min(2, devicePixelRatio || 1),
      w = Math.max(2, Math.round(W * k * d)),
      h = Math.max(2, Math.round(H * k * d));
    c.style.width = W * k + 'px';
    c.style.height = H * k + 'px';
    if (c.width != w || c.height != h) {
      c.width = w;
      c.height = h;
    }
    alles(c.getContext('2d'), w, h, vid ? jetzt() : D.fx ? performance.now() / 1e3 : 0, true, !!vid);
  }
  // ---------- Laden
  async function vload(f) {
    const v = document.createElement('video');
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.preload = 'auto';
    v.src = URL.createObjectURL(f);
    await new Promise((r, j) => {
      const t = setTimeout(() => j(Error('Dieses Video lässt sich hier nicht öffnen. Versuch es als MP4.')), 20000);
      v.onloadeddata = () => {
        clearTimeout(t);
        r();
      };
      v.onerror = () => {
        clearTimeout(t);
        j(Error('Dieses Video lässt sich hier nicht öffnen. Versuch es als MP4.'));
      };
      v.load();
    });
    if (!isFinite(v.duration)) {
      v.currentTime = 1e7;
      await new Promise(r => {
        v.ondurationchange = () => isFinite(v.duration) && r();
        setTimeout(r, 2500);
      });
      await seek(v, 0);
    }
    if (!v.videoWidth) throw Error('In dieser Datei ist kein Bild.');
    return { f, v, d: isFinite(v.duration) ? v.duration : 10 };
  }
  const istV = f => /^video\//.test(f.type) || /\.(mp4|mov|m4v|webm)$/i.test(f.name || '');
  async function auf(inp) {
    D = D0();
    HI = [];
    HP = 0;
    sel = -1;
    tab = '';
    run = false;
    cur = 0;
    mus = null;
    V.length = 0;
    src = vid = null;
    if (GL) GL.src = null;
    const l = Array.isArray(inp) ? inp : [inp];
    if (l[0] instanceof HTMLCanvasElement) src = l[0];
    else if (istV(l[0])) {
      D.seg = [];
      for (const f of l.filter(istV).slice(0, 6)) {
        const x = await vload(f);
        V.push(x);
        D.seg.push({ f: V.length - 1, a: 0, b: x.d });
      }
      wahl(0);
      tab = 'schnitt';
    } else {
      const b = await createImageBitmap(l[0], { imageOrientation: 'from-image' }).catch(() => {
          throw Error('Dieses Bild lässt sich nicht öffnen. Versuch ein JPG oder PNG.');
        }),
        k = Math.min(1, 2400 / Math.max(b.width, b.height));
      src = mkC(Math.round(b.width * k), Math.round(b.height * k));
      src.getContext('2d').drawImage(b, 0, 0, src.width, src.height);
      b.close?.();
    }
    tab ||= 'look';
    HI = [cp(D)];
  }
  function collage(l, art) {
    const n = l.length,
      W = 1440,
      H = 1800,
      c = mkC(W, H),
      x = c.getContext('2d'),
      g = 14,
      Z = {
        2: art
          ? [
              [0, 0, 1, 0.5],
              [0, 0.5, 1, 0.5],
            ]
          : [
              [0, 0, 0.5, 1],
              [0.5, 0, 0.5, 1],
            ],
        3: [
          [0, 0, 1, 0.56],
          [0, 0.56, 0.5, 0.44],
          [0.5, 0.56, 0.5, 0.44],
        ],
        4: [
          [0, 0, 0.5, 0.5],
          [0.5, 0, 0.5, 0.5],
          [0, 0.5, 0.5, 0.5],
          [0.5, 0.5, 0.5, 0.5],
        ],
        5: [
          [0, 0, 0.5, 0.5],
          [0.5, 0, 0.5, 0.5],
          [0, 0.5, 0.3333, 0.5],
          [0.3333, 0.5, 0.3334, 0.5],
          [0.6667, 0.5, 0.3333, 0.5],
        ],
        6: [0, 1, 2, 3, 4, 5].map(i => [(i % 2) / 2, Math.floor(i / 2) / 3, 0.5, 1 / 3]),
      }[Math.min(6, Math.max(2, n))];
    x.fillStyle = '#0a0b0b';
    x.fillRect(0, 0, W, H);
    Z.forEach((z, i) => {
      const b = l[i];
      if (!b) return;
      const w = z[2] * W - g,
        h = z[3] * H - g,
        X = z[0] * W + g / 2,
        Y = z[1] * H + g / 2,
        k = Math.max(w / b.width, h / b.height);
      x.save();
      x.beginPath();
      x.rect(X, Y, w, h);
      x.clip();
      x.drawImage(b, X + (w - b.width * k) / 2, Y + (h - b.height * k) * 0.4, b.width * k, b.height * k);
      x.restore();
    });
    return c;
  }
  // ---------- Bedienung
  const TB = () => [
    ...(vid
      ? [
          ['schnitt', 'schere', 'Schnitt'],
          ['ton', 'ton', 'Tempo und Ton'],
        ]
      : []),
    ['look', 'look', 'Look'],
    ['anp', 'regler', 'Anpassen'],
    ['zu', 'crop', 'Zuschnitt'],
    ['text', 'txt', 'Text'],
    ['stick', 'smile', 'Sticker'],
    ['mal', 'stift', 'Malen'],
    ['fx', 'fx', 'Effekt'],
    ['rahmen', 'rahmen', 'Rahmen'],
  ];
  const chips = (k, l, v) =>
      `<div class="seg">${l.map(x => `<button data-q="${k}" data-w="${esc(x[0])}" aria-pressed="${String(v) == String(x[0])}">${esc(x[1])}</button>`).join('')}</div>`,
    rg = (id, l, a, b, v, z = 0, st1 = 0.01) =>
      `<label class="qr" for="q-${id}"><span>${l}</span><input type="range" id="q-${id}" data-r="${id}" min="${a}" max="${b}" step="${st1}" value="${v}" data-z="${z}"></label>`,
    cols = (k, v) =>
      `<div class="qc">${COL.map(c => `<button data-q="${k}" data-w="${c}" style="background:${c}" aria-label="Farbe ${c}" aria-pressed="${v == c}"></button>`).join('')}</div>`;
  function letzte() {
    return [...W]
      .reverse()
      .filter(w => w.km || w.sec || w.ex?.length)
      .slice(0, 4)
      .map(w => {
        const v = [];
        if (w.km) {
          v.push([de(w.km, 2), 'km']);
          if (w.sec) v.push([hms(w.sec), 'Zeit'], [hms(w.sec / w.km), 'pro km']);
        } else if (w.ex?.length) {
          const b = w.ex.flatMap(e => e.sets.map(s => [num(s.kg), num(s.reps), e.id])).sort((a, c) => c[0] - a[0])[0];
          if (b?.[0]) v.push([de(b[0], 1) + ' kg', EX[b[2]] || 'Bestes Gewicht'], [String(b[1]), 'Wdh.']);
          v.push([de(vol(w) / 1000, 1) + ' t', 'bewegt']);
        } else v.push([String(Math.round(w.sec / 60)), 'Minuten']);
        return [w.title + ', ' + nice(w.date), v];
      });
  }
  const PN = {
    look: () =>
      `<div class="ql">${LK.map(l => `<button data-q="lk" data-w="${l[0]}" aria-pressed="${D.lk == l[0]}"><canvas data-lk="${l[0]}" width="96" height="120"></canvas>${l[1]}</button>`).join('')}</div>${D.lk ? rg('ls', 'Stärke', 0, 1.4, D.ls, 1) : ''}`,
    anp: () => `<div class="qg">${ADJ.map(a => rg('ad_' + a[0], a[1], a[2], a[3], D.ad[a[0]] || 0)).join('')}</div>`,
    zu: () =>
      chips('ra', RT, D.ra) +
      `<div class="row"><button data-q="rot">Drehen</button><button data-q="fl" aria-pressed="${!!D.fl}">Spiegeln</button><button data-q="fit" aria-pressed="${!!D.fit}">Ganz zeigen</button></div>${rg('an', 'Gerade rücken', -20, 20, D.an, 0, 0.1)}${rg('zo', 'Zoom', 1, 4, D.zo, 1)}<p class="mut">Mit einem Finger verschieben, mit zwei Fingern zoomen.</p>`,
    text: () => {
      const o = D.it[sel],
        t = o && !o.t;
      return `<div class="row"><button class="p" data-q="tneu">Text hinzufügen</button>${o ? '<button data-q="idup">Kopieren</button><button data-q="iweg">Löschen</button>' : ''}</div>${t ? `<label for="q-txt">Text<textarea id="q-txt" rows="2" maxlength="200">${esc(o.v)}</textarea></label>${chips('fo', FO, o.f)}${chips('sty', STY, o.y1 || '')}` : ''}${o ? iR(o) : '<p class="mut">Tippe auf einen Text im Bild, um ihn zu ändern.</p>'}`;
    },
    stick: () => {
      const o = D.it[sel];
      return `${o ? `<div class="row"><button data-q="idup">Kopieren</button><button data-q="iweg">Löschen</button></div>${iR(o)}` : ''}<b>Deine Werte</b><div class="seg">${
        letzte()
          .map((l, i) => `<button data-q="swert" data-w="${i}">${esc(short(l[0], 26))}</button>`)
          .join('') || '<span class="mut">Nach deinem ersten Training stehen hier deine Zahlen.</span>'
      }<button data-q="slogo">Logo</button></div><b>Sprüche</b><div class="seg">${SPR.map(s => `<button data-q="sspr" data-w="${s}">${s}</button>`).join('')}</div><div class="qe">${EMO.map(s => `<button data-q="semo" data-w="${s}">${s}</button>`).join('')}</div>`;
    },
    mal: () =>
      `${chips(
        'bm',
        [
          ['stift', 'Stift'],
          ['marker', 'Marker'],
          ['neon', 'Neon'],
          ['pixel', 'Verpixeln'],
        ],
        brush.m,
      )}${brush.m == 'pixel' ? `<p class="mut">Wisch über Gesichter, Kennzeichen oder Namen.${vid ? ' Der Bereich bleibt im Video an derselben Stelle.' : ''}</p>` : cols('bc', brush.c)}${rg('bw', 'Dicke', 0.004, 0.09, brush.w, 0.012, 0.001)}<div class="row"><button data-q="mzur" ${D.st.length ? '' : 'disabled'}>Letzten Strich weg</button><button data-q="mweg" ${D.st.length ? '' : 'disabled'}>Alles weg</button></div>`,
    fx: () => chips('fx', FX, D.fx) + (D.fx ? rg('fs', 'Stärke', 0.1, 1.5, D.fs, 0.7) : ''),
    rahmen: () =>
      chips(
        'fr',
        [
          ['', 'Keiner'],
          ['weiss', 'Weiß'],
          ['schwarz', 'Schwarz'],
          ['pink', 'Pink'],
          ['polaroid', 'Sofortbild'],
          ['film', 'Filmstreifen'],
          ['kino', 'Kino'],
        ],
        D.fr,
      ),
    schnitt: () => {
      const s = segs()[cur],
        L = V[s.f].d;
      return `${
        segs().length > 1
          ? `<div class="seg">${segs()
              .map(
                (x, i) =>
                  `<button data-q="seg" data-w="${i}" aria-pressed="${i == cur}">Teil ${i + 1}, ${de(x.b - x.a, 1)} Sek.</button>`,
              )
              .join('')}</div>`
          : ''
      }<div class="qt">${rg('ta', 'Anfang', 0, L, s.a, 0, 0.05)}${rg('tb', 'Ende', 0, L, s.b, L, 0.05)}</div><div class="row"><button data-q="teil">Hier teilen</button>${segs().length > 1 ? '<button data-q="tweg">Teil löschen</button><button data-q="tvor">Nach vorn</button>' : ''}<label class="kup" for="q-mehr">Clip dazu<input type="file" id="q-mehr" accept="video/*" multiple></label><button data-q="still">Standbild als Foto</button></div>`;
    },
    ton: () =>
      `<b>Tempo</b>${chips(
        'tempo',
        [
          [0.5, '0,5×'],
          [0.75, '0,75×'],
          [1, 'Normal'],
          [1.5, '1,5×'],
          [2, '2×'],
          [3, '3×'],
        ],
        D.sp,
      )}${rg('vo', 'Originalton', 0, 1.5, D.vo, 1)}<div class="row"><label class="kup" for="q-mus">${mus ? 'Andere Musik' : 'Eigene Musik'}<input type="file" id="q-mus" accept="audio/*"></label>${mus ? '<button data-q="musweg">Musik entfernen</button>' : ''}</div>${mus ? rg('mv', 'Musik', 0, 1.5, D.mv, 0.8) : ''}<p class="mut">Nimm nur Musik, die du verwenden darfst.</p>`,
  };
  const iR = o =>
    `${o.t == 'emo' ? '' : cols('ic', o.c)}${rg('is', 'Größe', 0.02, 0.6, o.s, 0.1, 0.002)}${rg('ir', 'Drehung', -180, 180, Math.round(((o.r || 0) * 180) / Math.PI), 0, 1)}${vid ? `<div class="row"><button data-q="ivon">Erst ab hier zeigen</button><button data-q="ibis">Nur bis hier zeigen</button>${o.von != null || o.bis != null ? '<button data-q="iimm">Immer zeigen</button>' : ''}</div>` : ''}`;
  function ui() {
    el.innerHTML = `<div class="qk"><button class="ico" data-q="zu0" aria-label="Schließen ohne zu speichern">${ic('x')}</button><span class="row"><button class="ico" data-q="undo" aria-label="Rückgängig">${ic('undo')}</button><button class="ico" data-q="redo" aria-label="Wiederholen">${ic('redo')}</button><button class="ico" id="q-vor" aria-label="Gedrückt halten für das Original">${ic('eye') || 'V'}</button></span><button class="p" data-q="fertig">Fertig</button></div><div class="qs"><canvas id="q-c" tabindex="0" role="img" aria-label="Vorschau"></canvas></div>${vid ? `<div class="qz"><button class="ico" data-q="play" aria-label="Abspielen">${ic('play')}</button><input type="range" id="q-pos" data-r="pos" aria-label="Stelle im Video" min="0" max="${dauer()}" step="0.03" value="0"><span id="q-uhr"></span></div>` : ''}<div class="qp" id="q-p"></div><div class="qn" role="tablist">${TB()
      .map(t => `<button role="tab" data-q="tab" data-w="${t[0]}" aria-selected="${tab == t[0]}">${ic(t[1])}${t[2]}</button>`)
      .join(
        '',
      )}</div><div class="qx" hidden><b>Dein Video wird gespeichert</b><progress max="1" value="0"></progress><p>Lass die App so lange offen.</p><button data-q="exab">Abbrechen</button></div>`;
    if (!P.eye) q$('#q-vor').innerHTML = '<b>Vorher</b>';
    panel();
    knopf();
    uhr();
    const v = q$('#q-vor');
    for (const e of ['pointerdown', 'pointerup', 'pointerleave', 'pointercancel'])
      v.addEventListener(e, () => {
        vorher = e == 'pointerdown';
        dirty = true;
      });
    gesten();
  }
  function panel() {
    const p = q$('#q-p');
    if (!p) return;
    const y = p.scrollTop,
      x = [...p.querySelectorAll('.seg,.ql')].map(e => e.scrollLeft);
    p.innerHTML = PN[tab]();
    p.scrollTop = y;
    [...p.querySelectorAll('.seg,.ql')].forEach((e, i) => (e.scrollLeft = x[i] || 0));
    el.querySelectorAll('[role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.w == tab));
    const ps = q$('#q-pos');
    if (ps) ps.max = dauer();
    if (tab == 'look') thumbs();
    dirty = true;
  }
  function thumbs() {
    const k = D.lk,
      s = D.ls,
      f = D.fx;
    D.ls = 1;
    D.fx = 0;
    const r0 = D.ra;
    D.ra = '0.8';
    let n = true;
    for (const c of el.querySelectorAll('[data-lk]')) {
      D.lk = c.dataset.lk;
      bild(c.getContext('2d'), 96, 120, 0, n);
      n = false;
    }
    D.lk = k;
    D.ls = s;
    D.fx = f;
    D.ra = r0;
  }
  const setz = () => {
    const o = D.it[sel];
    return o;
  };
  function neuI(o) {
    D.it.push({ x: 0.5, y: 0.5 + (D.it.length % 5) * 0.07 - 0.1, s: 0.1, r: 0, c: '#f3f3ee', ...o });
    sel = D.it.length - 1;
    push();
    panel();
  }
  function gesten() {
    const c = q$('#q-c'),
      pt = new Map();
    let st1 = null,
      zg = null,
      mv = 0;
    const xy = e => {
      const r = c.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    };
    const treff = ([x, y]) => {
      const W = c.width,
        H = c.height,
        m = Math.min(W, H);
      for (let i = D.it.length - 1; i >= 0; i--) {
        const o = D.it[i];
        if (vid && !sicht(o, jetzt()) && i != sel) continue;
        const dx = (x - o.x) * W,
          dy = (y - o.y) * H,
          a = -(o.r || 0),
          X = dx * Math.cos(a) - dy * Math.sin(a),
          Y = dx * Math.sin(a) + dy * Math.cos(a);
        if (Math.abs(X) < ((o.b?.[0] || 0.2) * m) / 2 + m * 0.04 && Math.abs(Y) < ((o.b?.[1] || 0.1) * m) / 2 + m * 0.04)
          return i;
      }
      return -1;
    };
    c.addEventListener('pointerdown', e => {
      if (exp) return;
      try {
        c.setPointerCapture(e.pointerId);
      } catch (z) {}
      pt.set(e.pointerId, xy(e));
      mv = 0;
      const p = xy(e);
      if (pt.size == 2) {
        zg && D.st.pop();
        zg = null;
        const [a, b] = [...pt.values()];
        st1 = {
          d: Math.hypot(a[0] - b[0], ((a[1] - b[1]) * c.height) / c.width),
          w: Math.atan2((b[1] - a[1]) * c.height, (b[0] - a[0]) * c.width),
          s: D.it[sel]?.s,
          r: D.it[sel]?.r || 0,
          z: D.zo,
        };
        return;
      }
      if (tab == 'mal') {
        zg = { m: brush.m, c: brush.c, w: brush.w, p: [p] };
        D.st.push(zg);
        dirty = true;
        return;
      }
      const i = treff(p);
      if (i != sel) {
        sel = i;
        if (i >= 0) {
          tab = D.it[i].t ? 'stick' : 'text';
        }
        panel();
      }
      dirty = true;
    });
    c.addEventListener('pointermove', e => {
      const o = pt.get(e.pointerId);
      if (!o) return;
      const n = xy(e);
      pt.set(e.pointerId, n);
      const dx = n[0] - o[0],
        dy = n[1] - o[1];
      mv += Math.abs(dx) + Math.abs(dy);
      if (pt.size == 2 && st1) {
        const [a, b] = [...pt.values()],
          d = Math.hypot(a[0] - b[0], ((a[1] - b[1]) * c.height) / c.width),
          w = Math.atan2((b[1] - a[1]) * c.height, (b[0] - a[0]) * c.width),
          t = D.it[sel];
        if (t) {
          t.s = Math.max(0.02, Math.min(0.8, (st1.s * d) / st1.d));
          let r = st1.r + w - st1.w;
          r = Math.atan2(Math.sin(r), Math.cos(r));
          t.r = Math.abs(r) < 0.05 ? 0 : r;
        } else D.zo = Math.max(1, Math.min(6, (st1.z * d) / st1.d));
      } else if (zg) {
        const l = zg.p.at(-1);
        if (Math.hypot(l[0] - n[0], l[1] - n[1]) > 0.003) zg.p.push(n.map(v => +v.toFixed(4)));
      } else if (D.it[sel]) {
        const t = D.it[sel];
        t.x = Math.max(0, Math.min(1, t.x + dx));
        t.y = Math.max(0, Math.min(1, t.y + dy));
      } else {
        const z = geo(c.width, c.height, D.fit, D.zo, 0, 0),
          a = ((D.rot * 90 + D.an) * Math.PI) / 180,
          X = (dx * c.width) / z.k,
          Y = (dy * c.height) / z.k,
          u = (X * Math.cos(a) + Y * Math.sin(a)) * (D.fl ? -1 : 1),
          v = -X * Math.sin(a) + Y * Math.cos(a),
          mx = D.fit ? z.w / 2 : z.mx,
          my = D.fit ? z.h / 2 : z.my;
        if (mx > 1) D.px = Math.max(-1, Math.min(1, D.px - u / mx));
        if (my > 1) D.py = Math.max(-1, Math.min(1, D.py - v / my));
      }
      dirty = true;
    });
    const up1 = e => {
      if (!pt.delete(e.pointerId)) return;
      if (!pt.size) {
        if (zg || mv > 0.004) {
          push();
          if (zg || D.it[sel]) panel();
        }
        zg = null;
        st1 = null;
      }
    };
    c.addEventListener('pointerup', up1);
    c.addEventListener('pointercancel', up1);
    c.addEventListener(
      'wheel',
      e => {
        e.preventDefault();
        const o = D.it[sel];
        if (o) o.s = Math.max(0.02, Math.min(0.8, o.s * (1 - e.deltaY / 900)));
        else D.zo = Math.max(1, Math.min(6, D.zo * (1 - e.deltaY / 900)));
        dirty = true;
      },
      { passive: false },
    );
    c.addEventListener('keydown', e => {
      const o = D.it[sel],
        d = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, -0.01], ArrowDown: [0, 0.01] }[e.key];
      if (o && d) {
        o.x += d[0];
        o.y += d[1];
        push();
        e.preventDefault();
      } else if (o && (e.key == 'Delete' || e.key == 'Backspace')) F.iweg();
    });
  }
  const F = {
    zu0(b) {
      if (HP > 0 && !b.dataset.s) {
        b.dataset.s = 1;
        say('Noch einmal tippen: Deine Änderungen gehen dann verloren.');
        setTimeout(() => delete b.dataset.s, 3500);
        return;
      }
      ende(null);
    },
    undo() {
      if (HP > 0) {
        HP--;
        her();
      }
    },
    redo() {
      if (HP < HI.length - 1) {
        HP++;
        her();
      }
    },
    tab(b) {
      tab = b.dataset.w;
      if (!['text', 'stick'].includes(tab)) sel = -1;
      panel();
    },
    play() {
      spiel();
    },
    lk(b) {
      D.lk = b.dataset.w;
      D.ls = 1;
      push();
      panel();
    },
    ra(b) {
      D.ra = b.dataset.w;
      D.px = D.py = 0;
      push();
      panel();
    },
    rot() {
      D.rot = (D.rot + 1) % 4;
      D.px = D.py = 0;
      push();
      panel();
    },
    fl() {
      D.fl = D.fl ? 0 : 1;
      push();
      panel();
    },
    fit() {
      D.fit = D.fit ? 0 : 1;
      D.px = D.py = 0;
      D.zo = 1;
      push();
      panel();
    },
    fx(b) {
      D.fx = +b.dataset.w;
      push();
      panel();
    },
    fr(b) {
      D.fr = b.dataset.w;
      push();
      panel();
    },
    tneu() {
      neuI({ v: 'Dein Text', f: 'Anton', y1: '', s: 0.13 });
      setTimeout(() => {
        const t = q$('#q-txt');
        t?.focus();
        t?.select();
      }, 60);
    },
    fo(b) {
      D.it[sel].f = b.dataset.w;
      push();
      panel();
    },
    sty(b) {
      D.it[sel].y1 = b.dataset.w;
      push();
      panel();
    },
    ic(b) {
      if (D.it[sel]) {
        D.it[sel].c = b.dataset.w;
        push();
        panel();
      }
    },
    iweg() {
      if (sel < 0) return;
      D.it.splice(sel, 1);
      sel = -1;
      push();
      panel();
    },
    idup() {
      const o = cp(D.it[sel]);
      o.y = Math.min(0.95, o.y + 0.1);
      D.it.push(o);
      sel = D.it.length - 1;
      push();
      panel();
    },
    ivon() {
      D.it[sel].von = +jetzt().toFixed(2);
      if (D.it[sel].bis <= D.it[sel].von) D.it[sel].bis = null;
      push();
      panel();
    },
    ibis() {
      D.it[sel].bis = +jetzt().toFixed(2);
      if (D.it[sel].von >= D.it[sel].bis) D.it[sel].von = null;
      push();
      panel();
    },
    iimm() {
      D.it[sel].von = D.it[sel].bis = null;
      push();
      panel();
    },
    swert(b) {
      const l = letzte()[+b.dataset.w];
      if (l) neuI({ t: 'werte', v: l[1], s: 0.09, y: 0.8 });
    },
    slogo() {
      neuI({ t: 'logo', s: 0.09, y: 0.1 });
    },
    sspr(b) {
      neuI({ t: 'spr', v: b.dataset.w, f: 'Anton', y1: 'box', c: '#ff2e63', s: 0.1, r: -0.07 });
    },
    semo(b) {
      neuI({ t: 'emo', v: b.dataset.w, f: 'Archivo', s: 0.2 });
    },
    bm(b) {
      brush.m = b.dataset.w;
      brush.w = brush.m == 'pixel' ? 0.08 : brush.m == 'marker' ? 0.04 : 0.012;
      panel();
    },
    bc(b) {
      brush.c = b.dataset.w;
      panel();
    },
    mzur() {
      D.st.pop();
      push();
      panel();
    },
    mweg() {
      D.st = [];
      push();
      panel();
    },
    seg(b) {
      spiel(false);
      wahl(+b.dataset.w);
      seek(vid, segs()[cur].a).then(() => {
        panel();
        uhr();
        q$('#q-pos').value = jetzt();
      });
    },
    teil() {
      const s = segs()[cur],
        t = vid.currentTime;
      if (t - s.a < 0.2 || s.b - t < 0.2) return say('Geh zuerst an die Stelle, an der du schneiden willst.');
      D.seg.splice(cur, 1, { ...s, b: t }, { ...s, a: t });
      push();
      panel();
      say('Geteilt. Du kannst Teile löschen oder tauschen.');
    },
    tweg() {
      D.seg.splice(cur, 1);
      push();
      wahl(Math.min(cur, segs().length - 1));
      seek(vid, segs()[cur].a).then(() => {
        panel();
        uhr();
      });
    },
    tvor() {
      if (cur < 1) return;
      const s = D.seg.splice(cur, 1)[0];
      D.seg.splice(cur - 1, 0, s);
      cur--;
      push();
      panel();
    },
    tempo(b) {
      D.sp = +b.dataset.w;
      V.forEach(x => (x.v.playbackRate = D.sp));
      push();
      panel();
      uhr();
    },
    musweg() {
      mus?.pause();
      mus = null;
      push();
      panel();
    },
    async still() {
      await spiel(false);
      const c = mkC(sw(), shh());
      c.getContext('2d').drawImage(vid, 0, 0);
      const f = fin;
      V.forEach(x => x.v.pause());
      await auf(c);
      fin = f;
      ui();
      say('Jetzt bearbeitest du das Standbild als Foto.');
    },
    async fertig(b) {
      if (exp) return;
      if (!vid) {
        b.disabled = true;
        try {
          sel = -1;
          const [W1, H1] = dim(2000),
            c = mkC(W1, H1);
          await document.fonts?.ready;
          alles(c.getContext('2d', { willReadFrequently: true }), W1, H1, performance.now() / 1e3, false, true);
          const f = await toB(c);
          ende({ ty: 'image', c, file: new File([f], 'athletes-place.jpg', { type: 'image/jpeg' }), r: +(W1 / H1).toFixed(3) });
        } catch (e) {
          b.disabled = false;
          say(e.message);
        }
        return;
      }
      const un = HP == 0 || JSON.stringify(D) == JSON.stringify(HI[0]);
      if (un && !mus && V.length == 1 && V[0].f.size < 30 * 1048576)
        return ende({ ty: 'video', file: V[0].f, r: +(sw() / shh()).toFixed(3) });
      vex();
    },
    exab() {
      exp = 2;
    },
  };
  function her() {
    D = cp(HI[HP]);
    sel = -1;
    if (vid) {
      if (cur >= segs().length) cur = 0;
      wahl(cur);
      V.forEach(x => (x.v.playbackRate = D.sp));
      laut();
    }
    panel();
    knopf();
    uhr();
  }
  // ---------- Video neu aufnehmen: Bild für Bild auf eine Leinwand, in Echtzeit
  async function vex() {
    const c = mkC(2, 2),
      mt = [
        'video/mp4;codecs=avc1.42E01F,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm',
      ].find(t => window.MediaRecorder?.isTypeSupported?.(t));
    if (!mt || !c.captureStream)
      return say('Dieses Gerät kann bearbeitete Videos nicht speichern. Poste das Original oder nimm einen neueren Browser.');
    const du = dauer() / D.sp;
    if (du > 180) return say('Bitte auf höchstens 3 Minuten kürzen.');
    await spiel(false);
    tonAn();
    exp = 1;
    sel = -1;
    const bx = q$('.qx'),
      pr = bx.querySelector('progress');
    bx.hidden = false;
    let rec,
      ds,
      wl = null;
    try {
      const [W1, H1] = dim(1280);
      c.width = W1;
      c.height = H1;
      const x = c.getContext('2d');
      wl = await navigator.wakeLock?.request('screen').catch(() => null);
      await spring(0);
      alles(x, W1, H1, 0, false, true);
      const st1 = c.captureStream(30);
      if (ac) {
        ds = ac.createMediaStreamDestination();
        for (const g of nodes.values()) {
          g.disconnect();
          g.connect(ds);
        }
        ds.stream.getAudioTracks().forEach(t => st1.addTrack(t));
      }
      const teile = [];
      rec = new MediaRecorder(st1, {
        mimeType: mt,
        videoBitsPerSecond: Math.round(Math.min(5.5e6, (27 * 8e6) / Math.max(1, du))),
        audioBitsPerSecond: 128000,
      });
      rec.ondataavailable = e => e.data.size && teile.push(e.data);
      const zu = new Promise((r, j) => {
        rec.onstop = r;
        rec.onerror = () => j(Error('Das Video konnte nicht gespeichert werden.'));
      });
      if (mus) {
        mus.loop = true;
        mus.currentTime = 0;
      }
      rec.start(1000);
      mus?.play().catch(() => {});
      for (let i = 0; i < segs().length && exp == 1; i++) {
        wahl(i);
        const s = segs()[i];
        if (i) {
          try {
            rec.pause();
          } catch (e) {}
          mus?.pause();
          await seek(vid, s.a);
          try {
            rec.resume();
          } catch (e) {}
          mus?.play().catch(() => {});
        }
        vid.playbackRate = D.sp;
        await vid.play();
        let alt = -1,
          still0 = performance.now();
        await new Promise((r, j) => {
          const f = () => {
            if (exp != 1) return r();
            const t = vid.currentTime;
            if (t != alt) {
              alt = t;
              still0 = performance.now();
            } else if (performance.now() - still0 > 8000)
              return j(Error('Das Video ist stehen geblieben. Lass die App offen und versuch es noch einmal.'));
            alles(x, W1, H1, jetzt(), false, true);
            pr.value = Math.min(1, jetzt() / dauer());
            if (t >= s.b - 0.02 || vid.ended) return r();
            requestAnimationFrame(f);
          };
          f();
        });
        vid.pause();
      }
      mus?.pause();
      if (rec.state != 'inactive') rec.stop();
      await zu;
      if (exp == 2) throw Error('');
      const ty = mt.split(';')[0],
        f = new File(teile, 'athletes-place.' + (ty.endsWith('mp4') ? 'mp4' : 'webm'), { type: ty });
      if (f.size < 1000) throw Error('Das Video konnte nicht gespeichert werden. Versuch es noch einmal.');
      exp = false;
      frei();
      ende({ ty: 'video', file: f, r: +(W1 / H1).toFixed(3) });
    } catch (e) {
      try {
        vid.pause();
        mus?.pause();
        if (rec && rec.state != 'inactive') rec.stop();
      } catch (z) {}
      exp = false;
      frei();
      bx.hidden = true;
      spring(0);
      say(e.message || 'Abgebrochen.');
    } finally {
      wl?.release?.().catch(() => {});
    }
  }
  const frei = () => {
    if (ac)
      for (const g of nodes.values()) {
        try {
          g.disconnect();
          g.connect(ac.destination);
        } catch (e) {}
      }
  };
  function ende(r) {
    cancelAnimationFrame(raf);
    run = false;
    V.forEach(x => {
      x.v.pause();
      if (r?.file != x.f) URL.revokeObjectURL(x.v.src);
    });
    mus?.pause();
    nodes.clear();
    V.length = 0;
    vid = null;
    mus = null;
    D = null;
    const f = fin;
    fin = null;
    el.close();
    el.innerHTML = '';
    src = null;
    f?.(r);
  }
  el.addEventListener('cancel', e => {
    e.preventDefault();
    const b = q$('[data-q=zu0]');
    if (b && !exp) F.zu0(b);
  });
  // Chrome auf Android schließt beim zweiten Zurück ohne zu fragen. Sonst ließe sich das Studio danach nie wieder öffnen
  el.addEventListener('close', () => {
    if (!D || el.open) return;
    exp ? el.showModal() : ende(null);
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('button[data-q]');
    if (b && F[b.dataset.q] && !(exp && b.dataset.q != 'exab')) F[b.dataset.q](b);
  });
  el.addEventListener('input', e => {
    const t = e.target,
      k = t.dataset.r,
      v = +t.value;
    if (t.id == 'q-txt') {
      D.it[sel].v = t.value;
      dirty = true;
      return;
    }
    if (!k || exp) return;
    if (k.startsWith('ad_')) {
      const n = k.slice(3);
      Math.abs(v) < 0.03 ? delete D.ad[n] : (D.ad[n] = v);
    } else if (k == 'pos') {
      spiel(false);
      spring(Math.min(v, dauer() - 0.02)).then(uhr);
      return;
    } else if (k == 'ta' || k == 'tb') {
      const s = segs()[cur];
      spiel(false);
      if (k == 'ta') s.a = Math.min(v, s.b - 0.3);
      else s.b = Math.max(v, s.a + 0.3);
      t.value = k == 'ta' ? s.a : s.b;
      seek(vid, k == 'ta' ? s.a : Math.max(s.a, s.b - 0.05)).then(() => {
        dirty = true;
        q$('#q-pos').max = dauer();
        uhr();
      });
    } else if (k == 'is') D.it[sel].s = v;
    else if (k == 'ir') D.it[sel].r = (v * Math.PI) / 180;
    else if (k == 'bw') brush.w = v;
    else if (k == 'an') D.an = Math.abs(v) < 0.6 ? 0 : v;
    else {
      D[k] = v;
      if (k == 'vo' || k == 'mv') laut();
    }
    dirty = true;
  });
  el.addEventListener('change', async e => {
    const t = e.target;
    if ((t.type == 'range' && !['pos', 'bw'].includes(t.dataset.r)) || t.id == 'q-txt') return push();
    if (t.id == 'q-mehr' && t.files.length) {
      const n = [...t.files];
      say('Clips werden geladen …');
      for (const f of n)
        try {
          if (V.length >= 6) throw Error('Höchstens 6 Clips in einem Video.');
          const x = await vload(f);
          V.push(x);
          D.seg.push({ f: V.length - 1, a: 0, b: x.d });
        } catch (x) {
          say(x.message);
          break;
        }
      push();
      panel();
      uhr();
    } else if (t.id == 'q-mus' && t.files[0]) {
      const a = new Audio(URL.createObjectURL(t.files[0]));
      a.loop = true;
      a.onloadeddata = () => {
        mus?.pause();
        mus = a;
        if (ac) tonAn();
        push();
        panel();
        say('Musik ist drin. Drück auf Abspielen.');
      };
      a.onerror = () => say('Diese Musikdatei lässt sich nicht öffnen.');
      a.load();
    }
  });
  el.addEventListener('dblclick', e => {
    const r = e.target.closest('input[type=range][data-z]');
    if (r && r.dataset.r != 'pos') {
      r.value = r.dataset.z;
      r.dispatchEvent(new Event('input', { bubbles: true }));
      push();
    }
  });
  addEventListener('resize', () => (dirty = true));
  return {
    async open(inp, vor) {
      if (D) return null;
      say('Wird geöffnet …');
      try {
        await auf(inp);
      } catch (e) {
        D = null;
        V.length = 0;
        vid = null;
        say(e.message);
        return null;
      }
      const m = $('msg');
      try {
        m.hidePopover?.();
      } catch (e) {}
      if (vor) {
        D.ra = vor;
        tab = 'zu';
        HI = [cp(D)];
      }
      ui();
      el.showModal();
      dirty = true;
      document.fonts?.load('40px Anton').then(() => (dirty = true));
      cancelAnimationFrame(raf);
      lauf();
      return new Promise(r => (fin = r));
    },
    collage,
    istV,
    get D() {
      return D;
    },
    get exp() {
      return exp;
    },
    F,
  };
})();

// ---------- Aufnehmen und wohin damit
let kR = null;
const camB = (id, t, acc, cap, x = '') =>
  `<label class="kup" for="${id}">${t}<input type="file" id="${id}" data-cam="${x}" accept="${acc}" ${cap ? `capture="${cap}"` : ''} ${x == 'c' || x == 'g' ? 'multiple' : ''}></label>`;
SH.kamera = () =>
  `<h2>Kamera</h2><div class="qh">${camB('m-1', ic('cam') + '<b>Foto</b>', 'image/*', 'environment', 'a')}${camB('m-2', ic('video') + '<b>Video</b>', 'video/*', 'environment', 'a')}${camB('m-3', ic('smile') + '<b>Selfie</b>', 'image/*', 'user', 'a')}${camB('m-4', ic('grid') + '<b>Galerie</b>', 'image/*,video/*', '', 'g')}${camB('m-5', ic('wand') + '<b>Collage</b>', 'image/*', '', 'c')}</div><p class="mut">Danach bearbeitest du alles direkt hier: schneiden, Looks, Text, Sticker, Malen, Tempo, Musik. Bei einer Collage wählst du 2 bis 6 Bilder.</p>`;
const kPV = r => {
  const u = URL.createObjectURL(r.file);
  return r.ty == 'video'
    ? `<video class="kpv" src="${u}" controls playsinline></video>`
    : `<img class="kpv" src="${u}" alt="Dein Bild">`;
};
SH.wohin = () =>
  kR
    ? `<h2>Wohin damit?</h2>${kPV(kR)}${kR.ty == 'image' ? '<button class="pick" data-act="kwo" data-v="wand"><b>Fotowand</b><span>Für alle in der Community</span></button>' : '<button class="pick" data-act="kwo" data-v="clip"><b>Clip</b><span>Für den Wisch-Feed</span></button>'}<button class="pick" data-act="kwo" data-v="story"><b>Zwischenzeit</b><span>Nach 24 Stunden weg</span></button><button class="pick" data-act="kwo" data-v="post"><b>Marke</b><span>Bleibt auf deinem Profil</span></button><div class="row"><button data-act="kwed">Weiter bearbeiten</button><button data-act="ksav">Auf dem Gerät sichern</button></div>`
    : SH.kamera();
const cSet = f => {
    const i = $('c-f');
    if (!i) return;
    try {
      const d = new DataTransfer();
      d.items.add(f);
      i.files = d.files;
    } catch (e) {
      return say('Dein Browser kann die bearbeitete Datei nicht übergeben. Sichere sie und wähle sie dann aus.');
    }
    cPre();
  },
  cPre = () => {
    const i = $('c-f'),
      e = $('c-pv');
    if (!e) return;
    const f = i?.files[0];
    e.innerHTML = f
      ? kPV({ file: f, ty: Studio.istV(f) ? 'video' : 'image' }) + `<button data-act="kced">${ic('stift')}Bearbeiten</button>`
      : '';
  };
const comp0 = SH.compose;
SH.compose = d => {
  const h = comp0(d),
    cl = d.id == 'clip';
  return h.includes('id="c-f"')
    ? h.replace(
        /(<label for="c-f"[\s\S]*?<\/label>)/,
        `<div class="qh">${cl ? '' : camB('m-6', ic('cam') + '<b>Foto machen</b>', 'image/*', 'environment', 'p')}${camB('m-7', ic('video') + '<b>Video machen</b>', 'video/*', 'environment', 'p')}</div>$1<div id="c-pv"></div>`,
      )
    : h;
};
const foto0 = SH.foto;
SH.foto = d =>
  foto0(d).replace(
    '<label class="wadd"',
    `<div class="qh">${camB('m-8', ic('cam') + '<b>Foto machen</b>', 'image/*', 'environment', 'w')}</div><label class="wadd"`,
  );
const wPrev0 = wPrev;
const wStift = () => {
  document.querySelectorAll('#w-p>div').forEach((d, i) => {
    if (d.querySelector('.wed')) return;
    const b = document.createElement('button');
    b.className = 'wed gl';
    b.dataset.act = 'wedit';
    b.dataset.i = i;
    b.innerHTML = ic('stift') + 'Bearbeiten';
    d.append(b);
  });
};
new MutationObserver(() => {
  if ($('w-p')) wStift();
}).observe($('sheet'), { childList: true, subtree: true });
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id == 'c-f') return cPre();
  const m = t.dataset?.cam;
  if (!m || !t.files.length) return;
  const fs = [...t.files];
  t.value = '';
  let inp = fs;
  if (m == 'c') {
    const b = [];
    for (const f of fs.slice(0, 6))
      try {
        b.push(await createImageBitmap(f, { imageOrientation: 'from-image' }));
      } catch (x) {}
    if (b.length < 2) return say('Für eine Collage brauchst du mindestens 2 Bilder.');
    inp = Studio.collage(b, b.length == 2 && b[0].width > b[0].height);
  } else if (!Studio.istV(fs[0])) inp = fs[0];
  const r = await Studio.open(inp);
  if (!r) return;
  if (m == 'w') {
    if (WF.length >= 10) return say('Höchstens 10 Bilder auf einmal.');
    WF.push({ b: r.c });
    wPrev();
  } else if (m == 'p') cSet(r.file);
  else {
    kR = r;
    openS('wohin');
  }
});
Object.assign(A, {
  kwo(b) {
    const r = kR,
      v = b.dataset.v;
    if (!r) return;
    if (v == 'wand') {
      openS('foto');
      WF = [{ b: r.c }];
      ext.wl = '';
      wPrev();
      return;
    }
    openS('compose', { id: v == 'post' ? '' : v });
    setTimeout(() => cSet(r.file));
  },
  async kwed() {
    const r = await Studio.open(kR.ty == 'image' ? kR.c : kR.file);
    if (r) {
      kR = r;
      openS('wohin');
    }
  },
  async kced() {
    const f = $('c-f')?.files[0];
    if (!f) return;
    const r = await Studio.open(f);
    if (r) cSet(r.file);
  },
  async wedit(b) {
    const i = +b.dataset.i;
    if (!WF[i]) return;
    const r = await Studio.open(WF[i].b);
    if (r && WF[i]) {
      WF[i] = { b: r.c };
      wPrev();
    }
  },
  ksav(b) {
    return busyB(b, 'Wird gesichert …', async () => {
      if (!dl) throw Error('Sichern ist hier gerade nicht möglich.');
      await dl.save({ filename: kR.file.name, data: kR.file });
      say('Gesichert.');
    });
  },
});
for (const [k, a] of [
  ['neu', '</h2>'],
  ['add', '<h3>Zeigen</h3>'],
]) {
  const f = SH[k];
  SH[k] = d =>
    f(d).replace(
      a,
      `${a}<button class="pick zid" data-sh="kamera"><b>Kamera</b><span>Foto oder Video machen und bearbeiten</span></button>`,
    );
}
