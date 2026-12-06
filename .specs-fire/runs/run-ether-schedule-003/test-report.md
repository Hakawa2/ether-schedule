---
run: run-ether-schedule-003
work_item: excluir-representante
status: passed
---

# Testes da exclusão de representantes

| Verificação | Resultado |
| --- | --- |
| `npm test` e `npm run build` | Quatro testes e o build passaram. |
| Postgres isolado | Passaram a exclusão de cadastro pendente, a revogação de conta ativa, a rejeição de solicitante sem papel master, a proteção contra excluir perfil master, o bloqueio de token antigo, a preservação de loja e imagem, a invalidação de reserva antiga, a nova tentativa após falha e a proteção do cadastro recriado. O teste de ativação por código também passou. |
| Chromium com API simulada | A confirmação mostrou a pessoa e a loja. Cancelar não iniciou a exclusão. Uma falha parcial exibiu a revogação e permitiu concluir a exclusão em nova tentativa. |
| Supabase remoto | Migration e Edge Function publicadas. O endpoint respondeu 401 à tentativa de exclusão sem sessão. O catálogo público respondeu 200. Os RPCs de exclusão estão restritos ao papel de serviço. |

A transação final do Auth foi simulada no teste local. O teste remoto não excluiu uma conta real.
