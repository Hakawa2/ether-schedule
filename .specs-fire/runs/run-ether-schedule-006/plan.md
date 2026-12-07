---
run: run-ether-schedule-006
work_item: inscricoes-e-acesso
intent: layout-agenda-ether
mode: confirm
checkpoint: plan
---

# Implementation Plan: Inscrições e acesso

## Approach

Executar o item indicado pelo usuário em um run individual. Separar os modos do diálogo, manter as validações e os contratos de dados atuais, atualizar a lista após a gravação e revisar o acesso em telas estreitas.

## Files to Modify

| File | Changes |
| --- | --- |
| `src/agenda/stage-registration-button.tsx`, `src/agenda/event-list.tsx` | Ações distintas por etapa, contagem, histórico e foco. |
| `src/agenda/stage-registration.tsx`, `src/agenda/participants-content.tsx` | Formulário imediato, consulta sob demanda, cancelamento e diálogo rolável. |
| `src/admin/auth-forms.tsx`, `src/admin/admin.tsx`, `src/index.css`, `src/main.tsx`, `index.html` | Reflow do acesso, legibilidade e preferência de tema do sistema. |

## Tests

Rodar os testes existentes e o build. Em navegador, usar respostas controladas para testar sucesso, falhas, lista vazia e longa, cancelamento, histórico, acesso e foco com os esquemas claro e escuro.

## Technical Details

A solicitação de executar e garantir o item documentado é a autorização do run. A dependência de base visual segue pendente no FIRE. Este run cobre apenas a infraestrutura de tema necessária para verificar os fluxos do item, além do comportamento de inscrição e acesso.
