# Last wie im echten Betrieb: 20.000 Konten, 300.000 Folgen, 200.000 Beiträge, 1 Mio. Respekt, 500.000 Nachrichten.
# Misst danach jede Funktion mit EXPLAIN (ANALYZE, BUFFERS). Rechnet lange, darum nur durch die gemeinsame Sperre starten:
#   flock /tmp/schwer.lock python3 last.py                    aktuelles schema.sql
#   flock /tmp/schwer.lock python3 last.py ausgang            Stand vor 001_optimierung.sql
# PGPORT wählt den Server (sonst 5544), TEILER=10 nimmt ein Zehntel der Menge, NUR=1 misst eine schon gefüllte Datenbank
import os, re, subprocess, sys, time

from ap import AP

PORT = os.environ.get('PGPORT', '5544')
WAS = sys.argv[1] if len(sys.argv) > 1 else 'neu'
DB = 'last_' + re.sub(r'\W', '', WAS)
T = int(os.environ.get('TEILER', 1))
D = AP + 'server/'


def psql(q, db=DB, ok=True):
    r = subprocess.run(
        ['psql', '-h', '/tmp', '-p', PORT, '-U', 'postgres', '-d', db, '-qAtX', '-v', 'ON_ERROR_STOP=1'],
        input=q, capture_output=True, text=True,
    )
    if ok and r.returncode:
        raise Exception(r.stderr.strip()[:2000])
    return r.stdout.strip()


FUELLEN = f"""
set synchronous_commit=off; set work_mem='64MB'; set maintenance_work_mem='256MB'; select setseed(0.42);
create schema last;
create table last.u(n int primary key, id uuid);
insert into last.u select g, md5('u'||g)::uuid from generate_series(1,{20000//T}) g;
insert into auth.users(id,email) select id, 'u'||n||'@x.de' from last.u;
insert into public.profil(id,handle,nick,bio,pv,pic,cover,privat,pub,werte,gesperrt,gesehen,at)
 select id, (array['anna','ben','cleo','dora','emil','finn','greta','hugo','ida','jan'])[1+n%10]||n,
  (array['Anna','Ben','Cleo','Dora','Emil','Finn','Greta','Hugo','Ida','Jan'])[1+n%10]||' '||(array['Weber','Koch','Bauer','Wolf','Vogel','Frank'])[1+n%6],
  'Laufen und Kraft, Nummer '||n, case when n%3>0 then left(md5(n::text),8) else '' end,
  case when n%3>0 then 'data:image/jpeg;base64,'||repeat(md5(n::text),40) else '' end, 'bahn', n%7=0, n%5<3,
  case when n%5<3 then jsonb_build_object('region',jsonb_build_object('land','Deutschland','bl','Bayern','lk','Schweinfurt'),'sports',jsonb_build_array('Laufen','Krafttraining'),
   'lifts',jsonb_build_object('bench',jsonb_build_object('kg',60+n%90,'s',''),'squat',jsonb_build_object('kg',80+n%120,'s','')),'runs',jsonb_build_object('r5',jsonb_build_object('sec',1200+n%900,'s','GPS geprüft')),
   'week',jsonb_build_object('m','2026-12-28','n',n%7,'km',n%60,'min',n%400),'dj','2026','d',(select jsonb_object_agg('sp'||s,(select jsonb_object_agg('z'||z,jsonb_build_array(1000+n%777+z,'GPS geprüft','')) from generate_series(1,6) z)) from generate_series(1,4) s)) else '{{}}' end,
  n%100=99, now()-random()*interval '60 days', now()-interval '400 days' from last.u;
update public.profil set admin=true,gesperrt=false,privat=false where id=(select id from last.u where n=1);
-- Folgen: wenige sind sehr beliebt, die meisten haben ein paar Follower
insert into public.folgt(von,zu,ok,at) select a.id,b.id,not p.privat or random()<.8,now()-random()*interval '300 days'
 from (select distinct 1+floor({20000//T}*power(random(),1.4))::int v, 1+floor({20000//T}*power(random(),2.6))::int z from generate_series(1,{345000//T})) x
 join last.u a on a.n=x.v join last.u b on b.n=x.z join public.profil p on p.id=b.id where x.v<>x.z and x.v<{19500//T} limit {300000//T};
insert into public.block select a.id,b.id from (select distinct 1+floor(random()*{20000//T})::int v,1+floor(random()*{20000//T})::int z from generate_series(1,{5000//T})) x join last.u a on a.n=x.v join last.u b on b.n=x.z where x.v<>x.z;
delete from public.folgt f using public.block b where (b.von=f.von and b.zu=f.zu) or (b.von=f.zu and b.zu=f.von);
-- Räume: Gruppen und private Chats
create table last.r(n int primary key,id uuid,typ text);
insert into last.r select g,md5('r'||g)::uuid,case when g<={1500//T} then 'gruppe' else 'dm' end from generate_series(1,{31500//T}) g;
insert into public.raum(id,typ,name,info,offen,by,at,zuletzt) select r.id,'gruppe','Gruppe '||r.n,'Zusammen trainieren',r.n%3=0,u.id,now()-interval '300 days',now()-random()*interval '30 days' from last.r r join last.u u on u.n=1+(r.n*37)%{20000//T} where r.typ='gruppe';
insert into public.mitglied(raum,u,chef,gelesen,at) select r.id,u.id,true,now()-random()*interval '20 days',now()-interval '300 days' from last.r r join last.u u on u.n=1+(r.n*37)%{20000//T} where r.typ='gruppe';
insert into public.mitglied(raum,u,gelesen,at) select r.id,u.id,now()-random()*interval '20 days',now()-random()*interval '290 days' from last.r r cross join lateral (select 1+floor(power(random(),2)*{20000//T})::int n from generate_series(1,5+(r.n*13)%60)) x join last.u u on u.n=x.n where r.typ='gruppe' on conflict do nothing;
insert into public.raum(id,typ,dm,by,at,zuletzt) select distinct on(least(a.id,b.id),greatest(a.id,b.id)) r.id,'dm',least(a.id,b.id)||'_'||greatest(a.id,b.id),a.id,now()-interval '200 days',now()-random()*interval '60 days'
 from last.r r join last.u a on a.n=1+floor(power((hashint4(r.n)&65535)/65536.0,2)*{20000//T})::int join last.u b on b.n=1+floor(((hashint4(r.n+777)&65535)/65536.0)*{20000//T})::int where r.typ='dm' and a.id<>b.id;
insert into public.mitglied(raum,u,gelesen,anfrage) select id,left(dm,36)::uuid,now()-random()*interval '20 days',false from public.raum where typ='dm';
insert into public.mitglied(raum,u,gelesen,anfrage) select id,right(dm,36)::uuid,now()-random()*interval '20 days',random()<.1 from public.raum where typ='dm' on conflict do nothing;
-- Beiträge, nach Zeit aufsteigend wie im echten Betrieb
create table last.p(n int primary key,id text,at timestamptz,by uuid);
insert into last.p select row_number() over(order by a),'p'||lower(to_hex((extract(epoch from a)*1000)::bigint))||lpad(to_hex(g),6,'0'),a,(select id from last.u where n=1+floor(power(z,2)*{20000//T})::int)
 from (select g,now()-power(random(),2)*interval '400 days' a,random() z from generate_series(1,{200000//T}) g) x;
insert into public.post(id,by,k,ty,d,sicht,g,at) select p.id,p.by,case when p.n%10=0 then 'story' when p.n%20=3 then 'clip' when p.n%20=7 then 'pr' else 'post' end,case when p.n%20=3 or p.n%25=9 then 'video' when p.n%10<6 then 'image' else '' end,
  jsonb_strip_nulls(jsonb_build_object('t','Heute lief es richtig gut, Einheit Nummer '||p.n,'b',case when p.n%5=0 then 'Laufen, 10 km' end,'sp','Laufen','m',case when p.n%10<6 or p.n%25=9 then p.by||'/'||p.id||'.jpg' end,'r',case when p.n%10<6 then 1.25 end,'pin',case when p.n%200=0 then 1 end)),
  case when p.n%10=1 then 'folger' else 'alle' end, case when p.n%20=11 then (select raum from public.mitglied m join public.raum r on r.id=m.raum where m.u=p.by and r.typ='gruppe' limit 1) end,p.at from last.p p order by p.n;
insert into public.gefaellt(post,u,at) select p.id,u.id,least(now(),p.at+random()*interval '3 days') from (select distinct {200000//T}-floor({200000//T}*power(random(),1.6))::int pn,1+floor({20000//T}*random())::int un from generate_series(1,{1010000//T})) x join last.p p on p.n=x.pn join last.u u on u.n=x.un limit {1000000//T};
-- Ein paar Beiträge gehen durch die Decke
insert into public.gefaellt(post,u) select p.id,u.id from last.p p cross join last.u u where p.n in({200000//T}-1,{200000//T}-40,{200000//T}-85) and u.n%2=0 on conflict do nothing;
insert into public.kommentar(post,by,t,at) select p.id,u.id,'Stark gemacht, weiter so',least(now(),p.at+random()*interval '3 days') from (select {200000//T}-floor({200000//T}*power(random(),1.6))::int pn,1+floor({20000//T}*random())::int un from generate_series(1,{300000//T})) x join last.p p on p.n=x.pn join last.u u on u.n=x.un;
insert into public.nachricht(raum,by,t,at) select r.id,m.u,'Sehen wir uns morgen um sechs am Platz?',r.at0 from (select x.at0,r.id,x.w from (select now()-power(random(),1.5)*interval '200 days' at0,case when random()<.45 then 1+floor({1500//T}*power(random(),2))::int else 1+{1500//T}+floor({30000//T}*random())::int end rn,random() w from generate_series(1,{500000//T}) order by 1) x join last.r r on r.n=x.rn) r
 cross join lateral (select u from public.mitglied m where m.raum=r.id order by m.at,m.u limit 1 offset (case when r.w<.5 then 0 else 1 end)) m;
update public.raum r set zuletzt=x.a from (select raum,max(at) a from public.nachricht group by raum) x where x.raum=r.id;
-- Jeder Respekt, jeder Kommentar und jedes Folgen macht heute eine Mitteilung
insert into public.mitteilung(fuer,von,art,ziel,t,at) select p.by,g.u,'like',g.post,left(p.d->>'t',140),g.at from public.gefaellt g join public.post p on p.id=g.post where p.by<>g.u on conflict do nothing;
insert into public.mitteilung(fuer,von,art,ziel,t,at) select p.by,k.by,'komm',k.post,k.t,k.at from public.kommentar k join public.post p on p.id=k.post where p.by<>k.by on conflict do nothing;
insert into public.mitteilung(fuer,von,art,at) select zu,von,case when ok then 'folgt' else 'anfrage' end,at from public.folgt on conflict do nothing;
insert into public.dok(c,id,by,d,at) select 'spots','o'||g,u.id,jsonb_build_object('n','Platz '||g,'k','outdoor','la',50+random(),'lo',10+random(),'ad','Am Sportplatz '||g,'by',u.id),now()-random()*interval '300 days' from generate_series(1,{5000//T}) g join last.u u on u.n=1+(g*7)%{20000//T};
insert into public.dok(c,id,by,d,at) select 'gyms','y'||g,u.id,jsonb_build_object('name','Studio '||g,'place','Schweinfurt','by',u.id),now()-random()*interval '300 days' from generate_series(1,{1500//T}) g join last.u u on u.n=1+(g*11)%{20000//T};
insert into public.dok(c,id,by,d,at) select 'dishes','d'||g,u.id,jsonb_build_object('name','Gericht '||g,'ing',jsonb_build_object('Hafer',80,'Milch',200),'slot',1,'diet','veg','by',u.id),now()-random()*interval '300 days' from generate_series(1,{1000//T}) g join last.u u on u.n=1+(g*13)%{20000//T};
insert into public.dok(c,id,by,d,at) select 'routes','r'||g,u.id,jsonb_build_object('name','Runde '||g,'type','run','km',10.5,'date','2026-10-10','by',u.id,'pts',(select jsonb_agg(round((case when i%2=0 then 10 else 50 end+(g%97)/100.0+i/10000.0)::numeric,5)) from generate_series(1,400) i)),now()-random()*interval '300 days' from generate_series(1,{2000//T}) g join last.u u on u.n=1+(g*17)%{20000//T};
insert into public.dok(c,id,by,d,at) select 'efforts',u.id::text,u.id,jsonb_build_object('t',(select jsonb_object_agg('r'||(1+(u.n*i)%2000),jsonb_build_object('sec',2000+i,'date','2026-10-10')) from generate_series(1,8) i)),now()-random()*interval '300 days' from last.u u where u.n%3=0;
insert into public.dok(c,id,by,d,at) select 'ratings',u.id::text,u.id,jsonb_build_object('r',(select jsonb_object_agg('o'||(1+(u.n*i)%5000),jsonb_build_object('s',1+i%5,'x','Sauber und gut ausgestattet')) from generate_series(1,5) i)),now()-random()*interval '300 days' from last.u u where u.n%5=0;
insert into public.meldung(von,art,ziel,grund,text) select u.id,'post',p.id,'Spam','' from generate_series(1,200) g join last.u u on u.n=100+g join last.p p on p.n=1000+g;
insert into public.meldung(von,art,ziel,grund,text) select u.id,'kommentar',k.id::text,'Spam','' from (select id,row_number() over() g from public.kommentar limit 200) k join last.u u on u.n=300+k.g;
insert into public.zaehler select u.id,a,date_trunc('hour',now()),3 from last.u u,unnest(array['like','folgen','posten','senden','komm']) a where u.n%2=0;
"""


def fuellen():
    psql(f'drop database if exists {DB} with (force)', 'postgres')
    psql(f'create database {DB}', 'postgres')
    psql(open(D + 'test_umgebung.sql').read())
    if WAS == 'ausgang':
        psql('begin;' + open(D + 'aenderungen/000_ausgang.sql').read() + ';commit;')
    elif os.path.exists(WAS):
        psql('begin;' + open(WAS).read() + ';commit;')
    else:
        psql(open(D + 'schema.sql').read())
    a = time.time()
    psql(FUELLEN)
    psql('vacuum analyze')
    print(f'gefüllt in {time.time()-a:.0f} s,', psql(f"select pg_size_pretty(pg_database_size('{DB}'))"))
    print(psql("select relname||' '||pg_size_pretty(pg_total_relation_size(oid))||', '||reltuples::int||' Zeilen' from pg_class where relnamespace='public'::regnamespace and relkind='r' order by pg_total_relation_size(oid) desc limit 12"))


def ids():
    """Wer misst: ein normales Konto, eins mit sehr viel Betrieb, ein ganz neues und die Leitung"""
    g = lambda q: psql(q)
    return dict(
        normal=g("select f.von from public.folgt f join public.profil p on p.id=f.von and not p.gesperrt group by f.von having count(*)=15 order by f.von limit 1"),
        viel=g("select u from public.mitglied m join public.profil p on p.id=m.u and not p.gesperrt and not p.admin group by u order by count(*) desc limit 1"),
        neu=g("select p.id from public.profil p where not gesperrt and not privat and not exists(select 1 from public.folgt where von=p.id) and not exists(select 1 from public.mitglied where u=p.id) limit 1"),
        leitung=g("select id from public.profil where admin"),
    )


def messen(U):
    g = lambda q: psql(q)
    star = g("select zu from public.folgt f join public.profil p on p.id=f.zu and not p.gesperrt and not p.privat where ok group by zu order by count(*) desc limit 1")
    hit = g("select id from last.p order by n desc offset 1 limit 1")
    grp = {k: g(f"select m.raum from public.mitglied m join public.raum r on r.id=m.raum and r.typ='gruppe' where m.u='{u}' order by (select count(*) from public.nachricht where raum=m.raum) desc limit 1") for k, u in U.items()}
    tief = g("select floor(extract(epoch from now()-interval '100 days')*1000)")
    out = {}

    def m(name, wer, sql, n=5):
        u = U[wer]
        kopf = f"set role authenticated; select set_config('request.jwt.claim.sub','{u}',false) \\g /dev/null\n"
        t = []
        for i in range(n):
            r = psql(f"begin;{kopf}explain (analyze,buffers,costs off,timing off) select {sql};rollback;")
            t.append((float(re.search(r'Execution Time: ([\d.]+)', r)[1]), sum(int(x) for x in re.findall(r'(?:hit|read)=(\d+)', r.split('Planning')[0].split('\n')[1] if 'Buffers' in r else '')) if 'Buffers' in r else 0))
        gr = g(f"begin;{kopf}select coalesce(length(to_jsonb({sql})::text),0);rollback;").split('\n')[-1]
        t.sort()
        out[name + ' / ' + wer] = (t[len(t) // 2][0], t[len(t) // 2][1], int(gr))
        print(f'{name:22} {wer:8} {t[len(t)//2][0]:9.1f} ms {t[len(t)//2][1]:9} Blöcke {int(gr)/1000:9.1f} kB', flush=True)

    # Der erste Abruf am Tag räumt auf, der erste nach zehn Minuten merkt sich die Zeit. Danach läuft die normale Abfrage
    m('stand, erster am Tag', 'normal', 'public.stand()', 3)
    psql(f"update public.profil set gesehen=now()+interval '1 hour' where id in({','.join(repr(x) for x in U.values())})")
    for w in [x for x in U if x != 'leitung']:
        m('stand', w, 'public.stand()')
        for a in ('', 'folge', 'image', 'video'):
            m(f'feed {a or "alle"}', w, f"public.feed('{a}',null,30)")
        m('feed alle, alt', w, f"public.feed('',{tief},30)")
        m('suche leer', w, "public.suche('')")
        m('suche "ann"', w, "public.suche('ann')")
        m('suche "weber"', w, "public.suche('weber')")
        m('rang', w, 'public.rang()')
        m('doks', w, 'public.doks()')
        m('gruppen', w, 'public.gruppen()')
        m('person beliebt', w, f"public.person('{star}')")
        m('person per Name', w, "public.person('anna10')")
        m('liste fans', w, f"public.liste('{star}','fans')")
        m('beitrag beliebt', w, f"public.beitrag('{hit}')")
        m('bilder 60', w, "public.bilder(array(select md5('u'||g)::uuid from generate_series(1,60) g))")
        if grp[w]:
            m('chat öffnen', w, f"public.chat('{grp[w]}',null,null)")
            last = g(f"select max(id) from public.nachricht where raum='{grp[w]}'")
            m('chat nachfragen', w, f"public.chat('{grp[w]}',null,{last or 0})")
            m('senden', w, f"public.senden('{grp[w]}','Hallo',null)")
        m('gefallen', w, f"public.gefallen('{hit}',true)")
        m('kommentieren', w, f"public.kommentieren('{hit}','Stark')")
        m('posten', w, """public.posten('ptest0001','{"k":"post","t":"Hallo"}')""")
        m('folgen', w, f"public.folgen('{star}',true)")
        k = g('select id from public.kommentar order by id desc offset 5 limit 1')
        m('melden Kommentar', w, f"public.melden('kommentar','{k}','Spam','')")
    m('meldungen', 'leitung', 'public.meldungen()')
    m('konto_weg', 'viel', 'public.konto_weg()', 3)
    m('konto_weg', 'normal', 'public.konto_weg()', 3)
    return out


if __name__ == '__main__':
    if not os.environ.get('NUR'):
        fuellen()
    U = {k: v for k, v in ids().items() if v}
    print(U)
    import json

    r = messen(U)
    json.dump(r, open(os.environ.get('RAUS', f'/tmp/last_{WAS if WAS.isalpha() else "x"}.json'), 'w'), indent=1)
