---
id: run-ether-schedule-002
scope: single
work_items:
  - id: primeiro-acesso-por-codigo
    intent: gestao-de-representantes
    mode: validate
    status: completed
    current_phase: review
    checkpoint_state: approved
    current_checkpoint: plan
current_item: null
status: completed
started: 2026-12-06T02:30:59.953Z
completed: 2026-12-06T02:37:04.937Z
---

# Run: run-ether-schedule-002

## Scope
single (1 work item)

## Work Items
1. **primeiro-acesso-por-codigo** (validate) — completed


## Current Item
(all completed)

## Files Created
- `src/admin/representative-request.ts`: Chamada à função de cadastro e ativação
- `supabase/migrations/20261206023511_representative_activation_codes.sql`: Emissão, reserva e consumo de códigos
- `supabase/tests/representative_activation.sql`: Testes do fluxo e das permissões no banco

## Files Modified
- `src/admin/auth-forms.tsx`: Formulário de primeiro acesso por código
- `src/admin/admin.tsx`: Entrada para contas pendentes do fluxo anterior
- `src/admin/master-panel.tsx`: Cadastro, cópia e reemissão do código
- `src/admin/schemas.ts`: Validação do primeiro login
- `supabase/functions/manage-representatives/index.ts`: Emissão e ativação sem envio de e-mail
- `tests/admin-schemas.test.mjs`: Teste das validações do primeiro login
- `README.md`: Instruções de primeiro acesso

## Decisions
(none)


## Summary

- Work items completed: 1
- Files created: 3
- Files modified: 7
- Tests added: 2
- Coverage: 0%
- Completed: 2026-12-06T02:37:04.937Z
