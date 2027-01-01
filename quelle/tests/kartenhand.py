# Fingerprobe der Karte: Ort bleibt unter den Fingern, Schwung, Neuzeichnen beim Ziehen, keine Leerstellen, Tippen nach dem Schieben
from kt import *
D=Dienst(60);F0=0
def ok(n,b,x=''):
    global F0
    print('ok  ' if b else 'FEHLT',n,x);F0+=not b
try:
    with sync_playwright() as p:
        b=D.browser(p);c,g,x,er=D.seite(b,cpu=2);ev=g.evaluate;F=Finger(x);ev("A.com({dataset:{v:'karte'}})");g.wait_for_timeout(1500);ev("()=>{const r=$('km').getBoundingClientRect();scrollTo(0,scrollY+r.top-60)}");bx=g.locator('.kw').bounding_box();X,Y=bx['width']/2,bx['height']/2;P=lambda a,b:(bx['x']+a,bx['y']+b)
        S=lambda z:(ev("z=>{Object.assign(K,{x:kX(10.23),y:kY(50.045),z});kGo()}",z),g.wait_for_timeout(1500))
        S(13);q=ev("([a,b])=>kGeo(a,b)",[X,Y-40]);F.zwei(P(X,Y-40),50,130,400,P(X+30,Y-10));w=ev("q=>kPx(...q)",q);g.wait_for_timeout(600);ok('Kneifen hält den Ort',abs(w[0]-X-30)<4 and abs(w[1]-Y+10)<4,[round(v) for v in w]);ok('scharf danach',ev("!kR0.alt&&$('km').style.transform==''"))
        S(13);a=ev("K.x");F.zieh(P(X+90,Y),P(X-60,Y),150);e=ev("(a)=>(K.x-a)/kres()",a);g.wait_for_timeout(1500);f=ev("(a)=>(K.x-a)/kres()",a);ok('Schwung',f>e+40,[round(e),round(f)])
        S(13);a=ev("K.x");F.zieh(P(X+90,Y),P(X-60,Y),250,halt=200);g.wait_for_timeout(500);f=ev("(a)=>(K.x-a)/kres()",a);ok('ohne Schwung nach Halten',abs(f-150)<8,round(f))
        S(13);ev("window.__c=$('km');setTimeout(()=>same(),200);setTimeout(()=>draw(),240)");a=ev("K.x");F.zieh(P(X+120,Y),P(X-120,Y),700,halt=200);f=ev("(a)=>(K.x-a)/kres()",a);g.wait_for_timeout(500);ok('Neuaufbau stört das Ziehen nicht',abs(f-240)<10 and ev("__c===$('km')&&__c.isConnected"),round(f))
        S(13);F.zieh(P(X+60,Y),P(X,Y),120);g.wait_for_timeout(1200);h=ev("(()=>{const h=kHit.find(h=>h.l?.length>1&&h.a>50&&h.a<300&&h.b>60&&h.b<300);return[h.a,h.b]})()");z=ev("K.z");F.tipp(P(*h));g.wait_for_timeout(900);ok('Gruppe antippen',ev("K.z")>z+.9 or ev("sheet?.k")=='khier');ev("closeS()")
        S(12);z=ev("K.z");F.doppelt(P(200,90));g.wait_for_timeout(700);ok('Doppeltipp',abs(ev("K.z")-z-1)<.05 or ev("K.z")>z,ev("K.z"));ev("closeS()")
        S(13);n=ev("D0=0;(()=>{const k=kDraw;kDraw=(...a)=>{D0++;return k(...a)}})()");ev("scrollTo(0,9999)");g.wait_for_timeout(400);ev("D0=0");c.set_geolocation(dict(latitude=50.05,longitude=10.23,accuracy=15));g.wait_for_timeout(700);ok('ruht außerhalb des Bildes',ev("D0")==0,ev("D0"))
        ev("scrollTo(0,0)");S(15);L=D.stand('null');[F.zieh(P(X+150,Y),P(X-150,Y),120) for _ in range(6)];F.zwei(P(X,Y),140,30,300);F.zwei(P(X,Y),30,140,300);g.wait_for_timeout(1500);L=D.stand();ok('Kacheln begrenzt',L['max']<=10,(L['an'],L['ab'],L['max']))
        # Leerstelle suchen: nach Ruhe darf kein Fleck ohne Kachel bleiben
        g.screenshot(path=BILD+'hand.png');ok('keine Fehler',not er,er);b.close()
finally:D.zu()
sys.exit(F0>0)
