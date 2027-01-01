-- Nur für Tests: ahmt die Teile von Supabase nach, die das Schema braucht
do $r$ begin create role anon nologin; exception when duplicate_object then null; end $r$;do $r$ begin create role authenticated nologin; exception when duplicate_object then null; end $r$;do $r$ begin create role service_role nologin bypassrls; exception when duplicate_object then null; end $r$;
create schema auth;create schema storage;
create table auth.users(id uuid primary key default gen_random_uuid(),email text unique,pw text);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth,storage to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
create table storage.buckets(id text primary key,name text,public bool,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text,owner uuid,metadata jsonb,created_at timestamptz default now());alter table storage.objects enable row level security;grant all on storage.objects to authenticated,anon;
create function storage.foldername(name text) returns text[] language sql immutable as $$select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1]$$;
alter default privileges in schema public grant all on tables to anon,authenticated;alter default privileges in schema public grant all on sequences to anon,authenticated;alter default privileges in schema public grant execute on functions to anon,authenticated;grant usage on schema public to anon,authenticated;
