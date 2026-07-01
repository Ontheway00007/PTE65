create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  target_score integer default 65,
  exam_date date,
  created_at timestamptz default now()
);

create table if not exists public.writing_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  original_text text not null,
  corrected_text text,
  estimated_score_min integer,
  estimated_score_max integer,
  feedback jsonb,
  created_at timestamptz default now()
);

create table if not exists public.mistakes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  wrong_text text not null,
  correct_text text not null,
  category text check (category in ('spelling','grammar','phrase','sentence')) not null,
  explanation text,
  memory_tip text,
  example_sentence text,
  repeat_count integer default 1,
  last_seen timestamptz default now(),
  created_at timestamptz default now()
);

create table if not exists public.phrase_bank (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  weak_phrase text not null,
  better_phrase text not null,
  explanation text,
  example_sentence text,
  created_at timestamptz default now()
);

create table if not exists public.spelling_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  mistake_id uuid references public.mistakes(id) on delete cascade,
  typed_answer text not null,
  is_correct boolean not null,
  created_at timestamptz default now()
);

create table if not exists public.daily_practice (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  practice_date date default current_date,
  content jsonb not null,
  completed boolean default false,
  created_at timestamptz default now()
);

create index if not exists writing_attempts_user_created_idx
  on public.writing_attempts (user_id, created_at desc);

create index if not exists mistakes_user_category_seen_idx
  on public.mistakes (user_id, category, last_seen desc);

create unique index if not exists mistakes_user_unique_idx
  on public.mistakes (user_id, category, lower(wrong_text), lower(correct_text));

create unique index if not exists phrase_bank_user_unique_idx
  on public.phrase_bank (user_id, lower(weak_phrase), lower(better_phrase));

create unique index if not exists daily_practice_user_date_idx
  on public.daily_practice (user_id, practice_date);

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.profiles to authenticated, service_role;
grant select, insert, update, delete on public.writing_attempts to authenticated, service_role;
grant select, insert, update, delete on public.mistakes to authenticated, service_role;
grant select, insert, update, delete on public.phrase_bank to authenticated, service_role;
grant select, insert, update, delete on public.spelling_attempts to authenticated, service_role;
grant select, insert, update, delete on public.daily_practice to authenticated, service_role;

alter table public.profiles enable row level security;
alter table public.writing_attempts enable row level security;
alter table public.mistakes enable row level security;
alter table public.phrase_bank enable row level security;
alter table public.spelling_attempts enable row level security;
alter table public.daily_practice enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
  on public.profiles for delete
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "writing_attempts_select_own" on public.writing_attempts;
create policy "writing_attempts_select_own"
  on public.writing_attempts for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "writing_attempts_insert_own" on public.writing_attempts;
create policy "writing_attempts_insert_own"
  on public.writing_attempts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "writing_attempts_update_own" on public.writing_attempts;
create policy "writing_attempts_update_own"
  on public.writing_attempts for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "writing_attempts_delete_own" on public.writing_attempts;
create policy "writing_attempts_delete_own"
  on public.writing_attempts for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "mistakes_select_own" on public.mistakes;
create policy "mistakes_select_own"
  on public.mistakes for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "mistakes_insert_own" on public.mistakes;
create policy "mistakes_insert_own"
  on public.mistakes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "mistakes_update_own" on public.mistakes;
create policy "mistakes_update_own"
  on public.mistakes for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "mistakes_delete_own" on public.mistakes;
create policy "mistakes_delete_own"
  on public.mistakes for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "phrase_bank_select_own" on public.phrase_bank;
create policy "phrase_bank_select_own"
  on public.phrase_bank for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "phrase_bank_insert_own" on public.phrase_bank;
create policy "phrase_bank_insert_own"
  on public.phrase_bank for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "phrase_bank_update_own" on public.phrase_bank;
create policy "phrase_bank_update_own"
  on public.phrase_bank for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "phrase_bank_delete_own" on public.phrase_bank;
create policy "phrase_bank_delete_own"
  on public.phrase_bank for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "spelling_attempts_select_own" on public.spelling_attempts;
create policy "spelling_attempts_select_own"
  on public.spelling_attempts for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "spelling_attempts_insert_own" on public.spelling_attempts;
create policy "spelling_attempts_insert_own"
  on public.spelling_attempts for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "spelling_attempts_update_own" on public.spelling_attempts;
create policy "spelling_attempts_update_own"
  on public.spelling_attempts for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "spelling_attempts_delete_own" on public.spelling_attempts;
create policy "spelling_attempts_delete_own"
  on public.spelling_attempts for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "daily_practice_select_own" on public.daily_practice;
create policy "daily_practice_select_own"
  on public.daily_practice for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "daily_practice_insert_own" on public.daily_practice;
create policy "daily_practice_insert_own"
  on public.daily_practice for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "daily_practice_update_own" on public.daily_practice;
create policy "daily_practice_update_own"
  on public.daily_practice for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "daily_practice_delete_own" on public.daily_practice;
create policy "daily_practice_delete_own"
  on public.daily_practice for delete
  to authenticated
  using ((select auth.uid()) = user_id);
