# Beweist: Neuinstallation (schema.sql) und Umbau (000_ausgang.sql + 001_optimierung.sql) ergeben dieselbe Datenbank,
# auch wenn schon Daten da sind und die Änderung zweimal läuft
import re,subprocess,sys
import srv;from srv import sql,D
def dump(db):
    r=subprocess.run(['pg_dump','-h','/tmp','-p','5544','-U','postgres','--schema-only','-d',db],capture_output=True,text=True,check=True).stdout
    return [z for z in r.split('\n') if z and not z.startswith(('--','\\'))]
# Spalten stehen im Dump in fester Reihenfolge, Zeilen werden nicht sortiert verglichen: schon eine andere Reihenfolge fällt auf
A,B=f'gl_neu_{srv.PORT}',f'gl_alt_{srv.PORT}';U=open(D+'test_umgebung.sql').read();F=0
def ok(t,c,x=''):
    global F;F+=not c;print('ok ' if c else 'FEHLER',t,x if not c else '')
g=lambda f:open(D+f).read().split('-- ========== GEMEINSAM')[1].split('-- ========== NUR BEIM')[0].strip()
try:
    for x in(A,B):sql(f'drop database if exists {x} with (force)','postgres');sql(f'create database {x}','postgres');sql(U,x)
    sql('begin;'+open(D+'schema.sql').read()+';commit;',A);sql('begin;'+open(D+'aenderungen/000_ausgang.sql').read()+';commit;',B)
    alt=dump(B)
    # Ein paar Daten im alten Stand, die nachgetragen werden müssen
    sql("""insert into auth.users(id,email) select ('00000000-0000-4000-8000-00000000000'||g)::uuid,g||'@x' from generate_series(1,4) g;
insert into profil(id,handle) select id,'nutzer'||left(email,1) from auth.users;insert into folgt select a.id,b.id,b.handle<>'nutzer2' from profil a,profil b where a.id<>b.id;
insert into post(id,by,k,d,sicht) select 'post'||g,(select id from profil where handle='nutzer1'),'post','{"t":"x"}','alle' from generate_series(1,3) g;
insert into gefaellt(post,u) select 'post1',id from profil;insert into kommentar(post,by,t) select 'post2',id,'x' from profil;
insert into meldung(von,art,ziel,grund) select id,'post','post1','x' from profil where handle='nutzer2';insert into meldung(von,art,ziel,grund) select id,'person','quatsch','x' from profil where handle='nutzer2';""",B)
    zl="select string_agg(t||(xpath('/row/c/text()',query_to_xml('select count(*) c from public.'||t,false,true,'')))[1]::text,' ' order by t) from (select tablename t from pg_tables where schemaname='public') x"
    vor=sql(zl,B);m=open(D+'aenderungen/001_optimierung.sql').read();sql(m,B);eins=dump(B);sql(m,B);zwei=dump(B)
    n=dump(A);ok(f'Umbau = Neuinstallation ({len(n)} Zeilen)',n==eins,[z for z in set(n)^set(eins)][:8]);ok('zweimal ausführen ändert nichts',eins==zwei);ok('der alte Stand war wirklich anders',alt!=n)
    ok('keine Zeile verloren',sql(zl,B)==vor,sql(zl,B)+' statt '+vor)
    ok('Zähler nachgetragen',sql("select string_agg(lc||'/'||cc,' ' order by id) from post",B)=='4/0 0/4 0/0' and sql("select string_agg(fans::text,' ' order by handle) from profil",B)=='3 0 3 3' and sql("select count(*) from meldung where wen is not null",B)=='1')
    ok('gemeinsamer Teil wortgleich',g('schema.sql')==g('aenderungen/001_optimierung.sql'))
    # Ganz oder gar nicht: ein Fehler am Ende lässt den alten Stand unberührt
    sql(f'drop database {B} with (force)','postgres');sql(f'create database {B}','postgres');sql(U,B);sql('begin;'+open(D+'aenderungen/000_ausgang.sql').read()+';commit;',B)
    r=sql(m.rsplit('commit;',1)[0]+'select 1/0;commit;',B,ok=False);ok('Fehler macht alles rückgängig',r.returncode!=0 and dump(B)==alt)
    # Was entfernt etwas? Nur diese Anweisungen außerhalb von Funktionen
    o=re.sub(r'\$\$.*?\$\$','$$',m,flags=re.S);w=[z.strip() for z in re.findall(r'^\s*((?:drop|delete|truncate|alter table \S+ drop)[^;]*)',o,re.M|re.I)];print('Entfernt:',*w,sep='\n  ')
    ok('nur Funktion und Regeln werden ersetzt',len(w)==4 and all(z.startswith(('drop function','drop policy')) for z in w))
finally:
    for x in(A,B):sql(f'drop database if exists {x} with (force)','postgres')
print('Fehler',F);sys.exit(F>0)
