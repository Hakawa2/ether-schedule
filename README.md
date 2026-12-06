# Agenda Éther

Agenda de eventos de Éther com React, Vite, Tailwind, shadcn/ui e Supabase. A home mostra o catálogo público e `/admin` dá acesso ao painel de lojas e representantes.

## Desenvolvimento

1. Rode `npm ci`.
2. Copie `.env.example` para `.env.local` e preencha a URL do Supabase e a chave **publishable**. Em produção, defina as mesmas variáveis no ambiente de build.
3. Em um banco novo, aplique em ordem as migrations em `supabase/migrations`. No projeto Supabase vinculado, consulte o histórico remoto antes de aplicar novas migrations. A tabela inicial de lojas foi criada antes de o histórico remoto ser registrado.
4. Rode `npm run dev` e abra `http://localhost:5173/admin`. Use `npm test` para verificar as validações dos formulários e `npm run build` para gerar a versão de produção.

## Primeiro acesso de representantes

1. Em **Authentication → Users**, crie a conta confirmada `haka@ether.com.br`. A migration de perfis vincula uma conta já existente. Para uma conta criada posteriormente, aplique o vínculo documentado no [item de acesso](.specs-fire/intents/agenda-ether/work-items/acesso.md).
2. No painel, abra **Representantes** e cadastre a pessoa. Copie o código de seis caracteres e entregue-o diretamente ao representante. A opção **Gerar novo código** substitui o anterior em cadastros pendentes.
3. Em **Primeiro login**, o representante informa e-mail, código e nova senha. O código vale por 24 horas. O fluxo dispensa envio de e-mail.
4. Na Edge Function `manage-representatives`, configure o segredo `APP_URL` com a origem de produção. A origem padrão para desenvolvimento é `http://localhost:5173`. Use `REPRESENTATIVE_CODE_SECRET` para configurar uma chave de HMAC específica. Na ausência dela, a função usa a credencial de serviço já injetada pelo Supabase. Ao trocar a chave de HMAC, gere novos códigos para os cadastros pendentes.
5. Sirva o `index.html` nas rotas `/admin/*` e `/lojas/*` para que o ambiente publicado aceite acessos diretos ao painel e às páginas das lojas.

Em **Representantes**, o master pode excluir um cadastro pendente ou ativo. A exclusão revoga o acesso e desvincula a loja, preservando a publicação, as imagens e o histórico. Se a revogação já tiver ocorrido e a conta ainda precisar de limpeza no Auth, use **Concluir exclusão** na lista.

O catálogo é público. As lojas criadas no painel aparecem nele após a conclusão do cadastro. Em **Eventos**, representantes e master podem criar séries semanais ou quinzenais da própria loja após concluir seu cadastro. O master também consulta as etapas de todas as lojas. O Supabase Cron recompõe a janela de próximas etapas a cada hora.

A home e as páginas em `/lojas/:slug` mostram as próximas etapas da semana em São Paulo, de domingo a sábado. As páginas das lojas mostram também o histórico de etapas encerradas. Para confirmar presença, informe nick e e-mail no modal da etapa. Para cancelar antes do início da etapa, selecione o nick e informe o mesmo e-mail. A lista pública mostra apenas os nicks.
