-- Loja: admin com verificação em duas etapas (2FA)
-- Se o admin tiver 2FA ativa, a sessão precisa estar verificada com o código (aal2) para escrever.
-- Mesmo com a senha vazada, sem o código do celular nada é alterado.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
     and (
       coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
       or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
     );
$$;
