create type order_status as enum (
  'new','pending_confirmation','confirmed','preparing','shipped','delivered','cancelled','returned','refunded'
);
create type payment_status as enum ('pending','verified','refunded');
create type payment_method as enum ('cash','mobile_money');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','admin')),
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null,
  images text[] not null default '{}',
  sale_price integer not null check (sale_price >= 0),
  compare_at_price integer,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table product_costs (
  product_id uuid primary key references products(id) on delete cascade,
  purchase_price integer not null default 0,
  sourcing_cost integer not null default 0,
  transport_cost integer not null default 0,
  other_direct_cost integer not null default 0,
  updated_at timestamptz not null default now()
);

create table variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  label text not null,
  size text,
  color text,
  stock integer not null default 0 check (stock >= 0),
  barcode text,
  updated_at timestamptz not null default now()
);

create table stock_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references variants(id),
  quantity_change integer not null,
  reason text not null,
  reference text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text not null unique,
  reference text not null unique,
  customer_id uuid references auth.users(id),
  customer_name text not null,
  phone text not null,
  address text not null,
  commune text not null,
  city text not null,
  instructions text,
  subtotal integer not null,
  delivery_fee integer not null default 0,
  delivery_cost_supported integer not null default 0,
  discount integer not null default 0,
  payment_fee integer not null default 0,
  total integer not null,
  payment_method payment_method not null,
  payment_status payment_status not null default 'pending',
  order_status order_status not null default 'new',
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null,
  variant_id uuid,
  name_snapshot text not null,
  variant_label_snapshot text not null,
  quantity integer not null check (quantity > 0),
  unit_price_snapshot integer not null
);

create table order_item_costs (
  order_item_id uuid primary key references order_items(id) on delete cascade,
  unit_cost_snapshot integer not null
);

create table order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  status order_status not null,
  changed_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table expenses (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  amount integer not null check (amount >= 0),
  description text not null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;
alter table products enable row level security;
alter table product_costs enable row level security;
alter table variants enable row level security;
alter table stock_movements enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table order_item_costs enable row level security;
alter table order_status_history enable row level security;
alter table expenses enable row level security;

create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create policy "products public read" on products for select using (active);
create policy "admin products" on products for all using (is_admin()) with check (is_admin());
create policy "admin product costs" on product_costs for all using (is_admin()) with check (is_admin());
create policy "variants public read" on variants for select using (
  exists (select 1 from products p where p.id = variants.product_id and p.active)
);
create policy "admin variants" on variants for all using (is_admin()) with check (is_admin());
create policy "admin movements" on stock_movements for all using (is_admin()) with check (is_admin());
create policy "own or admin orders" on orders for select using (customer_id = auth.uid() or is_admin());
create policy "own or admin order items" on order_items for select using (
  exists (select 1 from orders o where o.id = order_items.order_id and (o.customer_id = auth.uid() or is_admin()))
);
create policy "admin order item costs" on order_item_costs for all using (is_admin()) with check (is_admin());
create policy "admin order status" on order_status_history for all using (is_admin()) with check (is_admin());
create policy "admin expenses" on expenses for all using (is_admin()) with check (is_admin());

create policy "profile own" on profiles for select using (id = auth.uid() or is_admin());
create policy "profile own update" on profiles for update using (id = auth.uid()) with check (id = auth.uid());
