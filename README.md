# Agenda Éther

Agenda de eventos de Éther com React, Vite, Tailwind, shadcn/ui e Supabase. A home mostra o catálogo público e `/admin` dá acesso ao painel de lojas e representantes.

## Desenvolvimento

1. Rode `npm ci`.
2. Copie `.env.example` para `.env.local` e preencha a URL do Supabase e a chave **publishable**. Em produção, defina as mesmas variáveis no ambiente de build.
3. Em um banco novo, aplique em ordem as migrations em `supabase/migrations`. No projeto Supabase vinculado, consulte o histórico remoto antes de aplicar novas migrations. A tabela inicial de lojas foi criada antes de o histórico remoto ser registrado.
4. Rode `npm run dev` e abra `http://localhost:5173/admin`. Use `npm test` para verificar as validações dos formulários e `npm run build` para gerar a versão de produção.

## Primeiro acesso e convites

1. Em **Authentication → Users**, crie a conta confirmada `haka@ether.com.br`. A migration de perfis vincula uma conta já existente. Para uma conta criada posteriormente, aplique o vínculo documentado no [item de acesso](.specs-fire/intents/agenda-ether/work-items/acesso.md).
2. Em **Authentication → URL Configuration**, inclua a URL exata do retorno de convites, como `http://localhost:5173/admin/definir-senha`. Em produção, configure a URL pública do site e inclua `/admin/definir-senha` na lista de URLs permitidas. [URLs de retorno do Supabase](https://supabase.com/docs/guides/auth/redirect-urls)
3. Configure o SMTP do projeto para enviar convites a representantes. Na Edge Function `manage-representatives`, configure o segredo `APP_URL` com a origem de produção. O padrão local é `http://localhost:5173`. A função valida a sessão pelo Supabase Auth e consulta o papel no banco antes de processar convites. [SMTP no Supabase](https://supabase.com/docs/guides/auth/auth-smtp)
4. Sirva o `index.html` nas rotas `/admin/*` do ambiente publicado para que os links de convite e os acessos diretos abram o painel.

O catálogo é público. As lojas criadas no painel aparecem nele após a conclusão do cadastro. O painel mostra a seção de eventos enquanto a recorrência aguarda integração.
