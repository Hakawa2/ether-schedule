---
id: shimmer-de-paginas-e-componentes
title: Shimmer em páginas e componentes
intent: estados-de-carregamento
complexity: medium
mode: confirm
status: completed
depends_on: []
created: 2026-12-06
run_id: run-ether-schedule-014
completed_at: 2026-12-07T03:15:35.662Z
---

# Work Item: Shimmer em páginas e componentes

## Description

Substituir os indicadores de espera por skeletons com shimmer nas regiões em que páginas e componentes carregam dados ou código. Usar o mesmo padrão visual na agenda pública e no painel administrativo.

## Acceptance Criteria

- [ ] Home, carrosséis e listas de lojas e etapas, perfil público e diálogos de inscrição e inscritos exibem placeholders compatíveis com o conteúdo esperado. O carregamento do diálogo lazy tem uma indicação na área do diálogo.
- [ ] A entrada lazy do painel, a verificação de sessão, o calendário de eventos e as listagens de lojas e representantes exibem o mesmo padrão. Revisar os fallbacks de `Suspense` e os carregamentos sem indicação visual.
- [ ] Ao paginar ou carregar uma seção, a indicação aparece na região afetada. O cabeçalho, a navegação e os conteúdos já disponíveis continuam no lugar. As dimensões dos placeholders seguem o grid e o conteúdo nos pontos de quebra para minimizar saltos de layout.
- [ ] Sucesso, erro e resultado vazio substituem o skeleton corretamente. Atualizações em segundo plano preservam conteúdo que ainda pode ser usado.
- [ ] O estado de espera é anunciado uma vez por região. As formas decorativas ficam fora da árvore de acessibilidade. Com `prefers-reduced-motion: reduce`, os placeholders ficam estáticos.
- [ ] Validar carregamento lento, sucesso, erro e vazio em temas claro e escuro, a partir de 320 CSS px e em desktop.

## Technical Notes

Começar por `src/main.tsx`, `src/app.tsx`, `src/agenda/event-list.tsx`, `src/agenda/stage-registration-button.tsx`, `src/agenda/participants-content.tsx`, `src/admin/admin.tsx`, `src/admin/events-panel.tsx` e `src/admin/master-panel.tsx`. Reutilizar tokens da interface e uma base de skeleton compartilhada. Consultar as skills locais [shadcn](../../../../.agents/skills/shadcn/SKILL.md) e [animation-performance](../../../../.agents/skills/animation-performance/SKILL.md) na implementação para composição e desempenho do shimmer.

## Dependencies

Nenhuma.
