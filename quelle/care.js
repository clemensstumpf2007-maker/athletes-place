// athletesplace Pro: Schmerz, Krankheit, nicht geschaffte Trainings, Stärkung und Supplemente. Reine Logik, Oberfläche in careui.js.
// Zone: n Name, d mit Artikel, j belastete Gelenke (wie in data.js), m Muskeln, no Übungen ab Stärke 4, p6 Muster ab Stärke 6, b Bein oder Rücken trägt das Gewicht,
// f Sport (r Laufen, b Rad, s Schwimmen, u Oberkörpersport, 6 erst bei stärkerem Schmerz), k Knochen kann überlastet sein (nur schmerzfrei belasten), g betroffen im Rollstuhl
// w Warnzeichen mit Stufe: |2 sofort 112, |1 heute noch zum Arzt, ohne Stufe ärztlich ansehen lassen
// Gruppen in no: E schnell und schwer, J Sprünge, T Tragen und Schieben
const NOG = {
  E: 'clean,snatch,hclean,cj,jerk,pushp,kbsn,kbclean,devil,manm,thruster,wall,burpee,bbj,tgu',
  J: 'jsq,boxj,broadj,depthj,skater,pogo',
  T: 'farmer,suit,yoke,ohcar,sled,sledp,tire,atlas,sandb',
};
const ZN = {
  nk: {
    n: 'Nacken',
    d: 'deinen Nacken',
    j: [],
    m: [],
    no: 'E,T,press,dpress,mshould,pike,hold,mu,shrug,upr,hspu,arnold,smithp,kbpress,zpress,ohsq,neckm,squat,bsqs,paussq,boxsq,gm,crunch,bicyc,vup,hollow,swing,bslam,hrope,toes,dflag,bridgeg,front',
    p6: ['vp', 'vz'],
    f: 'su',
    g: 1,
    ex: 'nod:2:10:1 niso:3:15:1 shsq:3:12:1 bpa:3:12:2 face:3:12:2 brow:3:12:2',
    a: 'Schultern tief lassen, beim Brustschwimmen den Kopf nicht dauerhaft in den Nacken legen.',
    w: [
      'Nach einem Sturz, Unfall oder Zusammenprall|1',
      'Ausstrahlung oder Taubheit bis in Arm oder Hand|1',
      'Fieber und steifer Nacken|2',
      'Plötzliche Schwäche, Lähmung, Seh- oder Sprachstörung|2',
    ],
  },
  sc: {
    n: 'Schulter',
    d: 'deine Schulter',
    s: 1,
    j: ['sc'],
    m: [],
    no: 'E,T,side,cside,mside,land,cfly,lcfly,hcfly,bshould,push,dpush,kpush,mpress,bpress,floorp,squeeze,cgb,decl,dia,rpush,dip,mdip,chin,npull,apull,apullm,squat,paussq,boxsq,gm,cpull,bear,mount,plank,crow1,lsit,rene,hangb,rmed,captain',
    p6: ['hp', 'vp', 'vz'],
    f: 'su',
    g: 1,
    ex: 'isor:4:30:1 wslide:3:10:1 exrot:3:15:1 scpush:3:12:1 ytw:3:8:2 face:3:15:2 brow:3:12:2 crow:3:12:2',
    a: 'Engeren Griff oder neutrale Hände testen und nur im Bereich trainieren, der sich gut anfühlt.',
    w: [
      'Nach Sturz, Auskugeln oder sichtbare Verformung|1',
      'Kraftverlust, der Arm lässt sich nicht heben|1',
      'Nachts starker Schmerz seit mehr als einer Woche',
      'Dazu Druck in der Brust, Atemnot oder kalter Schweiß|2',
    ],
  },
  el: {
    n: 'Ellbogen',
    d: 'deinen Ellbogen',
    s: 1,
    j: ['hg'],
    m: [],
    no: 'E,T,curl,hcurl,ccurl,tri,rope,over,cover,mcurl,incurl,conc,bcurl,mtri,kick,bdip,apull,pull,lat,clat,row,drow,pend,tbar,shrug,swing,cpull,hrope,mount,captain',
    p6: ['vz', 'hz', 'hp', 'vp'],
    f: 'u',
    g: 1,
    ex: 'wiso:4:30:1 wext:3:15:1 wflex:3:15:1 squeezeb:3:10:1 prosup:3:12:2 exrot:3:12:2',
    a: 'Griffkraft sparen: Zughilfen nutzen, Handgelenk gerade halten, dickeren Griff testen.',
    w: [
      'Taubheit oder Kribbeln in den Fingern',
      'Starke Schwellung, Rötung oder Hitze|1',
      'Nach Sturz lässt sich der Arm nicht strecken|1',
    ],
  },
  hg: {
    n: 'Handgelenk',
    d: 'dein Handgelenk',
    s: 1,
    j: ['hg'],
    m: [],
    no: 'E,push,kpush,dpush,bdip,plank,bear,mount,crow1,press,ohsq,cpull',
    p6: ['hp', 'vp', 'vz'],
    f: 'u',
    g: 1,
    ex: 'wiso:4:30:1 squeezeb:3:10:1 wext:3:15:1 wflex:3:15:1 prosup:3:12:2',
    a: 'Liegestütz auf Griffen oder Fäusten, Handgelenk nicht abknicken.',
    w: ['Nach Sturz auf die Hand, Druckschmerz am Daumen|1', 'Taubheit in den Fingern, vor allem nachts', 'Starke Schwellung|1'],
  },
  rk: {
    n: 'Unterer Rücken',
    d: 'deinen unteren Rücken',
    j: ['rk'],
    m: [],
    no: 'E,J,T,squat,fsquat,trap,gsquat,hack,ohsq,legp,legrl,legr,toes,lsit,captain,kneer,vup,hollow,sideb,rtwist,wchop,zpress,pike,hold,hspu,kroc,rene,slrdl,shrug,bear,mount,hrope',
    b: 1,
    p6: ['sq', 'hi', 'lu'],
    f: '6b',
    g: 1,
    ex: 'catcow:2:10:1 bdog:3:6:1 dbug:3:8:1 curlup:3:10:1 splank:3:20:2 bridge:3:12:1 pallof:3:10:2 hyper:3:10:2',
    a: 'In Bewegung bleiben. Gehen und lockeres Radfahren sind meist besser als Liegen.',
    w: [
      'Taubheit im Schritt, Probleme mit Blase oder Darm|2',
      'Schwäche im Bein oder der Fuß knickt weg|1',
      'Schmerz oder Taubheit bis unter das Knie',
      'Nach Unfall, mit Fieber oder unerklärtem Gewichtsverlust|1',
    ],
  },
  hf: {
    n: 'Hüfte oder Leiste',
    d: 'deine Hüfte',
    s: 1,
    j: [],
    m: [],
    no: 'E,J,T,squat,fsquat,gsquat,bsqs,pendsq,vsquat,zerch,paussq,ohsq,sumo,sumosq,dead,defd,swing,bulg,lunge,wlunge,llunge,cossack,clunge,ssq,shrimp,pist,step,legp,sislegp,hlegp,hack,legr,legrl,lsit,lpull,kneer,captain,toes,vup,bicyc,mount,bear,add',
    b: 1,
    k: 1,
    p6: ['sq', 'lu', 'hi'],
    f: 'rb',
    ex: 'addsq:4:30:1 clam:3:15:1 bridge:3:12:1 sabd:3:12:1 hipfl:3:10:2 cope:3:15:2 bwalk:3:12:2',
    a: 'Schrittlänge verkürzen, Sprints und Richtungswechsel weglassen.',
    w: [
      'Auftreten kaum möglich|1',
      'Schmerz in Ruhe oder nachts',
      'Leistenschmerz beim Laufen, der bei jedem Schritt zunimmt|1',
      'Vorwölbung in der Leiste',
    ],
  },
  ha: {
    n: 'Oberschenkel hinten',
    d: 'deinen hinteren Oberschenkel',
    s: 1,
    j: [],
    m: ['ha'],
    no: 'E,J,T,swing,pist,lunge,wlunge,dead,trap,sumo,kbdl,cpt,hyper,rackp,toes,lsit,lpull,vup,legr,legrl',
    b: 1,
    p6: ['hi', 'lu', 'sq'],
    f: 'r',
    ex: 'isoham:4:30:1 bridge:3:12:1 hbridge:3:10:1 sbridge:3:8:2 slidec:3:8:2 slrdl:3:8:2',
    a: 'Sprints und weite Schritte pausieren, dann über Wochen langsam steigern.',
    w: [
      'Plötzlicher Knall oder Schlag|1',
      'Großer Bluterguss oder Delle im Muskel|1',
      'Gehen nur mit Hinken möglich',
      'Kribbeln oder Taubheit im Bein',
    ],
  },
  kn: {
    n: 'Knie',
    d: 'dein Knie',
    s: 1,
    j: ['kn'],
    m: [],
    no: 'E,J,T,rlunge,box,cossack,legp,bear,mount,apullm',
    b: 1,
    p6: ['sq', 'lu'],
    f: 'rb',
    ex: 'quadset:4:20:1 bridge:3:12:1 clam:3:15:1 sabd:3:15:1 wsit:4:30:1 tke:3:15:1 bwalk:3:12:2 sldown:3:10:2 spsq:4:30:2 sbridge:3:10:2',
    a: 'Bergab, Treppen und tiefe Kniebeugen reduzieren. Beim Laufen kürzere, schnellere Schritte.',
    w: [
      'Knie ist dick oder heiß|1',
      'Knie blockiert oder knickt weg|1',
      'Nach Verdrehen oder Zusammenprall|1',
      'Auftreten kaum möglich|1',
    ],
  },
  sb: {
    n: 'Schienbein',
    d: 'dein Schienbein',
    s: 1,
    j: ['fs'],
    m: ['wa'],
    no: 'E,J,T,bear,mount',
    b: 1,
    k: 1,
    p6: ['sq', 'lu'],
    f: 'r',
    ex: 'tib:3:15:1 scalfb:3:15:1 eccalf:3:12:1 foot:3:30:1 bal:3:30:2 slcalf:3:10:2 sabd:3:12:2',
    a: 'Umfang deutlich senken, weicher Boden, Schuhe prüfen. Erst schmerzfrei gehen, dann wieder laufen.',
    w: [
      'Schmerz an einem Punkt, den ein Finger trifft|1',
      'Schmerz in Ruhe oder nachts|1',
      'Schmerz bei jedem Schritt oder Hüpfen|1',
      'Unterschenkel hart und prall, sehr starker Schmerz oder Fuß taub|2',
    ],
  },
  wa: {
    n: 'Wade',
    d: 'deine Wade',
    s: 1,
    j: ['fs'],
    m: ['wa'],
    no: 'E,J,T,step,bear,mount',
    b: 1,
    p6: ['lu'],
    f: 'r',
    ex: 'cisoh:4:30:1 scalfb:3:15:1 eccalf:3:12:1 slcalf:3:10:2 bal:3:30:2',
    a: 'Sprints, Sprünge und Berge pausieren, flache Runden statt Tempo.',
    w: [
      'Wade ist warm, rot, geschwollen oder schmerzt ohne Anlass|1',
      'Dazu Atemnot oder Brustschmerz|2',
      'Plötzlicher Stich oder Knall|1',
    ],
  },
  ac: {
    n: 'Achillessehne',
    d: 'deine Achillessehne',
    s: 1,
    j: ['fs'],
    m: ['wa'],
    no: 'E,J,T,step,bear,mount',
    b: 1,
    p6: ['lu'],
    f: 'r',
    ex: 'cisoh:4:30:1 scalfb:3:15:1 eccalf:3:15:1 slcalf:3:12:2 bal:3:30:2 calf:3:8:2',
    a: 'Keine Bergläufe, Sprünge und Sprints. Komplette Pause ist meist nicht nötig.',
    w: [
      'Plötzlicher Knall oder Schlag in die Wade|1',
      'Zehenstand auf einem Bein unmöglich|1',
      'Du nimmst Antibiotika wie Ciprofloxacin oder Levofloxacin|1',
    ],
  },
  fs: {
    n: 'Sprunggelenk',
    d: 'dein Sprunggelenk',
    s: 1,
    j: ['fs'],
    m: [],
    no: 'E,J,T,lunge,rlunge,wlunge,llunge,clunge,bulg,step,calf,cossack,ssq,shrimp,bear,mount',
    b: 1,
    p6: ['lu', 'sq'],
    f: 'r',
    ex: 'scalfb:3:15:1 evers:3:15:1 bal:3:30:1 eccalf:3:12:1 tib:3:15:1 slcalf:3:10:2',
    a: 'Ebener Boden, feste Schuhe oder Bandage. Ballsport erst wieder, wenn Hüpfen auf einem Bein ohne Schmerz geht.',
    w: ['Vier Schritte gehen ist nicht möglich|1', 'Druckschmerz direkt am Knochen|1', 'Gelenk ist verformt oder sehr dick|1'],
  },
  fu: {
    n: 'Ferse oder Fußsohle',
    d: 'deinen Fuß',
    s: 1,
    j: ['fs'],
    m: [],
    no: 'E,J,T,calf,step,lunge,wlunge,llunge,bear,mount',
    b: 1,
    k: 1,
    p6: ['lu'],
    f: 'r',
    ex: 'foot:3:30:1 eccalf:3:12:1 towcalf:3:12:1 scalfb:3:15:1 slcalf:3:10:2 bal:3:30:2',
    a: 'Weiche Schuhe auch zu Hause, langes Barfußgehen auf hartem Boden meiden.',
    w: [
      'Schmerz an einem Punkt im Mittelfuß|1',
      'Auftreten kaum möglich|1',
      'Taubheit oder offene Stelle, besonders bei Diabetes|1',
    ],
  },
};
for (const z in ZN) {
  const Z = ZN[z];
  Z.no = Z.no.split(',').flatMap(x => NOG[x]?.split(',') || x);
  Z.ex = Z.ex
    .split(' ')
    .map(x => {
      const [id, s, r, g] = x.split(':');
      return { id, sets: +s, reps: +r, g: +g };
    })
    .filter(e => XD[e.id]);
  Z.w = Z.w.map(x => {
    const [t, l] = x.split('|');
    return [t, +l || 0];
  });
}
const SRC =
  'Aufbau nach Leitlinien und Studien zu <a href="https://www.aafp.org/pubs/afp/issues/2020/1001/p442.html" target="_blank" rel="noopener">vorderem Knieschmerz</a>, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7249277" target="_blank" rel="noopener">Achillessehne</a>, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5962984" target="_blank" rel="noopener">Fersenschmerz</a>, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8876884" target="_blank" rel="noopener">hinterem Oberschenkel</a>, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC11221331" target="_blank" rel="noopener">Sprunggelenk</a> und <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10579176" target="_blank" rel="noopener">Sehnen allgemein</a>. Auswahl und Mengen sind eine allgemeine Zusammenstellung, kein persönlicher Behandlungsplan.';

// ---------- Schmerz
const actP = () => (S.pain || []).filter(p => !p.end && ZN[p.z]),
  plv = p => (p.rf ? 10 : p.lv),
  PF = () => S.sp.roll;
let wkM = null,
  noP = false;
const near2 = d => !d || d <= add(today(), 13);
const hitX = (p, x) => {
  const Z = ZN[p.z];
  return x.j.some(j => Z.j.includes(j)) || x.a.some(m => Z.m.includes(m)) || Z.no.includes(x.id);
};
// Im Liegen oder Hängen, ohne Gewicht auf den Beinen. Liegestütz und Stütz gehen zusätzlich bei Knie und hinterem Oberschenkel
const LIEG =
    'pull,chin,apull,npull,wpull,lpull,scapp,dip,dbug,hollow,crunch,rcrunch,bicyc,legrl,pullov,dhang,hangb,flag,flev,bleve'.split(
      ',',
    ),
  STUE = 'push,kpush,dpush,dia,plank,splank'.split(','),
  // Sieht nach Bein oder Rumpf aus, braucht aber Halt, Griff oder die Arme zum Abfangen
  ARMW = (
    'cpt,captain,mount,wheel,sled,sandb,tire,plank,splank,pallof,ccrunch,wchop,mtwist,mcrunch,bdog,dflag,rmed,bsqs,nord,' + NOG.J
  ).split(',');
// Ab Stärke 6 bleibt die Stelle ganz in Ruhe. Bei Bein und Rücken geht nur, was im Sitzen, Liegen oder Hängen klappt (Merkmal r),
// bei Nacken und Arm nur, was die Arme nicht brauchen: Beine und Rumpf ohne Hantel in der Hand
const ruhX = (p, x) => {
  const Z = ZN[p.z];
  return (
    Z.p6.includes(x.p) ||
    (Z.b
      ? !x.f.includes('r') && !LIEG.includes(x.id) && !(['kn', 'ha'].includes(p.z) && STUE.includes(x.id))
      : [...x.a, ...x.b].some(m => ['br', 'rü', 'sh', 'bi', 'tr'].includes(m)) ||
        !x.a.length ||
        ['hp', 'vp', 'hz', 'vz'].includes(x.p) ||
        ARMW.includes(x.id) ||
        !(x.q.includes('st') || (x.q.includes('0') && !x.q.some(q => ['lh', 'kh', 'kb'].includes(q)))))
  );
};
const painBlock = id => {
  if (noP || !near2(wkM)) return false;
  const x = XD[id];
  return actP().some(p => (plv(p) >= 4 && hitX(p, x)) || (plv(p) >= 6 && ruhX(p, x)));
};
// Notfall angekreuzt: dann kein Training, bis es abgeklärt ist
const akut = () => actP().some(p => p.rf == 2);
// Gründe für einen Termin beim Arzt oder in der Physiotherapie
const seeDoc = p =>
  p.rf == 2
    ? 'Besteht das gerade? Ruf jetzt die 112 an. Sonst lass es heute noch ärztlich abklären.'
    : p.rf
      ? 'Lass das heute oder morgen ärztlich ansehen, bevor du die Stelle belastest.'
      : p.lv >= 6
        ? 'So starker Schmerz gehört abgeklärt. Bis dahin bleibt die Stelle in Ruhe.'
        : diff(p.d0, today()) >= 14 && p.lv >= p.h[0][1]
          ? 'Seit über zwei Wochen keine Besserung. Lass es in einer Praxis oder Physiotherapie ansehen.'
          : '';
const painTxt = p => {
  const l = plv(p);
  return p.rf == 2
    ? 'Dein Training pausiert, bis das abgeklärt ist.'
    : l >= 6
      ? 'Alles, was die Stelle belastet, ist aus deinem Plan. Der Rest läuft weiter.'
      : l >= 4
        ? 'Belastende Übungen sind getauscht, harte Einheiten durch schonende ersetzt.'
        : 'Betroffene Übungen und Läufe sind kürzer und leichter.';
};
// Der Schmerz ist weg: halb so lang, wie er da war (3 bis 14 Tage), geht es noch schonend weiter
const nachP = d =>
  (S.pain || [])
    .filter(
      p =>
        p.end &&
        ZN[p.z] &&
        d >= p.end &&
        Math.max(p.rf ? 6 : 0, ...(p.h || []).map(x => x[1])) >= 4 &&
        diff(p.end, d) < cap(Math.ceil(diff(p.d0, p.end) / 2), 3, 14),
    )
    .map(p => ({ ...p, lv: 2, rf: 0, nach: 1 }));
// Sportarten, die Arme und Schultern brauchen
const UPS =
    'Klettern,Bouldern,Boxen,Kickboxen,Judo,Brazilian Jiu-Jitsu,Ringen,Karate,Turnen,Tennis,Badminton,Squash,Padel,Tischtennis,Handball,Volleyball,Basketball,Hockey,Schwimmen,Triathlon,Rudern,Kanu,Stand-up-Paddling,Surfen,Segeln,Calisthenics,CrossFit,Hyrox,Gewichtheben,Golf,Handbike,Rollstuhlsport,Bogenschießen,Krafttraining,American Football,Rugby,Parkour,Fechten,Langlauf,Mountainbike,Reiten,Seilspringen,Yoga,Pilates,Tauchen'.split(
      ',',
    ),
  // Belasten Beine oder Rücken, auch wenn sie im Katalog nicht als Beinsport zählen
  BES =
    'Krafttraining,Klettern,Bouldern,Boxen,Brazilian Jiu-Jitsu,Turnen,Rudern,Reiten,Surfen,Stand-up-Paddling,Golf,Calisthenics,Tauchen,Yoga'.split(
      ',',
    ),
  RUE =
    'Krafttraining,Rudern,Kanu,Golf,Turnen,Klettern,Bouldern,Boxen,Brazilian Jiu-Jitsu,Reiten,Surfen,Stand-up-Paddling,Tauchen,Calisthenics'.split(
      ',',
    );
// Trifft der Schmerz diese Einheit? Ab Stärke 6 fällt fast alles darunter: wer den Arm nicht belasten darf, soll auch nicht aufs Rad
const hitS = (p, s) => {
  const Z = ZN[p.z],
    f = Z.f,
    n = sportOf(s),
    l = plv(p);
  if (p.rf == 2) return true;
  if (['Physiotherapie', 'Mobilität'].includes(n)) return false;
  if (PF()) return !!Z.g && (f.includes('u') || l >= 6);
  if (s.sp == 'run') return f.includes('r') || (f.includes('6') && l >= 6);
  if (s.sp == 'bike') return f.includes('b') || l >= 6;
  if (s.sp == 'swim') return f.includes('s') || l >= 6;
  return (
    (f.includes('r') && (!!SPO(n)[3] || BES.includes(n))) ||
    (f.includes('6') && l >= 4 && (!!SPO(n)[3] || RUE.includes(n))) ||
    (f.includes('u') && UPS.includes(n)) ||
    (l >= 6 && (!!Z.b || !['Walking', 'Wandern', 'Spinning', 'Laufen'].includes(n)))
  );
};
const easyOf = (s, k, t) => {
  const E = END[s.sp],
    km = s.km ? Math.max(E?.step || 1, Math.round((s.km * k) / (E?.step || 0.1)) * (E?.step || 0.1)) : s.km,
    p = s.sp ? easyPace(s.sp) : s.pace;
  return {
    ...s,
    title: s.km
      ? { run: PF() ? 'Lockere Fahrt' : 'Lockerer Lauf', bike: 'Lockere Fahrt', swim: 'Lockeres Schwimmen' }[s.sp] || s.title
      : s.title,
    km: km && Math.round(km * 10) / 10,
    pace: p,
    paceT: s.sp ? paceS(s.sp, p) : s.paceT,
    seg: [[1, 40]],
    hard: false,
    est: Math.max(1, Math.round(s.est * k)),
    text: t,
  };
};
// Vom Nutzer bestätigte Entlastung nach einem Extra-Training. S.ent: {Einheit: {k Anteil, e ruhig machen, m Muskeln}}
function entA(s, x) {
  if (!x || s.fix || s.race) return s;
  const pn = 'Kürzer, weil du diese Woche mehr gemacht hast.';
  if (s.type == 'gym') {
    let d = 0;
    const ex = (s.ex || []).map(e => {
      if (e.re || e.sets < 2 || (x.m && !XD[e.id]?.a.some(q => x.m.includes(q)))) return e;
      d++;
      return { ...e, sets: e.sets - 1 };
    });
    return d ? { ...s, ex, est: Math.max(15, Math.round(s.est - d * 2.4)), pnote: pn } : s;
  }
  if (!s.sp || !s.km) return s;
  if (x.e) return { ...easyOf(s, x.k, 'Ruhig, weil du schon mehr gemacht hast als geplant'), pnote: pn };
  const E = END[s.sp],
    st = E?.step || 0.5,
    km = Math.max(st, Math.floor((s.km * x.k) / st + 1e-6) * st);
  return km < s.km ? { ...s, km: Math.round(km * 10) / 10, est: Math.max(10, Math.round((s.est * km) / s.km)), pnote: pn } : s;
}
const entS = s => (S.ent?.[s.orig] ? entA(s, S.ent[s.orig]) : s);
function painS(s) {
  const P = near2(s.date) ? [...actP(), ...nachP(s.date)] : [];
  if (!P.length) return s;
  if (akut()) return s.race || s.fix ? { ...s, warn: 'Kein Sport, bis das ärztlich abgeklärt ist.' } : null;
  if (s.type == 'gym' && !s.fix) {
    const h = x => P.filter(p => hitX(p, XD[x])),
      nm = new Set();
    let ex = s.ex.map(e => {
      const a = h(e.id);
      if (!a.length) return e;
      a.forEach(p => nm.add(ZN[p.z].d));
      return { ...e, sets: Math.min(2, e.sets), kg: e.kg ? rnd(e.kg * 0.85, e.id) : e.kg, pn: 1 };
    });
    if (s.race && ex.some(e => P.some(p => plv(p) >= 4 && hitX(p, XD[e.id]))))
      return { ...s, warn: 'Mit diesen Schmerzen solltest du heute nicht auf ein Maximum gehen.' };
    const big = P.filter(p => plv(p) >= 4);
    return nm.size || big.length
      ? { ...s, ex, pnote: `Angepasst für ${[...new Set([...nm, ...big.map(p => ZN[p.z].d)])].slice(0, 2).join(' und ')}` }
      : s;
  }
  const a = P.filter(p => hitS(p, s));
  if (!a.length) return s;
  const l = Math.max(...a.map(plv)),
    p0 = a.sort((x, y) => plv(y) - plv(x))[0],
    nm = ZN[p0.z].d,
    // Bei Schienbein, Hüfte und Fuß kann der Knochen überlastet sein: dort gilt schmerzfrei statt „bis 3 von 10“
    stop = ZN[p0.z].k ? 'Nur ohne Schmerz. Kommt er, hör auf' : 'Schmerz bis 3 von 10 ist in Ordnung, bei mehr hör auf',
    pn = p0.nach ? `Vorsichtiger Wiedereinstieg für ${nm}` : 'Angepasst an deinen Schmerz';
  if (s.race)
    return {
      ...s,
      warn:
        l >= 6
          ? 'Mit diesen Beschwerden nicht starten, erst abklären lassen.'
          : 'Starte nur, wenn sich die Stelle beim Einlaufen gut anfühlt.',
    };
  if (s.fix)
    return {
      ...s,
      warn:
        l >= 6
          ? `Setz heute aus. ${nm[0].toUpperCase() + nm.slice(1)} solltest du erst wieder belasten, wenn es abgeklärt ist.`
          : l >= 4
            ? `Setz heute besser aus oder mach nur mit, was ${nm} nicht belastet.`
            : stop + '.',
    };
  if (l >= 6) return null;
  if (s.sp && l >= 4) {
    if (s.sp == 'run' && !PF()) {
      const m = Math.min(s.min || 60, Math.max(20, Math.round(s.est * 0.8))),
        p = easyPace('bike');
      return {
        ...s,
        type: 'bike',
        sp: 'bike',
        sport: 'Radfahren',
        title: 'Rad statt Lauf',
        km: Math.max(5, Math.floor((m * 60) / p / 5) * 5),
        pace: p,
        paceT: paceS('bike', p),
        seg: [[1, 40]],
        hard: false,
        est: m,
        text: `Wenig Widerstand, nur solange es schmerzfrei bleibt. So schonst du ${nm}`,
        pnote: pn,
      };
    }
    return { ...easyOf(s, 0.5, `Kurz und ganz ruhig für ${nm}. Bei Schmerz aufhören`), pnote: pn };
  }
  if (l >= 4) return { ...s, est: Math.round(s.est * 0.6), warn: `Lass alles weg, was ${nm} belastet.`, pnote: pn };
  return s.sp ? { ...easyOf(s, 0.75, `Kürzer und ruhig für ${nm}. ${stop}`), pnote: pn } : { ...s, warn: stop + '.', pnote: pn };
}

// ---------- Krank und Wiedereinstieg
// S.ill: {k Art, d0 Beginn, end beschwerdefrei seit, sy Beschwerden, rf Warnzeichen, ok ärztlich freigegeben, min Tage Pause insgesamt}
// free = beschwerdefreie Tage, bevor es wieder losgeht. Deutsche Herzstiftung: wenigstens 2 bis 3 beschwerdefreie Tage, bei Grippe insgesamt mindestens 14 Tage Pause.
// Mit Fieber rechnet die App vorsichtiger mit einer ganzen Woche. DGSP bei COVID-19: mindestens 3
const IL = {
  kalt: {
    n: 'Erkältung',
    free: 3,
    t: 'Pausiere, bis du dich gesund fühlst, und warte dann noch drei beschwerdefreie Tage. Ein kurzer Spaziergang ist in Ordnung.',
  },
  fieber: {
    n: 'Infekt mit Fieber oder Gliederschmerzen',
    free: 7,
    t: 'Kein Training. Warte nach dem letzten Fieber und den letzten Beschwerden noch eine ganze Woche, dann locker anfangen. Mit Fieber und Gliederschmerzen zusammen sind es insgesamt mindestens zwei Wochen. Zu früh belastet, kann sich der Herzmuskel entzünden.',
  },
  brust: {
    n: 'Husten, der tief sitzt',
    free: 7,
    t: 'Kein Training, solange du aus der Brust hustest. Danach noch eine Woche warten. Dauert es länger als eine Woche, lass die Lunge abhören.',
  },
  covid: {
    n: 'COVID-19',
    free: 3,
    t: 'Kein Training, solange du Beschwerden hast. Danach mindestens drei beschwerdefreie Tage, bei Fieber eine Woche. Kommen Beschwerden beim Sport zurück, sofort aufhören und ärztlich klären.',
  },
  magen: {
    n: 'Magen und Darm',
    free: 2,
    t: 'Kein Training. Trink in kleinen Schlucken, am besten mit Elektrolyten. Fang erst wieder an, wenn du zwei Tage normal isst und trinkst. Mit Blut im Stuhl oder wenn nichts drinbleibt, geh zum Arzt.',
  },
  druese: {
    n: 'Dicke Lymphknoten, starke Halsschmerzen',
    free: 21,
    t: 'Lass das ärztlich abklären, es kann Pfeiffersches Drüsenfieber sein. Dann sind mindestens drei Wochen Pause nötig: Die Milz kann vergrößert sein, Stöße sind gefährlich.',
    doc: 1,
  },
  schlag: {
    n: 'Schlag auf den Kopf',
    free: 1,
    t: 'Heute kein Sport mehr, auch wenn es dir gut geht. Lass dich heute ärztlich untersuchen und bleib die nächsten 24 Stunden nicht allein. Zurück geht es erst beschwerdefrei, mit Freigabe und in kleinen Schritten.',
    doc: 1,
    ramp: 7,
  },
  warn: {
    n: 'Warnzeichen',
    free: 7,
    t: 'Kein Training, bis eine Ärztin oder ein Arzt das abgeklärt hat. Danach steigst du langsam wieder ein.',
    doc: 1,
  },
  anders: {
    n: 'Krank',
    free: 3,
    t: 'Pausiere, bis du dich gesund fühlst, und warte dann noch drei Tage. Bist du unsicher, frag in deiner Praxis nach.',
  },
  leicht: {
    n: 'Nur angeschlagen',
    free: 0,
    t: 'Lockere Bewegung geht, harte Einheiten nicht. Fühlst du dich nach zehn Minuten schlechter, hör auf.',
  },
};
const SY = {
    schnupfen: 'Schnupfen',
    hals: 'Halsschmerzen',
    kopf: 'Kopfschmerzen',
    husten: 'Leichter Husten',
    tief: 'Husten aus der Brust',
    fieber: 'Fieber oder Schüttelfrost',
    glieder: 'Gliederschmerzen',
    schlapp: 'Sehr erschöpft',
    magen: 'Erbrechen oder Durchfall',
    covid: 'Coronatest positiv',
    druese: 'Dicke Lymphknoten, starker Hals',
    allergie: 'Nur Allergie',
    impfung: 'Impfung in den letzten 2 Tagen',
    schlaf: 'Schlecht geschlafen',
    brustweh: 'Druck oder Schmerz in der Brust',
    luft: 'Atemnot in Ruhe',
    herz: 'Herzrasen oder Herzstolpern',
    ohn: 'Ohnmacht oder starker Schwindel',
    schlag: 'Schlag oder Sturz auf den Kopf',
  },
  SYR = ['brustweh', 'luft', 'ohn', 'herz', 'schlag'];
// Regeln entscheiden, nicht die KI: von schwer nach leicht. Warnzeichen gehen vor, der Text der leichten Erkrankung wäre dann falsch
function judge(sy) {
  const h = x => sy.includes(x),
    kopf = h('schlag'),
    r = ['brustweh', 'luft', 'ohn'].some(h) || (kopf && h('magen')) ? 2 : h('herz') || kopf ? 1 : 0,
    sys = h('fieber') || h('glieder');
  const k = h('druese')
    ? 'druese'
    : h('covid')
      ? 'covid'
      : sys
        ? 'fieber'
        : h('tief')
          ? 'brust'
          : h('magen')
            ? 'magen'
            : ['schnupfen', 'hals', 'husten'].some(h) || (h('kopf') && h('schlapp'))
              ? 'kalt'
              : h('schlapp')
                ? 'anders'
                : 'leicht';
  return {
    k: kopf ? 'schlag' : r && k != 'druese' ? 'warn' : k,
    rf: r,
    free: Math.max(
      kopf ? IL.schlag.free : 0,
      IL[k].free,
      k == 'covid' && (sys || h('tief')) ? 7 : 0,
      ['schnupfen', 'hals', 'husten'].some(h) ? 3 : 0,
      r && !kopf && k != 'druese' ? 7 : 0,
    ),
    min: h('fieber') && h('glieder') ? 14 : 0,
  };
}
// Anzeige: bei Warnzeichen nie den Text der leichten Erkrankung, auch nicht bei älteren Einträgen
const ilI = i => (i.rf && !['schlag', 'druese'].includes(i.k) ? IL.warn : IL[i.k] || IL.anders);
const isIll = () => !!S.ill && (!S.ill.end || today() < illStart() || needDoc()),
  needDoc = () => S.ill && (S.ill.rf || IL[S.ill.k]?.doc) && !S.ill.ok,
  illStart = () => {
    const i = S.ill,
      a = add(i.end || today(), i.free ?? 3),
      b = i.min && !i.ok ? add(i.d0, i.min) : a;
    return b > a ? b : a;
  };
// Heute gar kein Training: krank gemeldet oder ein Warnzeichen offen
const pauseT = () => akut() || (isIll() && (S.ill.k != 'leicht' || !!S.ill.rf));
const illOn = d => {
  const i = S.ill;
  if (!i || d < i.d0) return false;
  if (i.k == 'leicht' && !i.rf) return !i.end && d <= add(today(), 1);
  return d < illStart() || (!!needDoc() && d <= add(today(), 21));
};
const rampN = () => cap(Math.ceil(diff(S.ill.d0, illStart()) * 0.7), IL[S.ill.k]?.ramp || 3, 14),
  ramp = d => {
    if (!S.ill || S.ill.k == 'leicht' || d < illStart()) return 0;
    const i = diff(illStart(), d),
      n = rampN();
    return i >= n ? 0 : i < n / 2 ? 0.5 : 0.75;
  };
function illS(s) {
  if (illOn(s.date)) {
    if (S.ill.k != 'leicht' || S.ill.rf)
      return s.race
        ? {
            ...s,
            warn: ['schlag', 'warn'].includes(S.ill.k)
              ? 'Nicht starten, bis das ärztlich abgeklärt ist.'
              : 'Mit Fieber oder Infekt nicht starten. Das kann das Herz belasten.',
          }
        : s.fix
          ? { ...s, warn: S.ill.k == 'schlag' ? 'Aussetzen, bis du die ärztliche Freigabe hast.' : 'Aussetzen und auskurieren.' }
          : null;
    return s.type == 'gym' && !s.fix
      ? {
          ...s,
          ex: s.ex.map(e => ({ ...e, sets: Math.max(1, Math.min(2, e.sets - 1)), kg: e.kg ? rnd(e.kg * 0.7, e.id) : e.kg })),
          est: Math.round(s.est * 0.6),
          pnote: 'Leicht, weil du angeschlagen bist',
        }
      : s.race || s.fix
        ? { ...s, warn: 'Nur, wenn du kein Fieber hast und dich danach nicht schlechter fühlst.' }
        : {
            ...easyOf(s, 0.5, 'Höchstens locker. Bei Fieber, Husten oder Gliederschmerzen gar nicht'),
            pnote: 'Leicht, weil du angeschlagen bist',
          };
  }
  const r = ramp(s.date);
  if (!r) return s;
  if (s.race || s.fix)
    return {
      ...s,
      warn: s.race
        ? 'Du bist gerade erst wieder fit. Starte nur ganz locker oder lass diesen Wettkampf aus.'
        : S.ill.k == 'schlag'
          ? 'Locker und ohne Zweikämpfe oder Kopfbälle. Kommen Beschwerden zurück, hör auf.'
          : 'Mach nur locker mit, du steigst gerade erst wieder ein.',
    };
  return s.type == 'gym'
    ? {
        ...s,
        ex: s.ex.map(e => ({
          ...e,
          sets: Math.max(1, r < 0.6 ? Math.min(2, e.sets - 1) : e.sets - (e.sets > 2 ? 1 : 0)),
          kg: e.kg ? rnd(e.kg * (r < 0.6 ? 0.75 : 0.88), e.id) : e.kg,
        })),
        est: Math.round(s.est * (r < 0.6 ? 0.65 : 0.85)),
        pnote: 'Wiedereinstieg nach deiner Krankheit',
      }
    : { ...easyOf(s, r, 'Locker zurückkommen. Puls und Atem bleiben ruhig'), pnote: 'Wiedereinstieg nach deiner Krankheit' };
}

// ---------- Nicht geschafft: der Rest der Woche fängt es auf
// S.adj: {w Montag, d Tag, m 'nach'|'leicht', ex:[{…,k}], run:{k,km,title,text}}
function adjS(s) {
  const a = S.adj;
  if (!a || a.w != mon(s.date) || s.fix || s.race || s.date < a.d || s.orig == a.from) return s;
  if (a.m == 'leicht')
    return s.type == 'gym'
      ? {
          ...s,
          ex: s.ex.map(e => ({
            ...e,
            sets: Math.max(1, e.sets - (e.sets > 1 ? 1 : 0)),
            kg: e.kg ? rnd(e.kg * 0.93, e.id) : e.kg,
          })),
          est: Math.round(s.est * 0.75),
          pnote: 'Leichter für den Rest der Woche',
        }
      : { ...easyOf(s, 0.75, 'Kürzer und ruhig, damit du dich erholst'), pnote: 'Leichter für den Rest der Woche' };
  if (s.type == 'gym') {
    const n = (a.ex || [])
      .filter(e => e.k == s.orig && !s.ex.some(x => x.id == e.id) && allowed(e.id))
      .map(({ k, ...e }) => ({ ...e, nt: 1 }));
    if (!n.length) return s;
    const i = s.ex.findIndex(e => !e.main),
      ex = [...s.ex];
    ex.splice(i < 0 ? ex.length : i, 0, ...n);
    const z = fitT(ex, s.min || 60);
    return {
      ...s,
      ...z,
      pnote: `Nachgeholt: ${n
        .filter(e => z.ex.some(x => x.id == e.id))
        .map(e => EX[e.id])
        .join(', ')}`,
    };
  }
  return a.run?.k == s.orig
    ? {
        ...s,
        km: a.run.km,
        est: Math.min(s.min || 999, Math.max(1, Math.round((a.run.km * s.pace) / 60))),
        ...(a.run.title ? { title: a.run.title, text: a.run.text } : {}),
        pnote: 'Enthält einen Teil vom verpassten Training',
      }
    : s;
}
// Nach dem Speichern: was fehlt gegenüber dem Plan?
function lack(p, w) {
  if (!p || p.fix || p.race) return null;
  if (p.type == 'gym') {
    const ex = (p.ex || [])
        .filter(e => !e.re)
        .map(e => ({
          id: e.id,
          sets: e.sets - (w.ex.find(x => x.id == e.id)?.sets.length || 0),
          reps: e.reps,
          kg: e.kg || null,
          main: e.main,
        }))
        .filter(e => e.sets > 0),
      t = (p.ex || []).filter(e => !e.re).reduce((a, e) => a + e.sets, 0),
      m = ex.reduce((a, e) => a + e.sets, 0);
    return t && m / t >= 0.15 ? { r: 1 - m / t, ex: ex.map(({ main, ...e }) => e), t: `${m} von ${t} Sätzen fehlen` } : null;
  }
  if (p.km) {
    const f = p.km - (w.km || 0);
    return w.km && f / p.km >= 0.15
      ? {
          r: w.km / p.km,
          sp: p.sp,
          km: f,
          long: /^Lang/.test(p.title),
          pk: p.km,
          title: p.title,
          t: `${de(f)} von ${de(p.km)} km fehlen`,
        }
      : null;
  }
  const m = w.sec / 60;
  return p.est && m < p.est * 0.8 ? { r: m / p.est, t: `${Math.round(p.est - m)} Minuten fehlen` } : null;
}
const restW = d => {
  const o = [];
  for (let k = d; k <= add(mon(d), 6); k = add(k, 1)) o.push(...planned(k));
  return o;
};
function catchUp(l, from, d) {
  const r = restW(add(d, 1) > today() ? add(d, 1) : today()).filter(s => s.orig != from && !s.fix && !s.race && !s.re),
    a = { w: mon(today()), d, m: 'nach', from };
  if (l.ex) {
    const g = r.filter(s => s.type == 'gym');
    if (g.length) {
      a.ex = l.ex.slice(0, g.length * 3).map((e, i) => {
        const s = [...g].sort((x, y) => x.ex.some(q => q.id == e.id) - y.ex.some(q => q.id == e.id))[
          g.length > 1 && !g[i % g.length].ex.some(q => q.id == e.id) ? 0 : 0
        ];
        const c = g.filter(q => !q.ex.some(z => z.id == e.id)),
          t = c.length ? c[i % c.length] : s;
        return { ...e, sets: Math.min(3, e.sets), k: t.orig };
      });
      const n = [...new Set(a.ex.map(e => g.find(s => s.orig == e.k)).map(s => nice(s.date)))];
      return { a, t: `Die wichtigsten fehlenden Übungen kommen am ${n.join(' und ')} dazu.` };
    }
    const f = freeDay(d);
    if (f)
      return {
        a: null,
        ses: {
          k: d + '#n',
          date: f,
          s: {
            type: 'gym',
            sport: 'Krafttraining',
            title: 'Rest nachholen',
            ...fitT(l.ex, 45),
            min: 45,
            date: f,
            orig: d + '#n',
            time: '',
          },
        },
        t: `Den Rest holst du am ${nice(f)} in einer kurzen Einheit nach.`,
      };
    return { a: null, t: 'Diese Woche ist kein Platz mehr. Nächste Woche geht es normal weiter.' };
  }
  if (l.sp) {
    const c = r.filter(s => s.sp == l.sp),
      e = c.find(s => !s.hard);
    if (!e) return { a: null, t: 'Verpasste Kilometer musst du nicht nachholen. Der Plan läuft normal weiter.' };
    const mx = ((e.min || 60) * 60) / easyPace(l.sp),
      st = END[l.sp].step,
      rd = x => Math.round(Math.floor(x / st) * st * 10) / 10;
    if (l.long && l.r < 0.6 && diff(d, e.date) > 1) {
      a.run = {
        k: e.orig,
        km: Math.max(e.km, rd(Math.min(mx, l.pk * 0.85))),
        title: l.title,
        text: 'Nachgeholt und etwas kürzer als geplant',
      };
      return { a, t: `Der lange Teil kommt auf ${nice(e.date)}, etwas kürzer als geplant.` };
    }
    const km = Math.max(e.km, rd(Math.min(mx, e.km + Math.min(l.km * 0.5, e.km * 0.2))));
    if (km <= e.km) return { a: null, t: 'Verpasste Kilometer musst du nicht nachholen. Der Plan läuft normal weiter.' };
    a.run = { k: e.orig, km };
    return {
      a,
      t: `Am ${nice(e.date)} läufst du ${de(km)} statt ${de(e.km)} km. Mehr wäre zu viel auf einmal.`.replace(
        'läufst',
        l.sp == 'run' && !PF() ? 'läufst' : l.sp == 'swim' ? 'schwimmst' : 'fährst',
      ),
    };
  }
  return { a: null, t: 'Der Plan läuft normal weiter.' };
}
// Freier Tag in dieser Woche, wenn danach noch ein Ruhetag bleibt
function freeDay(d) {
  const m = mon(today()),
    o = [];
  let rest = 0;
  for (let i = 0; i < 7; i++) {
    const k = add(m, i),
      b = planned(k).filter(s => !s.re).length + W.filter(w => w.date == k).length;
    if (!b) {
      rest++;
      if (k >= today() && k > d) o.push(k);
    }
  }
  return rest > 1 ? o[0] : null;
}
const missed = () => {
  const m = mon(today()),
    o = [];
  if (!S.start) return o;
  const w = week(m);
  for (const k in w.days) {
    const s = w.days[k],
      d = k.slice(0, 10);
    if (
      d < today() &&
      d >= S.start &&
      d >= (S.neuab || '') &&
      !s.fix &&
      !s.race &&
      !S.moved?.[k] &&
      !W.some(x => x.plan == k || (x.date == d && sportOf(x) == sportOf(s))) &&
      !illOn(d)
    )
      o.push({ ...s, date: d, orig: k });
  }
  // Verschoben und dann doch nicht geschafft
  for (const k in S.moved) {
    const d = S.moved[k],
      s = S.movedS?.[k];
    if (s && d >= m && d < today() && !s.fix && !s.race && !illOn(d) && !W.some(x => x.plan == k))
      o.push({ ...s, date: d, orig: k });
  }
  return o.sort((a, b) => (a.date < b.date ? 1 : -1));
};

// ---------- Stärkung im Plan: S.reha = [{id,z,sets,reps}], S.rehaN Tage pro Woche
const rehaOk = id => {
  const x = XD[id];
  return !!x && hasEq(x) && (!PF() || x.f.includes('r') || ['wiso', 'squeezeb', 'nod', 'shsq'].includes(id));
};
const painH = id =>
  !noP &&
  near2(wkM) &&
  actP().some(p => {
    const own = ZN[p.z].ex.find(e => e.id == id),
      l = plv(p);
    return own ? l >= 6 || (l >= 4 && own.g > 1) : l >= 4 && hitX(p, XD[id]);
  });
const rehaList = z => ZN[z].ex.filter(e => rehaOk(e.id));
const rehaOn = r => {
  if (!rehaOk(r.id) || akut()) return false;
  const x = XD[r.id];
  return !actP().some(
    p =>
      (plv(p) >= 6 && (p.z == r.z || hitX(p, x))) ||
      (p.z != r.z && plv(p) >= 4 && hitX(p, x) && !ZN[p.z].ex.some(e => e.id == r.id)),
  );
};
let RC = {},
  RCr = '';
function rehaDays(m) {
  if (RCr != rev + today()) {
    RC = {};
    RCr = rev + today();
  }
  if (RC[m]) return RC[m];
  const n = cap(num(S.rehaN) || 3, 1, 7),
    w = S.start ? week(m).days : {},
    g = Array(7).fill(0);
  for (const k in w) {
    const i = diff(m, k.slice(0, 10)),
      s = w[k];
    if (!s.fix && !s.race) g[i] = Math.max(g[i], s.type == 'gym' ? 2 : 1);
  }
  let b = 0,
    bs = -1e9;
  for (let x = 0; x < 128; x++) {
    const a = [0, 1, 2, 3, 4, 5, 6].filter(i => (x >> i) & 1);
    if (a.length != n) continue;
    let v = 0;
    a.forEach((i, q) => {
      v += g[i] * 1.1;
      const z = a[(q + 1) % n],
        dd = (z - i + 7) % 7 || 7;
      v -= dd < 2 ? 3 : dd < 3 ? 0 : dd > 3 ? (dd - 3) * 0.8 : 0;
    });
    if (v > bs + 1e-9) {
      bs = v;
      b = a;
    }
  }
  return (RC[m] = b.map ? b.map(i => add(m, i)) : []);
}
function rehaEx(d) {
  const l = (S.reha || []).filter(rehaOn);
  if (!l.length) return [];
  const i = rehaDays(mon(d)).indexOf(d),
    o = ((i < 0 ? 0 : i) * 5) % l.length;
  return [...l.slice(o), ...l.slice(0, o)]
    .slice(0, 5)
    .map(r => ({ id: r.id, sets: r.sets, reps: r.reps, kg: lastEx(r.id) ? nextKg(r.id, r.reps) : null, re: 1 }));
}
function rehaIn(o, date) {
  if (
    date < today() ||
    (illOn(date) && (S.ill.k != 'leicht' || S.ill.rf)) ||
    !(S.reha || []).length ||
    !rehaDays(mon(date)).includes(date) ||
    S.moved?.[date + '#r'] ||
    S.goals.some(g => g.date && ['end', 'lift', 'own'].includes(g.k) && diff(date, g.date) >= 0 && diff(date, g.date) < 3)
  )
    return o;
  const ids = S.reha.map(r => r.id);
  if (W.some(w => w.date == date && (w.plan == date + '#r' || (w.ex || []).some(e => ids.includes(e.id))))) return o;
  const ex = rehaEx(date);
  if (!ex.length) return o;
  const t = Math.round(ex.reduce((a, e) => a + e.sets, 0) * 1.4),
    i = o.findIndex(s => s.type == 'gym' && !s.fix && !s.race && (s.min || 60) - t >= 25);
  if (i >= 0) {
    const g = o[i],
      k = ex.filter(e => !g.ex.some(x => x.id == e.id)),
      z = fitT(g.ex, (g.min || 60) - t);
    return o.map((s, j) => (j == i ? { ...g, ...z, ex: [...z.ex, ...k], est: Math.min(g.min || 60, z.est + t) } : s));
  }
  return [...o, rehaSes(date, ex)];
}
const rehaSes = (date, ex = rehaEx(date)) => {
  const z = [...new Set(ex.map(e => S.reha.find(r => r.id == e.id)?.z))];
  return ex.length
    ? {
        type: 'gym',
        sport: 'Physiotherapie',
        title: z.length == 1 && ZN[z[0]] ? 'Stärkung ' + ZN[z[0]].n : 'Stärkung',
        ex,
        re: 1,
        est: 3 + Math.round(ex.reduce((a, e) => a + e.sets, 0) * 1.4),
        min: 30,
        time: '',
        date,
        orig: date + '#r',
      }
    : null;
};

// ---------- Supplemente im Essensplan. b = Grund, warum es kein Plus gibt
const isT = d => planned(d).some(s => !s.re) || W.some(w => w.date == d),
  u18 = () => age() && age() < 18,
  // Essen ohne Kalorien: auf Wunsch, unter 18 immer
  ohneZ = () => !!S.sp.calm || !!u18();
const minor = 'Unter 18 nur nach ärztlicher Rücksprache.',
  calmM = 'Im ruhigen Modus erst mit deiner Praxis klären.',
  nurArzt = () => (u18() ? minor : gentle() ? calmM : '');
const SX = {
  kre: { i: 0, dose: () => '3 bis 5 g', when: 'Zu einer Mahlzeit, jeden Tag', b: nurArzt },
  kof: {
    i: 1,
    dose: () => `${de(Math.floor(Math.min(200, 3 * bw()) / 10) * 10, 0)} mg`,
    when: '60 Minuten vor dem Training',
    tr: 1,
    b: nurArzt,
  },
  nit: { i: 2, dose: () => '310 bis 560 mg Nitrat', when: '2 bis 3 Stunden vor harten Ausdauereinheiten', tr: 2, b: nurArzt },
  bet: { i: 3, dose: () => `${de(Math.min(6.4, (65 * bw()) / 1e3))} g`, when: 'Aufgeteilt in Portionen bis 1,6 g', b: nurArzt },
  eiw: {
    i: 4,
    dose: () => `30 g ${pea() ? 'Erbsenprotein' : 'Whey'}`,
    when: 'Als Snack oder nach dem Training',
    k: 115,
    p: 23,
    b: () => (u18() ? 'Unter 18 reicht normales Essen.' : gentle() ? calmM : ''),
  },
  vd: {
    i: 5,
    dose: () => (S.sp.diet == 'vegan' ? '800 IE (20 µg), aus Flechten' : '800 IE (20 µg)'),
    when: 'Zu einer Mahlzeit mit etwas Fett',
    b: nurArzt,
  },
  eis: { i: 6, b: () => 'Kein Plus ohne Blutwert. Erst in der Praxis bestimmen lassen.' },
  om3: {
    i: 7,
    dose: () =>
      `${['veg', 'vegan'].includes(S.sp.diet) || S.sp.alg.includes('fi') ? 'Algenöl' : 'Fischöl oder Algenöl'}, höchstens 1,5 g EPA und DHA`,
    when: 'Zu einer Mahlzeit',
    b: nurArzt,
  },
  oel: { i: 8, dose: () => '1 Esslöffel (10 g)', when: 'Zum Salat oder zum Kochen', k: 90, p: 0, b: () => '' },
  vc: { i: 9, b: () => 'Kein Plus: Obst und Gemüse reichen meist, hohe Dosen können Fortschritte bremsen.' },
  kol: {
    i: 10,
    dose: () => (S.sp.diet == 'pesc' ? '10 g Fischkollagen mit 50 mg Vitamin C' : '10 bis 15 g mit 50 mg Vitamin C'),
    when: 'Etwa eine Stunde vor den Stärkungsübungen',
    b: () =>
      ['veg', 'vegan'].includes(S.sp.diet)
        ? 'Kollagen und Gelatine sind tierisch und passen nicht zu deiner Ernährung.'
        : S.sp.diet == 'pesc' && S.sp.alg.includes('fi')
          ? 'Ohne Fisch und Fleisch gibt es kein passendes Kollagen.'
          : nurArzt(),
  },
  // Vegan geht nicht ohne B12. Deshalb steht es dann ganz oben und auch im ruhigen Modus und unter 18 ein Hinweis statt Schweigen
  b12: {
    i: 11,
    dose: () => 'Bis 25 µg',
    when: 'Jeden Tag, dauerhaft',
    b: () =>
      !['veg', 'vegan'].includes(S.sp.diet)
        ? 'Mit Fleisch, Fisch, Milch und Eiern bist du meist gut versorgt.'
        : nurArzt()
          ? `${S.sp.diet == 'vegan' ? 'Bei veganer Ernährung nötig. ' : ''}Besprich die Menge mit deiner Praxis.`
          : '',
  },
};
const pea = () => S.sp.diet == 'vegan' || S.sp.alg.includes('mi');
// Koffein am Abend stört den Schlaf: nur, wenn heute eine Einheit vor 17 Uhr oder ohne feste Zeit ansteht
const kofSpaet = d => {
  const l = planned(d).filter(s => !s.re);
  return l.length > 0 && l.every(s => s.time >= '17:00');
};
const suppL = d =>
  (S.supp || [])
    .filter(k => SX[k] && !SX[k].b())
    .filter(k => !SX[k].tr || (SX[k].tr == 1 ? isT(d) : planned(d).some(s => s.sp && (s.hard || s.race))));
const suppK = () => (S.supp || []).filter(k => SX[k]?.k && !SX[k].b()).reduce((a, k) => [a[0] + SX[k].k, a[1] + SX[k].p], [0, 0]);

// ---------- Gewichtsziel prüfen: null, wenn es passt, sonst {t Grund, d frühestes sinnvolles Datum}
function bwZiel(von, bis, date, p = S.profile) {
  const h = num(p.height) / 100,
    a = num(p.age),
    ab = bis < von,
    w = Math.max(1, diff(today(), date) / 7),
    r = Math.abs(bis / von - 1);
  if (ab) {
    if (a && a < 18) return { t: 'Unter 18 gibt es hier kein Ziel zum Abnehmen. Dein Körper wächst noch und braucht Energie.' };
    if (!a || !h) return { t: 'Trag dafür noch Alter und Größe ein.' };
    if (bis / h ** 2 < 18.5)
      return { t: 'Dieses Zielgewicht wäre Untergewicht. Besprich das bitte mit einer Ärztin oder einem Arzt.' };
    if (gentle()) return { t: 'Abnehmen besprichst du in deiner Situation bitte ärztlich.' };
    if (a >= 65 && von / h ** 2 < 30)
      return { t: 'Ab 65 kostet Abnehmen leicht Muskeln und Knochen. Besprich das bitte in deiner Praxis.' };
  }
  // Höchstens 1 % in der Woche runter oder 0,5 % rauf. Der Vorschlag rechnet mit zwei Dritteln davon
  const mx = ab ? 0.01 : 0.005;
  return r / w > mx ? { t: '', d: add(today(), Math.ceil((r / (mx * 0.67)) * 7)) } : null;
}
