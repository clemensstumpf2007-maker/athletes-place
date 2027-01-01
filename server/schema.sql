-- Athletes Place: Server für Konten, Folgen, Beiträge, Chats und Gruppen (Supabase / Postgres)
-- Alle Tabellen sind gesperrt. Die App kommt nur über die Funktionen unten an Daten, jede prüft selbst, wer fragt.
-- Diese Datei ist die Neuinstallation. Ab der Zeile GEMEINSAM steht derselbe Text in aenderungen/001_optimierung.sql,
-- tests/gleich.py prüft, dass beide Wege dieselbe Datenbank ergeben.
create schema if not exists intern;
revoke all on schema intern from public, anon, authenticated;

create table public.profil(id uuid primary key references auth.users on delete cascade, handle text not null unique check(handle ~ '^[a-z0-9_.]{3,20}$'), nick text not null default '', bio text not null default '', pic text not null default '', pv text not null default '', cover text not null default '', privat bool not null default false, pub bool not null default false, werte jsonb not null default '{}', admin bool not null default false, gesperrt bool not null default false, gesehen timestamptz not null default now(), at timestamptz not null default now(), fans int not null default 0);
create table public.folgt(von uuid references public.profil on delete cascade, zu uuid references public.profil on delete cascade, ok bool not null, at timestamptz not null default now(), primary key(von,zu), check(von<>zu));
create index on public.folgt(zu,ok);
create table public.block(von uuid references public.profil on delete cascade, zu uuid references public.profil on delete cascade, primary key(von,zu));
create index on public.block(zu);
create table public.raum(id uuid primary key default gen_random_uuid(), typ text not null check(typ in('dm','gruppe')), name text not null default '', info text not null default '', m text not null default 'n', ziel numeric not null default 0, offen bool not null default false, by uuid references public.profil on delete set null, dm text unique, code text not null default left(replace(gen_random_uuid()::text,'-',''),16), at timestamptz not null default now(), zuletzt timestamptz not null default now());
create table public.mitglied(raum uuid references public.raum on delete cascade, u uuid references public.profil on delete cascade, chef bool not null default false, anfrage bool not null default false, gelesen timestamptz not null default now(), at timestamptz not null default now(), vorab smallint not null default 0, primary key(raum,u));
create index on public.mitglied(u);
create table public.post(id text primary key check(id ~ '^[a-z0-9]{4,40}$'), by uuid not null references public.profil on delete cascade, k text not null, ty text not null default '', d jsonb not null, sicht text not null check(sicht in('alle','folger')), g uuid references public.raum on delete cascade, at timestamptz not null default date_trunc('milliseconds',now()), lc int not null default 0, cc int not null default 0);
create index on public.post(at desc);create index on public.post(by,at desc);create index on public.post(g);
create table public.gefaellt(post text references public.post on delete cascade, u uuid references public.profil on delete cascade, at timestamptz not null default now(), primary key(post,u));
create index on public.gefaellt(u);
create table public.kommentar(id bigint generated always as identity primary key, post text not null references public.post on delete cascade, by uuid not null references public.profil on delete cascade, t text not null, at timestamptz not null default now());
create index on public.kommentar(post,id);
create table public.nachricht(id bigint generated always as identity primary key, raum uuid not null references public.raum on delete cascade, by uuid references public.profil on delete cascade, t text not null default '', d jsonb, at timestamptz not null default now());
create index on public.nachricht(raum,id desc);
create table public.mitteilung(id bigint generated always as identity primary key, fuer uuid not null references public.profil on delete cascade, von uuid not null references public.profil on delete cascade, art text not null, ziel text not null default '', t text not null default '', at timestamptz not null default now(), unique(fuer,von,art,ziel));
create index on public.mitteilung(fuer,at desc);
create table public.meldung(id bigint generated always as identity primary key, von uuid references public.profil on delete set null, art text not null, ziel text not null, grund text not null, text text not null default '', at timestamptz not null default now(), erledigt bool not null default false, wen uuid references public.profil on delete cascade);
create table public.dok(c text not null, id text not null, by uuid not null references public.profil on delete cascade, d jsonb not null, at timestamptz not null default now(), primary key(c,id));
create index on public.dok(by);
create table public.sicherung(u uuid primary key references public.profil on delete cascade, d jsonb not null, at timestamptz not null default now());
create table public.zaehler(u uuid references public.profil on delete cascade, art text, zeit timestamptz, n int not null default 1, primary key(u,art,zeit));
create table public.sperre_gruppe(raum uuid references public.raum on delete cascade, u uuid references public.profil on delete cascade, selbst bool not null default false, primary key(raum,u));

-- ========== GEMEINSAM: ab hier gleich in schema.sql und aenderungen/001_optimierung.sql
-- Zähler gegen zu viele Anfragen ohne Konto (nur Prüfsumme der Adresse, lebt höchstens ein Zeitfenster) und Merker für die tägliche Pflege
create unlogged table if not exists intern.netz(h text, zeit timestamptz, n int not null default 1, primary key(h,zeit));
create table if not exists intern.pflege(eins bool primary key default true check(eins), zuletzt timestamptz not null default 'epoch');
alter table intern.netz enable row level security;
alter table intern.pflege enable row level security;
do $$declare t text;begin
 foreach t in array array['profil','folgt','block','raum','mitglied','post','gefaellt','kommentar','nachricht','mitteilung','meldung','dok','sicherung','zaehler','sperre_gruppe'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from public, anon, authenticated',t);
 end loop;end$$;
revoke all on all sequences in schema public from public, anon, authenticated;
revoke all on all tables in schema intern from public, anon, authenticated;

-- Fremdschlüssel, damit Löschen nicht ganze Tabellen liest
create index if not exists kommentar_by_idx on public.kommentar(by);
create index if not exists meldung_von_idx on public.meldung(von);
create index if not exists meldung_wen_idx on public.meldung(wen);
create index if not exists mitteilung_von_idx on public.mitteilung(von);
create index if not exists nachricht_by_idx on public.nachricht(by);
create index if not exists raum_by_idx on public.raum(by);
create index if not exists sperre_gruppe_u_idx on public.sperre_gruppe(u);
-- Für einzelne Abfragen
create unique index if not exists raum_code_idx on public.raum(code);
create index if not exists raum_offen_idx on public.raum(id) where typ='gruppe' and offen;
create index if not exists post_ty_at_idx on public.post(ty,at desc) where ty<>'';
create index if not exists profil_fans_idx on public.profil(fans desc,at desc) where not gesperrt;
create index if not exists profil_gesehen_idx on public.profil(gesehen desc) where pub and not privat and not gesperrt;
create index if not exists meldung_offen_idx on public.meldung(id) where not erledigt;

-- ---------- Innere Helfer, von außen nicht erreichbar
create or replace function intern.ich() returns uuid language plpgsql stable security definer set search_path='' as $$
declare i uuid:=auth.uid();g bool;
begin
 if i is null then raise exception 'Bitte melde dich an.' using errcode='28000';end if;
 select gesperrt into g from public.profil where id=i;
 if g is null then raise exception 'Dieses Konto ist noch nicht eingerichtet.' using errcode='28000';end if;
 if g then raise exception 'Dieses Konto ist gesperrt.' using errcode='28000';end if;
 return i;
end$$;
create or replace function intern.leitung() returns bool language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.profil where id=auth.uid() and admin and not gesperrt)$$;
create or replace function intern.nur_leitung() returns uuid language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();
begin if not intern.leitung() then raise exception 'Das darf nur die Leitung der App.';end if;return i;end$$;
-- Steuerzeichen und unsichtbare Zeichen raus, Ränder weg, auf n Zeichen kürzen. einzeilig macht aus Umbrüchen Leerzeichen
create or replace function intern.sauber(t text,n int,einzeilig bool default false) returns text language sql immutable security definer set search_path='' as $$
 select left(btrim(case when einzeilig then regexp_replace(x,'\s+',' ','g') else x end,E' \t\n\r\u00a0\u3000'),n)
 from(select regexp_replace(left(t,8000),'[\u0001-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b\u202a-\u202e\u2060\u2066-\u2069\ufeff]','','g') x) y$$;
create or replace function intern.bremse(i uuid,a text,mx int,sek int) returns void language plpgsql security definer set search_path='' as $$
declare z timestamptz:=to_timestamp(floor(extract(epoch from now())/sek)*sek);k int;
begin
 insert into public.zaehler as x(u,art,zeit) values(i,a,z) on conflict(u,art,zeit) do update set n=x.n+1 returning n into k;
 if k=1 then delete from public.zaehler where u=i and art=a and zeit<z;end if;
 if k>mx then raise exception 'Das ging zu schnell. Warte kurz und versuch es noch einmal.' using errcode='P0001';end if;
end$$;
-- Dasselbe ohne Konto, je Netzanschluss. cf-connecting-ip setzt der Anbieter, den Anfang von x-forwarded-for kann jeder fälschen, darum zählt dort der letzte Eintrag
create or replace function intern.bremse_netz(a text,mx int,sek int) returns void language plpgsql security definer set search_path='' as $$
declare k json:=nullif(current_setting('request.headers',true),'')::json;z timestamptz:=to_timestamp(floor(extract(epoch from now())/sek)*sek);ip text;c int;
begin
 ip:=btrim(coalesce(nullif(k->>'cf-connecting-ip',''),(regexp_match(k->>'x-forwarded-for','([^,]+)$'))[1],''));
 -- Ein Anschluss hat bei IPv6 einen ganzen Block von Adressen
 if ip ~ ':' and ip ~ '^[0-9a-fA-F:.]{2,45}$' then begin ip:=host(network(set_masklen(ip::inet,64)));exception when others then null;end;end if;
 insert into intern.netz as x(h,zeit) values(a||left(encode(sha256(convert_to(z::text||ip,'UTF8')),'hex'),24),z) on conflict(h,zeit) do update set n=x.n+1 returning n into c;
 if c=1 then delete from intern.netz where zeit<z;end if;
 if c>(case when ip='' then mx*25 else mx end) then raise exception 'Das ging zu schnell. Warte kurz und versuch es noch einmal.' using errcode='P0001';end if;
end$$;
create or replace function intern.geblockt(a uuid,b uuid) returns bool language sql stable security definer set search_path='' as $$select exists(select 1 from public.block where (von=a and zu=b) or (von=b and zu=a))$$;
create or replace function intern.dabei(i uuid,r uuid) returns bool language sql stable security definer set search_path='' as $$select exists(select 1 from public.mitglied where raum=r and u=i)$$;
-- Listen für die Abfragen, die viele Zeilen prüfen: einmal holen statt je Zeile nachsehen
create or replace function intern.blockliste(i uuid) returns uuid[] language sql stable security definer set search_path='' as $$select coalesce(array_agg(x),'{}') from(select zu x from public.block where von=i union select von from public.block where zu=i) y$$;
create or replace function intern.folgliste(i uuid) returns uuid[] language sql stable security definer set search_path='' as $$select coalesce(array_agg(zu),'{}') from public.folgt where von=i and ok$$;
create or replace function intern.raumliste(i uuid) returns uuid[] language sql stable security definer set search_path='' as $$select coalesce(array_agg(m.raum),'{}') from public.mitglied m join public.raum r on r.id=m.raum where m.u=i and r.typ='gruppe'$$;
-- Darf i das Profil von w sehen?
create or replace function intern.offen(i uuid,w uuid) returns bool language sql stable security definer set search_path='' as $$
 select i=w or exists(select 1 from public.profil p where p.id=w and not p.gesperrt and not intern.geblockt(i,w) and (not p.privat or exists(select 1 from public.folgt f where f.von=i and f.zu=w and f.ok)))$$;
-- Eine Zwischenzeit ist nach 24 Stunden vorbei, außer sie liegt in der Vitrine
create or replace function intern.vorbei(p public.post) returns bool language sql stable security definer set search_path='' as $$select p.k='story' and p.at<now()-interval '24 hours' and p.d->>'pin' is distinct from '1'$$;
create or replace function intern.sieht(i uuid,p public.post) returns bool language sql stable security definer set search_path='' as $$
 select case when p."by"=i then true when intern.vorbei(p) then false
 when p.g is not null then intern.dabei(i,p.g) and not intern.geblockt(i,p."by") and exists(select 1 from public.profil x where x.id=p."by" and not x.gesperrt)
 when p.sicht='folger' then intern.offen(i,p."by") and exists(select 1 from public.folgt f where f.von=i and f.zu=p."by" and f.ok)
 else intern.offen(i,p."by") end$$;
create or replace function intern.sag(an uuid,von uuid,art text,ziel text,t text) returns void language sql security definer set search_path='' as $$
 insert into public.mitteilung as m(fuer,von,art,ziel,t) select $1,$2,$3,$4,left($5,140) where $1<>$2 and not intern.geblockt($1,$2)
 on conflict on constraint mitteilung_fuer_von_art_ziel_key do update set t=excluded.t,at=case when excluded.art='like' then m.at else now() end$$;
-- Kurzprofile zu einer Liste von Konten
create or replace function intern.leute(i uuid,ids uuid[]) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_object_agg(p.id,jsonb_strip_nulls(jsonb_build_object('h',p.handle,'nick',p.nick,'pv',nullif(p.pv,''),'privat',nullif(p.privat,false),'aus',case when p.gesperrt then true end))),'{}') from public.profil p where p.id=any(ids)$$;
create or replace function intern.werte(p public.profil) returns jsonb language sql stable security definer set search_path='' as $$
 select case when p.pub then p.werte else '{}'::jsonb end||jsonb_build_object('h',p.handle,'nick',p.nick,'pv',p.pv,'cover',p.cover,'bio',p.bio)$$;
create or replace function intern.karte(i uuid,p public.post) returns jsonb language sql stable security definer set search_path='' as $$
 select p.d||jsonb_strip_nulls(jsonb_build_object('id',p.id,'by',p."by",'k',p.k,'ty',p.ty,'g',p.g,'si',nullif(p.sicht,'alle'),'at',floor(extract(epoch from p.at)*1000),
  'lc',p.lc,'cc',p.cc,'ml',(select floor(extract(epoch from at)*1000) from public.gefaellt where post=p.id and u=i)))$$;
-- Sperrt den Raum für andere Schreiber: Nummer und Zeit einer Nachricht stehen damit in derselben Reihenfolge, in der sie sichtbar werden
create or replace function intern.schreibt(i uuid,r uuid) returns void language plpgsql security definer set search_path='' as $$
declare x public.raum;a uuid;
begin
 select * into x from public.raum where id=r for no key update;
 if x.id is null or not intern.dabei(i,r) then raise exception 'Diesen Chat gibt es nicht.';end if;
 if x.typ='dm' then
  select m.u into a from public.mitglied m join public.profil p on p.id=m.u and not p.gesperrt where m.raum=r and m.u<>i;
  if a is null or intern.geblockt(i,a) then raise exception 'Dieser Person kannst du nicht schreiben.';end if;
 end if;
end$$;
-- Wie viele Dateien und wie viel Platz belegt jemand?
create or replace function intern.dateien(i uuid,out n bigint,out b numeric) language plpgsql stable security definer set search_path='' as $$
begin
 select count(*),coalesce(sum((o.metadata->>'size')::numeric),0) into n,b from storage.objects o where o.bucket_id='medien' and starts_with(o.name,i||'/');
exception when insufficient_privilege then n:=0;b:=0;
end$$;
-- Darf diese Datei hochgeladen werden? Nur mit eingerichtetem, nicht gesperrtem Konto, ohne Unterordner, höchstens 300 Dateien und 100 MB
create or replace function intern.hochladen(name text) returns bool language plpgsql stable security definer set search_path='' as $$
declare i uuid:=auth.uid();n bigint;b numeric;
begin
 if i is null or name is null or name !~ ('^'||i||'/[A-Za-z0-9_-]{1,60}\.(jpg|jpeg|png|webp|mp4|webm|mov)$') or not exists(select 1 from public.profil where id=i and not gesperrt) then return false;end if;
 select d.n,d.b into n,b from intern.dateien(i) d;return n<300 and b<100*1048576;
end$$;

-- ---------- Zähler für Respekt, Kommentare und Follower: einmal beim Schreiben statt bei jedem Lesen
create or replace function intern.z_gefaellt() returns trigger language plpgsql security definer set search_path='' as $$
begin update public.post p set lc=p.lc+case when tg_op='INSERT' then x.n else -x.n end from(select post,count(*)::int n from zeilen group by post) x where p.id=x.post;return null;end$$;
create or replace function intern.z_kommentar() returns trigger language plpgsql security definer set search_path='' as $$
begin update public.post p set cc=p.cc+case when tg_op='INSERT' then x.n else -x.n end from(select post,count(*)::int n from zeilen group by post) x where p.id=x.post;return null;end$$;
create or replace function intern.z_folgt() returns trigger language plpgsql security definer set search_path='' as $$
declare v int:=case when tg_op='DELETE' then -1 else 1 end;
begin
 -- Feste Reihenfolge, damit sich zwei Löschungen nicht gegenseitig blockieren
 perform 1 from public.profil where id in(select zu from zeilen where ok) order by id for no key update;
 update public.profil p set fans=p.fans+v*x.n from(select zu,count(*)::int n from zeilen where ok group by zu) x where p.id=x.zu;return null;
end$$;
create or replace function intern.z_folgt_ok() returns trigger language plpgsql security definer set search_path='' as $$
begin
 update public.profil p set fans=p.fans+x.n from(select n.zu,sum(n.ok::int-a.ok::int)::int n from neu n join alt a on a.von=n.von and a.zu=n.zu where n.ok<>a.ok group by n.zu) x where p.id=x.zu;return null;
end$$;
create or replace trigger z_plus after insert on public.gefaellt referencing new table as zeilen for each statement execute function intern.z_gefaellt();
create or replace trigger z_minus after delete on public.gefaellt referencing old table as zeilen for each statement execute function intern.z_gefaellt();
create or replace trigger z_plus after insert on public.kommentar referencing new table as zeilen for each statement execute function intern.z_kommentar();
create or replace trigger z_minus after delete on public.kommentar referencing old table as zeilen for each statement execute function intern.z_kommentar();
create or replace trigger z_plus after insert on public.folgt referencing new table as zeilen for each statement execute function intern.z_folgt();
create or replace trigger z_minus after delete on public.folgt referencing old table as zeilen for each statement execute function intern.z_folgt();
create or replace trigger z_ok after update on public.folgt referencing old table as alt new table as neu for each statement execute function intern.z_folgt_ok();
-- Mit dem Beitrag gehen auch die Mitteilungen dazu. Ist er gerade gemeldet, bleibt sein Text bis zum Abarbeiten in der Meldung
create or replace function intern.post_fort() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from public.mitteilung m using zeilen z where m.fuer=z."by" and m.ziel=z.id and m.art in('like','komm');
 update public.meldung m set text=left('Inzwischen gelöscht: '||coalesce(z.d->>'t','')||E'\n'||m.text,900) from zeilen z where m.art='post' and m.ziel=z.id and not m.erledigt;
 return null;
end$$;
create or replace trigger fort after delete on public.post referencing old table as zeilen for each statement execute function intern.post_fort();
-- Räumt auf, wenn ein Konto verschwindet, auch wenn es in der Verwaltung gelöscht wird: private Chats gehen ganz, geführte Gruppen an das älteste
-- Mitglied, leere Gruppen gehen. Alles andere von und über die Person löschen die Fremdschlüssel, auch ihre Gruppennachrichten und Meldungen über sie
create or replace function intern.konto_fort() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform 1 from public.raum r join public.mitglied m on m.raum=r.id where m.u=old.id order by r.id for no key update of r;
 delete from public.raum r using public.mitglied m where m.raum=r.id and m.u=old.id and (r.typ='dm' or not exists(select 1 from public.mitglied x where x.raum=r.id and x.u<>old.id));
 update public.mitglied m set chef=true from public.mitglied a where a.u=old.id and a.chef and m.raum=a.raum
  and m.u=(select x.u from public.mitglied x where x.raum=a.raum and x.u<>old.id order by x.at,x.u limit 1) and not exists(select 1 from public.mitglied c where c.raum=a.raum and c.u<>old.id and c.chef);
 return old;
end$$;
create or replace trigger fort before delete on public.profil for each row execute function intern.konto_fort();
-- Einmal am Tag, angestoßen von der ersten Abfrage: alte Mitteilungen (90 Tage), erledigte Meldungen (180 Tage), alte Zähler, leere Chats
create or replace function intern.putzen() returns void language plpgsql security definer set search_path='' as $$
begin
 if not pg_try_advisory_xact_lock(711001) then return;end if;
 insert into intern.pflege as x(eins,zuletzt) values(true,now()) on conflict(eins) do update set zuletzt=now() where x.zuletzt<now()-interval '1 day';
 if not found then return;end if;
 delete from public.mitteilung where id in(select id from public.mitteilung where at<now()-interval '90 days' and art<>'anfrage' limit 20000);
 delete from public.meldung where erledigt and at<now()-interval '180 days';
 delete from public.zaehler where zeit<now()-interval '2 days';
 delete from public.raum r where r.typ='dm' and r.at<now()-interval '30 days' and not exists(select 1 from public.nachricht n where n.raum=r.id);
end$$;

-- ---------- Konto und Profil
create or replace function public.handle_frei(h text) returns bool language plpgsql volatile security definer set search_path='' as $$
begin
 perform intern.bremse_netz('name',120,600);
 return coalesce(lower(h) ~ '^[a-z0-9_.]{3,20}$' and not exists(select 1 from public.profil where handle=lower(h)),false);
end$$;
create or replace function public.konto_neu(h text,n text,alt bool) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'Bitte melde dich an.' using errcode='28000';end if;
 if alt is not true then raise exception 'Du musst mindestens 16 Jahre alt sein.';end if;
 if coalesce(lower(h) !~ '^[a-z0-9_.]{3,20}$',true) then raise exception 'Der Nutzername braucht 3 bis 20 Zeichen: Buchstaben, Zahlen, Punkt oder Unterstrich.';end if;
 insert into public.profil(id,handle,nick) values(auth.uid(),lower(h),coalesce(nullif(intern.sauber(n,30,true),''),lower(h))) on conflict(id) do nothing;
-- Auch wenn zwei denselben Namen im selben Moment nehmen, bekommt ihn nur einer
exception when unique_violation then raise exception 'Dieser Nutzername ist schon vergeben.' using errcode='P0001';
end$$;
create or replace function public.profil_setzen(p jsonb) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();b text:=p->>'pic';h text:=lower(p->>'handle');x public.profil;w jsonb;
begin
 perform intern.bremse(i,'profil',60,3600);
 if b<>'' and (length(b)>60000 or b !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$') then raise exception 'Dieses Profilbild geht nicht.';end if;
 if jsonb_typeof(p->'werte')='object' then
  if length((p->'werte')::text)>12000 then raise exception 'Das sind zu viele Werte.';end if;
  -- Was der Server selbst bestimmt, darf nicht in den Werten stehen
  w:=(p->'werte')-array['id','h','nick','bio','pic','pv','cover','img','groups','folg','privat','aus','admin','gesperrt','pub'];
 end if;
 select * into x from public.profil where id=i for no key update;
 if h<>x.handle then
  if h !~ '^[a-z0-9_.]{3,20}$' then raise exception 'Der Nutzername braucht 3 bis 20 Zeichen: Buchstaben, Zahlen, Punkt oder Unterstrich.';end if;
  perform intern.bremse(i,'name',5,86400);
 end if;
 update public.profil set handle=coalesce(h,x.handle),nick=coalesce(nullif(intern.sauber(p->>'nick',30,true),''),x.nick),bio=coalesce(intern.sauber(p->>'bio',160),x.bio),
  -- Unverändertes Bild nicht neu schreiben, das spart Platz
  pic=case when b is null or (b<>'' and left(md5(b),8)=x.pv) then x.pic else b end,pv=case when b is null then x.pv when b='' then '' else left(md5(b),8) end,
  cover=case when p->>'cover' ~ '^[a-z0-9]{0,20}$' then p->>'cover' else x.cover end,pub=coalesce((p->>'pub')::bool,x.pub),privat=coalesce((p->>'privat')::bool,x.privat),werte=coalesce(w,x.werte) where id=i;
 if (p->>'privat')::bool is false then update public.folgt set ok=true where zu=i and not ok;delete from public.mitteilung where fuer=i and art='anfrage';end if;
exception when unique_violation then raise exception 'Dieser Nutzername ist schon vergeben.' using errcode='P0001';
end$$;
create or replace function public.bilder(ids uuid[]) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();bl uuid[]:=intern.blockliste(i);
begin return(select coalesce(jsonb_object_agg(p.id,jsonb_build_array(p.pv,p.pic)),'{}') from public.profil p where p.id in(select distinct x from unnest(ids) x limit 60) and p.pic<>'' and not p.gesperrt and not p.id=any(bl));end$$;
-- Auch ein gesperrtes Konto darf sich löschen. Erst die Dateien, sonst bleiben sie für immer öffentlich liegen
create or replace function public.konto_weg() returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=auth.uid();
begin
 if i is null then raise exception 'Bitte melde dich an.' using errcode='28000';end if;
 if (select n from intern.dateien(i))>0 then raise exception 'Deine Bilder und Videos sind noch nicht alle gelöscht. Versuch es gleich noch einmal.';end if;
 delete from auth.users where id=i;
end$$;
-- Kopie der eigenen Daten
create or replace function public.meine_daten() returns jsonb language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();
begin
 perform intern.bremse(i,'kopie',5,86400);
 return jsonb_build_object('stand',now(),'email',(select email from auth.users where id=i),'profil',(select to_jsonb(p)-'gesperrt'-'admin' from public.profil p where id=i),
  'folge',(select jsonb_agg(p.handle) from public.folgt f join public.profil p on p.id=f.zu where f.von=i),'blockiert',(select jsonb_agg(p.handle) from public.block b join public.profil p on p.id=b.zu where b.von=i),
  'beitraege',(select jsonb_agg(to_jsonb(p)-'by' order by p.at) from public.post p where p."by"=i),'kommentare',(select jsonb_agg(jsonb_build_object('beitrag',k.post,'text',k.t,'am',k.at) order by k.id) from public.kommentar k where k."by"=i),
  'respekt',(select jsonb_agg(jsonb_build_object('beitrag',g.post,'am',g.at)) from public.gefaellt g where g.u=i),'nachrichten',(select jsonb_agg(jsonb_build_object('chat',n.raum,'text',n.t,'beitrag',n.d->>'p','am',n.at) order by n.id) from public.nachricht n where n."by"=i),
  'gruppen',(select jsonb_agg(r.name) from public.mitglied m join public.raum r on r.id=m.raum and r.typ='gruppe' where m.u=i),'eintraege',(select jsonb_agg(jsonb_build_object('art',d.c,'id',d.id,'inhalt',d.d,'am',d.at)) from public.dok d where d."by"=i),
  'sicherung',(select d from public.sicherung where u=i));
end$$;

-- ---------- Folgen, Blockieren, Melden
create or replace function public.folgen(w uuid,an bool) returns text language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();pr bool;o bool;
begin
 perform intern.bremse(i,'folgen',200,3600);
 if an is not true then delete from public.folgt where von=i and zu=w;delete from public.mitteilung where fuer=w and von=i and art in('anfrage','folgt');return '';end if;
 if w=i then raise exception 'Dieser Person kannst du nicht folgen.';end if;
 -- Hält privat oder öffentlich fest, bis das Folgen steht
 select privat into pr from public.profil where id=w and not gesperrt for no key update;
 if pr is null or intern.geblockt(i,w) then raise exception 'Dieser Person kannst du nicht folgen.';end if;
 if (select count(*) from public.folgt where von=i)>=2000 then raise exception 'Du folgst schon 2000 Leuten. Mehr geht nicht.';end if;
 insert into public.folgt(von,zu,ok) values(i,w,not pr) on conflict do nothing;select ok into o from public.folgt where von=i and zu=w;
 perform intern.sag(w,i,case when o then 'folgt' else 'anfrage' end,'','');return case when o then 'ja' else 'anfrage' end;
end$$;
create or replace function public.anfrage(w uuid,ja bool) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();
begin
 if ja then update public.folgt set ok=true where von=w and zu=i and not ok;if found then perform intern.sag(w,i,'angenommen','','');end if;
 else delete from public.folgt where von=w and zu=i;end if;
 delete from public.mitteilung where fuer=i and von=w and art='anfrage';
end$$;
create or replace function public.blockieren(w uuid,an bool) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();
begin
 if w=i or w is null then return;end if;perform intern.bremse(i,'block',100,3600);
 if an is not true then delete from public.block where von=i and zu=w;return;end if;
 -- Beide Profile in fester Reihenfolge festhalten: kein Folgen dazwischen, kein gegenseitiges Warten
 perform 1 from public.profil where id in(i,w) order by id for no key update;
 if not exists(select 1 from public.profil where id=w) then return;end if;
 if (select count(*) from public.block where von=i)>=1000 then raise exception 'Du hast schon 1000 Leute blockiert. Mehr geht nicht.';end if;
 insert into public.block values(i,w) on conflict do nothing;
 delete from public.folgt where (von=i and zu=w) or (von=w and zu=i);delete from public.mitteilung where (fuer=i and von=w) or (fuer=w and von=i);
end$$;
-- Melden geht nur, was es gibt und was man selbst sieht. wen hält fest, um wen es geht, auch wenn der Inhalt danach verschwindet
create or replace function public.melden(art text,ziel text,grund text,txt text) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();s text:='';w uuid;u_ constant text:='^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
begin
 perform intern.bremse(i,'melden',20,3600);
 if melden.art='post' then select p."by" into w from public.post p where p.id=melden.ziel and intern.sieht(i,p);
 elsif melden.art='kommentar' and melden.ziel ~ '^[0-9]{1,18}$' then select k."by",left(k.t,500) into w,s from public.kommentar k join public.post p on p.id=k.post where k.id=melden.ziel::bigint and intern.sieht(i,p);
 -- Von privaten Nachrichten kommt nur die gemeldete in die Meldung, und nur wenn man selbst im Chat ist
 elsif melden.art='nachricht' and melden.ziel ~ '^[0-9]{1,18}$' then select n."by",left(n.t,500) into w,s from public.nachricht n where n.id=melden.ziel::bigint and intern.dabei(i,n.raum);
 elsif melden.art='person' and melden.ziel ~ u_ then select p.id into w from public.profil p where p.id=melden.ziel::uuid;
 elsif melden.art='gruppe' and melden.ziel ~ u_ then select m.u,r.name into w,s from public.raum r join public.mitglied m on m.raum=r.id and m.chef where r.id=melden.ziel::uuid and r.typ='gruppe' and (r.offen or intern.dabei(i,r.id)) limit 1;
 end if;
 if w is null then raise exception 'Das lässt sich nicht melden.';end if;
 -- Dieselbe offene Meldung zählt nur einmal
 if exists(select 1 from public.meldung m where m.von=i and m.art=melden.art and m.ziel=melden.ziel and not m.erledigt) then return;end if;
 insert into public.meldung(von,art,ziel,grund,text,wen) values(i,melden.art,melden.ziel,coalesce(intern.sauber(melden.grund,60,true),''),left(coalesce(s,'')||coalesce(E'\nHinweis: '||nullif(intern.sauber(txt,300),''),''),900),w);
end$$;

-- ---------- Beiträge
create or replace function public.posten(pid text,p jsonb) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();n jsonb;gr uuid;alt public.post;t0 text:=coalesce(p->>'ty','');m0 text:=p->>'m';t_ text:=coalesce(intern.sauber(p->>'t',600),'');
begin
 perform intern.bremse(i,'posten',60,3600);
 if coalesce(p->>'k','') not in('post','story','clip','pr') or t0 not in('','image','video') then raise exception 'Dieser Beitrag geht nicht.';end if;
 if m0 is not null and m0 !~ ('^'||i||'/[A-Za-z0-9_-]{6,60}\.(jpg|jpeg|png|webp|mp4|webm|mov)$') then raise exception 'Diese Datei geht nicht.';end if;
 if (m0 is null)<>(t0='') then raise exception 'Diese Datei geht nicht.';end if;
 if t_='' and m0 is null then raise exception 'Schreib etwas oder wähle ein Bild.';end if;
 n:=jsonb_strip_nulls(jsonb_build_object('t',t_,'b',nullif(intern.sauber(p->>'b',90,true),''),'sp',nullif(intern.sauber(p->>'sp',40,true),''),'m',m0,
  'r',case when jsonb_typeof(p->'r')='number' then round(least(greatest((p->>'r')::numeric,0.1),10),4) end,'pin',case when p->>'pin'='1' then 1 end));
 select * into alt from public.post where id=pid;
 if alt.id is not null then
  if alt."by"<>i then raise exception 'Das ist nicht dein Beitrag.';end if;
  update public.post set d=n,ty=t0 where id=pid;return;
 end if;
 perform intern.bremse(i,'posten_tag',100,86400);
 if (select count(*) from public.post where "by"=i)>=3000 then raise exception 'Du hast schon 3000 Beiträge. Lösch alte, um neue zu machen.';end if;
 if p->>'g' is not null then
  gr:=(p->>'g')::uuid;
  if not exists(select 1 from public.raum where id=gr and typ='gruppe') or not intern.dabei(i,gr) then raise exception 'Du bist nicht in dieser Gruppe.';end if;
 end if;
 insert into public.post(id,by,k,ty,d,sicht,g) values(pid,i,p->>'k',t0,n,case when p->>'si'='folger' then 'folger' else 'alle' end,gr);
end$$;
create or replace function public.post_weg(pid text) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();begin delete from public.post where id=pid and "by"=i;end$$;
-- Die Zeit eines Beitrags hat Millisekunden. Haben mehrere dieselbe, kommen sie zusammen auf eine Seite, so geht beim Weiterblättern keiner verloren
create or replace function public.feed(art text,vor numeric,n int) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();z timestamptz:=coalesce(to_timestamp(vor/1000),now()+interval '1 minute');mx int:=least(greatest(n,1),40);
 bl uuid[]:=intern.blockliste(i);fo uuid[]:=intern.folgliste(i);gr uuid[]:=intern.raumliste(i);l public.post[];
begin
 if art='folge' then
  select array_agg(y.p order by (y.p).at desc,(y.p).id) into l from(select x.p from unnest(fo||i) f(u) join public.profil a on a.id=f.u and not a.gesperrt and not a.id=any(bl) cross join lateral(
   select p from public.post p where p."by"=f.u and p.at<z and not(p.k='story' and p.at<now()-interval '24 hours' and p.d->>'pin' is distinct from '1') and (p.g is null or p.g=any(gr) or p."by"=i) order by p.at desc fetch first mx rows with ties) x
   order by (x.p).at desc fetch first mx rows with ties) y;
 elsif art='' then
  select array_agg(y.p order by (y.p).at desc,(y.p).id) into l from(select p from public.post p join public.profil a on a.id=p."by" where p.at<z and not(p.k='story' and p.at<now()-interval '24 hours' and p.d->>'pin' is distinct from '1')
   and (p."by"=i or (not a.gesperrt and not p."by"=any(bl) and case when p.g is not null then p.g=any(gr) when p.sicht='folger' or a.privat then p."by"=any(fo) else true end)) order by p.at desc fetch first mx rows with ties) y;
 else
  select array_agg(y.p order by (y.p).at desc,(y.p).id) into l from(select p from public.post p join public.profil a on a.id=p."by" where p.ty=feed.art and p.ty<>'' and p.at<z and not(p.k='story' and p.at<now()-interval '24 hours' and p.d->>'pin' is distinct from '1')
   and (p."by"=i or (not a.gesperrt and not p."by"=any(bl) and case when p.g is not null then p.g=any(gr) when p.sicht='folger' or a.privat then p."by"=any(fo) else true end)) order by p.at desc fetch first mx rows with ties) y;
 end if;
 return jsonb_build_object('p',coalesce((select jsonb_agg(intern.karte(i,x) order by x.at desc,x.id) from unnest(l) x),'[]'),'l',intern.leute(i,array(select distinct x."by" from unnest(l) x)));
end$$;
create or replace function public.beitrag(pid text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();p public.post;k jsonb;bl uuid[]:=intern.blockliste(i);
begin
 select * into p from public.post where id=pid;if p.id is null or not intern.sieht(i,p) then return null;end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'u',c."by",'t',c.t,'at',floor(extract(epoch from c.at)*1000)) order by c.id),'[]') into k
  from(select x.* from public.kommentar x join public.profil a on a.id=x."by" and not a.gesperrt where x.post=pid and not x."by"=any(bl) order by x.id desc limit 200) c;
 return jsonb_build_object('p',intern.karte(i,p),'k',k,'l',intern.leute(i,array(select (e->>'u')::uuid from jsonb_array_elements(k) e)||p."by"));
end$$;
create or replace function public.gefallen(pid text,an bool) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();p public.post;
begin
 perform intern.bremse(i,'like',600,3600);select * into p from public.post where id=pid;
 -- Zurücknehmen geht immer, auch wenn man den Beitrag nicht mehr sehen darf
 if an is not true then delete from public.gefaellt where post=pid and u=i;delete from public.mitteilung where fuer=p."by" and von=i and art='like' and ziel=pid;return;end if;
 if p.id is null or not intern.sieht(i,p) then raise exception 'Diesen Beitrag gibt es nicht mehr.';end if;
 insert into public.gefaellt(post,u) values(pid,i) on conflict do nothing;if found then perform intern.sag(p."by",i,'like',pid,coalesce(p.d->>'t',''));end if;
end$$;
create or replace function public.kommentieren(pid text,txt text) returns bigint language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();p public.post;n bigint;t_ text:=coalesce(intern.sauber(txt,300),'');
begin
 perform intern.bremse(i,'komm',100,3600);select * into p from public.post where id=pid;
 if p.id is null or not intern.sieht(i,p) then raise exception 'Diesen Beitrag gibt es nicht mehr.';end if;if t_='' then raise exception 'Schreib etwas.';end if;
 insert into public.kommentar(post,by,t) values(pid,i,t_) returning id into n;perform intern.sag(p."by",i,'komm',pid,t_);return n;
end$$;
-- Der Text eines gelöschten Kommentars bleibt auch nicht in der Mitteilung stehen
create or replace function public.kommentar_weg(kid bigint) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();k public.kommentar;a uuid;t_ text;
begin
 select p."by" into a from public.kommentar c join public.post p on p.id=c.post where c.id=kid;
 delete from public.kommentar c where c.id=kid and (c."by"=i or a=i) returning * into k;if k.id is null then return;end if;
 select left(c.t,140) into t_ from public.kommentar c where c.post=k.post and c."by"=k."by" order by c.id desc limit 1;
 if t_ is null then delete from public.mitteilung where fuer=a and von=k."by" and art='komm' and ziel=k.post;
 else update public.mitteilung set t=t_ where fuer=a and von=k."by" and art='komm' and ziel=k.post;end if;
end$$;

-- ---------- Menschen
create or replace function public.suche(w text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();bl uuid[]:=intern.blockliste(i);s text:=replace(replace(replace(lower(trim(both ' @' from left(coalesce(w,''),40))),'\','\\'),'%','\%'),'_','\_');l uuid[];
begin
 if s='' then select array_agg(x.id) into l from(select p.id from public.profil p where not p.gesperrt and p.id<>i and not p.id=any(bl) order by p.fans desc,p.at desc limit 40) x;
 else select array_agg(x.id) into l from(select p.id from public.profil p where not p.gesperrt and p.id<>i and not p.id=any(bl) and (p.handle like s||'%' or lower(p.nick) like '%'||s||'%') order by p.fans desc,p.at desc limit 40) x;end if;
 return jsonb_build_object('i',to_jsonb(coalesce(l,'{}')),'l',intern.leute(i,l));
end$$;
create or replace function public.person(w text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();p public.profil;o bool;f bool;
begin
 if w ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then select * into p from public.profil where id=w::uuid;else select * into p from public.profil where handle=lower(w);end if;
 if p.id is null or p.gesperrt or exists(select 1 from public.block where von=p.id and zu=i) then return null;end if;
 o:=intern.offen(i,p.id);select ok into f from public.folgt where von=i and zu=p.id;
 return jsonb_build_object('id',p.id,
  -- Zugesagt ist: bei privaten Profilen bleiben nur Name und Bild sichtbar
  'p',case when o then intern.werte(p) else jsonb_build_object('h',p.handle,'nick',p.nick,'pv',p.pv,'bio','') end,'privat',p.privat,'zu',not o,'block',exists(select 1 from public.block where von=i and zu=p.id),
  'folge',case when f then 'ja' when not f then 'anfrage' end,'folgtmir',exists(select 1 from public.folgt where von=p.id and zu=i and ok),
  'fans',p.fans,'folgt',(select count(*) from public.folgt where von=p.id and ok),'n',(select count(*) from public.post x where x."by"=p.id and x.g is null and x.k<>'story'),
  'posts',case when o then coalesce((select jsonb_agg(intern.karte(i,x) order by x.at desc,x.id) from(select * from public.post y where y."by"=p.id and y.g is null and (p.id=i or (not intern.vorbei(y) and (y.sicht='alle' or coalesce(f,false)))) order by y.at desc,y.id limit 60) x),'[]') else '[]'::jsonb end);
end$$;
create or replace function public.liste(w uuid,art text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();bl uuid[]:=intern.blockliste(i);a uuid[];
begin
 if not intern.offen(i,w) then return jsonb_build_object('i','[]'::jsonb,'l','{}'::jsonb);end if;
 if art='fans' then select array_agg(z.u) into a from(select f.von u from public.folgt f join public.profil p on p.id=f.von and not p.gesperrt where f.zu=w and f.ok and not f.von=any(bl) order by f.at desc,f.von limit 300) z;
 else select array_agg(z.u) into a from(select f.zu u from public.folgt f join public.profil p on p.id=f.zu and not p.gesperrt where f.von=w and f.ok and not f.zu=any(bl) order by f.at desc,f.zu limit 300) z;end if;
 return jsonb_build_object('i',to_jsonb(coalesce(a,'{}')),'l',intern.leute(i,a));
end$$;
-- Für die Ranglisten: zuerst die eigenen Leute (gefolgt, gleiche Gruppe), dann wer zuletzt da war
create or replace function public.rang() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();bl uuid[]:=intern.blockliste(i);fo uuid[]:=intern.folgliste(i);gr uuid[]:=intern.raumliste(i);
begin
 return(select coalesce(jsonb_object_agg(p.id,intern.werte(p)),'{}') from public.profil p where p.pub and not p.gesperrt and (p.id=i or (not p.id=any(bl) and (not p.privat or p.id=any(fo)))) and p.id in(
  (select q.id from public.profil q where q.id in(select unnest(fo) union select m.u from public.mitglied m where m.raum=any(gr) union select i) and q.pub and not q.gesperrt and (not q.privat or q.id=any(fo) or q.id=i) order by q.gesehen desc limit 250)
  union all (select q.id from public.profil q where q.pub and not q.privat and not q.gesperrt order by q.gesehen desc limit 200)));
end$$;

-- ---------- Chats und Gruppen
create or replace function public.dm(w uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();k text:=least(i,w)||'_'||greatest(i,w);r uuid;
begin
 if w=i or intern.geblockt(i,w) or not exists(select 1 from public.profil where id=w and not gesperrt) then raise exception 'Dieser Person kannst du nicht schreiben.';end if;
 select id into r from public.raum where dm=k;if r is not null then return r;end if;perform intern.bremse(i,'dm',30,3600);
 insert into public.raum(typ,dm,by) values('dm',k,i) on conflict(dm) do nothing returning id into r;
 -- Beide haben gleichzeitig angefangen: denselben Chat nehmen
 if r is null then select id into r from public.raum where dm=k;return r;end if;
 -- Wer mir nicht folgt, bekommt den Chat erst als Anfrage
 insert into public.mitglied(raum,u,anfrage) values(r,i,false),(r,w,not exists(select 1 from public.folgt where von=w and zu=i and ok));return r;
end$$;
create or replace function public.chat(r uuid,vor bigint,nach bigint) returns jsonb language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();x public.raum;ich_ public.mitglied;l public.nachricht[];bl uuid[];s timestamptz;
begin
 select * into x from public.raum where id=r;select * into ich_ from public.mitglied where raum=r and u=i;if x.id is null or ich_.u is null then return null;end if;
 if x.typ='gruppe' then bl:=intern.blockliste(i);end if;
 if nach is not null then
  -- Nachfragen: die nächsten 60 der Reihe nach, damit nach einer Pause keine fehlt
  select array_agg(z.n) into l from(select n from public.nachricht n where n.raum=r and n.id>nach and (vor is null or n.id<vor) and (x.typ='dm' or not exists(select 1 from public.profil a where a.id=n."by" and (a.gesperrt or a.id=any(bl)))) order by n.id limit 60) z;
 else
  select array_agg(z.n) into l from(select n from public.nachricht n where n.raum=r and (vor is null or n.id<vor) and (x.typ='dm' or not exists(select 1 from public.profil a where a.id=n."by" and (a.gesperrt or a.id=any(bl)))) order by n.id desc limit 60) z;
 end if;
 -- Gelesen ist, was wirklich ausgeliefert wurde. Ohne Neues wird nichts geschrieben
 if vor is null then select max(z.at) into s from unnest(l) z;if s>ich_.gelesen then update public.mitglied set gelesen=s where raum=r and u=i;end if;end if;
 return jsonb_build_object('r',jsonb_build_object('id',x.id,'typ',x.typ,'name',x.name,'desc',x.info,'m',x.m,'goal',x.ziel,'offen',x.offen,'by',x."by",'anfrage',ich_.anfrage),
  'n',coalesce((select jsonb_agg(jsonb_build_object('id',z.id,'u',z."by",'t',z.t,'d',z.d,'at',floor(extract(epoch from z.at)*1000)) order by z.id) from unnest(l) z),'[]'),
  'm',(select jsonb_agg(jsonb_build_object('u',y.u,'chef',y.chef,'ab',case when y.anfrage then 0 else floor(extract(epoch from y.gelesen)*1000) end) order by y.at,y.u) from public.mitglied y where y.raum=r),
  'l',intern.leute(i,array(select u from public.mitglied where raum=r)||array(select distinct z."by" from unnest(l) z where z."by" is not null)));
end$$;
create or replace function public.senden(r uuid,txt text,p text) returns bigint language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();k bigint;po public.post;t_ text:=coalesce(intern.sauber(txt,1000),'');z timestamptz;
begin
 perform intern.bremse(i,'senden',40,60);perform intern.bremse(i,'senden_tag',2000,86400);perform intern.schreibt(i,r);
 if p is not null then select * into po from public.post where id=p;if po.id is null or not intern.sieht(i,po) then raise exception 'Diesen Beitrag gibt es nicht mehr.';end if;end if;
 if t_='' and p is null then raise exception 'Schreib etwas.';end if;
 -- Vor der Annahme höchstens drei Nachrichten an Fremde. Gezählt wird beim Senden, Löschen schafft also keinen Platz
 if exists(select 1 from public.raum x join public.mitglied m on m.raum=x.id where x.id=r and x.typ='dm' and m.u<>i and m.anfrage) then
  update public.mitglied set vorab=vorab+1 where raum=r and u=i and vorab<3;if not found then raise exception 'Warte, bis die Anfrage angenommen ist.';end if;
 end if;
 z:=clock_timestamp();
 insert into public.nachricht(raum,by,t,d,at) values(r,i,t_,case when p is not null then jsonb_build_object('p',p) end,z) returning id into k;
 update public.raum set zuletzt=z where id=r;update public.mitglied set anfrage=false,gelesen=greatest(gelesen,z) where raum=r and u=i;return k;
end$$;
create or replace function public.nachricht_weg(nid bigint) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();begin delete from public.nachricht where id=nid and "by"=i;end$$;
create or replace function public.chat_ok(r uuid) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();begin update public.mitglied set anfrage=false where raum=r and u=i;end$$;
create or replace function public.gruppe_neu(p jsonb,wen uuid[]) returns uuid language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();r uuid;n text:=coalesce(intern.sauber(p->>'name',40,true),'');
begin
 perform intern.bremse(i,'gruppe',10,3600);if n='' then raise exception 'Die Gruppe braucht einen Namen.';end if;
 if (select count(*) from public.mitglied where u=i and chef)>=20 then raise exception 'Du leitest schon 20 Gruppen. Mehr geht nicht.';end if;
 insert into public.raum(typ,name,info,m,ziel,offen,by) values('gruppe',n,coalesce(intern.sauber(p->>'desc',140),''),case when p->>'m'='km' then 'km' else 'n' end,round(least(greatest(coalesce((p->>'goal')::numeric,0),0),1000000),1),coalesce((p->>'offen')::bool,false),i) returning id into r;
 insert into public.mitglied(raum,u,chef) values(r,i,true);perform public.gruppe_dazu(r,wen);return r;
end$$;
create or replace function public.gruppe_dazu(r uuid,wen uuid[]) returns int language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();x public.raum;ch bool;w uuid;n int:=0;frei int;
begin
 perform intern.bremse(i,'dazu',100,3600);select * into x from public.raum where id=r and typ='gruppe' for no key update;select chef into ch from public.mitglied where raum=r and u=i;
 if x.id is null or ch is null then raise exception 'Du bist nicht in dieser Gruppe.';end if;
 frei:=200-(select count(*) from public.mitglied where raum=r);
 -- Hinzufügen darf man nur, wer einem selbst folgt. Alle anderen treten über den Einladungslink bei.
 -- Wer selbst gegangen ist, wird nicht zurückgeholt, wer entfernt wurde, nur von der Leitung
 for w in select q.id from public.profil q join public.folgt f on f.von=q.id and f.zu=i and f.ok where q.id in(select distinct y from unnest(wen) y limit 200) and not q.gesperrt and not intern.geblockt(i,q.id)
   and not exists(select 1 from public.mitglied m where m.raum=r and m.u=q.id) and not exists(select 1 from public.sperre_gruppe s where s.raum=r and s.u=q.id and (s.selbst or not ch)) limit greatest(frei,0) loop
  insert into public.mitglied(raum,u) values(r,w) on conflict do nothing;delete from public.sperre_gruppe where raum=r and u=w;n:=n+1;perform intern.sag(w,i,'gruppe',r::text,x.name);
 end loop;return n;
end$$;
create or replace function public.gruppe_rein(r uuid,code text) returns uuid language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();x public.raum;
begin
 perform intern.bremse(i,'rein',60,3600);
 if gruppe_rein.code is not null then select * into x from public.raum g where g.code=gruppe_rein.code and g.typ='gruppe' for no key update;
 else select * into x from public.raum g where g.id=r and g.typ='gruppe' and g.offen for no key update;end if;
 if x.id is null or exists(select 1 from public.mitglied m where m.raum=x.id and m.chef and intern.geblockt(m.u,i)) then raise exception 'Diese Gruppe gibt es nicht oder sie ist nicht offen.';end if;
 if exists(select 1 from public.sperre_gruppe s where s.raum=x.id and s.u=i and not s.selbst) then raise exception 'Du kannst dieser Gruppe nicht beitreten.';end if;
 if intern.dabei(i,x.id) then return x.id;end if;
 if (select count(*) from public.mitglied where raum=x.id)>=200 then raise exception 'Diese Gruppe ist voll.';end if;
 if (select count(*) from public.mitglied m join public.raum g on g.id=m.raum and g.typ='gruppe' where m.u=i)>=100 then raise exception 'Du bist schon in 100 Gruppen. Mehr geht nicht.';end if;
 insert into public.mitglied(raum,u) values(x.id,i) on conflict do nothing;delete from public.sperre_gruppe where raum=x.id and u=i;return x.id;
end$$;
create or replace function public.gruppe_code(r uuid) returns text language sql stable security definer set search_path='' as $$select code from public.raum where id=r and typ='gruppe' and intern.dabei(intern.ich(),r)$$;
-- Der Raum bleibt festgehalten, bis alles steht. So kann keine Gruppe ohne Leitung oder ohne Mitglieder übrig bleiben, wenn zwei gleichzeitig gehen
create or replace function public.gruppe_raus(r uuid,w uuid) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();ch bool;
begin
 perform 1 from public.raum where id=r and typ='gruppe' for no key update;if not found then return;end if;
 select chef into ch from public.mitglied where raum=r and u=i;if ch is null then return;end if;
 if w<>i and not ch then raise exception 'Das darf nur die Gruppenleitung.';end if;
 delete from public.mitglied where raum=r and u=w;if not found then return;end if;
 insert into public.sperre_gruppe(raum,u,selbst) values(r,w,w=i) on conflict(raum,u) do update set selbst=excluded.selbst;
 if not exists(select 1 from public.mitglied where raum=r) then delete from public.raum where id=r;
 elsif not exists(select 1 from public.mitglied where raum=r and chef) then update public.mitglied set chef=true where raum=r and u=(select u from public.mitglied where raum=r order by at,u limit 1);end if;
end$$;
create or replace function public.gruppe_setzen(r uuid,p jsonb) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();
begin
 perform intern.bremse(i,'gsetz',60,3600);
 if not exists(select 1 from public.mitglied m join public.raum x on x.id=m.raum where m.raum=r and m.u=i and m.chef and x.typ='gruppe') then raise exception 'Das darf nur die Gruppenleitung.';end if;
 if p->>'weg'='true' then delete from public.raum where id=r;return;end if;
 update public.raum set name=coalesce(nullif(intern.sauber(p->>'name',40,true),''),name),info=coalesce(intern.sauber(p->>'desc',140),info),m=case when p->>'m' in('n','km') then p->>'m' else m end,ziel=round(least(greatest(coalesce((p->>'goal')::numeric,ziel),0),1000000),1),offen=coalesce((p->>'offen')::bool,offen) where id=r;
end$$;
create or replace function public.gruppen() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();bl uuid[]:=intern.blockliste(i);gr uuid[]:=intern.raumliste(i);
begin
 return(select coalesce(jsonb_object_agg(r.id,jsonb_build_object('name',r.name,'desc',r.info,'m',r.m,'goal',r.ziel,'offen',r.offen,'by',r."by",'z',(select count(*) from public.mitglied where raum=r.id),'dabei',r.dabei)),'{}') from(
  (select x.*,true dabei from public.raum x where x.id=any(gr))
  union all (select x.*,false from public.raum x left join public.profil b on b.id=x."by" where x.typ='gruppe' and x.offen and not x.id=any(gr) and coalesce(not x."by"=any(bl),true) and not coalesce(b.gesperrt,false) order by x.zuletzt desc limit 120)) r);
end$$;

-- ---------- Alles, was die App regelmäßig abfragt
create or replace function public.stand() returns jsonb language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();x public.profil;bl uuid[]:=intern.blockliste(i);c jsonb;m jsonb;fo uuid[];wa uuid[];eb uuid[];
begin
 select * into x from public.profil where id=i;
 if x.gesehen<now()-interval '10 minutes' then
  update public.profil set gesehen=now() where id=i;
  delete from public.mitteilung where fuer=i and art<>'anfrage' and id in(select id from public.mitteilung where fuer=i order by at desc offset 200);perform intern.putzen();
 end if;
 select coalesce(jsonb_agg(z.j order by z.zuletzt desc),'[]') into c from(select r.zuletzt,jsonb_strip_nulls(jsonb_build_object('id',r.id,'typ',r.typ,'name',r.name,'z',floor(extract(epoch from r.zuletzt)*1000),'anfrage',nullif(y.anfrage,false),'u',o.u,
   'l',(select jsonb_build_object('u',n."by",'t',left(n.t,80),'p',n.d->>'p','at',floor(extract(epoch from n.at)*1000)) from public.nachricht n where n.raum=r.id and (r.typ='dm' or not exists(select 1 from public.profil a where a.id=n."by" and (a.gesperrt or a.id=any(bl)))) order by n.id desc limit 1),
   -- Gezählt werden höchstens die letzten 100, und nur wenn seit dem Lesen etwas kam
   'neu',case when r.zuletzt>y.gelesen then (select nullif(count(*),0) from(select n.at,n."by" from public.nachricht n where n.raum=r.id order by n.id desc limit 100) q where q.at>y.gelesen and q."by"<>i and (r.typ='dm' or not exists(select 1 from public.profil a where a.id=q."by" and (a.gesperrt or a.id=any(bl))))) end)) j
  from public.mitglied y join public.raum r on r.id=y.raum left join public.mitglied o on r.typ='dm' and o.raum=r.id and o.u<>i
  where y.u=i and (r.typ='gruppe' or (coalesce(not o.u=any(bl),true) and exists(select 1 from public.nachricht n where n.raum=r.id))) order by r.zuletzt desc limit 80) z;
 -- Offene Anfragen stehen immer in der Liste, auch wenn viel Neues kam
 select coalesce(jsonb_agg(jsonb_build_object('id',q.id,'u',q.von,'art',q.art,'ziel',q.ziel,'t',q.t,'at',floor(extract(epoch from q.at)*1000)) order by q.at desc),'[]') into m from(
  select * from((select n.* from public.mitteilung n join public.profil a on a.id=n.von and not a.gesperrt where n.fuer=i and n.art='anfrage' order by n.at desc limit 30)
   union all (select n.* from public.mitteilung n join public.profil a on a.id=n.von and not a.gesperrt where n.fuer=i and n.art<>'anfrage' order by n.at desc limit 60)) v order by (v.art='anfrage') desc,v.at desc limit 60) q;
 select coalesce(array_agg(zu) filter(where ok),'{}'),coalesce(array_agg(zu) filter(where not ok),'{}') into fo,wa from public.folgt where von=i;
 select coalesce(array_agg(zu),'{}') into eb from public.block where von=i;
 return jsonb_build_object('ich',jsonb_build_object('id',x.id,'h',x.handle,'nick',x.nick,'bio',x.bio,'pv',x.pv,'privat',x.privat,'pub',x.pub,'admin',x.admin,'cover',x.cover),'folge',to_jsonb(fo),'offen',to_jsonb(wa),
  'fans',x.fans,'block',to_jsonb(eb),'chats',c,'mit',m,'meld',case when x.admin then (select count(*) from public.meldung where not erledigt) end,
  'l',intern.leute(i,fo[1:500]||wa[1:100]||eb||array(select (e->>'u')::uuid from jsonb_array_elements(c) e where e?'u')||array(select (e->'l'->>'u')::uuid from jsonb_array_elements(c) e where e->'l'?'u')||array(select (e->>'u')::uuid from jsonb_array_elements(m) e)));
end$$;

-- ---------- Gemeinsame Daten: Orte, Routen, Gerichte, Bewertungen, Bestzeiten
-- Je Sammlung höchstens 1500 Einträge und eine feste Menge Platz, die eigenen zuerst
create or replace function public.doks() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();bl uuid[]:=intern.blockliste(i);fo uuid[]:=intern.folgliste(i);
begin
 return(select coalesce(jsonb_object_agg(z.c,z.o),'{}') from(select y.c,jsonb_object_agg(y.id,y.d) o from(
  select x.c,x.id,x.d,row_number() over w nr,sum(pg_column_size(x.d)) over w gr from public.dok x join public.profil a on a.id=x."by"
   where x."by"=i or (not a.gesperrt and case when x.c in('efforts','ratings') or (x.c='spots' and x.d?'foto') then not x."by"=any(bl) and (not a.privat or x."by"=any(fo)) else true end)
   window w as(partition by x.c order by (x."by"=i) desc,(x.c in('efforts','ratings') and x."by"=any(fo)) desc,x.at desc,x.id)) y
  where y.nr<=1500 and y.gr<=(case when y.c in('efforts','ratings') then 200000 else 500000 end) group by y.c) z);
end$$;
create or replace function public.dok_setzen(co text,di text,p jsonb) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();a public.dok;ad bool:=intern.leitung();eigen bool:=co in('efforts','ratings');
begin
 perform intern.bremse(i,'dok',200,3600);
 if coalesce(co not in('routes','gyms','dishes','efforts','ratings','spots','news') or di !~ '^[A-Za-z0-9][A-Za-z0-9_:-]{0,59}$' or jsonb_typeof(p)<>'object' or length(p::text)>case when eigen then 40000 when co='routes' then 30000 when co='news' then 20000 else 4000 end,true) then raise exception 'Das lässt sich nicht speichern.';end if;
 if eigen and di<>i::text then raise exception 'Das ist nicht dein Eintrag.';end if;
 if co='news' and not ad then raise exception 'Das darf nur die Leitung der App.';end if;
 select * into a from public.dok where c=co and id=di;if a.id is not null and a."by"<>i and not ad then raise exception 'Das hat jemand anderes eingetragen.';end if;
 if jsonb_typeof(p->'m') in('object','array') or (p->>'m' ~ '/' and p->>'m' !~ ('^'||coalesce(a."by",i)||'/[A-Za-z0-9_.-]{6,70}$')) then raise exception 'Diese Datei geht nicht.';end if;
 if a.id is null and not ad and (select count(*)>=400 or coalesce(sum(pg_column_size(d)),0)>3000000 from public.dok where "by"=i) then raise exception 'Du hast schon sehr viel eingetragen. Lösch erst etwas Altes.';end if;
 -- Die Prüfung am Ende greift auch, wenn jemand denselben Eintrag im selben Moment angelegt hat
 insert into public.dok as x(c,id,by,d) values(co,di,i,case when eigen then p else p||jsonb_build_object('by',i) end)
  on conflict(c,id) do update set d=case when eigen then excluded.d else excluded.d||jsonb_build_object('by',x."by") end,at=now() where x."by"=i or ad;
 if not found then raise exception 'Das hat jemand anderes eingetragen.';end if;
end$$;
create or replace function public.dok_weg(co text,di text) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();begin delete from public.dok where c=co and id=di and ("by"=i or intern.leitung());end$$;

-- ---------- Sicherung des eigenen Trainings, nur für einen selbst
create or replace function public.sich_setzen(p jsonb) returns numeric language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();
begin
 perform intern.bremse(i,'sich',240,3600);if jsonb_typeof(p) is distinct from 'object' or length(p::text)>4000000 then raise exception 'Die Sicherung ist zu groß.';end if;
 insert into public.sicherung as s(u,d) values(i,p) on conflict(u) do update set d=excluded.d,at=now();return floor(extract(epoch from now())*1000);
end$$;
create or replace function public.sich_holen(nur_zeit bool) returns jsonb language sql stable security definer set search_path='' as $$select jsonb_build_object('at',floor(extract(epoch from at)*1000),'d',case when nur_zeit then null else d end) from public.sicherung where u=intern.ich()$$;
create or replace function public.sich_weg() returns void language sql security definer set search_path='' as $$delete from public.sicherung where u=intern.ich()$$;

-- ---------- Leitung der App: Meldungen abarbeiten
create or replace function public.meldungen() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.nur_leitung();
begin
 return(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'art',m.art,'ziel',m.ziel,'grund',m.grund,'text',m.text,'at',floor(extract(epoch from m.at)*1000),'wer',m.wen,
  'post',case when m.art='post' then (select intern.karte(i,p) from public.post p where p.id=m.ziel) end) order by m.id),'[]') from(select * from public.meldung where not erledigt order by id limit 50) m);
end$$;
-- Gibt die Dateien zurück, die die App danach aus dem Speicher löschen soll. Aus der Datenbank heraus geht das nicht
drop function if exists public.meldung_tun(bigint,text);
create function public.meldung_tun(mid bigint,tun text) returns jsonb language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.nur_leitung();m public.meldung;f text;
begin
 if coalesce(tun not in('ok','loeschen','sperren'),true) then raise exception 'Das geht nicht.';end if;
 select * into m from public.meldung where id=mid;if m.id is null then return '[]';end if;
 if tun='sperren' then update public.profil set gesperrt=true where id=m.wen and id<>i and not admin;end if;
 if tun<>'ok' then
  if m.art='post' then delete from public.post where id=m.ziel returning d->>'m' into f;
  elsif m.art='kommentar' and m.ziel ~ '^[0-9]{1,18}$' then delete from public.kommentar where id=m.ziel::bigint;
  elsif m.art='nachricht' and m.ziel ~ '^[0-9]{1,18}$' then delete from public.nachricht where id=m.ziel::bigint;
  elsif m.art='gruppe' and tun='loeschen' then delete from public.raum where id::text=m.ziel and typ='gruppe';end if;
 end if;
 update public.meldung set erledigt=true where art=m.art and ziel=m.ziel;return case when f is null then '[]'::jsonb else jsonb_build_array(f) end;
end$$;

-- ---------- Rechte: nur angemeldete Konten dürfen die Funktionen aufrufen, innere Helfer niemand
do $$declare f record;begin
 for f in select p.oid::regprocedure s,n.nspname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in('intern') or (n.nspname='public' and p.proname in('handle_frei','konto_neu','profil_setzen','bilder','konto_weg','meine_daten','folgen','anfrage','blockieren','melden','posten','post_weg','feed','beitrag','gefallen','kommentieren','kommentar_weg','suche','person','liste','rang','dm','chat','senden','nachricht_weg','chat_ok','gruppe_neu','gruppe_dazu','gruppe_rein','gruppe_code','gruppe_raus','gruppe_setzen','gruppen','stand','doks','dok_setzen','dok_weg','sich_setzen','sich_holen','sich_weg','meldungen','meldung_tun')) loop
  execute format('revoke all on function %s from public, anon, authenticated',f.s);
  if f.nspname='public' then execute format('grant execute on function %s to authenticated',f.s);end if;
 end loop;end$$;
grant execute on function public.handle_frei(text) to anon;
-- Nur diese beiden braucht die Dateiregel unten. Aufrufen kann sie trotzdem niemand, das Schema intern ist zu
grant execute on function intern.hochladen(text),intern.leitung() to authenticated;

-- ---------- Bilder und Videos. Jeder darf nur in den eigenen Ordner schreiben, die Leitung darf gemeldete Dateien löschen
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('medien','medien',true,26214400,array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime']) on conflict(id) do nothing;
drop policy if exists "eigener Ordner lesen" on storage.objects;
drop policy if exists "eigener Ordner schreiben" on storage.objects;
drop policy if exists "eigener Ordner loeschen" on storage.objects;
create policy "eigener Ordner lesen" on storage.objects for select to authenticated using(bucket_id='medien' and ((storage.foldername(name))[1]=(select auth.uid())::text or (select intern.leitung())));
create policy "eigener Ordner schreiben" on storage.objects for insert to authenticated with check(bucket_id='medien' and intern.hochladen(name));
create policy "eigener Ordner loeschen" on storage.objects for delete to authenticated using(bucket_id='medien' and ((storage.foldername(name))[1]=(select auth.uid())::text or (select intern.leitung())));
