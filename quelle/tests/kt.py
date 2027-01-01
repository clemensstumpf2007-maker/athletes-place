# Helfer für die Kartentests: echter Fingerdruck, Kartendienst auf diesem Rechner, einstellbarer Standort
import io,json,os,random,ssl,subprocess,sys,tempfile,time,urllib.request
from ap import *
from playwright.sync_api import sync_playwright
import pp
def bilder():
    """Kacheln, die der echten grauen Karte ähneln: aus den mitgelieferten Bildern zurück ins Helle gerechnet"""
    from PIL import Image,ImageOps
    d=tempfile.mkdtemp(prefix='kach-');random.seed(3);n=0
    for x in('sw11','sw10','sw01','wu11','rg11','rg21'):
        a=ImageOps.invert(Image.open(AP+f'm/{x}.webp').convert('RGB'));g=ImageOps.grayscale(a);a=Image.blend(a,Image.merge('RGB',(g,g,g)),.6)
        for i in range(6):
            l,o=random.randrange(0,1390-256),random.randrange(0,860-256);a.crop((l,o,l+256,o+256)).quantize(128).save(f'{d}/{n:02}.png');n+=1
    return d
class Dienst:
    def __init__(s,lat=120):
        s.port=frei();s.p=subprocess.Popen(['node',os.path.dirname(os.path.abspath(__file__))+'/kacheln.mjs',bilder(),str(s.port),str(lat)],stdout=subprocess.PIPE,text=True);s.p.stdout.readline()
        s.d,s.U,s.dp=dateien()
    def stand(s,q=''):
        c=ssl.create_default_context(cafile='/tmp/ap-c.pem');o=urllib.request.build_opener(urllib.request.ProxyHandler({}),urllib.request.HTTPSHandler(context=c));return json.loads(o.open(f'https://localhost:{s.port}/stand?{q}').read())
    def zu(s):s.p.terminate();s.d.terminate()
    def browser(s,p,**k):
        # Der Kartendienst liegt hier auf demselben Rechner, deshalb ohne Umweg
        return p.chromium.launch(args=[f'--host-resolver-rules=MAP sgx.geodatenzentrum.de:443 127.0.0.1:{s.port}'],env={**os.environ,'no_proxy':'sgx.geodatenzentrum.de,127.0.0.1,localhost','NO_PROXY':'sgx.geodatenzentrum.de,127.0.0.1,localhost'},**k)
    def seite(s,b,w=390,h=844,dpr=3,geo=(50.049,10.22,20),d=None,cpu=1,init='',**k):
        c=b.new_context(viewport={'width':w,'height':h},locale='de-DE',device_scale_factor=dpr,has_touch=True,is_mobile=True,service_workers='block',ignore_https_errors=True,**(dict(geolocation={'latitude':geo[0],'longitude':geo[1],'accuracy':geo[2]},permissions=['geolocation']) if geo else {}),**k)
        g=c.new_page();g.set_default_timeout(15000);er=[];g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300]))
        c.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url or 'geodatenzentrum' in r.request.url else r.abort())
        if init:g.add_init_script(init)
        g.goto(s.U);g.evaluate("d=>{localStorage.setItem('ap-data',JSON.stringify(d))}",d or pp.data());g.goto('about:blank');g.goto(s.U);g.wait_for_function("typeof boot=='function'&&mode!='wait'");g.wait_for_timeout(600)
        x=c.new_cdp_session(g)
        if cpu>1:x.send('Emulation.setCPUThrottlingRate',{'rate':cpu})
        return c,g,x,er
class Finger:
    """Berührungen wie auf dem Handy, 120 mal in der Sekunde"""
    def __init__(s,x):s.x=x
    def ev(s,t,p):s.x.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':a,'y':b,'id':i,'radiusX':8,'radiusY':8,'force':1} for i,(a,b) in enumerate(p)]})
    def zieh(s,a,b,ms=400,halt=0):
        n=max(2,int(ms/12));s.ev('touchStart',[a]);t=time.time()
        for i in range(1,n+1):
            f=i/n;s.ev('touchMove',[(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)]);z=t+i*ms/n/1000-time.time()
            if z>0:time.sleep(z)
        if halt:time.sleep(halt/1000)
        s.ev('touchEnd',[])
    def zwei(s,m,r0,r1,ms=500,m1=None):
        n=max(2,int(ms/12));m1=m1 or m;P=lambda f:[(m[0]+(m1[0]-m[0])*f+q*(r0+(r1-r0)*f),m[1]+(m1[1]-m[1])*f+q*.3*(r0+(r1-r0)*f)) for q in(-1,1)]
        s.ev('touchStart',P(0));t=time.time()
        for i in range(1,n+1):
            s.ev('touchMove',P(i/n));z=t+i*ms/n/1000-time.time()
            if z>0:time.sleep(z)
        s.ev('touchEnd',[])
    def tipp(s,a):s.ev('touchStart',[a]);time.sleep(.04);s.ev('touchEnd',[])
    def doppelt(s,a):s.tipp(a);time.sleep(.08);s.tipp(a)
