-- AZ Dental урилга: Supabase > SQL Editor дээр бүхлээр нь нэг удаа ажиллуулна.
-- Өмнө нь Authentication > Users хэсэгт админ хэрэглэгчээ нэмсэн байх ёстой.
-- Дахин ажиллуулбал бүртгэл, текст устахгүй.
-- Хүснэгтүүд нийтэд хаалттай. Гаднаас зөвхөн доорх public.urilga_… функцээр хандана.

begin;

create schema if not exists az_urilga;
revoke all on schema az_urilga from public, anon, authenticated;

create table if not exists az_urilga.site (
  id smallint primary key default 1 check (id = 1),
  content jsonb not null default '{}',
  version integer not null default 1,
  open boolean not null default true,
  invited text[] not null default '{}'
);
create table if not exists az_urilga.rsvps (
  id uuid primary key default gen_random_uuid(),
  token bytea not null,
  name text not null,
  role text not null,
  coming boolean not null,
  created timestamptz not null default now(),
  updated timestamptz not null default now()
);
create table if not exists az_urilga.admins (user_id uuid primary key references auth.users (id) on delete cascade);

alter table az_urilga.site enable row level security;
alter table az_urilga.rsvps enable row level security;
alter table az_urilga.admins enable row level security;
revoke all on all tables in schema az_urilga from public, anon, authenticated;
insert into az_urilga.site (id) values (1) on conflict do nothing;

create or replace function az_urilga.line(v text, size integer) returns text
language sql immutable set search_path = '' as $$
  select left(btrim(regexp_replace(coalesce(v, ''), '[[:space:][:cntrl:]]+', ' ', 'g')), size)
$$;

create or replace function az_urilga.require_admin() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from az_urilga.admins a where a.user_id = auth.uid()) then
    raise sqlstate 'PT403' using message = 'Энэ хэрэглэгч админ эрхгүй байна.';
  end if;
end $$;

-- Урилга: нийтэд харагдах текст
create or replace function public.urilga_site() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('content', s.content, 'open', s.open) from az_urilga.site s where s.id = 1
$$;

-- Урилга: бүртгүүлэх, эсвэл өөрийн нууц тасалбараар хариугаа өөрчлөх
create or replace function public.urilga_rsvp(p_name text, p_role text, p_coming boolean, p_ticket text default null) returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_name text := az_urilga.line(p_name, 80);
  v_role text := az_urilga.line(p_role, 60);
  v_secret text; v_id uuid; v_open boolean;
begin
  if v_name !~ '[[:alpha:]]' or v_role = '' or p_coming is null then
    raise sqlstate 'PT400' using message = 'Нэр, албан тушаал, хариугаа бөглөнө үү.';
  end if;
  select s.open into v_open from az_urilga.site s where s.id = 1 for update;
  if not v_open then raise sqlstate 'PT403' using message = 'Бүртгэл хаагдсан байна.'; end if;

  if p_ticket ~ '^[0-9a-f-]{36}\.[0-9a-f]{64}$' then
    update az_urilga.rsvps r set name = v_name, role = v_role, coming = p_coming, updated = now()
      where r.id = split_part(p_ticket, '.', 1)::uuid and r.token = sha256(convert_to(split_part(p_ticket, '.', 2), 'UTF8'));
    if found then return p_ticket; end if;
  end if;

  if (select count(*) from az_urilga.rsvps) >= 1000 then
    raise sqlstate 'PT403' using message = 'Бүртгэл дүүрсэн байна.';
  end if;
  v_secret := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  insert into az_urilga.rsvps (token, name, role, coming)
    values (sha256(convert_to(v_secret, 'UTF8')), v_name, v_role, p_coming) returning id into v_id;
  return v_id || '.' || v_secret;
end $$;

-- Админ
create or replace function public.urilga_admin_data() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform az_urilga.require_admin();
  return (select jsonb_build_object('content', s.content, 'version', s.version, 'open', s.open, 'invited', to_jsonb(s.invited),
    'rsvps', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'name', r.name, 'role', r.role, 'coming', r.coming, 'created', r.created, 'updated', r.updated) order by r.created) from az_urilga.rsvps r), '[]'::jsonb))
    from az_urilga.site s where s.id = 1);
end $$;

create or replace function public.urilga_admin_content(p_content jsonb, p_version integer) returns integer
language plpgsql security definer set search_path = '' as $$
declare v integer;
begin
  perform az_urilga.require_admin();
  if p_content is null or jsonb_typeof(p_content) <> 'object' or length(p_content::text) > 100000
     or exists (select 1 from jsonb_each(p_content) e where jsonb_typeof(e.value) <> 'string') then
    raise sqlstate 'PT400' using message = 'Текст буруу эсвэл хэт урт байна.';
  end if;
  update az_urilga.site s set content = p_content, version = s.version + 1 where s.id = 1 and s.version = p_version returning s.version into v;
  if v is null then raise sqlstate 'PT409' using message = 'Өөр цонхноос текст өөрчлөгдсөн байна. Хуудсаа шинэчлээд дахин засна уу.'; end if;
  return v;
end $$;

create or replace function public.urilga_admin_open(p_open boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform az_urilga.require_admin();
  update az_urilga.site set open = coalesce(p_open, open) where id = 1;
end $$;

create or replace function public.urilga_admin_invited(p_names text[]) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform az_urilga.require_admin();
  update az_urilga.site set invited = array(
    select x.n from (select az_urilga.line(t.v, 80) as n, min(t.i) as i from unnest(p_names) with ordinality as t(v, i) group by 1) x
    where x.n <> '' order by x.i limit 500) where id = 1;
end $$;

create or replace function public.urilga_admin_delete(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform az_urilga.require_admin();
  delete from az_urilga.rsvps r where r.id = p_id;
end $$;

revoke execute on all functions in schema az_urilga from public, anon, authenticated;
revoke execute on function public.urilga_site(), public.urilga_rsvp(text, text, boolean, text), public.urilga_admin_data(), public.urilga_admin_content(jsonb, integer),
  public.urilga_admin_open(boolean), public.urilga_admin_invited(text[]), public.urilga_admin_delete(uuid) from public, anon, authenticated;
grant execute on function public.urilga_site(), public.urilga_rsvp(text, text, boolean, text) to anon, authenticated;
grant execute on function public.urilga_admin_data(), public.urilga_admin_content(jsonb, integer), public.urilga_admin_open(boolean),
  public.urilga_admin_invited(text[]), public.urilga_admin_delete(uuid) to authenticated;

-- Админаа тохируулна. Төсөлд ганц хэрэглэгч байвал түүнийг админ болгоно.
-- Олон хэрэглэгчтэй бол доорх хашилтад урилгын админы имэйлийг бичээд ажиллуулна.
do $$
declare
  v_email text := '';
  v_ids uuid[];
begin
  if v_email = '' and exists (select 1 from az_urilga.admins) then return; end if;
  select array_agg(u.id) into v_ids from auth.users u where v_email = '' or lower(u.email) = lower(v_email);
  if coalesce(cardinality(v_ids), 0) <> 1 then
    raise exception 'Админ тодорхойгүй: тохирох хэрэглэгч % байна. Authentication > Users хэсэгт админаа нэмнэ үү, эсвэл v_email дээр имэйлийг нь бичнэ үү.', coalesce(cardinality(v_ids), 0);
  end if;
  insert into az_urilga.admins values (v_ids[1]) on conflict do nothing;
end $$;

commit;
notify pgrst, 'reload schema';
select 'Бэлэн боллоо' as urilga;
