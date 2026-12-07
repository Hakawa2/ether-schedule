---
run: run-ether-schedule-011
work_item: perfil-e-previa-da-loja
intent: experiencia-das-lojas
mode: validate
checkpoint: plan
---

# Implementation Plan: Prévia e personalização do perfil da loja

## Approach

Implementar o [desenho aprovado](../../intents/experiencia-das-lojas/work-items/perfil-e-previa-da-loja-design.md) com a mesma apresentação para a prévia e o perfil público. Entregar a persistência pelo RPC atual e a leitura pela política de publicação existente.

## Files to Create

| Arquivo | Mudança |
| --- | --- |
| `supabase/migrations/` | Cores opcionais, atualização do RPC e leitura restrita às colunas públicas. |
| `supabase/tests/` | Visibilidade do perfil, escopo do salvamento e preferências existentes. |
| `src/agenda/store-profile.tsx`, `src/agenda/store-profile-colors.ts` | Apresentação e validação compartilhadas. |

## Files to Modify

| Arquivo | Mudança |
| --- | --- |
| `src/app.tsx`, `src/lib/supabase.ts` | Consumir os detalhes do perfil para a rota da loja. |
| `src/admin/store-form.tsx`, `src/admin/schemas.ts`, `src/admin/types.ts` | Prévia local, cores e envio pelo fluxo atual. |

## Tests

Rodar testes e build, validar a migração em banco descartável e exercitar prévia, gravação, tema e perfil público em navegador com respostas controladas.
