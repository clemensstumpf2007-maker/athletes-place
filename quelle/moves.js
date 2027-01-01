// athletesplace Pro: Ausführung. Bewegte Figur (Seitenansicht) aus zwei Haltungen und eine klare Anleitung für jede Übung.
// Haltung: Kopf, Schulter, Ellbogen, Hand, Hüfte, Knie, Fuß als x,y in einem Feld von 200 × 150. Boden bei y=138
const PO = s => s.split(' ').map(p => p.split(',').map(Number));
const FIG = {
  squat: ['100,24 100,42 108,58 104,44 98,82 102,110 98,136', '96,52 98,68 110,82 104,70 76,104 110,106 98,136', 'lh'],
  gob: ['100,24 100,42 110,58 114,48 98,82 102,110 98,136', '98,50 98,68 112,82 116,72 78,104 112,106 98,136', 'ball'],
  hinge: ['100,24 100,42 101,62 102,82 98,82 101,110 98,136', '134,56 122,68 121,90 120,112 78,84 98,110 98,136', 'lh'],
  thrust: ['44,74 56,82 66,94 80,96 92,118 118,104 120,136', '40,76 54,82 66,82 84,78 96,84 122,96 120,136', 'lh', 'bench'],
  bridge: ['36,128 50,130 66,134 82,135 92,130 116,102 122,136', '36,128 50,129 66,134 82,135 94,102 120,100 122,136'],
  lunge: [
    '100,26 100,44 104,62 104,80 100,82 104,110 104,136',
    '104,48 104,66 108,84 108,102 102,104 130,108 130,136',
    'kh',
    'back',
  ],
  hp: ['40,92 58,94 60,72 60,50 100,96 122,112 122,136', '40,92 58,94 74,104 62,84 100,96 122,112 122,136', 'lh', 'bench'],
  pushup: ['44,84 58,92 60,113 60,135 104,108 132,122 160,134', '40,112 54,118 72,112 60,135 104,122 132,130 160,134'],
  vp: ['100,26 100,44 112,58 106,44 100,84 100,110 100,136', '100,30 100,44 104,26 101,6 100,84 100,110 100,136', 'lh'],
  hang: ['100,44 100,56 101,34 100,14 100,96 98,120 88,136', '104,14 100,34 114,38 102,14 98,74 98,98 88,114', 'bar'],
  lat: ['92,50 90,66 98,44 104,24 84,106 112,108 112,136', '90,48 88,66 100,82 104,64 84,106 112,108 112,136', 'cab', 'seat'],
  row: ['86,52 84,70 104,78 122,84 78,106 108,108 116,136', '78,50 78,68 74,90 94,86 78,106 108,108 116,136', 'cab', 'seat'],
  bent: ['136,54 122,66 122,88 122,110 82,82 100,110 98,136', '136,54 122,66 106,66 114,86 82,82 100,110 98,136', 'lh'],
  invrow: ['50,104 64,108 64,84 64,60 106,118 134,126 160,136', '48,72 62,76 78,88 64,60 106,98 134,116 160,136', 'bar'],
  curl: ['100,24 100,42 100,64 104,84 100,84 100,110 100,136', '100,24 100,42 100,64 112,46 100,84 100,110 100,136', 'kh'],
  tri: ['100,24 98,42 100,64 114,50 98,84 100,110 100,136', '100,24 98,42 100,64 104,84 98,84 100,110 100,136', 'cabt'],
  over: ['100,28 100,46 106,24 88,30 100,86 100,110 100,136', '100,28 100,46 104,24 104,4 100,86 100,110 100,136', 'kh'],
  raise: ['100,24 100,42 103,62 105,82 100,84 100,110 100,136', '100,24 100,42 120,44 140,42 100,84 100,110 100,136', 'kh'],
  fly: ['40,92 58,94 60,74 60,54 100,96 122,112 122,136', '40,92 58,94 44,84 28,78 100,96 122,112 122,136', 'kh', 'bench'],
  face: ['94,26 94,44 114,42 134,40 92,84 100,110 100,136', '92,26 92,44 78,38 92,28 92,84 100,110 100,136', 'cab'],
  ext: ['92,48 90,66 94,86 92,104 84,104 114,104 114,134', '92,48 90,66 94,86 92,104 84,104 114,104 142,98', 'roll', 'seat'],
  legc: ['38,92 54,96 48,112 40,120 98,98 126,98 154,98', '38,92 54,96 48,112 40,120 98,98 126,98 128,70', 'roll', 'bench'],
  calf: ['100,28 100,46 104,64 104,84 100,86 100,112 98,138', '100,16 100,34 104,52 104,72 100,74 100,100 100,126', 'kh'],
  legp: ['46,78 58,90 70,104 82,112 84,118 100,92 120,84', '46,78 58,90 70,104 82,112 84,118 112,96 142,74', 'plate', 'seat'],
  plank: ['44,96 58,102 60,134 78,135 104,108 132,120 160,134', '44,94 58,100 60,134 78,135 104,106 132,119 160,134'],
  splank: ['46,88 58,98 60,134 78,135 104,118 132,128 160,136', '46,86 58,94 60,134 78,135 104,108 132,121 160,136'],
  crunch: ['40,122 54,128 64,116 52,112 94,132 118,104 124,136', '56,100 64,114 76,104 64,96 94,132 118,104 124,136'],
  legr: ['36,128 52,130 68,134 84,135 94,132 124,132 154,130', '36,128 52,130 68,134 84,135 94,130 100,100 104,70'],
  hangk: ['100,40 100,54 101,32 100,12 100,94 100,118 96,140', '100,40 100,54 101,32 100,12 98,92 124,84 120,108', 'bar'],
  dbug: ['36,128 52,130 54,110 54,90 92,130 94,102 118,102', '36,128 52,130 40,118 24,110 92,130 120,122 148,120'],
  bdog: ['50,88 64,92 64,114 64,135 108,92 110,136 134,136', '48,84 64,90 44,86 24,82 108,90 136,88 164,86', '', 'kneel'],
  swing: ['130,62 118,72 108,90 92,100 80,86 100,110 98,136', '100,24 100,42 118,48 136,48 98,82 101,110 98,136', 'ball'],
  carry: ['100,24 100,42 101,62 101,82 100,82 112,108 112,136', '102,24 102,42 103,62 103,82 102,82 90,108 84,134', 'kh'],
  jump: ['98,56 98,72 88,88 78,100 78,104 108,106 98,136', '104,4 102,22 112,6 118,-8 100,60 102,86 98,112'],
  dip: ['100,32 98,50 98,70 100,90 96,90 104,112 90,132', '104,56 100,72 82,76 100,90 96,108 108,122 94,132', 'rail'],
  clean: ['128,58 118,70 118,92 118,114 78,92 104,108 98,136', '100,20 100,38 112,46 106,36 98,80 102,108 98,134', 'lh'],
  clam: ['40,118 56,122 66,132 80,134 98,126 122,126 106,134', '40,118 56,122 66,132 80,134 98,126 116,100 106,134'],
  abd: ['40,118 56,122 66,132 80,134 98,126 126,128 154,130', '40,118 56,122 66,132 80,134 98,126 126,108 152,92'],
  bal: ['100,24 100,42 116,52 130,60 100,82 101,110 100,136', '101,24 100,42 118,48 134,50 100,82 101,110 100,136', '', 'lift'],
  sit: ['100,42 98,60 104,80 114,92 96,102 126,104 126,136', '101,42 99,60 104,80 114,92 96,102 126,104 126,136', '', 'seat'],
  rot: ['100,24 100,42 100,64 116,64 100,84 100,110 100,136', '100,24 100,42 100,64 86,60 100,84 100,110 100,136', 'cab'],
  wrist: ['80,46 82,64 92,88 118,92 78,108 108,108 108,136', '80,46 82,64 92,88 118,80 78,108 108,108 108,136', 'kh', 'seat'],
  cat: ['50,96 64,94 64,114 64,135 108,92 110,136 134,136', '52,108 64,86 64,114 64,135 108,86 110,136 134,136'],
  wall: ['88,42 86,60 86,80 94,92 86,102 118,102 118,136', '88,42 86,60 86,80 94,92 86,102 118,102 118,136', '', 'wall'],
  hstand: ['100,112 100,96 100,116 100,136 100,56 100,30 100,4', '100,124 100,108 114,122 100,136 100,66 100,38 100,10'],
  lever: ['56,58 72,60 86,38 100,16 114,60 140,60 166,60', '60,64 74,66 88,40 100,16 114,72 140,76 166,78', 'bar'],
};
const FM = {
  squat: 'squat fsquat bsqs pendsq hack vsquat zerch paussq boxsq ohsq beltsq thruster',
  gob: 'gsquat dbsq sumosq box bsquat pist shrimp sissy wall',
  hinge: 'dead sumo trap rdl sldl gm defd rackp kbdl slrdl cpt hyper rhyper cpull tire atlas',
  thrust: 'thrust ahip slthr',
  bridge: 'bridge sbridge hbridge frogp slidec isoham blegc addsq',
  lunge: 'bulg lunge rlunge step ssq wlunge llunge clunge cossack sandb sled sldown hipfl skater',
  hp: 'bench dbench incl dincl mpress smithb decl pecdeck cgb floorp squeeze bpress jm skull',
  pushup: 'push kpush dpush wpush apush ppush rpush cpush dia scpush pike',
  vp: 'press dpress mshould land bshould smithp arnold pushp jerk kbpress zpress wslide',
  hang: 'pull chin apull npull wpull lpull apullm mu rmu dhang scapp hangb',
  lat: 'lat blat clat ulat sulat spull',
  row: 'crow brow mrow hrow scrow crrow sledp',
  bent: 'row drow tbar pend seal kroc rene trow',
  invrow: 'inv ringr',
  curl: 'curl hcurl ccurl preac mcurl incurl conc rcurl bcurl',
  tri: 'tri rope kick mtri',
  over: 'over cover pullov',
  raise: 'side front cside mside upr shrug',
  fly: 'fly dfly ifly hcfly lcfly cfly',
  face: 'face rear crear bpa ytw shsq',
  ext: 'legx tke quadset spsq',
  legc: 'legc slegc stlegc nord ghr',
  calf: 'calf scalf dcalf donk eccalf slcalf cisoh towcalf pogo tib',
  legp: 'legp sislegp hlegp',
  plank: 'plank bear mount planche burpee manm bbj wheel devil',
  splank: 'splank cope',
  crunch: 'crunch mcrunch ccrunch vup curlup bicyc rtwist rust mtwist',
  legr: 'legrl rcrunch dflag hollow',
  hangk: 'legr kneer toes captain flag',
  dbug: 'dbug',
  bdog: 'bdog',
  swing: 'swing kbclean kbsn bslam rmed hrope',
  carry: 'farmer suit ohcar yoke sideb tgu',
  jump: 'jsq boxj broadj depthj',
  dip: 'dip bdip mdip rdip lsit',
  clean: 'clean snatch hclean cj',
  clam: 'clam',
  abd: 'sabd bwalk kickb abd add',
  bal: 'bal foot evers',
  sit: 'scalfb nod niso neckm squeezeb wiso isor',
  rot: 'pallof wchop exrot',
  wrist: 'wext wflex prosup wroll gripp',
  cat: 'catcow bridgeg',
  wall: 'wsit',
  hstand: 'hold hspu crow1',
  lever: 'flev bleve',
};
const FOF = {};
for (const k in FM) for (const i of FM[k].split(' ')) FOF[i] = k;
const figOf = id =>
  FOF[id] ||
  { hp: 'hp', vp: 'vp', vz: 'lat', hz: 'row', sq: 'squat', hi: 'hinge', lu: 'lunge', co: 'plank', iso: 'curl', re: 'sit' }[
    XD[id].p
  ];
function fig(id) {
  const f = FIG[figOf(id)],
    a = PO(f[0]),
    b = PO(f[1]),
    q = f[2],
    ex = f[3],
    an = (at, x, y) =>
      `<animate attributeName="${at}" dur="3.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.12;.45;.58;1" keySplines=".4 0 .3 1;.5 0 .3 1;.4 0 .3 1;.4 0 .4 1" values="${x};${x};${y};${y};${x}"/>`,
    L = (i, j, w, c) =>
      `<line x1="${a[i][0]}" y1="${a[i][1]}" x2="${a[j][0]}" y2="${a[j][1]}" stroke="${c}" stroke-width="${w}">${an('x1', a[i][0], b[i][0]) + an('y1', a[i][1], b[i][1]) + an('x2', a[j][0], b[j][0]) + an('y2', a[j][1], b[j][1])}</line>`,
    C = (i, r, c, dx = 0, dy = 0, x = '') =>
      `<circle cx="${a[i][0] + dx}" cy="${a[i][1] + dy}" r="${r}" fill="${c}" ${x}>${an('cx', a[i][0] + dx, b[i][0] + dx) + an('cy', a[i][1] + dy, b[i][1] + dy)}</circle>`;
  const tq =
    q == 'lh'
      ? C(3, 15, '#0a0b0b', 0, 0, 'stroke="var(--red)" stroke-width="5"') + C(3, 4, 'var(--red)')
      : q == 'kh'
        ? C(3, 8, 'var(--red)')
        : q == 'ball'
          ? C(3, 10, 'var(--red)', 0, 4)
          : q == 'roll'
            ? C(6, 7, 'var(--red)')
            : q == 'plate'
              ? `<line x1="${a[6][0] + 4}" y1="${a[6][1] - 22}" x2="${a[6][0] + 18}" y2="${a[6][1] + 18}" stroke="var(--red)" stroke-width="7">${an('x1', a[6][0] + 4, b[6][0] + 4) + an('y1', a[6][1] - 22, b[6][1] - 22) + an('x2', a[6][0] + 18, b[6][0] + 18) + an('y2', a[6][1] + 18, b[6][1] + 18)}</line>`
              : q == 'cab'
                ? `<line x1="${a[3][0]}" y1="${a[3][1]}" x2="190" y2="${a[3][1]}" stroke="var(--red)" stroke-width="3">${an('x1', a[3][0], b[3][0]) + an('y1', a[3][1], b[3][1])}</line>`
                    .replace('x2="190"', figOf(id) == 'lat' ? 'x2="104"' : 'x2="190"')
                    .replace(/y2="[^"]+"/, figOf(id) == 'lat' ? 'y2="0"' : `y2="${a[3][1]}"`) + C(3, 5, 'var(--red)')
                : q == 'cabt'
                  ? `<line x1="${a[3][0]}" y1="${a[3][1]}" x2="118" y2="0" stroke="var(--red)" stroke-width="3">${an('x1', a[3][0], b[3][0]) + an('y1', a[3][1], b[3][1])}</line>` +
                    C(3, 5, 'var(--red)')
                  : '';
  const st =
      q == 'bar'
        ? '<line x1="60" y1="12" x2="140" y2="12" stroke="var(--red)" stroke-width="6"/>'.replace(
            /12/g,
            figOf(id) == 'invrow' ? '60' : '12',
          )
        : q == 'rail'
          ? '<path d="M76 92H128M102 92V138" stroke="var(--red)" stroke-width="5" fill="none"/>'
          : '',
    bn =
      ex == 'bench'
        ? figOf(id) == 'thrust'
          ? '<path d="M22 90H62M30 90V138M56 90V138" stroke="#4a5050" stroke-width="7" fill="none"/>'
          : '<path d="M26 104H112M40 104V138M98 104V138" stroke="#4a5050" stroke-width="7" fill="none"/>'
        : ex == 'seat'
          ? '<path d="M62 114H104M82 114V138" stroke="#4a5050" stroke-width="7" fill="none"/>'
          : ex == 'wall'
            ? '<path d="M76 10V138" stroke="#4a5050" stroke-width="7"/>'
            : '';
  const far =
    ex == 'back'
      ? L(4, 5, 9, 'none').replace(/<line[\s\S]*/, '') +
        `<g stroke="#777d7a" stroke-width="10"><line x1="100" y1="82" x2="96" y2="110">${an('x1', 100, 102) + an('y1', 82, 104) + an('x2', 96, 92) + an('y2', 110, 130)}</line><line x1="96" y1="110" x2="92" y2="136">${an('x1', 96, 92) + an('y1', 110, 130) + an('x2', 92, 66) + an('y2', 136, 134)}</line></g>`
      : ex == 'kneel'
        ? '<g stroke="#777d7a" stroke-width="10"><line x1="108" y1="92" x2="110" y2="134"/><line x1="110" y1="136" x2="134" y2="136"/><line x1="64" y1="94" x2="64" y2="134"/></g>'
        : ex == 'lift'
          ? '<g stroke="#777d7a" stroke-width="10"><line x1="100" y1="82" x2="116" y2="104"/><line x1="116" y1="104" x2="98" y2="120"/></g>'
          : '';
  return `<svg class="fig" viewBox="0 -14 200 164" role="img" aria-label="Bewegung: ${esc(EX[id])}"><path d="M8 141H192" stroke="#ecece6" stroke-width="4" stroke-dasharray="26 9 40 7"/>${bn}${st}<g stroke-linecap="round" fill="none">${far}${L(4, 5, 13, '#ecece6')}${L(5, 6, 11, '#ecece6')}${L(1, 4, 19, '#ecece6')}</g>${C(0, 11, '#ecece6')}${tq}<g stroke-linecap="round" fill="none">${L(1, 2, 9, '#0a0b0b')}${L(2, 3, 8, '#0a0b0b')}${L(1, 2, 6.5, '#c9cdc6')}${L(2, 3, 5.5, '#c9cdc6')}</g>${C(6, 6, 'var(--red)', 4, 1)}</svg>`;
}
// Anleitung: Start | Bewegung | Fertig | typische Fehler
const GD = {
  hp: [
    'Lege dich stabil hin, Füße fest am Boden. Schulterblätter nach hinten unten.',
    'Last in zwei bis drei Sekunden zur unteren Brust senken. Unterarme bleiben senkrecht, Ellbogen etwa 45 bis 70 Grad vom Körper.',
    'Kurz berühren, dann kraftvoll nach oben drücken und ausatmen.',
    'Ellbogen ganz nach außen; Gesäß hebt ab; Last prallt auf der Brust ab',
  ],
  pushup: [
    'Hände etwas breiter als die Schultern, Körper eine Linie von Kopf bis Ferse.',
    'Als Ganzes absenken, Ellbogen schräg nach hinten, bis die Brust knapp über dem Boden ist.',
    'Boden wegdrücken, oben die Arme strecken.',
    'Hüfte hängt durch; Kopf schiebt sich vor; nur halbe Tiefe',
  ],
  vp: [
    'Last auf Schulterhöhe, Handgelenke über den Ellbogen, Gesäß und Bauch fest.',
    'Gerade nach oben drücken, Kopf erst zurück, dann unter die Last schieben.',
    'Oben Arme strecken, langsam wieder bis zur Schulter senken.',
    'Hohlkreuz; Knie federn mit; Last wandert nach vorn',
  ],
  hang: [
    'Griff etwas breiter als die Schultern, ruhig hängen, Schultern aktiv nach unten.',
    'Ellbogen Richtung Rippen ziehen, Brust zur Stange.',
    'Kinn über die Stange, dann in zwei bis drei Sekunden bis zu gestreckten Armen ablassen.',
    'Schwung aus den Beinen; halbe Wiederholungen; Schultern rutschen zu den Ohren',
  ],
  lat: [
    'Oberschenkel fixieren, Brust raus, leicht zurücklehnen.',
    'Schulterblätter nach unten, dann die Ellbogen vor dem Körper nach unten ziehen.',
    'Stange zur oberen Brust, kurz halten, langsam nach oben führen.',
    'Zug hinter den Nacken; Oberkörper schaukelt; Zug nur aus den Armen',
  ],
  row: [
    'Aufrecht sitzen, Knie leicht gebeugt, Schultern tief.',
    'Ellbogen eng am Körper nach hinten ziehen, Schulterblätter zusammen.',
    'Eine Sekunde halten, dann Arme langsam strecken, ohne rund zu werden.',
    'Oberkörper pendelt; Schultern ziehen hoch; Griff endet zu früh',
  ],
  bent: [
    'Hüfte nach hinten, Oberkörper stark geneigt, Rücken gerade, Blick zum Boden.',
    'Last zum Bauchnabel ziehen, Ellbogen nah am Körper.',
    'Oben kurz halten, dann kontrolliert absenken.',
    'Rücken rundet; Schwung aus den Knien; Oberkörper richtet sich auf',
  ],
  invrow: [
    'Unter die Stange legen, Körper gestreckt, Fersen am Boden.',
    'Brust zur Stange ziehen, Schulterblätter zusammen.',
    'Kurz halten, langsam bis zu gestreckten Armen.',
    'Hüfte hängt; Kinn zieht vor; Ellbogen zu weit außen',
  ],
  squat: [
    'Füße schulterbreit, Zehen leicht nach außen. Tief einatmen, Rumpf fest.',
    'Hüfte und Knie gleichzeitig beugen, Knie folgen den Zehen, ganzer Fuß bleibt am Boden.',
    'So tief, wie der Rücken gerade bleibt, am besten Hüfte unter Kniehöhe. Dann kraftvoll hoch.',
    'Knie fallen nach innen; Fersen heben ab; Rücken rundet unten',
  ],
  gob: [
    'Füße schulterbreit, Brust aufrecht, Gewicht nah am Körper.',
    'Zwischen die Fersen setzen, Knie nach außen über die Zehen.',
    'Unten kurz Spannung halten, dann den Boden wegdrücken.',
    'Oberkörper kippt vor; Knie nach innen; Fersen heben ab',
  ],
  hinge: [
    'Füße hüftbreit, Last nah am Bein, Rücken gerade, Bauch fest.',
    'Hüfte weit nach hinten schieben, Knie nur leicht beugen, Last gleitet am Bein.',
    'Bis du Zug hinten im Bein spürst, dann Hüfte nach vorn und aufrecht stehen.',
    'Rücken rundet; Last entfernt sich vom Bein; Überstrecken am Ende',
  ],
  thrust: [
    'Schulterblätter auf der Bank, Füße so, dass die Schienbeine oben senkrecht stehen.',
    'Durch die Fersen drücken, Hüfte heben, Kinn Richtung Brust.',
    'Oben Gesäß eine Sekunde fest anspannen, langsam senken.',
    'Hohlkreuz oben; Füße zu weit weg; Kopf fällt nach hinten',
  ],
  bridge: [
    'Rückenlage, Füße hüftbreit, Fersen nah am Gesäß.',
    'Becken leicht kippen, Hüfte heben, bis Knie, Hüfte, Schulter eine Linie sind.',
    'Zwei Sekunden halten, Wirbel für Wirbel ablegen.',
    'Druck aus dem Rücken statt aus dem Gesäß; Knie fallen auseinander',
  ],
  lunge: [
    'Hüftbreit stehen wie auf Schienen, Oberkörper aufrecht.',
    'Senkrecht absenken, bis das hintere Knie fast den Boden berührt.',
    'Durch den ganzen vorderen Fuß hochdrücken.',
    'Füße auf einer Linie; Knie kippt nach innen; Abstoß vom hinteren Bein',
  ],
  curl: [
    'Aufrecht stehen, Ellbogen seitlich am Körper.',
    'Nur den Unterarm bewegen, Hand nach oben drehen.',
    'Oben anspannen, in drei Sekunden absenken und ganz strecken.',
    'Ellbogen wandert vor; Schwung aus dem Rücken; unten nicht gestreckt',
  ],
  tri: [
    'Oberarme fest am Körper, leicht vorbeugen.',
    'Unterarme nach unten drücken, bis die Arme gestreckt sind.',
    'Kurz halten, langsam bis 90 Grad zurück.',
    'Ellbogen wandern; Oberkörper drückt mit; Schultern rollen vor',
  ],
  over: [
    'Ellbogen zeigen nach vorn oben, Bauch fest.',
    'Last hinter dem Kopf langsam senken, Oberarme bleiben ruhig.',
    'Arme strecken, ohne die Ellbogen zu öffnen.',
    'Hohlkreuz; Ellbogen fallen auseinander; zu schweres Gewicht',
  ],
  raise: [
    'Leicht vorgebeugt, Ellbogen weich, Schultern tief.',
    'Arme etwas vor dem Körper bis Schulterhöhe heben.',
    'Kurz halten, in zwei bis drei Sekunden senken.',
    'Schwung; Schultern ziehen hoch; Arme über Schulterhöhe',
  ],
  fly: [
    'Schulterblätter nach hinten unten, Ellbogen leicht gebeugt.',
    'Arme in weitem Bogen öffnen, bis die Brust sich dehnt.',
    'Im selben Bogen schließen, als würdest du einen Baum umarmen.',
    'Zu tief für die Schulter; aus dem Fly wird ein Drücken',
  ],
  face: [
    'Zug auf Gesichtshöhe, Arme gestreckt, Rippen unten.',
    'Hände Richtung Stirn ziehen und nach außen drehen, Ellbogen hoch.',
    'Schulterblätter zusammen, eine Sekunde halten.',
    'Zu viel Gewicht; Hohlkreuz; Kinn schiebt vor',
  ],
  ext: [
    'Knie auf Höhe der Drehachse, Rücken angelehnt.',
    'Beine langsam strecken, Zehen zu dir.',
    'Oben eine Sekunde anspannen, drei Sekunden senken.',
    'Schwung; Gesäß hebt ab; Bewegung endet zu früh',
  ],
  legc: [
    'Hüfte fest auf der Unterlage, Rolle knapp über der Ferse.',
    'Fersen Richtung Gesäß ziehen.',
    'Kurz halten, drei Sekunden bis fast gestreckt zurück.',
    'Hüfte hebt ab; Gewicht fällt zurück; halbe Bewegung',
  ],
  calf: [
    'Ballen auf die Stufe, Knie fast gestreckt, festhalten erlaubt.',
    'Ferse tief senken, dann so hoch wie möglich auf die Ballen.',
    'Oben eine Sekunde halten, drei Sekunden senken.',
    'Wippen; Fuß kippt nach außen; oben fehlt Höhe',
  ],
  legp: [
    'Rücken und Gesäß fest an der Lehne, Füße schulterbreit.',
    'Knie Richtung Brust, so tief, wie das Gesäß liegen bleibt.',
    'Durch den ganzen Fuß drücken, Knie nicht hart durchstrecken.',
    'Gesäß rollt ab; Knie fallen nach innen; Knie schlagen durch',
  ],
  plank: [
    'Ellbogen unter den Schultern, Körper lang.',
    'Gesäß und Bauch anspannen, Rippen zum Becken ziehen.',
    'Ruhig atmen. Aufhören, sobald die Hüfte sinkt.',
    'Hüfte hängt durch; Gesäß zu hoch; Luft anhalten',
  ],
  splank: [
    'Ellbogen unter der Schulter, Füße übereinander.',
    'Hüfte heben, bis der Körper eine Linie ist.',
    'Halten und atmen, dann Seite wechseln.',
    'Hüfte sinkt; Oberkörper dreht ein; Schulter zieht zum Ohr',
  ],
  crunch: [
    'Lendenwirbelsäule stabil, Blick zur Decke.',
    'Rippen Richtung Becken rollen, Nacken bleibt lang.',
    'Oben ausatmen, langsam zurück.',
    'Ziehen am Kopf; Schwung; Hüftbeuger machen die Arbeit',
  ],
  legr: [
    'Unterer Rücken bleibt flach am Boden.',
    'Beine kontrolliert bewegen, nur so tief, wie der Rücken liegen bleibt.',
    'Ausatmen beim Heben, drei Sekunden senken.',
    'Hohlkreuz; Beine fallen; Luft anhalten',
  ],
  hangk: [
    'Aktiv hängen, Schultern nach unten.',
    'Becken einrollen und Knie oder Beine heben.',
    'Ohne Schwung absenken.',
    'Pendeln; nur die Hüfte beugt; Schultern locker',
  ],
  dbug: [
    'Rückenlage, Arme nach oben, Knie über der Hüfte.',
    'Arm und Gegenbein langsam strecken, Rücken bleibt am Boden.',
    'Ausatmen, zurück, andere Seite.',
    'Rücken hebt ab; zu schnell',
  ],
  bdog: [
    'Hände unter den Schultern, Knie unter der Hüfte.',
    'Gegenüberliegenden Arm und Bein bis zur Waagerechten strecken.',
    'Halten, das Becken bleibt gerade wie ein Tisch.',
    'Hüfte dreht auf; Hohlkreuz',
  ],
  swing: [
    'Füße etwas breiter, Gewicht vor dir, Rücken gerade.',
    'Aus der Hüfte nach hinten schwingen, dann Hüfte explosiv strecken.',
    'Arme sind nur das Seil. Oben Gesäß fest, dann fallen lassen.',
    'Kniebeuge statt Hüfte; Heben mit den Armen; Rücken rundet',
  ],
  carry: [
    'Last mit geradem Rücken aufnehmen, Schultern tief.',
    'Kurze, schnelle Schritte, Blick nach vorn.',
    'Rumpf bleibt ruhig, Last sauber abstellen.',
    'Schultern hängen; Oberkörper kippt; zu große Schritte',
  ],
  jump: [
    'Hüftbreit stehen, Arme nach hinten.',
    'Schnell in die Vierteltiefe, dann explosiv abspringen.',
    'Leise auf dem ganzen Fuß landen, Knie über den Zehen.',
    'Knie fallen nach innen; laute Landung; Springen im müden Zustand',
  ],
  dip: [
    'Arme gestreckt, Schultern tief, Brust stolz.',
    'Langsam senken, bis der Oberarm etwa waagerecht ist.',
    'Hochdrücken, ohne in die Schultern zu sinken.',
    'Schultern rollen vor; zu tief; Schwung',
  ],
  clean: [
    'Stange über dem Mittelfuß, Rücken gerade, Schultern leicht davor.',
    'Ruhig bis zum Knie, dann Hüfte und Beine explosiv strecken.',
    'Schnell unter die Stange, Ellbogen nach vorn, stabil auffangen.',
    'Ziehen mit den Armen zu früh; Stange weit weg; weicher Rumpf',
  ],
  rot: [
    'Seitlich zum Zug stehen, Knie leicht gebeugt.',
    'Gegen den Zug arbeiten, der Rumpf bleibt fest.',
    'Kurz halten, langsam zurück.',
    'Hüfte dreht unkontrolliert mit; zu viel Gewicht',
  ],
  hstand: [
    'Hände schulterbreit, Finger gespreizt, Blick zwischen die Hände.',
    'Schultern aus den Ohren schieben, Rippen und Gesäß fest.',
    'Körper lang machen, kontrolliert absteigen.',
    'Hohlkreuz; gebeugte Arme; Schultern sinken ein',
  ],
  lever: [
    'Schulterblätter nach hinten unten, Arme gestreckt.',
    'Körper als Brett in die Waagerechte bringen, leichtere Form mit angezogenen Knien.',
    'Halten, solange die Linie stimmt.',
    'Hüfte knickt; Arme beugen; zu früh zu schwer',
  ],
};
const guide = id => {
  const g = GD[figOf(id)],
    h = HOW[id];
  return {
    st:
      h && (!g || XD[id].p == 're')
        ? h.replace(/\. /g, '.\n').split('\n')
        : g
          ? g.slice(0, 3)
          : [howOf(id), 'Zwei bis drei Sekunden absenken, kurz halten, ruhig zurück.'],
    x: h && g && XD[id].p != 're' ? h : '',
    er: g && XD[id].p != 're' ? g[3].split('; ') : ['Zu schnell', 'Schmerz stärker als 3 von 10', 'Luft anhalten'],
  };
};
