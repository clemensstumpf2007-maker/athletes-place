// Mit den Augen eines Trainers: 30 echte Menschen, alle Sportarten, Wochen 1 bis 20 und Leben Tag für Tag
// Aufruf allein: node trainer.js. planer.js ruft es mit auf. LESEN=hybrid zeigt die Wochen einer Person
module.exports = (T, ctx, bad) => {
const now = d => { ctx.NOW = d; T.W = T.W; };
now('2027-01-04');
const WDN = { Mo: 0, Di: 1, Mi: 2, Do: 3, Fr: 4, Sa: 5, So: 6 };
function av(t) {
  const a = {};
  for (const z of t.split(',')) {
    const m = z.trim().match(/^(Mo|Di|Mi|Do|Fr|Sa|So)\s+(.*)$/);
    if (!m) throw Error('av ' + z);
    const s = m[2].split('+').map(x => { const y = x.trim().match(/^(\d+)\s*(?:@(\d+:\d+))?\s*(.*)$/); return { min: +y[1], time: y[2] || '', fix: y[3] || '' }; });
    const o = { on: true, time: s[0].time || (s.length > 1 ? '07:00' : '18:00'), min: s[0].min, fix: s[0].fix };
    if (s[1]) Object.assign(o, { on2: true, time2: s[1].time || '18:00', min2: s[1].min, fix2: s[1].fix });
    if (s.length > 2) o.x = s.slice(2).map(y => ({ min: y.min, time: y.time || '12:00', fix: y.fix }));
    a[WDN[m[1]]] = o;
  }
  return a;
}
let gid = 0;
const G = (k, o) => ({ id: 'g' + gid++, k, prio: 2, ...o });
const lauf = (km, date, o = {}) => G('end', { sport: 'run', km, target: 0, start: 0, v2: 1, date, ...o }),
  rad = (km, date, o = {}) => G('end', { sport: 'bike', km, target: 0, start: 0, v2: 1, date, ...o }),
  schwimm = (km, date, o = {}) => G('end', { sport: 'swim', km, target: 0, start: 0, v2: 1, date, ...o }),
  lift = (ex, start, target, date, o = {}) => G('lift', { ex, start, target, date, ...o }),
  mus = (m, date, o = {}) => G('mus', { mus: m, date, ...o }),
  hab = (sport, n, date, o = {}) => G('hab', { sport, n, date, ...o }),
  bwg = (start, target, date, o = {}) => G('bw', { start, target, date, ...o });
function person(o) {
  const S = T.S0();
  S.start = o.start || T.today();
  S.sp = { ...T.sp0(), ...o.sp };
  S.profile = { sex: 'm', age: 30, height: 180, weight: 78, ...o.profile };
  S.goals = o.goals || [];
  S.avail = typeof o.av == 'string' ? av(o.av) : o.av || {};
  S.availB = typeof o.avB == 'string' ? av(o.avB) : o.avB || {};
  S.sports = o.sports || [];
  if (o.split) S.split = o.split;
  if (o.tage) S.tage = o.tage;
  if (o.plan) S.plan = o.plan;
  Object.assign(S, o.S || {});
  T.W = (o.W || []).map((w, i) => ({ kind: 'workout', id: 'v' + i, at: i + 1, rpe: 6, ex: [], km: 0, sec: 3600, plan: '', gps: '', gpsBad: false, ...w }));
  T.S = S;
  return S;
}
// Vorgeschichte: n Wochen mit Läufen/Fahrten
const hist = (wks, l) => { const o = []; const m = T.mon(T.today()); for (let w = wks; w > 0; w--) for (const [i, type, sport, km, pace, ex, rpe] of l) o.push({ date: T.add(m, -7 * w + i), type, sport, title: sport, km: km || 0, sec: km ? Math.round(km * pace) : 3600, ex: ex || [], rpe: rpe || 5 }); return o.filter(x => x.date < T.today()); };
const setz = (id, kg, reps, n = 3) => ({ id, goalReps: reps, sets: Array.from({ length: n }, () => ({ kg, reps })) });
const d=n=>T.add('2027-01-04',n);
const LEUTE={
 // 1
 anf45:()=>person({profile:{age:45,weight:88,sex:'f',height:168},sp:{lvl:1,eq:['ba']},av:'Mo 30, Mi 30, Fr 30',goals:[bwg(88,80,d(200))]}),
 // 2
 hybrid:()=>person({profile:{age:28,weight:80},sp:{lvl:3,far:{run:42.2}},av:'Mo 75 + 60, Di 75, Mi 90, Do 60 + 60, Fr 60, Sa 75, So 210',goals:[lauf(42.195,d(16*7-1),{target:10740,start:11700,prio:1}),lift('bench',105,120,d(180),{prio:1})],W:hist(6,[[1,'run','Laufen',10,290],[3,'run','Laufen',12,300],[5,'run','Laufen',8,320],[6,'run','Laufen',22,310],[0,'gym','Krafttraining',0,0,[setz('bench',90,5)]]])}),
 // 3
 fussball:()=>person({profile:{age:23,weight:76},sp:{lvl:2},av:'Mo 60, Di 90 Fußball, Mi 60, Do 90 Fußball, Sa 60, So 120 Fußball',goals:[lift('squat',110,130,d(150)),lauf(10,d(120),{target:2700,start:2940})]}),
 // 4
 triathlon:()=>person({profile:{age:35,weight:74},sp:{lvl:2,far:{run:21.1,bike:100,swim:2}},av:'Mo 60, Di 60 + 60, Mi 75, Do 60 + 60, Fr 60, Sa 240, So 120',goals:[schwimm(1.9,d(140)),rad(90,d(140)),lauf(21.0975,d(140))]}),
 // 5
 rolli:()=>person({profile:{age:38,weight:72},sp:{lvl:2,roll:true,far:{run:10}},av:'Mo 60, Mi 60, Fr 60, So 90',goals:[lauf(21.0975,d(130)),lift('bench',70,85,d(160))]}),
 // 6
 jugend16:()=>person({profile:{age:16,weight:62,height:176},sp:{lvl:2},av:'Mo 60, Mi 60, Fr 60, Sa 90',goals:[lift('bench',50,70,d(200)),lift('squat',70,100,d(200)),lauf(5,d(100),{target:1260,start:1380})]}),
 // 7
 alt70:()=>person({profile:{age:70,weight:80},sp:{lvl:1},av:'Mo 45, Mi 45, Fr 45, So 60',goals:[hab('Wandern',1,d(300)),mus('ha',d(200)),lauf(5,d(180))]}),
 // 8
 zwei:()=>person({profile:{age:33,weight:75},sp:{lvl:2,far:{run:10}},av:'Di 60, Sa 90',goals:[lauf(21.0975,d(110)),mus('br',d(150))]}),
 // 9
 schicht:()=>person({profile:{age:41,weight:90},sp:{lvl:2,ab:true,far:{run:10}},av:'Mo 60, Mi 60, Fr 60, So 120',avB:'Di 45, Sa 90',goals:[lauf(21.0975,d(150)),lift('dead',140,170,d(200))]}),
 // 10
 sechs:()=>person({profile:{age:29,weight:78},sp:{lvl:2,far:{run:21.1,bike:50,swim:1}},av:'Mo 60, Di 60, Mi 60, Do 60, Fr 60, Sa 120, So 120',goals:[lift('bench',90,110,d(200),{prio:1}),lauf(21.0975,d(150),{target:6000,start:6600}),rad(90,d(170)),mus('rü',d(120)),hab('Yoga',1,d(200),{prio:3}),bwg(78,82,d(180))]}),
 // 11
 doppelt:()=>person({profile:{age:26,weight:70,sex:'f',height:170},sp:{lvl:3,far:{run:21.1}},av:'Mo 60 + 60, Di 60 + 60, Mi 60 + 60, Do 60 + 60, Fr 60 + 60, Sa 120, So 120',goals:[lauf(10,d(90),{target:2400,start:2580,prio:1}),lift('squat',90,105,d(120)),lift('pull',5,20,d(140))]}),
 // 12
 zehnTage:()=>person({profile:{age:31,weight:73},sp:{lvl:2,far:{run:10}},av:'Mo 60, Di 60, Do 60, Sa 90, So 90',goals:[lauf(10,d(10),{target:2940,start:3060})],W:hist(5,[[1,'run','Laufen',8,330],[3,'run','Laufen',6,340],[6,'run','Laufen',10,335]])}),
 // 13
 langZiel:()=>person({profile:{age:34,weight:82},sp:{lvl:1,far:{run:3}},av:'Di 45, Do 45, Sa 60, So 120',goals:[lauf(42.195,d(540))]}),
 // 14
 ohne:()=>person({profile:{age:30},sp:{lvl:2},av:'Mo 60, Mi 60, Sa 90',goals:[]}),
 // 15
 ultra:()=>person({profile:{age:39,weight:70},sp:{lvl:3,far:{run:42.2}},av:'Mo 60, Di 90, Mi 90, Do 90, Fr 60, Sa 240, So 240',goals:[lauf(60,d(180))]}),
 // 16
 powerlift:()=>person({profile:{age:27,weight:92},sp:{lvl:3},av:'Mo 90, Di 90, Do 90, Fr 90, Sa 90',goals:[lift('squat',180,200,d(120),{prio:1}),lift('bench',125,140,d(120),{prio:1}),lift('dead',210,235,d(120),{prio:1})]}),
 // 17
 mama:()=>person({profile:{age:34,weight:66,sex:'f',height:167},sp:{lvl:1,eq:['kh'],lim:['kn']},av:'Mo 20, Mi 20, Fr 30, So 45',goals:[mus('gl',d(180)),hab('Yoga',1,d(300))]}),
 // 18
 klettern:()=>person({profile:{age:25,weight:65},sp:{lvl:2,eq:['studio']},av:'Mo 90, Mi 90, Fr 90, So 120',goals:[hab('Bouldern',2,d(200)),lift('pull',15,35,d(200))]}),
 // 19
 boxen:()=>person({profile:{age:24,weight:75},sp:{lvl:2},av:'Mo 60, Di 90 Boxen, Mi 45, Do 90 Boxen, Sa 90',goals:[bwg(75,70,d(90)),lauf(5,d(80),{target:1200,start:1320})]}),
 // 20
 arzt:()=>person({profile:{age:58,weight:95},sp:{lvl:1,arzt:true},av:'Mo 45, Di 45, Do 45, Sa 60, So 60',goals:[lauf(5,d(150)),bwg(95,85,d(250))]}),
 // 21
 schwimmer:()=>person({profile:{age:29,weight:72},sp:{lvl:2,far:{swim:2}},av:'Mo 60, Mi 60, Fr 60, So 90',goals:[schwimm(3.8,d(140))]}),
 // 22
 radler:()=>person({profile:{age:48,weight:80},sp:{lvl:2,far:{bike:100}},av:'Di 60, Do 90, Sa 240, So 180',goals:[rad(180,d(150),{target:23400,start:25200})]}),
 // 23
 calis:()=>person({profile:{age:22,weight:70},sp:{lvl:2,eq:['bar']},av:'Mo 60, Di 60, Do 60, Fr 60',goals:[G('own',{name:'Muscle-up',unit:'Stück',start:0,target:1,n:3,date:d(140)}),lift('pull',10,30,d(200)),lift('dip',15,40,d(200))]}),
 // 24
 fuenf:()=>person({profile:{age:27,weight:70},sp:{lvl:3,far:{run:10}},av:'Mo 60, Di 60, Mi 60, Do 60, Sa 60, So 90',goals:[lauf(5,d(84),{target:1140,start:1230,prio:1})],W:hist(8,[[0,'run','Laufen',8,300],[2,'run','Laufen',8,300],[4,'run','Laufen',10,290],[6,'run','Laufen',14,300]])}),
 // 25
 muskel5:()=>person({profile:{age:32,weight:84},sp:{lvl:3},av:'Mo 75, Di 75, Mi 75, Do 75, Fr 75, Sa 90',goals:[mus('br',d(200)),mus('rü',d(200)),mus('sh',d(200))]}),
 // 26
 wieder:()=>person({profile:{age:52,weight:85},sp:{lvl:2,far:{run:42.2}},av:'Di 60, Do 60, So 120',goals:[lauf(10,d(100))]}),
 // 27
 marathonAnf:()=>person({profile:{age:36,weight:80},sp:{lvl:1,far:{run:10}},av:'Di 60, Do 60, Sa 60, So 180',goals:[lauf(42.195,d(168))],W:hist(6,[[1,'run','Laufen',5,410],[6,'run','Laufen',9,420]])}),
 // 28
 zweiRennen:()=>person({profile:{age:33,weight:68},sp:{lvl:2,far:{run:21.1}},av:'Mo 60, Di 60, Do 60, Sa 60, So 150',goals:[lauf(10,d(48),{target:2520,start:2640}),lauf(21.0975,d(104),{target:5700,start:6000}),lauf(42.195,d(188),{target:12600,start:13200})]}),
 // 29
 hyrox:()=>person({profile:{age:30,weight:80},sp:{lvl:2,far:{run:10}},av:'Mo 75, Mi 75, Fr 75, Sa 90',goals:[hab('Hyrox',2,d(150)),lauf(10,d(140)),lift('squat',120,140,d(150))]}),
 // 30
 fuenfTermine:()=>person({profile:{age:21,weight:78},sp:{lvl:2},av:'Mo 90 Handball, Di 60, Mi 90 Handball, Do 60, Fr 90 Handball, Sa 90 Handball',goals:[lift('bench',80,95,d(150)),lift('squat',110,130,d(150))]}),
};
const EXTRA={
 kurzVorMarathon:()=>person({sp:{lvl:3,far:{run:42.2}},av:'Mo 60, Di 60, Mi 60, Do 60, Fr 60, Sa 60, So 180',goals:[lauf(42.195,d(41),{target:10800,start:11400})]}),
 kleinVorGross:()=>person({sp:{lvl:2,far:{run:21.1}},av:'Mo 60, Di 60, Do 60, Sa 60, So 180',goals:[lauf(5,d(100)),lauf(42.195,d(119))]}),
 kraftTreffen:()=>person({sp:{lvl:3},av:'Mo 90, Di 90, Do 90, Fr 90',goals:[lift('squat',180,200,d(38)),lift('bench',125,140,d(38)),lift('dead',210,235,d(38))]}),
 neu70:()=>person({profile:{age:70,weight:80},sp:{lvl:1},av:'Mo 45, Mi 45, Fr 45',goals:[lauf(5,d(150))]}),
};
for(const z of T.SPORT)EXTRA['Sport '+z[0]]=()=>person({sp:{lvl:2},sports:[z[0]],av:'Mo 60, Mi 60, Fr 60, So 90',goals:[hab(z[0],3,d(200))]});
const LEG=e=>['sq','hi','lu'].includes(T.XD[e.id].p),BEIN=e=>T.XD[e.id].a.some(a=>['qu','ha','gl','wa'].includes(a));
const KUNST=['mu','clean','snatch','hold','lsit','burpee','thruster'];
const kurz=s=>s.type=='gym'?`${s.title} [${(s.ex||[]).map(e=>`${e.id}${e.main?'!':''} ${e.sets}x${e.reps}${e.kg?'@'+e.kg:''}`).join(' ')}] ${s.est}/${s.min}`:`${s.title}${s.hard?'*':''}${s.km?` ${s.km}km ${s.paceT}`:''} ${s.est}/${s.min}`;
const P={...LEUTE,...EXTRA};
for(const k of Object.keys(P)){
 if(process.env.LESEN&&process.env.LESEN!=k)continue;const laut=process.env.LESEN==k,S=P[k](),W=[];
 const ende=S.goals.filter(g=>g.date&&!['hab','mus'].includes(g.k)).map(g=>g.date).sort();
 for(let w=0;w<20;w++){const m=T.add(T.mon(T.today()),7*w),x={m,run:0,bike:0,swim:0,n:{run:0,bike:0,swim:0},lang:0,min:0,tage:{},ph:T.week(m).ph,gym:[]};
  for(let i=0;i<7;i++){const t=T.add(m,i);x.tage[t]=T.planned(t);for(const s of x.tage[t]){if(s.race)continue;x.min+=s.est;if(s.sp){x[s.sp]+=s.km;x.n[s.sp]++;if(s.sp=='run')x.lang=Math.max(x.lang,s.km)}if(s.type=='gym'&&!s.fix)x.gym.push(s)}}
  W.push(x);if(laut)console.log(`W${w+1} ${x.ph} run=${x.run} bike=${x.bike} swim=${x.swim.toFixed(1)} min=${x.min}\n`+Object.entries(x.tage).filter(t=>t[1].length).map(([t,l])=>'   '+T.WD[T.wd(t)]+' '+l.map(kurz).join(' || ')).join('\n'))}
 W.forEach((x,w)=>{const vor=W.slice(Math.max(0,w-5),w),tag=k+' W'+(w+1);
  for(const[sp,tol]of[['run',1.6],['bike',10],['swim',.4]]){
   const mx=Math.max(...vor.map(v=>v[sp]),0),gl=vor.length&&vor.at(-1).n[sp]>=x.n[sp]&&!S.sp.ab;
   if(mx&&gl&&x[sp]>mx*1.16+tol)bad('Trainer: Umfang springt',`${tag} ${sp} ${mx}->${x[sp]}`);
   if(w%4==3&&mx&&!x.ph.includes('Ziel')&&!W[w-1].ph.includes('Ziel')&&x.n[sp]==W[w-1].n[sp]&&W[w-1][sp]>(sp=='run'?14:sp=='bike'?60:2)&&!S.sp.ab&&x[sp]>W[w-1][sp]*.93)bad('Trainer: leichte Woche nicht leicht',`${tag} ${sp} ${W[w-1][sp]}->${x[sp]}`)}
  if(x.n.run>2&&x.lang>x.run*.67+1)bad('Trainer: langer Lauf zu großer Anteil',`${tag} ${x.lang}/${x.run}`);
  const tg=Object.keys(x.tage);
  tg.forEach((t,i)=>{for(const s of x.tage[t]){
   const g=S.goals.find(g=>g.k=='end'&&g.date>t&&T.diff(t,g.date)<4);if(g&&s.sp&&(s.hard||/^Lang/.test(s.title)))bad('Trainer: hart kurz vor dem Wettkampf',`${tag} ${kurz(s)}`);
   const g7=S.goals.find(g=>g.k=='end'&&g.sport=='run'&&g.date>t&&T.diff(t,g.date)<8);if(g7&&s.type=='gym'&&!s.fix&&s.ex.some(BEIN))bad('Trainer: Beintraining in der Wettkampfwoche',`${tag} ${kurz(s)}`);
   const gr=S.goals.find(g=>g.k=='end'&&g.sport=='run'&&g.date<t&&T.diff(g.date,t)<=(g.km>30?16:g.km>16?10:g.km>=8?4:2));if(gr&&s.sp&&s.hard)bad('Trainer: zu früh hart nach dem Wettkampf',`${tag} ${kurz(s)}`);
   if(s.sp&&!s.race&&T.wd(t)==5&&(s.hard)){const f=(x.tage[T.add(t,1)]||[]).find(q=>q.fix&&T.SPO(q.sport)[3]&&T.SPO(q.sport)[4]);if(f)bad('Trainer: hart am Tag vor dem Spiel',`${tag} ${kurz(s)}`)}
   if(k=='fussball'&&T.wd(t)==5&&s.type=='gym'&&s.ex.some(e=>e.main&&LEG(e)))bad('Trainer: schwere Beine am Tag vor dem Spiel',tag);
   if(s.type=='gym'&&!s.fix&&!s.race){
    if(s.ex.length<3&&s.min>=20)bad('Trainer: zu wenig Übungen',`${tag} ${kurz(s)}`);
    if(s.ex.some(e=>KUNST.includes(e.id)&&!S.goals.some(g=>g.ex==e.id)))bad('Trainer: Kunststück als Nebenübung',`${tag} ${kurz(s)}`);
    if(s.ex.some(e=>e.reps<5&&!S.goals.some(g=>g.k=='lift'&&(g.ex==e.id||T.subst(g.ex)==e.id))))bad('Trainer: schwere Wiederholungen ohne Kraftziel',`${tag} ${kurz(s)}`);
    if((S.sp.lvl<2||S.profile.age>=60)&&s.ex.some(e=>['dead','kbpress','pendsq','sumo','row','hack'].includes(e.id)))bad('Trainer: zu anspruchsvoll für Einstieg oder ab 60',`${tag} ${kurz(s)}`);
    if(s.ex.some(LEG)&&s.ex.filter(e=>e.main&&LEG(e)).length){const nx=(x.tage[T.add(t,1)]||[]).find(q=>q.sp&&(/^Lang/.test(q.title)&&q.km>12||/Interv|Tempo/.test(q.title)));if(nx&&x.min<99999)(S._bein??=[]).push(tag)}}
  }});
  const h=tg.map(t=>x.tage[t].some(s=>s.hard&&!s.fix&&!s.race&&!/^Lang|Dauer/.test(s.title))?1:0).join('');if(/11/.test(h))bad('Trainer: harte Tage hintereinander',`${tag} ${h}`);
  // Übungen bleiben im Viererblock gleich
  if(w%4&&w<12&&S.plan.mode=='auto'&&!ende.some(e=>T.diff(x.m,e)<12)&&x.gym.length==W[w-1].gym.length&&!S.sp.ab){const a=x.gym.map(s=>s.ex.slice(0,4).map(e=>e.id)).flat().sort().join(),b=W[w-1].gym.map(s=>s.ex.slice(0,4).map(e=>e.id)).flat().sort().join();if(a!=b&&x.gym[0]?.min>=45&&!S.goals.filter(g=>g.k=='lift')[x.gym.length*2])bad('Trainer: Übungen wechseln im Block',`${tag} ${b} => ${a}`)}
  for(const g of S.goals)if(g.k=='lift'&&g.date>T.add(x.m,10)&&x.gym.length>1&&!x.ph.includes('Ziel')&&!S.goals.some(q=>q.k=='end'&&q.date>x.m&&T.diff(x.m,q.date)<15)&&x.gym.filter(s=>s.ex.some(e=>e.id==T.subst(g.ex))).length<2&&S.goals.filter(q=>q.k=='lift').length<=x.gym.length)bad('Trainer: Kraftziel nur einmal pro Woche',`${tag} ${g.ex}`);
 });
 if(S._bein?.length>3)bad('Trainer: schwere Beine direkt vor Schlüssellauf',S._bein.slice(0,2)+' ×'+S._bein.length);
 for(const g of S.goals){const t=T.real(g);if(/NaN|undefined/.test(t))bad('Trainer: Zieltext',k+t)}
}
if(process.env.LESEN)process.exit();
// Einzelne Erwartungen
const wo=(w=0)=>{const m=T.add(T.mon(T.today()),7*w);return[0,1,2,3,4,5,6].flatMap(i=>T.planned(T.add(m,i)))},soll=(n,ok,x='')=>{if(!ok)bad('Trainer: '+n,x)};
const km=w=>wo(w).filter(s=>s.sp=='run'&&!s.race).map(s=>s.km);
P.neu70();soll('70 und neu: erster Lauf höchstens 3 km',Math.max(...km())<=3,km().join());soll('70 und neu: mit Gehpausen',wo().some(s=>/gehen/.test(s.text)));
P.langZiel();soll('3 km bisher: erste Woche höchstens 12 km',km().reduce((a,b)=>a+b,0)<=12,km().join());soll('18 Monate Zeit: lange Läufe warten',Math.max(...km(30))<=17,km(30).join());
P.triathlon();{const r=T.planned(T.S.goals[0].date)[0];soll('Triathlontag nennt alle drei Strecken',/Schwimmen.*Rad.*Halbmarathon/.test(r.text),r.text)}
P.powerlift();{const r=T.planned(T.S.goals[0].date)[0];soll('Krafttag mit allen drei Übungen',r.ex.length==3)}soll('nach Kraftziel kein Laufplan',!wo(22).some(s=>s.sp),wo(22).map(kurz).join());
P.hyrox();soll('zweimal Hyrox als Ziel steht zweimal im Plan',wo(1).filter(s=>s.sport=='Hyrox').length==2);
P['Sport Schwimmen']();T.S.goals=[];T.S=T.S;soll('ohne Ziel: gewählte Sportart',wo().every(s=>s.sp=='swim'),wo().map(kurz).join());
P.fussball();soll('drei harte Fußballtage: kein Intervalltraining dazu',!wo().some(s=>/Interv|Tempo/.test(s.title)));
P.rolli();{const z={};for(const s of wo())for(const e of s.ex||[])for(const a of T.XD[e.id].a)z[a]=(z[a]||0)+e.sets;soll('Rollstuhl: mindestens so viel Ziehen wie Drücken',z['rü']>=z.br,JSON.stringify(z));soll('Rollstuhl: keine Beinübungen',!z.qu&&!z.ha)}
P.mama();soll('20 Minuten: mindestens drei Übungen',wo().filter(s=>s.type=='gym').every(s=>s.ex.length>2));
P.kleinVorGross();soll('kleiner Lauf bremst den Marathon nicht',Math.max(...Array.from({length:14},(_,w)=>Math.max(...km(w),0)))>=24);
P.marathonAnf();soll('erster Marathon: langer Lauf erreicht mindestens 24 km',Math.max(...Array.from({length:22},(_,w)=>Math.max(...km(w),0)))>=24);
// Leben Tag für Tag: wie geplant, zu schwer, mit Pause
const leben=(k,tage,f)=>{now('2027-01-04');P[k]();const t0=T.today();let alt=null,N=0,sp=[],sprung={};for(let i=0;i<tage;i++){const t=T.add(t0,i);now(t);const neu={};for(let j=0;j<14;j++)for(const s of T.planned(T.add(t,j)))neu[s.orig]={s,e:T.add(t,j)};
  if(alt)for(const o in alt){const a=alt[o],b=neu[o];if(a.e<t||T.W.some(w=>w.plan==o))continue;N++;const nah=T.mon(a.e)==T.mon(t)&&T.wd(t);if(!b||a.s.title!=b.s.title&&nah||a.s.type!=b.s.type||a.s.sp!=b.s.sp)sp.push(`${t} ${a.e} ${kurz(a.s)} => ${b?kurz(b.s):'weg'}`);else if(a.s.km!=b.s.km&&(nah||Math.abs(a.s.km-b.s.km)>Math.max(1.01,a.s.km*.13,a.s.sp=='bike'?5:0)))sp.push(`${t} ${a.e} ${a.s.title} ${a.s.km}=>${b.s.km}`);else if(nah&&(a.s.ex||[]).map(e=>e.id).join()!=(b.s.ex||[]).map(e=>e.id).join())sp.push(`${t} Übungen ${a.s.title}`)}
  alt=neu;for(const s of T.planned(t)){const r=f(s,i);if(!r)continue;const e=s.sp?T.easyPace(s.sp):0;T.put('w'+T.W.length,{kind:'workout',at:Date.parse(t+'T18:00')+T.W.length,date:t,type:s.type,sport:s.sport||'',title:s.title,ex:(s.ex||[]).map(x=>({id:x.id,goalReps:x.reps,sets:Array.from({length:x.sets},()=>({kg:x.kg||20,reps:Math.max(1,Math.round(x.reps*(r.r||1)))}))})),km:s.km||0,sec:Math.round(s.race?s.km*s.pace:s.km?s.km*e:s.est*60),rpe:r.rpe||6,plan:s.orig,gps:'',gpsBad:false,note:''})}}
 return{N,sp}};
const haupt=(ex)=>{const o=[];for(let w=0;w<5;w++)for(const s of wo(w))for(const e of s.ex||[])if(e.id==ex&&e.main&&e.reps==5&&e.sets==3)o.push(e.kg);return o[0]||0};
let ges=0,gn=0;for(const k of Object.keys(LEUTE)){const r=leben(k,42,()=>({}));ges+=r.sp.length;gn+=r.N;if(r.sp.length>4)bad('Trainer: Plan springt trotz Training wie geplant',`${k} ${r.sp.length}× ${r.sp[0]}`);if(process.env.LESEN)console.log(k,r.sp.length,r.sp.slice(0,3).join(' | '))}
if(ges>gn*.006)bad('Trainer: Plan insgesamt zu unruhig',ges+' von '+gn);
for(const k of['powerlift','jugend16']){const ex=k=='powerlift'?'squat':'bench';now('2027-01-04');P[k]();const a=T.week(T.today());const vor=wo()[0].ex,k0=vor.find(e=>e.main).kg,id=vor.find(e=>e.main).id;
 const ta=k=='powerlift'?84:56;leben(k,ta,()=>({}));const m=T.add('2027-01-04',ta);now(m);const k1=wo().flatMap(s=>s.ex||[]).find(e=>e.id==id&&e.main)?.kg;soll('Gewicht steigt bei gutem Training',k1>k0,`${k} ${id} ${k0}->${k1}`);soll('Gewicht steigt nicht zu schnell',k1<k0*1.2,`${k} ${k0}->${k1}`);
 leben(k,ta,()=>({r:.6,rpe:9}));now(m);const k2=wo().flatMap(s=>s.ex||[]).find(e=>e.id==id&&e.main)?.kg;soll('Gewicht sinkt nach vielen verpassten Wiederholungen',k2<k0,`${k} ${k0}->${k2}`)}
now('2027-01-04');P.hybrid();{const a=km(7).reduce((x,y)=>x+y,0);leben('hybrid',49,(s,i)=>i>=28&&i<49?null:{});now(T.add('2027-01-04',49));const b=km().reduce((x,y)=>x+y,0);soll('nach drei Wochen Pause weniger Kilometer',b<a*.85&&b>10,a+' '+b)}
now('2027-01-04');P.fuenf();{const p0=wo().find(s=>/Interv/.test(s.title)).pace;leben('fuenf',56,()=>({}));now(T.add('2027-01-04',56));const p1=wo().concat(wo(1)).find(s=>/Interv/.test(s.title)).pace;soll('Tempo wird mit dem Training schneller',p1<p0-.5&&p1>p0*.95,p0+' '+p1)}
// Kleinigkeiten ändern nichts
now('2027-01-06');P.sechs();{const a=JSON.stringify([...wo(),...wo(1)]);T.S.nick='Neu';T.S.goals=T.S.goals.map(g=>({...g}));T.S=T.S;soll('Name ändern lässt den Plan gleich',JSON.stringify([...wo(),...wo(1)])==a);const t=[0,1].flatMap(wo).map(s=>s.orig+s.title+s.km).filter(x=>x>'2027-01-08');now('2027-01-07');soll('nächster Tag, gleicher Plan',JSON.stringify([0,1].flatMap(wo).map(s=>s.orig+s.title+s.km).filter(x=>x>'2027-01-08'))==JSON.stringify(t))}
ctx.NOW=undefined;
};
if(require.main===module){process.argv[2]='1';require('./planer.js')}
