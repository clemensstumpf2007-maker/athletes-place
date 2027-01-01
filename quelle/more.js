// athletesplace Pro: erweiterter Übungskatalog. Gleiches Format wie in data.js.
// Zusätzliche Merkmale: h Stärkungsübung für eine schmerzende Stelle, n nur auf eigene Wahl im Plan
const XR2 = `pecdeck|Brustpresse nach unten geneigt|hp|br|tr|st|sc|r
smithb|Bankdrücken an der Multipresse|hp|br|tr,sh|st|sc|r
decl|Negativ-Bankdrücken|hp|br|tr|lh,kh,st|hg|r
cgb|Enges Bankdrücken|hp|tr,br|sh|lh|hg|r
floorp|Bodendrücken mit Kurzhanteln|hp|br,tr||kh,kb||r
squeeze|Squeeze Press|hp|br|tr|kh||r
dfly|Kurzhantel-Fliegende|iso|br||kh|sc|r
ifly|Schräge Kurzhantel-Fliegende|iso|br|sh|kh|sc|r
hcfly|Kabelzug von unten nach oben|iso|br|sh|st||r
lcfly|Kabelzug von oben nach unten|iso|br||st||r
pullov|Überzüge mit Kurzhantel|iso|br,rü||kh|sc|
dpush|Liegestütz mit erhöhten Füßen|hp|br|sh,tr|0|hg|
wpush|Breite Liegestütz|hp|br|tr|0|hg,sc|n
apush|Archer Push-up|hp|br|tr,ru|0|hg,sc|an
ppush|Pseudo Planche Push-up|hp|br,sh|tr|0|hg,sc|an
rpush|Liegestütz an Ringen|hp|br|tr,ru|bar|hg,sc|an
cpush|Klatschende Liegestütz|hp|br|tr|0|hg,sc|an
bsqs|Kniebeuge an der Multipresse|sq|qu,gl||st|kn|
pendsq|Pendelkniebeuge|sq|qu|gl|st|kn|
beltsq|Belt Squat|sq|qu,gl||st|kn|
vsquat|V-Squat an der Maschine|sq|qu,gl||st|kn|
zerch|Zercher-Kniebeuge|sq|qu,gl|ru|lh|kn,rk,hg|an
paussq|Kniebeuge mit Pause|sq|qu,gl|ru|lh|kn,rk|
boxsq|Kasten-Kniebeuge mit Langhantel|sq|gl,qu|ha|lh|rk|
ohsq|Überkopfkniebeuge|sq|qu,sh|ru|lh|kn,sc,rk|an
dbsq|Kurzhantel-Kniebeuge|sq|qu,gl||kh|kn|
ssq|Split Squat|lu|qu,gl|ha|0,kh|kn|
sislegp|Einbeinige Beinpresse|lu|qu,gl||st|kn|
hlegp|Horizontale Beinpresse|sq|qu,gl||st||
sumosq|Sumo-Kniebeuge mit Hantel|sq|gl,qu||kh,kb|kn|
wlunge|Gehende Ausfallschritte|lu|qu,gl|ha|0,kh|kn|
llunge|Seitliche Ausfallschritte|lu|gl,qu||0,kh,kb|kn|
clunge|Knicks-Ausfallschritt|lu|gl|qu|0,kh|kn|n
pist|Pistol Squat|sq|qu,gl|ru|0|kn,fs|an
shrimp|Shrimp Squat|sq|qu,gl||0|kn|an
cossack|Cossack Squat|lu|gl,qu||0,kb|kn|n
sissy|Sissy Squat|iso|qu||0,st|kn|an
jsq|Sprungkniebeuge|sq|qu,gl|wa|0|kn,fs|n
boxj|Kastensprung|sq|qu,gl|wa|0|kn,fs|n
broadj|Standweitsprung|sq|gl,qu|wa|0|kn,fs|n
pogo|Pogo Jumps|iso|wa||0|fs,kn|n
depthj|Tiefsprung|sq|qu,wa|gl|0|kn,fs|an
skater|Skater Jumps|lu|gl,qu|wa|0|kn,fs|n
ahip|Hüftstoß an der Maschine|hi|gl|ha|st||
slthr|Einbeiniger Hip Thrust|hi|gl|ha|0,kh||
kickb|Glute Kickback am Kabel|iso|gl||st,ba||
add|Adduktoren an der Maschine|iso|gl||st||
frogp|Frog Pumps|hi|gl||0||
slrdl|Einbeiniges rumänisches Kreuzheben|hi|ha,gl|ru|0,kh,kb||
sldl|Kreuzheben mit gestreckten Beinen|hi|ha|gl,rü|lh,kh|rk|
gm|Good Morning|hi|ha,rü|gl|lh|rk|n
defd|Defizit-Kreuzheben|hi|ha,gl,rü||lh|rk,hg|an
rackp|Rack Pull|hi|rü,gl||lh|rk,hg|n
kbdl|Kettlebell-Kreuzheben|hi|gl,ha|rü|kb,kh|rk|
cpt|Kabelzug durch die Beine|hi|gl,ha||st,ba||
slegc|Beinbeuger im Sitzen|iso|ha||st||
stlegc|Beinbeuger im Stehen|iso|ha||st||
blegc|Beinbeuger mit Gymnastikball|iso|ha|gl|0||
ghr|Glute Ham Raise|iso|ha|gl|st|kn|a
rhyper|Reverse Hyper|hi|gl,ha|rü|st||
dcalf|Wadenheben an der Beinpresse|iso|wa||st||
donk|Wadenheben vorgebeugt|iso|wa||st|fs|
scalfb|Wadenheben im Sitzen ohne Gerät|iso|wa||0||h
smithp|Schulterdrücken an der Multipresse|vp|sh|tr|st|sc|r
arnold|Arnold Press|vp|sh|tr|kh|sc|r
pushp|Push Press|vp|sh|tr,qu|lh,kh|sc,rk|n
jerk|Stoßen|vp|sh|tr,qu|lh|sc,kn|an
kbpress|Kettlebell-Drücken einarmig|vp|sh|tr,ru|kb|sc|r
zpress|Z-Press|vp|sh|tr,ru|lh,kh|sc|an
cside|Seitheben am Kabel|iso|sh||st||r
mside|Seitheben an der Maschine|iso|sh||st||r
front|Frontheben|iso|sh||kh,lh,ba,st|sc|r
upr|Aufrechtes Rudern|iso|sh|rü|lh,kh,kb|sc|rn
crear|Reverse Fly am Kabel|iso|sh,rü||st||r
bpa|Band auseinanderziehen|iso|sh,rü||ba||r
shrug|Schulterheben|iso|rü||lh,kh,st||r
hspu|Handstand-Liegestütz|vp|sh|tr|0|sc,hg|an
clat|Latzug eng|vz|rü|bi|st||r
ulat|Latzug im Untergriff|vz|rü,bi||st|hg|r
sulat|Einarmiger Latzug|vz|rü|bi|st||r
apullm|Klimmzug an der Hilfsmaschine|vz|rü|bi|st||
spull|Gestreckter Latzug am Kabel|iso|rü|tr|st,ba||r
npull|Klimmzug mit neutralem Griff|vz|rü|bi|bar|hg|w
wpull|Breiter Klimmzug|vz|rü|bi|bar|sc,hg|wn
lpull|L-Klimmzug|vz|rü,ru|bi|bar|sc,hg|an
ringr|Rudern an Ringen|hz|rü|bi,ru|bar||
tbar|T-Bar-Rudern|hz|rü|bi|lh,st|rk|
pend|Pendlay Row|hz|rü|bi|lh|rk|
seal|Seal Row|hz|rü|bi|lh,kh||r
mrow|Rudermaschine sitzend|hz|rü|bi|st||r
hrow|Hohes Rudern an der Maschine|hz|rü|bi|st||r
scrow|Einarmiges Rudern am Kabel|hz|rü|bi|st||r
kroc|Schweres einarmiges Rudern|hz|rü|bi|kh|hg|n
rene|Renegade Row|hz|rü,ru|bi|kh,kb|hg|n
dhang|Hängen an der Stange|iso|rü||bar|sc,hg|sn
scapp|Schulterblatt-Klimmzug|vz|rü||bar||n
preac|Scottcurls|iso|bi||st,lh,kh|hg|r
mcurl|Bizepsmaschine|iso|bi||st||r
incurl|Schrägbankcurls|iso|bi||kh||r
conc|Konzentrationscurls|iso|bi||kh||r
rcurl|Reverse Curls|iso|bi||lh,kh,st|hg|r
bcurl|Bandcurls|iso|bi||ba||r
rope|Trizepsdrücken mit Seil|iso|tr||st||r
cover|Trizeps über Kopf am Kabel|iso|tr||st|sc|r
mtri|Trizepsmaschine|iso|tr||st||r
mdip|Dip-Maschine|hp|tr,br||st||r
kick|Trizeps-Kickback|iso|tr||kh,st,ba||r
jm|JM Press|iso|tr||lh|hg|rn
crunch|Crunch|co|ru||0|rk|
mcrunch|Bauchmaschine|co|ru||st|rk|r
rcrunch|Reverse Crunch|co|ru||0||
bicyc|Fahrrad-Crunch|co|ru||0|rk|
toes|Toes to Bar|co|ru||bar|sc,hg|an
kneer|Knieheben hängend|co|ru||bar||
captain|Knieheben im Stütz|co|ru||st||
wchop|Holzhacker am Kabel|co|ru||st,ba||r
rust|Russian Twist|co|ru||0,kh,kb|rk|rn
mtwist|Rumpfdrehmaschine|co|ru||st|rk|rn
sideb|Seitbeugen|co|ru||kh,kb||n
vup|Klappmesser|co|ru||0|rk|n
bear|Bear Crawl|co|ru|sh|0|hg|sn
mount|Mountain Climbers|co|ru|qu|0|hg|s
suit|Suitcase Carry|co|ru||kh,kb||s
ohcar|Überkopf-Tragen|co|ru,sh||kh,kb|sc|sn
dflag|Dragon Flag|co|ru||0|rk|an
hrope|Battle Ropes|co|ru,sh|tr|st|sc|srn
bslam|Ball Slam|co|ru,rü||st|sc,rk|n
rmed|Rotationswurf mit Medizinball|co|ru||st|rk|n
tgu|Turkish Get-up|co|ru,sh|gl|kb,kh|sc|an
kbclean|Kettlebell Clean|hi|gl,ha|sh|kb|rk|n
kbsn|Kettlebell Snatch|hi|gl,sh|ha|kb|sc,rk|an
hclean|Power Clean aus dem Hang|hi|gl,ha|rü|lh|rk,hg|an
cj|Umsetzen und Stoßen|hi|gl,qu,sh|ha|lh|rk,sc,hg,kn|an
cpull|Clean Pull|hi|gl,ha,rü||lh|rk|an
devil|Devil Press|hi|sh,gl|ru|kh|sc,rk,kn|n
manm|Man Makers|co|ru,sh|qu|kh|sc,kn|n
bbj|Burpee Broad Jump|co|ru,qu|br|0|kn,hg,fs|n
sledp|Schlitten ziehen|hz|rü,ha|bi|st||n
sandb|Ausfallschritte mit Sandsack|lu|qu,gl|ru|st|kn|n
yoke|Yoke Walk|co|ru,qu||lh|rk|sn
atlas|Atlas Stone|hi|gl,rü|bi|st|rk,hg|an
tire|Reifen wenden|hi|gl,qu|rü|st|rk,hg|an
flag|Front Lever Raises|vz|rü,ru||bar|sc,hg|an
bleve|Back Lever|iso|rü,sh||bar|sc|san
flev|Front Lever|vz|rü,ru||bar|sc|san
planche|Planche Lean|hp|sh,br|ru|0|hg,sc|san
crow1|Krähe|co|ru,sh||0|hg|sn
bridgeg|Brücke|co|rü|sh|0|rk,sc,hg|sn
rmu|Muscle-up an Ringen|vz|rü|br,tr|bar|sc,hg|an
rdip|Dips an Ringen|hp|br,tr|sh|bar|sc,hg|an
hangb|Hängen am Griffbrett|iso|rü||bar|hg|san
wroll|Handgelenkrolle|iso|bi||st,kh|hg|rn
gripp|Griffkraft-Trainer|iso|bi||0|hg|rn
neckm|Nackenmaschine|iso|rü||st||rn
clam|Muschel|re|gl||0,ba||h
sabd|Seitliches Beinheben|re|gl||0||h
bwalk|Seitgang mit Band|re|gl||ba||h
wsit|Wandsitz|re|qu|gl|0||sh
tke|Kniestrecken im Stand mit Band|re|qu||ba||h
quadset|Oberschenkel anspannen|re|qu||0||sh
sldown|Langsam von der Stufe absteigen|re|qu,gl||0||h
spsq|Spanische Kniebeuge mit Band|re|qu||ba||sh
eccalf|Langsames Wadenheben|re|wa||0||h
slcalf|Einbeiniges Wadenheben|re|wa||0||h
cisoh|Wadenheben halten|re|wa||0||sh
towcalf|Wadenheben mit Handtuch unter den Zehen|re|wa||0||h
tib|Fußspitzen heben an der Wand|re|wa||0||h
foot|Kurzer Fuß|re|wa||0||sh
bal|Einbeinstand|re|wa,ru||0||sh
evers|Fuß nach außen gegen das Band|re|wa||ba||h
exrot|Außenrotation|re|sh|rü|ba,st,kh||hr
isor|Außenrotation gegen die Wand|re|sh||0||shr
wslide|Wandrutschen|re|sh,rü||0||h
scpush|Schulterblatt-Liegestütz an der Wand|re|sh|ru|0||h
ytw|Y, T und W in Bauchlage|re|rü,sh||0||h
wext|Handrücken heben mit Gewicht|re|||kh,ba,0||hr
wflex|Handfläche heben mit Gewicht|re|||kh,ba,0||hr
prosup|Unterarm drehen|re|||kh,0||hr
wiso|Handgelenk halten|re|||0||shr
squeezeb|Ball kneten|re|||0||shr
hbridge|Beckenheben mit langen Beinen|re|ha,gl||0||h
slidec|Beinbeuger mit Handtuch auf glattem Boden|re|ha|gl|0||h
isoham|Fersen in den Boden drücken|re|ha||0||sh
addsq|Ball zwischen den Knien drücken|re|gl||0||sh
cope|Copenhagen-Seitstütz, Knie abgelegt|re|gl,ru||0||sh
hipfl|Knie heben gegen das Band|re|qu||ba,0||h
curlup|Curl-up mit Hand unter dem Rücken|re|ru||0||sh
catcow|Katze und Kuh|re|ru,rü||0||h
nod|Kinn zurückziehen|re|rü||0||hr
niso|Kopf gegen die Hand halten|re|rü||0||shr
shsq|Schulterblätter zusammenziehen|re|rü||0||hr`;
for (const l of XR2.split('\n')) {
  const [id, n, p, a, b, q, j, f] = l.split('|'),
    z = s => (s ? s.split(',') : []);
  if (XD[id]) throw Error('doppelt ' + id);
  XD[id] = { id, n, p, a: z(a), b: z(b), q: z(q), j: z(j), f: f || '' };
  EX[id] = n;
}
XD.pecdeck.n = EX.pecdeck = 'Negativ-Brustpresse';
// So geht es: eigene Anleitung, sonst Merksatz zum Bewegungsmuster
const HOW = {
  clam: 'Seitlage, Knie gebeugt, Füße zusammen. Oberes Knie öffnen, Becken bleibt still, langsam schließen.',
  sabd: 'Seitlage, oberes Bein gestreckt und leicht nach hinten. Bis Hüftbreite heben, langsam senken.',
  bwalk: 'Band über den Knien, leicht in die Hocke. Kleine Schritte zur Seite, Spannung halten.',
  wsit: 'Rücken an der Wand, nur so tief, wie es gut geht. Fersen am Boden.',
  tke: 'Band hinter dem Knie, vorn befestigt. Knie langsam ganz strecken, zwei Sekunden halten.',
  quadset: 'Bein lang, Kniekehle in ein Handtuch drücken, Oberschenkel anspannen.',
  sldown: 'Auf einer niedrigen Stufe stehen. Drei Sekunden absenken, bis die andere Ferse tippt. Knie zeigt über den Fuß.',
  spsq: 'Festes Band hinter beiden Knien, zurücklehnen und halten. Schienbeine bleiben senkrecht.',
  eccalf: 'Beidbeinig hoch, langsam in drei Sekunden absenken. Am Anfang nur bis zum Boden.',
  slcalf: 'Auf einem Bein drei Sekunden hoch, drei Sekunden runter. An der Wand abstützen.',
  cisoh: 'Fersen halb heben und ruhig halten. Später auf einem Bein.',
  towcalf: 'Zehen auf einem gerollten Handtuch an einer Stufe. Drei Sekunden hoch, zwei halten, drei runter.',
  tib: 'Rücken an die Wand, Fersen ein Stück davor. Fußspitzen hochziehen, langsam senken.',
  foot: 'Ballen Richtung Ferse ziehen, ohne die Zehen zu krallen. Fünf Sekunden halten, lösen, wiederholen.',
  bal: 'Barfuß auf einem Bein stehen, Knie leicht gebeugt. Schwerer: Augen schließen oder auf ein Kissen.',
  evers: 'Band um den Vorfuß, Fuß langsam nach außen drehen und zurück.',
  exrot: 'Ellbogen am Körper, 90 Grad gebeugt. Unterarm langsam nach außen drehen, wenig Gewicht.',
  isor: 'Seitlich an der Wand, Ellbogen 90 Grad. Handrücken mit halber Kraft gegen die Wand drücken.',
  wslide: 'Unterarme an der Wand, langsam nach oben gleiten, Schultern bleiben tief.',
  scpush: 'Arme gestreckt an der Wand. Schulterblätter zusammen und dann weit auseinander schieben.',
  ytw: 'Bauchlage, Daumen nach oben. Arme kurz als Y, T und W anheben. Eine Runde ist eine Wiederholung.',
  wext: 'Unterarm auf dem Tisch, Handrücken oben. Hoch mit Hilfe der anderen Hand, in drei Sekunden absenken.',
  wflex: 'Unterarm auf dem Tisch, Handfläche oben. Langsam heben und in drei Sekunden absenken.',
  prosup: 'Hammer oder Hantel am Ende greifen, Unterarm langsam nach innen und außen drehen.',
  wiso: 'Handgelenk gerade, mit der anderen Hand leicht dagegen drücken und halten.',
  squeezeb: 'Weichen Ball oder ein gerolltes Handtuch mit mittlerer Kraft drücken und halten.',
  hbridge: 'Rückenlage, Fersen weiter weg als beim normalen Beckenheben. Hüfte langsam heben und senken.',
  slidec: 'Rückenlage, Fersen auf dem Handtuch, Hüfte oben. Beine langsam ausstrecken, dann Hüfte ablegen und zurück.',
  isoham: 'Rückenlage, Knie leicht gebeugt. Fersen mit halber Kraft in den Boden drücken.',
  addsq: 'Rückenlage, Ball oder Kissen zwischen den Knien, mit mittlerer Kraft drücken.',
  cope: 'Seitstütz, oberes Knie auf einem Stuhl oder Bett. Hüfte heben und halten.',
  hipfl: 'Im Stand das Knie langsam bis auf Hüfthöhe heben und kontrolliert senken.',
  curlup: 'Eine Hand unter dem unteren Rücken, ein Bein angestellt. Kopf und Schultern nur leicht heben, zehn Sekunden halten.',
  catcow: 'Vierfüßlerstand. Rücken langsam rund machen und wieder sinken lassen, nur im angenehmen Bereich.',
  nod: 'Kinn gerade nach hinten schieben, als wolltest du ein Doppelkinn machen. Drei Sekunden halten.',
  niso: 'Hand an die Stirn, dann an die Seite. Leicht dagegen drücken, der Kopf bewegt sich nicht.',
  shsq: 'Aufrecht sitzen, Schulterblätter nach hinten unten ziehen, drei Sekunden halten.',
  scalfb: 'Aufrecht sitzen, Fersen langsam heben und senken. Eine Tasche auf den Knien macht es schwerer.',
  bridge: 'Fersen in den Boden, Hüfte heben, bis Knie, Hüfte und Schultern eine Linie bilden.',
  sbridge: 'Ein Bein bleibt in der Luft, das Becken kippt nicht ab.',
  bdog: 'Gegenüberliegenden Arm und Bein strecken, Rücken bleibt ruhig, zehn Sekunden halten.',
  dbug: 'Unterer Rücken bleibt am Boden, Arm und Gegenbein langsam strecken.',
  splank: 'Unterarm unter der Schulter, Körper bildet eine Linie.',
  face: 'Seil Richtung Stirn ziehen, Hände wandern nach hinten.',
};
const CUE = {
  hp: 'Schulterblätter nach hinten unten, Handgelenke gerade, kontrolliert absenken.',
  vp: 'Rumpf fest, Rippen unten, Kopf leicht zurück und die Last gerade nach oben führen.',
  vz: 'Erst die Schulterblätter nach unten ziehen, dann die Ellbogen. Ohne Schwung.',
  hz: 'Brust raus, Ellbogen nach hinten ziehen, kurz halten, langsam zurück.',
  sq: 'Ganzer Fuß am Boden, Knie zeigen in Richtung der Zehen, Rumpf bleibt fest.',
  hi: 'Hüfte nach hinten schieben, Rücken gerade, Kraft aus Gesäß und Beinrückseite.',
  lu: 'Vorderer Fuß bleibt ganz am Boden, Oberkörper ruhig, Knie zeigt über den Fuß.',
  iso: 'Nur das Zielgelenk bewegen, langsam absenken und kein Schwung.',
  co: 'Rippen und Becken bleiben übereinander, ruhig weiteratmen.',
  re: 'Langsam und kontrolliert bewegen.',
};
const howOf = id => HOW[id] || CUE[XD[id].p] || '';
