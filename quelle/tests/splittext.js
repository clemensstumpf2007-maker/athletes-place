// 60 Splits, wie Leute sie wirklich aufschreiben. Erwartung je Training: Muskeln, Übungen mit Sätzen oder Art und Umfang
module.exports=(T,bad)=>{
const G='br,rü,sh,bi,tr,qu,ha,gl,wa,ru',O='br,rü,sh,bi,tr',U='qu,ha,gl,wa,ru',D='br,sh,tr',Z='rü,bi';
const F=[
['gym','Push Pull Beine',[D,Z,U]],['gym','Push/Pull/Legs',[D,Z,U]],['gym','PPL',[D,Z,U]],['gym','ppl x2',[D,Z,U,D,Z,U]],['gym','OK/UK',[O,U]],['gym','OK\nUK\nOK\nUK',[O,U,O,U]],['gym','OK, UK, Pause, OK, UK',[O,U,O,U]],
['gym','Upper Lower',[O,U]],['gym','2er Split OK UK',[O,U]],['gym','GK 3x',[G,G,G]],['gym','3x Ganzkörper',[G,G,G]],['gym','GK A\nGK B',[G,G]],['gym','Fullbody 3x die Woche',[G,G,G]],
['gym','Brust/Bizeps\nRücken/Trizeps\nBeine/Schultern',['br,bi','rü,tr',U+',sh']],['gym','Brust + Trizeps\nRücken + Bizeps\nBeine + Bauch\nSchulter + Nacken',['br,tr','rü,bi',U,'sh,rü']],
['gym','Montag Brust\nDienstag Rücken\nMittwoch Pause\nDonnerstag Beine\nFreitag Arme',['br','rü',U,'bi,tr']],['gym','Mo: Push\nMi: Pull\nFr: Beine',[D,Z,U]],['gym','Mo Push\nMi Pull\nFr Legs',[D,Z,U]],['gym','Mo - Brust\nDi - frei\nMi - Rücken',['br','rü']],
['gym','Tag 1: Brust\nTag 2: Rücken\nTag 3: Beine',['br','rü',U]],['gym','Day 1 Chest & Triceps\nDay 2 Back & Biceps\nDay 3 Legs & Shoulders',['br,tr','rü,bi',U+',sh']],['gym','1) Push\n2) Pull\n3) Legs',[D,Z,U]],
['gym','Chest\nBack\nLegs\nShoulders\nArms',['br','rü',U,'sh','bi,tr']],['gym','Brsut und Trizep\nRückn und Bizep\nBiene',['br,tr','rü,bi',U]],['gym','Oberköper\nUnterköper',[O,U]],['gym','Drücken\nZiehen\nBeine',[D,Z,U]],
['gym','Bankdrücken 4x8-10\nKreuzheben 3x5',[['bench 4x10'],['dead 3x5']]],['gym','Push: Bankdrücken 4x8-10, Schulterdrücken 3x10, Dips 3x12',[['bench 4x10','press 3x10','dip 3x12']]],['gym','5x5 Kniebeugen @80%, 5x5 Bankdrücken',[['squat 5x5','bench 5x5']]],['gym','Squat 5x5 @80%, Bench 5x5, Deadlift 1x5',[['squat 5x5','bench 5x5','dead 1x5']]],
['gym','Push\n- Bankdrücken 4x8\n- Schrägbank 3x10\n- Seitheben 3x15\nPull\n- Klimmzüge 4x8\n- Rudern 3x10\n- Curls 3x12\nBeine\n- Kniebeuge 4x8\n- Beinpresse 3x12\n- Wadenheben 4x15',[['bench 4x8','incl 3x10','side 3x15'],['pull 4x8','row 3x10','curl 3x12'],['squat 4x8','legp 3x12','calf 4x15']]],
['gym','Push Day:\nBankdrücken 4x8\nDips 3x10\n\nPull Day:\nLatzug 4x10\nRudern 4x10',[['bench 4x8','dip 3x10'],['lat 4x10','row 4x10']]],
['gym','• Bankdrücken 3 Sätze 8 Wdh\n• Kniebeuge 3 Sätze 5 Wdh',[['bench 3x8'],['squat 3x5']]],['gym','OK: KH Bankdrücken 3x10, Latziehen 3x10, Seitheben 3x15, Trizeps am Seil 3x12',[['dbench 3x10','lat 3x10','side 3x15','rope 3x12']]],['gym','UK: Kniebeugen 4x6, RDL 3x8, Beinstrecker 3x12, Beinbeuger 3x12, Waden 4x15',[['squat 4x6','rdl 3x8','legx 3x12','legc 3x12','calf 4x15']]],
['gym','Bankdrücken 80kg 4x8',[['bench 4x8']]],['gym','Arnold Split',['br,rü','sh,bi,tr',U]],['gym','Torso / Limbs',['br,rü,sh','bi,tr,qu,ha,gl,wa']],['gym','Po und Beine\nOberkörper\nPo und Beine',[U,O,U]],['gym','Hip Thrusts 4x10, Bulgarian Split Squats 3x10, Abduktoren 3x15',[['thrust 4x10','bulg 3x10','abd 3x15']]],
['gym','Bauch Beine Po',[U]],['gym','Cardio und Bauch',['ru']],['gym','4er Split: Brust/Trizeps, Rücken/Bizeps, Beine, Schultern',['br,tr','rü,bi',U,'sh']],['gym','Oberkörper schwer\nUnterkörper schwer\nOberkörper leicht\nUnterkörper leicht',[O,U,O,U]],
['run','10km locker',['easy 10']],['run','Intervalle 5x1000',['qual']],['run','5x1000m @4:00\n10 km easy\nLong Run 25km',['qual','easy 10','long 25']],['run','Dienstag Tempolauf 8 km\nDonnerstag locker 45 min\nSonntag LaLa 20 km',['tempo 8',"easy 45'",'long 20']],['run','3x pro Woche locker 5 km',['easy 5','easy 5','easy 5']],['run','8x400m Bahn, 2km ein- und auslaufen',['qual']],
['run','1h locker\n1:30h lang',["easy 60'","long 90'"]],['run','Schwellenlauf 3x10 min\nRegeneration 5k',['tempo','easy 5']],['run','GA1 12km\nVO2max 6x800\nHM Tempo 10km',['easy 12','qual','tempo 10']],['run','Hügelsprints 10x\nlanger lauf 2 Std',['qual',"long 120'"]],['run','Mo Ruhe, Di 8 km, Do 6x800m, So 18 km lang',['easy 8','qual','long 18']],
['bike','Rolle 1h GA1\nAusfahrt 80km\nSweetspot 3x15',["easy 60'",'long 80','tempo']],['bike','Spinning 45 min\n100 km Tour',["easy 45'",'long 100']],
['swim','Schwimmen 2km Technik',['easy 2']],['swim','10x100m Kraul\n1500m durchschwimmen',['qual','long 1.5']],['swim','40 Bahnen locker\nSprints 8x50',['easy 1','qual']],
['h:Tennis','Technik 45 min\nMatch am Sonntag 90 min\nBeinarbeit',["Technik 45'","Match am Sonntag 90'",'Beinarbeit']],
];
let falsch=0;
F.forEach(([k,t,soll])=>{const r=T.spLies(k,t),ist=r.map(x=>k=='gym'?(x.ex?x.ex.map(e=>`${e.id} ${e.sets}x${e.reps}`):x.m.slice().sort().join()):k[0]=='h'?x.t.replace(/\s*\d+\s*min/i,'')+(x.min?` ${x.min}'`:''):x.s+(x.km?' '+x.km:x.min?` ${x.min}'`:'')),s2=soll.map(x=>k=='gym'&&!Array.isArray(x)?x.split(',').sort().join():x);
 if(JSON.stringify(ist)!=JSON.stringify(s2)){falsch++;bad('Split-Text falsch verstanden',`${JSON.stringify(t).slice(0,90)} => ${JSON.stringify(ist)}`);if(process.env.TEXT)console.log(JSON.stringify(t).slice(0,120),'\n    ist ',JSON.stringify(ist),'\n    soll',JSON.stringify(s2))}});
return[F.length,falsch]};
