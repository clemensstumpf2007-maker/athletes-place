import subprocess,time,sys
from playwright.sync_api import sync_playwright
from ap import *
d,U0,PO=dateien()
import io
from PIL import Image
png=io.BytesIO();Image.new('RGB',(256,256),(225,225,225)).save(png,'PNG');png=png.getvalue()
try:
  with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},locale='de-DE',device_scale_factor=3,has_touch=True,geolocation={'latitude':50.049,'longitude':10.22,'accuracy':20},permissions=['geolocation']);g=c.new_page();er=[];n=[0]
    def h(r):
        u=r.request.url
        if '127.0.0.1' in u:return r.continue_()
        if 'geodaten' in u:n[0]+=1;return r.fulfill(body=png,content_type='image/png',headers={'access-control-allow-origin':'*'})
        r.abort()
    g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300]));g.route('**/*',h)
    g.goto(U0);g.wait_for_timeout(1500);ev=g.evaluate
    ev("S.start=today();0");cd=c.new_cdp_session(g);cd.send('Emulation.setCPUThrottlingRate',{'rate':5})
    t=time.time();ev("A.com({dataset:{v:'karte'}})");g.wait_for_timeout(2500);s=lambda k:g.screenshot(path=BILD+f'k_{k}.png');s(1);print('Kacheln',n[0],ev("[kMe&&kMe.p.join(),K.z,kLive.osm.size]"))
    M="""async z=>{K.z=z;kGo();await new Promise(r=>setTimeout(r,1500));const T=[];for(let i=0;i<30;i++){K.x+=3*kres();const t=performance.now();kDraw();T.push(performance.now()-t)}T.sort((a,b)=>a-b);const u=performance.now();kListe();return[z,'Mitte '+T[15].toFixed(1)+' ms','max '+T[29].toFixed(1),'Liste '+(performance.now()-u).toFixed(0),kLive.osm.size,kHit.length]}"""
    for z in(4.5,6,7.5,9,10.2,10.8,12.4,15):print(ev(M,z));s('z'+str(z))
    ev("K.x=kX(2.35);K.y=kY(48.86);0")
    for z in(10.7,12.5):print('Paris',ev(M,z))
    s('paris')
    # Dorf antippen
    ev("K.x=kX(10.3);K.y=kY(49.95);K.z=9.4;kGo()");g.wait_for_timeout(1200);s('dorf');q=ev("(()=>{const h=kHit.filter(h=>h.st&&h.b>120&&h.b<330&&h.a>60&&h.a<300).sort((a,b)=>a.st[3]-b.st[3])[0];return[h.a,h.b,h.st]})()");bx=g.locator('.kw').bounding_box();g.locator('#km').scroll_into_view_if_needed();bx=g.locator('.kw').bounding_box();g.mouse.click(bx['x']+q[0],bx['y']+q[1]);g.wait_for_timeout(1800);print('Tipp',q[2],ev("[K.z.toFixed(1),kLa(K.y).toFixed(3),kLive.osm.size]"));s('dorf2')
    for x in('Cala Ratjada','Neustadt'):
        t=time.time();g.fill('#ks-o',x);g.click('#ksf button');g.wait_for_timeout(1500);print(x,ev("[K.z.toFixed(1),kLa(K.y).toFixed(2),kLive.osm.size,document.querySelectorAll('[data-act=kwahl]').length]"))
    s('such');h1=ev("kHit.find(h=>h.l?.length>3)&&1");print('Gruppe',h1)
    ev("(()=>{const o=orte().find(o=>o.r);openS('ort',{id:o.id})})()");g.wait_for_timeout(400);print('Blatt',ev("$('sh').innerText.slice(0,120)"));ev("closeS();A.kloc()");g.wait_for_timeout(1200);print('Standort',ev("[K.z,kLa(K.y).toFixed(3)]"))
    ev("A.free({dataset:{v:'Laufen'}})");g.wait_for_timeout(900);s('tr');g.click('[data-t=tasche]');g.wait_for_timeout(1300);s('ta');print('Tasche',ev("!!$('tasch')"));g.mouse.move(200,400);g.mouse.down();g.wait_for_timeout(400);g.mouse.up();print('kurz',ev("!!$('tasch')"));g.mouse.down();g.wait_for_timeout(1800);g.mouse.up();print('lang',ev("!!$('tasch')"));print(er);c.close()
    # gesperrt, iPhone
    c=b.new_context(viewport={'width':320,'height':700},user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Safari/604.1');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.route('**/*',h);g.add_init_script("Object.defineProperty(navigator,'geolocation',{value:{watchPosition(a,e){setTimeout(()=>e({code:1}),50);return 1},clearWatch(){},getCurrentPosition(a,e){setTimeout(()=>e({code:1}),50)}}})");g.goto(U0);g.wait_for_timeout(1200);g.evaluate("S.start=today();A.com({dataset:{v:'karte'}})");g.wait_for_timeout(900);g.click('#kno');g.wait_for_timeout(300);g.click('[data-act=gpsan]');g.wait_for_timeout(500);g.screenshot(path=BILD+'k_no.png');print(g.evaluate("[$('gp-r').textContent,$('sheet').scrollWidth]"),er);b.close()
finally:d.terminate()
