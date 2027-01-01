# Spielt den Kern durch: Einrichten, mitschreiben, neu laden, beenden, bearbeiten, löschen, zurücknehmen, nachtragen, Ziele, Rangliste
from ka import *
F=[]
def ok(n,x,i=''):
    print('ok  ' if x else 'FEHLT',n,i)
    if not x:F.append(n)
TAG=str(D.date.today().weekday())
def fuenf(ss=False):
    d=data();e=[dict(id=i,sets=5,reps=5,kg=k) for i,k in(('squat',100),('bench',80),('row',70))]
    d['S'].update(plan=dict(mode='fix',name='5x5',seq=[dict(title='Tag A',type='gym',ex=e)]),goals=[],avail={TAG:dict(on=True,time='18:00',min=90,fix='')},feel=dict(d=d_(0),v='frisch'));d['W']=[w for w in d['W'] if w['date']<d_(0)];return d
d_=lambda n:(D.date.today()+D.timedelta(n)).isoformat()
def auf(p,d=None,w=390,h=844):
    b=p.chromium.launch();c=b.new_context(viewport={'width':w,'height':h},locale='de-DE',has_touch=True,device_scale_factor=2,reduced_motion='reduce');g=c.new_page();g.set_default_timeout(8000);er=[]
    c.add_init_script("window.VIB=[];navigator.vibrate=x=>{VIB.push(x);return true}")
    g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300]))
    def hh(r):
        q=r.request.url.split('ap.test/')[1].split('?')[0].split('#')[0] or 'index.html';r.fulfill(path=R+q) if os.path.exists(R+q) else r.abort()
    g.route('**/*',lambda r:hh(r) if 'ap.test' in r.request.url else r.abort());g.goto('http://ap.test/index.html')
    if d:g.evaluate("d=>{localStorage.setItem('ap-data',JSON.stringify(d));localStorage.setItem('ap-app','1')}",d);g.reload()
    g.wait_for_timeout(1200);return b,g,er
START="const s=planned(today())[0];A.start({dataset:{k:s.orig,d:s.date}})"
def kraft(p):
    b,g,er=auf(p,fuenf());ev=g.evaluate;z=[0];bild=lambda n:g.screenshot(path=BILD+f'tr_{n}.png')
    def tip(q,n=0):z[0]+=1;g.locator(q).nth(n).click();g.wait_for_timeout(380)
    ev(START);z[0]+=1;g.wait_for_timeout(300);bild('log0')
    ok('großer Knopf groß und im Daumenbereich',ev("(r=>r.height>=64&&r.width>300&&r.top>innerHeight*.75)($('lgo').getBoundingClientRect())"))
    tip('#lpan [data-f=kg][data-n="1"]');ok('Plus gibt 2,5 kg, auch für die nächsten Sätze',ev("[lKg(L.ex[0].sets[0]),lKg(L.ex[0].sets[4]),$('s0-0-kg').value]")==[102.5,102.5,'102,5'])
    ok('vorgestellter Satz zählt noch nicht',ev("lZahl()[0]")==0)
    tip('#lgo');bild('log1');ok('ein Tipp hakt ab und startet die Pause',ev("[lZahl()[0],L.rt>Date.now()+140e3]")==[1,True])
    # Neuladen mitten in der Pause, dann Sperre: gemerkt ist der Zeitpunkt
    r0=ev("L.rt");g.reload();g.wait_for_timeout(1300);ok('nach dem Neuladen genau dort weiter',ev("[view,L.rt,lZahl()[0],/^2:/.test($('lp-t').textContent)]")==['log',r0,1,True])
    ev("L.rt=Date.now()+1200;L.rs=0;VIB.length=0;lWeck()");g.wait_for_timeout(1700);ok('Pause endet mit Signal',ev("VIB.some(x=>x.length)&&$('lp-t').textContent=='Weiter geht es'"))
    ev("L.rt=Date.now()-60e3;L.rs=0;VIB.length=0;lUhr()");ok('nach langer Sperre kein verspätetes Signal',ev("!VIB.length&&$('lp-t').textContent=='Weiter geht es'"))
    tip('[data-act=lrw]');
    # Tippen: Fokus, Auswahl und Stelle bleiben, auch wenn neu gezeichnet wird
    g.locator('#s0-1-kg').click();g.keyboard.type('107,5');ev("same();lUhr()");g.keyboard.press('ArrowLeft');g.keyboard.type('0');ok('Feld behält Fokus und Schreibstelle',ev("[document.activeElement.id,$('s0-1-kg').value]")==['s0-1-kg','107,05'],ev("$('s0-1-kg').value"))
    g.keyboard.press('Control+a');g.keyboard.type('102,5');g.keyboard.press('Enter');g.wait_for_timeout(80);g.keyboard.type('4');ok('getippte Wiederholungen: Knopf bleibt beim selben Satz',ev("$('lgo').dataset.j")=='1')
    tip('#lgo');ok('Haken behält die 4',ev("[L.ex[0].sets[1].reps,sOk(L.ex[0].sets[1])]")==['4',True])
    tip('.set [data-act=tick]',1);ok('Haken weg, Wert bleibt',ev("[L.ex[0].sets[1].reps,sOk(L.ex[0].sets[1])]")==['4',False]);tip('#lgo')
    ev("$('lgo').click();$('lgo').click()");ok('Doppeltipp hakt nur einen Satz ab',ev("lZahl()[0]")==3);z[0]+=1;g.wait_for_timeout(400)
    for _ in range(12):
        if not g.locator('#lgo').count():print('weg',ev("[lZahl(),L.a,$('lpan').innerHTML.slice(0,200),JSON.stringify(lNext())]"),er);break
        tip('#lgo')
    ok('ohne Scrollen durch alle 15 Sätze',ev("lZahl()+''")=='15,15');bild('log2')
    ok('nächste Übung ist von allein offen',ev("$('lgo')==null&&$('lpan').textContent.includes('beenden')"))
    # Übung weg, zurück
    ev("A.rmex({dataset:{i:1}})");g.wait_for_timeout(300);bild('undo');ok('Übung entfernt',ev("L.ex.length")==2);g.locator('#msg button').click();ok('und zurückgeholt',ev("L.ex.length")==3)
    tip('#lpan [data-act=lende]');bild('ende');tip('[data-act=lrpe][data-v="7"]');g.wait_for_timeout(300);ok('gespeichert',ev("[view,W.at(-1).ex.map(e=>e.sets.length)+'',W.at(-1).rpe,W.at(-1).ex[0].sets[1].reps]")==['fertig','5,5,5',7,4]);g.screenshot(path=BILD+'tr_fertig.png',full_page=True)
    print('     Tipper für dieses 5x5 mit einer Gewichtsänderung und einem Fehlversuch (samt Prüfwegen):',z[0])
    i=ev("ext.res")
    # Bearbeiten, löschen, zurück
    ev("W.at(-1).fremd='bleibt';put(W.at(-1).id,(({id,...o})=>o)(W.at(-1)))");g.locator('[data-act=edit]').click();g.wait_for_timeout(300);bild('edit');g.fill('#s0-1-r','5');ev("A.savelog()");ok('bearbeitet, nichts verloren, kein zweites „Im Ziel“',ev("i=>{const w=W.find(w=>w.id==i);return[w.ex[0].sets[1].reps,w.fremd,w.rpe,!!ext.fresh]}",i)==[5,'bleibt',7,False])
    n=ev("W.length");g.locator('main [data-act=dellog]').click();g.wait_for_timeout(300);ok('gelöscht',ev("W.length")==n-1);g.locator('#msg button').click();g.wait_for_timeout(300);ok('Löschen zurückgenommen',ev("[W.length,view]")==[n,'fertig'])
    ev("go('home')");ev("A.nach({dataset:{v:'Krafttraining'}})");ok('wieder wie letztes Mal',g.locator('[data-act=lwie]').count()>0);ev("A.cancel()");g.wait_for_timeout(200);g.locator('#msg button').click();ok('verworfenes Training zurück',ev("view")=='log');ev("L=null;keep();go('home')")
    ok('keine Fehler',not er,er);b.close()
def zahl(p):
    # Sauber gezählt: 5x5, drei Übungen, einmal 2,5 kg mehr, ein Fehlversuch. Vorher 24 Tipper, 26 Zeichen, mindestens 3-mal scrollen
    b,g,er=auf(p,fuenf());ev=g.evaluate;z=[0];im=[];ev(START);g.wait_for_timeout(200);n=1
    def tip(q):g.locator(q).first.click();g.wait_for_timeout(370)
    tip('#lpan [data-f=kg][data-n="1"]');n+=1
    for k in range(15):
        if k==7:tip('#lpan [data-f=reps][data-n="-1"]');n+=1
        im.append(ev("(r=>r.top>0&&r.bottom<=innerHeight)($('lgo').getBoundingClientRect())"));tip('#lgo');n+=1
    tip('#lpan [data-act=lende]');tip('[data-act=lrpe][data-v="7"]');n+=2
    ok('höchstens 20 Tipper, kein Zeichen, kein Scrollen',n<=20 and all(im) and ev("view=='fertig'&&W.at(-1).ex.map(e=>e.sets.map(s=>s.reps).join('')).join()=='55555,55455,55555'&&W.at(-1).ex[0].sets.every(s=>s.kg==102.5)"),n)
    # Laufendes Training der alten Fassung (Sätze ohne ok, ohne Pause) läuft weiter
    ev("()=>{L=null;const a={id:'walt',date:today(),type:'gym',title:'Alt',km:'',dur:'',t0:Date.now()-6e5,ex:[{id:'bench',goalReps:5,sets:[{kg:'80',reps:'5',pk:80,pr:5},{kg:'',reps:'',pk:80,pr:5}]}]};localStorage.setItem('ap-log',JSON.stringify(a))}")
    g.reload();g.wait_for_timeout(1200);ok('Training der alten Fassung geht weiter',ev("[view,lZahl()+'',$('lgo').dataset.j]")==['log','1,2','1']);tip('#lgo');ev("A.savelog()");ok('und lässt sich speichern',ev("W.find(w=>w.id=='walt').ex[0].sets.length")==2)
    ok('keine Fehler',not er,er);b.close()
def rand(p):
    b,g,er=auf(p,fuenf(),320,568);ev=g.evaluate
    ev("newL({type:'gym',title:'Kurz',ex:[{id:'curl',goalReps:10,sg:1,sets:[{kg:'',reps:'',pk:12,pr:10},{kg:'',reps:'',pk:12,pr:10}]},{id:'row',goalReps:10,sg:1,sets:[{kg:'',reps:'',pk:50,pr:10},{kg:'',reps:'',pk:50,pr:10}]},{id:'bench',sets:[{kg:'',reps:'',pk:90,pr:5}]}]})")
    g.screenshot(path=BILD+'tr_super320.png');fo=[]
    for _ in range(4):fo.append(ev("[$('lgo').dataset.i+$('lgo').dataset.j,!!L.rt]"));g.locator('#lgo').click();g.wait_for_timeout(400)
    ok('Supersatz wechselt ab, Pause nach beiden',[x[0] for x in fo]==['00','10','01','11'] and [x[1] for x in fo][1:]==[False,True,False],fo)
    ev("openS('lueb',{i:2})");g.screenshot(path=BILD+'tr_tausch320.png');g.locator('#sh [data-act=lwarm]').click();ok('Aufwärmen vorn dran',ev("[L.ex[2].wu.map(s=>s.pk)+'',$('lgo').dataset.j]")==['35,55,72.5','w0'])
    ev("openS('lueb',{i:2})");g.locator('#sh [data-act=ltau]').first.click();ok('Übung getauscht',ev("L.ex[2].id")!='bench',ev("EX[L.ex[2].id]"))
    ok('320 px ohne Überlauf',ev("document.documentElement.scrollWidth")<=320)
    for k,r in(('999','5'),('abc','5'),('-20','5'),('60','5000'),('6o','5')):
        ev("([k,r])=>{L.ex=[{id:'bench',sets:[{kg:k,reps:r}]}];A.savelog()}",[k,r]);ok(f'abgelehnt: {k} kg × {r}',ev("view=='log'&&$('msg').textContent.length>10"),ev("$('msg').textContent"))
    ev("L=null;keep();go('home')")
    for t,km,s in(('90',0,5400),('1:30',0,5400),('45:30',10,2730),('1:30',10,5400),('1h30',0,5400),('2h',0,7200),('90 min',0,5400),('0:45:30',0,2730),('1,5 h',0,5400)):ok(f'Dauer {t} bei {km} km',ev("([t,k])=>dauer(t,k)",[t,km])==s)
    ev("A.nach({dataset:{v:'Tennis'}})")
    for t in('25:00:00','1500','-30','abc','','0'):ev("t=>{L.dur=t;A.savelog()}",t);ok('Dauer abgelehnt: '+repr(t),ev("view")=='log')
    for s in('Tennis','Klettern','Schwimmen','Fußball'):
        ev("s=>{L=null;A.nach({dataset:{v:s}})}",s);g.wait_for_timeout(120);g.screenshot(path=BILD+f'tr_{s}.png',full_page=True);ok(s+' 320 px',ev("document.documentElement.scrollWidth")<=320)
    ev("L=null;A.nach({dataset:{v:'Schwimmen'}})");g.fill('#l-km','1500');g.locator('[data-act=ldat][data-v="1"]').click();g.locator('[data-act=ldur]').first.click();g.locator('#main .lgo').click();ok('Schwimmen gestern nachgetragen',ev("[view,(w=>w.km+' '+w.date)(W.find(w=>w.id==ext.res))]")==['fertig','1.5 '+d_(-1)])
    ev("openS('add')");g.screenshot(path=BILD+'tr_add320.png');ok('keine Fehler',not er,er);b.close()
def neu(p):
    W_="main .onw .p";b,g,er=auf(p);ev=g.evaluate;z=[0];tip=lambda q:(g.locator(q).first.click(),z.__setitem__(0,z[0]+1),g.wait_for_timeout(200));bild=lambda n:g.screenshot(path=BILD+f'tr_onb{n}.png',full_page=True)
    while ev("ext.step<4"):tip(W_)
    ok('nur Weiter ergibt schon einen Plan',ev("[0,1,2,3,4,5,6].flatMap(i=>planned(add(today(),i))).length")>=3,f'{z[0]} Tipper');b.close()
    b,g,er=auf(p);ev=g.evaluate;z[0]=0;bild(0)
    tip('main [data-act=sport][data-v=Krafttraining]');tip('main [data-act=sport][data-v=Laufen]');g.reload();g.wait_for_timeout(1200);ok('Neuladen auf Schritt 1',ev("[view,S.sports+'']")==['onb','Krafttraining,Laufen'])
    tip(W_);tip('main [data-act=zq][data-s=Laufen][data-i="1"]');tip('main [data-act=zq][data-s=Krafttraining][data-i="1"]');g.wait_for_timeout(500);bild(1);tip(W_);tip("main [data-act=lvl][data-v='1']");bild(2)
    g.reload();g.wait_for_timeout(1200);ok('Neuladen auf Schritt 3: alles noch da',ev("[view,ext.step,S.goals.length,S.sp.lvl]")==['onb',2,2,1]);tip(W_);bild(3)
    ev("A.ostep({dataset:{n:-1}})");ok('zurück geht',ev("ext.step")==2);ev("A.ostep({dataset:{n:1}})");tip(W_);g.wait_for_timeout(500);bild(4)
    ok('heute ist schon etwas dran',ev("planned(today()).length")>0);ok('ohne Tippen von Text',True,f'{z[0]} Tipper bis zum Plan, 0 Zeichen')
    tip("main [data-act=oend]:not([data-v])");ok('danach Startseite mit Training von heute',ev("[view,!!document.querySelector('.hero .slide')]")==['home',True]);ok('Entwurf weg, Einrichtung fertig',ev("[LS('ap-onb'),S.onb,S.goals.some(g=>g.auto)]")==[None,1,False])
    for s in range(5):
        ev("s=>{S.onb=0;ext.step=s;go('onb')}",s);g.set_viewport_size({'width':320,'height':600});g.wait_for_timeout(150);ok(f'Schritt {s+1} bei 320 px',ev("document.documentElement.scrollWidth")<=320)
    ok('keine Fehler',not er,er);b.close()
    # Sportarten ohne weitere Ziele kommen im Plan vor
    b,g,er=auf(p);ev=g.evaluate;ev("S.sports=['Tennis'];go('onb');for(let i=0;i<4;i++)A.ostep({dataset:{n:1}})");ok('Tennis steht im Plan',ev("upcoming(6).some(s=>sportOf(s)=='Tennis')"),ev("upcoming(6).map(s=>s.title)+''"));b.close()
def ziele(p):
    b,g,er=auf(p,data());ev=g.evaluate;bild=lambda n,f=False:g.screenshot(path=BILD+f'tr_z{n}.png',full_page=f)
    n=ev("S.goals.length");ev("go('ich');S.goals=S.goals.filter(g=>g.k!='lift');ext.gc='lift';openS('goal')");ok('heutiger Stand steht schon da',ev("num($('g-start').value)")>90)
    g.fill('#g-target','125');ok('Einschätzung beim Ausfüllen',ev("$('g-fb').textContent.length")>20,ev("$('g-fb').textContent"));bild('goal');g.click('#sh [data-act=addg]');g.wait_for_timeout(200);ok('Kraftziel mit einer Eingabe',ev("S.goals.length")==n)
    i=ev("S.goals.at(-1).id");ev("i=>openS('gview',{id:i})",i);g.fill('#g-nt','127,5');g.keyboard.press('Tab');g.wait_for_timeout(200);ok('Zielwert geändert',ev("S.goals.at(-1).target")==127.5)
    heb="newL({type:'gym',title:'Bank',ex:[{id:'bench',goalReps:5,sets:[{kg:'110',reps:'5'}]}]});A.savelog()"
    ev(heb);g.wait_for_timeout(1200);ok('Ziel gefeiert',ev("sheet?.k")=='zfin');bild('feier');ev("closeS()");ev(heb);g.wait_for_timeout(1200);ok('aber nur einmal',ev("!sheet"));bild('fertig',True)
    ev("i=>A.delg({dataset:{id:i}})",i);ok('Ziel weg',ev("S.goals.length")==n-1);g.locator('#msg button').click();ok('Ziel zurück',ev("S.goals.length")==n)
    p0=ev("JSON.stringify([S.profile,S.goals])");ev("ext.gc='bw';openS('goal');$('g-start').value='80';$('g-target').value='40';zFb()");ok('Vorschau ändert nichts',ev("JSON.stringify([S.profile,S.goals])")==p0);ev("A.addg()");ok('gefährliches Gewichtsziel bleibt abgelehnt',ev("!S.goals.some(g=>g.k=='bw')"),ev("$('msg').textContent"))
    for k in('lift','end','hab','mus','bw','own'):ev("k=>{ext.gc=k;openS('goal');zFb();A.addg()}",k)
    ev("closeS();S.pub=false;S.region={};COM.people={};ext.lvl='alle';ext.rs='Krafttraining';ext.rd='bench';ext.com='rang';go('community')");g.wait_for_timeout(200);bild('rang',True);t=ev("$('main').innerText");ok('Rangliste allein: eigener Wert, eigene beste Male, kein Platz 1 von 1','Deine besten' in t and '110 kg' in t and 'von 1' not in t)
    ev("for(let i=0;i<4;i++)COM.people['u'+i]={nick:'P'+i,lifts:{bench:{kg:90+i*10}}};bump();same()");ok('mit anderen: eigener Platz',ev("$('main').innerText.includes('von 5')"))
    ev("ext.pl='Fußball';go('platz')");bild('fussball',True);t=ev("$('main').innerText");ok('Fußball: gleich lange Einheiten zeigen die Häufigkeit','Einheiten pro Woche' in t and 'Wochen in Folge' in t)
    ok('keine Fehler',not er,er);b.close()
if __name__=='__main__':
    with sync_playwright() as p:
        for f in sys.argv[1:] or ['kraft','zahl','rand','neu','ziele']:globals()[f](p)
    print('KEINE FEHLER' if not F else f'{len(F)} FEHLT: '+', '.join(F));sys.exit(bool(F))
