-- Loja: combo "leve X por R$ Y" controlado pelo painel
-- O lojista escolhe produto a produto o que entra no combo (ex.: fio egípcio fica de fora).
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'products' and column_name = 'in_combo'
  ) then
    alter table public.products add column in_combo boolean not null default false;
    -- ponto de partida = regra antiga (toda camiseta/camisa entrava); o lojista desmarca as que ficam de fora.
    -- Só roda na primeira vez, para não desfazer escolhas do painel se o arquivo for rodado de novo.
    update public.products
    set in_combo = true
    where translate(lower(name), 'áàâãéêíóôõúç', 'aaaaeeiooouc') ~ '\mcamis(et)?as?\M';
  end if;
end $$;

alter table public.settings
  add column if not exists combo_enabled boolean not null default true,
  add column if not exists combo_qty integer not null default 3 check (combo_qty between 2 and 10),
  add column if not exists combo_price numeric(10,2) not null default 100 check (combo_price > 0);
