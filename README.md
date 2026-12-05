# Agenda Éther

Primeira fase da agenda de eventos de Éther, com React, Vite, Tailwind, shadcn/ui e um catálogo público de lojas no Supabase.

## Desenvolvimento

1. Rode `npm ci`.
2. Copie `.env.example` para `.env.local` e preencha a URL do projeto Supabase e a chave **publishable**. Em produção, defina as mesmas variáveis no ambiente de build.
3. Aplique a [migração de lojas](supabase/migrations/20261205230848_create_stores.sql) no Supabase. Cadastre as lojas em `public.stores` com `name`, `slug` e, quando disponível, `logo_url`.
4. Rode `npm run dev`. Use `npm run build` para validar TypeScript e gerar a versão de produção.

O catálogo pode ser lido sem conta. O cadastro das lojas nesta fase é feito pelo banco. Consulte o [guia do Supabase para React](https://supabase.com/docs/guides/getting-started/quickstarts/reactjs) para localizar as credenciais públicas.
