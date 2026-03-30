create extension if not exists pgcrypto;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  display_name text not null,
  role text not null default 'viewer' check (role in ('admin', 'viewer')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.brochures (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null,
  city_id text not null,
  city_name text not null,
  builder_id text not null,
  builder_name text not null,
  property_id text not null,
  property_name text not null,
  storage_bucket text not null default 'brochures',
  storage_path text not null unique,
  file_name text not null,
  file_type text,
  file_size bigint,
  uploaded_by uuid not null references auth.users (id),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  is_deleted boolean not null default false,
  deleted_at timestamptz
);

create index if not exists brochures_city_id_idx on public.brochures (city_id);
create index if not exists brochures_builder_id_idx on public.brochures (builder_id);
create index if not exists brochures_property_id_idx on public.brochures (property_id);
create index if not exists brochures_type_idx on public.brochures (type);
create index if not exists brochures_is_deleted_idx on public.brochures (is_deleted);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.touch_updated_at();

drop trigger if exists brochures_set_updated_at on public.brochures;
create trigger brochures_set_updated_at
before update on public.brochures
for each row
execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email, ''), '@', 1), 'User'),
    'viewer'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.brochures to authenticated;
grant execute on function public.is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.brochures enable row level security;

drop policy if exists "profiles_select_self_or_admin" on public.profiles;
create policy "profiles_select_self_or_admin"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert_self_or_admin" on public.profiles;
create policy "profiles_insert_self_or_admin"
on public.profiles
for insert
to authenticated
with check ((id = auth.uid() and role = 'viewer') or public.is_admin());

drop policy if exists "profiles_admin_update" on public.profiles;
create policy "profiles_admin_update"
on public.profiles
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "brochures_select_active" on public.brochures;
create policy "brochures_select_active"
on public.brochures
for select
to authenticated
using (is_deleted = false);

drop policy if exists "brochures_admin_insert" on public.brochures;
create policy "brochures_admin_insert"
on public.brochures
for insert
to authenticated
with check (public.is_admin());

drop policy if exists "brochures_admin_update" on public.brochures;
create policy "brochures_admin_update"
on public.brochures
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into storage.buckets (id, name, public)
values ('brochures', 'brochures', false)
on conflict (id) do nothing;

drop policy if exists "brochures_storage_select" on storage.objects;
create policy "brochures_storage_select"
on storage.objects
for select
to authenticated
using (bucket_id = 'brochures');

drop policy if exists "brochures_storage_insert_admin" on storage.objects;
create policy "brochures_storage_insert_admin"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'brochures' and public.is_admin());

drop policy if exists "brochures_storage_update_admin" on storage.objects;
create policy "brochures_storage_update_admin"
on storage.objects
for update
to authenticated
using (bucket_id = 'brochures' and public.is_admin())
with check (bucket_id = 'brochures' and public.is_admin());
