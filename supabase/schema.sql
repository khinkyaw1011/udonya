-- おいしい うどん屋: menu, orders, order items.
-- Run once in Supabase Dashboard → SQL Editor, then run supabase/seed.sql.
-- All access goes through the Next.js server with the secret key; RLS is on with no public policies.

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  english_name text not null,
  description text not null,
  price_yen integer not null check (price_yen > 0),
  category text not null check (category in ('udon', 'tempura', 'set')),
  image_url text not null,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  customer_name text,
  customer_email text,
  customer_phone text not null,
  pickup_at timestamptz not null,
  fulfillment text not null default 'pickup' check (fulfillment in ('pickup', 'delivery')),
  delivery_address text,
  delivery_address_note text,
  delivery_distance_m integer check (delivery_distance_m >= 0),
  delivery_fee_yen integer not null default 0 check (delivery_fee_yen >= 0),
  total_yen integer not null check (total_yen > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  payment_provider text not null check (payment_provider in ('stripe', 'paypal')),
  stripe_session_id text unique,
  paypal_order_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- Delivery (added later). Safe to re-run: brings an existing orders table up to date.
alter table public.orders
  add column if not exists fulfillment text not null default 'pickup' check (fulfillment in ('pickup', 'delivery')),
  add column if not exists delivery_address text,
  add column if not exists delivery_address_note text,
  add column if not exists delivery_distance_m integer check (delivery_distance_m >= 0),
  add column if not exists delivery_fee_yen integer not null default 0 check (delivery_fee_yen >= 0);

alter table public.orders drop constraint if exists orders_delivery_address_required;
alter table public.orders add constraint orders_delivery_address_required
  check (fulfillment = 'pickup' or (delivery_address is not null and delivery_distance_m is not null));

comment on column public.orders.pickup_at is 'Scheduled time: pickup time or delivery time, depending on fulfillment.';

create index if not exists orders_clerk_user_id_idx on public.orders (clerk_user_id);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  menu_item_id uuid not null references public.menu_items (id),
  name text not null,
  unit_price_yen integer not null check (unit_price_yen > 0),
  quantity integer not null check (quantity between 1 and 20)
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_items_menu_item_id_idx on public.order_items (menu_item_id);

alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- No policies on purpose: the browser never queries these tables.
-- The server uses SUPABASE_SECRET_KEY, which bypasses RLS.
revoke all on public.menu_items, public.orders, public.order_items from anon, authenticated;

-- Newer projects don't auto-grant new tables to the Data API roles: grant the server role explicitly.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.menu_items, public.orders, public.order_items to service_role;

-- Make the Data API pick up the new tables immediately.
notify pgrst, 'reload schema';
