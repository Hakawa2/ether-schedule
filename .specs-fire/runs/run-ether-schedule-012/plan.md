---
run: run-ether-schedule-012
work_item: replicar-horarios
intent: experiencia-das-lojas
mode: confirm
checkpoint: plan
---

# Implementation Plan: Replicar horários de funcionamento

## Approach

Trocar os campos de hora dependentes do formato do dispositivo por entrada de 24 horas e permitir copiar um dia para destinos explícitos antes de salvar o formulário.

## Files to Create

| Arquivo | Mudança |
| --- | --- |
| `src/admin/store-hours-fields.tsx` | Edição dos sete dias e cópia de uma configuração existente. |

## Files to Modify

| Arquivo | Mudança |
| --- | --- |
| `src/admin/store-form.tsx`, `src/admin/schemas.ts` | Integrar a edição semanal e normalizar valores. |

## Tests

Verificar cópia de abertura, fechamento e dia fechado, edição posterior e preservação dos dias fora da seleção.
