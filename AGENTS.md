# Guia para IAs de código: loja modelo (catálogo + pedido pelo WhatsApp + painel)

Este arquivo existe em duas cópias com o mesmo conteúdo: `AGENTS.md` (Codex, Cursor e outras) e `CLAUDE.md` (Claude Code). Se mudar um, mude o outro.

Quem usa este projeto são alunos de um curso de criação de sites montando lojas para clientes. Responda e escreva textos de interface em **português do Brasil**, linguagem simples. A marca desta versão é **ME Fragrâncias**. O catálogo de demonstração é ilustrativo.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## O que é

- Catálogo de perfumes. O cliente escolhe concentração e volume e monta a sacola. Se houver WhatsApp configurado, o pedido abre em `wa.me`; caso contrário, a loja oferece um resumo copiável para o Instagram.
- Painel em `/painel` para o lojista: produtos, categorias, configurações, métricas de cliques no WhatsApp e 2FA.
- Stack: Next.js 16.4 (App Router, TypeScript, Turbopack), React 19, Tailwind CSS 4 (sem `tailwind.config`: tokens no `@theme` de `src/app/globals.css`), Supabase (Postgres + Auth + Storage) via `@supabase/ssr` e `@supabase/supabase-js`, deploy na Vercel (`gru1`).
- No Next 16 o middleware se chama **proxy**: `src/proxy.ts`.

## Comandos

- `npm run dev` (local), `npm run lint`, `npm run build`. Sempre termine uma mudança com lint e build limpos (`rm -rf .next` antes do build se desconfiar de cache).
- `node scripts/gen-brand.mjs`: atualiza a cópia pública da logo.
- `node scripts/gen-seed-exemplo.mjs`: gera `demo/seed-exemplo.sql` e `demo/CREDITOS.md` a partir de `demo/seed-exemplo.json`.
- Variáveis em `.env.example`. Todas são `NEXT_PUBLIC_*`. O projeto **não** usa a chave secreta (service_role) e não deve passar a usar.

## Mapa

| Caminho | O que faz |
|---|---|
| `src/app/(store)/` | Loja: `page.tsx` (início), `categoria/[slug]`, `produtos`, `produto/[slug]`, `busca`. Layout com faixa de avisos, cabeçalho, rodapé, sacola e botão flutuante |
| `src/app/painel/` | Painel. `login/` fora do grupo; `(painel)/` exige admin (layout chama `requireAdmin`) |
| `src/app/api/og/[slug]/route.tsx` | og:image do produto (Satori + sharp). Aceita foto com URL absoluta (Storage) ou relativa (`/demo/...`) |
| `src/lib/queries.ts` | Leituras públicas da loja (cliente sem cookies, páginas ficam estáticas com ISR de 1h). `DEFAULT_SETTINGS` = fallback sem banco |
| `src/lib/admin-queries.ts` | Leituras do painel |
| `src/lib/actions/*.ts` | Server actions do painel (`"use server"`). Toda escrita passa por `assertAdmin()` e termina em `revalidateStore(...)` |
| `src/lib/supabase/` | Clientes: `public.ts` (loja), `server.ts` (painel, com cookies), `client.ts` (navegador), `proxy.ts` (sessão + proteção do `/painel`), `admin-guard.ts`, `remember.ts` (sessão de 90 dias) |
| `src/lib/whatsapp.ts` | Textos das mensagens (`productMessage`, `cartMessage`, `genericMessage`) e `waLink` |
| `src/lib/combo.ts`, `src/lib/cart.tsx` | Regra do combo "leve X por R$ Y" e a sacola (localStorage `loja-sacola-v1`) |
| `src/lib/track.ts` | Registra clique em `whatsapp_clicks` (nunca pode bloquear o pedido) |
| `src/lib/category-guess.ts` | Aviso de "categoria errada?" no formulário de produto |
| `src/lib/admin-path.ts` | Constante `ADMIN = "/painel"` |
| `src/components/store/` | Componentes da loja. `HeroCarousel` (banners em código), `ProductView` (cor/tamanho/pedido), `CartDrawer`, `ProductGallery` |
| `src/components/admin/` | Componentes do painel. `ProductForm`, `VariantGrid`, `ImageUploader` (comprime no navegador), `SettingsForm`, `MfaSettings`, `Turnstile` |
| `src/components/icons/index.tsx` | Ícones SVG. `MarkIcon` é o símbolo da marca (estrela) |
| `src/components/motion/` | `ChalkStar` (estrela a giz), `Marquee`, `Reveal`, `InView` |
| `supabase/migrations/0001..0007` | Schema, RLS, bucket, 2FA, promo, combo. Rodar em ordem |
| `supabase/seed.sql` | Settings e categorias iniciais |
| `demo/` | Dados de exemplo (`seed-exemplo.json/.sql`) e créditos das fotos. `demo/prints/` é local e ignorado |
| `public/perfumes/` | Imagens ilustrativas |
| `previa/` | Prévia estática ilustrativa da vitrine, independente do app |

## Banco (resumo)

`categories`, `products` (preço, `promo_price`, `is_active`, `is_featured`, `in_combo`), `product_images` (url, position, color), `product_variants` (cor x tamanho, `available`, `stock`; único por produto+cor+tamanho), `settings` (linha única `id = 1`), `whatsapp_clicks`, `profiles` (`role` = `customer` | `admin`, criado por trigger em `auth.users`). Funções: `is_admin()`, `whatsapp_clicks_summary(since)`, `whatsapp_clicks_daily(since)`.

## Convenções

- Textos de interface em pt-BR, tom direto e amigável, sem emoji (use os ícones SVG de `components/icons`).
- Tailwind com os tokens do tema (`bg-primary`, `text-muted`, `border-border`, `rounded-[var(--radius)]`) e as classes utilitárias próprias de `globals.css` (`btn`, `btn-primary`, `btn-ghost`, `input`, `label`, `eyebrow`, `display`, `tape-stripes`, `brush-mark`). Siga o visual existente antes de inventar estilo novo.
- Componentes de servidor por padrão; `"use client"` só quando há estado ou evento.
- Mobile primeiro: alvos de toque com pelo menos 44px, nada de rolagem horizontal da página.
- Dinheiro: sempre `formatBRL`. Cálculos do combo em centavos (ver `combo.ts`).
- Imagens com `next/image`. Fotos novas vêm do bucket `products` (URL absoluta) ou de `/public` (URL relativa); `isAllowedImageUrl` só aceita essas duas origens.

## Cuidados (não quebre isto)

1. **RLS é a segurança real.** Não desative RLS, não crie política `using (true)` para escrita, não use a chave secreta no front. Toda tabela nova precisa de `enable row level security` e políticas (leitura pública só do que for público; escrita só com `public.is_admin()`). Mudança de banco = migration nova numerada (`0007_...sql`), nunca editar as antigas que já rodaram em produção.
2. **Revalidate.** A loja é estática com ISR. Toda server action que muda dado visível precisa chamar `revalidateStore(...)` (revalida o layout inteiro), senão a loja só atualiza em 1 hora.
3. **Server actions** começam com `assertAdmin()` e validam a entrada no servidor (tamanhos, preços, URLs de imagem). Nunca confie no que vem do navegador.
4. **2FA:** `is_admin()` exige `aal2` quando o usuário tem fator verificado. Não contorne isso.
5. **Caminho do painel:** se mudar `/painel`, mude a pasta `src/app/painel`, `admin-path.ts`, o `matcher` de `src/proxy.ts`, `lib/supabase/proxy.ts` e todos os `"/painel..."` do `src` (ver README, seção 5).
6. **WhatsApp:** a mensagem usa `NEXT_PUBLIC_SITE_URL` para os links dos produtos. O registro do clique (`trackWhatsAppClick`) nunca pode impedir o WhatsApp de abrir.
7. **CSP** em `next.config.ts`: se adicionar script, imagem ou fonte de outro domínio, libere o domínio ali, senão o navegador bloqueia.
8. **Sem rastro de marca real:** não use marcas registradas em nomes de produto, textos ou imagens de exemplo.
9. Não comite `.env.local` nem chaves.
