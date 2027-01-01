import srv;from srv import *
neu();n=[0,0]
def ok(t,c):n[0 if c else 1]+=1;print('' if c else 'FEHLER: ',end='');(None if c else print(t))
def nein(t_,f,*a,**k):
    try:r=f(*a,**k);ok(t_+' '+str(r)[:80],False)
    except Exception as e:ok(t_,True);return str(e)
U={}
for x in 'anna ben cleo dora emil admin'.split():
    U[x]=sql(f"insert into auth.users(email) values('{x}@x.de') returning id");rpc(U[x],'konto_neu',h=x,n=x.title(),alt=True)
a,b,c,d,e,ad=[U[x] for x in 'anna ben cleo dora emil admin'.split()];sql(f"update profil set admin=true where id='{ad}'")
P=lambda u,i,**k:rpc(u,'posten',pid=i,p={'k':'post','t':'Hallo',**k})
feed=lambda u,art='':[x['id'] for x in rpc(u,'feed',art=art,vor=None,n=40)['p']]
# Direkter Zugriff auf Tabellen
for t in sql("select tablename from pg_tables where schemaname='public'").split():
    for r in('anon','authenticated'):
        for q in(f'select * from {t}',f'delete from {t}'):ok(f'{r} {q}',sql(f"set role {r};{q}",ok=False).returncode!=0)
fn=sql("select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='intern' or n.nspname='public' and has_function_privilege('anon',p.oid,'execute')").split('\n')
ok('anon darf nur handle_frei '+str([f for f in fn if not f.startswith('intern')]),[f for f in fn if not f.startswith('intern')]==['handle_frei(text)'])
ok('intern gesperrt',sql("set role authenticated;select intern.ich()",ok=False).returncode!=0)
for f in ['stand','rang','doks','gruppen','meldungen']:nein('anon '+f,rpc,None,f)
# Beiträge und Sichtbarkeit
P(a,'pa01');P(a,'pa02',si='folger');rpc(a,'profil_setzen',p={'privat':True})
ok('privat verborgen',feed(b)==[]);nein('like privat',rpc,b,'gefallen',pid='pa01',an=True);nein('komm privat',rpc,b,'kommentieren',pid='pa01',txt='x');ok('beitrag privat',rpc(b,'beitrag',pid='pa01') is None)
ok('Anfrage',rpc(b,'folgen',w=a,an=True)=='anfrage');ok('noch zu',feed(b)==[]);x=rpc(b,'person',w='anna');ok('Profil zu',x['zu'] and x['posts']==[] and x['folge']=='anfrage')
ok('Liste zu',rpc(b,'liste',w=a,art='fans')['i']==[]);ok('Mitteilung Anfrage',rpc(a,'stand')['mit'][0]['art']=='anfrage')
rpc(a,'anfrage',w=b,ja=True);ok('jetzt offen',set(feed(b))=={'pa01','pa02'});ok('Folgefeed',set(feed(b,'folge'))=={'pa01','pa02'});ok('cleo nicht',feed(c)==[])
rpc(b,'gefallen',pid='pa01',an=True);rpc(b,'gefallen',pid='pa01',an=True);k=rpc(b,'kommentieren',pid='pa01',txt="Stark ' <b>");z=rpc(a,'beitrag',pid='pa01');ok('Zahlen',z['p']['lc']==1 and z['p']['cc']==1 and z['k'][0]['t']=="Stark ' <b>" and 'ml' not in z['p'])
rpc(c,'kommentar_weg',kid=k);ok('fremder Kommentar bleibt',len(rpc(a,'beitrag',pid='pa01')['k'])==1);rpc(a,'kommentar_weg',kid=k);ok('Autor darf',len(rpc(a,'beitrag',pid='pa01')['k'])==0)
nein('fremder Beitrag',P,b,'pa01',t='gehackt');rpc(b,'post_weg',pid='pa01');ok('noch da','pa01' in feed(a));nein('fremde Datei',P,b,'pb01',ty='image',m=a+'/abcdef1.jpg');nein('svg',P,b,'pb02',ty='image',m=b+'/abcdef1.svg');nein('leer',P,b,'pb03',t=' ')
P(b,'pb04',ty='image',m=b+'/abcdef1.jpg',r=1.5,boese='x');ok('Felder gefiltert','boese' not in rpc(b,'beitrag',pid='pb04')['p'])
# Chats
r=rpc(b,'dm',w=a);ok('gleicher Raum',rpc(a,'dm',w=b)==r);rpc(b,'senden',r=r,txt='Hi Anna',p=None);ok('ungelesen',rpc(a,'stand')['chats'][0]['neu']==1);ok('fremder Chat',rpc(c,'chat',r=r,vor=None,nach=None) is None);nein('fremd senden',rpc,c,'senden',r=r,txt='x',p=None)
m=rpc(a,'chat',r=r,vor=None,nach=None);ok('lesen',m['n'][0]['t']=='Hi Anna');ok('gelesen','neu' not in rpc(a,'stand')['chats'][0]);rpc(a,'nachricht_weg',nid=m['n'][0]['id']);ok('fremde Nachricht bleibt',len(rpc(a,'chat',r=r,vor=None,nach=None)['n'])==1);nein('fremde Nachricht melden',rpc,c,'melden',art='nachricht',ziel=str(m['n'][0]['id']),grund='x',txt='')
nein('privaten Beitrag teilen',rpc,c,'senden',r=rpc(c,'dm',w=d),txt='',p='pa01');nein('in fremde Gruppe',rpc,c,'gruppe_rein',r=r,code=None)
r2=rpc(c,'dm',w=d);[rpc(c,'senden',r=r2,txt=str(i),p=None) for i in range(3)];nein('Anfrage höchstens 3',rpc,c,'senden',r=r2,txt='4',p=None);ok('Anfrage markiert',rpc(d,'stand')['chats'][0]['anfrage']);rpc(d,'chat_ok',r=r2);rpc(c,'senden',r=r2,txt='5',p=None)
rpc(d,'blockieren',w=c,an=True);nein('blockiert schreiben',rpc,c,'senden',r=r2,txt='x',p=None);nein('blockiert folgen',rpc,c,'folgen',w=d,an=True);nein('blockiert dm',rpc,c,'dm',w=d);ok('blockiert unsichtbar',rpc(c,'person',w='dora') is None and d not in rpc(c,'suche',w='dora')['i']);P(d,'pd01');ok('blockiert Feed','pd01' not in feed(c));ok('Chat weg',rpc(c,'stand')['chats']==[])
# Gruppen
rpc(c,'folgen',w=b,an=True);g=rpc(b,'gruppe_neu',p={'name':'Lauf','m':'km','goal':50},wen=[c,e]);G=rpc(b,'chat',r=g,vor=None,nach=None);ok('nur Follower hinzugefügt',{x['u'] for x in G['m']}=={b,c});ok('geheim nicht gelistet',g not in rpc(e,'gruppen'));nein('geheim beitreten',rpc,e,'gruppe_rein',r=g,code=None);nein('falscher Code',rpc,e,'gruppe_rein',r=None,code='abc');ok('Code nur Mitglied',rpc(e,'gruppe_code',r=g) is None)
P(b,'pg01',g=g);ok('Gruppenbeitrag','pg01' in feed(c) and 'pg01' not in feed(e) and 'pg01' not in feed(a));nein('Gruppenbeitrag von außen',P,e,'pg02',g=g)
nein('nicht Leitung',rpc,c,'gruppe_setzen',r=g,p={'name':'x'});nein('rauswerfen ohne Leitung',rpc,c,'gruppe_raus',r=g,w=b);cd=rpc(b,'gruppe_code',r=g);rpc(e,'gruppe_rein',r=None,code=cd);ok('per Link drin',g in rpc(e,'gruppen'));rpc(b,'gruppe_raus',r=g,w=e);nein('gesperrt bleibt draußen',rpc,e,'gruppe_rein',r=None,code=cd)
rpc(b,'gruppe_raus',r=g,w=b);ok('Leitung geht über',[x['chef'] for x in rpc(c,'chat',r=g,vor=None,nach=None)['m']]==[True])
# Werte, Dokumente, Sicherung
rpc(e,'profil_setzen',p={'werte':{'lifts':{'bench':{'kg':100}}}});ok('Werte nur freigeschaltet',e not in rpc(c,'rang') and 'lifts' not in rpc(c,'person',w='emil')['p']);rpc(e,'profil_setzen',p={'pub':True});ok('jetzt',e in rpc(c,'rang'))
rpc(e,'dok_setzen',co='gyms',di='y1',p={'name':'G','by':a});ok('Urheber echt',rpc(c,'doks')['gyms']['y1']['by']==e);nein('fremdes Dok',rpc,c,'dok_setzen',co='gyms',di='y1',p={'name':'x'});rpc(c,'dok_weg',co='gyms',di='y1');ok('Dok bleibt','y1' in rpc(c,'doks')['gyms']);nein('fremde Bewertung',rpc,c,'dok_setzen',co='ratings',di=e,p={});nein('Neues nur Leitung',rpc,c,'dok_setzen',co='news',di='n',p={})
rpc(a,'sich_setzen',p={'W':[1]});ok('Sicherung privat',rpc(b,'sich_holen',nur_zeit=False) is None and rpc(a,'sich_holen',nur_zeit=False)['d']=={'W':[1]})
nein('nicht Admin',rpc,b,'meldungen');rpc(c,'melden',art='post',ziel='pb04',grund='Spam',txt='');M_=rpc(ad,'meldungen');ok('Meldung',len(M_)==1 and M_[0]['wer']==b);nein('selbst Admin',rpc,b,'meldung_tun',mid=M_[0]['id'],tun='sperren');rpc(b,'profil_setzen',p={'admin':True,'gesperrt':False});ok('kein Admin',sql(f"select admin from profil where id='{b}'")=='f')
rpc(ad,'meldung_tun',mid=M_[0]['id'],tun='sperren');nein('gesperrt',rpc,b,'stand');ok('Gesperrte unsichtbar',rpc(c,'person',w='ben') is None)
nein('unter 16',rpc,sql("insert into auth.users(email) values('k@x') returning id"),'konto_neu',h='kind',n='',alt=False);nein('Name doppelt',rpc,e,'profil_setzen',p={'handle':'anna'});nein('Bremse',lambda:[rpc(e,'dm',w=a) and rpc(e,'melden',art='person',ziel=a,grund='x',txt='') for _ in range(25)])
rpc(a,'konto_weg');ok('Konto ganz weg',sql(f"select (select count(*) from post where by='{a}')+(select count(*) from nachricht where raum='{r}')+(select count(*) from auth.users where id='{a}')+(select count(*) from sicherung)")=='0')
u=[(x,'storage') for x in(c,)];ok('Speicher eigener Ordner',sql(f"begin;set local role authenticated;select set_config('request.jwt.claim.sub','{c}',true);insert into storage.objects(bucket_id,name) values('medien','{c}/a.jpg');commit;",ok=False).returncode==0);ok('Speicher fremder Ordner',sql(f"begin;set local role authenticated;select set_config('request.jwt.claim.sub','{c}',true);insert into storage.objects(bucket_id,name) values('medien','{e}/a.jpg');commit;",ok=False).returncode!=0)
# ---------- Ab hier jede gefundene Schwäche einzeln, auf einer frischen Datenbank.
# SCHEMA=aenderungen/000_ausgang.sql python3 recht.py zeigt, dass sie im alten Stand wirklich da waren
import time,threading,sys;sys.set_int_max_str_digits(0)
neu();alt_n=n[1]
def pr(t,f):
    try:r=f();ok(t+('' if r else ''),bool(r))
    except Exception as e:ok(t+' | '+str(e).split('\n')[0][:110],False)
def wirft(f,text=''):
    try:f();return False
    except Exception as e:return text in str(e)
def still(f):
    try:return f()
    except Exception as e:return e
def kto(x):
    i=sql(f"insert into auth.users(email) values('{x}@y.de') returning id");rpc(i,'konto_neu',h=x,n=x.title(),alt=True);return i
K={x:kto(x) for x in 'anna ben cleo dora emil fritz gabi hans ines chef'.split()};a,b,c,d,e,f,g_,h,i_,ad=K.values();sql(f"update profil set admin=true where id='{ad}'")
H=lambda wer_,**k:rpc(wer_,'chat',r=k['r'],vor=k.get('vor'),nach=k.get('nach'))
def zugleich(*fs):
    R=[None]*len(fs)
    def l(j):R[j]=still(fs[j])
    T_=[threading.Thread(target=l,args=(j,)) for j in range(len(fs))];[x.start() for x in T_];[x.join() for x in T_];return R
def sitzung(u,rest):
    # Eine eigene Verbindung, damit sich zwei Transaktionen sicher überschneiden
    return lambda:sql(f"begin;set local role authenticated;select set_config('request.jwt.claim.sub','{u}',true) \\g /dev/null\n{rest}")
# Aufbau der Funktionen
q=lambda w:sql(f"select count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in('public','intern') and ({w})")
pr('fester Suchpfad in jeder Funktion',lambda:q("not coalesce(p.proconfig,'{}') @> array['search_path=\"\"']")=='0')
pr('kein zusammengebautes SQL',lambda:q(r"p.prosrc ~* '\\mexecute\\M'")=='0')
pr('niemand außer angemeldeten Konten',lambda:sql("select string_agg(p.proname,' ') from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='intern' and has_function_privilege('anon',p.oid,'execute')")=='')
pr('Nummernkreise zu',lambda:sql("select count(*) from pg_class where relkind='S' and relnamespace='public'::regnamespace and (has_sequence_privilege('authenticated',oid,'usage') or has_sequence_privilege('anon',oid,'usage') or has_sequence_privilege('anon',oid,'update'))")=='0')
pr('Fremdschlüssel haben einen Index',lambda:sql("select string_agg(c.conrelid::regclass||'.'||a.attname,' ') from pg_constraint c join pg_attribute a on a.attrelid=c.conrelid and a.attnum=c.conkey[1] where c.contype='f' and c.connamespace='public'::regnamespace and not exists(select 1 from pg_index i where i.indrelid=c.conrelid and i.indkey[0]=c.conkey[1])")=='')
# Anfragen ohne Konto
def frei(ip,xff='1.1.1.1',n=1):
    k=json.dumps({'cf-connecting-ip':ip,'x-forwarded-for':xff} if ip else {'x-forwarded-for':xff});return sql(f"begin;set local role anon;select set_config('request.headers','{k}',true) \\g /dev/null\n"+"select public.handle_frei('zz_frei') \\g /dev/null\n"*n+"commit;",ok=False).returncode==0
pr('Namensabfrage gebremst',lambda:frei('9.9.9.9',n=120) and not frei('9.9.9.9'));pr('… ein anderer Anschluss darf weiter',lambda:frei('9.9.9.8'));pr('… gefälschter Kopf hilft nicht',lambda:frei('','5.5.5.5, 7.7.7.7',120) and not frei('','6.6.6.6, 7.7.7.7'));pr('… neue IPv6 im selben Block hilft nicht',lambda:frei('2001:db8:1:2::1',n=120) and not frei('2001:db8:1:2:aaaa::9'))
pr('keine Adresse im Klartext',lambda:sql("select count(*) from intern.netz where h like '%9.9.9%'")=='0')
# Zu große Eingaben
pr('riesige Zahl im Beitrag',lambda:(sql(f"begin;set local role authenticated;select set_config('request.jwt.claim.sub','{a}',true) \\g /dev/null\nselect public.posten('zahl1',('{{\"k\":\"post\",\"t\":\"x\",\"r\":1'||repeat('7391',22000)||'}}')::jsonb);commit;"),sql("select pg_column_size(d)<500 from post where id='zahl1'")=='t')[1])
pr('Werte begrenzt',lambda:wirft(lambda:rpc(a,'profil_setzen',p={'werte':{'x':'y'*20000}}),'zu viele'));pr('Profilbild begrenzt',lambda:wirft(lambda:rpc(a,'profil_setzen',p={'pic':'data:image/jpeg;base64,'+'A'*80000}),'geht nicht'))
pr('Sicherung begrenzt',lambda:sql(f"begin;set local role authenticated;select set_config('request.jwt.claim.sub','{a}',true) \\g /dev/null\nselect public.sich_setzen(jsonb_build_object('x',repeat('ab',2100000)));commit;",ok=False).returncode!=0)
pr('Eintrag begrenzt',lambda:wirft(lambda:rpc(a,'dok_setzen',co='gyms',di='gross',p={'n':'y'*9000})))
sql(f"insert into dok(c,id,by,d) select 'gyms','voll'||g,'{i_}','{{}}' from generate_series(1,400) g");pr('Einträge je Konto begrenzt',lambda:wirft(lambda:rpc(i_,'dok_setzen',co='gyms',di='mehr',p={}),'sehr viel'));pr('… Ändern geht noch',lambda:not rpc(i_,'dok_setzen',co='gyms',di='voll1',p={'n':'neu'}))
pr('Server-Angaben nicht in Werten',lambda:(rpc(a,'profil_setzen',p={'pub':True,'werte':{'privat':True,'aus':True,'groups':['x'],'h':'chef','week':{'n':1}}}),rpc(b,'rang')[a])[1]=={'h':'anna','nick':'Anna','pv':'','bio':'','cover':'','week':{'n':1}})
pr('unsichtbarer Name',lambda:(rpc(a,'profil_setzen',p={'nick':'\u202eAn\u200bna\n\x07B'}),rpc(a,'stand')['ich']['nick'])[1]=='Anna B');pr('leerer Kommentar aus Umbrüchen',lambda:wirft(lambda:rpc(b,'kommentieren',pid='zahl1',txt='\n\n'),'Schreib'))
pr('Name fünfmal am Tag',lambda:[rpc(h,'profil_setzen',p={'handle':f'hans{j}'}) for j in range(5)] and wirft(lambda:rpc(h,'profil_setzen',p={'handle':'hans9'}),'schnell'))
# Privat heißt privat
rpc(g_,'profil_setzen',p={'privat':True,'bio':'Geheimtext','pic':'data:image/jpeg;base64,AAAA'});x=rpc(a,'person',w='gabi');ok('private Profile zeigen nur Name und Bild',x['p'].get('bio')=='' and x['zu']);rpc(g_,'posten',pid='gabi1',p={'k':'post','t':'privat'});rpc(g_,'dok_setzen',co='spots',di='fgabi',p={'foto':'o1','m':g_+'/foto123.jpg'});ok('Foto eines privaten Profils nicht bei allen','fgabi' not in rpc(a,'doks').get('spots',{}))
pr('unsichtbaren Beitrag melden',lambda:wirft(lambda:rpc(a,'melden',art='post',ziel='gabi1',grund='x',txt='')));pr('Erfundenes melden',lambda:all(wirft(lambda:rpc(a,'melden',art=x,ziel=y,grund='x',txt='')) for x,y in(('post','gibtsnicht'),('person','quatsch'),('gruppe','quatsch'),('kommentar','999999'))))
pr('Unfug als Name',lambda:rpc(a,'person',w='-'*36) is None)
# Blockiert und gesperrt überall
for u in(b,d):rpc(u,'profil_setzen',p={'pic':'data:image/jpeg;base64,BBBB','pub':True})
rpc(d,'blockieren',w=a,an=True);pr('Bild von Blockierten',lambda:d not in rpc(a,'bilder',ids=[d,b]) and b in rpc(a,'bilder',ids=[d,b]))
sql(f"insert into auth.users(id,email) select md5('m'||g)::uuid,'m'||g from generate_series(1,70) g;insert into profil(id,handle,pic) select md5('m'||g)::uuid,'masse'||g,'x' from generate_series(1,70) g")
pr('Bilderlimit nicht zu umgehen',lambda:sql(f"begin;set local role authenticated;select set_config('request.jwt.claim.sub','{a}',true) \\g /dev/null\nselect count(*) from jsonb_object_keys(public.bilder(array[array(select md5('m'||g)::uuid from generate_series(1,70) g)]));commit;")=='60')
rpc(e,'folgen',w=b,an=True);rpc(e,'posten',pid='emil1',p={'k':'post','t':'x','ty':'image','m':e+'/abcdef1.jpg'});rpc(b,'posten',pid='ben1',p={'k':'post','t':'Hallo'});rpc(e,'kommentieren',pid='ben1',txt='übel');rpc(b,'folgen',w=e,an=True);G=rpc(b,'gruppe_neu',p={'name':'G'},wen=[e]);rpc(e,'senden',r=G,txt='Hass',p=None);rpc(e,'dok_setzen',co='gyms',di='yemil',p={'n':'x'});rpc(a,'melden',art='post',ziel='emil1',grund='Spam',txt='')
M_=rpc(ad,'meldungen');z=rpc(ad,'meldung_tun',mid=[x for x in M_ if x['ziel']=='emil1'][0]['id'],tun='sperren');ok('Leitung bekommt die Datei zum Löschen',z==[e+'/abcdef1.jpg'])
ok('Kommentar Gesperrter weg',rpc(b,'beitrag',pid='ben1')['k']==[]);ok('Gruppennachricht Gesperrter weg',H(b,r=G)['n']==[] and 'l' not in [x for x in rpc(b,'stand')['chats'] if x['id']==G][0]);ok('Liste ohne Gesperrte',rpc(a,'liste',w=b,art='fans')['i']==[]);ok('Einträge Gesperrter weg','yemil' not in rpc(a,'doks').get('gyms',{}));ok('Mitteilungen Gesperrter weg',all(x['u']!=e for x in rpc(b,'stand')['mit']));nein('Gesperrten schreiben',lambda:rpc(b,'senden',r=rpc(b,'dm',w=e),txt='x',p=None));nein('gesperrt meldet sich klar',lambda:rpc(e,'stand'))
# Meldungen
pr('Leitung kann jede Meldung abschließen',lambda:(still(lambda:rpc(a,'melden',art='person',ziel='quatsch',grund='x',txt='')),rpc(a,'melden',art='person',ziel=b,grund='x',txt=''),[rpc(ad,'meldung_tun',mid=m['id'],tun='ok') for m in rpc(ad,'meldungen')],rpc(ad,'meldungen'))[3]==[])
[rpc(c,'melden',art='post',ziel='ben1',grund='Spam',txt='') for _ in range(4)];ok('dieselbe Meldung nur einmal',len(rpc(ad,'meldungen'))==1);rpc(b,'post_weg',pid='ben1');x=rpc(ad,'meldungen')[0];ok('Löschen schützt nicht vor der Meldung',x['wer']==b and 'Hallo' in x['text'])
# Chats
r=rpc(a,'dm',w=c);[rpc(a,'senden',r=r,txt=str(j),p=None) for j in range(3)];[rpc(a,'nachricht_weg',nid=m['id']) for m in H(a,r=r)['n']];nein('Dreier-Grenze durch Löschen umgehen',rpc,a,'senden',r=r,txt='noch eine',p=None)
r=rpc(a,'dm',w=f);[rpc(a,'senden',r=r,txt='x',p=None) for _ in range(2)];t1=threading.Thread(target=sitzung(a,f"select set_config('lock_timeout','0',true) \\g /dev/null\nselect public.senden('{r}','x',null) \\g /dev/null\nselect pg_sleep(1) \\g /dev/null\ncommit;"));t1.start();time.sleep(.4);z=still(lambda:rpc(a,'senden',r=r,txt='x',p=None));t1.join();ok('Dreier-Grenze durch gleichzeitiges Senden umgehen',sql(f"select count(*) from nachricht where raum='{r}'")=='3')
rpc(c,'folgen',w=b,an=True);r=rpc(b,'dm',w=c);rpc(b,'senden',r=r,txt='erste',p=None);n0=H(c,r=r)['n'][-1]['id'];sql(f"insert into nachricht(raum,by,t,at) select '{r}','{b}','m'||g,now()+g*interval '1 ms' from generate_series(1,100) g;update raum set zuletzt=now()+interval '1 s' where id='{r}'")
S_=[];l=n0
for _ in range(3):
    k=H(c,r=r,nach=l)['n'];S_+=k;l=S_[-1]['id']
ok('keine Lücke nach langer Pause',[x['t'] for x in S_]==[f'm{j}' for j in range(1,101)])
# Die erste Sendung hält ihre Nummer und wartet, die zweite ist schneller: die Reihenfolge muss trotzdem stimmen
t1=threading.Thread(target=sitzung(b,f"select public.senden('{r}','langsam',null) \\g /dev/null\nselect pg_sleep(1.2) \\g /dev/null\ncommit;"));t1.start();time.sleep(.5);t2=threading.Thread(target=lambda:rpc(c,'senden',r=r,txt='schnell',p=None));t2.start();time.sleep(.3);z1=H(b,r=r,nach=l)['n'];t1.join();t2.join();z2=H(b,r=r,nach=z1[-1]['id'] if z1 else l)['n'];ok('gleichzeitige Nachrichten gehen nicht verloren',[x['t'] for x in z1+z2]==['langsam','schnell'])
H(b,r=r);x_=lambda:sql(f"select xmin from mitglied where raum='{r}' and u='{b}'");v=x_();H(b,r=r);ok('Nachfragen ohne Neues schreibt nichts',x_()==v)
# Gruppen
rpc(c,'folgen',w=f,an=True);rpc(f,'folgen',w=b,an=True);rpc(b,'gruppe_dazu',r=G,wen=[c,f]);rpc(b,'gruppe_raus',r=G,w=c);ok('Entfernte holt nur die Leitung zurück',rpc(f,'gruppe_dazu',r=G,wen=[c])==0 and rpc(b,'gruppe_dazu',r=G,wen=[c])==1);rpc(c,'gruppe_raus',r=G,w=c);ok('wer geht, wird nicht zurückgeholt',rpc(b,'gruppe_dazu',r=G,wen=[c])==0);pr('… darf aber selbst wiederkommen',lambda:rpc(c,'gruppe_rein',r=None,code=rpc(b,'gruppe_code',r=G))==G)
rpc(b,'gruppe_setzen',r=G,p={'weg':False});ok('weg:false löscht nicht',G in rpc(b,'gruppen'));O=rpc(a,'gruppe_neu',p={'name':'Offen','offen':True},wen=[]);rpc(a,'blockieren',w=h,an=True);nein('Blockierte kommen nicht in die Gruppe',rpc,h,'gruppe_rein',r=O,code=None)
sql(f"update mitglied set chef=false where raum='{O}'");rpc(c,'gruppe_raus',r=O,w=c);ok('Fremde verändern keine Gruppe',sql(f"select chef from mitglied where raum='{O}'")=='f');sql(f"update mitglied set chef=true where raum='{O}'")
Z=rpc(a,'gruppe_neu',p={'name':'Zwei','offen':True},wen=[]);rpc(c,'gruppe_rein',r=Z,code=None);rpc(f,'gruppe_rein',r=Z,code=None)
t1=threading.Thread(target=sitzung(c,f"select public.gruppe_raus('{Z}','{c}') \\g /dev/null\nselect pg_sleep(1) \\g /dev/null\ncommit;"));t1.start();time.sleep(.4);rpc(a,'gruppe_raus',r=Z,w=a);t1.join();ok('zwei gehen gleichzeitig, Leitung bleibt',sql(f"select string_agg(u::text||chef,',') from mitglied where raum='{Z}'")==f+'true')
# Gleichzeitig
z=zugleich(*[lambda:rpc(a,'dm',w=i_)]*6);ok('Chat gleichzeitig begonnen',len(set(map(str,z)))==1 and isinstance(z[0],str))
def erst(x):return sql(f"insert into auth.users(email) values('{x}@z.de') returning id")
n1,n2=erst('n1'),erst('n2');t1=threading.Thread(target=sitzung(n1,"select public.konto_neu('doppelt','x',true) \\g /dev/null\nselect pg_sleep(1) \\g /dev/null\ncommit;"));t1.start();time.sleep(.4);z=still(lambda:rpc(n2,'konto_neu',h='doppelt',n='x',alt=True));t1.join();ok('Name im selben Moment vergeben','schon vergeben' in str(z) and sql("select count(*) from profil where handle='doppelt'")=='1')
t1=threading.Thread(target=sitzung(a,"select public.dok_setzen('gyms','gleich','{\"n\":\"Annas\"}') \\g /dev/null\nselect pg_sleep(1) \\g /dev/null\ncommit;"));t1.start();time.sleep(.4);z=still(lambda:rpc(c,'dok_setzen',co='gyms',di='gleich',p={'n':'gekapert'}));t1.join();ok('fremden Eintrag im selben Moment überschreiben',sql("select d->>'n' from dok where id='gleich'")=='Annas' and isinstance(z,Exception))
rpc(c,'posten',pid='viele1',p={'k':'post','t':'x'});zugleich(*[lambda u=u:rpc(u,'gefallen',pid='viele1',an=True) for u in(a,b,f,i_)]*2);zugleich(*[lambda u=u:rpc(u,'folgen',w=c,an=True) for u in(a,b,f,i_)]*2);ok('Zähler stimmen bei gleichzeitigem Respekt und Folgen',rpc(c,'beitrag',pid='viele1')['p']['lc']==4 and rpc(a,'person',w='cleo')['fans']==int(sql(f"select count(*) from folgt where zu='{c}' and ok"))==4)
rpc(b,'gefallen',pid='viele1',an=False);rpc(b,'folgen',w=c,an=False);rpc(a,'blockieren',w=c,an=True);rpc(a,'blockieren',w=c,an=False);ok('Zähler gehen auch zurück',rpc(c,'beitrag',pid='viele1')['p']['lc']==3 and rpc(c,'stand')['fans']==2)
# Blättern: viele Beiträge in derselben Millisekunde
sql(f"insert into post(id,by,k,d,sicht,at) select 'glz'||g,'{c}','post','{{\"t\":\"x\"}}','alle',date_trunc('milliseconds',now()-interval '1 day')+(g/7)*interval '1 ms' from generate_series(1,70) g")
S_=[];l=None
for _ in range(12):
    k=rpc(b,'feed',art='',vor=l,n=10)['p'];S_+=[x['id'] for x in k];l=min([x['at'] for x in k]) if k else l
ok('Blättern lässt nichts aus und zeigt nichts doppelt',len(S_)==len(set(S_)) and sum(x.startswith('glz') for x in S_)==70)
rpc(b,'posten',pid='alte1',p={'k':'story','t':'x'});sql("update post set at=at-interval '2 days' where id='alte1'");ok('alte Zwischenzeit füllt den eigenen Feed nicht','alte1' not in [x['id'] for x in rpc(b,'feed',art='folge',vor=None,n=40)['p']])
# Mitteilungen und Aufräumen
k=rpc(f,'kommentieren',pid='viele1',txt='Peinlich');rpc(f,'kommentar_weg',kid=k);ok('gelöschter Kommentar auch aus der Mitteilung',sql("select count(*) from mitteilung where t like 'Peinlich%'")=='0');rpc(c,'post_weg',pid='viele1');ok('Mitteilungen zum gelöschten Beitrag weg',sql("select count(*) from mitteilung where ziel='viele1'")=='0')
rpc(f,'folgen',w=g_,an=True);sql(f"insert into mitteilung(fuer,von,art,ziel,at) select '{g_}','{a}','like','x'||g,now()+interval '1 min' from generate_series(1,80) g");ok('offene Anfrage geht nicht unter',[x['u'] for x in rpc(g_,'stand')['mit'] if x['art']=='anfrage']==[f])
sql(f"update mitteilung set at=now()-interval '100 days' where fuer='{g_}';insert into meldung(von,art,ziel,grund,erledigt,at) values('{a}','person','{b}','x',true,now()-interval '200 days');update profil set gesehen=now()-interval '1 hour' where id='{g_}'");sql("update intern.pflege set zuletzt='epoch'",ok=False);rpc(g_,'stand');ok('Altes wird aufgeräumt, Anfragen bleiben',sql(f"select string_agg(art,',') from mitteilung where fuer='{g_}'")=='anfrage' and sql("select count(*) from meldung where at<now()-interval '180 days'")=='0')
# Dateien
def lade(u,pfad,gr=1000):
    return sql(f"begin;set local role authenticated;select set_config('request.jwt.claim.sub','{u}',true) \\g /dev/null\ninsert into storage.objects(bucket_id,name,metadata) values('medien','{pfad}','{{\"size\":{gr}}}');commit;",ok=False).returncode==0
kein=erst('ohne');ok('Hochladen normal',lade(a,a+'/abcdefgh1.jpg'));ok('kein Hochladen ohne Profil',not lade(kein,kein+'/abcdefgh1.jpg'));ok('kein Hochladen für Gesperrte',not lade(e,e+'/abcdefgh1.jpg'));ok('keine Unterordner',not lade(a,a+'/x/abcdefgh1.jpg'));ok('keine fremden Endungen',not lade(a,a+'/abcdefgh1.html'));ok('nicht ohne Ordner',not lade(a,a) and not lade(a,'abcdefgh.jpg'))
sql(f"insert into storage.objects(bucket_id,name,metadata) values('medien','{b}/grosses1.mp4','{{\"size\":104857600}}')");ok('Platz je Konto begrenzt',not lade(b,b+'/abcdefgh1.jpg'));sql(f"insert into storage.objects(bucket_id,name) select 'medien','{f}/datei'||g||'.jpg' from generate_series(1,300) g");ok('Anzahl je Konto begrenzt',not lade(f,f+'/abcdefgh1.jpg'))
sicht=lambda u:sql(f"begin;set local role authenticated;select set_config('request.jwt.claim.sub','{u}',true) \\g /dev/null\nselect count(*) from storage.objects where name not like '{u}/%';commit;");ok('fremde Ordner nicht auflisten',sicht(a)=='0');ok('Leitung sieht gemeldete Dateien',int(sicht(ad))>300);ok('ohne Konto nichts auflisten',sql("begin;set local role anon;select count(*) from storage.objects;commit;")=='0')
# Konto löschen: nichts bleibt
nein('Löschen erst, wenn die Dateien weg sind',lambda:sql(f"begin;set local role authenticated;select set_config('request.jwt.claim.sub','{a}',true);select public.konto_weg();rollback;"));sql(f"delete from storage.objects where name like '{a}/%'");rpc(b,'melden',art='person',ziel=a,grund='x',txt='');pr('Kopie der eigenen Daten',lambda:(lambda x:x['profil']['handle']=='anna' and 'admin' not in x['profil'] and x['beitraege'])(rpc(a,'meine_daten')))
still(lambda:rpc(f,'gruppe_rein',r=O,code=None));rpc(a,'konto_weg');spur=sql("select string_agg(tablename||'.'||attname,' ') from pg_tables t join pg_attribute a on a.attrelid=(schemaname||'.'||tablename)::regclass and attnum>0 and not attisdropped and atttypid in('uuid'::regtype,'text'::regtype,'jsonb'::regtype) where schemaname='public'").split()
ok('vom gelöschten Konto bleibt keine Spur',[x for x in spur if sql(f'select count(*) from {x.split(".")[0]} where "{x.split(".")[1]}"::text like \'%{a}%\'')!='0']==[]);ok('Gruppe geht an das nächste Mitglied',sql(f"select chef from mitglied where raum='{O}' and u='{f}'")=='t')
r=rpc(c,'dm',w=f);rpc(c,'senden',r=r,txt='x',p=None);sql(f"delete from auth.users where id='{f}'");ok('auch beim Löschen in der Verwaltung',sql(f"select count(*) from raum where id='{r}' or id='{O}'")=='0')
ok('Zähler am Ende richtig',sql("select count(*) from profil p where fans<>(select count(*) from folgt where zu=p.id and ok)")+sql("select count(*) from post p where lc<>(select count(*) from gefaellt where post=p.id) or cc<>(select count(*) from kommentar where post=p.id)")=='00')
sql(f'drop database {srv.DB} with (force)','postgres')
print('\nbestanden',n[0],'Fehler',n[1],'davon bei den gefundenen Schwächen',n[1]-alt_n)
