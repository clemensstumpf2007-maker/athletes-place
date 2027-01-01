# Zugänglichkeit: öffnet alle Ansichten und Fenster und prüft Kontrast (auch über Fotos, am echten Bild), Namen, Tippflächen,
# Überschriften, Fokus und Breite. python3 zugang.py [breite]. ALT=1 listet alles
from ka import *
import io,sys,collections,numpy as np
from PIL import Image
B=int(sys.argv[1]) if len(sys.argv)>1 else 390;FUND=collections.defaultdict(lambda:collections.defaultdict(list))
AUS='*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;caret-color:transparent!important;animation:none!important;transition:none!important}svg text{fill:transparent!important;stroke:none!important}#nav,#cap,#msg,#tpill{visibility:hidden!important}input::placeholder,textarea::placeholder{color:transparent!important}'
SAMMEL="""w=>{const vis=e=>{for(let x=e;x&&x!=document;x=x.parentElement){const s=getComputedStyle(x);if(s.visibility=='hidden'||s.display=='none'||+s.opacity<.05)return 0}return 1},R=document.querySelector(w),box=R.tagName=='DIALOG'?R.getBoundingClientRect():null,sy=box?0:scrollY;
const op=e=>{let o=1;for(let x=e;x&&x!=document.body;x=x.parentElement)o*=+getComputedStyle(x).opacity;return o},t=[],W=document.createTreeWalker(R,4);let n;
const kurz=e=>(e.id?'#'+e.id:'')+(typeof e.className=='string'&&e.className?'.'+e.className.trim().split(/\\s+/).join('.'):e.tagName.toLowerCase())+'<'+(e.parentElement?.className||e.parentElement?.id||e.parentElement?.tagName||'');
while(n=W.nextNode()){if(!n.data.trim())continue;const e=n.parentElement;if(!vis(e)||e.closest('.vh,option,datalist,script,style,:disabled,[aria-hidden=true]'))continue;const g=document.createRange();g.selectNodeContents(n);const s=getComputedStyle(e),c=e.closest('svg')?s.fill:s.color,m=c.match(/[\\d.]+/g)?.map(Number);if(!m||s.backgroundClip=='text'||s.webkitTextFillColor=='rgba(0, 0, 0, 0)'||(m[3]??1)<.05)continue;
for(const r of [...g.getClientRects()].slice(0,3)){if(r.width<4||r.height<4||r.left<0||r.right>innerWidth+1)continue;if(box&&(r.top<box.top||r.bottom>box.bottom))continue;const sc=e.closest('svg')?.getBoundingClientRect(),vb=e.closest('svg')?.viewBox?.baseVal;t.push({x:r.left,y:r.top+sy,w:r.width,h:r.height,c:m.slice(0,3),a:(m[3]??1)*op(e),f:parseFloat(s.fontSize)*(vb?.width?sc.width/vb.width:1),b:+s.fontWeight,k:kurz(e),t:n.data.trim().slice(0,30)})}}
const nam=e=>{const l=e.getAttribute('aria-label')||(e.getAttribute('aria-labelledby')||'').split(' ').map(i=>document.getElementById(i)?.textContent).join('')||[...(e.labels||[])].map(l=>l.textContent).join('')||e.title;if(l?.trim())return l;const c=e.cloneNode(true);c.querySelectorAll('[aria-hidden=true]').forEach(x=>x.remove());return(c.textContent||'')+[...c.querySelectorAll('img[alt],[aria-label]')].map(i=>i.alt||i.getAttribute('aria-label')).join('')};
const o=[],kl=[],z=[];for(const e of R.querySelectorAll('button,input,select,textarea,a[href],[role=button]')){if(!vis(e)||e.disabled)continue;const r=e.getBoundingClientRect();if(!r.width)continue;if(!nam(e).trim())o.push(kurz(e)+' '+e.outerHTML.slice(0,110));if(e.tagName=='INPUT'||e.tagName=='SELECT'||e.tagName=='TEXTAREA'){if(!/checkbox|radio|range|file/.test(e.type)&&parseFloat(getComputedStyle(e).fontSize)<16)z.push(kurz(e))}
const L=e.closest('label')?.getBoundingClientRect()||r,a=getComputedStyle(e);if(e.tagName=='A'&&a.display=='inline')continue;if(Math.max(r.width,L.width)<43.5||Math.max(r.height,L.height)<43.5)kl.push(kurz(e)+' '+Math.round(Math.max(r.width,L.width))+'x'+Math.round(Math.max(r.height,L.height))+' '+nam(e).trim().slice(0,20))}
for(const e of R.querySelectorAll('img:not([alt]),canvas:not([aria-label]):not([aria-hidden]),svg[role=img]:not([aria-label])'))if(vis(e)&&!e.closest('button,[aria-hidden=true]'))o.push('Bild '+kurz(e));
const H=[...R.querySelectorAll('h1,h2,h3,h4')].filter(vis).map(h=>+h.tagName[1]),hs=[];H.forEach((h,i)=>{if(i&&h>H[i-1]+1)hs.push('h'+H[i-1]+' zu h'+h)});
return{t,o,kl,z,hs,br:document.documentElement.scrollWidth-innerWidth,ids:[...document.querySelectorAll('[id]')].map(e=>e.id).filter((x,i,a)=>a.indexOf(x)!=i)}}"""
lin=lambda v:np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
def lum(a):a=lin(np.asarray(a,float)/255);return a[...,0]*.2126+a[...,1]*.7152+a[...,2]*.0722
def pruef(g,name,wo='main'):
    r=g.evaluate(SAMMEL,wo);F=FUND
    for k,l in(('ohne Namen','o'),('zu klein','kl'),('Eingabe unter 16 px','z'),('Überschriften','hs'),('doppelte id','ids')):
        for x in r[l]:F[k][x].append(name)
    if r['br']>0:F['zu breit'][str(r['br'])].append(name)
    s=g.add_style_tag(content=AUS);im=np.asarray(Image.open(io.BytesIO(g.screenshot(full_page=wo=='main',scale='css'))).convert('RGB')).astype(float);s.evaluate('e=>e.remove()')
    for t in r['t']:
        p=im[max(0,int(t['y'])):int(t['y']+t['h'])+1,int(t['x']):int(t['x']+t['w'])+1]
        if p.size<30:continue
        # Mittel je Feld von 12 px, gezählt wird das schlechteste Zehntel
        z=[p[i:i+12,j:j+12].mean((0,1)) for i in range(0,p.shape[0],12) for j in range(0,p.shape[1],12)];b=np.array(z);c=b*(1-t['a'])+np.array(t['c'])*t['a']
        l1,l2=lum(c),lum(b);k=np.percentile((np.maximum(l1,l2)+.05)/(np.minimum(l1,l2)+.05),10);gr=t['f']>=24 or(t['f']>=18.6 and t['b']>=700)
        if k<(3 if gr else 4.5)-.05:F['Kontrast'][f"{t['k']}"].append((name,round(float(k),1),t['t']))
def fokus(g,name):
    a=g.evaluate("()=>document.activeElement.tagName+[document.activeElement.closest('dialog')?.id]")
    for _ in range(3):g.keyboard.press('Shift+Tab')
    if not g.evaluate("()=>document.activeElement==document.body||!!document.activeElement.closest('dialog')"):FUND['Fokus verlässt Fenster'][name].append(a)
if __name__=='__main__':
  with sync_playwright() as p:
    b,g,er=run(p,B);ev=g.evaluate
    # Ohne Server, damit Feed, Gruppen und Kommentare ohne Anmeldung offen sind
    g.route('**/netzdaten.js',lambda r:r.fulfill(content_type='text/javascript',body='const SB={}'));g.reload();g.wait_for_timeout(1300);ev('U=OWN;render()');g.emulate_media(reduced_motion='reduce')
    ev("()=>{const t=Date.now();COM.people.u_x={nick:'Mia',bio:'Läuft gern',folg:[me()],lifts:{},region:{lk:'Haßberge'}};COM.posts.q0={by:'u_x',at:t,k:'post',t:'Guter Lauf heute',sp:'Laufen'};COM.posts.q1={by:me(),at:t,k:'story',t:'Hallo',sp:'Judo'};COM.posts.q2={by:me(),at:t,k:'pr',t:'Bankdrücken 100 kg'};COM.react.u_x={l:{q2:t},c:[{p:'q2',t:'Stark',at:t}]}}")
    A_=[(v,f"go('{v}')") for v in ev("Object.keys(V)") if v not in('log','editor','fertig','community','ich','essen','onb','chat','chats','person','konto','leute','meldungen','gruppe','bilder')]
    A_+=[('ich-'+x,f"ext.itab='{x}';go('ich')") for x in('marken','raster','rekorde','werte')]+[('essen-'+x,f"ext.food='{x}';go('essen')") for x in('heute','woche','einkauf','supp')]+[('com-'+x,f"ext.com='{x}';go('community')") for x in('fyp','wand','feed','rang','gruppen','karte')]+[(f'onb{i}',f"ext.step={i};go('onb')") for i in range(6)]
    A_+=[('editor',"ext.step=0;A.edlib({dataset:{id:3}})"),('log',"E=null;L=null;A.exlog({dataset:{v:'bench'}})"),('fertig',"L.ex[0].sets[0].reps='5';A.savelog()"),('fertig-gps',"(()=>{const w=W.at(-1),p=Array.from({length:60},(_,i)=>[50+i*.0005,10,i*20,200+i%9,0,Date.now()]);W.push({...w,id:'gps1',type:'run',sport:'Laufen',title:'Lauf',km:3.3,sec:1180,ex:[],tr:trk.werte(p,'Laufen')});bump();ext.res='gps1';ext.fresh=false;go('fertig')})()")]
    for n,q in A_:
        try:ev(q);g.wait_for_timeout(350);pruef(g,n)
        except Exception as e:print('nicht offen',n,str(e).split(chr(10))[0][:120])
    ev("go('home')");s0=ev("JSON.stringify(upcoming(3)[0])");s0=json.loads(s0)
    D={'ses':{'k':s0['orig'],'d':s0['date']},'nope':{'k':s0['orig'],'d':s0['date']},'gview':{'id':'a'},'lib':{'id':3},'ex':{'id':'bench'},'pain':{'id':ev("Object.keys(ZN)[0]")},'stark':{'id':ev("Object.keys(ZN)[0]")},'supp':{'id':'kre'},'idee':{'id':6},'comments':{'id':'q2'},'mark':{'id':'q0'},'pmenu':{'id':'q2'},'person':{'id':'u_x'},'leute':{'id':'fans'},'ort':{'id':'icedome'},'ortb':{'id':'icedome'},'rate':{'id':'x'},'mehr':{'d':ev('today()')},'tbild':{'id':'gps1'},'splitw':{'id':'gym'},'spliteig':{'id':'gym'},'best':{'id':'bench'}}
    g.set_viewport_size({'width':B,'height':3600}) # hoch genug, damit jedes Fenster ganz zu sehen ist
    for k in ev("Object.keys(SH)"):
        if k in('edex','edunit','edtext','fotos','imp','story','route','khier','bild','bildall','rspeich','scanr','beitrag','melde','ginfo','gset','gdazu','folgl','teil','pmehr','persmenu','nmenu','kweg','pwneu','kname','konto','wolke','quit','best'):continue
        try:ev("([k,d])=>{ext.pkto='log';openS(k,d)}",[k,D.get(k,{})]);g.wait_for_timeout(300 if k!='tbild' else 1500);pruef(g,'F:'+k,'#sheet');fokus(g,k);ev("closeS()");g.wait_for_timeout(40)
        except Exception as e:print('nicht offen',k,str(e).split(chr(10))[0][:120]);ev("closeS()")
    g.set_viewport_size({'width':B,'height':844})
    ev("svI=0;svShow()");g.wait_for_timeout(300);pruef(g,'Story','#sv');print('Vollbild: Fokus drin',ev("$('sv').contains(document.activeElement)&&$('main').inert"));ev("svX()")
    g.wait_for_timeout(100);g.locator('#nav .plus').focus();g.keyboard.press('Enter');g.wait_for_timeout(200);g.keyboard.press('Escape');g.wait_for_timeout(200);print('Fokus kehrt zurück',ev("document.activeElement.className"))
    g.locator('#nav [data-go=plan]').focus();g.keyboard.press('Enter');g.wait_for_timeout(200);print('Fokus auf Überschrift',ev("document.activeElement.tagName"),'aria-current',ev("document.querySelector('#nav [aria-current]').dataset.go"));print(er);b.close()
    n=0
    for k,d in FUND.items():
        print('\n==',k,len(d));n+=len(d)
        for x,o in sorted(d.items(),key=lambda y:-len(y[1]))[:400 if os.environ.get('ALT') else 30]:print(f'  {len(o):3} {x[:150]}  {str(sorted(o,key=lambda q:q[1] if isinstance(q,tuple) else 0)[:2])[:130]}')
    print('\nFunde:',n)
