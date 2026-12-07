---
run: run-ether-schedule-009
work_item: carrosseis-da-agenda-publica
intent: layout-agenda-ether
mode: confirm
checkpoint: plan
---

# Implementation Plan: Carrosséis da agenda pública

## Approach

Instalar o Carousel oficial do shadcn/ui para Radix, baseado no Embla. Usar a mesma árvore de cards em carrossel para telas estreitas e em grid para telas largas. Integrar lojas da home e próximas etapas da home e dos perfis de loja, com navegação manual, posição acessível e respeito ao movimento reduzido.

## Files to Create

| File | Purpose |
| --- | --- |
| `src/components/ui/carousel.tsx` | Primitivas do Carousel oficial do shadcn/ui. |
| `src/agenda/public-card-list.tsx` | Apresentação responsiva reutilizada pelas duas coleções públicas. |

## Files to Modify

| File | Changes |
| --- | --- |
| `src/app.tsx`, `src/agenda/event-list.tsx`, `src/index.css` | Integrar os cards e distinguir navegação local de paginação do servidor. |
| `package.json`, `package-lock.json` | Registrar o Embla trazido pelo componente oficial. |

## Tests

Rodar os testes existentes e o build. Em Edge, testar toque, rolagem vertical, teclado, ordem de foco, movimento reduzido, extremos de contagem, paginação e retorno de foco dos diálogos em 320 e 390 CSS px. Conferir grid desktop e histórico.

## Technical Details

Executar o item aprovado. Reutilizar a mesma consulta para todos os tamanhos de tela.
