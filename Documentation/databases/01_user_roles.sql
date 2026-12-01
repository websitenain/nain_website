-- Logins: links a Supabase Auth user to a role. Only 'admin' exists (Werner, Luc, …).
-- Run this file FIRST: the admin policies of every other table call public.is_admin().
--
-- Adding an admin: create the user in Supabase → Authentication → Users ("Invite user"), then
--   insert into public.user_roles (user_id, role)
--   select id, 'admin' from auth.users where email = '<their email>';

create table public.user_roles (
  user_id uuid not null,
  role text not null,
  created_at timestamp with time zone not null default now(),
  constraint user_roles_pkey primary key (user_id),
  constraint user_roles_user_id_fkey foreign key (user_id) references auth.users (id) on delete cascade,
  constraint user_roles_role_check check (role in ('admin'))
);

-- ── Grants ──
-- New tables need explicit grants since 30 Oct 2026 (README.md). RLS below limits the rows.
-- Rows are only written in the Supabase dashboard, so the browser can only read.
revoke all on table public.user_roles from anon;
grant select on table public.user_roles to authenticated;
grant select, insert, update, delete on table public.user_roles to service_role;

-- ── Row level security ──
alter table public.user_roles enable row level security;

-- AuthContext reads the logged-in user's own role.
create policy "Users read their own role" on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()));

-- ── is_admin() ──
-- Used by every admin policy. security definer so it can read user_roles regardless of that
-- table's policies; it only ever answers for the caller.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- ── set_updated_at() ──
-- Shared trigger function: keeps updated_at current on products, events and news.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
