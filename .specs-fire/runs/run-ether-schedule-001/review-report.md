# Revisão do painel administrativo

- A revisão automática bloqueou a versão inicial da migration por ampliar a leitura pública. A versão aplicada preserva somente as lojas que já podiam ser lidas anonimamente. A leitura pública é limitada aos campos usados pelo catálogo. O Supabase remoto confirmou que telefone e endereço seguem restritos.
- O código do Supabase Auth mostrou que `invited_at` pode ser registrado em um UPDATE após o INSERT. A migration corretiva cobre esse ciclo. O teste local confirmou a criação do perfil somente após a gravação do convite com nonce correspondente.
- A Edge Function valida a sessão e o papel antes das chamadas administrativas. O SMTP e a URL de retorno precisam ser configurados no projeto antes da validação completa de entrega.
- O catálogo público mantém o logo legado e carrega imagens novas pelo bucket. A edição usa revisão da linha para detectar concorrência e só tenta remover a imagem anterior após gravar com sucesso.
- O perfil master foi provisionado e conferido no projeto. O login real e a listagem administrativa passaram. O run fica aberto para verificar a entrega do convite.
