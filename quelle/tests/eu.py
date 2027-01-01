from ka import *
import json
R=AP
EL=[dict(type='node',id=1,lat=45.886,lon=10.842,tags={'leisure':'fitness_centre','name':'Palestra Garda','opening_hours':'Mo-Fr 07:00-22:00; Sa,Su 09:00-13:00','addr:street':'Via Roma','addr:housenumber':'3','website':'https://a.it'}),dict(type='way',id=2,center=dict(lat=45.888,lon=10.845),tags={'leisure':'pitch','sport':'beachvolleyball'}),dict(type='way',id=3,center=dict(lat=45.89,lon=10.85),tags={'leisure':'swimming_pool','access':'private'}),dict(type='node',id=4,lat=45.883,lon=10.838,tags={'sport':'climbing','name':'Falesia <b>x</b>','opening_hours':'sunrise-sunset','fee':'no'})]
def go(p,claude,w=390):
    b=p.chromium.launch();c=b.new_context(viewport={'width':w,'height':844},locale='de-DE',has_touch=True,device_scale_factor=2);g=c.new_page();g.set_default_timeout(5000);er=[];rq=[]
    g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300]))
    if claude:g.add_init_script("window.claude={}")
    def h(r):
        U=r.request.url
        if 'ap.test' in U:
            q=U.split('ap.test/')[1].split('?')[0].split('#')[0] or 'index.html';return r.fulfill(path=R+q) if os.path.exists(R+q) else r.abort()
        rq.append(U[:60]+(r.request.post_data or '')[:0])
        if 'wmts' in U:return r.fulfill(path=os.path.dirname(os.path.abspath(__file__))+'/tile.png')
        if 'overpass' in U:
            n=sum('overpass' in x for x in rq)
            return r.fulfill(status=504,body='x') if n==1 else r.fulfill(status=200,content_type='application/json',body=json.dumps(dict(elements=EL)),headers={'Access-Control-Allow-Origin':'*'})
        if 'nominatim' in U:return r.fulfill(status=200,content_type='application/json',body='[{"lat":"45.885","lon":"10.841"}]',headers={'Access-Control-Allow-Origin':'*'})
        r.abort()
    g.route('**/*',h);g.goto('http://ap.test/index.html');g.evaluate("d=>localStorage.setItem('ap-data',JSON.stringify(d))",data());g.reload();g.wait_for_timeout(1200);return b,g,er,rq
with sync_playwright() as p:
    b,g,er,rq=go(p,True);ev=g.evaluate
    def s(k):g.wait_for_timeout(900);g.screenshot(path=BILD+f'c_{k}.png')
    ev("A.com({dataset:{v:'karte'}})");ev("A.kreg({dataset:{v:'eu'}})");s('u1');ev("K.z=7.3;K.x=kX(10.8);K.y=kY(45.7);kGo()");s('u2')
    ev("""sample=Object.assign(async(t,o)=>{window.PT=t;return{text:'Hier: '+JSON.stringify({ort:{n:'Riva del Garda, Italien',la:45.885,lo:10.841},liste:[{n:'Palestra Uno',k:'gym',la:45.888,lo:10.846,ad:'Via Roma 1',h:'Mo-Fr 7-22',p:'10 €',web:'https://x.it'},{n:'Strand <i>Sabbioni</i>',k:'bad',la:null,lo:null},{n:'Weit weg',k:'platz',la:12,lo:12},{n:'Komisch',k:'gibtsnicht',la:45.88,lo:10.83}]})}},{limits:async()=>({webSearch:true})})""")
    g.fill('#ks-o','Riva del Garda');g.press('#ks-o','Enter');g.wait_for_timeout(700);print('Claude',ev("$('msg').textContent"),ev("kLive.orte().map(o=>[o.n,o.k,o.la.toFixed(3),o.lo.toFixed(3)].join()).join(' | ')"));s('u3')
    ev("openS('ort',{id:kLive.orte()[0].id})");s('u4');g.click('[data-sh=ortb]');g.fill('#o-p','12 €');g.click('[data-act=kosp]');g.wait_for_timeout(300);print('Preis',ev("kLive.orte()[0].p+' '+ort(kLive.orte()[0].id).p"));ev("closeS()")
    g.select_option('#ks-k','bad');g.click('[data-act=kmehrs]');g.wait_for_timeout(500);print('mehr',ev("$('msg').textContent"),ev("PT.includes('Diese kenne ich')"));g.reload();g.wait_for_timeout(1000);print('bleibt',ev("kLive.orte().length"),'an',ev("kLive.an"),[x for x in rq if 'fonts' not in x],er);b.close()
    b,g,er,rq=go(p,False);ev=g.evaluate;ev("A.com({dataset:{v:'karte'}})");g.wait_for_timeout(700);ev("closeS()");s('u5');g.fill('#ks-o','Riva');g.press('#ks-o','Enter');g.wait_for_timeout(1500);print('Live',ev("$('klm').textContent"),ev("kLive.osm.size"));g.wait_for_timeout(15500);print(ev("[...kLive.osm.values()].map(o=>o.n+'/'+o.k+'/'+o.h.slice(0,24)+'/'+o.p+'/'+o.x).join(' | ')"));ev("$('km').scrollIntoView({block:'center'})");s('u6');n=len([x for x in rq if 'overpass' in x]);ev("K.x+=300;kGo()");g.wait_for_timeout(1200);print('kein Doppel',n,len([x for x in rq if 'overpass' in x]))
    ev("openS('ort',{id:'on4'})");s('u7')
    for t in["24/7","Mo-Su 08:00-20:00; PH off","Mo-Fr 9:00-12:00,14:00-18:00; We off","Fr-Mo 10:00-02:00","sunrise-sunset","Mo 08:00+"]:print(t,'=>',ev("t=>kLive.zeiten(t)",t))
    print(er);b.close()
    b,g,er,rq=go(p,True,320);g.evaluate("A.com({dataset:{v:'karte'}})");g.wait_for_timeout(400);print('320',g.evaluate("document.documentElement.scrollWidth"),er);b.close()
