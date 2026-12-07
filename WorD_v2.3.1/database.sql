-- Run once in Supabase SQL Editor. Safe to rerun; existing data is not overwritten.
create table if not exists public.word_state (
 id integer primary key check (id = 1),
 revision bigint not null default 0,
 profiles jsonb not null default '{}'::jsonb check (jsonb_typeof(profiles) = 'object')
);
insert into public.word_state (id) values (1) on conflict (id) do nothing;
alter table public.word_state enable row level security;
revoke all on table public.word_state from public, anon, authenticated;
grant select, insert, update on table public.word_state to service_role;
