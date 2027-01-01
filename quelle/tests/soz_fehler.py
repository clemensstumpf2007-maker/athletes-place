# Konten und Community, wenn etwas schiefgeht. Aufruf: python3 soz_fehler.py [mail netz feind geraete gast viel]
import sys,json
from sozf import *
X=srv.X;srv.los();teil=set(sys.argv[1:])
def an(n):return not teil or n in teil
OFF="Object.defineProperty(navigator,'onLine',{get:()=>false,configurable:true})"
def netz(g,a):
    g.context.set_offline(not a)
def mail(b):
    X['mail']=True;a=auf(b,w=320);form(a,'mia');ok('Mail angekündigt',warte(a,"sheet?.k=='kmail'") and 'mia@test.de' in sh(a),sh(a));a.wait_for_timeout(900);a.screenshot(path=BILD+'mail.png')
    ok('noch einmal erst nach Pause',a.is_disabled('#kt-no'));a.click('[data-act=ktfert]');ok('noch nicht bestätigt',warte(a,"$('kt-f').textContent.includes('Noch nicht')"))
    # Link in einem anderen Browser: Name ist schon bekannt, kein zweites Formular
    c=auf(b,U+srv.mail());ok('Link im anderen Browser',warte(c,"KT.on&&KT.st?.ich.h=='mia'") and not c.evaluate("sheet"),sh(c));ok('Zeichen nicht in der Adresse','token' not in c.url)
    a.click('[data-act=ktfert]');ok('zurück in der App angemeldet',warte(a,"KT.on&&KT.st?.ich.h=='mia'"),sh(a))
    d=auf(b);form(d,'mia2');t=srv.mail();d.evaluate("closeS()");d.goto(U+t.replace('access_token=','x='));
    f=auf(b);f.evaluate("openS('konto')");f.fill('#kt-h','neumia');f.fill('#kt-m','mia@test.de');f.fill('#kt-p','geheim1234');f.check('#kt-a');f.check('#kt-r');f.click('[data-act=regeln]');ok('Regeln im Fenster','Sei fair' in sh(f));f.click('#sh [data-sh=konto]');ok('Eingaben bleiben',f.input_value('#kt-h')=='neumia' and f.input_value('#kt-p')=='geheim1234' and f.is_checked('#kt-a'));f.click('#kt-go');ok('Adresse vergeben',warte(f,"$('sh').innerText.includes('schon ein Konto. Melde')"),sh(f))
    f.evaluate("closeS()");rein(f,'mia','falsch999');ok('falsches Passwort',warte(f,"$('kt-f').textContent.includes('stimmt nicht')"));f.click('[data-act=ktpw]');warte(f,"$('kt-f').textContent.includes('unterwegs')");f.goto(U+srv.mail('recovery'));ok('neues Passwort',warte(f,"sheet?.k=='pwneu'"));f.wait_for_timeout(1500);ok('bleibt offen',f.evaluate("sheet?.k")=='pwneu');f.fill('#kt-p','neues12345');f.click('#kt-go');ok('geändert',warte(f,"!sheet"));f.evaluate("A.ktraus()");rein(f,'mia','neues12345');ok('Anmelden mit neuem',warte(f,"KT.on"))
    for q,w in(('#error=access_denied&error_code=otp_expired','abgelaufen'),('?error=access_denied&error_code=otp_expired','abgelaufen'),('?code=abc','bestätigt')):
        g=auf(b,U+q,start=False);ok('Link '+q[:12],warte(g,"sheet?.k=='konto'") and w in sh(g),sh(g)[:200])
    # Link eines fremden Kontos darf nicht still umschalten
    i,m=srv.sql("select id||'|'||email from auth.users where email='mia2@test.de'").split('|');srv.POST.append((i,m));f.goto('about:blank');f.goto(U+srv.mail());ok('fremder Link fragt',warte(f,"sheet?.k=='kwechs'") and f.evaluate("KT.st?.ich.h||KT.ses().m").startswith('mia'));f.screenshot(path=BILD+'kwechs.png');f.click('[data-act=ktwj]');ok('gewechselt',warte(f,"KT.on&&KT.st?.ich.h=='mia2'"),f.evaluate("JSON.stringify([KT.st?.ich,sheet])"))
    X['mail']=False
def netzf(b):
    a=konto(b,'nora');c=konto(b,'otto');i=c.evaluate("me()");a.evaluate(f"KT.rpc('folgen',{{w:'{i}',an:true}})");c.evaluate("KT.rpc('folgen',{w:'%s',an:true})"%a.evaluate("me()"))
    # abgelaufen, 8 Anfragen zugleich
    X['abgelaufen'].add(a.evaluate("KT.ses().t"));X['zahl'].clear();a.evaluate("Promise.all([1,2,3,4,5,6,7,8].map(()=>KT.rpc('gruppen')))");ok('einmal erneuert',X['zahl'].get('token')==1,X['zahl'])
    # offline schreiben, App schließen, wieder öffnen
    a.evaluate(f"KT.rpc('dm',{{w:'{i}'}}).then(r=>KT.chatAuf(r))");warte(a,"KT.cd");netz(a,0);a.fill('#ct','Eins');a.click('[data-act=csend]');a.fill('#ct','Zwei');a.click('[data-act=csend]');a.fill('#ct','Entwurf');a.wait_for_timeout(800);ok('wartet sichtbar','Wartet auf Empfang' in a.inner_text('#cl'),a.inner_text('#cl'));a.screenshot(path=BILD+'offline_chat.png')
    a.evaluate("newPost({t:'Ohne Netz geschrieben'});ext.com='feed';go('community')");a.wait_for_timeout(600);ok('Beitrag wartet','sobald der Server' in a.inner_text('#main'));a.screenshot(path=BILD+'offline_feed.png')
    r=a.evaluate("KT.rid");k=a.context;a.close();a=auf(b,c=k,start=False) if False else None
    k.set_offline(False);a=auf(b,c=k,start=False);ok('nach Neustart gesendet',warte(a,"KT.fest&&!KT.AUS().length"));ok('genau einmal',srv.sql("select count(*)||'/'||string_agg(t,',' order by id) from nachricht")=='2/Eins,Zwei' and srv.sql("select count(*) from post")=='1',srv.sql("select string_agg(t,',') from nachricht"));a.evaluate("r=>KT.chatAuf(r)",r);warte(a,"KT.cd");ok('Entwurf noch da',a.input_value('#ct')=='Entwurf')
    # Antwort geht verloren: nicht doppelt
    X['verlier'].append('senden');a.fill('#ct','Nur einmal');a.click('[data-act=csend]');a.wait_for_timeout(1500);a.evaluate("KT.takt(1)");ok('verlorene Antwort',warte(a,"!KT.AUS().length"));a.wait_for_timeout(500);ok('eine Nachricht',srv.sql("select count(*) from nachricht where t='Nur einmal'")=='1' and a.locator('.cbl:has-text("Nur einmal")').count()==1,a.inner_text('#cl'))
    X['verlier'].append('posten');a.evaluate("newPost({t:'Post einmal'})");a.wait_for_timeout(1200);a.evaluate("KT.takt(1)");warte(a,"!KT.AUS().length");ok('ein Beitrag',srv.sql("select count(*) from post where d->>'t'='Post einmal'")=='1')
    # langsam: 3 s je Antwort, Blase nicht doppelt
    X['warte']=3;a.fill('#ct','Langsam');a.click('[data-act=csend]');h=0
    for _ in range(24):a.wait_for_timeout(300);h=max(h,a.locator('.cbl:has-text("Langsam")').count())
    ok('langsam ohne Doppel',h==1,h);X['warte']=0;warte(a,"!KT.AUS().length")
    # Respekt zurücknehmen, wenn es nicht geht
    a.evaluate("ext.com='feed';go('community');KT.feed('')");a.wait_for_timeout(900);X['status']=500;p=a.evaluate("feedP()[0].id");a.evaluate("p=>A.like({dataset:{id:p}})",p);a.wait_for_timeout(1500);ok('Respekt zurück',a.evaluate("p=>!myLk(p)&&liked(p)==0",p));ok('Pause ruhig gemeldet','Server macht gerade Pause' in a.inner_text('#main'));a.screenshot(path=BILD+'pause.png')
    for v,w in(("KT.lt=null;KT.gl=null;ext.com='gruppen';go('community')",'Noch einmal'),("KT.persAuf('otto')",'Noch einmal'),("openS('folgl',{v:'fans',u:me()})",'Noch einmal')):a.evaluate(v);a.wait_for_timeout(1200);ok('kein endloses Laden '+w,w in a.inner_text('#main')+sh(a) and 'Lädt' not in sh(a),a.inner_text('#main')[:300])
    a.evaluate("closeS();A.comment&&openS('comments',{id:'%s'})"%p);a.wait_for_timeout(900);a.fill('#cm','Kommentar bleibt');a.click('#sh [data-act=comment]');a.wait_for_timeout(700);a.evaluate("closeS();openS('comments',{id:'%s'})"%p);ok('Kommentar bleibt',a.input_value('#cm')=='Kommentar bleibt')
    X['zahl'].clear();a.wait_for_timeout(9000);ok('bremst sich',sum(X['zahl'].values())<=6,X['zahl']);X['status']=0;a.evaluate("closeS();KT.takt(1)");a.wait_for_timeout(1500);ok('Hinweis weg',not a.evaluate("!!$('hinw')"))
    X['status']=429;a.evaluate("KT.takt(1)");a.wait_for_timeout(500);ok('429 meldet nicht ab',a.evaluate("KT.on"));X['status']=0
    # zwei Fenster, abgemeldet in einem
    z=auf(b,c=k,start=False);warte(z,"KT.fest");X['zahl'].clear();z.evaluate("newPost({t:'Zwei Fenster'})");a.evaluate("KT.leeren()");z.wait_for_timeout(1500);ok('zwei Fenster, ein Beitrag',X['zahl'].get('posten')==1,X['zahl']);z.evaluate("A.ktraus()");ok('anderes Fenster folgt',warte(a,"mode!='wait'&&!KT.on"));ok('Training bleibt',a.evaluate("!!S.onb"))
    # widerrufen
    X['widerrufen']=True;X['abgelaufen'].add(c.evaluate("KT.ses().t"));c.evaluate("newPost({t:'Nicht verloren'})");ok('bittet um Anmeldung',warte(c,"sheet?.k=='konto'") and 'nichts verloren' in sh(c));c.screenshot(path=BILD+'abgelaufen.png');X['widerrufen']=False;rein(c,'otto');ok('danach gesendet',warte(c,"KT.fest&&!KT.AUS().length") and srv.sql("select count(*) from post where d->>'t'='Nicht verloren'")=='1')
def feind(b):
    a=konto(b,'paul');q='"><img src=x onerror=window.BOESE=1>\'`${1}<script>window.BOESE=1</script>';Q="'"+q.replace("'","''")+"'"
    u=srv.sql("insert into auth.users(email) values('boese@x') returning id");srv.rpc(u,'konto_neu',h='boese',n='x',alt=True)
    w=json.dumps({'sports':[q],'region':{'lk':q,'bl':'Bayern','land':q},'lifts':{'bench':{'kg':q,'s':q},'squat':None,q:{'kg':5}},'runs':{'r5':{'sec':q,'s':q}},'week':{'m':q,'n':q,'km':{'a':1}},'d':{'laufen':{'z5':[q,q,q],'k5':'x'},'krafttraining':7},'dj':q}).replace("'","''")
    srv.sql(f"update profil set nick={Q},bio={Q},pub=true,pic={Q},pv='abc',cover='x',werte='{w}'::jsonb where id='{u}'")
    srv.sql(f"insert into post(id,by,k,ty,d,sicht) values('boese1','{u}','post','',jsonb_build_object('t',{Q}::text,'b',{Q}::text,'sp',{Q}::text,'r',{Q}::text),'alle'),('boese2','{u}','clip','video',jsonb_build_object('t','v','m',{Q}::text,'sp',{Q}::text),'alle'),('boese3','{u}','story','image',jsonb_build_object('t',{Q}::text,'sp',{Q}::text,'m','{u}/abcdef12.jpg'),'alle'),('boese4','{u}','pr','',jsonb_build_object('t',jsonb_build_object('a',1)),'alle')")
    i=a.evaluate("me()");r=srv.rpc(u,'gruppe_neu',p={'name':q,'desc':q,'offen':True},wen=[]);srv.rpc(u,'kommentieren',pid='boese1',txt=q);srv.rpc(u,'folgen',w=i,an=True);d=srv.rpc(u,'dm',w=i);srv.rpc(u,'senden',r=d,txt=q,p=None);srv.sql(f"insert into mitteilung(fuer,von,art,ziel,t) values('{i}','{u}','gruppe',{Q},{Q}),('{i}','{u}',{Q},'','x')");srv.rpc(i,'gruppe_rein',r=r,code=None);srv.rpc(u,'senden',r=r,txt=q,p='boese1')
    for c_,x in(('routes',{'name':q,'pts':'x','type':q,'km':q}),('routes',{'name':q,'pts':[50,10,50.1,10.1],'type':q,'km':5,'date':q}),('gyms',{'name':q,'place':{'a':1},'la':q,'lo':q}),('dishes',{'name':q,'ing':{q:100},'diet':q}),('dishes',{'name':q,'ing':{'Haferflocken':'x'},'slot':9}),('spots',{'n':q,'h':q,'web':'javascript:alert(1)','la':50,'lo':10.2,'k':q,'m':q,'sp':q}),('spots',None)):srv.sql(f"insert into dok(c,id,by,d) values('{c_}','x{abs(hash(str(x)))}','{u}','{json.dumps(x).replace(chr(39),chr(39)*2)}'::jsonb)")
    srv.sql(f"insert into dok(c,id,by,d) values('ratings','{u}','{u}','{json.dumps({'r':{'gym:x':{'s':q,'x':q},'route:x':{'s':5,'x':q}}}).replace(chr(39),chr(39)*2)}'),('efforts','{u}','{u}','{json.dumps({'t':{'x':{'sec':q,'date':q}}}).replace(chr(39),chr(39)*2)}')")
    a.reload();warte(a,"KT.fest");a.evaluate("KT.stand();KT.feed('video');KT.feed('image');KT.rang()");a.wait_for_timeout(1500);ok('Daten sind da',a.evaluate("feedP().length")>=2,a.evaluate("JSON.stringify(Object.keys(COM.posts))"))
    for v in a.evaluate("Object.keys(V)"):
        if v in('log','editor','fertig','onb','chat'):continue
        a.evaluate("v=>go(v)",v);a.wait_for_timeout(120)
    for v in('fyp','wand','feed','rang','gruppen','karte'):a.evaluate("v=>{ext.com=v;go('community')}",v);a.wait_for_timeout(500)
    a.evaluate("KT.persAuf('boese')");a.wait_for_timeout(900);a.screenshot(path=BILD+'boese.png')
    for s_ in(f"'comments',{{id:'boese1'}}","'inbox'","'teil',{id:'boese1'}","'pmehr',{id:'boese1'}","'mark',{id:'boese1'}",f"'persmenu',{{id:'{u}'}}","'neuchat'",f"'folgl',{{v:'fans',u:me()}}"):a.evaluate(f"openS({s_})");a.wait_for_timeout(500)
    a.evaluate(f"closeS();A.story({{dataset:{{id:'{u}'}}}})");a.wait_for_timeout(300);a.evaluate("svX()")
    for x in(d,r):a.evaluate("x=>KT.chatAuf(x)",x);a.wait_for_timeout(900)
    a.evaluate("openS('ginfo')");a.wait_for_timeout(500)
    ok('kein fremdes Skript',not a.evaluate("window.BOESE||document.querySelectorAll('img[src=x]').length"));srv.sql(f"update profil set admin=true where id='{i}'");srv.rpc(i,'melden',art='post',ziel='boese1',grund=q,txt=q);a.evaluate("A.melda()");a.wait_for_timeout(900);ok('auch nicht in Meldungen',not a.evaluate("window.BOESE||document.querySelectorAll('img[src=x]').length"));ok('ohne Fehler',not er,er)
    ok('Zeichen nicht in Sicherung',a.evaluate("!JSON.stringify(S).includes(KT.ses().t)&&!JSON.stringify(localStorage.getItem('ap-data')).includes('tok-')"))
def geraete(b):
    from daten import schwer
    a=auf(b);D=schwer();a.evaluate("d=>{localStorage.setItem('ap-data',JSON.stringify(d))}",D);a.reload();a.wait_for_function("mode!='wait'");form(a,'rita');warte(a,"KT.fest");n=a.evaluate("W.length")
    a.evaluate("C=[{id:'c1',kind:'check',date:today(),ex:'bench',res:'Clean'}];go('konto')");a.check('#ko-w');ok('gesichert',warte(a,"localStorage['ap-wd']=='0'",20000))
    c=auf(b);rein(c,'rita');ok('Sicherung angeboten',warte(c,"sheet?.k=='wolke'"));t=c.evaluate("()=>{const t=performance.now();return A.wolkehol(document.querySelector('#sh [data-act=wolkehol]')).then(()=>performance.now()-t)}");ok('alles da, auch Checks',c.evaluate("[W.length,C.length]")==[n,1],c.evaluate("[W.length,C.length]"));print('   geholt in',round(t),'ms,',n,'Trainings')
    # sofort schließen: geht beim nächsten Öffnen raus
    c.evaluate("put('wneu',{kind:'workout',date:today(),type:'run',title:'Zweites Gerät',km:5,sec:1500,ex:[]})");k=c.context;c.close();c=auf(b,c=k,start=False);ok('nachgereicht',warte(c,"KT.fest&&localStorage['ap-wd']=='0'",20000) and 'wneu' in srv.sql("select d->>'W' from sicherung"))
    a.evaluate("del('h5');put('waaa',{kind:'workout',date:today(),type:'run',title:'Erstes',km:6,sec:1700,ex:[]})");ok('zusammengeführt',warte(a,"localStorage['ap-wd']=='0'&&W.some(w=>w.id=='wneu')",30000));x=srv.sql("select d->>'W' from sicherung");ok('beide im Konto','waaa' in x and 'wneu' in x and '"h5"' not in x);c.reload();ok('anderes Gerät zieht nach',warte(c,"W.some(w=>w.id=='waaa')&&!W.some(w=>w.id=='h5')",20000))
    # Name auf einem Gerät geändert: das andere überschreibt ihn nicht
    a.evaluate("S.nick='Rita neu';saveS();sync()");a.wait_for_timeout(2500);c.evaluate("KT.stand()");c.wait_for_timeout(900);c.evaluate("S.pub=true;saveS();sync()");c.wait_for_timeout(2500);ok('Name bleibt neu',srv.sql("select nick from profil where handle='rita'")=='Rita neu' and c.evaluate("S.nick")=='Rita neu')
    # anderes Konto auf demselben Gerät
    srv.rpc(None,'handle_frei',h='x');e=konto(b,'sven');e.close();c.evaluate("A.ktraus()");rein(c,'sven');ok('fragt nach fremdem Training',warte(c,"sheet?.k=='wechsel'"),c.evaluate("JSON.stringify([sheet,S.kid,W.length])"));c.screenshot(path=BILD+'wechsel.png');ok('nichts geteilt',srv.sql("select werte::text from profil where handle='sven'")=='{}');c.click('[data-act=frweg]');c.click('[data-act=frweg]');ok('weg',c.evaluate("W.length")==0 and c.evaluate("S.wolke")==0)
def gast(b):
    for w in(390,320):
        a=auf(b,w=w)
        for v in('wand','feed','gruppen','fyp'):a.evaluate("v=>{ext.com=v;go('community')}",v);a.wait_for_timeout(700);a.screenshot(path=BILD+f'gast_{v}_{w}.png',full_page=v=='wand');ok(f'Gast {v} {w}',a.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        a.evaluate("openS('konto')");a.wait_for_timeout(300);a.screenshot(path=BILD+f'konto_{w}.png')
def viel(b):
    a=konto(b,'tom');i=a.evaluate("me()");srv.sql(f"insert into auth.users(email) select 'viel'||g||'@x' from generate_series(1,200) g;insert into profil(id,handle,nick,pub,pic,pv) select id,replace(split_part(email,'@',1),'.',''),'Viele '||email,true,'data:image/jpeg;base64,'||repeat('A',16000),'aa' from auth.users where email like 'viel%@x';insert into folgt(von,zu,ok) select id,'{i}',true from profil where handle like 'viel%';insert into post(id,by,k,ty,d,sicht,at) select 'viel'||g,(select id from profil where handle='viel'||(g%200+1)),'post','',jsonb_build_object('t','Beitrag '||g),'alle',now()-g*interval '1 minute' from generate_series(1,500) g")
    v=srv.sql("select id from profil where handle='viel1'");r=srv.rpc(v,'dm',w=i);srv.sql(f"insert into nachricht(raum,by,t,at) select '{r}',case when g%2=0 then '{i}'::uuid else '{v}'::uuid end,'Nachricht '||g,now()-(1000-g)*interval '1 minute' from generate_series(1,1000) g")
    X['bytes']=0;X['zahl'].clear();a.reload();warte(a,"KT.fest");a.wait_for_timeout(2500);print('   Start:',X['bytes']//1024,'KB',X['zahl']);X['zahl'].clear();X['bytes']=0;a.evaluate("go('home')");a.wait_for_timeout(60000);print('   60 s Startseite:',X['bytes']//1024,'KB',X['zahl']);ok('wenig Anfragen',sum(X['zahl'].values())<=5,X['zahl'])
    a.evaluate("ext.com='feed';go('community')");a.wait_for_timeout(900);n=0
    while a.locator('[data-act=moref]').count() and n<45:a.locator('[data-act=moref]').click();a.wait_for_timeout(350);n+=1
    ok('500 Beiträge',a.locator('article.post').count()>=500,a.locator('article.post').count());print('   Zeichnen mit 500:',round(a.evaluate("(()=>{const t=performance.now();same();return performance.now()-t})()")),'ms')
    a.evaluate("r=>KT.chatAuf(r)",r);warte(a,"KT.cd");n=0
    while a.locator('[data-act=calt]').count() and n<25:a.locator('[data-act=calt]').click();a.wait_for_timeout(350);n+=1
    ok('1000 Nachrichten',a.locator('.cbl').count()==1000,a.locator('.cbl').count());print('   Neue Nachricht bei 1000:',round(a.evaluate("(()=>{KT.cl=[...KT.cl,{id:9e9,u:me(),t:'x',at:Date.now(),d:null}];const t=performance.now();KT.cDraw(1);$('cl').scrollHeight;return performance.now()-t})()")),'ms')
    a.evaluate("openS('folgl',{v:'fans',u:me()})");ok('200 Follower',warte(a,"document.querySelectorAll('#fo-l .it').length==200"))
with sync_playwright() as p:
    b=p.chromium.launch()
    for n,f in(('mail',mail),('netz',netzf),('feind',feind),('geraete',geraete),('gast',gast),('viel',viel)):
        if an(n):
            print('--',n)
            try:f(b)
            except Exception as e:ok(n+' abgebrochen',False,str(e)[:500])
            for c in b.contexts:c.close()
            X.update(mail=False,warte=0,status=0,widerrufen=False)
    print('JS-Fehler',er);print('Fehler',F[0]+len(er));b.close()
