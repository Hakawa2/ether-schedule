---
run: run-ether-schedule-001
work_item: acesso
intent: agenda-ether
status: partial
---

# Verificação do painel administrativo

| Verificação | Resultado |
| --- | --- |
| Esquemas de login, representante e loja com `npm test` | Três testes passaram. |
| TypeScript e build com `npm run build` | Passou. |
| Chromium com respostas simuladas | Login vazio e senha inválida exibiram erros. Contas sem perfil foram bloqueadas. O master abriu o painel e o formulário de convite. A subrota de eventos redirecionou o representante sem loja. A validação de loja funcionou em tela móvel. |
| Navegação e sessão no Chromium com Auth simulado | Troca de seção e histórico preservaram o mesmo documento e menu sem repetir a consulta do perfil. Ao recarregar uma subrota, a sessão foi restaurada sem exibir o login. |
| Migrations em Postgres isolado | Preservaram a loja legada e mantiveram rascunhos fora do catálogo. A definição de senha liberou a gravação. Outro representante não obteve acesso à loja ou às operações de mídia. A remoção de objeto referenciado, a gravação com revisão antiga e a consulta administrativa por representante falharam conforme esperado. |
| Supabase remoto com chave pública | Catálogo retornou 200. Leitura de telefone e endereço, listagem administrativa e chamada de convite sem sessão retornaram 401. |
| Provisionamento do master | O banco remoto confirmou `haka@ether.com.br` com e-mail confirmado, senha definida e perfil `master` de nome `haka`. |
| Login real do master | A autenticação por senha, a leitura do perfil e a listagem administrativa passaram no Supabase remoto. A sessão de teste foi encerrada. |
| Loja do master e primeiro login | O Postgres local confirmou rascunho, publicação, upload e isolamento de lojas para o master. O Chromium simulou envio do link, bloqueio de conta com senha e definição da primeira senha. A migration foi conferida no Supabase remoto. |
| Entrega de convite | Pendente de teste com SMTP e URL de retorno permitida. |

Os testes locais de Postgres usaram tabelas de Auth e Storage representativas. A cobertura em porcentagem não foi medida.
