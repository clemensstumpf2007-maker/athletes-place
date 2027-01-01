# Sportorte: Öffnungszeiten lesen, Doppelte, Suche ohne Umlaute, Standort-Wege, GPX hin und zurück
from kt import *
import glob,random
D=Dienst(20);F0=0
def ok(n,b,x=''):
    global F0
    print('ok  ' if b else 'FEHLT',n,x);F0+=not b
random.seed(1);H=[];M=[]
for f in random.sample(sorted(glob.glob(AP+'o/[0-9]*.json')),1500):
    for o in json.load(open(f)):
        if len(o)>8 and o[8]:H.append(o[8])
try:
    with sync_playwright() as p:
        b=D.browser(p);c,g,x,er=D.seite(b);ev=g.evaluate;ev("A.com({dataset:{v:'karte'}})");g.wait_for_timeout(1500)
        r=ev("h=>h.map(x=>!!kLive.zeiten(x))",H);print('Öffnungszeiten lesbar',sum(r),'von',len(r),f'{100*sum(r)/len(r):.0f} %');print('  offen bleiben z. B.',random.sample([h for h,y in zip(H,r) if not y],6))
        for t,s in(("Mo-Fr 09:00-21:30; Sa, Su 09:00-20:00","09:00-21:30|09:00-21:30|09:00-21:30|09:00-21:30|09:00-21:30|09:00-20:00|09:00-20:00"),("Mo-Fr 08:00-20:00, Sa 09:00-18:00","08:00-20:00|08:00-20:00|08:00-20:00|08:00-20:00|08:00-20:00|09:00-18:00|"),("Mo,Tu,PH 10:00-12:00","10:00-12:00|10:00-12:00|||||"),("Mo-Fr 08:00-12:00, 14:00-18:00","|".join(["08:00-12:00,14:00-18:00"]*5+["",""])),("sunrise-sunset","")):
            z=ev("t=>kLive.zeiten(t)",t);ok('Zeit '+t,z==s,z if z!=s else '')
        for h,d,s in(('|||||10:00-02:00|','2026-06-13T23:30','Offen bis 2:00 Uhr'),('|||||10:00-02:00|','2026-06-14T01:30','Offen bis 2:00 Uhr'),('|||||10:00-02:00|','2026-06-14T03:30','Heute geschlossen'),('09:00-12:00,14:00-18:00||||||','2026-06-08T13:00','Öffnet um 14:00 Uhr'),('||||09:00-12:00||','2026-12-25T10:00','Feiertag, Zeiten prüfen')):
            z=ev("([h,d])=>offen({h},new Date(d))[1]",[h,d]);ok('offen? '+d,z==s,z if z!=s else '')
        for q,s in(('Wuerzburg','Würzburg'),('WÜRZBURG','Würzburg'),('Hassfurt','Haßfurt'),('Nuernberg','Nürnberg'),('Munchen','München'),('St. Moritz','Sankt Moritz'),('Bad Kissingen','Bad Kissingen'),('Warszawa','Warschau'),('Schweinfrt','Schweinfurt'),('Cala Ratjada','Cala'),('Volkach','Volkach')):
            g.fill('#ks-o',q);g.press('#ks-o','Enter');g.wait_for_function("!document.querySelector('#ksf button').disabled");n=ev("document.querySelector('[data-act=kwahl]')?.textContent||''");g.wait_for_timeout(600);w=ev("(()=>{const q=kLive.letzt();return q||''})()");ok('Suche '+q,s.split()[0] in w or 'St.' in w,w)
        ev("Object.assign(K,{x:kX(10.23),y:kY(50.045),z:12});kGo()");g.wait_for_timeout(1500);l=ev("orte().filter(o=>/mcfit|clever|silvana|icedome/i.test(o.n)).map(o=>o.n)");print('Doppelte Studios',l);ok('keine Doppelten',len(l)==len(set(l)),l)
        # GPX
        ev("W.length=0;dl={save:async o=>{window.GP=await o.data.text()}};(()=>{const p=[];for(let i=0;i<300;i++)p.push([50+i*9e-5,10.1,i*3,200+20*Math.sin(i/40),0,i]);put('g1',{kind:'workout',date:today(),at:Date.now(),type:'run',sport:'Trailrunning',title:'Wald <b>&',ex:[],km:0,sec:897,tr:{...trk.werte(p,'Laufen'),t0:Date.now()-897e3}});const w=W[0];w.km=w.tr.km})()")
        ev("A.trgpx({dataset:{id:'g1'}})");g.wait_for_timeout(200);z=ev("(()=>{const w=gpxW(GP)[0],a=W[0];return[w.title,w.sport,w.km/a.tr.km,w.sec,w.tr.p.length,w.tr.up,a.tr.up]})()");ok('GPX hin und zurück',z[0]=='Wald <b>&' and z[1]=='Trailrunning' and abs(z[2]-1)<.01 and abs(z[3]-897)<3 and abs(z[5]-z[6])<4,z)
        ok('keine Fehler',not er,er);b.close()
        # Standort: jeder Weg hat einen nächsten Schritt
        G="""(()=>{window.__m='%s';const E=(e,c)=>setTimeout(()=>e&&e({code:c,message:''}),30),P=(s,a)=>setTimeout(()=>s({timestamp:Date.now(),coords:{latitude:50.05,longitude:10.2,accuracy:a}}),30),f=(s,e)=>{const m=__m;m=='nein'||m=='weg'?E(e,1):m=='zeit'?E(e,3):m=='grob'?P(s,4000):m=='stumm'?0:P(s,12);return 1};Object.defineProperty(navigator,'geolocation',{value:{watchPosition:f,getCurrentPosition:f,clearWatch(){}},configurable:true});navigator.permissions.query=async()=>window.__p??={state:{nein:'denied',weg:'prompt',stumm:'prompt'}[__m]||'granted'}})()"""
        IP='Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Safari/604.1'
        for m,k,t,u in(('gut','','Klappt',None),('nein','Standort ist aus','gesperrt',None),('nein','Standort ist aus','gesperrt',IP),('weg','Standort erlauben','weggetippt',None),('grob','Nur ungefähr','Genauer Standort',None),('zeit','Kein Signal','Noch kein Signal',None),('stumm','','keine Antwort',IP)):
            b=D.browser(p);c,g,x,er=D.seite(b,w=320,geo=None,init=G%m,**({'user_agent':u} if u else {}));ev=g.evaluate;ev("A.com({dataset:{v:'karte'}})");g.wait_for_timeout(500);a=ev("$('kno')?.textContent||''");ev("openS('gpsno');A.gpsan()");g.wait_for_timeout(15300 if m=='stumm' else 400);e=ev("$('gp-r').textContent");br=ev("[document.documentElement.scrollWidth,$('sh').scrollWidth-$('sh').clientWidth]")
            if m=='nein':ev("__m='gut';__p.state='granted';__p.onchange?.()");g.wait_for_timeout(300);ok('  in den Einstellungen erlaubt, geht von allein weiter',ev("!$('kno')&&!kMe.alt&&$('gp-r').textContent.startsWith('Klappt')"))
            ok(f'Standort {m}'+(' iPhone' if u else ''),k in a and (k!='' or a=='') and t in e and br[0]<=320 and br[1]<=1 and not er,(a,e[:70],br,er));b.close()
finally:D.zu()
sys.exit(F0>0)
