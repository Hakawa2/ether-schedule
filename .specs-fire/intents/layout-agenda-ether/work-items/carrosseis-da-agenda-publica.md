---
id: carrosseis-da-agenda-publica
title: Carrosséis no layout responsivo da agenda pública
intent: layout-agenda-ether
complexity: medium
mode: confirm
status: completed
depends_on:
  - agenda-publica-e-lojas
created: 2026-12-06
run_id: run-ether-schedule-009
completed_at: 2026-12-06T23:51:35.065Z
---

# Work Item: Carrosséis no layout responsivo da agenda pública

## Description

Diminuir a rolagem vertical em telas estreitas usando dois carrosséis independentes na home, um para as lojas e outro para as próximas etapas. Reaplicar o carrossel das próximas etapas nas páginas das lojas, que usam a mesma lista pública.

## Acceptance Criteria

- [ ] Em telas estreitas, cada seção mostra um card legível e permite avançar horizontalmente por gesto ou por botões de anterior e próximo. Em telas largas, o grid atual exibe os mesmos cards.
- [ ] Os carrosséis usam o componente oficial do [shadcn/ui para Radix, baseado no Embla](https://ui.shadcn.com/docs/components/radix/carousel). Reutilizar os cards, links e ações existentes.
- [ ] Cada carrossel tem nome acessível e controles com foco visível, indicação da posição atual e estado de borda coerente. Confirmar navegação por teclado, leitura da posição e acesso aos controles do card visível.
- [ ] A navegação é manual, sem reprodução automática. Respeitar movimento reduzido. O gesto horizontal preserva a rolagem vertical e um arrasto não dispara um link ou uma inscrição.
- [ ] Com zero itens, exibir o estado correspondente. Com um único item visível, renderizar o card sem controles de avanço inativos. Preservar os estados de erro, carregamento e nova tentativa.
- [ ] O avanço pelos cards atua na página de resultados já carregada. A paginação entre páginas de etapas continua disponível, tem rótulos distintos e começa no primeiro card após carregar a nova página. O histórico da loja continua em lista e em modo de leitura.
- [ ] Verificar ambas as seções a 320 e 390 CSS px, a transição para o grid desktop e as ações **Inscrever-se**, **Inscritos** e o retorno de foco dos diálogos. O carrossel não cria rolagem horizontal no documento.

## Technical Notes

Usar o registro oficial do [shadcn](../../../../.agents/skills/shadcn/SKILL.md) compatível com a base Radix do projeto. Seguir [mobile-native](../../../../.agents/skills/mobile-native/SKILL.md) para toque e rolagem e [emil-design-eng](../../../../.agents/skills/emil-design-eng/SKILL.md) para controles e estados. Conferir teclado e leitores de tela com o [padrão de carrossel da WAI](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/). Reusar os dados já carregados em cada seção em todas as larguras.

## Dependencies

- [Agenda pública e páginas das lojas](agenda-publica-e-lojas.md).
