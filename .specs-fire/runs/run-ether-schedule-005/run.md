---
id: run-ether-schedule-005
scope: single
work_items:
  - id: inscricoes
    intent: agenda-ether
    mode: validate
    status: completed
    current_phase: review
    checkpoint_state: approved
    current_checkpoint: plan
current_item: null
status: completed
started: 2026-12-06T02:54:18.203Z
completed: 2026-12-06T03:01:35.170Z
---

# Run: run-ether-schedule-005

## Scope
single (1 work item)

## Work Items
1. **inscricoes** (validate) — completed


## Current Item
(all completed)

## Files Created
- `src/agenda/event-list.tsx`: Agenda pública e histórico
- `src/agenda/participants-content.tsx`: Lista de nicks, inscrição e cancelamento
- `src/agenda/stage-registration.tsx`: Modal da etapa
- `src/agenda/stage-registration-button.tsx`: Carregamento do modal sob demanda
- `src/agenda/registration-schema.ts`: Validação dos formulários
- `src/agenda/types.ts`: Tipos da agenda pública
- `src/components/ui/dialog.tsx`: Diálogo acessível do shadcn
- `supabase/migrations/20261206025856_public_event_registrations.sql`: Leitura pública e inscrições com e-mail privado
- `supabase/tests/public_event_registrations.sql`: Testes de inscrição, histórico e privacidade

## Files Modified
- `src/app.tsx`: Próximas etapas e páginas de loja
- `src/lib/supabase.ts`: Contratos da agenda e da inscrição
- `tests/admin-schemas.test.mjs`: Validação de nick e e-mail
- `README.md`: Orientação sobre o fluxo e a rota pública

## Decisions
(none)


## Summary

- Work items completed: 1
- Files created: 9
- Files modified: 4
- Tests added: 2
- Coverage: 0%
- Completed: 2026-12-06T03:01:35.170Z
