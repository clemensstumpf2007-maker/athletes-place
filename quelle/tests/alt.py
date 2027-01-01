# Alte Geräte nachgestellt: Was Safari 15/16 und Chrome 94 fehlt, wird vor dem Start entfernt. Dazu Tastatur im Fenster
from ka import *
WEG="""for(const[o,l]of[[CanvasRenderingContext2D.prototype,['roundRect']],[HTMLElement.prototype,['showPopover','hidePopover','togglePopover','popover','inert']],[Array.prototype,['findLast','findLastIndex','toSorted','toReversed','with']],[window,['structuredClone','DecompressionStream','OffscreenCanvas','CloseWatcher']],[Navigator.prototype,['wakeLock','vibrate','userActivation','canShare']]])for(const k of l)delete o[k];"""
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},has_touch=True,locale='de-DE');c.add_init_script(WEG);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
    def h(r):
        q=r.request.url.split('ap.test/')[1].split('?')[0].split('#')[0] or 'index.html';r.fulfill(path=R+q) if os.path.exists(R+q) else r.abort()
    g.route('**/*',lambda r:h(r) if 'ap.test' in r.request.url else r.abort());g.goto('http://ap.test/index.html');ev=g.evaluate;ev("d=>localStorage.setItem('ap-data',JSON.stringify(d))",data());g.reload();g.wait_for_timeout(1200)
    print('Meldung am Anfang unsichtbar',ev("!$('msg').offsetHeight"));g.click('#nav .plus');ev("say('Hallo')");g.wait_for_timeout(200);print('Meldung im Fenster',ev("[$('msg').offsetHeight>0,$('msg').parentElement.id,document.querySelector('#sheet .ansage').textContent]"))
    ev("document.documentElement.style.setProperty('--kb','330px')");g.wait_for_timeout(200);print('Fenster über der Tastatur',ev("Math.round($('sheet').getBoundingClientRect().bottom)"),'soll 514');ev("closeS();say('x')")
    for v in ev("Object.keys(V)"):
        if v not in('log','editor','fertig','chat','person','gruppe','meldungen'):ev("v=>go(v)",v)
    for k in ev("Object.keys(XD)"):ev("k=>openS('ex',{id:k})",k)
    ev("closeS();A.com({dataset:{v:'karte'}})");g.wait_for_timeout(1500);print('Kartenpunkte',ev("kHit.length"));g.screenshot(path=BILD+'alt_karte.png');ev("A.jahr({dataset:{}})");g.wait_for_timeout(800)
    print('Fehler',sorted(set(er)));assert not er;b.close()
