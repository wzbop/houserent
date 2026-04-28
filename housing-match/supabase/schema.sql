create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.student_requests (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'new' check (status in ('new', 'reviewed', 'matched')),
  name text not null,
  email text not null,
  phone text not null,
  budget text not null,
  date date not null,
  school text not null,
  areas text not null,
  lease text not null default '',
  room text not null default '',
  notes text not null default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.landlord_submissions (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'new' check (status in ('new', 'reviewed', 'matched')),
  name text not null,
  email text not null,
  phone text not null,
  company text not null default '',
  area text not null,
  address text not null,
  rent text not null,
  avail date not null,
  lease text not null,
  furnish text not null,
  prop_type text not null default '',
  beds text not null default '',
  amenities text not null default '',
  notes text not null default '',
  photos text[] not null default '{}',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists student_requests_set_updated_at on public.student_requests;
create trigger student_requests_set_updated_at
before update on public.student_requests
for each row
execute function public.set_updated_at();

drop trigger if exists landlord_submissions_set_updated_at on public.landlord_submissions;
create trigger landlord_submissions_set_updated_at
before update on public.landlord_submissions
for each row
execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = auth.uid()
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

alter table public.admin_users enable row level security;
alter table public.student_requests enable row level security;
alter table public.landlord_submissions enable row level security;

drop policy if exists "admin users can read their own role row" on public.admin_users;
create policy "admin users can read their own role row"
on public.admin_users
for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "public can create student requests" on public.student_requests;
create policy "public can create student requests"
on public.student_requests
for insert
to anon, authenticated
with check (true);

drop policy if exists "admins can read student requests" on public.student_requests;
create policy "admins can read student requests"
on public.student_requests
for select
to authenticated
using (public.is_admin());

drop policy if exists "admins can update student requests" on public.student_requests;
create policy "admins can update student requests"
on public.student_requests
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admins can delete student requests" on public.student_requests;
create policy "admins can delete student requests"
on public.student_requests
for delete
to authenticated
using (public.is_admin());

drop policy if exists "public can create landlord submissions" on public.landlord_submissions;
create policy "public can create landlord submissions"
on public.landlord_submissions
for insert
to anon, authenticated
with check (true);

drop policy if exists "admins can read landlord submissions" on public.landlord_submissions;
create policy "admins can read landlord submissions"
on public.landlord_submissions
for select
to authenticated
using (public.is_admin());

drop policy if exists "admins can update landlord submissions" on public.landlord_submissions;
create policy "admins can update landlord submissions"
on public.landlord_submissions
for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admins can delete landlord submissions" on public.landlord_submissions;
create policy "admins can delete landlord submissions"
on public.landlord_submissions
for delete
to authenticated
using (public.is_admin());

insert into storage.buckets (id, name, public)
values ('property-photos', 'property-photos', false)
on conflict (id) do nothing;

drop policy if exists "public can upload property photos" on storage.objects;
create policy "public can upload property photos"
on storage.objects
for insert
to anon, authenticated
with check (bucket_id = 'property-photos');

drop policy if exists "admins can view property photos" on storage.objects;
create policy "admins can view property photos"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'property-photos'
  and public.is_admin()
);

drop policy if exists "admins can delete property photos" on storage.objects;
create policy "admins can delete property photos"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'property-photos'
  and public.is_admin()
);
