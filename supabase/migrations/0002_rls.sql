-- Loja: Row Level Security
create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

alter table public.categories       enable row level security;
alter table public.products         enable row level security;
alter table public.product_images   enable row level security;
alter table public.product_variants enable row level security;
alter table public.settings         enable row level security;
alter table public.whatsapp_clicks  enable row level security;
alter table public.profiles         enable row level security;

-- categories
create policy "categories: leitura pública" on public.categories
  for select to anon, authenticated using (true);
create policy "categories: admin escreve" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- products
create policy "products: leitura de ativos" on public.products
  for select to anon, authenticated using (is_active or public.is_admin());
create policy "products: admin escreve" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- product_images
create policy "product_images: leitura de produtos ativos" on public.product_images
  for select to anon, authenticated using (
    exists (select 1 from public.products p
            where p.id = product_id and (p.is_active or public.is_admin()))
  );
create policy "product_images: admin escreve" on public.product_images
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- product_variants
create policy "product_variants: leitura de produtos ativos" on public.product_variants
  for select to anon, authenticated using (
    exists (select 1 from public.products p
            where p.id = product_id and (p.is_active or public.is_admin()))
  );
create policy "product_variants: admin escreve" on public.product_variants
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- settings
create policy "settings: leitura pública" on public.settings
  for select to anon, authenticated using (true);
create policy "settings: admin escreve" on public.settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- whatsapp_clicks: qualquer um registra clique (só em produto ativo ou botão genérico); só admin lê
create policy "whatsapp_clicks: insert público" on public.whatsapp_clicks
  for insert to anon, authenticated with check (
    product_id is null
    or exists (select 1 from public.products p where p.id = product_id and p.is_active)
  );
create policy "whatsapp_clicks: admin lê" on public.whatsapp_clicks
  for select to authenticated using (public.is_admin());
create policy "whatsapp_clicks: admin apaga" on public.whatsapp_clicks
  for delete to authenticated using (public.is_admin());

-- profiles: cada um vê o próprio; ninguém escreve pela API
create policy "profiles: leitura própria" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

-- métricas do dashboard (security invoker: respeita a RLS, só admin enxerga dados)
create function public.whatsapp_clicks_summary(since timestamptz)
returns table (product_id uuid, product_name text, product_slug text, clicks bigint)
language sql stable security invoker set search_path = public as $$
  select c.product_id, p.name, p.slug, count(*)::bigint
  from public.whatsapp_clicks c
  left join public.products p on p.id = c.product_id
  where c.created_at >= since
  group by c.product_id, p.name, p.slug
  order by count(*) desc;
$$;

create function public.whatsapp_clicks_daily(since timestamptz)
returns table (day date, clicks bigint)
language sql stable security invoker set search_path = public as $$
  select (c.created_at at time zone 'America/Sao_Paulo')::date as day, count(*)::bigint
  from public.whatsapp_clicks c
  where c.created_at >= since
  group by 1
  order by 1;
$$;
