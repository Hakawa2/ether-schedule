---
id: agenda-publica-e-lojas
title: Agenda pública e páginas das lojas
intent: layout-agenda-ether
complexity: medium
mode: confirm
status: completed
depends_on:
  - base-visual-e-temas
created: 2026-12-06
run_id: run-ether-schedule-008
completed_at: 2026-12-06T23:39:27.521Z
---

# Work Item: Agenda pública e páginas das lojas

## Description

Redesenhar a home e `/lojas/:slug` para consultar as etapas da semana, encontrar uma loja e ler seu histórico.

## Acceptance Criteria

- [ ] A home apresenta a marca, a agenda da semana e o acesso às lojas. A agenda aparece no primeiro plano da página, com a ação de inscrição no card da etapa correspondente.
- [ ] Cada card mostra título, loja quando aplicável, data, hora, preço e estado quando relevante. Descrição e premiação continuam disponíveis quando cadastradas.
- [ ] A página da loja usa o mesmo sistema de cards, com identificação da loja, agenda e histórico. O cabeçalho funciona com ou sem logo. A apresentação aceita a evolução prevista para a prévia da loja.
- [ ] A home usa vidro apenas na faixa de apresentação e um glow discreto em sua área decorativa. A faixa mantém legibilidade com e sem suporte ao desfoque. A agenda continua legível no modo de movimento reduzido.
- [ ] O grid começa em uma coluna no celular e só ganha colunas se datas, títulos e ações couberem. A paginação e os estados de erro, carregamento, vazio e loja ausente mantêm leitura e ações claras nos dois temas.
- [ ] Logos, fontes e a chegada dos dados têm espaço previsto no layout. Conferir a estabilidade da agenda e dos botões com rede lenta e com nomes de lojas ou títulos de etapas longos.

## Technical Notes

Compor a home, a rota de loja e a lista de etapas a partir dos dados da agenda. Preservar a janela semanal e o fuso de São Paulo.

Usar [emil-design-eng](../../../../.agents/skills/emil-design-eng/SKILL.md) para o acabamento dos cards e dos estados da agenda, [mobile-native](../../../../.agents/skills/mobile-native/SKILL.md) para toque e rolagem e [fix-layout-shift](../../../../.agents/skills/fix-layout-shift/SKILL.md) para a chegada de fontes, logos e dados. Se uma transição ajudar a entender a interação, usar [animate](../../../../.agents/skills/animate/SKILL.md) para definir propósito, duração, curva e comportamento com movimento reduzido.

## Dependencies

- [Base visual e temas](base-visual-e-temas.md).
