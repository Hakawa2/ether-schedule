---
id: base-visual-e-temas
title: Base visual e temas
intent: layout-agenda-ether
complexity: medium
mode: confirm
status: completed
depends_on: []
created: 2026-12-06
run_id: run-ether-schedule-007
completed_at: 2026-12-06T23:29:34.857Z
---

# Work Item: Base visual e temas

## Description

Aplicar uma base visual comum à agenda pública, ao acesso e ao painel administrativo, com alternância entre temas claro, escuro e sistema.

## Acceptance Criteria

- [ ] Carregar Montserrat para títulos e Geist para corpo, formulários e dados. Manter corpo de leitura com pelo menos 16 px no tamanho padrão e permitir ampliação pelo navegador.
- [ ] Aplicar tokens semânticos compartilhados a fundo, superfície, texto, ações, bordas, foco e estados. Espaçamentos, raios e margens de grid seguem a escala de 4 px. Divisórias podem ter 1 px.
- [ ] A primeira visita respeita a preferência do sistema. Uma escolha explícita continua válida ao recarregar e ao navegar entre a agenda, uma loja e o painel. A opção Sistema volta a acompanhar o dispositivo.
- [ ] O tema se aplica desde a primeira pintura, incluindo carregamento, diálogos renderizados por portal e controles nativos. A interface permanece operável se a preferência não puder ser persistida.
- [ ] O seletor tem nome e estado acessíveis. Botões e campos têm foco visível e controles independentes alcançam 44 × 44 CSS px sempre que seu conteúdo permitir.
- [ ] Controles compartilhados têm estados coerentes de repouso, hover, pressão, foco e indisponibilidade nos dois temas. Mudanças de tema e ativação por teclado dão retorno imediato.

## Technical Notes

Centralizar tokens em `src/index.css` e revisar as variantes já instaladas dos componentes shadcn/ui. Aplicar a classe de tema ao documento para alcançar os portais Radix e eliminar a dependência de um tema forçado no painel.

Usar [emil-design-eng](../../../../.agents/skills/emil-design-eng/SKILL.md) para definir os estados dos controles e [better-ui](../../../../.agents/skills/better-ui/SKILL.md) para ajustar raios, alinhamento óptico, bordas e elevação dentro da escala aprovada. Usar [fix-layout-shift](../../../../.agents/skills/fix-layout-shift/SKILL.md) para verificar a estabilidade durante a primeira pintura dos temas e o carregamento da Montserrat.

## Dependencies

(none)
