-- Loja: schema
create extension if not exists "pgcrypto";

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  position int not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  brand text,
  category_id uuid references public.categories(id) on delete set null,
  price numeric(10,2) not null check (price >= 0),
  promo_price numeric(10,2) check (promo_price is null or (promo_price >= 0 and promo_price < price)),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);
create index products_category_idx on public.products (category_id) where is_active;
create index products_featured_idx on public.products (is_featured) where is_active;
create index products_created_idx on public.products (created_at desc);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  position int not null default 0,
  color text
);
create index product_images_product_idx on public.product_images (product_id, position);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color text,
  size text not null,
  available boolean not null default true,
  stock int check (stock is null or stock >= 0),
  constraint product_variants_unique unique nulls not distinct (product_id, color, size)
);
create index product_variants_product_idx on public.product_variants (product_id);

create table public.settings (
  id int primary key default 1 check (id = 1),
  store_name text not null,
  slogan text,
  whatsapp_number text not null check (whatsapp_number ~ '^[0-9]{10,15}$'),
  logo_url text,
  instagram text
);

create table public.whatsapp_clicks (
  id bigint generated always as identity primary key,
  product_id uuid references public.products(id) on delete cascade,
  variant_id uuid references public.product_variants(id) on delete set null,
  created_at timestamptz not null default now()
);
create index whatsapp_clicks_created_idx on public.whatsapp_clicks (created_at desc, product_id);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin'))
);

-- cria o profile automaticamente para cada usuário novo
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
