---
run: run-ether-schedule-006
work_item: inscricoes-e-acesso
intent: layout-agenda-ether
generated: 2026-12-06
status: passed
---

# Test Report: Inscrições e acesso

## Summary

| Verificação | Resultado |
| --- | --- |
| `npm test` | 6 testes aprovados |
| `npm run build` | TypeScript e build de produção aprovados |
| Edge com Playwright e respostas locais | Cenários aprovados em tema claro e escuro |
| `git diff --check` | Aprovado |

## Acceptance Criteria Validation

- [x] O card tem **Inscrever-se** para etapa aberta e **Inscritos** como botão ghost para lista vazia, preenchida e histórica.
- [x] O formulário abre com dois inputs. A contagem de chamadas registradas pelo navegador confirma que abrir **Inscrever-se** não consulta a lista.
- [x] Loading, erro, nova tentativa, lista vazia e lista com 21 nicks foram verificados a 320 px. O botão de fechar permaneceu alcançável ao rolar a lista.
- [x] A confirmação troca o formulário pela lista e permanece visível durante uma falha de leitura. Tentar novamente recupera a lista e a contagem sem reenviar a inscrição.
- [x] O cancelamento atualizado foi exercitado com nick e e-mail. O histórico e o diálogo administrativo exibiram a lista em modo de leitura.
- [x] Abertura com Enter, Escape e retorno ao acionador foram exercitados. Quando a etapa encerrou durante o envio, o foco voltou para **Inscritos**. Em viewport com 260 px de altura, o formulário rolou até o botão de confirmação.
- [x] Labels, foco na validação, indicação de erro no campo e associação do erro ao input foram verificados. Contraste medido no diálogo para erro, carregamento e sucesso foi 6,09:1, 4,74:1 e 4,74:1 no claro e 8,18:1, 6,94:1 e 6,94:1 no escuro.
- [x] Login, ativação por código, acesso pendente e acesso negado foram exercitados a 320 px com tamanho de texto de 200% nos dois temas.

## Scope of Verification

O teste de navegador usou a aplicação e o SDK reais com respostas de rede controladas. As solicitações de inscrição, cancelamento, autenticação e ativação foram interceptadas localmente. A altura do teclado foi simulada com uma viewport curta no Edge. Cobertura estrutural e teclado físico em dispositivos móveis não foram medidos.
