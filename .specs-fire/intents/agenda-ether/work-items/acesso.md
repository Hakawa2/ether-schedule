---
id: acesso
title: Painel administrativo e cadastro de lojas em /admin
intent: agenda-ether
complexity: high
mode: validate
status: pending
depends_on: [base]
created: 2026-12-05
---

# Work Item: Painel administrativo e cadastro de lojas em /admin

## Description

Criar a área autenticada `/admin` para dois papéis da aplicação, `master` e `representatives`. O superusuário tem as funcionalidades de representante para a própria loja, cadastra representantes e consulta todas as lojas, eventos e contas de representantes. Cada representante conclui o cadastro da própria loja no primeiro acesso e, a partir daí, pode criar e gerenciar os eventos dessa loja. O registro da loja faz parte deste item. O item [recorrência](recorrencia.md) entrega o formulário de eventos, as séries e as etapas que alimentam a consulta de eventos do superusuário.

## Acceptance Criteria

- [ ] A sessão válida do Supabase Auth é restaurada ao recarregar o painel ou abrir uma subrota diretamente. O formulário de login só aparece após a confirmação de que não há sessão.
- [ ] Ao trocar de seção pelo menu ou pelo histórico do navegador, o painel atualiza a URL, o item ativo e o conteúdo central. O menu permanece montado e a troca de seção não reinicia a verificação da sessão.
- [ ] Um visitante que abre `/admin` ou uma de suas subrotas vê o login por e-mail e senha. Credenciais inválidas e contas sem perfil autorizado ficam sem acesso ao painel.
- [ ] A conta confirmada `haka@ether.com.br` recebe o papel `master` e o nome de exibição `haka` pelo provisionamento administrativo.
- [ ] O superusuário cadastra um representante por nome e identificador de e-mail. O painel exibe o sufixo fixo `@ether.com.br` e o servidor valida o endereço completo antes de criar a conta com o papel `representatives`. O cadastro deixa o acesso pendente até a definição da primeira senha. O painel não envia e-mail e evita contas duplicadas.
- [ ] O superusuário consulta representantes com nome, e-mail, situação do primeiro acesso e loja vinculada, quando houver. A lista de lojas mostra os dados cadastrados e o representante vinculado, quando houver.
- [ ] O painel do superusuário oferece uma seção de eventos. Com a integração de recorrência, lista as etapas das lojas com título, loja, data, horário e situação, com filtro por loja. Antes da integração, a seção informa que os eventos ainda estão indisponíveis.
- [ ] Em **Minha loja**, o superusuário pode salvar rascunho, concluir o cadastro, editar dados e gerenciar imagens da loja vinculada à sua própria conta. O acesso à listagem de todas as lojas continua na seção **Lojas**.
- [ ] A tela de login oferece **Primeiro login**. O representante informa o e-mail de cadastro e define a primeira senha na própria tela. O fluxo funciona sem link, envio de e-mail ou caixa postal em `@ether.com.br`. A autorização para gravar a primeira senha precisa de uma credencial emitida pelo superusuário. Se a conta já tiver senha, o fluxo preserva a senha e orienta o representante a entrar pela tela de login.
- [ ] O representante sem loja concluída é direcionado para o cadastro, inclusive ao acessar diretamente uma subrota de eventos. Ao retornar, consegue retomar o cadastro iniciado.
- [ ] O formulário permite informar nome, identificador público (slug), logo, banner, links de redes sociais, endereço, horários por dia da semana e telefone de contato. A edição reabre os dados e exibe as imagens já salvas.
- [ ] Após concluir o cadastro, o representante e o superusuário podem acessar a criação de eventos da própria loja assim que a funcionalidade de recorrência estiver disponível. O banco exige uma loja concluída e vinculada ao perfil para gravar séries e etapas.
- [ ] Pela interface e pela API, cada perfil administrativo só altera a própria loja e suas imagens. A listagem administrativa de representantes e os convites são exclusivos do superusuário. O visitante só consulta os dados públicos.
- [ ] Lojas já visíveis no catálogo mantêm sua identidade, slug e imagens durante a migração. Novos rascunhos ficam fora do catálogo até a conclusão do cadastro.
- [ ] Falhas de upload ou de gravação permitem nova tentativa. Ao trocar uma imagem, o arquivo anterior continua disponível até o novo caminho ser salvo com sucesso.

## Technical Notes

### Execução no Supabase via MCP

- Usar a conexão MCP do Supabase já autenticada para operar o projeto remoto. Identificar o projeto da Agenda Éther com `list_projects` e conferir o `project_id` antes de aplicar alterações. Consultar `list_migrations` e `list_tables` para verificar o estado inicial.
- Versionar as migrations no repositório e aplicar o mesmo SQL com `apply_migration`. Incluir nessas migrations as alterações de esquema, grants, políticas RLS e a configuração do bucket `store-media`. Conferir o resultado com `list_migrations`, consultas de leitura via `execute_sql` e `get_advisors`.
- Publicar a função de convites com `deploy_edge_function` e verificar a publicação com `get_edge_function`. O painel usa a função para chamar a API administrativa do Supabase Auth.
- Usar o MCP para migrations e publicação de Edge Functions. A função responsável pelo provisionamento usa a API administrativa do Auth. Manter senhas e credenciais fora de migrations, consultas SQL e logs.

### Contas e autorização

- Usar Supabase Auth para sessão e senha. Desabilitar o cadastro público de contas administrativas. Normalizar o e-mail com remoção de espaços externos e conversão para minúsculas. Validar no login administrativo e na função de convites o formato `{identificador}@ether.com.br` com domínio exato. A autorização exige o papel gravado no banco para o UUID autenticado.
- A [migration de perfis administrativos](../../../../supabase/migrations/20261206015938_create_admin_profiles.sql) cria `public.admin_profiles` com os papéis `master` e `representatives`. O usuário autenticado pode consultar o próprio perfil. Operações privilegiadas de provisionamento gravam os perfis e o painel cria apenas contas `representatives`. Manter o e-mail no Auth e consultá-lo no servidor para o painel. Registrar a situação do convite na implementação do fluxo de provisionamento.
- Verificar via MCP se já existe uma conta confirmada para `haka@ether.com.br`. Se for preciso criá-la, usar `auth.admin.createUser` em ambiente servidor com o e-mail confirmado e uma senha temporária aceita pela política do projeto. A migration vincula uma conta já confirmada ao papel `master`. Se a conta for criada após a aplicação da migration, aplicar o vínculo abaixo via MCP com `apply_migration` e verificar o perfil com uma consulta de leitura. [Criação administrativa de usuários](https://supabase.com/docs/reference/javascript/auth-admin-createuser) · [Política de senhas](https://supabase.com/docs/guides/auth/password-security)

```sql
insert into public.admin_profiles (user_id, name, role)
select id, 'haka', 'master'
from auth.users
where lower(email) = 'haka@ether.com.br'
  and email_confirmed_at is not null
on conflict (user_id) do update
set name = excluded.name, role = excluded.role
returning user_id, name, role;
```

- O domínio `@ether.com.br` é usado como identificador de login. A identidade usada no primeiro acesso é verificada pela credencial emitida no painel do superusuário.
- O fluxo de primeiro acesso por código, incluindo o envio do endereço de e-mail, do código e da senha em uma única submissão do formulário pelo representante, está especificado na [intenção Gestão de acesso de representantes](../../gestao-de-representantes/brief.md).

### Lojas e eventos no Postgres

| Dados | Proposta |
| --- | --- |
| Loja | Ampliar `public.stores` preservando `id`, `slug`, `name` e `logo_url` legado. Adicionar endereço, telefone em formato textual, redes sociais, horários e caminhos das imagens. |
| Vínculo | Usar uma FK para o perfil responsável pela loja com unicidade para uma loja por perfil administrativo. Permitir loja legada sem vínculo e vinculá-la por operação administrativa após verificar a titularidade. Preservar o UUID da loja. |
| Cadastro | Registrar a conclusão no banco. Validar nome, slug único, endereço, horário e telefone antes de concluir. Proposta inicial: logo, banner e redes sociais opcionais. Validar links HTTP(S), dias fechados e intervalos em horário local. |
| Eventos | Referenciar `stores.id` nas séries e garantir que as etapas pertençam à loja da série. Reusar as consultas da recorrência na visão global do superusuário. |

Aplicar RLS e grants explícitos às tabelas expostas. Preservar a consulta pública das lojas já publicadas e limitar as colunas públicas aos dados do catálogo. Guardar papéis, vínculo administrativo e situação do convite com acesso restrito. Políticas de edição verificam a loja atual e o resultado da escrita, com o vínculo alterável apenas por operação privilegiada. A criação de uma loja usa a identidade da sessão para estabelecer o vínculo e a restrição única impede duplicação por envios simultâneos. Na migração, marcar as lojas do catálogo atual como publicadas e manter a conclusão do cadastro do representante como condição própria para liberar eventos. [RLS no Supabase](https://supabase.com/docs/guides/database/postgres/row-level-security)

### Logo e banner no Supabase Storage

- Usar o bucket público `store-media` para imagens do catálogo. O Supabase Storage é compatível com S3 e o plano Free inclui 1 GB de armazenamento de arquivos. O cliente da aplicação pode usar o SDK do Supabase. [Compatibilidade S3](https://supabase.com/docs/guides/storage/s3/compatibility) · [Plano Free](https://supabase.com/pricing)
- Salvar `logo_path` e `banner_path` no Postgres e gerar os links públicos com `getPublicUrl` na leitura. Usar `logo_url` como fallback para lojas legadas sem `logo_path`. Como o download direto do bucket é público, informar no formulário que os arquivos enviados são públicos pelo link mesmo durante o cadastro. [Buckets públicos](https://supabase.com/docs/guides/storage/buckets/fundamentals) · [getPublicUrl](https://supabase.com/docs/reference/javascript/storage-from-getpublicurl)
- Criar primeiro o rascunho vinculado para obter o UUID da loja. Enviar os arquivos para `<store_id>/logo/<uuid>.<ext>` e `<store_id>/banner/<uuid>.<ext>`. Configurar no bucket os formatos aceitos (JPEG, PNG e WebP) e o limite inicial proposto de 2 MB por arquivo. Restringir upload e remoção em `storage.objects` ao perfil administrativo vinculado ao UUID do caminho. Validar que o caminho salvo aponta para o tipo de imagem e a loja correspondentes. [Controle de acesso do Storage](https://supabase.com/docs/guides/storage/security/access-control)
- Para substituir uma imagem, enviar o novo objeto com nome único, gravar sua referência e só então remover o objeto anterior, se estiver sem referência. Limpar uploads abandonados após falhas, preservando os arquivos ainda referenciados.

## Dependencies

- base, que já entrega `public.stores` e a consulta pública do catálogo.
- O item [recorrência](recorrencia.md) depende deste item e entrega a integração da lista administrativa de eventos com dados reais.
