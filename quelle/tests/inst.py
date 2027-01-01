# Läuft erst mit den Einzeldateien, dann noch einmal mit der gebauten Fassung
import subprocess,time,json,os,sys,tempfile
from playwright.sync_api import sync_playwright
from ap import *
d,U,PO=dateien()
IP='Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
CR='Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
try:
 with sync_playwright() as p:
  b=p.chromium.launch();er=[]
  def neu(ua,w=390,al=False):
    c=b.new_context(viewport={'width':w,'height':844},locale='de-DE',user_agent=ua,has_touch=True,device_scale_factor=2);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:200]))
    if al:g.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})")
    g.goto(U);g.wait_for_timeout(1500);return c,g
  def ueber(g):return g.evaluate("document.documentElement.scrollWidth-innerWidth")
  c,g=neu(IP);g.screenshot(path=BILD+'i1.png');g.wait_for_selector('link[rel=apple-touch-startup-image]',state='attached',timeout=12000);print('Startbild',g.evaluate("document.querySelector('link[rel=apple-touch-startup-image]')?.href.length"),ueber(g))
  g.click('[data-sh=app]');g.wait_for_timeout(500);g.screenshot(path=BILD+'i2.png');c.close()
  c,g=neu(IP,320);g.evaluate("S.start=today();S.onb=1;W=[1,2,3].map(i=>({id:'t'+i,date:today(),at:i,type:'run',sport:'Laufen',title:'Lauf',km:5,sec:1500,ex:[]}));rev++;go('home')");g.wait_for_timeout(500);print('home',ueber(g));g.locator('.apk').scroll_into_view_if_needed();g.screenshot(path=BILD+'i3.png');g.click('.apk [data-sh=app]');g.wait_for_timeout(400);print('sheet',g.evaluate("[$('sheet').scrollWidth,$('sheet').clientWidth]"));g.screenshot(path=BILD+'i4.png');g.evaluate("closeS()");g.click('[data-act=appweg]');g.wait_for_timeout(300);print('weg',g.locator('.apk').count());c.close()
  c,g=neu(IP,390,True);print('allein',g.evaluate("[document.documentElement.className,document.querySelector('meta[name=viewport]').content,document.querySelectorAll('.apk').length]"));g.click('[data-sh=einsp]');g.wait_for_timeout(300)
  json.dump({'app':'athletesplace','v':2,'date':'2026-12-29','S':{'goals':[],'nick':'Test','start':'2026-12-01','onb':1},'W':[{'id':'wabc1','date':'2026-12-20','title':'Lauf','km':5,'sec':1500,'ex':[]}],'C':[],'FD':[],'FT':[]},open(BILD+'b.json','w'))
  g.set_input_files('#fi-file',BILD+'b.json');g.wait_for_timeout(1000);g.screenshot(path=BILD+'i5.png');g.click('[data-act=impgo][data-v="1"]');g.wait_for_timeout(1500);print('Import',g.evaluate("[W.length,S.nick,view,sheet]"));g.reload();g.wait_for_timeout(1200);print('nach Neustart',g.evaluate("[W.length,S.nick,view]"));c.close()
  c,g=neu('Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 300');g.click('[data-sh=app]');g.wait_for_timeout(300);print('innen',g.evaluate("$('sh').innerText.slice(0,260)"));c.close()
  c,g=neu(CR);g.evaluate("(()=>{const e=new Event('beforeinstallprompt',{cancelable:true});e.prompt=async()=>{window.P=1};e.userChoice=Promise.resolve({outcome:'accepted'});dispatchEvent(e)})()");g.click('[data-sh=app]');g.click('[data-act=appja]');g.wait_for_timeout(300);print('Android',g.evaluate("[window.P,sheet]"))
  cd=c.new_cdp_session(g);print('Manifest',cd.send('Page.getAppManifest')['errors'],cd.send('Page.getInstallabilityErrors'))
  g.evaluate("S.start=today();saveS()");g.wait_for_timeout(2500);print('SW',g.evaluate("caches.keys().then(l=>caches.open(l.find(k=>k.startsWith('ap-v-')))).then(c=>c.keys()).then(k=>k.length)"))
  d.terminate();time.sleep(.5);g.goto(U);g.wait_for_timeout(1500);print('ohne Netz',g.evaluate("[view,document.querySelectorAll('button').length,V.home().length]"));g.screenshot(path=BILD+'i6.png')
  g.goto(U+'?auf=karte');g.wait_for_timeout(1500);print('Kurzbefehl',g.evaluate("[view,ext.com,location.search]"));g.goto(U+'?auf=gps');g.wait_for_timeout(1500);print(g.evaluate("sheet&&sheet.k"));print(er);b.close()
finally:d.terminate()
if not os.environ.get('AP'):
    z=tempfile.mkdtemp(prefix='inst-');subprocess.run(['node',AP+'bau.mjs',z,'web'],check=True)
    for o in 'fsmo':os.symlink(AP+o,z+'/'+o)
    subprocess.run([sys.executable,__file__],env={**os.environ,'AP':z},check=True)
