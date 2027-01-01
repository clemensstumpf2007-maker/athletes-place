// Essen, Supplemente, Schmerz und Krankheit: prüft jede Kombination gegen eine zweite, von Hand geschriebene Tabelle. Aufruf: node essen.js
const fs=require('fs'),vm=require('vm'),path=require('path'),AP=(process.env.AP||path.dirname(__dirname))+'/';
const src=['data.js','more.js','engine.js','care.js','plans.js','split.js'].map(f=>fs.readFileSync(AP+f,'utf8')).join('\n');
const ctx={document:{getElementById:()=>null,querySelectorAll:()=>[]},localStorage:{getItem:()=>null,setItem:()=>{}},say:()=>{},console,window:{},setTimeout,clearTimeout};ctx.globalThis=ctx;vm.createContext(ctx);
vm.runInContext(src+`;globalThis.T={F,FI,ML,ALG,ALGT,DIETS,SUP,SX,ZN,XD,IL,SY,SPORT,ES,S0,sp0,COM,judge,ilI,nutri,dayMeals,weekMeals,shop,kc,foodOk,mealOk,bwZiel,painBlock,hitS,hitX,planned,suppL,nachP,illStart,needDoc,rehaEx,seeDoc,today,add,mon,diff,bump,allowed,ohneZ,akut,get S(){return S},set S(v){S=v;bump()},get W(){return W},set W(v){W=v;bump()}};mode='local'`,ctx);
const T=ctx.T,bad=[];let n=0;const ok=(b,t)=>{n++;if(!b)bad.push(t)};
const neu=(p={},sp={})=>{const S=T.S0();S.start=T.add(T.today(),-30);S.profile={sex:'m',age:30,height:180,weight:78,act:1.6,...p};S.sp={...T.sp0(),...sp};T.S=S;return S};
// ---------- Enthält-Tabelle, unabhängig von data.js
const ENT={gl:'Haferflocken,Vollkornbrot,Nudeln (roh),Couscous (roh),Seitan',mi:'Milch,Magerquark,Skyr,Hüttenkäse,Käse,Feta,Mozzarella',ei:'Ei',nu:'Walnüsse,Mandelmus',er:'Erdnussmus',so:'Sojadrink,Sojajoghurt,Tofu,Tempeh,Seitan',fi:'Lachs,Thunfisch (Dose),Seelachs',se:'Hummus',sl:'',sn:'',lu:'',kr:'',su:''};
const FLEISCH='Hähnchenbrust,Putenbrust,Rinderhack,Rindersteak'.split(','),FISCH=ENT.fi.split(','),TIER=[...ENT.mi.split(','),'Ei'];
for(const a in ENT)ENT[a]=new Set(ENT[a].split(',').filter(Boolean));
ok(Object.keys(T.ALG).sort().join()==Object.keys(ENT).sort().join(),'Allergenliste passt nicht');
for(const a in T.ALG)ok(T.ALGT[a]?.length>20,'Hinweis fehlt '+a);
for(const f in T.F){for(const a in ENT)ok(T.FI[f].a.includes(a)==ENT[a].has(f),`Allergen falsch: ${f} ${a}`);
 const st=FLEISCH.includes(f)?'m':FISCH.includes(f)?'f':TIER.includes(f)?'g':'v';ok(T.FI[f].s==st,`Ernährung falsch: ${f} ${T.FI[f].s} statt ${st}`);
 T.FI[f].o.forEach(a=>ok(T.ALG[a]&&!T.FI[f].a.includes(a),`oft falsch: ${f} ${a}`));
 const [k,p,c,g]=T.F[f],r=4*p+4*c+9*g;ok([k,p,c,g].every(x=>x>=0)&&p+c+g<=101&&k>=r*.93-4&&k<=r*1.1+62,`Nährwerte unstimmig: ${f} ${k} kcal, gerechnet ${r.toFixed(0)}`)}
for(const a in ENT)for(const f of ENT[a])ok(T.F[f],'unbekannt '+f);
for(const m of T.ML){for(const f in m.ing)ok(T.F[f]&&m.ing[f]>0,`Zutat ${m.n}: ${f}`);const v=T.kc(m.ing)[0];ok(v>180&&v<800,`Grundportion ${m.n} ${v}`)}
// ---------- alle Allergien × alle Ernährungsweisen
const AK=Object.keys(ENT),DV={alles:()=>1,pesc:f=>!FLEISCH.includes(f),veg:f=>!FLEISCH.includes(f)&&!FISCH.includes(f),vegan:f=>!FLEISCH.includes(f)&&!FISCH.includes(f)&&!TIER.includes(f)};
ok(Object.keys(T.DIETS).sort().join()==Object.keys(DV).sort().join(),'Ernährungsliste');const S=neu();
for(let x=0;x<1<<AK.length;x++){const A=AK.filter((_,i)=>x>>i&1);S.sp.alg=A;for(const d in DV){S.sp.diet=d;const da=[0,0,0,0];
 for(const m of T.ML){const gut=Object.keys(m.ing).every(f=>DV[d](f)&&!A.some(a=>ENT[a].has(f))),app=T.mealOk(m);if(app&&!gut)bad.push(`ALLERGEN: ${m.n} bei ${d} ${A}`);if(!app&&gut)bad.push(`zu Unrecht gesperrt: ${m.n} ${d} ${A}`);if(app)da[m.s]++}
 n++;if(da.some(q=>q<2))bad.push(`zu wenig Auswahl ${d} ${A} ${da}`)}}
// ---------- Wochenpläne
let sd=5;const R=()=>(sd=(sd*1664525+1013904223)>>>0)/4294967296,ri=(a,b)=>a+Math.floor(R()*(b-a+1));
for(let i=0;i<250;i++){const A=AK.filter(()=>R()<(i%3?.15:.5)),d=Object.keys(DV)[i%4];neu({sex:'mfd'[i%3],age:ri(10,95),height:ri(140,205),weight:ri(38,140),act:[1.4,1.6,1.75,1.9][i%4]},{alg:A,diet:d});
 const N=T.nutri(),w=T.weekMeals(N,i);if(!w.every(Boolean)){bad.push('kein Plan '+d+A);continue}
 for(const t of w){const su=t.reduce((a,x)=>a+T.kc(x.ing)[0],0);ok(Math.abs(su/N.kcal-1)<.09,`Tagessumme ${su.toFixed(0)} statt ${N.kcal}`);ok(Math.abs(su-t.reduce((a,x)=>a+x.k,0))<1,'Anzeige und Zutaten');ok(t.reduce((a,x)=>a+(x.ing.Leinsamen||0),0)<=20,'zu viel Leinsamen');
  for(const x of t)for(const f in x.ing){ok(DV[d](f)&&!A.some(a=>ENT[a].has(f)),`ALLERGEN im Plan ${f} ${d} ${A}`);if(f=='Ei')ok(x.ing[f]%60==0,'halbe Eier')}}
 const g=T.shop(w),sum={};w.flat().forEach(x=>{for(const f in x.ing)sum[f]=(sum[f]||0)+x.ing[f]});const li=Object.fromEntries(Object.values(g).flat());ok(JSON.stringify(Object.entries(li).sort())==JSON.stringify(Object.entries(sum).sort()),'Einkaufsliste');
 ok(JSON.stringify(T.weekMeals(N,i))==JSON.stringify(w),'Plan nicht stabil')}
// Plan bleibt bei kleiner Änderung am Gewicht, Tausch wirkt nur auf einen Platz
neu();{const a=T.weekMeals(T.nutri(),3),nm=w=>w.flat().map(x=>x.n);T.S.profile.weight=79;const b=T.weekMeals(T.nutri(),3),dif=nm(a).filter((x,i)=>x!=nm(b)[i]).length;ok(dif<=2,'Plan springt bei 1 kg: '+dif);const q=b[2].findIndex(x=>x.sl==1),c=T.weekMeals(T.nutri(),3,{t:{['2-'+q]:'Puten-Wraps'}}),d=nm(b).filter((x,i)=>x!=nm(c)[i]).length;ok(c[2][q].n=='Puten-Wraps'&&d<=1,'Tausch');const e=T.weekMeals(T.nutri(),3,{d:{4:1}});ok(nm(b).every((x,i)=>x==nm(e)[i]||(i>=4*(nm(b).length/7)&&i<5*(nm(b).length/7))),'Neu würfeln trifft andere Tage');
 neu({},{alg:['gl']});const f=T.weekMeals(T.nutri(),3,{t:Object.fromEntries([0,1,2,3,4].map(i=>['2-'+i,'Nudeln mit Hacksoße']))});ok(!f[2].some(x=>x.n=='Nudeln mit Hacksoße'),'ALLERGEN durch Tausch')}
// Fremde Gerichte
T.COM.dishes.x={name:'Garnelenpfanne',slot:1,diet:'alles',by:'u_x',ing:{'Reis (roh)':90,'Gemüse':200}};T.COM.dishes.y={name:'Kaputt',slot:1,by:'u_x',ing:{constructor:1}};T.COM.dishes.z={name:'Leer',slot:1,by:'u_x'};T.COM.dishes.v={name:'Linseneintopf',slot:1,diet:'vegan',by:'u_x',ing:{'Linsen (roh)':90,'Gemüse':200}};
const hat=(sp,q)=>{neu({},sp);return T.ES.gerichte(1).some(x=>x.n==q)};
ok(hat({},'Garnelenpfanne'),'fremdes Gericht ohne Einschränkung');ok(!hat({alg:['kr']},'Garnelenpfanne'),'fremdes Gericht bei Allergie');ok(!hat({diet:'vegan'},'Garnelenpfanne'),'fremdes Gericht bei vegan');ok(hat({diet:'vegan'},'Linseneintopf'),'veganes Gericht');ok(!hat({},'Kaputt')&&!hat({},'Leer'),'kaputtes Gericht');T.COM.dishes={};for(const k of Object.keys(T.COM.dishes))delete T.COM.dishes[k];
// ---------- Energie
const N=(p,sp,f)=>{const S=neu(p,sp);f?.(S);return T.nutri()};
for(let i=0;i<3000;i++){const p={sex:'mfd'[i%3],age:ri(10,110),height:ri(100,240),weight:ri(25,300),act:[1.4,1.6,1.75,1.9,99,''][ri(0,5)],aim:['a','h','z',''][ri(0,3)],kcal:['','',1,500,1200,9000,99999][ri(0,6)]};const x=N(p),t=JSON.stringify(p);
 ok(x&&Object.values(x).every(v=>typeof v!='number'||isFinite(v)),'NaN '+t);if(!x)continue;ok(x.kcal>=Math.min(x.bmr,6000)-6,`unter Grundumsatz ${x.kcal} ${x.bmr} ${t}`);ok(x.kcal<=6000,'zu viel '+t);ok(x.c>=90&&x.p>=30&&x.f>=15,'Nährstoffe '+t+JSON.stringify(x));
 const bmi=p.weight/(p.height/100)**2;if(p.age<18||bmi<20||(p.age>=65&&bmi<30))ok(x.kcal>=Math.min(x.tdee,6000)-6&&x.aim!='a',`Minus trotz Schutz ${t} ${x.kcal} ${x.tdee}`);else ok(x.kcal>=Math.min(x.tdee*.8,6000)-6,'zu großes Minus '+t)}
ok(N({sex:'f',age:15,height:165,weight:60,kcal:1200}).kcal>2000,'Jugendliche mit 1200 kcal');ok(N({age:30,aim:'a',weight:95}).aim=='a','Abnehmen erlaubt');for(const f of[S=>S.noCut=true,S=>S.sp.arzt=true,S=>S.ill={k:'fieber',free:7,d0:T.today(),end:null}])ok(N({aim:'a',weight:95},{},f).aim=='h','Abnehmen trotz Sperre');
ok(!T.nutri({age:9,height:130,weight:30})&&!T.nutri({})&&!T.nutri({age:30,height:180}),'ungültige Angaben');
{const S=neu({weight:80,act:1.4}),d=T.today();T.W=[{id:'a',date:d,type:'bike',sport:'Radfahren',title:'Rad',sec:14400,ex:[]}];const n0=T.nutri(),h=T.ES.tag(n0,d),r=T.ES.tag(n0,T.add(T.mon(d),d==T.mon(d)?1:0));ok(h.kcal>r.kcal+500,`Trainingstag ${h.kcal} Ruhetag ${r.kcal}`);ok(r.kcal>=n0.bmr-6,'Ruhetag unter Grundumsatz');T.W=[]}
// Gewichtsziel
const Z=(a,b,w,p)=>T.bwZiel(a,b,T.add(T.today(),w*7),{age:30,height:180,...p});
ok(Z(60,55,20,{age:15,height:165}).t,'Abnehmziel unter 18');ok(Z(80,70,30,{height:''}).t&&Z(80,70,30,{age:''}).t,'Ziel ohne Angaben');ok(Z(70,55,40).t,'Ziel Untergewicht');ok(Z(80,77,10,{age:70}).t,'Ziel ab 65');ok(Z(90,70,4).d>T.add(T.today(),150),'Crashdiät');ok(Z(90,70,4)&&Z(90,70,T.diff(T.today(),Z(90,70,4).d)/7)===null,'Vorschlag selbst zu schnell');ok(Z(90,85,12)===null&&Z(70,73,20)===null,'vernünftiges Ziel abgelehnt');ok(Z(60,63,30,{age:15,height:165})===null,'Zunehmen unter 18');
// ---------- Supplemente
neu({age:16});for(const k in T.SX)if(k!='oel')ok(T.SX[k].b(),'unter 18 angeboten: '+k);ok(T.ohneZ(),'Kalorien unter 18');neu({},{arzt:true});for(const k in T.SX)if(k!='oel')ok(T.SX[k].b(),'ruhiger Modus: '+k);
for(const w of[40,60,90,200]){neu({weight:w});ok(parseInt(T.SX.kof.dose())<=Math.min(200,3*w),'Koffein '+w);ok(parseFloat(T.SX.bet.dose().replace(',','.'))<=6.4,'Beta-Alanin '+w)}
neu({},{diet:'vegan'});ok(!T.SX.b12.b()&&/Flechten/.test(T.SX.vd.dose())&&/^Algen/.test(T.SX.om3.dose())&&/Erbsen/.test(T.SX.eiw.dose())&&T.SX.kol.b(),'vegan');neu({},{alg:['fi']});ok(/^Algen/.test(T.SX.om3.dose()),'Fischallergie');neu({},{alg:['mi']});ok(/Erbsen/.test(T.SX.eiw.dose()),'Milchallergie');neu({},{diet:'pesc'});ok(/Fisch/.test(T.SX.kol.dose()),'Kollagen pescetarisch');neu({},{diet:'pesc',alg:['fi']});ok(T.SX.kol.b(),'Kollagen pescetarisch, Fischallergie');neu();ok(T.SX.eis.b(),'Eisen');for(const k in T.SX)ok(T.SUP[T.SX[k].i]?.length==5,'Text '+k);
// ---------- Schmerz
const pain=(z,lv,rf)=>{const S=neu({},{eq:['studio','lh','kh','kb','bar','ba'],lvl:3});S.pain=[{z,lv,rf:rf||0,side:'',d0:T.today(),h:[[T.today(),lv]]}];T.S=S};
const STEH='dead,squat,farmer,row,rdl,swing,clean,lunge,burpee,press'.split(','),ARM='bench,row,pull,dead,farmer,curl,push,press,swing,mount'.split(',');
for(const z in T.ZN){const Q=T.ZN[z];for(const e of[...Q.no,...Q.ex.map(x=>x.id)])ok(T.XD[e],`${z}: Übung ${e} fehlt`);ok(Q.ex.every(e=>!Q.no.includes(e.id)),z+' sperrt eigene Übung');ok(Q.w.some(w=>w[1]>=1),z+' ohne Warnzeichen');
 pain(z,7);for(const e of Q.b?(z=='rk'||z=='kn'?STEH.filter(x=>x!='press'):STEH.filter(x=>x!='press')):ARM)ok(T.painBlock(e),`${z} 7/10 erlaubt noch ${e}`);ok(Object.keys(T.XD).some(e=>T.allowed(e)&&!T.XD[e].f.includes('h')),z+' nichts übrig');
 pain(z,2,1);ok(T.painBlock('farmer'),z+' Warnzeichen sperrt nicht');ok(T.seeDoc(T.S.pain[0]),z+' ohne Arzthinweis');
 pain(z,2,2);ok(T.akut()&&[0,1,2,3,4,5,6].every(i=>T.planned(T.add(T.today(),i)).every(s=>s.fix||s.race))&&/112/.test(T.seeDoc(T.S.pain[0])),z+' Notfall');
 pain(z,8);for(const s of['Klettern','Turnen','Rudern','Fußball','Judo'])ok(T.hitS(T.S.pain[0],{sport:s,type:'other'}),`${z} 8/10 und ${s}`);ok(T.hitS(T.S.pain[0],{sp:'bike',sport:'Radfahren'}),z+' 8/10 Rad')}
pain('kn',5);for(const s of['Bouldern','Turnen','Rudern','Brazilian Jiu-Jitsu'])ok(T.hitS(T.S.pain[0],{sport:s}),'Knie und '+s);pain('rk',5);for(const s of['Rudern','Golf','Turnen'])ok(T.hitS(T.S.pain[0],{sport:s}),'Rücken und '+s);
{const S=neu();S.pain=[{z:'kn',lv:0,rf:0,d0:T.add(T.today(),-20),end:T.today(),h:[[T.add(T.today(),-20),7],[T.today(),0]]}];T.S=S;ok(T.nachP(T.today()).length==1&&T.nachP(T.add(T.today(),9)).length==1&&!T.nachP(T.add(T.today(),15)).length,'Wiedereinstieg nach Schmerz')}
// ---------- Krankheit: alle Kombinationen aus bis zu drei Beschwerden
const SK=Object.keys(T.SY);for(let i=0;i<SK.length;i++)for(let j=i;j<SK.length;j++)for(let k=j;k<SK.length;k++){const s=[...new Set([SK[i],SK[j],SK[k]])],r=T.judge(s),h=x=>s.includes(x),t=T.ilI(r).t;
 ok(T.IL[r.k]&&r.free>=0,'Art '+s);if(['brustweh','luft','ohn'].some(h))ok(r.rf==2,'112 fehlt '+s);if(h('herz')||h('schlag'))ok(r.rf>=1,'Arzt fehlt '+s);if(h('schlag')&&h('magen'))ok(r.rf==2,'Kopf und Erbrechen');if(r.rf)ok(!/Lockere Bewegung geht|Spaziergang/.test(t)&&T.IL[r.k].doc,'Falscher Text '+s);if(h('fieber')||h('glieder')||h('tief'))ok(r.k=='schlag'||r.free>=7,'zu kurze Pause '+s);if(h('covid')||['schnupfen','hals','husten'].some(h))ok(r.k=='schlag'||r.free>=3,'zu kurz '+s);if(h('fieber')&&h('glieder'))ok(r.min==14,'Grippe '+s);
 const S=neu();S.avail=Object.fromEntries([0,1,2,3,4,5,6].map(d=>[d,{on:true,min:60,time:'18:00'}]));S.ill={...r,sy:s,d0:T.today(),end:r.rf?T.add(T.today(),-20):null,ok:false};T.S=S;if(r.k!='leicht'&&i%4==0&&j%3==0)ok(!T.planned(T.today()).length&&!T.planned(T.add(T.today(),1)).length,'Training trotz krank '+s)}
console.log(n,'Prüfungen');const z={};for(const b of bad){const k=b.slice(0,40);(z[k]??=[]).push(b)}for(const k in z)console.log(z[k].length+'x',z[k][0]);console.log(bad.length?bad.length+' FEHLER':'KEINE FEHLER');process.exit(bad.length?1:0);
