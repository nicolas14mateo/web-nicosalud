begin;
alter table public.requests
 add column affiliation text check(affiliation in ('Isapre','Fonasa','Sin afiliación')),
 add column age smallint check(age between 18 and 99),
 add column dependents text check(dependents in ('Sin cargas','1 carga','2 cargas','3 cargas','4 o más')),
 add column income text check(income in ('$1.100.000 a $1.299.999','$1.300.000 a $1.599.999','$1.600.000 a $1.999.999','$2.000.000 a $2.499.999','$2.500.000 o más'));
create function public.quote_request(person text,mobile text,mail text,agreed boolean,affiliation text,age integer,dependents text,income text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if agreed is not true or affiliation is null or age is null or dependents is null or income is null then raise exception 'Missing consent or profile'; end if;
 perform pg_advisory_xact_lock(hashtext(mobile));
 if exists(select 1 from public.requests where phone=mobile and created_at>now()-interval '15 minutes') then return; end if;
 insert into public.requests(name,phone,email,consent,affiliation,age,dependents,income)
 values(trim(person),mobile,nullif(trim(mail),''),'perfil-v2',affiliation,age,dependents,income);
end $$;
revoke all on function public.quote_request from public;
grant execute on function public.quote_request to anon,authenticated;
commit;
