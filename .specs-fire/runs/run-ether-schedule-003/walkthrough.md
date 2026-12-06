# Exclusão de representantes

O master abre **Representantes**, escolhe **Excluir** na linha correspondente e confere o nome, o e-mail e a loja na confirmação. Cadastros pendentes e ativos usam a mesma ação.

O banco invalida o código e, quando existe um perfil, revoga a autorização. A loja perde seu vínculo com o representante e conserva publicação, imagens e histórico. A função conclui a exclusão lógica no Supabase Auth, preservando as referências do Storage. Se essa etapa falhar, a lista mostra **Concluir exclusão**.

Foram reaproveitados o cliente Supabase e o pacote Radix já instalado. O Alert Dialog do shadcn foi adicionado com o tema do painel. A migration e a função estão no Supabase remoto. Veja o [relatório de testes](test-report.md) para os cenários exercitados localmente e no projeto remoto.
