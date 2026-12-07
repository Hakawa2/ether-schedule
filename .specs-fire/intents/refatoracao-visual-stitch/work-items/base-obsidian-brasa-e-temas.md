---
id: base-obsidian-brasa-e-temas
title: Base visual Obsidian Brasa e temas claro e escuro
intent: refatoracao-visual-stitch
complexity: medium
mode: confirm
status: completed
depends_on: []
created: 2026-12-07
run_id: run-ether-schedule-015
completed_at: 2026-12-07T03:35:08.222Z
---

# Work Item: Base visual Obsidian Brasa e temas claro e escuro

## Description

Traduzir o sistema visual do Stitch em tokens semânticos e aplicar a base visual aos componentes compartilhados da Agenda Éther.

## Acceptance Criteria

- [ ] Tema escuro usa carvão e superfícies tonais do Stitch, âmbar nas ações, dourado nos realces e cores semânticas para status. O tema claro deriva dessa identidade e tem valores próprios de fundo, superfície, texto, borda, ação e foco.
- [ ] Cinzel, Plus Jakarta Sans e JetBrains Mono têm papéis definidos. Tipografia, espaçamento, grid, raios e divisórias são consistentes com a escala aprovada.
- [ ] Botões, cards, inputs, campos, chips, diálogos, alertas, shimmer e spinner usam os tokens nos estados padrão, foco, desabilitado, ação pendente, erro e sucesso aplicáveis.
- [ ] O tema preferido é aplicado antes da primeira pintura, persiste e acompanha o botão claro/escuro, inclusive em diálogos em portal. Sem preferência salva, o tema segue o sistema.
- [ ] Verificar contraste e foco sobre superfícies reais dos dois temas. A navegação continua utilizável com movimento reduzido.

## Technical Notes

Ver o manifesto Obsidian Brasa no [mapa do projeto](../brief.md#notes). Integrar os tokens ao Tailwind e aos componentes shadcn/ui existentes. Validar o ajuste proposto de raio de 6 para 8 px em cards e campos e registrar os pares de contraste escolhidos no plano de implementação.

## Dependencies

Nenhuma.
