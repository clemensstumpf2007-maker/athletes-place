# Start, Offline, Wechsel der Fassung, Sofortbild, Übergang von der bisherigen Seite. ALT=/pfad zeigt auf die bisherige Seite
import os,re,shutil,subprocess,sys,tempfile,threading,time,mimetypes
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from ap import *
import pp
from playwright.sync_api import sync_playwright
ALT=(os.environ.get('ALT') or '/home/claude/athletes-place').rstrip('/')+'/'
F=0
def ok(t,c,x=''):
    global F
    if not c:F+=1
    print('ok    ' if c else 'FEHLER',t,'' if c else x,flush=True)
# ---------- zwei Fassungen bauen
T=tempfile.mkdtemp(prefix='start-')+'/'
def bau(n,aendern=None):
    q=T+'q'+n;shutil.copytree(AP,q,ignore=shutil.ignore_patterns('tests','f','s','m','o','.git'))
    if aendern:aendern(q+'/')
    subprocess.run(['node',q+'/bau.mjs',T+n,'web'],check=True,stdout=subprocess.DEVNULL);return T+n+'/'
def b_anders(q):
    s=open(q+'app.js').read();open(q+'app.js','w').write(s+'\nwindow.FASSUNG="B";\n')
A=bau('A');B=bau('B',b_anders)
vers=lambda d:re.search(r'data-v="(\w+)"',open(d+'index.html').read())[1]
VA,VB=vers(A),vers(B)
# ---------- Server mit Launen: Netz weg, langsam, einzelne Dateien fehlen, hängen oder sind falsch
class N:frist=600;wurzel=[];aus=False;lang=0;weg=None;haengt=None;falsch=None;log=[]
class H(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a):pass
    def do_GET(s):
        p=s.path.split('?')[0]
        if N.aus or N.weg and re.search(N.weg,s.path):s.close_connection=True;s.connection.close();return
        if N.haengt and re.search(N.haengt,s.path):
            for _ in range(200):
                if not N.haengt:break
                time.sleep(.1)
        if N.lang:time.sleep(N.lang)
        N.log.append(s.path);q=p.replace('/athletes-place/','',1) or 'index.html'
        for w in N.wurzel:
            if os.path.isfile(w+q):
                b=open(w+q,'rb').read()
                if N.falsch and re.search(N.falsch,s.path):b=open(A+q,'rb').read()
                try:
                    s.send_response(200);s.send_header('Content-Type',mimetypes.guess_type(q)[0] or 'application/octet-stream');s.send_header('Content-Length',str(len(b)));s.send_header('Cache-Control',f'max-age={N.frist}');s.end_headers();s.wfile.write(b)
                except OSError:pass
                return
        s.send_response(404);s.send_header('Content-Length','0');s.end_headers()
ThreadingHTTPServer.handle_error=lambda *a:None
P=frei();srv=ThreadingHTTPServer(('127.0.0.1',P),H);srv.daemon_threads=True;threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{P}/athletes-place/'
def netz(w,**k):
    N.wurzel=w;N.frist=600;N.aus=False;N.lang=0;N.weg=N.haengt=N.falsch=None
    for a in k:setattr(N,a,k[a])
# Schreibt mit, ob die Startseite schon vor dem Programm stand, und tippt auf Wunsch davor
SPUR="""(()=>{window.__s={vor:0,schub:0};new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__s.schub+=e.value}).observe({type:'layout-shift',buffered:true});
new MutationObserver((_,o)=>{const h=document.querySelector('main .hero0');if(!h||__s.hero)return;__s.hero=h;__s.vor=!!(window.ap0&&!ap0.bereit);__s.bild=!!h.querySelector('.gr img');__s.t=performance.now();
if(__s.vor)for(const q of (window.__tippe||[]))document.querySelector(q)?.click()}).observe(document,{childList:true,subtree:true})})()"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']);er=[]
    def ctx(daten=True,w=390):
        c=b.new_context(viewport={'width':w,'height':844},locale='de-DE',has_touch=True,device_scale_factor=2);c.set_default_timeout(20000)
        if daten:
            import json
            c.add_init_script("if(!localStorage.getItem('ap-data')&&!localStorage.getItem('leer'))localStorage.setItem('ap-data',"+json.dumps(json.dumps(pp.data()))+")")
        return c
    def auf(c,tippe=None,u=''):
        g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:200]));g.add_init_script('window.__tippe='+repr(tippe or [])+';'+SPUR);g.goto(U+u,wait_until='commit');return g
    def lebt(g,ms=15000):
        try:return lebt0(g,ms)
        except Exception:
            print('STEHT',fass(g),g.url,g.evaluate("JSON.stringify([document.readyState,document.querySelector('main')?.innerText.slice(0,80),typeof Sofort,window.ap0?.bereit,window.ap0?.rettet,performance.getEntriesByType('resource').map(r=>[r.name.slice(-28),r.responseEnd|0]).slice(0,6)])"),er[-2:],N.log[-4:],flush=True);raise
    lebt0=lambda g,ms:g.wait_for_function("()=>{try{return !startL&&!!document.querySelector('main button')}catch(e){return false}}",timeout=ms)
    def bis(g,f,arg=None,ms=25000):
        t=time.time()+ms/1000
        while time.time()<t:
            try:
                if g.evaluate(f,arg):return True
            except Exception:pass
            g.wait_for_timeout(200)
        raise Exception('kam nicht: '+f[:90]+str(g.evaluate("caches.keys()")))
    def steht(g,v):bis(g,"async v=>navigator.serviceWorker.controller?.state=='activated'&&await caches.match('./',{cacheName:'ap-v-'+v})&&(await caches.keys()).filter(k=>k.startsWith('ap-v-')||k=='ap-p').length==1",v)
    fass=lambda g:g.evaluate("document.documentElement.dataset.v")
    def wart(g,f,ms=15000):
        try:g.wait_for_function(f,timeout=ms);return True
        except Exception:return False
    alt_zeit="caches.keys().then(l=>Promise.all(l.map(async n=>{const c=await caches.open(n);for(const k of await c.keys())if(k.url.endsWith('_zeit'))await c.delete(k)})))"
    bilder="Promise.all([...document.querySelectorAll('.hero0 img,.dsts img')].map(i=>(i.loading='eager',i.decode().then(()=>1,()=>0)))).then(l=>l.length&&l.every(Boolean))"
    teil=sys.argv[1:]
    def los(n):return not teil or n in teil
    if los('offline'):
        netz([A,AP]);c=ctx(False);g=auf(c);lebt(g);steht(g,VA);g.wait_for_timeout(800);N.aus=True;g.close();g=auf(c);lebt(g);ok('Erster Besuch, danach ohne Netz',g.evaluate("view")=='onb')
        ok('Bild der ersten Seite da',g.evaluate("new Promise(r=>setTimeout(r,500)).then(()=>{const i=document.querySelector('.hero img');return !!i&&i.naturalWidth>0})"));ok('Schriften da',g.evaluate("document.fonts.load('20px Anton').then(f=>f.length>0)"));c.close()
    if los('sofort'):
        netz([A,AP]);c=ctx();g=auf(c);lebt(g);steht(g,VA);ok('Abbild gespeichert',wart(g,"()=>!!localStorage.getItem('ap-sb')",9000),g.evaluate("view"));g.evaluate("scrollTo(0,3000)");g.wait_for_timeout(1200);g.close()
        N.aus=True;g=auf(c);lebt(g);s=g.evaluate("({...__s,fest:__s.hero.isConnected,hero:0})");ok('Startseite steht vor dem Programm, mit Foto',s['vor'] and s['bild'],s);ok('Kein Austausch der Bühne, kein Springen',s['fest'] and s['schub']<.02,s);ok('Bilder ohne Netz',g.evaluate(bilder));g.screenshot(path=BILD+'st_warm.png')
        LN="$('main').innerHTML.replace(/ (fetchpriority=.high.|loading=.lazy.|decoding=.async.)/g,'').replace(/;background:url\\([^)]*\\)[^\"]*/g,'').length";h1=g.evaluate(LN);g.evaluate("same()");h2=g.evaluate(LN);ok('Gleicher Inhalt wie frisch gezeichnet',abs(h1-h2)<900,(h1,h2));g.close()
        g=auf(c,['nav [data-go=plan]','nav [data-go=plan]']);lebt(g);ok('Tipper auf Plan nachgeholt',wart(g,"()=>view=='plan'",3000),g.evaluate("view"));g.close()
        g=auf(c,['nav .plus','nav .plus']);lebt(g);ok('Doppelter Tipper auf Plus zählt einmal',wart(g,"()=>sheet?.k=='add'",3000));g.close()
        for n,js in(('anderer Tag',"o.d='2020-01-01'"),('andere Fassung',"o.v='x'"),('anderes Konto',"o.k='x'"),('andere Breite',"o.w=10"),('offenes Training',"localStorage.setItem('ap-log',JSON.stringify({id:'x',type:'gym',title:'T',date:today(),ex:[],t0:Date.now()}))"),('geänderte Daten',"localStorage.setItem('ap-data',localStorage.getItem('ap-data').replace('Alex','Alea'))"),('kaputt',"o.h=5;o.g=null")):
            g=auf(c);lebt(g);wart(g,"()=>!!localStorage.getItem('ap-sb')",9000);g.add_init_script("0");g.evaluate("()=>{addEventListener('pagehide',e=>e.stopImmediatePropagation(),true)}");u="(()=>{const o=JSON.parse(localStorage.getItem('ap-sb'));"+js+";const x=JSON.stringify(o);addEventListener('visibilitychange',()=>0);const s=Storage.prototype.setItem;s.call(localStorage,'ap-sb',x);Storage.prototype.setItem=function(k,v){if(k!='ap-sb')s.call(this,k,v)}})()"
            g.evaluate(u);g.close();g=auf(c);lebt(g);v=g.evaluate("__s.vor");ok('Kein Abbild: '+n,(not v or n=='kaputt') and g.evaluate("L?view=='log':!!document.querySelector('.hero0')"),v);g.evaluate("localStorage.removeItem('ap-log');L=null");g.close()
        g=auf(c);lebt(g);wart(g,"()=>!!localStorage.getItem('ap-sb')",9000);g.evaluate("KT.raus0=(f=>()=>f())(KT.raus0);KT.merk({access_token:'t',refresh_token:'r',expires_in:9999,user:{id:'k1',email:'a@b'}});go('home')");g.wait_for_timeout(3500);a1=g.evaluate("JSON.parse(localStorage.getItem('ap-sb'))?.k");g.evaluate("KT.raus0();go('ich')");ok('Nach dem Abmelden ist das Abbild weg',a1=='k1' and g.evaluate("localStorage.getItem('ap-sb')") is None,a1);c.close()
    if los('wechsel'):
        netz([A,AP]);c=ctx();g=auf(c);lebt(g);steht(g,VA);upd="navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>0)";g.wait_for_timeout(1500)
        g.evaluate("openS('compose');L={id:'w1',date:today(),type:'gym',title:'Mein Training',ex:[],km:'',dur:'',t0:Date.now()};keep();go('log')");g.evaluate("$('main').insertAdjacentHTML('beforeend','<input id=\"tx\">')");g.fill('#tx','halb getippt');N.wurzel=[B,AP];g.evaluate(upd)
        ok('Offenes Training: nur ein Hinweis',wart(g,"()=>!!document.querySelector('#neuv')",15000) and fass(g)==VA and g.input_value('#tx')=='halb getippt',g.evaluate("(async()=>JSON.stringify([(await navigator.serviceWorker.getRegistration()).active?.state,(await caches.keys()),L?.title,view,sheet,!!kM,!!trk.R,document.hidden]))()"));g.screenshot(path=BILD+'st_hinweis.png');ok('Alte Fassung läuft weiter',g.evaluate("view")=='log' and g.evaluate("L.title")=='Mein Training')
        g.evaluate("$('tx').remove();document.activeElement.blur?.();L=null;keep();go('plan');scrollTo(0,300)");ok('In Ruhe still gewechselt',wart(g,"()=>window.FASSUNG=='B'",25000) and fass(g)==VB);lebt(g);ok('Gleiche Stelle',g.evaluate("view")=='plan' and wart(g,"()=>scrollY>200",3000),g.evaluate("[view,scrollY]"));steht(g,VB);ok('Alte Fassung gelöscht',True);c.close()
        # Kaltstart nach einer Veröffentlichung
        netz([A,AP]);c=ctx();g=auf(c);lebt(g);steht(g,VA);g.wait_for_timeout(3000);g.evaluate(alt_zeit);g.close();N.wurzel=[B,AP];g=auf(c);lebt(g);ok('Nächster Start zeigt gleich die neue Fassung',fass(g)==VB and g.evaluate("window.FASSUNG")=='B',[fass(g),VA,VB,N.log[-5:]]);steht(g,VB);c.close()
        netz([A,AP]);c=ctx();g=auf(c);lebt(g);steht(g,VA);g.evaluate(alt_zeit);g.close();g=auf(c);lebt(g);g.wait_for_timeout(500);g.close();N.wurzel=[B,AP];g=auf(c);ok('Gerade erst geprüft: startet sofort, wechselt dann von selbst',wart(g,"()=>window.FASSUNG=='B'",20000));c.close()
    if los('halb'):
        for n,k in(('fehlt',dict(weg=r'ap\.js')),('hängt',dict(haengt=r'ap\.js'))):
            netz([A,AP]);c=ctx();g=auf(c);lebt(g);steht(g,VA);g.evaluate(alt_zeit);g.close();netz([B,AP],**k);g=auf(c);lebt(g,20000);ok('Neue Seite da, Programm '+n+': gespeicherte Fassung startet',fass(g)==VA and '?' not in g.url,fass(g)+g.url);g.wait_for_timeout(500);ok('  nur vollständige Fassung im Speicher',g.evaluate("caches.keys().then(async l=>{for(const n of l)if(n.startsWith('ap-v-')&&await caches.match('./',{cacheName:n})&&(await(await caches.open(n)).keys()).filter(k=>k.url.includes('ap.js')).length!=1)return n;return ''})")=='');N.haengt=None;c.close()
        netz([A,AP]);c=ctx();g=auf(c);lebt(g);steht(g,VA);netz([B,AP],falsch=r'ap\.js');g.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>0,()=>0)");g.wait_for_timeout(2500);N.aus=True;g.close();g=auf(c);lebt(g);ok('Falscher Inhalt unter neuer Adresse wird nicht übernommen',fass(g)==VA);c.close()
        netz([A,AP]);c=ctx();g=auf(c);lebt(g);steht(g,VA);g.evaluate(alt_zeit);g.close();N.lang=6;t=time.time();g=auf(c);lebt(g);t=time.time()-t;ok(f'Zähes Netz: Start nach {t:.1f} s',t<5 and fass(g)==VA);c.close()
        netz([A,AP],weg=r'ap\.js');c=ctx();g=auf(c);ok('Erster Besuch ohne Programm: klare Meldung',wart(g,"()=>/Keine Verbindung/.test(document.querySelector('main').textContent)",8000));N.weg=None;g.click('main button');lebt(g);ok('  noch einmal versuchen klappt',fass(g)==VA);c.close()
    if los('alt') and os.path.isfile(ALT+'index.html') and 'data-v=' not in open(ALT+'index.html').read():
        lebtA=lambda g:g.wait_for_function("()=>{try{return !!document.querySelector('main button')}catch(e){return false}}",timeout=40000)
        def start(frist=0):
            netz([ALT],frist=frist);c=ctx();g=auf(c);lebtA(g);bis(g,"async()=>navigator.serviceWorker.controller&&(await(await caches.open('ap-p')).keys()).length>38");g.evaluate("S.nick='Bleibt';saveS()");g.close();return c
        gut=lambda g:g.evaluate("S.nick")=='Bleibt' and g.evaluate("W.length")>20
        c=start(600);netz([A,ALT]);g=auf(c);lebtA(g);ok('Bisherige Seite, innerhalb von zehn Minuten',gut(g));g.wait_for_timeout(5000);g.close();g=auf(c);lebt(g);ok('  nächster Start: neue',fass(g)==VA and gut(g));c.close()
        c=start();netz([A,ALT]);g=auf(c);lebt(g);ok('Bisherige Seite → neu, mit Netz',fass(g)==VA and gut(g));steht(g,VA);ok('  alter Speicher weg',True);N.aus=True;g.close();g=auf(c);lebt(g);ok('  danach ohne Netz',fass(g)==VA and gut(g));c.close()
        c=start();netz([A,ALT],aus=True);g=auf(c);lebtA(g);ok('Bisherige Seite → ohne Netz: alte läuft',fass(g) is None and gut(g));N.aus=False;g.wait_for_timeout(1000);g.close();g=auf(c);lebtA(g);g.wait_for_timeout(4000);g.close();g=auf(c);lebt(g);ok('  wieder Netz: spätestens der zweite Start ist neu',fass(g)==VA and gut(g));c.close()
        c=start();netz([A,ALT],lang=4.6);g=auf(c);lebtA(g);ok('Bisherige Seite → sehr langsam: läuft',gut(g),fass(g));N.lang=0;g.wait_for_timeout(6000);g.close();g=auf(c);lebt(g);ok('  nächster Start: neue',fass(g)==VA and gut(g));c.close()
        c=start();netz([A,ALT],weg=r'ap\.js|sw\.js');g=auf(c);lebtA(g);ok('Bisherige Seite → Netz bricht mittendrin ab: altes Programm springt ein',gut(g) and g.evaluate("typeof Sofort")=='undefined');g.screenshot(path=BILD+'st_rettung.png');N.aus=True;g.close();g=auf(c);lebtA(g);ok('  auch danach ohne Netz',gut(g));netz([A,ALT]);g.close();g=auf(c);lebt(g);ok('  wieder Netz: neue',fass(g)==VA and gut(g));c.close()
    er=[e for e in er if 'Fassungen gemischt' not in e];print('JS-Fehler',er[:6]);print('Fehler',F+len(er));b.close()
shutil.rmtree(T,ignore_errors=True);sys.exit(1 if F or er else 0)
