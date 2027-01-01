from ap import *
from playwright.sync_api import sync_playwright
import json,re,collections
SXK=['kre','kof','eiw','kol','vd'];P=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/pers.json'))[:int(os.environ.get('N','40'))];bad=collections.defaultdict(list);n=0
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':360,'height':760},locale='de-DE',reduced_motion='reduce');g=c.new_page();g.set_default_timeout(6000);er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.route('**fonts.googleapis**',lambda r:r.abort());g.goto('file://'+AP+'index.html',wait_until='domcontentloaded')
    for i,d in enumerate(P):
        g.evaluate("d=>{localStorage.clear();localStorage.setItem('ap-data',JSON.stringify(d))}",d);g.goto('file://'+AP+'index.html',wait_until='domcontentloaded');g.wait_for_timeout(60)
        def chk(k):
            global n
            n+=1;r=g.evaluate("()=>{const m=document.querySelector('main'),s=document.getElementById('sheet');return[document.documentElement.scrollWidth,m.innerText+' '+(s.open?s.innerText:''),m.innerHTML.match(/NaN|undefined|Infinity/)?.[0]||'',[...m.querySelectorAll('h1,h2,b,button')].filter(e=>e.offsetWidth&&e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).display!='inline'&&!e.closest('.seg,.snap,.dsts,.hls,.imr')).map(e=>e.innerText.slice(0,40)).slice(0,3)]}")
            if r[0]>360:bad['zu breit '+k].append((i,r[0]))
            m=re.search(r'NaN|undefined|Infinity|\bnull\b|\[object',r[1]);
            if m or r[2]:bad['Text '+k].append((i,r[1][max(0,m.start()-40):m.end()+20] if m else r[2]))
            if r[3]:bad['Überlauf '+k].append((i,r[3]))
            if er:bad['Fehler '+k].append((i,er[:]));er.clear()
        for v in['home','plan','plaene','split','tagesform','jahr','zeiten','ueber','ich','profil','statistik','technik','bilder','koerper','krank','uebungen','daten','kaufen','community']:
            g.evaluate("v=>go(v)",v);chk(v)
        for f in['heute','woche','einkauf','supp','com','rechner']:g.evaluate("f=>{ext.food=f;go('essen')}",f);chk('essen-'+f)
        for cm in['feed','rang','gruppen','routen','gyms','fyp']:g.evaluate("c=>{ext.com=c;go('community')}",cm);chk('com-'+cm)
        g.evaluate("document.querySelectorAll('.hq').forEach(b=>b.click())");chk('reelneu')
        for d7 in range(7):g.evaluate('i=>{svI=i;svShow()}',d7);chk('story')
        g.evaluate('svX()')
        for it in['raster','rekorde','werte']:g.evaluate("i=>{ext.itab=i;go('ich')}",it);chk('ich-'+it)
        for sh in['neu','farben','leute','people']:g.evaluate("s=>openS(s,{id:'fans'})",sh);chk('neuprof-'+sh)
        for cc in['','story','clip']:g.evaluate("i=>openS('compose',{id:i})",cc);chk('compose')
        g.evaluate("()=>{const t=Date.now(),m=me();COM.people.u_x={nick:'Maximiliane-Sophie',bio:'x'.repeat(160),folg:[m]};['post','story','clip'].forEach((k,i)=>{COM.posts['q'+i]={by:m,at:t,k,t:'Donaudampfschifffahrt und ein langer Satz über das Training heute',sp:'Rudern',pin:i==1?1:undefined};COM.posts['r'+i]={by:'u_x',at:t,k,t:'Hallo',sp:'Judo'}});S.bio='Donaudampfschifffahrtsgesellschaft '.repeat(4);S.prof=1;sync();closeS();ext.itab='marken';go('ich')}");chk('neuprof-voll')
        g.evaluate("openS('person',{id:'u_x'})");chk('neuprof-person')
        g.evaluate("openS('mark',{id:'q0'})");chk('neuprof-mark')
        g.evaluate("A.story({dataset:{id:me()}})");chk('neuprof-zz');g.evaluate("A.zzp();A.zzx();delete S.bio;delete S.prof;for(const k of['q0','q1','q2','r0','r1','r2'])delete COM.posts[k];delete COM.people.u_x")
        for k in g.evaluate("spDs().map(spKeyD)"):
            g.evaluate("k=>openS('splitw',{id:k})",k);chk('splitw');g.evaluate("k=>openS('spliteig',{id:k})",k);chk('spliteig')
            g.evaluate("k=>{const t=document.getElementById('sp-e');t.value=(SPB[k]||'Technik 45 min\\nMatch');t.dispatchEvent(new Event('input',{bubbles:true}))}",k);chk('spvor')
            g.evaluate("k=>A.speig({dataset:{k}})",k);chk('split-eig')
        g.evaluate("go('split');A.spalle();A.sptage({dataset:{v:3}})");chk('split2');g.evaluate("openS('checkin')");chk('checkin');g.evaluate("A.cisave()");chk('home-form')
        g.evaluate("openS('gwneu');A.gwadd({dataset:{v:'W'.repeat(40)}});closeS();go('tagesform')");chk('tagesform2')
        g.evaluate("S.form={};for(let j=1;j<20;j++)S.form[add(today(),-j)]={p:40+j*2,sl:7,q:3,en:3,mk:2,st:2};saveS();openS('checkin');Object.assign(ext.ci,{sl:4,en:1,mk:5});A.cisave()");chk('tf-tief')
        g.evaluate("closeS();go('jahr')");chk('jahr2')
        if g.evaluate("Jahr.daten(Jahr.std()).n")>2:
            g.evaluate("A.jahr({dataset:{}})");g.wait_for_timeout(250)
            for j in range(g.evaluate("Jahr.R?.seiten.length||0")):g.evaluate("i=>{Jahr.zeig(i);Jahr.mal(i,.4);Jahr.mal(i,1)}",j);chk('wrap')
            g.evaluate("Jahr.zu()")
        g.evaluate("openS('cover')");chk('cover');g.evaluate("go('home')")
        for sx in g.evaluate('SPORT.map(x=>x[0])')[i%8::8]:
            g.evaluate("s=>{ext.pl=s;go('platz')}",sx);chk('platz');g.evaluate("s=>{L=null;A.free({dataset:{v:s}});if(trk.R)trk.F.innen()}",sx);chk('log-frei');rr=g.evaluate("()=>{for(const f of mOf(sportOf(L)))L.m={...L.m,[f[0]]:f[2]=='s'?'s':f[2]=='t'?'Test':'7'};L.dur='40';if(L.type=='gym')L.ex=[{id:'squat',sets:[{kg:'50',reps:'5'}]}];A.savelog();return view}");chk('fertig-frei')
            if rr!='fertig':bad['frei'].append((i,sx))
            g.evaluate("go('platz')");chk('platz2')
        g.evaluate("go('plaetze')");chk('plaetze')
        zs=g.evaluate('Object.keys(ZN)');z=zs[i%len(zs)];g.evaluate("z=>{openS('pain',{id:z,side:''})}",z);chk('pain');g.evaluate("z=>{ext.pf=[0];openS('pain',{id:z,side:''})}",z);chk('pain2');g.evaluate("ext.pf=undefined");g.evaluate("z=>openS('stark',{id:z})",z);chk('stark')
        ids=g.evaluate('Object.keys(XD)')
        for e in ids[i%6::6]:g.evaluate("e=>openS('ex',{id:e})",e);chk('ex')
        nl=g.evaluate('LIB.length')
        for k in range(i%9,nl,9):g.evaluate("k=>openS('lib',{id:k})",k);chk('lib')
        g.evaluate("k=>{A.edlib({dataset:{id:k}})}",i%nl);chk('editor');g.evaluate("openS('edunit',{id:0})");chk('edunit');g.evaluate("E.seq[0].type=='gym'&&openS('edex',{id:'0,0'})");chk('edex');g.evaluate("A.edadd();A.eut({dataset:{i:E.seq.length-1,v:'run'}})");chk('edneu');g.evaluate("ext.pkto='ed:0';openS('pick')");chk('pick');g.evaluate("closeS();E=null;keepE()")
        for k in SXK:g.evaluate("k=>openS('supp',{id:k})",k);chk('supp')
        g.evaluate("ext.sy=['fieber','husten','herz'];go('krank')");chk('krank2');g.evaluate("ext.sy=[]")
        for s in range(6):g.evaluate("s=>{ext.step=s;go('onb')}",s);chk(f'onb{s}')
        for x in d['S']['goals'][:8]:g.evaluate("i=>openS('gview',{id:i})",x['id']);chk('gview')
        for k in['lift','end','hab','mus','bw','own']:g.evaluate("k=>{ext.gc=k;openS('goal')}",k);chk('goal-'+k)
        q=g.evaluate("()=>{closeS();ext.step=0;S.onb=1;return upcoming(3).map(s=>[s.orig,s.date])}")
        for o in q:g.evaluate("o=>openS('ses',{k:o[0],d:o[1]})",o);chk('ses')
        if q:
            g.evaluate("o=>{closeS();A.start({dataset:{k:o[0],d:o[1]}});if(trk.R)trk.F.innen()}",q[0]);chk('log')
            r=g.evaluate("()=>{if(!L)return'kein L';for(const e of L.ex)for(const s of e.sets){s.reps=String(s.pr||8)}L.dur=L.dur||'45';A.savelog();return view}")
            if r!='fertig':bad['Speichern'].append((i,r))
            chk('fertig')
            for v in['home','statistik','ich']:g.evaluate("v=>go(v)",v);chk(v+'2')
    b.close()
print(len(P),'Profile,',n,'geprüfte Ansichten')
for k,v in bad.items():print(len(v),k,v[:3])
