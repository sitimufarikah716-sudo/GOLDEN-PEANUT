-- Jalankan di Supabase SQL Editor.
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text, phone text, address text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz default now()
);
create table categories (id serial primary key, name text unique not null);
create table products (
  id uuid primary key default gen_random_uuid(),
  category_id int references categories(id),
  name text not null, description text,
  price integer not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text, active boolean not null default true,
  created_at timestamptz default now()
);
create table carts (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id) on delete cascade, created_at timestamptz default now());
create table cart_items (id uuid primary key default gen_random_uuid(), cart_id uuid references carts(id) on delete cascade, product_id uuid references products(id), qty int not null check (qty > 0));
create table orders (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  user_id uuid not null references profiles(id),
  total integer not null, shipping_address text not null,
  status text not null default 'menunggu_pembayaran'
    check (status in ('menunggu_pembayaran','dibayar','diproses','dikirim','selesai','dibatalkan')),
  created_at timestamptz default now()
);
-- snapshot nama & harga: riwayat tetap utuh walau produk diubah/dihapus
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null, price integer not null, qty integer not null
);
create table payment_methods (id serial primary key, code text unique, label text, active boolean default true);
create table payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  gateway_order_id text unique not null, method text,
  status text not null default 'pending' check (status in ('pending','success','failed','expired')),
  snap_token text, raw jsonb, updated_at timestamptz default now()
);
create table promotions (id serial primary key, title text, description text, discount_percent int, active boolean default true, starts_at date, ends_at date);
create table notifications (id uuid primary key default gen_random_uuid(), user_id uuid references profiles(id) on delete cascade, message text not null, read boolean default false, created_at timestamptz default now());

insert into payment_methods(code,label) values ('bank_transfer','Transfer Bank'),('ewallet','E-Wallet'),('qris','QRIS');

-- profil otomatis saat registrasi (selalu 'customer'; admin diangkat manual lewat SQL)
create function handle_new_user() returns trigger language plpgsql security definer as $$
begin
  insert into profiles(id, full_name, phone) values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

-- Checkout atomik: kunci baris produk, cek stok, kurangi stok, simpan pesanan.
create function create_order(p_user uuid, p_items jsonb, p_address text)
returns table(order_id uuid, code text, total int) language plpgsql security definer as $$
declare it jsonb; p products%rowtype; v_total int := 0; v_id uuid; v_code text;
begin
  v_code := 'GP-' || to_char(now(),'YYMMDD') || '-' || substr(replace(gen_random_uuid()::text,'-',''),1,6);
  insert into orders(code,user_id,total,shipping_address) values (v_code,p_user,0,p_address) returning id into v_id;
  for it in select * from jsonb_array_elements(p_items) loop
    select * into p from products where id = (it->>'id')::uuid and active for update;
    if not found then raise exception 'Produk tidak tersedia'; end if;
    if p.stock < (it->>'qty')::int or (it->>'qty')::int < 1 then raise exception 'Stok % tidak cukup', p.name; end if;
    update products set stock = stock - (it->>'qty')::int where id = p.id;
    insert into order_items(order_id,product_id,product_name,price,qty) values (v_id,p.id,p.name,p.price,(it->>'qty')::int);
    v_total := v_total + p.price * (it->>'qty')::int;
  end loop;
  update orders set total = v_total where id = v_id;
  return query select v_id, v_code, v_total;
end $$;

create function release_stock(p_order uuid) returns void language plpgsql security definer as $$
begin
  if (select status from orders where id = p_order) = 'menunggu_pembayaran' then
    update products p set stock = p.stock + oi.qty from order_items oi where oi.order_id = p_order and oi.product_id = p.id;
    update orders set status = 'dibatalkan' where id = p_order;
  end if;
end $$;
revoke execute on function create_order(uuid,jsonb,text), release_stock(uuid) from public, anon, authenticated;

-- RLS: pelanggan hanya melihat data miliknya. Semua tulis data admin lewat server (service role) setelah cek role.
alter table profiles enable row level security;       create policy own_profile on profiles for select using (id = auth.uid());
create policy own_profile_upd on profiles for update using (id = auth.uid()) with check (id = auth.uid() and role = 'customer');
alter table categories enable row level security;     create policy read_cat on categories for select using (true);
alter table products enable row level security;       create policy read_prod on products for select using (active);
alter table orders enable row level security;         create policy own_orders on orders for select using (user_id = auth.uid());
alter table order_items enable row level security;    create policy own_items on order_items for select using (exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid()));
alter table payments enable row level security;       create policy own_pay on payments for select using (exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid()));
alter table notifications enable row level security;  create policy own_notif on notifications for select using (user_id = auth.uid());
alter table carts enable row level security; alter table cart_items enable row level security;
alter table payment_methods enable row level security; create policy read_pm on payment_methods for select using (active);
alter table promotions enable row level security;      create policy read_promo on promotions for select using (active);

-- Jadikan akun admin (setelah mendaftar lewat /register):
-- update profiles set role = 'admin' where id = (select id from auth.users where email = 'admin@goldenpeanut.id');
