# Misst Ladezeit und Rechenzeit wie auf einem mittleren Handy (CPU 4x langsamer, 4G mit 150 ms Laufzeit)
import sys,json,subprocess,time,os,statistics as st;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H)
from ap import AP,frei
from playwright.sync_api import sync_playwright
import daten
root=sys.argv[1] if len(sys.argv)>1 else AP;port=frei()
srv=subprocess.Popen(['node',H+'/server.mjs',root,str(port)],stdout=subprocess.DEVNULL);time.sleep(.8);U=f'https://localhost:{port}/athletes-place/'
OBS="""()=>{window.__l=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__l.push(e.duration))).observe({type:'longtask',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});
const t=setInterval(()=>{const n=document.getElementById('nav');const m=document.querySelector('main');if(m&&!/werden geladen/.test(m.textContent)&&m.querySelector('button')){window.__da??=performance.now();try{if(startL)return}catch(e){if(window.ap0)return}window.__auf=performance.now();clearInterval(t)}},10)}"""
def neu(b,d,sw='block'):
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,locale='de-DE',has_touch=True,ignore_https_errors=True,service_workers=sw);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
    g.route('**/*',lambda r:r.continue_() if 'localhost' in r.request.url else r.abort());g.goto(U);g.evaluate("d=>localStorage.setItem('ap-data',JSON.stringify(d))",d);g.goto('about:blank');return c,g,er
def drossel(c,g,netz=True,cpu=4):
    s=c.new_cdp_session(g);s.send('Network.enable');s.send('Network.clearBrowserCache')
    if netz:s.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':1.6e6/8*1.5,'uploadThroughput':750e3/8})
    s.send('Emulation.setCPUThrottlingRate',{'rate':cpu});return s
out={}
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--ignore-certificate-errors'])
    for name,d in(('neu',None),('viel',daten.schwer())) if os.environ.get('NUR')!='warm' else ():
        rs=[]
        for i in range(3):
            c,g,er=neu(b,d) if d else (lambda x:(x[0],x[1],x[2]))(neu(b,None))
            if not d:
                g.goto(U);g.evaluate("localStorage.clear()");g.goto('about:blank')
            g.add_init_script('('+OBS+')()');by=[0,0];s=drossel(c,g);s.on('Network.loadingFinished',lambda e:(by.__setitem__(0,by[0]+e['encodedDataLength']),by.__setitem__(1,by[1]+1)))
            g.goto(U,wait_until='commit');
            try:g.wait_for_function('window.__auf>0',timeout=40000)
            except Exception as e:print('nicht bereit',str(e)[:100])
            g.wait_for_timeout(1500);r=g.evaluate("()=>({fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,lcp:window.__lcp,bereit:window.__auf,block:__l.reduce((a,x)=>a+Math.max(0,x-50),0),lang:Math.max(0,...__l)})");r['kB']=by[0]/1e3;r['anfr']=by[1];rs.append(r)
            if er:print(name,'FEHLER',er[:3])
            c.close()
        out[name]={k:round(st.median([x[k] or 0 for x in rs])) for k in rs[0]};print(name,out[name],flush=True)
    # Zweiter Start: alles liegt schon auf dem Gerät. da = Startseite zu sehen, bereit = Programm läuft
    for name,d in(('warm',__import__('pp').data()),('warmviel',daten.schwer())):
        rs=[]
        for i in range(3):
            c,g,er=neu(b,d,'allow');g.goto(U)
            for _ in range(60):
                g.wait_for_timeout(300)
                if g.evaluate("(async()=>navigator.serviceWorker.controller?.state=='activated'&&(!window.ap0||!!localStorage.getItem('ap-sb')))()"):break
            g.wait_for_timeout(1500);g.close();g=c.new_page();g.add_init_script('('+OBS+')()');s=drossel(c,g);g.goto(U,wait_until='commit');g.wait_for_function('window.__auf>0',timeout=40000);g.wait_for_timeout(800)
            rs.append(g.evaluate("()=>({fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,da:__da,bereit:__auf,lang:Math.max(0,...__l)})"));c.close()
        out[name]={k:round(st.median([x[k] or 0 for x in rs])) for k in rs[0]};print(name,out[name],flush=True)
    if os.environ.get('NUR') in('start','warm'):raise SystemExit
    # Rechenzeit je Ansicht mit viel Verlauf
    c,g,er=neu(b,daten.schwer());g.goto(U);g.wait_for_timeout(2500);s=drossel(c,g,netz=False)
    V=['home','plan','plaene','split','tagesform','jahr','zeiten','ich','profil','statistik','technik','koerper','uebungen','essen','community','plaetze','kaufen']
    r=g.evaluate("""async V=>{const o={};for(const v of V){const t=[];for(let i=0;i<5;i++){go('ich'==v?'home':'ich');await new Promise(r=>setTimeout(r,30));if(i==0&&typeof bump=='function')bump();const a=performance.now();go(v);document.body.offsetHeight;t.push(performance.now()-a);await new Promise(r=>setTimeout(r,60))}o[v]=[Math.round(t[0]),Math.round(t.slice(1).sort((a,b)=>a-b)[1]),document.querySelectorAll('*').length]}return o}""",V)
    out['ansicht']=r
    for v in r:print(f'{v:12} erstes Mal nach Änderung {r[v][0]:6} ms, danach {r[v][1]:5} ms, Elemente {r[v][2]}')
    print('Heap MB',g.evaluate("Math.round(performance.memory.usedJSHeapSize/1e6)"),er[:3])
    t=g.evaluate("()=>{const a=performance.now();for(let i=0;i<5;i++)saveS();return (performance.now()-a)/5}");print('saveS ms',round(t,1));out['saveS']=t
    c.close();b.close()
finally:srv.terminate()
json.dump(out,open(sys.argv[2] if len(sys.argv)>2 else '/tmp/tempo.json','w'))
