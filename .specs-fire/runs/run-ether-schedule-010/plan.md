---
run: run-ether-schedule-010
work_item: botao-claro-escuro
intent: alternancia-de-tema
mode: confirm
checkpoint: plan
---

# Implementation Plan: Botão de alternância claro e escuro

## Approach

Trocar o seletor compartilhado por um botão de 44 × 44 CSS px, com nome acessível fixo e estado pressionado conforme o esquema aplicado. Preservar a inicialização no HTML, a chave de persistência e os tokens existentes.

## Files to Create

| File | Purpose |
| --- | --- |
| `src/components/theme-toggle.tsx` | Alternância por botão com o estado efetivo de sistema, claro ou escuro. |

## Files to Modify

| File | Changes |
| --- | --- |
| `src/app.tsx`, `src/admin/auth-forms.tsx`, `src/admin/admin.tsx` | Usar o botão nos pontos de entrada existentes. |
| `src/index.css` | Remover estilos específicos do seletor substituído. |
| `src/components/theme-select.tsx` | Remover o controle substituído. |

## Tests

Rodar testes e build. Em Edge, validar teclado e toque, foco, preferências antigas, mudança do sistema, recarga, navegação, troca entre abas, falha de armazenamento e portais. Conferir a geometria do cabeçalho a 320 CSS px e o contraste nos dois esquemas.

## Technical Details

Executar apenas o item aprovado. Usar o ícone de destino e conservar `aria-pressed` como indicação do tema escuro efetivo.
