# ME Fragrâncias

Projeto completo da loja em Next.js e Supabase. A vitrine inclui carrossel, catálogo, categorias, busca, filtros, páginas de produto, volumes e concentrações, sacola, promoções e combos. O painel autenticado em `/painel` administra produtos, fotos, estoque, categorias, identidade, promoções e segurança em duas etapas.

Abra `previa/index.html` para experimentar a vitrine ilustrativa sem instalação. Para operar a loja e acessar o painel, configure o projeto conforme os passos abaixo.

## 1. Instalar

Use Node.js 20.9 ou superior. No terminal aberto na pasta do projeto:

```bash
npm ci
```

### 2 Criar o banco no Supabase

1. Em [supabase.com/dashboard](https://supabase.com/dashboard), clique em **New project**. Escolha a região **South America (São Paulo)** (a loja fica mais rápida para quem está no Brasil). Guarde a senha do banco num lugar seguro.
2. Quando o projeto terminar de criar, abra **SQL Editor**, clique em **New query**, cole o conteúdo de cada arquivo abaixo e clique em **Run**. **Um de cada vez, nesta ordem:**
   1. `supabase/migrations/0001_schema.sql` (tabelas)
   2. `supabase/migrations/0002_rls.sql` (regras de quem pode ler e escrever)
   3. `supabase/migrations/0003_storage.sql` (pasta das fotos)
   4. `supabase/migrations/0004_mfa.sql` (verificação em duas etapas)
   5. `supabase/migrations/0005_promo.sql` (faixa de avisos e Black Friday)
   6. `supabase/migrations/0006_combo.sql` (combo)
   7. `supabase/migrations/0007_whatsapp_opcional.sql` (permite deixar o WhatsApp vazio)
   8. `supabase/seed.sql` (configura a ME Fragrâncias e as categorias iniciais)
3. Para testar com cinco perfumes ilustrativos, rode `demo/seed-exemplo.sql` uma vez em um banco de demonstração. Na loja comercial, cadastre os produtos reais pelo painel.

> Usa o Supabase CLI? `supabase db push` roda as migrations para você.

### 3 Criar o login do lojista

1. No Supabase, vá em **Authentication > Users > Add user > Create new user**. Coloque o e-mail e uma senha forte do lojista e marque **Auto Confirm User**.
2. No **SQL Editor**, transforme esse usuário em administrador (troque o e-mail):

   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'email-do-lojista@exemplo.com');
   ```

3. **Desligue o cadastro público:** em **Authentication > Sign In / Providers**, desmarque **Allow new users to sign up**. Assim ninguém cria conta sozinho.

Quem entrar no painel sem ser admin vê a tela "Sem permissão", e o banco recusa qualquer alteração dele.

### 4 Rodar no seu computador

1. Copie o arquivo `.env.example` para `.env.local`.
2. Preencha com os dados do Supabase (em **Project Settings > Data API** e **Project Settings > API Keys**):

   | Variável | O que é |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Chave pública (Publishable key) |
   | `NEXT_PUBLIC_SITE_URL` | Endereço do site sem barra no final. No computador: `http://localhost:3000` |
   | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Opcional, captcha do login |

3. Rode `npm run dev` e abra [http://localhost:3000](http://localhost:3000). O painel fica em [http://localhost:3000/painel](http://localhost:3000/painel).

O projeto **não** usa a chave secreta (secret / service_role) do Supabase. Não coloque essa chave em lugar nenhum dele.

### 5 Colocar no ar na Vercel

1. Suba a pasta para um repositório **privado** no GitHub.
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório.
3. Em **Environment Variables**, cadastre as mesmas variáveis do `.env.local`. Em `NEXT_PUBLIC_SITE_URL`, coloque o endereço final (ex.: `https://www.lojadajoana.com.br`).
4. Clique em **Deploy**. O `vercel.json` já coloca o servidor em São Paulo (`gru1`).
5. No Supabase, em **Authentication > URL Configuration**, coloque o endereço do site em **Site URL**.

## Pedidos

A configuração inicial usa o Instagram `@me.duasessenciasperfumes`. O cliente copia o resumo na página de produto ou na sacola e envia a mensagem pelo Instagram. Se cadastrar um WhatsApp em **Painel → Configurações**, os botões de pedido passam a abrir o WhatsApp com a mensagem preenchida. As métricas existentes medem cliques no WhatsApp. Pagamento, estoque final e entrega são confirmados na conversa.

Cadastre nome, marca, preço, categoria e notas olfativas na descrição. Na grade de variações, use **Concentração** para Eau de Parfum, Eau de Toilette ou outra concentração e **Volume** para o conteúdo em ml. As categorias são editáveis no painel. A cor e o tamanho do esquema original foram mantidos como nomes internos para preservar compatibilidade com o banco.

## Banco já instalado

Aplique a nova migration `0007_whatsapp_opcional.sql` depois das anteriores. O seed inicial preserva configurações existentes. Para trocar a identidade de uma instalação antiga, ajuste o nome, slogan, Instagram e WhatsApp pelo painel. Use `/logo-wide.png` como logo da ME Fragrâncias. Revise categorias e produtos antigos pelo painel antes de publicar. Para partir de um catálogo limpo, use um projeto Supabase novo.

## Validação

```bash
npm run lint
npm run build
```
