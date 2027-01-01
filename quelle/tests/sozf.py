# Gemeinsames für soz_fehler.py: Testserver, Fenster und Anmelden
from ap import *
import srv
from playwright.sync_api import sync_playwright
U=f'http://127.0.0.1:{srv.PORT}/athletes-place/';er=[]
F=[0]
def ok(t,c,x=''):
    if not c:F[0]+=1
    print('ok ' if c else 'FEHLER',t,'' if c else x,flush=True)
def auf(b,u=U,w=390,c=None,start=True):
    c=c or b.new_context(viewport={'width':w,'height':844},locale='de-DE',has_touch=True,device_scale_factor=2,service_workers='block');g=c.new_page();g.set_default_timeout(8000);g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:400]))
    g.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url or r.request.url.startswith(('blob','data')) else r.abort())
    g.goto(u);g.wait_for_function("mode!='wait'");g.wait_for_timeout(500)
    if start:g.evaluate("S.start=today();S.onb=1;saveS();closeS();go('home')")
    return g
def warte(g,f,ms=12000):
    try:g.wait_for_function(f,timeout=ms);return True
    except Exception:return False
sh=lambda g:g.evaluate("$('sh').innerText")
def form(g,h,pw='geheim1234'):
    g.evaluate("openS('konto')");g.fill('#kt-h',h);g.fill('#kt-m',h+'@test.de');g.fill('#kt-p',pw);g.check('#kt-a');g.check('#kt-r');g.click('#kt-go')
def konto(b,h,w=390):
    g=auf(b,w=w);form(g,h);warte(g,"KT.on&&KT.fest");return g
def rein(g,h,pw='geheim1234'):
    g.evaluate("openS('konto',{v:'an'})");g.fill('#kt-m',h+'@test.de');g.fill('#kt-p',pw);g.click('#kt-go')
