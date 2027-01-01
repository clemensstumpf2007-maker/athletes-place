from ka import *
import json
GEN="""()=>{let z=7;const r=()=>(z=z*48271%2147483647)/2147483647;W=[];const y='2026';for(let d=y+'-01-05',i=0;d<=today();d=add(d,1),i++){if(r()>.52)continue;const u=r(),f=1+i/365*.4,b={id:'w'+i,date:d,at:Date.parse(d)+1,rpe:4+Math.floor(r()*5)};
if(u<.45)W.push({...b,type:'gym',sport:'Krafttraining',title:'Push',sec:3600+r()*1200,ex:[{id:'bench',sets:[1,2,3,4].map(()=>({kg:Math.round(60*f),reps:8}))},{id:'squat',sets:[1,2,3,4].map(()=>({kg:Math.round(80*f),reps:6}))}].filter(e=>XD[e.id])});
else if(u<.75){const km=[5,8,10,12][Math.floor(r()*4)];W.push({...b,type:'run',sport:'Laufen',title:'Lauf',km,sec:km*(345-i*.12)})}else if(u<.9)W.push({...b,type:'bike',sport:'Radfahren',title:'Rad',km:40,sec:5400});else W.push({...b,type:'swim',sport:'Schwimmen',title:'Schwimmen',km:1.5,sec:2400})}
S.goals.push({id:'zz',k:'lift',ex:'bench',start:50,target:70,date:'2026-12-20',prio:2});rev++;render();return [W.length,Object.keys(XD).slice(0,8).join()]}"""
if __name__=='__main__':
  with sync_playwright() as p:
    for w in(390,320):
        b,g,er=run(p,w);ev=g.evaluate;print(ev(GEN))
        def s(k,f=False,t=500):g.wait_for_timeout(t);g.screenshot(path=BILD+f'j_{w}_{k}.png',full_page=f)
        s('home',True)
        for v in('split','tagesform','jahr'):
            ev("v=>go(v)",v);s(v,True);print(w,v,ev("document.documentElement.scrollWidth"))
        ev("openS('checkin')");s('ci');ev("A.cisave()");s('tf',True);ev("go('home')");s('home2')
        ev("openS('splitw',{id:'gym'})");s('sw');ev("openS('spliteig',{id:'gym'})");g.fill('#sp-e','Push: Brust, Schulter\nBankdrücken 4x6, Klimmzüge 3x8\nBeine');s('se');ev("closeS()")
        ev("A.jahr({dataset:{}})");g.wait_for_timeout(2500);s('w0')
        n=ev("Jahr.R.seiten.map(x=>x[0])");print(n,ev("$('wr-c').getAttribute('aria-label')"))
        if w==390:
            ev("A.wrp()")
            for i in range(len(n)):
                ev("i=>{const c=$('wr-c');Jahr.zeig(i);cancelAnimationFrame(Jahr.R.f);Jahr.mal(i,1)}",i);open(BILD+f's{i}.jpg','wb').write(__import__('base64').b64decode(ev("$('wr-c').toDataURL('image/jpeg',.8).split(',')[1]")))
            ev("Jahr.zeig(2)");g.click('[data-act=wrpo]');g.wait_for_timeout(1500);print('posten',ev("sheet?.k+' '+$('wr').hidden"))
        print(er);b.close()
