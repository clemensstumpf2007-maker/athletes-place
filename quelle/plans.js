// athletesplace Pro: Planbibliothek. [Name, Kategorie, Beschreibung, Einheiten, {l Erfahrung 1–3, sp Sportart, eq Ausstattung, w Wochen}]
// Ausdauer-Einheiten mit sub und D steigern sich über die Wochen und richten sich nach deinem Stand.
const E_ = (type, sub, D, title, f = '') => ({ title, type, sub, D, km: D, text: '', f }),
  Sp = (sport, title, text, min = 60) => ({ type: 'other', sport, title, text, min, ex: [] });
const RL = (D, n) =>
  [
    ['easy', 'Lockerer Lauf'],
    ['qual', 'Tempo oder Intervalle'],
    ['easy', 'Lockerer Lauf'],
    ['long', 'Langer Lauf'],
    ['tempo', 'Zweiter Tempolauf'],
    ['easy', 'Regenerationslauf'],
  ]
    .filter((_, i) => ({ 2: [0, 3], 3: [0, 1, 3], 4: [0, 1, 2, 3], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] })[n].includes(i))
    .map(([s, t]) => E_('run', s, D, t));
const BKL = (D, n) =>
    [
      ['easy', 'Lockere Fahrt'],
      ['qual', 'Intervalle'],
      ['long', 'Lange Ausfahrt'],
      ['tempo', 'Schwellenfahrt'],
    ]
      .filter((_, i) => ({ 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] })[n].includes(i))
      .map(([s, t]) => E_('bike', s, D, t)),
  SL = (D, n) =>
    [
      ['easy', 'Technik und locker'],
      ['qual', 'Intervalle'],
      ['long', 'Lange Einheit'],
    ]
      .slice(0, n)
      .map(([s, t]) => E_('swim', s, D, t));
const P_ = (n, k, t, seq, o = {}) => LIB.push([n, k, t, seq, o]);
LIB.forEach(
  (p, i) =>
    (p[4] ??=
      [{ l: 1 }, { l: 2 }, { l: 2 }, { l: 1 }, { l: 2, eq: 'bar' }, { l: 1, sp: 'Laufen' }, { l: 2, sp: 'Laufen' }, { l: 2 }][
        i
      ] || {}),
);
// Kraft und Muskelaufbau
P_(
  'Ganzkörper zweimal',
  'Kraft',
  'Zwei Einheiten für volle Wochen. Alles Wichtige, nichts doppelt.',
  [
    Gy('Ganzkörper A', 'squat:3:6 bench:3:6 crow:3:8 rdl:2:10 side:2:15 plank:2:40'),
    Gy('Ganzkörper B', 'trap:3:5 dincl:3:8 lat:3:8 bulg:2:10 face:2:15 dbug:2:10'),
  ],
  { l: 1 },
);
P_(
  'Ganzkörper dreimal, viele Übungen',
  'Muskelaufbau',
  'Neun Übungen mit je zwei Sätzen, jede Woche dreimal der ganze Körper.',
  [
    Gy(
      'Ganzkörper A',
      'squat:2:8 bench:2:8 crow:2:10 legc:2:12 side:2:15 cable:2:12 curl:2:12 rope:2:12 calf:2:15'.replace('cable', 'lcfly'),
    ),
    Gy('Ganzkörper B', 'rdl:2:8 incl:2:8 lat:2:10 legp:2:12 rear:2:15 mpress:2:12 hcurl:2:12 cover:2:12 plank:2:40'),
    Gy('Ganzkörper C', 'bulg:2:10 dpress:2:8 crrow:2:10 thrust:2:10 fly:2:12 mside:2:15 incurl:2:12 mtri:2:12 ccrunch:2:15'),
  ],
  { l: 2 },
);
P_(
  'Push, Pull, Beine sechsmal',
  'Muskelaufbau',
  'Sechs Tage, jede Muskelgruppe zweimal, mit wechselnden Übungen.',
  [
    Gy('Push A', 'bench:3:6 dpress:2:8 dincl:2:10 cside:2:15 fly:2:12 rope:2:12 cover:2:12'),
    Gy('Pull A', 'pull:3:6 row:2:8 lat:2:10 crow:2:10 face:2:15 curl:2:10 hcurl:2:12'),
    Gy('Beine A', 'squat:3:6 rdl:2:8 legp:2:12 legc:2:12 legx:2:15 calf:2:12 ccrunch:2:15'),
    Gy('Push B', 'incl:3:8 mpress:2:10 mshould:2:10 mside:2:15 hcfly:2:12 mtri:2:12 skull:2:12'),
    Gy('Pull B', 'row:3:8 clat:2:10 crrow:2:10 spull:2:12 rear:2:15 incurl:2:12 preac:2:12'),
    Gy('Beine B', 'trap:3:5 bulg:2:10 thrust:2:10 slegc:2:12 abd:2:15 scalf:2:15 plank:2:45'),
  ],
  { l: 3 },
);
P_(
  'Oberkörper und Unterkörper, viele Übungen',
  'Muskelaufbau',
  'Vier Tage mit je acht Übungen und kurzen Satzzahlen.',
  [
    Gy('Oberkörper A', 'bench:2:6 row:2:8 dincl:2:10 lat:2:10 cside:2:15 face:2:15 curl:2:12 rope:2:12'),
    Gy('Unterkörper A', 'squat:2:6 rdl:2:8 legp:2:12 legc:2:12 legx:2:15 abd:2:15 calf:2:15 plank:2:45'),
    Gy('Oberkörper B', 'press:2:6 pull:2:6 mpress:2:10 crow:2:10 fly:2:12 rear:2:15 hcurl:2:12 cover:2:12'),
    Gy('Unterkörper B', 'trap:2:5 hack:2:10 thrust:2:10 slegc:2:12 bulg:2:10 add:2:15 scalf:2:15 ccrunch:2:15'),
  ],
  { l: 2 },
);
P_(
  'Brust und Rücken, Schultern und Arme, Beine',
  'Muskelaufbau',
  'Gegenspieler zusammen, dichtes Training mit Supersätzen.',
  [
    Gy('Brust und Rücken', 'bench:3:8 pull:3:8 dincl:2:10 crow:2:10 fly:2:12 spull:2:12 pullov:2:12'),
    Gy('Schultern und Arme', 'dpress:3:8 cside:2:15 rear:2:15 curl:2:10 rope:2:10 incurl:2:12 cover:2:12'),
    Gy('Beine', 'squat:3:8 rdl:2:10 legp:2:12 legc:2:12 legx:2:15 calf:3:15'),
  ],
  { l: 2 },
);
P_(
  'Torso und Gliedmaßen',
  'Muskelaufbau',
  'Vier Tage: Rumpf und Rücken getrennt von Armen und Beinen.',
  [
    Gy('Torso schwer', 'bench:3:5 row:3:6 dpress:2:8 lat:2:10 face:2:15'),
    Gy('Beine und Arme schwer', 'squat:3:5 rdl:2:8 legc:2:12 curl:2:10 skull:2:10 calf:2:12'),
    Gy('Torso Volumen', 'dincl:2:10 crrow:2:10 fly:2:12 clat:2:12 mside:2:15'),
    Gy('Beine und Arme Volumen', 'legp:2:12 thrust:2:10 legx:2:15 incurl:2:12 cover:2:12 scalf:2:15'),
  ],
  { l: 2 },
);
P_(
  'Maximalkraft drei Tage',
  'Kraft',
  'Beugen, Bank und Heben mit wenig Wiederholungen und Zusatzübungen.',
  [
    Gy('Beugen', 'squat:3:4 paussq:2:5 legc:2:10 plank:3:45'),
    Gy('Bank', 'bench:3:4 cgb:2:6 row:3:8 face:2:15'),
    Gy('Heben', 'dead:3:3 fsquat:2:6 pull:3:6 hyper:2:12'),
  ],
  { l: 3 },
);
P_(
  'Maximalkraft vier Tage',
  'Kraft',
  'Jede große Übung einmal schwer und einmal leichter.',
  [
    Gy('Beugen schwer', 'squat:3:3 legp:2:10 legc:2:10 plank:2:45'),
    Gy('Bank schwer', 'bench:3:3 dpress:2:8 row:3:8 rope:2:12'),
    Gy('Heben schwer', 'dead:3:3 paussq:2:5 lat:2:10 hyper:2:12'),
    Gy('Bank leicht', 'bench:3:6 cgb:2:8 crow:3:10 face:2:15'),
  ],
  { l: 3 },
);
P_(
  'Erste 100 kg auf der Bank',
  'Kraft',
  'Drei Druckeinheiten pro Woche, dazu genug Rücken.',
  [
    Gy('Bank schwer', 'bench:3:4 row:3:8 dincl:2:8 rope:2:12'),
    Gy('Bank Technik', 'bench:3:6 pull:3:6 cside:2:15 face:2:15'),
    Gy('Bank Volumen', 'bench:3:8 crow:3:10 cgb:2:8 rear:2:15'),
  ],
  { l: 2 },
);
P_(
  'Erster Klimmzug',
  'Kraft',
  'Vom Hängen zum ersten sauberen Klimmzug.',
  [
    Gy('Ziehen A', 'apull:3:5 crow:3:10 dhang:3:20 curl:2:12 plank:2:40'),
    Gy('Ziehen B', 'lat:3:8 inv:3:8 scapp:3:8 hcurl:2:12 dbug:2:10'),
    Gy('Ziehen C', 'apull:4:3 drow:3:10 face:2:15 legrl:2:12'),
  ],
  { l: 1 },
);
P_(
  'Gesäß und Beine',
  'Muskelaufbau',
  'Drei Einheiten für starke Hüften, plus etwas Oberkörper.',
  [
    Gy('Gesäß schwer', 'thrust:3:8 rdl:2:10 bulg:2:10 abd:2:15 kickb:2:15'),
    Gy('Beine und Oberkörper', 'squat:3:8 legc:2:12 lat:2:10 dpress:2:10 plank:2:40'),
    Gy('Gesäß Volumen', 'ahip:3:12 wlunge:2:12 cpt:2:12 rhyper:2:12 bwalk:2:15'),
  ],
  { l: 2 },
);
P_(
  'Arme und Schultern Spezial',
  'Muskelaufbau',
  'Zwei Zusatztage, die du an einen anderen Plan hängst.',
  [
    Gy('Arme', 'curl:3:8 skull:3:8 incurl:2:12 rope:2:12 hcurl:2:12 cover:2:12'),
    Gy('Schultern', 'dpress:3:8 cside:3:15 rear:3:15 arnold:2:10 face:2:15'),
  ],
  { l: 2 },
);
P_(
  'Dicker Rücken',
  'Muskelaufbau',
  'Schwerpunkt Breite und Tiefe, Rest wird gehalten.',
  [
    Gy('Rücken Breite', 'pull:3:6 lat:2:10 spull:2:12 sulat:2:12 bench:2:8 curl:2:12'),
    Gy('Beine und Rumpf', 'squat:3:6 rdl:2:8 legc:2:12 plank:2:45'),
    Gy('Rücken Tiefe', 'row:3:8 crrow:2:10 scrow:2:12 rear:2:15 dincl:2:10 hcurl:2:12'),
  ],
  { l: 2 },
);
P_(
  'Kraft ab 60',
  'Einstieg',
  'Zwei ruhige Einheiten für Beine, Rücken und Gleichgewicht.',
  [
    Gy('Stark bleiben A', 'box:2:10 mpress:2:10 crow:2:10 bridge:2:12 bal:2:30'),
    Gy('Stark bleiben B', 'hlegp:2:10 lat:2:10 mshould:2:10 scalfb:2:15 bdog:2:6'),
  ],
  { l: 1 },
);
P_(
  'Wieder anfangen',
  'Einstieg',
  'Sanfter Neustart nach langer Pause, drei kurze Einheiten.',
  [
    Gy('Kraft leicht', 'hlegp:2:12 mpress:2:12 crow:2:12 bridge:2:12 dbug:2:8'),
    E_('run', 'easy', 5, 'Laufen und Gehen'),
    Gy('Kraft leicht 2', 'box:2:12 lat:2:12 mshould:2:12 legc:2:12 plank:2:25'),
  ],
  { l: 1 },
);
P_(
  'Mittagspause 30 Minuten',
  'Einstieg',
  'Drei knappe Ganzkörper-Einheiten.',
  [
    Gy('Kurz A', 'squat:2:6 bench:2:6 crow:2:10'),
    Gy('Kurz B', 'trap:2:5 dpress:2:8 lat:2:10'),
    Gy('Kurz C', 'legp:2:10 dincl:2:10 crrow:2:10'),
  ],
  { l: 1 },
);
P_(
  'Rücken im Büro',
  'Gesundheit',
  'Kurze Einheiten für Rücken, Nacken und Hüfte.',
  [
    Gy('Rücken A', 'catcow:2:10 bdog:3:6 bridge:2:12 wslide:2:10 nod:2:10'),
    Gy('Rücken B', 'curlup:3:8 splank:2:20 bpa:2:15 brow:3:12 clam:2:15'),
  ],
  { l: 1 },
);
P_(
  'Beweglich und stabil',
  'Gesundheit',
  'Mobilität und kleine Stabilisatoren neben deinem Sport.',
  [
    Sp('Mobilität', 'Hüfte und Rücken', 'Hüftbeuger, hintere Beine, Brustwirbelsäule. Je zwei Runden mit 45 Sekunden', 30),
    Gy('Stabil', 'bal:2:30 clam:2:15 exrot:2:15 bdog:2:6 splank:2:25'),
    Sp('Yoga', 'Ruhiger Fluss', 'Atmung führt die Bewegung, nichts erzwingen', 45),
  ],
  { l: 1 },
);
P_(
  'Laufverletzungen vorbeugen',
  'Gesundheit',
  'Zwei kurze Kraftblöcke für Fuß, Wade, Knie und Hüfte.',
  [
    Gy('Fuß und Wade', 'eccalf:3:12 tib:2:15 foot:2:30 bal:2:30 slcalf:2:10'),
    Gy('Knie und Hüfte', 'sldown:3:10 clam:2:15 sbridge:2:10 bwalk:2:12 splank:2:25'),
  ],
  { l: 1, sp: 'Laufen' },
);
P_(
  'Schulter stabil',
  'Gesundheit',
  'Für alle, die viel drücken, werfen oder schwimmen.',
  [
    Gy('Schulter A', 'exrot:3:15 wslide:2:10 face:3:15 ytw:2:8 brow:2:12'),
    Gy('Schulter B', 'isor:3:30 scpush:2:12 bpa:2:15 land:2:10 crow:2:12'),
  ],
  { l: 1 },
);
// Zuhause
P_(
  'Zuhause ohne Geräte',
  'Zuhause',
  'Drei Einheiten nur mit dem eigenen Körper.',
  [
    Gy('Zuhause A', 'bsquat:3:15 push:3:10 trow:3:10 bridge:2:15 plank:2:40'),
    Gy('Zuhause B', 'rlunge:3:10 kpush:3:12 ytw:2:8 sbridge:2:10 dbug:2:10'),
    Gy('Zuhause C', 'ssq:3:10 pike:3:8 trow:3:10 slcalf:2:12 rcrunch:2:12'),
  ],
  { l: 1, eq: '0' },
);
P_(
  'Zuhause mit Kurzhanteln',
  'Zuhause',
  'Vier Tage Muskelaufbau mit zwei Hanteln.',
  [
    Gy('Oberkörper A', 'dbench:3:8 drow:3:10 dpress:2:10 rear:2:15 hcurl:2:12'),
    Gy('Unterkörper A', 'gsquat:3:10 rdl:3:10 bulg:2:10 calf:2:15 plank:2:45'),
    Gy('Oberkörper B', 'floorp:3:10 crrow:3:10 arnold:2:10 side:2:15 over:2:12'),
    Gy('Unterkörper B', 'ssq:3:10 slrdl:2:10 slthr:2:12 llunge:2:10 dbug:2:10'),
  ],
  { l: 2, eq: 'kh' },
);
P_(
  'Zuhause mit Bändern',
  'Zuhause',
  'Reist im Koffer mit, drei Einheiten.',
  [
    Gy('Bänder A', 'bsquat:3:15 bpress:3:12 brow:3:12 bpa:2:15 pallof:2:10'),
    Gy('Bänder B', 'rlunge:3:10 bshould:3:10 blat:3:12 bwalk:2:15 bcurl:2:12'),
    Gy('Bänder C', 'cpt:3:12 bpress:2:15 brow:2:15 kickb:2:15 plank:2:40'),
  ],
  { l: 1, eq: 'ba' },
);
P_(
  'Kettlebell komplett',
  'Zuhause',
  'Eine Kugel, drei Einheiten, Kraft und Puls.',
  [
    Gy('Schwung', 'swing:4:12 gsquat:3:10 kbpress:3:6 plank:2:40'),
    Gy('Kraft', 'kbdl:3:10 drow:3:10 llunge:2:10 suit:3:30'),
    Gy('Fluss', 'kbclean:3:8 kbpress:2:8 swing:3:15 dbug:2:10'),
  ],
  { l: 2, eq: 'kb' },
);
P_(
  'Hotelzimmer',
  'Zuhause',
  '20 Minuten, leise, kein Material.',
  [Gy('Hotel A', 'bsquat:2:15 push:2:12 sbridge:2:12 plank:2:40'), Gy('Hotel B', 'ssq:2:12 pike:2:8 rcrunch:2:12 splank:2:25')],
  { l: 1, eq: '0' },
);
// Calisthenics
P_(
  'Calisthenics Einstieg',
  'Calisthenics',
  'Liegestütz, Rudern und Klimmzug von Grund auf.',
  [
    Gy('Basis A', 'kpush:3:10 inv:3:8 bsquat:3:15 plank:3:30'),
    Gy('Basis B', 'apull:3:5 push:3:8 rlunge:3:10 kneer:2:10'),
    Gy('Basis C', 'scapp:3:8 pike:3:6 sbridge:3:10 hollow:3:20'),
  ],
  { l: 1, sp: 'Calisthenics' },
);
P_(
  'Muscle-up',
  'Calisthenics',
  'Explosives Ziehen, tiefe Dips und Übergang.',
  [
    Gy('Ziehen explosiv', 'wpull:4:4 rdip:3:6 toes:3:8 dhang:3:30'),
    Gy('Technik', 'mu:4:2 pull:3:5 dip:3:8 hollow:3:30'),
    Gy('Kraft', 'pull:4:4 dip:4:5 ringr:3:10 lsit:3:15'),
  ],
  { l: 3, sp: 'Calisthenics' },
);
P_(
  'Handstand',
  'Calisthenics',
  'Fünfmal kurz statt einmal lang.',
  [
    Gy('Linie', 'hold:4:30 pike:3:8 hollow:3:30'),
    Gy('Schulter', 'hold:4:30 wslide:2:10 scpush:3:12 plank:2:45'),
    Gy('Kraft', 'hspu:3:4 hold:3:30 ytw:2:8'),
  ],
  { l: 2, sp: 'Calisthenics' },
);
P_(
  'Front Lever und Planche',
  'Calisthenics',
  'Haltekraft für Fortgeschrittene.',
  [
    Gy('Hebel', 'flev:4:10 flag:3:4 pull:3:6 lsit:3:15'),
    Gy('Stütz', 'planche:4:15 ppush:3:6 dip:3:8 hollow:3:30'),
    Gy('Beine', 'pist:3:6 nord:3:5 slcalf:3:12'),
  ],
  { l: 3, sp: 'Calisthenics' },
);
P_(
  'Streetlifting',
  'Calisthenics',
  'Klimmzug, Dip und Kniebeuge mit Zusatzgewicht.',
  [
    Gy('Klimmzug schwer', 'pull:4:3 row:3:8 curl:2:10 plank:2:45'),
    Gy('Dip schwer', 'dip:4:3 bench:2:6 squat:3:5 side:2:15'),
    Gy('Volumen', 'pull:3:6 dip:3:6 rdl:2:8 face:2:15'),
  ],
  { l: 3, sp: 'Calisthenics' },
);
// Laufen
P_(
  'Vom Sofo zu 5 km'.replace('Sofo', 'Sofa'),
  'Laufen',
  'Drei kurze Läufe mit Gehpausen, die langsam länger werden.',
  RL(5, 3).map((x, i) => (i == 1 ? E_('run', 'easy', 5, 'Lockerer Lauf') : x)),
  { l: 1, sp: 'Laufen', w: 9 },
);
P_('5 km schneller', 'Laufen', 'Vier Läufe, zwei davon zügig.', RL(5, 4), { l: 2, sp: 'Laufen', w: 8 });
P_('10 km Einstieg', 'Laufen', 'Drei Läufe pro Woche bis zu deinen ersten 10 km.', RL(10, 3), { l: 1, sp: 'Laufen', w: 10 });
P_('10 km schneller', 'Laufen', 'Fünf Läufe mit Intervallen und Tempo.', RL(10, 5), { l: 3, sp: 'Laufen', w: 10 });
P_('Halbmarathon drei Tage', 'Laufen', 'Mit wenig Zeit sicher ins Ziel.', RL(21.0975, 3), { l: 1, sp: 'Laufen', w: 12 });
P_('Halbmarathon Bestzeit', 'Laufen', 'Fünf Läufe mit Schwelle, Intervallen und langem Lauf.', RL(21.0975, 5), {
  l: 3,
  sp: 'Laufen',
  w: 12,
});
P_('Marathon ankommen', 'Laufen', 'Vier Läufe, der lange Lauf wächst Schritt für Schritt.', RL(42.195, 4), {
  l: 2,
  sp: 'Laufen',
  w: 18,
});
P_('Marathon Bestzeit', 'Laufen', 'Sechs Läufe mit Zieltempo im langen Lauf.', RL(42.195, 6), { l: 3, sp: 'Laufen', w: 18 });
P_(
  'Marathon und Bankdrücken',
  'Hybrid',
  'Vier Läufe und zwei Krafteinheiten, schwere Beine nie vor dem langen Lauf.',
  [
    ...RL(42.195, 4),
    Gy('Druck und Rücken', 'bench:3:4 row:3:6 dpress:2:8 lat:2:10 face:2:15'),
    Gy('Bank Volumen und Beine', 'bench:3:6 trap:2:5 legc:2:10 crow:2:10 slcalf:2:12 plank:2:45'),
  ],
  { l: 3, sp: 'Laufen' },
);
P_(
  'Ultramarathon 50 km',
  'Laufen',
  'Zwei lange Läufe hintereinander am Wochenende.',
  [
    E_('run', 'easy', 50, 'Lockerer Lauf'),
    E_('run', 'tempo', 50, 'Hügel oder Tempo'),
    E_('run', 'easy', 50, 'Lockerer Lauf'),
    E_('run', 'long', 50, 'Langer Lauf'),
    E_('run', 'easy', 50, 'Lauf auf müden Beinen'),
  ],
  { l: 3, sp: 'Laufen', w: 20 },
);
P_(
  'Grundlage laufen',
  'Laufen',
  'Vier ruhige Läufe, ideal zwischen zwei Wettkämpfen.',
  [
    E_('run', 'easy', 21.0975, 'Lockerer Lauf'),
    E_('run', 'easy', 21.0975, 'Lockerer Lauf'),
    E_('run', 'easy', 21.0975, 'Lockerer Lauf'),
    E_('run', 'long', 21.0975, 'Langer Lauf'),
  ],
  { l: 2, sp: 'Laufen' },
);
P_(
  'Schneller über 100 bis 400 m',
  'Laufen',
  'Sprintkraft, Technik und lange Pausen.',
  [
    Sp('Leichtathletik', 'Beschleunigung', '20 Min. aufwärmen, 6 × 30 m und 4 × 60 m, je 3 bis 5 Min. Pause', 70),
    Gy('Sprintkraft', 'trap:3:4 bulg:2:8 nord:2:5 boxj:3:5 slcalf:2:12'),
    Sp('Leichtathletik', 'Tempohärte', '4 × 150 m zügig, je 8 Min. Pause', 70),
    Gy('Sprungkraft', 'broadj:4:4 thrust:3:6 slrdl:2:8 pogo:3:20'),
  ],
  { l: 3, sp: 'Leichtathletik' },
);
P_(
  'Trailrunning',
  'Laufen',
  'Hügel, Trittsicherheit und Kraft bergab.',
  [
    E_('run', 'easy', 30, 'Lockerer Trail'),
    E_('run', 'qual', 30, 'Bergintervalle', 'Am Berg nach Gefühl statt nach Tempo'),
    E_('run', 'long', 30, 'Langer Trail', 'Bergauf darfst du gehen'),
    Gy('Beine für bergab', 'sldown:3:10 bulg:3:8 slcalf:3:12 bal:2:30 splank:2:30'),
  ],
  { l: 2, sp: 'Trailrunning' },
);
// Rad, Schwimmen, Triathlon
P_(
  'Radfahren Einstieg',
  'Rad',
  'Drei Ausfahrten bis zu 50 km am Stück.',
  BKL(50, 3).map((x, i) => (i == 1 ? E_('bike', 'easy', 50, 'Lockere Fahrt') : x)),
  { l: 1, sp: 'Radfahren', w: 8 },
);
P_('100 km am Stück', 'Rad', 'Drei Fahrten, die lange wächst jede Woche.', BKL(100, 3), { l: 2, sp: 'Radfahren', w: 12 });
P_('Radmarathon', 'Rad', 'Vier Fahrten für 160 km und mehr.', BKL(160, 4), { l: 3, sp: 'Radfahren', w: 16 });
P_(
  'Alpenpass',
  'Rad',
  'Lange Schwelle und Kraft für lange Anstiege.',
  [
    E_('bike', 'qual', 120, 'Berg-Intervalle', 'Niedrige Trittfrequenz erlaubt'),
    E_('bike', 'easy', 120, 'Lockere Fahrt'),
    E_('bike', 'long', 120, 'Lange Ausfahrt', 'So viele Höhenmeter wie möglich'),
    Gy('Radkraft', 'legp:3:8 bulg:2:10 rdl:2:8 plank:3:45 slcalf:2:12'),
  ],
  { l: 2, sp: 'Radfahren' },
);
P_(
  'Spinning und Kraft',
  'Rad',
  'Zwei Kurse, zwei Krafteinheiten.',
  [
    Sp('Spinning', 'Spinning locker', 'Durchgehend unter der Atemgrenze', 45),
    Gy('Oberkörper', 'bench:3:8 row:3:8 dpress:2:10 lat:2:10'),
    Sp('Spinning', 'Spinning Intervalle', '6 × 2 Min. hart, 2 Min. locker', 45),
    Gy('Beine und Rumpf', 'rdl:3:8 legp:2:10 legc:2:12 plank:2:45'),
  ],
  { l: 1, sp: 'Spinning' },
);
P_(
  'Mountainbike',
  'Rad',
  'Ausdauer, kurze Antritte und Rumpf.',
  [
    E_('bike', 'qual', 60, 'Antritte und Anstiege'),
    E_('bike', 'long', 60, 'Lange Tour'),
    Gy('Halt im Gelände', 'trap:3:5 push:3:12 drow:3:10 farmer:3:40 plank:3:45'),
  ],
  { l: 2, sp: 'Mountainbike' },
);
P_(
  '1 km Kraul am Stück',
  'Schwimmen',
  'Zwei Einheiten mit viel Technik.',
  SL(1, 2).map((x, i) => (i ? E_('swim', 'long', 1, 'Länger am Stück') : x)),
  { l: 1, sp: 'Schwimmen', w: 10 },
);
P_(
  'Schwimmen schneller',
  'Schwimmen',
  'Drei Einheiten mit Intervallen und Zugkraft.',
  [...SL(1.5, 3), Gy('Zugkraft an Land', 'lat:3:8 spull:3:12 exrot:2:15 hollow:3:30 ytw:2:8')],
  { l: 2, sp: 'Schwimmen' },
);
P_('Freiwasser 3,8 km', 'Schwimmen', 'Lange Einheiten und Orientierung.', SL(3.8, 3), { l: 3, sp: 'Schwimmen', w: 16 });
P_(
  'Triathlon Sprint',
  'Triathlon',
  'Fünf Einheiten für 750 m, 20 km und 5 km.',
  [
    E_('swim', 'easy', 0.75, 'Schwimmen Technik'),
    E_('bike', 'easy', 40, 'Radfahren'),
    E_('run', 'easy', 5, 'Laufen'),
    E_('swim', 'qual', 0.75, 'Schwimmen Intervalle'),
    E_('bike', 'long', 40, 'Rad lang', 'Danach 10 Minuten locker laufen'),
  ],
  { l: 1, sp: 'Triathlon', w: 10 },
);
P_(
  'Triathlon olympisch',
  'Triathlon',
  'Sieben Einheiten für 1,5 km, 40 km und 10 km.',
  [
    E_('swim', 'easy', 1.5, 'Schwimmen Technik'),
    E_('bike', 'qual', 40, 'Rad Intervalle'),
    E_('run', 'easy', 10, 'Laufen locker'),
    E_('swim', 'qual', 1.5, 'Schwimmen Intervalle'),
    E_('run', 'qual', 10, 'Laufen Tempo'),
    E_('bike', 'long', 40, 'Rad lang', 'Danach 15 Minuten laufen'),
    E_('run', 'long', 10, 'Langer Lauf'),
  ],
  { l: 2, sp: 'Triathlon', w: 14 },
);
P_(
  'Triathlon Mitteldistanz',
  'Triathlon',
  'Acht Einheiten für 1,9 km, 90 km und 21 km.',
  [
    E_('swim', 'easy', 1.9, 'Schwimmen Technik'),
    E_('bike', 'qual', 90, 'Rad Schwelle'),
    E_('run', 'easy', 21.0975, 'Laufen locker'),
    E_('swim', 'long', 1.9, 'Schwimmen lang'),
    E_('run', 'qual', 21.0975, 'Laufen Tempo'),
    Gy('Kraft kurz', 'trap:2:5 lat:2:8 bulg:2:8 plank:2:45'),
    E_('bike', 'long', 90, 'Rad lang', 'Danach 20 Minuten laufen'),
    E_('run', 'long', 21.0975, 'Langer Lauf'),
  ],
  { l: 3, sp: 'Triathlon', w: 20 },
);
P_(
  'Triathlon Langdistanz',
  'Triathlon',
  'Neun Einheiten. Braucht viel Zeit und Erfahrung.',
  [
    E_('swim', 'easy', 3.8, 'Schwimmen Technik'),
    E_('bike', 'qual', 180, 'Rad Schwelle'),
    E_('run', 'easy', 42.195, 'Laufen locker'),
    E_('swim', 'qual', 3.8, 'Schwimmen Intervalle'),
    E_('bike', 'easy', 180, 'Rad locker'),
    E_('run', 'tempo', 42.195, 'Laufen Tempo'),
    E_('swim', 'long', 3.8, 'Schwimmen lang'),
    E_('bike', 'long', 180, 'Rad lang'),
    E_('run', 'long', 42.195, 'Langer Lauf'),
  ],
  { l: 3, sp: 'Triathlon', w: 28 },
);
// Hybrid und Wettkampf
P_(
  'Hyrox Einstieg',
  'Hybrid',
  'Laufen, Schlitten, Ausfallschritte und Griff.',
  [
    E_('run', 'easy', 10, 'Lockerer Lauf'),
    Gy('Stationen A', 'sled:4:12 sledp:3:12 wlunge:3:16 farmer:3:45 wall:3:15'),
    E_('run', 'qual', 10, 'Intervalle'),
    Gy('Stationen B', 'bbj:3:10 sandb:3:16 crow:3:12 wall:3:20 plank:2:45'),
  ],
  { l: 2, sp: 'Hyrox' },
);
P_(
  'Hyrox Bestzeit',
  'Hybrid',
  'Sechs Einheiten mit Laufen auf müden Beinen.',
  [
    E_('run', 'easy', 21.0975, 'Lockerer Lauf'),
    Gy('Kraft', 'squat:3:5 sled:3:12 pull:3:6 bulg:2:10'),
    E_('run', 'qual', 10, 'Intervalle'),
    Sp('Hyrox', 'Wettkampf-Block', '4 Runden: 1 km laufen, dann eine Station in Zieltempo', 75),
    Gy('Stationen', 'sledp:3:12 sandb:3:20 farmer:3:60 bbj:3:12 wall:4:20'),
    E_('run', 'long', 21.0975, 'Langer Lauf'),
  ],
  { l: 3, sp: 'Hyrox' },
);
P_(
  'CrossFit Grundlagen',
  'Hybrid',
  'Kraft, Technik und kurze harte Blöcke.',
  [
    Gy('Kraft und Puls', 'fsquat:3:5 kneer:3:10 swing:3:15 burpee:3:10'),
    Gy('Technik', 'pushp:3:5 pull:3:5 wall:3:15 boxj:3:8'),
    Gy('Lang', 'trap:3:5 push:3:12 thruster:3:10 hrope:3:30'),
  ],
  { l: 2, sp: 'CrossFit' },
);
P_(
  'Olympisches Gewichtheben',
  'Kraft',
  'Reißen und Stoßen mit Zubringern.',
  [
    Gy('Reißen', 'snatch:4:2 ohsq:3:3 cpull:3:3 plank:2:45'),
    Gy('Stoßen', 'cj:4:2 fsquat:3:3 jerk:3:2 row:2:8'),
    Gy('Kraft', 'squat:3:4 pushp:3:4 rdl:2:6 pull:2:6'),
  ],
  { l: 3, sp: 'Gewichtheben' },
);
P_(
  'Strongman',
  'Kraft',
  'Tragen, Heben, Ziehen.',
  [
    Gy('Heben', 'dead:3:3 atlas:3:4 row:3:8 plank:2:45'),
    Gy('Tragen', 'yoke:3:20 farmer:4:40 squat:3:5 suit:2:30'),
    Gy('Drücken', 'pushp:3:4 press:2:6 tire:3:5 dip:2:8'),
  ],
  { l: 3, sp: 'Krafttraining' },
);
P_(
  'Abnehmen mit Kraft und Ausdauer',
  'Hybrid',
  'Muskeln halten, Energie verbrauchen, gut durchzuhalten.',
  [
    Gy('Ganzkörper A', 'squat:2:8 mpress:2:10 crow:2:10 legc:2:12 plank:2:40'),
    E_('bike', 'easy', 40, 'Lockere Ausdauer'),
    Gy('Ganzkörper B', 'trap:2:6 dpress:2:10 lat:2:10 bulg:2:10 rope:2:12'),
    E_('run', 'easy', 10, 'Lockere Ausdauer'),
  ],
  { l: 1 },
);
P_(
  'Feuerwehr und Polizei',
  'Hybrid',
  'Vorbereitung auf Sporttests: Laufen, Klimmzüge, Liegestütz, Rumpf.',
  [
    E_('run', 'qual', 5, 'Intervalle'),
    Gy('Oberkörper', 'pull:4:5 push:3:15 dip:3:8 plank:3:60'),
    E_('run', 'easy', 10, 'Lockerer Lauf'),
    Gy('Einsatzkraft', 'trap:3:5 farmer:3:45 bulg:2:10 burpee:3:10'),
  ],
  { l: 2 },
);
// Athletik für jede Sportart. b Baustein, u Einheit im Sport
const AT = {
  sprint: [
    'Schnell, sprungstark und stabil in Knie und Sprunggelenk.',
    [
      'trap:3:4 bulg:2:8 nord:2:5 boxj:3:5 slcalf:2:12 splank:2:30',
      'fsquat:3:5 slrdl:2:8 skater:3:8 cope:2:20 pull:2:6 bal:2:30',
    ],
  ],
  schlag: [
    'Rotation, Schulter und schnelle Beine.',
    [
      'trap:3:5 pallof:3:10 llunge:2:10 exrot:3:15 drow:2:10 wext:2:15',
      'bulg:3:8 wchop:3:10 dincl:2:10 face:2:15 skater:3:8 wflex:2:15',
    ],
  ],
  wurf: [
    'Schulter schützen, hoch springen, sicher landen.',
    ['trap:3:4 pull:3:6 exrot:3:15 boxj:3:5 pallof:2:10 bal:2:30', 'bulg:3:8 dincl:2:10 face:3:15 ytw:2:8 jsq:3:5 splank:2:30'],
  ],
  griff: [
    'Ziehen, Finger, Rumpf, plus Druck als Ausgleich.',
    [
      'pull:3:5 inv:3:8 kneer:3:10 wext:2:15 push:3:12 exrot:2:15',
      'ringr:3:10 lsit:3:15 dpress:2:10 bulg:2:10 hcurl:2:12 ytw:2:8',
    ],
  ],
  kampf: [
    'Kraft aus der Hüfte, starker Nacken, langer Atem.',
    [
      'trap:3:4 pull:3:6 dpress:2:8 wchop:3:10 niso:2:15 farmer:2:40',
      'fsquat:3:5 swing:3:12 dip:2:8 row:2:8 plank:2:60 burpee:3:10',
    ],
  ],
  wasser: [
    'Schulter, Rücken und Rumpf für viele Züge.',
    ['lat:3:8 spull:3:12 exrot:2:15 rdl:2:8 hollow:3:30', 'drow:3:10 dincl:2:10 ytw:2:8 squat:2:6 pallof:2:10 face:2:15'],
  ],
  schnee: [
    'Beine, die lange halten, und stabile Knie.',
    ['squat:3:6 wsit:3:45 llunge:3:10 nord:2:5 splank:2:30', 'bulg:3:10 rdl:2:8 skater:3:10 sldown:2:10 plank:2:45 cope:2:20'],
  ],
  balance: [
    'Beweglichkeit, Fußkraft und Körperspannung.',
    ['ssq:3:10 slrdl:2:10 slcalf:3:12 hollow:3:25 ytw:2:8', 'llunge:2:10 sbridge:3:10 push:2:10 foot:2:30 splank:2:30 bal:2:40'],
  ],
  ruhig: [
    'Haltung, Rumpf und ein starker Rücken.',
    [
      'crow:3:10 pallof:3:10 rdl:2:10 face:2:15 suit:2:30',
      'bdog:2:6 goblet:3:10 drow:2:10 splank:2:30 exrot:2:15'.replace('goblet', 'gsquat'),
    ],
  ],
  ausd: [
    'Kraft gegen Ermüdung, ohne die Beine zu ruinieren.',
    ['trap:3:5 bulg:2:8 slcalf:3:12 lat:2:10 plank:2:45', 'rdl:3:8 step:2:10 push:2:12 drow:2:10 splank:2:30'],
  ],
  roll: [
    'Schulter schützen, Rücken stärken, Rumpf im Sitzen.',
    ['lat:3:10 crow:3:10 exrot:3:15 mpress:2:10 rtwist:2:12', 'face:3:15 bpa:2:15 mshould:2:10 rope:2:12 clat:2:10'],
  ],
};
const ATS = {
  sprint: [
    'Fußball',
    'Basketball',
    'Hockey',
    'American Football',
    'Rugby',
    'Leichtathletik',
    'Parkour',
    'Inlineskaten',
    'Eislaufen',
    'Seilspringen',
  ],
  schlag: ['Tennis', 'Badminton', 'Squash', 'Padel', 'Tischtennis', 'Golf', 'Fechten'],
  wurf: ['Handball', 'Volleyball'],
  griff: ['Klettern', 'Bouldern', 'Turnen'],
  kampf: ['Boxen', 'Kickboxen', 'Judo', 'Brazilian Jiu-Jitsu', 'Karate', 'Ringen'],
  wasser: ['Rudern', 'Kanu', 'Stand-up-Paddling', 'Surfen', 'Segeln', 'Tauchen'],
  schnee: ['Ski alpin', 'Langlauf', 'Snowboard'],
  balance: ['Tanzen', 'Ballett', 'Yoga', 'Pilates', 'Skateboard', 'Aerobic', 'Mobilität'],
  ruhig: ['Reiten', 'Bogenschießen', 'Physiotherapie'],
  ausd: ['Wandern', 'Walking'],
  roll: ['Rollstuhlsport', 'Handbike'],
};
const ATX = {
  Fußball: 'Passen, Dribbling und Abschluss, dazu 6 kurze Sprints',
  Basketball: 'Wurfserien aus fünf Positionen, danach 1 gegen 1',
  Tennis: 'Aufschlag, Grundschläge cross, danach Punkte spielen',
  Klettern: 'Drei Routen leicht, dann drei an deiner Grenze, lange Pausen',
  Bouldern: 'Aufwärmen, 6 schwere Züge mit 3 Min. Pause, 4 leichte Boulder',
  Boxen: '3 Runden Seil, 4 Runden Schattenboxen, 6 Runden Sack',
  Golf: 'Kurzes Spiel zuerst, dann 40 Schwünge mit Pause',
  Rudern: '3 × 10 Min. zügig, je 3 Min. locker',
  Yoga: 'Ruhiger Fluss, Kraft aus der Mitte',
};
for (const k in ATS)
  for (const s of ATS[k]) {
    const z = SPO(s),
      end = z[4] ? [E_('run', 'easy', 10, 'Grundlage laufen')] : [];
    P_(
      'Athletik für ' + s,
      'Sportart',
      AT[k][0],
      [
        Gy('Athletik A', AT[k][1][0]),
        Sp(s, s + ' Technik', ATX[s] || 'Technik sauber und locker, danach ein Block mit vollem Einsatz', z[4] ? 75 : 60),
        Gy('Athletik B', AT[k][1][1]),
        ...(k == 'roll' ? [] : end),
      ],
      { l: 2, sp: s },
    );
  }
// Für alles, was sonst keinen Plan hätte
for (const z of SPORT)
  if (!LIB.some(p => p[4].sp == z[0]))
    P_(
      z[0] + ' und Kraft',
      'Sportart',
      'Zwei Einheiten im Sport, zwei für den ganzen Körper.',
      [
        Sp(z[0], z[0], 'Locker und mit sauberer Technik'),
        Gy('Ganzkörper A', 'squat:2:8 bench:2:8 crow:2:10 plank:2:40'),
        Sp(z[0], z[0] + ' intensiv', 'Aufwärmen, dann ein harter Block, danach ausklingen'),
        Gy('Ganzkörper B', 'rdl:2:8 dpress:2:10 lat:2:10 bulg:2:10'),
      ],
      { l: 1, sp: z[0] },
    );
const LCAT = [
  'Alle',
  'Für dich',
  ...new Set(LIB.map(p => p[1]).map(c => ({ Körpergewicht: 'Calisthenics', 'Kraft und Laufen': 'Hybrid' })[c] || c)),
];
LIB.forEach(p => (p[1] = { Körpergewicht: 'Calisthenics', 'Kraft und Laufen': 'Hybrid' }[p[1]] || p[1]));
const lvN = l => ['', 'Einstieg', 'Regelmäßig', 'Erfahren'][l || 1];
// Passend zu Zielen, Sportarten, Ausstattung und Erfahrung
function libFit(p) {
  const o = p[4],
    sp = new Set([
      ...S.sports,
      ...S.goals
        .map(g => (g.k == 'end' ? END[g.sport].n : g.k == 'hab' ? g.sport : g.k == 'lift' || g.k == 'mus' ? 'Krafttraining' : ''))
        .filter(Boolean),
    ]);
  let v = -Math.abs((o.l || 2) - S.sp.lvl) * 2;
  if (o.sp && sp.has(o.sp)) v += 4;
  else if (o.sp) v -= 4;
  if (sp.has('Krafttraining') && ['Kraft', 'Muskelaufbau'].includes(p[1])) v += 3;
  for (const g of S.goals)
    if (g.k == 'end' && p[3].some(s => s.sub && s.type == g.sport && Math.abs(s.D - g.km) < g.km * 0.15)) v += 4;
  if (p[1] == 'Hybrid' && S.goals.some(g => g.k == 'end') && S.goals.some(g => g.k == 'lift')) v += 5;
  const d = Object.values(S.avail || {}).reduce((a, x) => a + (x?.on ? 1 : 0) + (x?.on && x.on2 ? 1 : 0), 0);
  if (d) v -= Math.max(0, p[3].length - d) * 1.5;
  const e = S.sp.eq;
  if (o.eq == '0') v += e.length ? -2 : 5;
  else if (o.eq) v += e.includes(o.eq) && !e.includes('studio') ? 4 : -1;
  return v;
}
