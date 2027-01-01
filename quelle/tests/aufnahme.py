# Aufzeichnung im Browser: Absturz, zweites Fenster, Taschenmodus gegen Fehlgriffe, Bildschirm nicht wach zu halten
from kt import *
D=Dienst(20);F0=0
WL=lambda w:"if(navigator.wakeLock)navigator.wakeLock.request=async()=>{"+("throw Error('x')" if w==320 else "return{release:async()=>{},addEventListener(){}}")+"}" 
def ok(n,b,x=''):
    global F0
    print('ok  ' if b else 'FEHLT',n,x);F0+=not b
try:
    with sync_playwright() as p:
        for w in(320,390):
            b=D.browser(p);c,g,x,er=D.seite(b,w=w,init=WL(w));ev=g.evaluate;F=Finger(x)
            ev("S.start=today();A.free({dataset:{v:'Radfahren'}})");g.wait_for_timeout(300)
            for i in range(40):c.set_geolocation(dict(latitude=50.049+i*2e-5,longitude=10.22,accuracy=8));g.wait_for_timeout(250)
            g.wait_for_timeout(5500);g.screenshot(path=BILD+f'auf{w}.png');km=ev("trk.R.km");ok('zeichnet auf',km>.04,km)
            g2=c.new_page();g2.goto(D.U);g2.wait_for_timeout(2500);ok('zweites Fenster mischt sich nicht ein',g2.evaluate("!trk.R"));g2.close();ok('Aufnahme noch gesichert',ev("!!localStorage.getItem('ap-trk')"))
            # Absturz: Seite ohne Abschied weg
            x.send('Page.enable');a=c.new_page();a.add_init_script(WL(w));
            try:g.goto('chrome://crash',timeout=3000)
            except Exception:pass
            g.close();g=a;g.on('pageerror',lambda e:er.append(str(e)));g.goto(D.U);g.wait_for_timeout(2600);ev=g.evaluate;x=c.new_cdp_session(g);F=Finger(x);ok('nach Absturz weiter',ev("trk.R&&!trk.R.pause") and km-ev("trk.R.km")<.03,[round(km,3),round(ev("trk.R?.km||0"),3)])
            g.click('[data-t=tasche]');g.wait_for_timeout(700);g.screenshot(path=BILD+f'ta{w}.png');t=ev("$('ta-h').textContent");ok('ehrlicher Hinweis','Seitentaste' in t or w==320 and 'nicht wach' in t,t[:60])
            zu=lambda:ev("!!$('tasch')")
            F.ev('touchStart',[(150,200)]);g.wait_for_timeout(1700);F.ev('touchEnd',[]);ok('Druck oben entsperrt nicht',zu())
            F.ev('touchStart',[(150,760)]);g.wait_for_timeout(500);F.ev('touchMove',[(210,700)]);g.wait_for_timeout(1200);F.ev('touchEnd',[]);ok('Wischen entsperrt nicht',zu())
            F.ev('touchStart',[(120,760),(200,700)]);g.wait_for_timeout(1700);F.ev('touchEnd',[]);ok('zwei Finger entsperren nicht',zu())
            F.ev('touchStart',[(150,760)]);g.wait_for_timeout(1700);F.ev('touchEnd',[]);ok('ruhig gehalten entsperrt',not zu())
            ev("go('home')");g.click('[data-t=pause]');g.click('[data-t=ende]');g.wait_for_timeout(1200);ok('gespeichert',ev("view=='fertig'&&W.at(-1).tr?.z?.length>20"));ok('aufgeräumt',ev("!localStorage.getItem('ap-trk')"));g.screenshot(path=BILD+f'fer{w}.png',full_page=True);ok('passt in die Breite',ev("document.documentElement.scrollWidth")<=w);ok('keine Fehler',not er,er);b.close()
finally:D.zu()
sys.exit(F0>0)
