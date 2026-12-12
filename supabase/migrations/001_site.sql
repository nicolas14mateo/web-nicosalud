begin;
create table public.requests (
 id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
 name text not null check(length(name) between 2 and 80), phone text not null check(phone ~ '^569[0-9]{8}$'),
 email text check(length(email)<=150 and email ~ '^[^ @]+@[^ @]+[.][^ @]+$'),
 consent text not null default 'contacto-v1', status text not null default 'Nueva' check(status in ('Nueva','Contactada','Cotizada','Cerrada')),
 notes text not null default '' check(length(notes)<=2000)
);
create index on public.requests(created_at desc);
create index on public.requests(phone,created_at);
create table public.editions (
 id bigint generated always as identity primary key, created_at timestamptz default now(),
 author uuid default auth.uid(), content jsonb not null check(pg_column_size(content)<60000)
);
create view public.homepage with (security_barrier=true) as select content from public.editions order by id desc limit 1;
alter table public.requests enable row level security;
alter table public.editions enable row level security;
revoke all on public.requests,public.editions,public.homepage from anon,authenticated,public;
grant select on public.homepage to anon,authenticated;
grant select,update(status,notes) on public.requests to authenticated;
grant select,insert(content) on public.editions to authenticated;
create policy sales on public.requests for all to authenticated using ((auth.jwt()->'app_metadata'->>'nico_role') in ('owner','admin','sales'));
create policy editors on public.editions for all to authenticated using ((auth.jwt()->'app_metadata'->>'nico_role') in ('owner','admin','editor'));
create function public.contact(person text, mobile text, mail text, agreed boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if agreed is not true then raise exception 'Consent required'; end if;
 perform pg_advisory_xact_lock(hashtext(mobile));
 if exists(select 1 from public.requests where phone=mobile and created_at>now()-interval '15 minutes') then return; end if;
 insert into public.requests(name,phone,email) values(trim(person),mobile,nullif(trim(mail),''));
end $$;
revoke all on function public.contact from public;
grant execute on function public.contact to anon,authenticated;
commit;
