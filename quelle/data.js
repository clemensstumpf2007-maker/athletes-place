// athletesplace Pro: Übungen, Sportarten, Lebensmittel, Gerichte.
// Übung: id|Name|Muster|Hauptmuskeln|Nebenmuskeln|Ausstattung (eins davon reicht)|belastete Gelenke|Merkmale
// Ausstattung: lh Langhantel und Rack, kh Kurzhanteln, st Studio-Geräte, bar Klimmzugstange oder Barren, ba Band, kb Kettlebell, 0 nichts
// Gelenke: kn Knie, sc Schulter, rk unterer Rücken, hg Hand/Ellbogen, fs Fuß/Achillessehne
// Merkmale: w Eigengewicht plus Zusatz, s Sekunden, r im Sitzen/Rollstuhl möglich, a anspruchsvoll, m Grundübung
const XR = `bench|Bankdrücken|hp|br|tr,sh|lh|sc,hg|mr
dbench|Kurzhantel-Bankdrücken|hp|br|tr,sh|kh|sc|mr
incl|Schrägbankdrücken|hp|br|sh,tr|lh,st|sc|r
dincl|Schrägbankdrücken mit Kurzhanteln|hp|br|sh,tr|kh|sc|r
mpress|Brustpresse|hp|br|tr|st||mr
push|Liegestütz|hp|br|tr,ru|0|hg|m
kpush|Liegestütz an erhöhter Fläche|hp|br|tr|0||m
fly|Butterfly|iso|br||st|sc|r
cfly|Kabelzug-Fliegende|iso|br||st||r
bpress|Bandrücken vor der Brust|hp|br|tr|ba||mr
squat|Kniebeuge|sq|qu,gl|ha,ru|lh|kn,rk|m
fsquat|Frontkniebeuge|sq|qu|gl,ru|lh|kn,hg|ma
gsquat|Goblet Squat|sq|qu,gl|ru|kh,kb|kn|m
bsquat|Kniebeuge ohne Gewicht|sq|qu|gl|0|kn|m
box|Kniebeuge auf Kasten|sq|gl,qu|ha|0,kh||m
legp|Beinpresse|sq|qu,gl|ha|st|kn|m
hack|Hackenschmidt-Kniebeuge|sq|qu|gl|st|kn|
bulg|Bulgarische Kniebeuge|lu|qu,gl|ha|kh,0|kn|
lunge|Ausfallschritte|lu|qu,gl|ha|kh,0|kn|
rlunge|Rückwärtige Ausfallschritte|lu|gl,qu|ha|kh,0||
step|Step-ups|lu|qu,gl|wa|kh,0|kn|
legx|Beinstrecker|iso|qu||st|kn|
dead|Kreuzheben|hi|ha,gl,rü|ru|lh|rk,hg|m
sumo|Sumo-Kreuzheben|hi|gl,ha|rü,qu|lh|rk,hg|ma
trap|Trap-Bar-Kreuzheben|hi|gl,qu|ha,rü|st|hg|m
rdl|Rumänisches Kreuzheben|hi|ha,gl|rü|lh,kh|rk|m
thrust|Hip Thrust|hi|gl|ha|lh,st||m
bridge|Beckenheben|hi|gl|ha|0||m
sbridge|Einbeiniges Beckenheben|hi|gl,ha||0||
swing|Kettlebell Swing|hi|gl,ha|ru|kb|rk|
legc|Beinbeuger|iso|ha||st||
nord|Nordic Curls|iso|ha||0|kn|a
hyper|Rückenstrecker|hi|rü,gl|ha|st|rk|
calf|Wadenheben|iso|wa||st,kh,0|fs|
scalf|Wadenheben im Sitzen|iso|wa||st||
abd|Abduktoren|iso|gl||st,ba||
press|Schulterdrücken|vp|sh|tr|lh|sc,rk|mr
dpress|Kurzhantel-Schulterdrücken|vp|sh|tr|kh|sc|mr
mshould|Schulterpresse|vp|sh|tr|st|sc|mr
land|Landmine Press|vp|sh,br|tr|lh||m
pike|Pike Push-up|vp|sh|tr|0|sc,hg|m
bshould|Band-Schulterdrücken|vp|sh|tr|ba||mr
side|Seitheben|iso|sh||kh,ba,st||r
face|Face Pulls|iso|sh,rü||st,ba||r
rear|Reverse Butterfly|iso|sh,rü||st,kh||r
pull|Klimmzug|vz|rü|bi|bar|sc,hg|mw
chin|Klimmzug im Untergriff|vz|rü,bi||bar|hg|mw
apull|Klimmzug mit Bandhilfe|vz|rü|bi|bar||m
lat|Latzug|vz|rü|bi|st||mr
blat|Band-Latzug|vz|rü|bi|ba||mr
row|Rudern vorgebeugt|hz|rü|bi|lh|rk|m
drow|Kurzhantel-Rudern|hz|rü|bi|kh,kb||m
crow|Rudern am Kabel|hz|rü|bi|st||mr
crrow|Brustgestütztes Rudern|hz|rü|bi|st,kh||mr
brow|Band-Rudern|hz|rü|bi|ba||mr
inv|Rudern unter der Stange|hz|rü|bi,ru|bar||m
trow|Rudern am Handtuch oder Tisch|hz|rü|bi|0||m
dip|Dip|hp|br,tr|sh|bar|sc,hg|mw
bdip|Dips zwischen Stühlen|iso|tr|br|0|sc|
curl|Bizepscurls|iso|bi||kh,lh,ba,st|hg|r
hcurl|Hammercurls|iso|bi||kh,ba||r
ccurl|Curls am Kabel|iso|bi||st||r
tri|Trizepsdrücken am Kabel|iso|tr||st,ba||r
skull|French Press|iso|tr||lh,kh|hg|r
over|Trizeps über Kopf|iso|tr||kh,ba|sc|r
dia|Enge Liegestütz|iso|tr|br|0|hg|
plank|Plank|co|ru||0||s
splank|Seitstütz|co|ru||0|sc|s
hollow|Hollow Hold|co|ru||0||s
legr|Beinheben hängend|co|ru||bar|sc|
legrl|Beinheben im Liegen|co|ru||0|rk|
dbug|Dead Bug|co|ru||0||
bdog|Bird Dog|co|ru|gl|0||
pallof|Pallof Press|co|ru||st,ba||r
ccrunch|Kabel-Crunch|co|ru||st|rk|r
wheel|Ab Wheel|co|ru||0|rk,sc|a
rtwist|Rumpfdrehen im Sitzen|co|ru||0,kh,ba||r
farmer|Farmer's Walk|co|ru|bi|kh,kb|hg|s
clean|Power Clean|hi|gl,ha|sh,rü|lh|rk,hg,kn|a
snatch|Reißen|hi|gl,ha|sh,rü|lh|rk,hg,sc,kn|a
thruster|Thruster|sq|qu,sh|gl,tr|lh,kh|kn,sc|
burpee|Burpees|co|ru|br,qu|0|kn,hg,fs|
wall|Wall Balls|sq|qu|sh|st|kn|
sled|Schlitten schieben|lu|qu,gl|wa|st||
hold|Handstand an der Wand|vp|sh|ru|0|sc,hg|sa
lsit|L-Sit|co|ru|tr|0,bar|hg|sa
mu|Muscle-up|vz|rü|br,tr|bar|sc,hg|wa`;
const XD = {},
  EX = {};
for (const l of XR.split('\n')) {
  const [id, n, p, a, b, q, j, f] = l.split('|'),
    z = s => (s ? s.split(',') : []);
  XD[id] = { id, n, p, a: z(a), b: z(b), q: z(q), j: z(j), f: f || '' };
  EX[id] = n;
}
const MU = {
  br: 'Brust',
  rü: 'Rücken',
  sh: 'Schultern',
  bi: 'Bizeps',
  tr: 'Trizeps',
  qu: 'Oberschenkel vorn',
  ha: 'Oberschenkel hinten',
  gl: 'Gesäß',
  wa: 'Waden',
  ru: 'Rumpf',
};
const EQ = {
  studio: 'Fitnessstudio',
  lh: 'Langhantel und Rack',
  kh: 'Kurzhanteln',
  kb: 'Kettlebell',
  bar: 'Klimmzugstange oder Barren',
  ba: 'Bänder',
};
const LIM = { kn: 'Knie', sc: 'Schulter', rk: 'Unterer Rücken', hg: 'Hand oder Ellbogen', fs: 'Fuß oder Achillessehne' };
// Alle 14 Allergene, die in der EU auf der Packung stehen müssen (Krebs- und Weichtiere zusammen)
const ALG = {
  gl: 'Gluten',
  mi: 'Milch und Laktose',
  ei: 'Ei',
  nu: 'Nüsse',
  er: 'Erdnuss',
  so: 'Soja',
  fi: 'Fisch',
  se: 'Sesam',
  sl: 'Sellerie',
  sn: 'Senf',
  lu: 'Lupine',
  kr: 'Krebs- und Weichtiere',
  su: 'Sulfite',
};
// Wo ein Allergen oft versteckt ist. Steht im Essen hinter dem Aufklapper
const ALGT = {
  gl: 'Auch in Sojasoße, Brühwürfeln, Bier, Panade und fertigen Soßen. Hafer, Hirse, Quinoa und Mais nur kaufen, wenn „glutenfrei“ draufsteht. Linsen vor dem Kochen verlesen.',
  mi: 'Auch in Wurst, Brot, Margarine, Fertigsoßen und Eiweißpulver aus Molke.',
  ei: 'Auch in frischen Nudeln, Panade, Mayonnaise und als Lysozym in Hartkäse.',
  nu: 'Gemeint sind Mandel, Haselnuss, Walnuss, Cashew und andere Schalenfrüchte. Auch in Müsli, Pesto und Gebäck. Erdnuss ist eine eigene Auswahl.',
  er: 'Auch in Saté-Soße, Müsliriegeln und Gebäck. Viele reagieren auch auf Lupine, einzelne auf Erbse oder Linse. Klär das ärztlich.',
  so: 'Auch in Sojasoße, Seitan, Brot, Margarine und Fertiggerichten. Lupine kann mitreagieren.',
  fi: 'Auch in Worcestersoße, Asia-Soßen und Fischöl-Kapseln.',
  se: 'Auch in Hummus, Falafel, Brötchen und Knäckebrot.',
  sl: 'Auch in Brühe, Suppengrün, Gewürzmischungen, Wurst und Soßen.',
  sn: 'Auch in Dressings, Marinaden, Gewürzgurken, Wurst und Gewürzmischungen.',
  lu: 'Auch in glutenfreiem Brot, Eiweißbrot und veganen Ersatzprodukten.',
  kr: 'Garnele, Krabbe, Hummer, Muschel, Schnecke und Tintenfisch. Auch in Surimi und Asia-Soßen.',
  su: 'Auch in Trockenobst, Wein, Essig, Kartoffelprodukten und Kokosmilch.',
};
const DIETS = { alles: 'Alles', pesc: 'Pescetarisch', veg: 'Vegetarisch', vegan: 'Vegan' };
const DIST = { r5: ['5 km', 5], r10: ['10 km', 10], r21: ['Halbmarathon', 21.0975], r42: ['Marathon', 42.195] },
  LIFT = ['bench', 'squat', 'dead', 'press', 'pull', 'dip'];
// Sportart: Name|Art|Strecke|Beinbelastung|hart|kcal-Faktor (MET, gerundet)
const SPORT = `Krafttraining|gym|0|0|1|5
Laufen|run|1|1|1|9.5
Radfahren|bike|1|1|0|7.5
Schwimmen|other|1|0|0|7
Triathlon|other|1|1|1|9
Hyrox|other|0|1|1|9
CrossFit|other|0|1|1|9
Calisthenics|other|0|0|1|6
Fußball|other|0|1|1|8
Basketball|other|0|1|1|7
Handball|other|0|1|1|8
Volleyball|other|0|1|0|5
Hockey|other|0|1|1|8
American Football|other|0|1|1|8
Rugby|other|0|1|1|8
Tennis|other|0|1|1|7
Badminton|other|0|1|0|6
Tischtennis|other|0|0|0|4
Squash|other|0|1|1|8
Padel|other|0|1|0|6
Golf|other|1|0|0|4
Klettern|other|0|0|1|7
Bouldern|other|0|0|1|7
Boxen|other|0|0|1|8
Kickboxen|other|0|1|1|9
Judo|other|0|1|1|9
Brazilian Jiu-Jitsu|other|0|0|1|8
Karate|other|0|1|0|7
Ringen|other|0|1|1|8
Turnen|other|0|0|1|5
Leichtathletik|other|0|1|1|7
Gewichtheben|other|0|1|1|6
Tanzen|other|0|1|0|5
Ballett|other|0|1|0|5
Yoga|other|0|0|0|3
Pilates|other|0|0|0|3
Mobilität|other|0|0|0|2.5
Wandern|other|1|1|0|6
Trailrunning|other|1|1|1|10
Walking|other|1|0|0|4
Mountainbike|other|1|1|1|8.5
Handbike|bike|1|0|0|7
Rollstuhlsport|other|1|0|1|6
Rudern|other|1|0|1|8
Kanu|other|1|0|0|6
Stand-up-Paddling|other|1|0|0|5
Surfen|other|0|0|0|5
Segeln|other|0|0|0|3
Tauchen|other|0|0|0|7
Ski alpin|other|1|1|1|6
Langlauf|other|1|1|1|9
Snowboard|other|1|1|0|5
Eislaufen|other|1|1|0|7
Inlineskaten|other|1|1|0|7.5
Skateboard|other|0|1|0|5
Reiten|other|0|0|0|5
Fechten|other|0|1|0|6
Bogenschießen|other|0|0|0|4
Parkour|other|0|1|1|8
Seilspringen|other|0|1|1|11
Spinning|bike|1|1|1|8.5
Aerobic|other|0|1|0|7
Physiotherapie|other|0|0|0|3
Anderes|other|1|0|0|5`
  .split('\n')
  .map(l => {
    const a = l.split('|');
    return [a[0], a[1], +a[2], +a[3], +a[4], +a[5]];
  });
// Lebensmittel je 100 g: kcal, Eiweiß, Kohlenhydrate, Fett | Allergene | Stufe (v vegan, g vegetarisch, f Fisch, m Fleisch) | Einkaufsgruppe
// | Allergene, die oft im gekauften Produkt stecken (Hinweis zum Einkaufen) | Einheit (ml, st Stück, do Dose, el Esslöffel, je mit Gramm) | worauf achten
// (roh) heißt: trocken oder roh gewogen. Bohnen, Kichererbsen und Thunfisch zählen abgetropft aus der Dose
const FR = `Haferflocken|370,13,59,7|gl|v|Trocken
Glutenfreie Haferflocken|370,13,59,7||v|Trocken|||als glutenfrei gekennzeichnet
Reisflocken|360,7,79,1||v|Trocken|gl
Hirse (roh)|360,11,69,4||v|Trocken|gl
Milch|64,3.4,4.8,3.5|mi|g|Kühlung||ml
Sojadrink|42,3.5,2.5,2|so|v|Trocken||ml|ungesüßt
Reisdrink|50,.3,10,1||v|Trocken|nu|ml
Magerquark|67,12,4,.2|mi|g|Kühlung
Skyr|63,11,4,.2|mi|g|Kühlung
Hüttenkäse|98,12,3,4.3|mi|g|Kühlung
Sojajoghurt|55,4.5,2.5,2.7|so|v|Kühlung|nu||ungesüßt
Kokosjoghurt|110,1,5,10||v|Kühlung|mi,so,nu||aus Kokosmilch, nicht nur mit Kokosgeschmack
Banane|93,1.1,20,.3||v|Obst und Gemüse
Apfel|54,.3,12,.2||v|Obst und Gemüse
Beeren|45,1,8,.4||v|Obst und Gemüse|||frisch oder tiefgekühlt
Datteln|280,2,65,.4||v|Trocken
Walnüsse|690,15,11,65|nu|v|Trocken
Mandelmus|640,24,9,56|nu|v|Trocken|er,se
Erdnussmus|620,26,12,50|er|v|Trocken|nu,se||ohne Zucker
Sonnenblumenkerne|590,22,12,50||v|Trocken
Kürbiskerne|570,30,10,46||v|Trocken
Leinsamen|515,22,3,41||v|Trocken|||geschrotet
Vollkornbrot|215,7.5,39,1.5|gl|v|Brot|se,so,nu,mi,lu
Glutenfreies Brot|240,4,45,4||v|Brot|ei,mi,so,lu,se
Reiswaffeln|385,8,81,3||v|Trocken|gl,se
Maistortillas|220,5.500,44,2.800||v|Brot|gl||aus reinem Mais
Ei|150,12.5,1,11|ei|g|Kühlung||st60|Größe M oder L
Käse|350,25,0,28|mi|g|Kühlung|ei
Feta|265,16,1,22|mi|g|Kühlung
Mozzarella|250,18,1,19|mi|g|Kühlung
Hummus|240,7,14,16|se|v|Kühlung|sn,su
Avocado|160,2,4,15||v|Obst und Gemüse
Reis (roh)|350,7.5,77,1||v|Trocken
Nudeln (roh)|355,12.5,71,1.5|gl|v|Trocken|ei,so
Reisnudeln (roh)|355,7,79,1||v|Trocken
Rote-Linsen-Nudeln (roh)|340,25,50,2||v|Trocken|gl,so
Couscous (roh)|355,12,70,1.8|gl|v|Trocken
Quinoa (roh)|365,14,60,6||v|Trocken|gl
Kartoffeln|75,2,16,.1||v|Obst und Gemüse
Süßkartoffeln|86,1.6,18,.1||v|Obst und Gemüse
Hähnchenbrust|108,23,0,1.5||m|Kühlung|||roh gewogen, ungewürzt
Putenbrust|107,24,0,1||m|Kühlung|||roh gewogen, ungewürzt
Rinderhack|215,20,0,15||m|Kühlung|||roh gewogen
Rindersteak|130,22,0,4.5||m|Kühlung|||roh gewogen
Lachs|200,20,0,13|fi|f|Kühlung|||roh gewogen
Thunfisch (Dose)|110,25,0,1|fi|f|Trocken|so,sl|do135|abgetropft
Seelachs|80,18,0,.8|fi|f|Kühlung|||roh gewogen, ohne Panade
Tofu|135,14,2,8|so|v|Kühlung|gl||natur
Tempeh|190,19,8,9|so|v|Kühlung|gl||natur
Seitan|150,25,8,2|gl,so|v|Kühlung|sl,sn||meist mit Sojasoße
Linsen (roh)|330,24,50,1.5||v|Trocken|gl
Kidneybohnen|105,7.5,15,.6||v|Trocken|su|do240|aus Dose oder Glas, abgetropft
Kichererbsen|125,7,17,2.500||v|Trocken|su|do240|aus Dose oder Glas, abgetropft
Weiße Bohnen|95,7,13,.5||v|Trocken|su|do240|aus Dose oder Glas, abgetropft
Erbsen|80,6,11,.5||v|Obst und Gemüse|||tiefgekühlt oder frisch
Erbsenprotein|380,80,4,6||v|Trocken|so,mi||ohne Zusätze
Gemüse|30,2,4,.3||v|Obst und Gemüse|sl||bunt gemischt
Spinat|23,2.9,1,.4||v|Obst und Gemüse|mi||frisch oder tiefgekühlt, ohne Rahm
Tomatensoße|45,1.5,6,1.5||v|Trocken|sl,mi,gl||oder passierte Tomaten
Kokosmilch|180,1.8,3,18||v|Trocken|su|ml|ungesüßt
Olivenöl|885,0,0,100||v|Trocken||el10
Rapsöl|885,0,0,100||v|Trocken||el10`;
const F = Object.create(null),
  FI = Object.create(null);
for (const l of FR.split('\n')) {
  const [n, v, a, s, g, o, u, k] = l.split('|');
  F[n] = v.split(',').map(Number);
  FI[n] = { a: a ? a.split(',') : [], s, g, o: o ? o.split(',') : [], u: u || '', k: k || '' };
}
// Gerichte: Mahlzeit (0 Frühstück, 1 Mittag, 2 Snack, 3 Abend)|Name|Zutaten in Gramm
const ML = `0|Overnight Oats mit Beeren|Haferflocken 80,Milch 200,Magerquark 150,Beeren 120
0|Porridge mit Banane und Erdnussmus|Haferflocken 80,Sojadrink 300,Banane 120,Erdnussmus 20
0|Brot mit Ei und Hüttenkäse|Vollkornbrot 120,Ei 120,Hüttenkäse 100,Gemüse 100
0|Skyr-Bowl mit Walnüssen|Skyr 300,Beeren 150,Haferflocken 40,Walnüsse 15
0|Hirsebrei mit Beeren und Kürbiskernen|Hirse (roh) 80,Reisdrink 250,Beeren 120,Kürbiskerne 25,Erbsenprotein 20
0|Reisbrei mit Banane|Reisflocken 80,Reisdrink 250,Banane 120,Erbsenprotein 25,Leinsamen 10
0|Omelett mit Spinat und Kartoffeln|Ei 180,Spinat 100,Kartoffeln 250,Rapsöl 8
0|Tofu-Rührei auf Brot|Tofu 180,Vollkornbrot 100,Gemüse 100,Rapsöl 8
0|Glutenfreies Porridge mit Mandelmus|Glutenfreie Haferflocken 80,Sojadrink 300,Mandelmus 20,Apfel 120
0|Süßkartoffel-Bohnen-Pfanne|Süßkartoffeln 300,Weiße Bohnen 200,Spinat 100,Olivenöl 10
1|Hähnchen mit Reis und Gemüse|Reis (roh) 90,Hähnchenbrust 180,Gemüse 250,Olivenöl 12
1|Chili sin Carne mit Reis|Reis (roh) 80,Kidneybohnen 250,Erbsenprotein 15,Tomatensoße 200,Olivenöl 8
1|Kartoffeln mit Quark und Leinsamen|Kartoffeln 400,Magerquark 300,Leinsamen 15,Olivenöl 8
1|Nudeln mit Hacksoße|Nudeln (roh) 100,Rinderhack 120,Tomatensoße 200,Gemüse 100
1|Couscous-Salat mit Feta|Couscous (roh) 90,Feta 80,Kichererbsen 120,Gemüse 200
1|Quinoa-Bowl mit Kichererbsen|Quinoa (roh) 80,Kichererbsen 180,Avocado 60,Gemüse 200,Kürbiskerne 15
1|Thunfisch-Reis-Bowl|Reis (roh) 90,Thunfisch (Dose) 130,Avocado 60,Gemüse 150
1|Puten-Wraps|Maistortillas 150,Putenbrust 150,Gemüse 150,Avocado 60
1|Linsennudeln mit Tomatensoße|Rote-Linsen-Nudeln (roh) 110,Tomatensoße 250,Spinat 100,Olivenöl 10
1|Tempeh mit Reisnudeln|Reisnudeln (roh) 80,Tempeh 150,Gemüse 250,Rapsöl 8
1|Seitan-Gyros mit Kartoffeln|Seitan 170,Kartoffeln 350,Gemüse 200,Olivenöl 12
2|Quark mit Banane und Walnüssen|Magerquark 250,Banane 120,Walnüsse 15
2|Sojajoghurt mit Haferflocken|Sojajoghurt 300,Haferflocken 40,Beeren 100
2|Brot mit Hummus|Vollkornbrot 100,Hummus 60,Gemüse 100
2|Skyr mit Beeren|Skyr 250,Beeren 150
2|Reiswaffeln mit Avocado|Reiswaffeln 40,Avocado 80,Kürbiskerne 10
2|Bananen-Protein-Shake|Reisdrink 300,Banane 120,Erbsenprotein 30
2|Apfel mit Erdnussmus|Apfel 180,Erdnussmus 25
2|Datteln mit Mandelmus|Datteln 50,Mandelmus 20
2|Hartgekochte Eier mit Gemüse|Ei 120,Gemüse 200
2|Kokosjoghurt mit Beeren und Kernen|Kokosjoghurt 150,Beeren 120,Sonnenblumenkerne 15,Erbsenprotein 15
3|Lachs mit Kartoffeln und Gemüse|Lachs 150,Kartoffeln 350,Gemüse 250,Olivenöl 5
3|Linsen-Bolognese|Nudeln (roh) 80,Linsen (roh) 60,Tomatensoße 250,Olivenöl 8
3|Tofu-Pfanne mit Reis|Reis (roh) 80,Tofu 200,Gemüse 250,Olivenöl 8
3|Nudelsalat mit Mozzarella|Nudeln (roh) 90,Mozzarella 100,Gemüse 250,Weiße Bohnen 100
3|Rindersteak mit Süßkartoffeln|Rindersteak 180,Süßkartoffeln 350,Gemüse 200,Olivenöl 8
3|Seelachs mit Reis und Spinat|Seelachs 220,Reis (roh) 80,Spinat 150,Olivenöl 12
3|Linsen-Kokos-Curry mit Reis|Linsen (roh) 80,Reis (roh) 60,Kokosmilch 80,Gemüse 200
3|Kichererbsen-Kartoffel-Curry|Kichererbsen 220,Kartoffeln 250,Tomatensoße 150,Spinat 100,Erbsen 80,Rapsöl 10
3|Hähnchen-Gemüse-Suppe mit Reisnudeln|Hähnchenbrust 170,Reisnudeln (roh) 60,Gemüse 300,Rapsöl 5
3|Shakshuka mit Brot|Ei 180,Tomatensoße 250,Vollkornbrot 80,Gemüse 100
3|Shakshuka mit glutenfreiem Brot|Ei 180,Tomatensoße 250,Glutenfreies Brot 80,Gemüse 100
3|Bohnen-Tacos|Maistortillas 120,Kidneybohnen 180,Avocado 70,Gemüse 150,Tomatensoße 80`
  .split('\n')
  .map(l => {
    const [s, n, z] = l.split('|');
    return {
      s: +s,
      n,
      ing: Object.fromEntries(
        z.split(',').map(x => {
          const i = x.lastIndexOf(' ');
          return [x.slice(0, i), +x.slice(i + 1)];
        }),
      ),
    };
  });
