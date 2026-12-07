---
run: run-ether-schedule-009
work_item: carrosseis-da-agenda-publica
intent: layout-agenda-ether
generated: 2026-12-06
mode: confirm
---

# Implementation Walkthrough: Carrosséis da agenda pública

## Summary

Em telas estreitas, a home apresenta as lojas e as próximas etapas em carrosséis independentes. As páginas das lojas usam o mesmo carrossel para as próximas etapas. Em telas largas, os cards voltam ao grid com o mesmo conteúdo.

## Decisions Made

| Decisão | Motivo |
| --- | --- |
| Carousel oficial do shadcn/ui e Embla | Reaproveita a navegação por gesto e as primitivas compatíveis com a base Radix do projeto. |
| Posição e setas acima do card | Os controles permanecem no mesmo lugar ao trocar entre cards de alturas diferentes. |
| Carrossel manual a partir de dois cards | Reduz a rolagem vertical sem criar ações para coleções vazias ou unitárias. |
| Navegação local e paginação em camadas distintas | Avançar um card reutiliza os resultados já carregados. Buscar outra página começa no primeiro card disponível. |

## Files Changed

| Arquivo | Mudança |
| --- | --- |
| `src/components/ui/carousel.tsx` | Primitivas do Carousel oficial e opção de estilo da viewport. |
| `src/agenda/public-card-list.tsx` | Grid responsivo, posição, navegação, foco e visibilidade dos cards. |
| `src/app.tsx`, `src/agenda/event-list.tsx` | Integração de lojas e etapas com os cards atuais. |
| `src/index.css` | Toque, rolagem vertical e foco no recorte do carrossel. |
| `package.json`, `package-lock.json` | Dependência `embla-carousel-react` na versão resolvida 8.6.0. |

## How to Verify

1. Abra a home em uma viewport de 320 ou 390 px. Passe os cards de lojas e etapas com arrasto, setas e teclado.
2. Use **Inscrever-se** e **Inscritos** em um card depois do primeiro. Ao fechar o diálogo, confira o foco no botão que o abriu.
3. Abra a página de uma loja e confira o carrossel de etapas e a lista de histórico. Aumente a viewport e confirme a volta do grid.

O [relatório de testes](test-report.md) descreve a cobertura e o aviso de tamanho do bundle. A [revisão](review-report.md) registra as decisões de foco, navegação e integração.
