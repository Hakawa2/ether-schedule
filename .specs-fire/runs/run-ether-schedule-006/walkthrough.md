---
run: run-ether-schedule-006
work_item: inscricoes-e-acesso
intent: layout-agenda-ether
generated: 2026-12-06
mode: confirm
---

# Implementation Walkthrough: Inscrições e acesso

## Summary

**Inscrever-se** abre o formulário de nick e e-mail. **Inscritos** abre a lista em um modal com rolagem própria. Após salvar, o formulário dá lugar à lista atualizada e à confirmação.

## Files Changed

| Arquivos | Mudança |
| --- | --- |
| `src/agenda/stage-registration-button.tsx`, `src/agenda/event-list.tsx` | Ações separadas no card, contagem, retorno de foco e histórico. |
| `src/agenda/stage-registration.tsx`, `src/agenda/participants-content.tsx` | Diálogo responsivo, consulta sob demanda, tratamento de falha e cancelamento. |
| `src/admin/admin.tsx`, `src/admin/auth-forms.tsx` | Login, primeiro acesso e estados administrativos com layout que se adapta à largura da tela. |
| `src/index.css`, `src/main.tsx`, `index.html` | Legibilidade e preferência do sistema nos temas claro e escuro, além do ajuste da viewport com o teclado virtual. |

## Key Implementation Details

- Uma nova tentativa após falha ao carregar a lista faz somente a consulta. O resultado da inscrição continua visível.
- O cancelamento começa em **Inscritos** e pede o nick e o e-mail da inscrição. O histórico e o painel exibem a lista em modo de leitura.
- Ao fechar o diálogo, o foco retorna ao botão usado para abri-lo. Se a etapa tiver encerrado e o botão original tiver desaparecido, o foco vai para **Inscritos**.
- A verificação dos dois temas usa a preferência do sistema. A base visual completa, incluindo o seletor persistente, é um item separado do FIRE.

## How to Verify

Rodar `npm test` e `npm run build`. No navegador, abrir uma etapa com inscrições disponíveis, conferir os dois botões e simular uma falha na leitura após salvar. Conferir inscrição, cancelamento, histórico e acesso administrativo em tema claro e escuro.

## Test Coverage

Seis testes existentes e build de produção aprovados. Os cenários de navegador usaram respostas controladas, incluindo lista com 21 participantes e acesso a 320 px com texto a 200%. Consulte o [relatório de testes](test-report.md) e a [revisão](review-report.md).
