create table if not exists public.waitlist (
  id bigint generated always as identity primary key,
  email text not null,
  role text not null default 'student' check (role in ('student', 'merchant')),
  created_at timestamptz not null default now()
);

create unique index if not exists waitlist_email_unique on public.waitlist (lower(email));

alter table public.waitlist enable row level security;

drop policy if exists "Anyone can join the waitlist" on public.waitlist;
create policy "Anyone can join the waitlist"
  on public.waitlist
  for insert
  to anon
  with check (
    char_length(email) between 3 and 254
    and role in ('student', 'merchant')
  );
