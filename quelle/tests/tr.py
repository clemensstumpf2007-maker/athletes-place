from ka import *
MOCK="""(()=>{const D0=Date.now.bind(Date);window.__off=0;Date.now=()=>D0()+__off;window.__cb=null;const g={watchPosition(s,e){if(window.__deny){setTimeout(()=>e({code:1}),50);return 1}window.__cb=s;return 7},clearWatch(){window.__cb=null},getCurrentPosition(s,e){e({code:1})}};Object.defineProperty(navigator,'geolocation',{value:g,configurable:true})})()"""
SIM="""(o)=>{let s=42;const rnd=()=>(s=(s*16807)%2147483647)/2147483647-.5;let la=o.la,lo=o.lo,al=o.al,n=0;for(let i=0;i<o.n;i++){__off+=1000;let v,da=0;if(o.ski){const ph=i%600;if(ph<240){v=12+4*Math.sin(i/9);da=-2.2}else{v=2.5;da=1.4667}}else{v=o.v*(1+.06*Math.sin(i/40))*(i>o.n/2?1.05:1);da=.03*Math.sin(i/150)}const w=o.ski?(i%600<240?0:Math.PI)+.2:i/o.n*Math.PI*2;la+=v*Math.cos(w)/111320;lo+=v*Math.sin(w)/111320/Math.cos(la*Math.PI/180);al+=da;n+=v;if(__cb){const spr=i==500;__cb({coords:{latitude:la+rnd()*3e-5+(spr?.05:0),longitude:lo+rnd()*4e-5,accuracy:i%97==5?80:6,altitude:al+rnd()*3,altitudeAccuracy:4}})}}return n/1000}"""
with sync_playwright() as p:
    b,g,er=run(p);g.context.add_init_script(MOCK);g.reload();g.wait_for_timeout(1300);ev=g.evaluate
    def s(k,f=False,t=700):g.wait_for_timeout(t);g.screenshot(path=BILD+f'c_{k}.png',full_page=f)
    n0=ev("W.length");ev("A.free({dataset:{v:'Laufen'}})");s('t1');print('auf',ev("trk.auf()"),ev("$('t-m').textContent"))
    w=ev(SIM,dict(la=50.045,lo=10.225,al=210,n=2700,v=3.0));s('t2');print('soll',round(w,2),'ist',ev("[trk.R.km,trk.R.p.length,$('t-w').innerText]"))
    g.click('#trk [data-t=klein]');s('t3');print('Pille',ev("$('tpill').textContent"));g.click('#tpill');g.click('#trk [data-t=pause]');z=ev("$('t-z').textContent");ev("__off+=300000");g.wait_for_timeout(1200);print('Pause hält',z,ev("$('t-z').textContent"));g.click('#trk [data-t=pause]');w2=ev(SIM,dict(la=50.047,lo=10.23,al=210,n=300,v=3.0));g.click('#trk [data-t=pause]')
    # Neuladen mitten drin
    ev("dispatchEvent(new Event('pagehide'))");off=ev("__off");g.reload();g.wait_for_timeout(1900);print('nach Neuladen',ev("[trk.auf(),trk.R?.km,trk.R?.p.length]"))
    s('t4');g.click('#trk [data-t=ende]');s('t5',True,4500);t=ev("(()=>{const w=W.find(x=>x.id==ext.res);const{p,...t}=w.tr;return[view,w.km,w.sec,w.gps,w.gpsBad,p.length,JSON.stringify(t),JSON.stringify(w).length]})()");print(t,'neu',ev("W.length")-n0);print(ev("trk.urteil(W.find(x=>x.id==ext.res))"))
    g.locator('[data-act=trrpe]').nth(2).click();print('rpe',ev("W.find(x=>x.id==ext.res).rpe"));g.click('[data-act=trweg]');g.fill('#r-name','Meine Runde');g.click('[data-act=krsp]');g.wait_for_timeout(800);print('Route',ev("$('msg').textContent"),ev("Object.values(COM.routes).map(r=>r.name+r.km).join()"),ev("kM"))
    # Ski
    ev("closeS();A.free({dataset:{v:'Ski alpin'}})");w=ev(SIM,dict(la=47.1,lo=11.3,al=2400,n=2400,ski=1));s('t6');print('Ski live',ev("$('t-w').innerText.replace(/\\n/g,' ')"));g.click('#trk [data-t=pause]');g.click('#trk [data-t=ende]');s('t7',True,2500);print(ev("JSON.stringify(W.find(x=>x.id==ext.res).tr.ab)"),ev("(()=>{const t=W.find(x=>x.id==ext.res).tr;return[t.km,t.up,t.dn,t.vmax]})()"),ev("trk.urteil(W.find(x=>x.id==ext.res))"))
    ev("ext.res=W.filter(w=>w.tr)[0].id;go('fertig')");g.wait_for_timeout(200);ev("go('statistik')");s('t8',True,2500)
    # Ohne GPS
    ev("window.__deny=1;A.free({dataset:{v:'Radfahren'}})");g.wait_for_timeout(300);print('ohne',ev("$('t-m').textContent"));ev("__off+=1800000");g.click('#trk [data-t=pause]');g.click('#trk [data-t=ende]');g.wait_for_timeout(300);print(ev("[view,L.dur,L.sport,$('trk').open]"));ev("L=null;keep();go('home')")
    ev("A.free({dataset:{v:'Laufen'}})");g.click('#trk [data-t=innen]');print('innen',ev("[view,!!trk.R]"));ev("L=null;keep();go('home');A.free({dataset:{v:'Fußball'}})");print('Fußball',ev("[view,!!trk.R]"))
    print(er);b.close()
    b,g,er=run(p,320);g.evaluate("A.free({dataset:{v:'Ski alpin'}})");g.wait_for_timeout(500);g.screenshot(path=BILD+'c_t9.png');print(320,g.evaluate("[document.querySelector('.tp').scrollWidth,innerWidth]"),er);b.close()
