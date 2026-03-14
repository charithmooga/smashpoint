-- SmashPoint Initial Schema
-- Run this in Supabase SQL Editor

-- ============================================
-- Table: orders
-- ============================================
create table orders (
  id uuid primary key default gen_random_uuid(),
  tracking_code text unique not null,        -- e.g. "STR-A7K2"

  status text not null default 'received'
    check (status in ('received', 'in_progress', 'strung', 'ready_for_pickup', 'picked_up')),

  -- Customer info
  customer_name text not null,
  customer_email text not null,
  customer_phone text,

  -- Racket details
  racket_brand text not null,
  racket_model text not null,

  -- String details
  string_brand text not null,
  string_model text not null,
  string_tension_mains numeric not null,     -- in lbs
  string_tension_crosses numeric,            -- null = same as mains
  string_gauge text,                         -- e.g. "16", "17", "16L"

  -- Options
  customer_provides_string boolean default false,
  rush_order boolean default false,
  notes text,

  -- Pricing
  estimated_price numeric,

  -- Timestamps
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  estimated_completion_at timestamptz,
  completed_at timestamptz
);

-- ============================================
-- Table: status_history
-- ============================================
create table status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  old_status text,
  new_status text not null,
  changed_at timestamptz default now(),
  note text                                  -- optional note
);

-- ============================================
-- Indexes
-- ============================================
create index idx_orders_tracking_code on orders (tracking_code);
create index idx_orders_status_created on orders (status, created_at desc);
create index idx_status_history_order_id on status_history (order_id);

-- ============================================
-- Function: Auto-generate tracking code
-- ============================================
create or replace function generate_tracking_code()
returns trigger as $$
begin
  new.tracking_code := 'STR-' || upper(substr(md5(random()::text), 1, 4));
  return new;
end;
$$ language plpgsql;

create trigger set_tracking_code
  before insert on orders
  for each row execute function generate_tracking_code();

-- ============================================
-- Function: Log status changes
-- ============================================
create or replace function log_status_change()
returns trigger as $$
begin
  if old.status is distinct from new.status then
    insert into status_history (order_id, old_status, new_status)
    values (new.id, old.status, new.status);
    new.updated_at := now();
  end if;
  return new;
end;
$$ language plpgsql;

create trigger on_status_change
  before update on orders
  for each row execute function log_status_change();

-- ============================================
-- Row-Level Security
-- ============================================
alter table orders enable row level security;
alter table status_history enable row level security;

-- Public: anyone can read orders (tracking page uses tracking code as secret)
create policy "Public can read orders"
  on orders for select
  using (true);

-- Public: anyone can insert orders (from the submit form API route)
create policy "Public can create orders"
  on orders for insert
  with check (true);

-- Authenticated: admin can do everything
create policy "Admins can do everything"
  on orders for all
  to authenticated
  using (true)
  with check (true);

-- Status history: public read
create policy "Public can read status history"
  on status_history for select
  using (true);

-- Status history: insert via triggers (service role)
create policy "Service can insert status history"
  on status_history for insert
  with check (true);

-- ============================================
-- Enable Realtime
-- ============================================
alter publication supabase_realtime add table orders;
