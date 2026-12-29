-- Athletes Place: Server für Konten, Folgen, Beiträge, Chats und Gruppen (Supabase / Postgres)
-- Alle Tabellen sind gesperrt. Die App kommt nur über die Funktionen unten an Daten, jede prüft selbst, wer fragt.
create schema if not exists intern;
revoke all on schema intern from public, anon, authenticated;

create table public.profil(id uuid primary key references auth.users on delete cascade, handle text not null unique check(handle ~ '^[a-z0-9_.]{3,20}$'), nick text not null default '', bio text not null default '', pic text not null default '', pv text not null default '', cover text not null default '', privat bool not null default false, pub bool not null default false, werte jsonb not null default '{}', admin bool not null default false, gesperrt bool not null default false, gesehen timestamptz not null default now(), at timestamptz not null default now());
create table public.folgt(von uuid references public.profil on delete cascade, zu uuid references public.profil on delete cascade, ok bool not null, at timestamptz not null default now(), primary key(von,zu), check(von<>zu));
create index on public.folgt(zu,ok);
create table public.block(von uuid references public.profil on delete cascade, zu uuid references public.profil on delete cascade, primary key(von,zu));
create index on public.block(zu);
create table public.raum(id uuid primary key default gen_random_uuid(), typ text not null check(typ in('dm','gruppe')), name text not null default '', info text not null default '', m text not null default 'n', ziel numeric not null default 0, offen bool not null default false, by uuid references public.profil on delete set null, dm text unique, code text not null default left(replace(gen_random_uuid()::text,'-',''),16), at timestamptz not null default now(), zuletzt timestamptz not null default now());
create table public.mitglied(raum uuid references public.raum on delete cascade, u uuid references public.profil on delete cascade, chef bool not null default false, anfrage bool not null default false, gelesen timestamptz not null default now(), at timestamptz not null default now(), primary key(raum,u));
create index on public.mitglied(u);
create table public.post(id text primary key check(id ~ '^[a-z0-9]{4,40}$'), by uuid not null references public.profil on delete cascade, k text not null, ty text not null default '', d jsonb not null, sicht text not null check(sicht in('alle','folger')), g uuid references public.raum on delete cascade, at timestamptz not null default now());
create index on public.post(at desc);create index on public.post(by,at desc);create index on public.post(g);
create table public.gefaellt(post text references public.post on delete cascade, u uuid references public.profil on delete cascade, at timestamptz not null default now(), primary key(post,u));
create index on public.gefaellt(u);
create table public.kommentar(id bigint generated always as identity primary key, post text not null references public.post on delete cascade, by uuid not null references public.profil on delete cascade, t text not null, at timestamptz not null default now());
create index on public.kommentar(post,id);
create table public.nachricht(id bigint generated always as identity primary key, raum uuid not null references public.raum on delete cascade, by uuid references public.profil on delete cascade, t text not null default '', d jsonb, at timestamptz not null default now());
create index on public.nachricht(raum,id desc);
create table public.mitteilung(id bigint generated always as identity primary key, fuer uuid not null references public.profil on delete cascade, von uuid not null references public.profil on delete cascade, art text not null, ziel text not null default '', t text not null default '', at timestamptz not null default now(), unique(fuer,von,art,ziel));
create index on public.mitteilung(fuer,at desc);
create table public.meldung(id bigint generated always as identity primary key, von uuid references public.profil on delete set null, art text not null, ziel text not null, grund text not null, text text not null default '', at timestamptz not null default now(), erledigt bool not null default false);
create table public.dok(c text not null, id text not null, by uuid not null references public.profil on delete cascade, d jsonb not null, at timestamptz not null default now(), primary key(c,id));
create index on public.dok(by);
create table public.sicherung(u uuid primary key references public.profil on delete cascade, d jsonb not null, at timestamptz not null default now());
create table public.zaehler(u uuid references public.profil on delete cascade, art text, zeit timestamptz, n int not null default 1, primary key(u,art,zeit));

do $$declare t text;begin
 foreach t in array array['profil','folgt','block','raum','mitglied','post','gefaellt','kommentar','nachricht','mitteilung','meldung','dok','sicherung','zaehler'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from public, anon, authenticated',t);
 end loop;end$$;

-- ---------- Innere Helfer, von außen nicht erreichbar
create function intern.ich() returns uuid language plpgsql stable security definer set search_path='' as $$
declare i uuid:=auth.uid();begin
 if i is null then raise exception 'Bitte melde dich an.' using errcode='28000';end if;
 if not exists(select 1 from public.profil p where p.id=i and not p.gesperrt) then raise exception 'Dieses Konto ist gesperrt oder noch nicht eingerichtet.' using errcode='28000';end if;
 return i;end$$;
create function intern.bremse(i uuid,a text,mx int,sek int) returns void language plpgsql security definer set search_path='' as $$
declare z timestamptz:=to_timestamp(floor(extract(epoch from now())/sek)*sek);k int;begin
 insert into public.zaehler as x(u,art,zeit) values(i,a,z) on conflict(u,art,zeit) do update set n=x.n+1 returning n into k;
 if k=1 then delete from public.zaehler where u=i and art=a and zeit<z;end if;
 if k>mx then raise exception 'Das ging zu schnell. Warte kurz und versuch es noch einmal.' using errcode='P0001';end if;end$$;
create function intern.geblockt(a uuid,b uuid) returns bool language sql stable security definer set search_path='' as $$select exists(select 1 from public.block where (von=a and zu=b) or (von=b and zu=a))$$;
create function intern.dabei(i uuid,r uuid) returns bool language sql stable security definer set search_path='' as $$select exists(select 1 from public.mitglied where raum=r and u=i)$$;
-- Darf i das Profil von w sehen?
create function intern.offen(i uuid,w uuid) returns bool language sql stable security definer set search_path='' as $$
 select i=w or exists(select 1 from public.profil p where p.id=w and not p.gesperrt and not intern.geblockt(i,w) and (not p.privat or exists(select 1 from public.folgt f where f.von=i and f.zu=w and f.ok)))$$;
create function intern.sieht(i uuid,p public.post) returns bool language sql stable security definer set search_path='' as $$
 select case when p."by"=i then true when p.k='story' and p.at<now()-interval '24 hours' and not coalesce((p.d->>'pin')::numeric=1,false) then false
 when p.g is not null then intern.dabei(i,p.g) and not intern.geblockt(i,p."by") and exists(select 1 from public.profil x where x.id=p."by" and not x.gesperrt)
 when p.sicht='folger' then intern.offen(i,p."by") and exists(select 1 from public.folgt f where f.von=i and f.zu=p."by" and f.ok)
 else intern.offen(i,p."by") end$$;
create function intern.sag(an uuid,von uuid,art text,ziel text,t text) returns void language sql security definer set search_path='' as $$
 insert into public.mitteilung as m(fuer,von,art,ziel,t) select $1,$2,$3,$4,left($5,140) where $1<>$2 and not intern.geblockt($1,$2)
 on conflict on constraint mitteilung_fuer_von_art_ziel_key do update set t=excluded.t,at=case when excluded.art='like' then m.at else now() end$$;
-- Kurzprofile zu einer Liste von Konten
create function intern.leute(i uuid,ids uuid[]) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_object_agg(p.id,jsonb_strip_nulls(jsonb_build_object('h',p.handle,'nick',p.nick,'pv',nullif(p.pv,''),'privat',nullif(p.privat,false),'aus',case when p.gesperrt then true end))),'{}') from public.profil p where p.id=any(ids)$$;
create function intern.werte(p public.profil) returns jsonb language sql stable security definer set search_path='' as $$
 select case when p.pub then p.werte else '{}'::jsonb end||jsonb_build_object('h',p.handle,'nick',p.nick,'pv',p.pv,'cover',p.cover,'bio',p.bio)$$;
create function intern.karte(i uuid,p public.post) returns jsonb language sql stable security definer set search_path='' as $$
 select p.d||jsonb_strip_nulls(jsonb_build_object('id',p.id,'by',p."by",'k',p.k,'ty',p.ty,'g',p.g,'si',nullif(p.sicht,'alle'),'at',floor(extract(epoch from p.at)*1000),
  'lc',(select count(*) from public.gefaellt where post=p.id),'cc',(select count(*) from public.kommentar where post=p.id),'ml',(select floor(extract(epoch from at)*1000) from public.gefaellt where post=p.id and u=i)))$$;
create function intern.schreibt(i uuid,r uuid) returns void language plpgsql security definer set search_path='' as $$
declare x public.raum;a uuid;begin
 select * into x from public.raum where id=r;
 if x.id is null or not intern.dabei(i,r) then raise exception 'Diesen Chat gibt es nicht.';end if;
 if x.typ='dm' then select u into a from public.mitglied where raum=r and u<>i;
  if a is null or intern.geblockt(i,a) then raise exception 'Dieser Person kannst du nicht schreiben.';end if;end if;end$$;

-- ---------- Konto und Profil
create function public.handle_frei(h text) returns bool language sql stable security definer set search_path='' as $$select lower(h) ~ '^[a-z0-9_.]{3,20}$' and not exists(select 1 from public.profil where handle=lower(h))$$;
create function public.konto_neu(h text,n text,alt bool) returns void language plpgsql security definer set search_path='' as $$
begin if auth.uid() is null then raise exception 'Bitte melde dich an.' using errcode='28000';end if;
 if alt is not true then raise exception 'Du musst mindestens 16 Jahre alt sein.';end if;
 if lower(h) !~ '^[a-z0-9_.]{3,20}$' then raise exception 'Der Nutzername braucht 3 bis 20 Zeichen: Buchstaben, Zahlen, Punkt oder Unterstrich.';end if;
 if exists(select 1 from public.profil where handle=lower(h) and id<>auth.uid()) then raise exception 'Dieser Nutzername ist schon vergeben.';end if;
 insert into public.profil(id,handle,nick) values(auth.uid(),lower(h),left(coalesce(nullif(trim(n),''),h),30)) on conflict(id) do nothing;end$$;
create function public.profil_setzen(p jsonb) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();b text:=p->>'pic';begin perform intern.bremse(i,'profil',60,3600);
 if b is not null and b<>'' and (length(b)>120000 or b !~ '^data:image/jpeg;base64,[A-Za-z0-9+/=]+$') then raise exception 'Dieses Profilbild geht nicht.';end if;
 if p?'werte' and length((p->'werte')::text)>40000 then raise exception 'Das sind zu viele Werte.';end if;
 if p?'handle' and lower(p->>'handle')<>(select handle from public.profil where id=i) then
  if lower(p->>'handle') !~ '^[a-z0-9_.]{3,20}$' then raise exception 'Der Nutzername braucht 3 bis 20 Zeichen: Buchstaben, Zahlen, Punkt oder Unterstrich.';end if;
  if exists(select 1 from public.profil where handle=lower(p->>'handle')) then raise exception 'Dieser Nutzername ist schon vergeben.';end if;end if;
 update public.profil x set handle=coalesce(lower(p->>'handle'),x.handle),nick=coalesce(nullif(left(trim(p->>'nick'),30),''),x.nick),bio=coalesce(left(p->>'bio',160),x.bio),pic=coalesce(b,x.pic),pv=case when b is null then x.pv when b='' then '' else left(md5(b),8) end,
  cover=case when p->>'cover' ~ '^[a-z0-9]{0,20}$' then p->>'cover' else x.cover end,pub=coalesce((p->>'pub')::bool,x.pub),privat=coalesce((p->>'privat')::bool,x.privat),werte=case when jsonb_typeof(p->'werte')='object' then p->'werte' else x.werte end where id=i;
 if (p->>'privat')::bool is false then update public.folgt set ok=true where zu=i and not ok;delete from public.mitteilung where fuer=i and art='anfrage';end if;end$$;
create function public.bilder(ids uuid[]) returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_object_agg(id,jsonb_build_array(pv,pic)),'{}') from public.profil where intern.ich() is not null and id=any(ids[1:60]) and pic<>''$$;
create function public.konto_weg() returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=auth.uid();begin if i is null then raise exception 'Bitte melde dich an.' using errcode='28000';end if;
 delete from public.raum r where r.typ='dm' and intern.dabei(i,r.id);
 delete from public.raum r where r.typ='gruppe' and intern.dabei(i,r.id) and not exists(select 1 from public.mitglied m where m.raum=r.id and m.u<>i);
 update public.mitglied m set chef=true where m.u=(select x.u from public.mitglied x where x.raum=m.raum and x.u<>i order by x.at limit 1) and exists(select 1 from public.mitglied c where c.raum=m.raum and c.u=i and c.chef) and not exists(select 1 from public.mitglied c where c.raum=m.raum and c.u<>i and c.chef);
 delete from auth.users where id=i;end$$;

-- ---------- Folgen, Blockieren, Melden
create function public.folgen(w uuid,an bool) returns text language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();pr bool;o bool;begin perform intern.bremse(i,'folgen',200,3600);
 if not an then delete from public.folgt where von=i and zu=w;delete from public.mitteilung where fuer=w and von=i and art in('anfrage','folgt');return '';end if;
 select privat into pr from public.profil where id=w and not gesperrt;
 if pr is null or w=i or intern.geblockt(i,w) then raise exception 'Dieser Person kannst du nicht folgen.';end if;
 insert into public.folgt(von,zu,ok) values(i,w,not pr) on conflict do nothing;select ok into o from public.folgt where von=i and zu=w;
 perform intern.sag(w,i,case when o then 'folgt' else 'anfrage' end,'','');return case when o then 'ja' else 'anfrage' end;end$$;
create function public.anfrage(w uuid,ja bool) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();begin
 if ja then update public.folgt set ok=true where von=w and zu=i and not ok;if found then perform intern.sag(w,i,'angenommen','','');end if;
 else delete from public.folgt where von=w and zu=i;end if;delete from public.mitteilung where fuer=i and von=w and art='anfrage';end$$;
create function public.blockieren(w uuid,an bool) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();begin if w=i then return;end if;
 if an then insert into public.block values(i,w) on conflict do nothing;delete from public.folgt where (von=i and zu=w) or (von=w and zu=i);delete from public.mitteilung where (fuer=i and von=w) or (fuer=w and von=i);
 else delete from public.block where von=i and zu=w;end if;end$$;
create function public.melden(art text,ziel text,grund text,txt text) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();s text:='';begin perform intern.bremse(i,'melden',20,3600);
 if art not in('post','kommentar','person','nachricht','gruppe') then raise exception 'Das lässt sich nicht melden.';end if;
 -- Von privaten Nachrichten kommt nur die gemeldete in die Meldung, und nur wenn man selbst im Chat ist
 if art='nachricht' then select left(n.t,500) into s from public.nachricht n where n.id::text=ziel and intern.dabei(i,n.raum);if s is null then raise exception 'Das lässt sich nicht melden.';end if;end if;
 if art='kommentar' then select left(k.t,500) into s from public.kommentar k where k.id::text=ziel;end if;
 insert into public.meldung(von,art,ziel,grund,text) values(i,art,left(ziel,60),left(grund,60),left(coalesce(s,'')||case when txt<>'' then E'\nHinweis: '||txt else '' end,900));end$$;

-- ---------- Beiträge
create function public.posten(pid text,p jsonb) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();n jsonb;gr uuid;alt public.post;t0 text:=coalesce(p->>'ty','');m0 text:=p->>'m';begin perform intern.bremse(i,'posten',60,3600);
 if coalesce(p->>'k','') not in('post','story','clip','pr') or t0 not in('','image','video') then raise exception 'Dieser Beitrag geht nicht.';end if;
 if m0 is not null and m0 !~ ('^'||i||'/[A-Za-z0-9_-]{6,60}\.(jpg|jpeg|png|webp|mp4|webm|mov)$') then raise exception 'Diese Datei geht nicht.';end if;
 if (m0 is null)<>(t0='') then raise exception 'Diese Datei geht nicht.';end if;
 if coalesce(trim(p->>'t'),'')='' and m0 is null then raise exception 'Schreib etwas oder wähle ein Bild.';end if;
 n:=jsonb_strip_nulls(jsonb_build_object('t',left(coalesce(p->>'t',''),600),'b',nullif(left(p->>'b',90),''),'sp',nullif(left(p->>'sp',40),''),'m',m0,'r',case when jsonb_typeof(p->'r')='number' then p->'r' end,'pin',case when p->>'pin'='1' then 1 end));
 select * into alt from public.post where id=pid;
 if alt.id is not null then if alt."by"<>i then raise exception 'Das ist nicht dein Beitrag.';end if;update public.post set d=n where id=pid;return;end if;
 if p->>'g' is not null then gr:=(p->>'g')::uuid;if not exists(select 1 from public.raum where id=gr and typ='gruppe') or not intern.dabei(i,gr) then raise exception 'Du bist nicht in dieser Gruppe.';end if;end if;
 insert into public.post(id,by,k,ty,d,sicht,g) values(pid,i,p->>'k',t0,n,case when p->>'si'='folger' then 'folger' else 'alle' end,gr);end$$;
create function public.post_weg(pid text) returns void language sql security definer set search_path='' as $$delete from public.post where id=pid and by=intern.ich()$$;
create function public.feed(art text,vor numeric,n int) returns jsonb language sql stable security definer set search_path='' as $$
 with i as(select intern.ich() u),x as(select p from public.post p,i where p.at<coalesce(to_timestamp(vor/1000),now()+interval '1 minute') and (art='' or (art='folge' and (p."by"=i.u or exists(select 1 from public.folgt f where f.von=i.u and f.zu=p."by" and f.ok))) or p.ty=art) and intern.sieht(i.u,p) order by p.at desc limit least(greatest(n,1),40))
 select jsonb_build_object('p',coalesce((select jsonb_agg(intern.karte(i.u,x.p)) from x,i),'[]'),'l',intern.leute((select u from i),(select array_agg((x.p)."by") from x)))$$;
create function public.beitrag(pid text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();p public.post;k jsonb;begin select * into p from public.post where id=pid;if p.id is null or not intern.sieht(i,p) then return null;end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'u',c."by",'t',c.t,'at',floor(extract(epoch from c.at)*1000)) order by c.id),'[]') into k from(select * from public.kommentar where post=pid and not intern.geblockt(i,by) order by id desc limit 200) c;
 return jsonb_build_object('p',intern.karte(i,p),'k',k,'l',intern.leute(i,array(select (e->>'u')::uuid from jsonb_array_elements(k) e)||p."by"));end$$;
create function public.gefallen(pid text,an bool) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();p public.post;begin perform intern.bremse(i,'like',600,3600);select * into p from public.post where id=pid;
 if p.id is null or not intern.sieht(i,p) then raise exception 'Diesen Beitrag gibt es nicht mehr.';end if;
 if an then insert into public.gefaellt(post,u) values(pid,i) on conflict do nothing;perform intern.sag(p."by",i,'like',pid,coalesce(p.d->>'t',''));
 else delete from public.gefaellt where post=pid and u=i;delete from public.mitteilung where fuer=p."by" and von=i and art='like' and ziel=pid;end if;end$$;
create function public.kommentieren(pid text,txt text) returns bigint language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();p public.post;n bigint;begin perform intern.bremse(i,'komm',100,3600);select * into p from public.post where id=pid;
 if p.id is null or not intern.sieht(i,p) then raise exception 'Diesen Beitrag gibt es nicht mehr.';end if;if trim(txt)='' then raise exception 'Schreib etwas.';end if;
 insert into public.kommentar(post,by,t) values(pid,i,left(trim(txt),300)) returning id into n;perform intern.sag(p."by",i,'komm',pid,txt);return n;end$$;
create function public.kommentar_weg(kid bigint) returns void language sql security definer set search_path='' as $$delete from public.kommentar k where k.id=kid and (k."by"=intern.ich() or exists(select 1 from public.post p where p.id=k.post and p."by"=intern.ich()))$$;

-- ---------- Menschen
create function public.suche(w text) returns jsonb language sql stable security definer set search_path='' as $$
 with i as(select intern.ich() u),s as(select replace(replace(lower(trim(both ' @' from w)),'%',''),'_','\_') w),x as(select p.id,p.at,(select count(*) from public.folgt f where f.zu=p.id and f.ok) n from public.profil p,i,s where p.id<>i.u and not p.gesperrt and not intern.geblockt(i.u,p.id) and (s.w='' or p.handle like s.w||'%' or lower(p.nick) like '%'||s.w||'%') order by n desc,p.at desc limit 40)
 select jsonb_build_object('i',coalesce((select jsonb_agg(id order by n desc) from x),'[]'),'l',intern.leute((select u from i),(select array_agg(id) from x)))$$;
create function public.person(w text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();p public.profil;o bool;begin
 select * into p from public.profil where case when w ~ '^[0-9a-f-]{36}$' then id=w::uuid else handle=lower(w) end;
 if p.id is null or p.gesperrt or exists(select 1 from public.block where von=p.id and zu=i) then return null;end if;o:=intern.offen(i,p.id);
 return jsonb_build_object('id',p.id,'p',case when o then intern.werte(p) else jsonb_build_object('h',p.handle,'nick',p.nick,'pv',p.pv,'bio',p.bio) end,'privat',p.privat,'zu',not o,'block',exists(select 1 from public.block where von=i and zu=p.id),
  'folge',(select case when ok then 'ja' else 'anfrage' end from public.folgt where von=i and zu=p.id),'folgtmir',exists(select 1 from public.folgt where von=p.id and zu=i and ok),
  'fans',(select count(*) from public.folgt where zu=p.id and ok),'folgt',(select count(*) from public.folgt where von=p.id and ok),'n',(select count(*) from public.post x where x."by"=p.id and x.g is null and x.k<>'story'),
  'posts',case when o then coalesce((select jsonb_agg(intern.karte(i,x)) from(select * from public.post y where y."by"=p.id and y.g is null and intern.sieht(i,y) order by y.at desc limit 60) x),'[]') else '[]'::jsonb end);end$$;
create function public.liste(w uuid,art text) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();a uuid[];begin if not intern.offen(i,w) then return jsonb_build_object('i','[]'::jsonb,'l','{}'::jsonb);end if;
 if art='fans' then select array_agg(von) into a from(select von from public.folgt where zu=w and ok and not intern.geblockt(i,von) order by at desc limit 300) z;else select array_agg(zu) into a from(select zu from public.folgt where von=w and ok and not intern.geblockt(i,zu) order by at desc limit 300) z;end if;
 return jsonb_build_object('i',to_jsonb(coalesce(a,'{}')),'l',intern.leute(i,a));end$$;
create function public.rang() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_object_agg(p.id,intern.werte(p)),'{}') from(select * from public.profil q where q.pub and intern.offen(intern.ich(),q.id) order by q.gesehen desc limit 400) p$$;

-- ---------- Chats und Gruppen
create function public.dm(w uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();k text:=least(i,w)||'_'||greatest(i,w);r uuid;begin
 if w=i or intern.geblockt(i,w) or not exists(select 1 from public.profil where id=w and not gesperrt) then raise exception 'Dieser Person kannst du nicht schreiben.';end if;
 select id into r from public.raum where dm=k;if r is not null then return r;end if;perform intern.bremse(i,'dm',30,3600);
 insert into public.raum(typ,dm,by) values('dm',k,i) returning id into r;
 -- Wer mir nicht folgt, bekommt den Chat erst als Anfrage
 insert into public.mitglied(raum,u,anfrage) values(r,i,false),(r,w,not exists(select 1 from public.folgt where von=w and zu=i and ok));return r;end$$;
create function public.chat(r uuid,vor bigint,nach bigint) returns jsonb language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();x public.raum;n jsonb;m jsonb;begin
 select * into x from public.raum where id=r;if x.id is null or not intern.dabei(i,r) then return null;end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',z.id,'u',z."by",'t',z.t,'d',z.d,'at',floor(extract(epoch from z.at)*1000)) order by z.id),'[]') into n from(select * from public.nachricht where raum=r and (vor is null or id<vor) and (nach is null or id>nach) and (x.typ='dm' or not intern.geblockt(i,by)) order by id desc limit 60) z;
 if vor is null then update public.mitglied set gelesen=now() where raum=r and u=i;end if;
 select jsonb_agg(jsonb_build_object('u',y.u,'chef',y.chef,'ab',case when y.anfrage then 0 else floor(extract(epoch from y.gelesen)*1000) end) order by y.at) into m from public.mitglied y where raum=r;
 return jsonb_build_object('r',jsonb_build_object('id',x.id,'typ',x.typ,'name',x.name,'desc',x.info,'m',x.m,'goal',x.ziel,'offen',x.offen,'by',x."by",'anfrage',(select anfrage from public.mitglied where raum=r and u=i)),'n',n,'m',m,'l',intern.leute(i,array(select u from public.mitglied where raum=r)||array(select (e->>'u')::uuid from jsonb_array_elements(n) e where e->>'u' is not null)));end$$;
create function public.senden(r uuid,txt text,p text) returns bigint language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();k bigint;po public.post;begin perform intern.bremse(i,'senden',40,60);perform intern.schreibt(i,r);
 if p is not null then select * into po from public.post where id=p;if po.id is null or not intern.sieht(i,po) then raise exception 'Diesen Beitrag gibt es nicht mehr.';end if;end if;
 if trim(coalesce(txt,''))='' and p is null then raise exception 'Schreib etwas.';end if;
 -- Vor der Annahme höchstens drei Nachrichten an Fremde
 if exists(select 1 from public.raum x join public.mitglied m on m.raum=x.id where x.id=r and x.typ='dm' and m.u<>i and m.anfrage) and (select count(*) from public.nachricht where raum=r and by=i)>=3 then raise exception 'Warte, bis die Anfrage angenommen ist.';end if;
 insert into public.nachricht(raum,by,t,d) values(r,i,left(trim(coalesce(txt,'')),1000),case when p is not null then jsonb_build_object('p',p) end) returning id into k;
 update public.raum set zuletzt=now() where id=r;update public.mitglied set anfrage=false,gelesen=now() where raum=r and u=i;return k;end$$;
create function public.nachricht_weg(nid bigint) returns void language sql security definer set search_path='' as $$delete from public.nachricht where id=nid and by=intern.ich()$$;
create function public.chat_ok(r uuid) returns void language sql security definer set search_path='' as $$update public.mitglied set anfrage=false where raum=r and u=intern.ich()$$;
create function public.gruppe_neu(p jsonb,wen uuid[]) returns uuid language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();r uuid;begin perform intern.bremse(i,'gruppe',10,3600);if trim(coalesce(p->>'name',''))='' then raise exception 'Die Gruppe braucht einen Namen.';end if;
 insert into public.raum(typ,name,info,m,ziel,offen,by) values('gruppe',left(trim(p->>'name'),40),left(coalesce(p->>'desc',''),140),case when p->>'m'='km' then 'km' else 'n' end,least(greatest(coalesce((p->>'goal')::numeric,0),0),1000000),coalesce((p->>'offen')::bool,false),i) returning id into r;
 insert into public.mitglied(raum,u,chef) values(r,i,true);perform public.gruppe_dazu(r,wen);return r;end$$;
create function public.gruppe_dazu(r uuid,wen uuid[]) returns int language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();w uuid;n int:=0;begin if not exists(select 1 from public.raum where id=r and typ='gruppe') or not intern.dabei(i,r) then raise exception 'Du bist nicht in dieser Gruppe.';end if;
 -- Hinzufügen darf man nur, wer einem selbst folgt. Alle anderen treten über den Einladungslink bei
 foreach w in array coalesce(wen,'{}') loop if (select count(*) from public.mitglied where raum=r)<200 and exists(select 1 from public.folgt where von=w and zu=i and ok) and not intern.geblockt(i,w) then
  insert into public.mitglied(raum,u) values(r,w) on conflict do nothing;if found then n:=n+1;perform intern.sag(w,i,'gruppe',r::text,(select name from public.raum where id=r));end if;end if;end loop;return n;end$$;
create function public.gruppe_rein(r uuid,code text) returns uuid language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();x public.raum;begin perform intern.bremse(i,'rein',60,3600);select * into x from public.raum where typ='gruppe' and case when gruppe_rein.code is not null then raum.code=gruppe_rein.code else id=r and offen end limit 1;
 if x.id is null then raise exception 'Diese Gruppe gibt es nicht oder sie ist nicht offen.';end if;if exists(select 1 from public.sperre_gruppe s where s.raum=x.id and s.u=i) then raise exception 'Du kannst dieser Gruppe nicht beitreten.';end if;
 if (select count(*) from public.mitglied where raum=x.id)>=200 then raise exception 'Diese Gruppe ist voll.';end if;insert into public.mitglied(raum,u) values(x.id,i) on conflict do nothing;return x.id;end$$;
create table public.sperre_gruppe(raum uuid references public.raum on delete cascade, u uuid references public.profil on delete cascade, primary key(raum,u));
alter table public.sperre_gruppe enable row level security;revoke all on public.sperre_gruppe from public, anon, authenticated;
create function public.gruppe_code(r uuid) returns text language sql stable security definer set search_path='' as $$select code from public.raum where id=r and typ='gruppe' and intern.dabei(intern.ich(),r)$$;
create function public.gruppe_raus(r uuid,w uuid) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();begin
 if w<>i then if not exists(select 1 from public.mitglied where raum=r and u=i and chef) then raise exception 'Das darf nur die Gruppenleitung.';end if;insert into public.sperre_gruppe values(r,w) on conflict do nothing;end if;
 delete from public.mitglied where raum=r and u=w and exists(select 1 from public.raum where id=r and typ='gruppe');
 if not exists(select 1 from public.mitglied where raum=r) then delete from public.raum where id=r and typ='gruppe';
 elsif not exists(select 1 from public.mitglied where raum=r and chef) then update public.mitglied set chef=true where raum=r and u=(select u from public.mitglied where raum=r order by at limit 1);end if;end$$;
create function public.gruppe_setzen(r uuid,p jsonb) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();begin if not exists(select 1 from public.mitglied m join public.raum x on x.id=m.raum where m.raum=r and m.u=i and m.chef and x.typ='gruppe') then raise exception 'Das darf nur die Gruppenleitung.';end if;
 if p?'weg' then delete from public.raum where id=r;return;end if;
 update public.raum set name=coalesce(nullif(left(trim(p->>'name'),40),''),name),info=coalesce(left(p->>'desc',140),info),m=case when p->>'m' in('n','km') then p->>'m' else m end,ziel=least(greatest(coalesce((p->>'goal')::numeric,ziel),0),1000000),offen=coalesce((p->>'offen')::bool,offen) where id=r;end$$;
create function public.gruppen() returns jsonb language sql stable security definer set search_path='' as $$
 with i as(select intern.ich() u) select coalesce(jsonb_object_agg(r.id,jsonb_build_object('name',r.name,'desc',r.info,'m',r.m,'goal',r.ziel,'offen',r.offen,'by',r."by",'z',(select count(*) from public.mitglied where raum=r.id),'dabei',intern.dabei((select u from i),r.id))),'{}') from(select * from public.raum x where x.typ='gruppe' and (intern.dabei((select u from i),x.id) or x.offen and not intern.geblockt((select u from i),x."by")) order by intern.dabei((select u from i),x.id) desc,x.zuletzt desc limit 120) r$$;

-- ---------- Alles, was die App regelmäßig abfragt
create function public.stand() returns jsonb language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();c jsonb;m jsonb;begin update public.profil set gesehen=now() where id=i and gesehen<now()-interval '10 minutes';
 select coalesce(jsonb_agg(z.j order by z.zuletzt desc),'[]') into c from(select r.zuletzt,jsonb_strip_nulls(jsonb_build_object('id',r.id,'typ',r.typ,'name',r.name,'z',floor(extract(epoch from r.zuletzt)*1000),'anfrage',nullif(y.anfrage,false),'u',(select o.u from public.mitglied o where r.typ='dm' and o.raum=r.id and o.u<>i),
   'l',(select jsonb_build_object('u',n."by",'t',left(n.t,80),'p',n.d->>'p','at',floor(extract(epoch from n.at)*1000)) from public.nachricht n where n.raum=r.id and (r.typ='dm' or not intern.geblockt(i,n."by")) order by n.id desc limit 1),'neu',(select nullif(count(*),0) from public.nachricht n where n.raum=r.id and n.at>y.gelesen and n."by"<>i and (r.typ='dm' or not intern.geblockt(i,n."by"))))) j
   from public.mitglied y join public.raum r on r.id=y.raum where y.u=i and (r.typ='gruppe' or exists(select 1 from public.nachricht n where n.raum=r.id)) and not (r.typ='dm' and exists(select 1 from public.mitglied o where o.raum=r.id and o.u<>i and intern.geblockt(i,o.u))) order by r.zuletzt desc limit 80) z;
 select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'u',x.von,'art',x.art,'ziel',x.ziel,'t',x.t,'at',floor(extract(epoch from x.at)*1000)) order by x.at desc),'[]') into m from(select * from public.mitteilung where fuer=i order by at desc limit 60) x;
 return jsonb_build_object('ich',(select jsonb_build_object('id',id,'h',handle,'nick',nick,'bio',bio,'pv',pv,'privat',privat,'pub',pub,'admin',admin,'cover',cover) from public.profil where id=i),'folge',coalesce((select jsonb_agg(zu) from public.folgt where von=i and ok),'[]'),'offen',coalesce((select jsonb_agg(zu) from public.folgt where von=i and not ok),'[]'),
  'fans',(select count(*) from public.folgt where zu=i and ok),'block',coalesce((select jsonb_agg(zu) from public.block where von=i),'[]'),'chats',c,'mit',m,'meld',case when (select admin from public.profil where id=i) then (select count(*) from public.meldung where not erledigt) end,
  'l',intern.leute(i,array(select zu from public.folgt where von=i limit 500)||array(select zu from public.block where von=i)||array(select (e->>'u')::uuid from jsonb_array_elements(c) e where e?'u')||array(select (e->'l'->>'u')::uuid from jsonb_array_elements(c) e where e->'l'?'u')||array(select (e->>'u')::uuid from jsonb_array_elements(m) e)));end$$;

-- ---------- Gemeinsame Daten: Orte, Routen, Gerichte, Bewertungen, Bestzeiten
create function public.doks() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_object_agg(c,o),'{}') from(select c,jsonb_object_agg(id,d) o from(select x.*,row_number() over(partition by x.c order by x.at desc) nr from public.dok x where intern.offen(intern.ich(),x."by") or x.c in('spots','routes','gyms','dishes','news')) y where nr<=1500 group by c) z$$;
create function public.dok_setzen(co text,di text,p jsonb) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();a public.dok;begin perform intern.bremse(i,'dok',200,3600);
 if co not in('routes','gyms','dishes','efforts','ratings','spots','news') or di !~ '^[A-Za-z0-9_:-]{1,60}$' or jsonb_typeof(p)<>'object' or length(p::text)>60000 then raise exception 'Das lässt sich nicht speichern.';end if;
 if co in('efforts','ratings') and di<>i::text then raise exception 'Das ist nicht dein Eintrag.';end if;
 if co='news' and not (select admin from public.profil where id=i) then raise exception 'Das darf nur die Leitung der App.';end if;
 if p?'m' and jsonb_typeof(p->'m')='string' and p->>'m' ~ '/' and p->>'m' !~ ('^'||i||'/[A-Za-z0-9_.-]{6,70}$') then raise exception 'Diese Datei geht nicht.';end if;
 select * into a from public.dok where c=co and id=di;if a.id is not null and a."by"<>i and not (select admin from public.profil where id=i) then raise exception 'Das hat jemand anderes eingetragen.';end if;
 insert into public.dok as x(c,id,by,d) values(co,di,i,case when co in('efforts','ratings') then p else p||jsonb_build_object('by',coalesce(a."by",i)) end) on conflict(c,id) do update set d=excluded.d,at=now();end$$;
create function public.dok_weg(co text,di text) returns void language sql security definer set search_path='' as $$delete from public.dok where c=co and id=di and (by=intern.ich() or (select admin from public.profil where id=intern.ich()))$$;

-- ---------- Sicherung des eigenen Trainings, nur für einen selbst
create function public.sich_setzen(p jsonb) returns numeric language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();begin perform intern.bremse(i,'sich',240,3600);if length(p::text)>8000000 then raise exception 'Die Sicherung ist zu groß.';end if;
 insert into public.sicherung as s(u,d) values(i,p) on conflict(u) do update set d=excluded.d,at=now();return floor(extract(epoch from now())*1000);end$$;
create function public.sich_holen(nur_zeit bool) returns jsonb language sql stable security definer set search_path='' as $$select jsonb_build_object('at',floor(extract(epoch from at)*1000),'d',case when nur_zeit then null else d end) from public.sicherung where u=intern.ich()$$;
create function public.sich_weg() returns void language sql security definer set search_path='' as $$delete from public.sicherung where u=intern.ich()$$;

-- ---------- Leitung der App: Meldungen abarbeiten
create function public.meldungen() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare i uuid:=intern.ich();begin if not (select admin from public.profil where id=i) then raise exception 'Das darf nur die Leitung der App.';end if;
 return(select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'art',m.art,'ziel',m.ziel,'grund',m.grund,'text',m.text,'at',floor(extract(epoch from m.at)*1000),'wer',case m.art when 'person' then m.ziel when 'post' then (select by::text from public.post where id=m.ziel) when 'kommentar' then (select by::text from public.kommentar where id::text=m.ziel) when 'nachricht' then (select by::text from public.nachricht where id::text=m.ziel) end,
  'post',case when m.art='post' then (select intern.karte(i,p) from public.post p where p.id=m.ziel) end) order by m.id),'[]') from(select * from public.meldung where not erledigt order by id limit 50) m);end$$;
create function public.meldung_tun(mid bigint,tun text) returns void language plpgsql security definer set search_path='' as $$
declare i uuid:=intern.ich();m public.meldung;w uuid;begin if not (select admin from public.profil where id=i) then raise exception 'Das darf nur die Leitung der App.';end if;
 select * into m from public.meldung where id=mid;if m.id is null then return;end if;
 w:=case m.art when 'person' then m.ziel::uuid when 'post' then (select by from public.post where id=m.ziel) when 'kommentar' then (select by from public.kommentar where id::text=m.ziel) when 'nachricht' then (select by from public.nachricht where id::text=m.ziel) end;
 if tun='sperren' and w is not null and w<>i then update public.profil set gesperrt=true where id=w and not admin;end if;
 if tun in('loeschen','sperren') then if m.art='post' then delete from public.post where id=m.ziel;elsif m.art='kommentar' then delete from public.kommentar where id::text=m.ziel;elsif m.art='nachricht' then delete from public.nachricht where id::text=m.ziel;elsif m.art='gruppe' and tun='loeschen' then delete from public.raum where id::text=m.ziel and typ='gruppe';end if;end if;
 update public.meldung set erledigt=true where art=m.art and ziel=m.ziel;end$$;

-- ---------- Rechte: nur angemeldete Konten dürfen die Funktionen aufrufen, innere Helfer niemand
do $$declare f record;begin
 for f in select p.oid::regprocedure s,n.nspname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in('intern') or (n.nspname='public' and p.proname in('handle_frei','konto_neu','profil_setzen','bilder','konto_weg','folgen','anfrage','blockieren','melden','posten','post_weg','feed','beitrag','gefallen','kommentieren','kommentar_weg','suche','person','liste','rang','dm','chat','senden','nachricht_weg','chat_ok','gruppe_neu','gruppe_dazu','gruppe_rein','gruppe_code','gruppe_raus','gruppe_setzen','gruppen','stand','doks','dok_setzen','dok_weg','sich_setzen','sich_holen','sich_weg','meldungen','meldung_tun')) loop
  execute format('revoke all on function %s from public, anon, authenticated',f.s);
  if f.nspname='public' then execute format('grant execute on function %s to authenticated',f.s);end if;
 end loop;end$$;
grant execute on function public.handle_frei(text) to anon;

-- ---------- Bilder und Videos. Jeder darf nur in den eigenen Ordner schreiben
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('medien','medien',true,26214400,array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime']) on conflict(id) do nothing;
create policy "eigener Ordner lesen" on storage.objects for select to authenticated using(bucket_id='medien' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "eigener Ordner schreiben" on storage.objects for insert to authenticated with check(bucket_id='medien' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "eigener Ordner loeschen" on storage.objects for delete to authenticated using(bucket_id='medien' and (storage.foldername(name))[1]=(select auth.uid())::text);
