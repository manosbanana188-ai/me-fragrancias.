alter table public.settings drop constraint if exists settings_whatsapp_number_check;
alter table public.settings add constraint settings_whatsapp_number_check
  check (whatsapp_number = '' or whatsapp_number ~ '^[0-9]{10,15}$');
