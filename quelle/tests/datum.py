# Datum und Zeit: Jahreswechsel, Mitternacht bei offener App, Zeitumstellung, Zeitzonen, Rückblick, Ziele, Kalenderdatei.
# python3 datum.py   Bricht mit Fehlercode ab, sobald etwas nicht stimmt. BILD=/ordner speichert ein paar Bilder
import datetime as D,json,os,subprocess,sys
from zoneinfo import ZoneInfo as Z
from ap import *
from playwright.sync_api import sync_playwright
import pp
n=0;schlecht=[]
def ok(was,b,x=''):
    global n;n+=1
    if not b:schlecht.append(was);print('FEHLER',was,str(x)[:300])
# ---------- 1. Datumshelfer gegen UTC gerechnet, in Zeitzonen mit verschiedener Umstellung (auch um Mitternacht)
JS=r"""
const s=require('fs').readFileSync(process.argv[1]+'engine.js','utf8'),F=new Function(s.slice(s.indexOf('const p2 ='),s.indexOf('const hms ='))+';return{key,dt,add,diff,wd,mon,nice,today}')(),u=t=>new Date(t).toISOString().slice(0,10);let b=[];
for(let t=Date.UTC(2024,0,1);t<Date.UTC(2033,0,1);t+=864e5){const k=u(t);if(F.key(F.dt(k))!=k||F.wd(k)!=(new Date(t).getUTCDay()+6)%7||!F.nice(k,1).includes(', '+ +k.slice(8)+'. ')||!F.nice(k,1).endsWith(k.slice(0,4)))b.push(k);for(const n of[1,-1,7,-28,366,-120])if(F.add(k,n)!=u(t+n*864e5)||F.diff(k,u(t+n*864e5))!=n)b.push(k+n)}
console.log(b.length,b.slice(0,3).join())"""
for z in('Europe/Berlin','UTC','America/New_York','Pacific/Auckland','America/Santiago','Asia/Beirut','Australia/Lord_Howe'):
    r=subprocess.run(['node','-e',JS,AP],env={**os.environ,'TZ':z},capture_output=True,text=True);ok('Datumshelfer '+z,r.stdout.startswith('0 '),r.stdout+r.stderr)
def daten(T):
    pp.T=T;pp.d=lambda n:(T+D.timedelta(n)).isoformat();return pp.data()
def t(s,z='Europe/Berlin'):return D.datetime.fromisoformat(s).replace(tzinfo=Z(z))
def auf(b,wann,z='Europe/Berlin',d=None,w=390,ls=None):
    c=b.new_context(viewport={'width':w,'height':844},locale='de-DE',timezone_id=z,has_touch=True,permissions=[]);g=c.new_page();g.set_default_timeout(15000);g.er=[]
    g.on('pageerror',lambda e:g.er.append(str(e)+(e.stack or '')[:300]))
    def h(r):
        q=r.request.url.split('ap.test/')[1].split('?')[0].split('#')[0] or 'index.html';r.fulfill(path=AP+q) if os.path.exists(AP+q) else r.abort()
    g.route('**/*',lambda r:h(r) if 'ap.test' in r.request.url else r.abort())
    g.clock.install(time=t(wann,z));g.goto('http://ap.test/index.html')
    g.evaluate("([d,l])=>{localStorage.setItem('ap-data',JSON.stringify(d));for(const k in l)localStorage.setItem(k,JSON.stringify(l[k]))}",[d or daten(D.date.fromisoformat(wann[:10])),ls or {}])
    g.reload();g.clock.run_for(1200);return g
def vor(g,wann,z='Europe/Berlin'):
    g.clock.set_system_time(t(wann,z));g.clock.run_for(1100)
def bild(g,k):g.screenshot(path=BILD+'d_'+k+'.png',full_page=True)
HEUTE="[...document.querySelectorAll('.dst.now')].map(e=>e.getAttribute('aria-label').slice(0,12)).join()"
NAH=r"(v=>{go(v);const t=$('main').innerText;return /NaN|undefined|Invalid|Infinity|\.\.(\s|$)/.exec(t)?.[0]||(document.documentElement.scrollWidth>innerWidth?'breit':'')})"
def prüfe():
  with sync_playwright() as p:
    b=p.chromium.launch()
    # ---------- 2. Offene App über Mitternacht
    d=daten(D.date(2026,12,31));d['S']['goals'][0]['date']='2026-12-31';d['S']['goals'][1]['date']='2026-12-30';d['S']['gw']=[dict(id='h1',n='Lesen')];d['S']['gwD']={'2026-12-29':['h1'],'2026-12-30':['h1'],'2026-12-31':['h1']};d['S']['form']={}
    g=auf(b,'2026-12-31T23:55:00',d=d);ev=g.evaluate
    ok('Woche vorher',ev(HEUTE).startswith('Do., 31. Dez'),ev(HEUTE))
    ok('Ziel heute',ev("real(S.goals[0])")=='Heute ist dein Tag',ev("real(S.goals[0])"));ok('Ziel gestern',ev("real(S.goals[1])").startswith('Zeit abgelaufen'));ok('Abgelaufen hinten',ev("gsort().at(-1).id")=='b')
    ev("go('tagesform')");ok('Zieltag in Dein Tag','Bankdrücken 120' in ev("$('main').innerText"));ev("go('home')")
    vor(g,'2027-01-01T00:10:00');ok('Woche nachher',ev(HEUTE).startswith('Fr., 1. Jan'),ev(HEUTE));ok('Kalender springt mit',ev("ext.sel+ext.month")=='2027-01-012027-01')
    ok('Gewohnheit läuft weiter',ev("gwS('h1')")==3);ok('Rückblick auf der Startseite','Dein Jahresrückblick' in ev("$('main').textContent"));bild(g,'home')
    # Check-in und Essen von vor Mitternacht bleiben beim alten Tag, am Morgen zählt der neue
    vor(g,'2027-01-01T23:58:00');ev("openS('checkin')");vor(g,'2027-01-02T00:01:00');ok('Fenster bleibt offen',ev("sheet?.k")=='checkin');ev("A.cisave()");ok('Check-in alter Tag',ev("Object.keys(S.form).join()")=='2027-01-01',ev("Object.keys(S.form).join()"))
    vor(g,'2027-01-02T23:58:00');ev("openS('eat')");g.fill('#m-k','300');vor(g,'2027-01-03T00:02:00');ok('Eingabe bleibt',ev("G('m-k')")=='300');ev("A.eat()");ok('Essen alter Tag',ev("FD.map(f=>f.date).join()")=='2027-01-02')
    ev("openS('checkin')");vor(g,'2027-01-04T07:30:00');ev("A.cisave()");ok('Check-in am Morgen','2027-01-04' in ev("Object.keys(S.form)"))
    # Halb Getipptes geht nicht verloren, danach wird nachgezogen
    ev("go('essen');ext.food='rechner';render()");g.fill('#b-weight','83');ev("document.activeElement.blur()");vor(g,'2027-01-05T00:01:00');ok('Feld behalten',ev("G('b-weight')")=='83');ev("go('home')");ok('dann neu',ev(HEUTE).startswith('Di., 5. Jan'),ev(HEUTE))
    # Krafttraining über Mitternacht
    vor(g,'2027-01-05T23:30:00');ev("newL({type:'gym',sport:'Krafttraining',title:'Spät',ex:[{id:'bench',sets:[{kg:'80',reps:'5'}]}]})");vor(g,'2027-01-06T00:20:00');ok('Training läuft weiter',ev("view")=='log');ev("A.savelog()");ok('Training über Mitternacht',ev("(w=>[w.date,Math.round(w.sec/60)].join())(W.find(w=>w.title=='Spät'))")=='2027-01-05,50',ev("JSON.stringify(W.find(w=>w.title=='Spät'))"))
    # Vergessenes Training wird gesichert statt überschrieben
    ev("newL({type:'gym',sport:'Krafttraining',title:'Vergessen',ex:[{id:'bench',sets:[{kg:'80',reps:'5'}]}]});go('home')");vor(g,'2027-01-06T18:00:00');ev("newL({type:'gym',title:'Neu',ex:[]})");ok('Vergessenes gesichert',ev("W.some(w=>w.title=='Vergessen'&&w.sec<7200)")and ev("L.title")=='Neu');ev("L.date='2036-01-01';L.ex=[{id:'bench',sets:[{kg:'1',reps:'5'}]}];A.savelog()");ok('Datum in der Zukunft abgelehnt',ev("!!L"));ev("L=null;keep();go('home')")
    # GPS über Mitternacht
    vor(g,'2027-01-06T23:50:00');ev("trkGo({type:'run',sport:'Laufen',title:'Nachtlauf'})")
    for i in range(12):
        g.clock.set_system_time(t('2027-01-06T23:50:10')+D.timedelta(minutes=2*i));ev("i=>trk.punkt({latitude:50.04+i*.003,longitude:10.23,accuracy:5,altitude:200,altitudeAccuracy:3})",i)
    ev("trk.F.ende()");ok('GPS über Mitternacht',ev("W.filter(w=>w.title=='Nachtlauf').map(w=>w.date+(w.sec>1200)+(w.km>3)).join()")=='2027-01-06truetrue',ev("JSON.stringify(W.filter(w=>w.title=='Nachtlauf').map(w=>[w.date,w.sec,w.km]))"))
    # Flug nach Westen: der Tag geht zurück
    ev("go('home')");vor(g,'2027-01-05T20:00:00');ok('Tag zurück',ev(HEUTE).startswith('Di., 5. Jan'));ok('keine Fehler Mitternacht',not g.er,g.er);g.context.close()
    # ---------- 3. Die ersten Tage des Jahres und später, alle Ansichten
    d=daten(D.date(2026,12,31));W=d['W'];W.append(dict(W[-1],id='sil',date='2026-12-31',at=9e5,title='Silvester'));d['S']['goals'][0]['date']='2026-12-31';d['S']['goals'].append(dict(id='q',k='lift',ex='crow',start=40,target=60,date='2026-12-20',prio=2,d0='2026-11-10'));d['S']['goals'].append(dict(id='r',k='hab',sport='Fußball',n=1,date='2026-12-31',prio=2,d0='2026-11-02'))
    g=auf(b,'2027-01-01T09:00:00',d=d);ev=g.evaluate;bild(g,'neujahr')
    r=ev("Jahr.daten('2026')");ok('Silvester zählt mit','2026-12-31' in ev("[...Jahr.daten('2026').tage]")and r['n']==len(W));ok('Ziele im Rückblick',len(r['zi'])==2,r['zi'])
    ok('Jahr',ev("Jahr.std()")=='2026');st=ev("streak()");ok('Wochen in Folge',st>7,st)
    for k in range(1,11):
        vor(g,f'2027-01-{k:02}T10:00:00');ok(f'{k}. Januar',ev(HEUTE).startswith(ev("nice(today())")[:8]),ev(HEUTE))
        for v in('home','plan','tagesform','jahr','statistik','ich','essen','daten','split','plaene','krank'):
            x=ev(NAH+"('"+v+"')");ok(f'{v} am {k}.1.',not x,x)
        ev("go('home')")
    ok('Rückblick bleibt gleich',ev("Jahr.daten('2026').zi.length")==2)
    ev("go('statistik')");ok('Ring','Sport in 2027' in ev("$('main').textContent"));bild(g,'statistik');ev("go('tagesform')");ok('Ziele 2027','Deine Ziele 2027' in ev("$('main').textContent"));ev("go('home')");bild(g,'januar10');m=ev("missed().length");ok('Verpasst nur eine Karte',ev("(document.body.textContent.match(/verpasst|Verpasst/g)||[]).length")<=1)
    if m>2:ev("A.skipall({dataset:{}})");ok('Verpasst erledigt',ev("missed().length")==0)
    ev("S.avail={...S.avail,4:{on:true,time:'18:00',min:60}};saveS()");ok('Neue Zeiten erzeugen nichts Verpasstes',ev("missed().length")==0)
    vor(g,'2027-02-10T10:00:00');ok('Februar ohne Rückblick','Jahresrückblick' not in ev("$('main').textContent"));vor(g,'2027-03-10T10:00:00');ev("go('jahr')");ok('Altes Jahr wählbar',ev("!!document.querySelector('[data-act=jy][data-v=\"2026\"]')"));ev("go('ich')");ok('März',not g.er,g.er)
    ev("W=W.concat([{id:'s1',kind:'workout',date:'2028-02-29',at:1,type:'run',sport:'Laufen',title:'L',km:5,sec:1500,ex:[]},{id:'s2',kind:'workout',date:'2028-12-31',at:1,type:'run',sport:'Laufen',title:'L',km:5,sec:1500,ex:[]}]);bump()");vor(g,'2028-12-31T20:00:00');ok('Schaltjahr',ev("Jahr.daten('2028').tage.size==2&&Jahr.kurve('2028').length==366"));ev("go('jahr')")
    for x,s in(('2027-03-26',1),('2027-03-29',1),('2027-05-06',1),('2027-05-17',1),('2027-01-01',1),('2027-03-28',0),('2026-04-03',1)):ok('Feiertag '+x,ev("k=>feier(k)",x)==bool(s))
    ok('Nach Mitternacht offen',ev("offen({h:'|||18:00-02:00|||'},new Date(2027,0,8,1,0))")[0]is True);ok('keine Fehler Januar',not g.er,g.er);g.context.close()
    # ---------- 4. Zeitzonen und Umstellung: Woche ohne Lücke, Kalenderdatei
    for z,a in(('Europe/Berlin','2027-03-27'),('Europe/Berlin','2027-10-30'),('America/New_York','2027-03-13'),('Pacific/Auckland','2027-04-03'),('UTC','2026-12-31')):
        g=auf(b,a+'T23:59:30',z);ev=g.evaluate;s=D.date.fromisoformat(a);vor(g,(s+D.timedelta(1)).isoformat()+'T03:30:00',z)
        mo=s+D.timedelta(1);mo-=D.timedelta(mo.weekday());ok('Woche '+z+a,ev("weekD()")==[(mo+D.timedelta(i)).isoformat()for i in range(7)],ev("weekD()"))
        ok('Plan '+z+a,ev("new Set(Array.from({length:60},(_,i)=>add(today(),i))).size")==60)
        ev("dl={save:async x=>{window.icsX=x}};S.goals[0].date=add(today(),9);bump();A.ics(document.createElement('button'))");g.clock.run_for(50);x=ev("window.icsX.data");u=[l for l in x.replace('\r\n ','').split('\r\n')if l.startswith(('UID','DTST','DTE'))]
        ok('ics '+z,'DTSTART:' in x and 'T180000' in x and 'DTSTART;VALUE=DATE:' in x and all(l.endswith('Z')for l in u if l.startswith('DTSTAMP'))and len([l for l in u if l[0]=='U'])==len(set(l for l in u if l[0]=='U'))and max(len(l.encode())for l in x.split('\r\n'))<=75,u[:5]);ok('Fehler '+z,not g.er,g.er);g.context.close()
    g=auf(b,'2027-01-01T08:00:00');ev=g.evaluate
    for s,w in((36e5*3,'vor 3 Std.'),(36e5*33,'Mi., 30. Dez.'),(36e5*20,'gestern'),(-9e6,'gerade eben')):ok('ago '+w,ev("x=>ago(Date.now()-x)",s)==w,ev("x=>ago(Date.now()-x)",s))
    ok('Strava-Export in UTC',ev("csvW('Activity ID,Activity Date,Activity Name,Activity Type,Elapsed Time,Distance\\n1,\"Dec 31, 2026, 11:30:00 PM\",Lauf,Run,1800,5\\n',\"strava\").w[0].date")=='2027-01-01')
    ev("S.start='2028-01-01';bump()");ok('Start in der Zukunft',ev("upcoming(3).length")==3);vor(g,'2019-06-01T10:00:00');ev("go('jahr');go('home')");ok('Uhr falsch',not g.er,g.er);b.close()
prüfe();print(n,'Prüfungen,',len(schlecht),'Fehler');sys.exit(bool(schlecht))
