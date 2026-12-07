---
run: run-ether-schedule-008
work_item: agenda-publica-e-lojas
intent: layout-agenda-ether
generated: 2026-12-06
mode: confirm
---

# Implementation Walkthrough: Agenda pública e páginas das lojas

## Summary

A home prioriza as etapas da semana. As lojas ficam em uma coluna lateral em telas largas e podem ser acessadas pelo atalho **Ver lojas** no celular. Cada loja tem identidade própria, próximas etapas e histórico.

## Files Changed

| Arquivo | Mudança |
| --- | --- |
| `src/app.tsx` | Navegação pública, faixa de apresentação, diretório e estados da rota de loja. |
| `src/agenda/event-list.tsx` | Cards de etapas, detalhes, caminhos de inscrição e paginação. |
| `src/agenda/store-profile-header.tsx` | Cabeçalho reutilizável e slot de logo. |
| `src/index.css` | Vidro e glow estáticos, grid responsivo e espaço para carregamento. |

## Decisions Made

| Decisão | Motivo |
| --- | --- |
| Descrição e premiação em **Detalhes da etapa** | Mantém data, valor, nome e inscrição visíveis quando a descrição é longa. |
| Alturas independentes para os cards | Evita que um título extenso desloque o botão do card ao lado. |
| Ícone visível até o logo carregar | Preserva a identidade e as dimensões da área mesmo quando a imagem demora ou falha. |
| Página anterior visível durante a consulta | Mantém a posição de leitura enquanto o Supabase retorna a nova página. |

## How to Verify

Abra a home em tema claro e escuro. Use **Ver lojas** e acesse um perfil. Confira os detalhes de uma etapa, **Inscrever-se**, **Inscritos** e o histórico da loja. Com mais de uma página de etapas, use os controles de paginação também pelo teclado.

`npm test`, `npm run build` e os cenários no Edge passaram. Os testes usaram respostas locais controladas e emulação móvel. Veja as condições da medição e as verificações individuais no [relatório de testes](test-report.md) e na [revisão](review-report.md).
