-- Run in Supabase SQL Editor. Enable RLS; never expose service-role key to browsers.
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 email text, role text not null default 'user' check (role in ('user','admin')),
 created_at timestamptz not null default now()
);
create table if not exists public.credit_accounts (
 user_id uuid primary key references auth.users(id) on delete cascade,
 balance integer not null default 0 check (balance >= 0), updated_at timestamptz not null default now()
);
create table if not exists public.credit_ledger (
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 amount integer not null, reason text not null, reference_id text,
 created_at timestamptz not null default now()
);
create table if not exists public.generation_tasks (
 id bigint generated always as identity primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 provider text not null default 'a2e', tool text not null, provider_task_id text,
 status text not null default 'queued', prompt text, result_url text,
 created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.credit_accounts enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.generation_tasks enable row level security;
create policy "read own profile" on public.profiles for select using (auth.uid()=id);
create policy "read own credits" on public.credit_accounts for select using (auth.uid()=user_id);
create policy "read own ledger" on public.credit_ledger for select using (auth.uid()=user_id);
create policy "read own tasks" on public.generation_tasks for select using (auth.uid()=user_id);
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.profiles(id,email) values(new.id,new.email); insert into public.credit_accounts(user_id,balance) values(new.id,0); return new; end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
