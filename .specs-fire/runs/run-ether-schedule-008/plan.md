---
run: run-ether-schedule-008
work_item: agenda-publica-e-lojas
intent: layout-agenda-ether
mode: confirm
checkpoint: plan
---

# Implementation Plan: Agenda pública e páginas das lojas

## Approach

Dar prioridade às próximas etapas na home e reservar a coluna lateral ao diretório de lojas em telas largas. Compor as páginas de loja com um cabeçalho reutilizável, agenda e histórico. Aplicar vidro apenas à apresentação da home, com fundo sólido equivalente quando necessário.

## Files to Create

| File | Purpose |
| --- | --- |
| `src/agenda/store-profile-header.tsx` | Identidade reutilizável e slot estável de logo. |

## Files to Modify

| File | Changes |
| --- | --- |
| `src/app.tsx` | Navegação pública, apresentação, diretório e estados da página de loja. |
| `src/agenda/event-list.tsx` | Cards, informação por etapa, paginação com conteúdo preservado e largura responsiva. |
| `src/index.css` | Vidro, brilho, grids e reservas de altura da agenda. |

## Tests

Usar Edge e respostas controladas do Supabase para verificar layout nos dois temas, carregamento lento, logos, nomes longos, paginação, falhas, vazios e os fluxos de inscrição e histórico. Rodar testes existentes e build.

## Technical Details

Executar apenas o item selecionado. Reusar as consultas, os tokens e as ações de inscrição. As etapas continuam usando a janela semanal e o fuso de São Paulo.
