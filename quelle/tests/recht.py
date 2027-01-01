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
print('\nbestanden',n[0],'Fehler',n[1])
