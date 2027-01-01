# Misst, wie flüssig die Karte ist: CPU 4x langsamer, DPR 3, echte Finger, Kacheln mit 120 ms Laufzeit
# AP=/pfad python3 kartentempo.py [CPU] zeigt je Lage: Rechenzeit je Bild, Abstand der Bilder, lange Blöcke
from kt import *
MESS="""()=>{if(window.__m)return;window.__m={f:[],d:[],l:[],an:0};let t0=0;const r=t=>{if(__m.an){if(t0)__m.f.push(t-t0);t0=t}else t0=0;requestAnimationFrame(r)};requestAnimationFrame(r);
const k=kDraw;kDraw=(...a)=>{const t=performance.now(),r=k(...a);if(__m.an)__m.d.push(performance.now()-t);return r};
new PerformanceObserver(l=>l.getEntries().forEach(e=>__m.an&&__m.l.push(e.duration))).observe({type:'longtask'})}"""
AUS="""()=>{__m.an=0;const q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a.length?a[Math.min(a.length-1,Math.floor(a.length*p))]:0},f=__m.f,d=__m.d,l=__m.l;const r={bilder:f.length,med:+q(f,.5).toFixed(1),p95:+q(f,.95).toFixed(1),max:+Math.max(0,...f).toFixed(0),ruck:f.filter(x=>x>34).length,zeichnen:+q(d,.5).toFixed(1),z95:+q(d,.95).toFixed(1),block:+l.reduce((a,x)=>a+x,0).toFixed(0)};__m.f=[];__m.d=[];__m.l=[];return r}"""
def lauf(g,F,name,la,lo,z,bx,out,ruhe=2500):
    g.evaluate("([a,b,z])=>{Object.assign(K,{x:kX(b),y:kY(a),z});kGo()}",[la,lo,z]);g.wait_for_timeout(ruhe);x,y=bx['x']+bx['width']/2,bx['y']+bx['height']/2
    def m(t,f,w=500):
        g.evaluate("()=>{__m.an=1}");f();g.wait_for_timeout(w);r=g.evaluate(AUS);out[name+' '+t]=r;print(f"{name:10} {t:10} Bild {r['med']:5} / 95% {r['p95']:6} / max {r['max']:4} ms, Ruckler {r['ruck']:3} von {r['bilder']:3}, Zeichnen {r['zeichnen']:5} / {r['z95']:5} ms, Blöcke {r['block']:5} ms",flush=True)
    m('ziehen',lambda:[F.zieh((x+130,y+60),(x-130,y-60),260),F.zieh((x-130,y+60),(x+130,y-60),260),F.zieh((x+130,y-90),(x-130,y+90),260)])
    m('kneifen',lambda:[F.zwei((x,y),50,140,450),F.zwei((x,y),140,50,450)])
    m('doppelt',lambda:F.doppelt((x-60,y-40)),700)
if __name__=='__main__':
    cpu=int(sys.argv[1]) if len(sys.argv)>1 else 4;D=Dienst();out={}
    try:
        with sync_playwright() as p:
            b=D.browser(p);c,g,x,er=D.seite(b,cpu=cpu);F=Finger(x);t=time.time();g.evaluate("A.com({dataset:{v:'karte'}})");g.wait_for_timeout(3000);g.evaluate(MESS);g.evaluate("()=>{const r=$('km').getBoundingClientRect();scrollTo(0,scrollY+r.top-60)}");g.wait_for_timeout(300);bx=g.locator('.kw').bounding_box()
            lauf(g,F,'Europa',50.5,11,4.4,bx,out);lauf(g,F,'Land',49.9,10.4,7.6,bx,out);lauf(g,F,'Region',49.9,10.4,9.4,bx,out);lauf(g,F,'Stadt',50.045,10.23,13,bx,out);lauf(g,F,'Paris',48.86,2.35,11.2,bx,out);lauf(g,F,'Straße',50.045,10.23,15.6,bx,out)
            print('Kacheln',D.stand()['an'],'abgebrochen',D.stand()['ab'],'gleichzeitig',D.stand()['max'],'Heap MB',g.evaluate("Math.round(performance.memory.usedJSHeapSize/1e6)"),er);g.screenshot(path=BILD+'tempo.png');b.close()
    finally:D.zu()
    if len(sys.argv)>2:json.dump(out,open(sys.argv[2],'w'))
