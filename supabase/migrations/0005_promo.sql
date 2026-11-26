-- Loja: faixa de avisos e modo Black Friday, controlados pelo painel
alter table public.settings
  add column if not exists announcement text default 'BLACK FRIDAY | ENVIO PARA TODO O BRASIL | PEÇA PELO WHATSAPP | COMPRA 100% SEGURA',
  add column if not exists black_friday boolean not null default true;

update public.settings
set announcement = coalesce(announcement, 'BLACK FRIDAY | ENVIO PARA TODO O BRASIL | PEÇA PELO WHATSAPP | COMPRA 100% SEGURA')
where id = 1;
