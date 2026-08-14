-- ============================================================
-- Sổ Tiết Kiệm - Schema
-- Chạy toàn bộ file này trong Supabase Dashboard > SQL Editor
-- ============================================================

create table if not exists public.deposits
(
    id
    uuid
    primary
    key
    default
    gen_random_uuid
(
),
    user_id uuid not null references auth.users
(
    id
) on delete cascade,
    bank text not null,
    rate numeric not null,
    term_months int not null,
    start_date date not null,
    allocations jsonb not null, -- [{"owner":"me","amount":300000000}, ...]
    note text not null default '',
    status text not null default 'active' check
(
    status
    in
(
    'active',
    'closed'
)),
    parent_id uuid references public.deposits
(
    id
)
  on delete set null,
    closed_date date,
    actual_interest bigint,
    close_action text, -- compound | principal | partial | withdraw
    withdrawn_amount bigint not null default 0,
    withdraw_note text not null default '',
    created_at timestamptz not null default now
(
)
    );

create index if not exists deposits_user_idx on public.deposits (user_id);
create index if not exists deposits_parent_idx on public.deposits (parent_id);

-- Row Level Security: mỗi người chỉ thấy và sửa được sổ của chính mình
alter table public.deposits enable row level security;

drop
policy if exists "deposits_select_own" on public.deposits;
create
policy "deposits_select_own" on public.deposits
  for
select using (auth.uid() = user_id);

drop
policy if exists "deposits_insert_own" on public.deposits;
create
policy "deposits_insert_own" on public.deposits
  for insert with check (auth.uid() = user_id);

drop
policy if exists "deposits_update_own" on public.deposits;
create
policy "deposits_update_own" on public.deposits
  for
update using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop
policy if exists "deposits_delete_own" on public.deposits;
create
policy "deposits_delete_own" on public.deposits
  for delete
using (auth.uid() = user_id);

-- Bật realtime để đồng bộ tức thì giữa nhiều thiết bị
alter
publication supabase_realtime add table public.deposits;

-- ============================================================
-- Lịch sử chỉnh sửa sổ (khi dùng chức năng "Sửa")
-- ============================================================
create table if not exists public.deposit_edits (
  id uuid primary key default gen_random_uuid(),
  deposit_id uuid not null references public.deposits (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  reason text not null,
  before jsonb not null,
  after jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists deposit_edits_deposit_idx on public.deposit_edits (deposit_id);
create index if not exists deposit_edits_user_idx on public.deposit_edits (user_id);

alter table public.deposit_edits enable row level security;

drop policy if exists "deposit_edits_select_own" on public.deposit_edits;
create policy "deposit_edits_select_own" on public.deposit_edits
  for select using (auth.uid() = user_id);

drop policy if exists "deposit_edits_insert_own" on public.deposit_edits;
create policy "deposit_edits_insert_own" on public.deposit_edits
  for insert with check (auth.uid() = user_id);

alter publication supabase_realtime add table public.deposit_edits;
