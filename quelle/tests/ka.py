from pp import *
import os
R=AP
def run(p,w=390,own=True,extra=''):
    b=p.chromium.launch();c=b.new_context(viewport={'width':w,'height':844},locale='de-DE',has_touch=True,device_scale_factor=2,permissions=[]);g=c.new_page();g.set_default_timeout(5000);er=[]
    g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300]))
    def h(r):
        q=r.request.url.split('ap.test/')[1].split('?')[0].split('#')[0] or 'index.html'
        if q.startswith('_blob/'):return r.fulfill(path=R+'f/mtb.webp')
        r.fulfill(path=R+q) if os.path.exists(R+q) else r.abort()
    g.route('**/*',lambda r:h(r) if 'ap.test' in r.request.url else r.abort())
    g.goto('http://ap.test/index.html');g.evaluate("d=>localStorage.setItem('ap-data',JSON.stringify(d))",data());g.reload();g.wait_for_timeout(1300)
    if own:g.evaluate("U=OWN;render()")
    return b,g,er
if __name__=='__main__':
  with sync_playwright() as p:
    b,g,er=run(p);ev=g.evaluate
    def s(k,f=False):g.wait_for_timeout(700);g.screenshot(path=BILD+'c_{k}.png',full_page=f)
    g.wait_for_timeout(500);s('home',True);ev("A.com({dataset:{v:'karte'}})");g.wait_for_timeout(900);s('k1');s('k1f',True)
    g.locator('#km').scroll_into_view_if_needed();bx=g.locator('.kw').bounding_box()
    ev("A.kreg({dataset:{v:'wue'}})");s('k2');ev("K.z=15.4;Object.assign(K,{x:kX(10.2377),y:kY(50.060)});kGo()");s('k3')
    ev("A.kreg({dataset:{v:'eu'}})");s('k4');ev("A.kreg({dataset:{v:'vol'}})");g.wait_for_timeout(400)
    # Tippen auf einen Punkt
    pt=ev("(()=>{const h=kHit.find(h=>h.l&&h.l.length==1&&h.a>40&&h.a<330&&h.b>90&&h.b<450);return[h.a,h.b,h.l[0].n]})()");print(pt);bx=g.locator('.kw').bounding_box();g.mouse.click(bx['x']+pt[0],bx['y']+pt[1]);g.wait_for_timeout(500);print('Blatt',ev("sheet?.k+' '+$('sh').querySelector('h2').textContent"));s('k5')
    ev("window.UP=0;assets={upload:async f=>({id:'b'+(++UP)}),delete:async()=>{}}");g.set_input_files('#k-f',[R+'f/zug3.webp',R+'f/mtb.webp']);g.wait_for_timeout(4000);print('Fotos',ev("fotos(sheet.d.id).length"),ev("$('msg').textContent"))
    g.click('#sh [data-sh=rate]');g.click('.star button:nth-child(4)');g.fill('#r-x','Sauber <b>top</b>');g.click('[data-act=rate]');g.wait_for_timeout(300)
    ev("openS('ort',{id:'silvana'})");s('k6');ev("$('sheet').scrollTop=600");s('k6b');g.click('[data-sh=ortb]');g.fill('#o-h0','9-20:30, 21:00 – 22 Uhr');g.click('[data-act=kosp]');g.wait_for_timeout(300);print('Zeit',ev("ort('silvana').h.split('|')[0]"))
    ev("closeS();A.kneuort()");s('k7');g.click('[data-act=korthier]');g.fill('#o-n','Calisthenics Park');g.select_option('#o-k','outdoor');s('k8');g.click('[data-act=kosp]');g.wait_for_timeout(400);print('neu',ev("orte().length+' '+$('sh').querySelector('h2').textContent"));ev("closeS()")
    ev("A.kzei()");bx=g.locator('.kw').bounding_box()
    for x,y in((80,200),(140,170),(220,190),(290,260),(200,330)):g.mouse.click(bx['x']+x,bx['y']+y);g.wait_for_timeout(330)
    s('k9');g.click('[data-act=kfertig]');g.fill('#r-name','Testrunde');g.click('[data-act=krsp]');g.wait_for_timeout(600);print('Route',ev("Object.values(COM.routes).map(r=>r.name+' '+r.km+' '+r.pts.length).join()"),ev("$('msg').textContent"));s('k10')
    ev("openS('route',{id:ext.route})");s('k11');ev("closeS();A.gps()");g.wait_for_timeout(600);print('GPS:',ev("trk.auf()+' '+$('t-m').textContent"));s('k12');ev("trk.F.weg({dataset:{s:1}});go('community')")
    # Verschieben, Zoom per Rad, Zoom per Fingern
    z0=ev("[K.x,K.z]");bx=g.locator('.kw').bounding_box();g.mouse.move(200,bx['y']+200);g.mouse.down();g.mouse.move(100,bx['y']+250,steps=5);g.mouse.up();g.mouse.wheel(0,-300);g.wait_for_timeout(400);print('bewegt',z0,ev("[K.x,K.z]"))
    # Altes Gym setzen
    ev("COM.gyms.yy={name:'Altes Gym',place:'Haßfurt',by:me()};same()");g.wait_for_timeout(300);g.click('[data-act=kset]');g.click('[data-act=korthier]');g.wait_for_timeout(300);print('Gym',ev("orte().some(o=>o.n=='Altes Gym')"))
    # Mehrere Trainings
    ev("go('home')");g.wait_for_timeout(300);print('mehr-Knopf',ev("!!document.querySelector('[data-sh=mehr]')"));ev("openS('mehr',{d:today()})");s('m1');ev("$('sheet').scrollTop=700");s('m2')
    n=ev("planned(today()).length");g.locator('#sh [data-act=zplan]').first.click();g.wait_for_timeout(300);print('geplant',n,ev("planned(today()).length"));ev("openS('ses',{k:planned(today()).find(s=>s.orig.includes('#z')).orig,d:today()})");s('m3');g.click('[data-act=zweg]');print('weg',ev("planned(today()).length"))
    ev("ext.za=0;go('zeiten')");g.locator('[data-act=day3]').first.click();g.wait_for_timeout(200);print('x',ev("JSON.stringify(S.avail[0].x)"));s('m4');g.select_option('[data-avx="0,0,fix"]','Yoga') if g.locator('[data-avx="0,0,fix"]').count() else 0;print(ev("JSON.stringify(S.avail[0].x)+baseD(add(mon(today()),7)).map(s=>s.title)"))
    # Ziele
    ev("go('ich');openS('goal')");s('z0');g.click('[data-sh=ideen]');s('z1')
    for i in range(ev("ZI.length")):
        ev("i=>openS('idee',{id:i})",i);ev("i=>A.znimm({dataset:{id:i}})",i)
        if ev("$('sheet').open"):print('Ziel klemmt',i,ev("ZI["+str(i)+"][1]"),ev("$('msg').textContent"))
    print('Ziele',ev("S.goals.length"),ev("ZI.length"));ev("openS('idee',{id:6})");s('z2');ev("closeS();S.goals=S.goals.slice(0,5);bump()")
    # Neues
    ev("COM.news.e1={t:'Test',x:'Text',a:'x',st:'entwurf',at:'2026-12-28',fx:{t:'note',f:'run',x:'Hallo'},q:['Q','https://a.b']};go('home')");s('n0',True);ev("openS('neues')");s('n1');g.click('#sh [data-act=nfrei]');g.wait_for_timeout(200);print('frei',ev("COM.news.e1.st"))
    ev("A.nw({dataset:{id:'n1',v:'ja'}});A.nw({dataset:{id:'e1',v:'ja'}})");print('Plan',ev("weekPlan().map(s=>s.title+' '+(s.km||'')+' '+(s.pnote||'')).join(' | ')+' / '+Array.from({length:12},(_,i)=>planned(add(today(),i))).flat().filter(s=>s.sp=='run').map(s=>s.km+':'+(s.pnote||'')).join(' | ')"))
    print('Fehler',er);b.close()
    # Fremder Nutzer
    b,g,er=run(p,own=False);ev=g.evaluate;ev("COM.people[OWN]={nick:'Chef',img:{Laufen:['regen','sw']}};go('home')");g.wait_for_timeout(400)
    for v in('home','ich','plan','bilder'):ev("v=>go(v)",v);g.wait_for_timeout(300);print(v,'Bild-Knöpfe',ev("document.querySelectorAll('[data-sh=bild],[data-go=bilder],[data-act=img]').length"))
    ev("ext.pl='Laufen';go('platz')");print('platz',ev("document.querySelectorAll('[data-sh=bild],#pf').length"),'Bild vom Chef',ev("imS('Laufen')"));print(er);b.close()
    for w in(320,1000):
        b,g,er=run(p,w);ev=g.evaluate
        for q in("go('home')","A.com({dataset:{v:'karte'}})","openS('ort',{id:'icedome'})","openS('mehr',{})","openS('ideen')","openS('neues')"):
            ev(q);g.wait_for_timeout(300);o=ev("[document.documentElement.scrollWidth,$('sheet').open?$('sh').scrollWidth-$('sh').clientWidth:0]")
            if o[0]>w or o[1]>1:print('BREIT',w,q,o)
        g.screenshot(path=BILD+'c_w{w}.png');print(w,er);b.close()
