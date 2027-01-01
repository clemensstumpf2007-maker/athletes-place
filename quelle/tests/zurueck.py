# Zurück-Taste und Verlauf: Fenster, Vollbild, Tracker, Training, Links, Neuladen, Stelle in der Ansicht, Rahmen wie in Claude
from ka import *
F=[]
def soll(n,a,b):
    ok=a==b;print('ok ' if ok else 'FEHLER',n,'' if ok else f'ist {a}, soll {b}')
    if not ok:F.append(n)
Z="(()=>[view,sheet&&sheet.k,Weg.tiefe,history.state&&history.state.i,$('sv').hidden?0:1])()"
with sync_playwright() as p:
    b,g,er=run(p,390);ev=g.evaluate;g.evaluate("window.LEBT=1")
    w=lambda t=250:g.wait_for_timeout(t)
    def zur(t=350):
        try:g.go_back(timeout=3000)
        except Exception:pass
        w(t)
    st=lambda:ev(Z)
    def tipp(s):g.locator(s).first.click();w()
    tipp('#nav [data-go=plan]');tipp('#nav [data-go=ich]');soll('zwei Ansichten',st(),['ich',None,2,2,0])
    ev("scrollTo(0,700)");w(100);tipp('main [data-go=statistik]') if g.locator('main [data-go=statistik]').count() else ev("go('statistik')")
    y=ev("Weg.stapel.at(-2).y");w();zur();soll('Statistik zurück',st()[:2],['ich',None]);soll('Stelle wieder da',abs(ev("scrollY")-y)<3 and y>0,True)
    zur();soll('zu Plan',st()[:2],['plan',None]);zur();soll('zu Home',st(),['home',None,0,0,0])
    # Fenster
    tipp('#nav .plus');soll('Fenster',st(),['home','add',1,1,0]);zur();soll('Fenster zu',st(),['home',None,0,0,0])
    tipp('#nav .plus');tipp('#sh [data-sh=eat]');soll('Fenster im Fenster',st(),['home','eat',2,2,0]);zur();soll('eins zurück',st(),['home','add',1,1,0]);zur();soll('ganz zu',st(),['home',None,0,0,0])
    tipp('#nav .plus');tipp('#sh [data-act=close]');soll('X räumt Verlauf auf',st(),['home',None,0,0,0])
    tipp('#nav .plus');g.keyboard.press('Escape');w();soll('Esc räumt auf',st(),['home',None,0,0,0])
    tipp('#nav .plus');tipp('#sh [data-sh=eat]');g.keyboard.press('Escape');w();soll('Esc geht eins zurück',st(),['home','add',1,1,0]);tipp('#sh [data-act=close]')
    # Keine Schleife
    for v in('plan','home','plan','community','plan','home'):tipp(f'#nav [data-go={v}]')
    soll('keine Schleife',st(),['home',None,0,0,0])
    # Stories, Jahr
    tipp('.dst[data-act=svo]');soll('Story offen',st(),['home',None,1,1,1]);zur();soll('Story zu',st(),['home',None,0,0,0])
    ev("go('jahr')");w();tipp('main [data-act=jahr]');w(900);soll('Rückblick offen',[st()[0],ev("$('wr').hidden")],['jahr',False]);zur();soll('Rückblick zu',[st()[0],ev("$('wr').hidden"),st()[2]],['jahr',True,1]);zur()
    # Clips, Karte
    ev("ext.com='fyp'");tipp('.fyb');soll('Clips',st()[0],'community');zur();soll('Clips zurück',st(),['home',None,0,0,0])
    ev("A.com({dataset:{v:'karte'}})");w(600);tipp('#kb .kplus');soll('Karte mit Fenster',st()[:3],['community','kneu',2]);zur();soll('Fenster über Karte zu',[st()[0],st()[1],ev('ext.com')],['community',None,'karte']);zur();soll('Karte zurück',st(),['home',None,0,0,0])
    # Training eintragen: Zurück bricht nichts ab
    tipp('#nav .plus');tipp('#sh [data-act=free][data-v=Krafttraining]');w(400);soll('Training läuft',st()[:3],['log',None,1]);zur();soll('Training bleibt',[st()[0],ev('!!L')],['home',True]);ev("go('log')");w();ev("L.ex=[{id:'bench',sets:[{kg:'50',reps:'5'}]}];same()");tipp('.bar2 [data-act=lende]');w(300);tipp('#sh [data-act=savelog]');w(600);soll('fertig',st()[:3],['fertig',None,1]);zur();soll('nach Training',st(),['home',None,0,0,0])
    # Tracker
    ev("trkGo({type:'run',sport:'Laufen',title:'Lauf'})");w(600);soll('Tracker offen',[ev('trk.auf()'),st()[2],st()[3]],[True,1,1]);zur();soll('Tracker klein, läuft weiter',[ev('trk.auf()'),ev('!!trk.R'),st()[2]],[False,True,0]);tipp('#tpill')
    tipp('#trk [data-t=tasche]');soll('Taschenmodus',ev("!!$('tasch')"),True);zur();soll('erst fragen',ev("!!$('tasch')"),True);zur();soll('dann auf',[ev("!!$('tasch')"),ev('trk.auf()')],[False,True]);ev("trk.F.weg({dataset:{s:1}})");w();soll('verworfen',st(),['home',None,0,0,0])
    # Studio mit Änderungen
    ev("(()=>{const c=mkC(300,300);c.getContext('2d').fillRect(0,0,300,300);Studio.open(c)})()");w(600);g.mouse.click(195,300);w();soll('Studio',[ev("$('studio').open"),st()[2]],[True,2]);ev("Studio.F.rot()");zur();soll('Studio fragt',ev("$('studio').open"),True);zur();soll('Studio zu',[ev("$('studio').open"),ev('Studio.D'),st()[2]],[False,None,0])
    # Neuladen mit offenem Fenster
    tipp('#nav [data-go=plan]');ev("go('statistik')");w();ev("scrollTo(0,500)");w(500);tipp('#cap') if ev("!$('cap').classList.contains('off')") else ev("openS('goal')");w();y=ev('scrollY');g.reload();w(1500);soll('nach Neuladen',st()[:4],['statistik',None,2,2]);soll('Stelle nach Neuladen',ev('scrollY'),y);g.evaluate("window.LEBT=1");zur();soll('danach zurück',st()[:2],['plan',None]);g.go_forward();w(400);soll('vorwärts',st()[:2],['statistik',None]);zur();zur();soll('Home',st(),['home',None,0,0,0])
    # Ganz zurück verlässt erst von Home aus
    soll('noch da',ev('window.LEBT'),1);zur(600);soll('verlassen',ev("typeof view"),'undefined');print(er);soll('Seitenfehler',er,[])
    # Links
    for u,z in(('index.html#statistik',['statistik',None]),('index.html#constructor',['home',None]),('index.html?auf=karte',['community',None]),('index.html?auf=gps',['home','gps'])):
        g.goto('about:blank');g.goto('http://ap.test/'+u);w(1400);soll('Link '+u,st()[:2],z)
        if z!=['home',None]:g.mouse.click(195,830) if z[1] else g.mouse.click(5,300);w(400);a=st();zur();soll(' zurück',st()[0],'home')
    b.close()
    # Rahmen wie in Claude: ohne eigene Herkunft, als srcdoc und als Seite mit Herkunft
    for art in('srcdoc','sandbox','seite'):
        b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,locale='de-DE');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
        # Playwright wartet sonst auf die Hauptseite, zurück geht hier aber nur der Rahmen
        def rz():
            g.evaluate('history.back()');g.wait_for_timeout(500)
        def h(r):
            q=r.request.url.split('ap.test/')[1].split('?')[0].split('#')[0]
            if q=='rahmen.html':
                x=open(R+'index.html').read().replace('<head>','<head><base href="http://ap.test/">').replace('&','&amp;').replace('"','&quot;')
                return r.fulfill(content_type='text/html',body='<body style="margin:0"><iframe style="border:0;width:390px;height:840px" '+(f'sandbox="allow-scripts" srcdoc="{x}"' if art=='srcdoc' else ('sandbox="allow-scripts" ' if art=='sandbox' else '')+'src="http://ap.test/index.html"')+'></iframe>')
            r.fulfill(path=R+q) if os.path.exists(R+q) else r.abort()
        g.route('**/*',lambda r:h(r) if 'ap.test' in r.request.url else r.abort());g.goto('http://ap.test/rahmen.html');g.wait_for_timeout(2000);f=g.frames[1]
        f.evaluate("Object.assign(S,{start:today(),onb:1});go('home')");f.locator('#nav [data-go=plan]').click();g.wait_for_timeout(300);f.locator('#nav .plus').click();g.wait_for_timeout(300);a=f.evaluate('[view,sheet&&sheet.k,Weg.kann]');rz();b1=f.evaluate('[view,sheet&&sheet.k]');rz();print(art,a,b1,f.evaluate('[view,sheet&&sheet.k,location.href.slice(0,60)]'),er)
        soll('Rahmen '+art,[a[:2],b1,f.evaluate('view')],[['plan','add'],['plan',None],'home'])
        b.close()
print('ALLES GUT' if not F else f'{len(F)} FEHLER: {F}')
