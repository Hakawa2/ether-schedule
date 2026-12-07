---
run: run-ether-schedule-010
work_item: botao-claro-escuro
intent: alternancia-de-tema
generated: 2026-12-06
mode: confirm
---

# Implementation Walkthrough: Botão de alternância claro e escuro

## Summary

O botão de tema aparece na agenda, nas lojas, no login e no painel. A lua indica que a próxima ativação abre o tema escuro. O sol indica a volta ao claro.

## Decisions Made

| Decisão | Motivo |
| --- | --- |
| Nome acessível fixo **Tema escuro** e `aria-pressed` | Leitores de tela recebem o estado efetivo sem que o nome do controle mude. |
| Preferência do dispositivo até a primeira escolha | A primeira visita e a preferência anterior **Sistema** seguem o esquema do dispositivo. |
| Preferência explícita persistida na chave existente | A escolha acompanha a navegação, a recarga, a primeira pintura e as outras abas. |
| Mesmo botão shadcn nos quatro contextos | Área de toque, foco, contraste e alinhamento seguem a base visual compartilhada. |

## Files Changed

| Arquivo | Mudança |
| --- | --- |
| `src/components/theme-toggle.tsx` | Botão, ícones, estado efetivo, preferência e sincronização. |
| `src/app.tsx`, `src/admin/auth-forms.tsx`, `src/admin/admin.tsx` | Troca do controle nas interfaces existentes. |
| `src/index.css`, `src/components/theme-select.tsx` | Remoção dos estilos e do componente do seletor. |

## How to Verify

1. Abra a agenda, acione o botão e recarregue. Confirme a mesma preferência ao navegar até uma loja ou o painel.
2. Abra uma segunda aba. Alterne o tema e confirme que o botão e as superfícies acompanham a mudança na primeira.
3. Use Tab, Enter e Espaço. Confira o foco, o ícone e o estado anunciado. Abra um diálogo e confira se ele herda o mesmo tema.

Os seis testes, o build e os cenários no Edge passaram. Veja o [relatório de testes](test-report.md) e a [revisão](review-report.md).
