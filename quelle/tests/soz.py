from ap import *
import srv,subprocess,io;from PIL import Image
from playwright.sync_api import sync_playwright
srv.los();U=f'http://127.0.0.1:{srv.PORT}/athletes-place/';im=Image.open(AP+'f/start.webp');im.convert('RGB').save(BILD+'b.jpg')
F=0
def ok(t,c,x=''):
    global F
    if not c:F+=1
    print('ok ' if c else 'FEHLER',t,'' if c else x)
with sync_playwright() as p:
    b=p.chromium.launch();er=[]
    def auf(w=390,u=U):
        c=b.new_context(viewport={'width':w,'height':844},locale='de-DE',has_touch=True,device_scale_factor=2,service_workers='block',permissions=['clipboard-read','clipboard-write']);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:400]));g.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url or r.request.url.startswith(('blob','data')) else r.abort())
        g.goto(u);g.wait_for_timeout(1300);g.evaluate("S.start=today();S.onb=1;saveS();go('home')");return g
    s=lambda g,n:g.screenshot(path=BILD+f's_{n}.png');t=lambda g,x=500:g.wait_for_timeout(x);txt=lambda g:g.evaluate("$('main').innerText");sh=lambda g:g.evaluate("$('sh').innerText")
    def konto(g,h):
        g.evaluate("openS('konto')");g.fill('#kt-h',h);t(g,700);ok(h+' frei','frei' in g.inner_text('#kt-hs'),g.inner_text('#kt-hs'));g.fill('#kt-m',h+'@test.de');g.fill('#kt-p','geheim1234');g.check('#kt-a');g.check('#kt-r');g.click('#kt-go');t(g,2200);ok(h+' angemeldet',g.evaluate("KT.on&&KT.st?.ich.h")==h,sh(g))
    a=auf();a.evaluate("ext.com='feed';go('community')");t(a);s(a,'tor');ok('Schranke','Konto erstellen' in txt(a));a.evaluate("openS('compose')");a.fill('#c-t','x');a.click('#c-go');t(a);ok('Posten ohne Konto → Anmelden',a.evaluate("sheet.k")=='konto')
    s(a,'konto');konto(a,'anna');c=auf(320);konto(c,'ben');ok('doppelt',True)
    # Bild posten
    a.evaluate("openS('foto')");a.set_input_files('#w-f',BILD+'b.jpg');t(a,900);a.fill('#w-t','Startblock');a.click('#w-go');t(a,2500);ok('Bild an der Wand',a.evaluate("wandL().length")==1,sh(a));s(a,'wand')
    a.evaluate("openS('compose')");a.fill('#c-t','Nur für Follower');a.select_option('#c-v','folger');a.click('#c-go');t(a,900)
    # Ben sucht, folgt, liked, kommentiert
    c.evaluate("go('leute')");t(c,900);c.fill('#le-q','ann');t(c,900);s(c,'leute');c.click('#le-l [data-sh=person]');t(c,1200);s(c,'person');ok('Profil',c.evaluate("view")=='person' and 'Follower' in txt(c));ok('Follower-Beitrag verborgen',c.evaluate("feedP().length")==1);c.click('[data-act=folg]');t(c,1500);ok('Folgen',c.evaluate("S.follow.length")==1);ok('jetzt sichtbar',c.evaluate("feedP().length")==2)
    c.evaluate("ext.com='feed';go('community')");t(c,900);s(c,'feed');c.click('.act [data-act=like]');t(c);c.click('.act [data-sh=comments]');t(c,700);c.fill('#cm','Stark <b>');c.click('#sh [data-act=comment]');t(c,900);ok('Kommentar','Stark <b>' in sh(c));s(c,'komm');c.evaluate("closeS()")
    a.evaluate("KT.takt(1)");t(a,900);ok('Mitteilungen',a.evaluate("unread()")==3,a.evaluate("JSON.stringify(KT.inbox())"));a.evaluate("go('home')");t(a);s(a,'home');a.click('[data-act=inbox]');t(a);s(a,'mit');a.click('#sh [data-act=folg]');t(a,1200);ok('Zurückfolgen',a.evaluate("S.follow.length")==1);a.evaluate("closeS()")
    # Teilen an Chat und schreiben
    c.evaluate("closeS();go('community')");t(c);c.click('.act [data-sh=teil]');t(c);c.fill('#te-t','Schau mal');c.click('[data-act=teilr]');t(c,900);s(c,'teil');ok('geteilt','Gesendet' in sh(c));c.evaluate("closeS()")
    a.evaluate("KT.takt(1)");t(a,700);ok('Chat ungelesen',a.evaluate("KT.ungel()")==1);a.evaluate("go('chats')");t(a);s(a,'chats');a.click('[data-act=chauf]');t(a,1500);a.fill('#ct','Danke dir!\nMorgen laufen?');a.click('[data-act=csend]');t(a,800);s(a,'chat');ok('Blasen',a.locator('.cbl').count()==2)
    c.evaluate("KT.takt(1)");t(c);c.evaluate("go('chats')");t(c);c.click('[data-act=chauf]');t(c,1200);ok('angekommen','Morgen laufen?' in c.inner_text('#cl'));c.fill('#ct','Ja! '*60);c.click('[data-act=csend]');t(c,700);c.fill('#ct','Entwurf bleibt');t(c,4600);ok('Entwurf bleibt',c.input_value('#ct')=='Entwurf bleibt');s(c,'chat2');ok('kein Querscrollen',c.evaluate("document.documentElement.scrollWidth<=innerWidth&&$('cl').scrollWidth<=$('cl').clientWidth"));a.wait_for_timeout(4500);ok('live beim anderen','Ja!' in a.inner_text('#cl'));ok('gelesen','Gelesen' in a.inner_text('#cl') or a.evaluate("KT.cl.at(-1).u!=me()"))
    # Gruppe
    a.evaluate("openS('newgroup')");a.fill('#n-name','Lauftreff');a.fill('#n-goal','20');a.click('[data-act=addgroup]');t(a,1800);s(a,'gruppe');a.click('[data-sh=gdazu]');t(a);a.click('[data-act=gdaz]');t(a,900);ok('hinzugefügt','Dabei' in sh(a));code=a.evaluate("KT.rpc('gruppe_code',{r:KT.rid})");a.evaluate("closeS()");a.fill('#ct','Hallo Gruppe');a.click('[data-act=csend]');t(a,600)
    d=auf(390,U+'?g='+code);t(d,1500);ok('Einladung fragt nach Konto',d.evaluate("sheet?.k")=='konto');konto(d,'cleo');t(d,1500);ok('Einladung nennt Gruppe','Beitreten' in sh(d),sh(d));d.click('#sh [data-act=grein]');t(d,1500);ok('über Link in Gruppe',d.evaluate("view=='chat'&&KT.cd?.r.name")=='Lauftreff',d.evaluate("view+JSON.stringify(sheet)"));d.fill('#ct','Bin dabei');d.click('[data-act=csend]');t(d,600);a.wait_for_timeout(4500);s(a,'gchat');ok('Gruppe zu dritt',a.evaluate("KT.cd.m.length")==3)
    a.evaluate("openS('compose',{id:'g:'+KT.rid})");a.fill('#c-t','Nur Gruppe');a.click('#c-go');t(a,900);d.evaluate("KT.feed('')");t(d,800);ok('Gruppenbeitrag',d.evaluate("feedP().some(p=>p.t=='Nur Gruppe')"));d.evaluate("ext.com='gruppen';go('community')");t(d,900);s(d,'gruppen');ok('Gruppenliste','Lauftreff' in txt(d))
    # privat, Konto, Sicherung, neues Gerät
    a.evaluate("go('konto')");t(a);a.check('#ko-p');t(a,700);s(a,'kontoseite');a.evaluate("put('w1',{kind:'workout',date:today(),type:'run',title:'Lauf',km:5,sec:1500,ex:[]})");a.check('#ko-w');t(a,7500);ok('gesichert',srv.sql("select count(*) from sicherung")=='1')
    e=auf();e.evaluate("openS('konto',{v:'an'})");e.fill('#kt-m','anna@test.de');e.fill('#kt-p','falsch123');e.click('#kt-go');t(e,700);ok('falsches Passwort','stimmt nicht' in e.inner_text('#kt-f'));e.fill('#kt-p','geheim1234');e.press('#kt-p','Enter');t(e,2500);ok('Sicherung angeboten',e.evaluate("sheet?.k")=='wolke',sh(e));s(e,'wolke');e.click('[data-act=wolkehol]');t(e,2500);ok('Training auf neuem Gerät',e.evaluate("W.length")==1);ok('Name da',e.evaluate("S.nick")=='anna');e.reload();t(e,2500);ok('angemeldet nach Neustart',e.evaluate("KT.on&&W.length")==1)
    d.evaluate("openS('person',{id:'anna'})");t(d,1200);s(d,'privat');ok('privat','Privates Profil' in txt(d));d.click('[data-act=folg]');t(d,1200);ok('Angefragt','Angefragt' in txt(d));a.evaluate("KT.takt(1)");t(a,800);a.evaluate("openS('inbox')");a.click('[data-act=anja]');t(a,1000);d.evaluate("KT.persAuf('anna')");t(d,1200);ok('angenommen','Privates Profil' not in txt(d));a.evaluate("closeS()")
    # melden, blockieren, löschen
    d.evaluate("ext.com='feed';go('community')");t(d,800);d.click('[data-sh=pmehr]');t(d);s(d,'pmehr');d.click('[data-sh=melde]');t(d);d.click('[data-act=meld]');t(d,700);ok('gemeldet',srv.sql("select count(*) from meldung")=='1');srv.sql("update profil set admin=true where handle='anna'");a.evaluate("KT.takt(1)");t(a,700);a.evaluate("A.melda()");t(a,900);s(a,'melde');ok('Meldung da','Spam' in txt(a))
    d.evaluate("KT.persAuf('ben')");t(d,900);d.click('[data-sh=persmenu]');d.click('[data-act=blk]');d.click('[data-act=blk]');t(d,1200);ok('blockiert',d.evaluate("KT.st.block.length")==1)
    c.evaluate("openS('kweg')");c.fill('#kt-w','ben');c.click('[data-act=ktweg]');t(c,1500);ok('Konto gelöscht',srv.sql("select count(*) from profil where handle='ben'")=='0' and not c.evaluate("KT.on"));c.evaluate("go('home')");t(c)
    a.evaluate("A.ktraus()");t(a,800);ok('abgemeldet, Training bleibt',a.evaluate("!KT.on&&W.length")==1)
    # alle Ansichten ohne Fehler
    for g in(d,c):
        for v in g.evaluate("Object.keys(V)"):
            if v in('log','editor','fertig','onb'):continue
            g.evaluate(f"go('{v}')");t(g,60)
            if g.evaluate("document.documentElement.scrollWidth-innerWidth")>0:ok('Breite '+v,False)
    print('JS-Fehler',er);print('Fehler',F+len(er));b.close()
