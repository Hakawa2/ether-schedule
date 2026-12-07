---
id: validacao-em-navegador
title: Validação responsiva e de acessibilidade
intent: layout-agenda-ether
complexity: medium
mode: confirm
status: pending
depends_on: [agenda-publica-e-lojas, carrosseis-da-agenda-publica, inscricoes-e-acesso, painel-administrativo]
created: 2026-12-06
---

# Work Item: Validação responsiva e de acessibilidade

## Description

Verificar os fluxos redesenhados em navegador com os dois temas, corrigir problemas reproduzíveis e registrar a cobertura no walkthrough do FIRE.

## Acceptance Criteria

- [ ] Revisar home, loja, diálogo de inscrição, login e principais seções administrativas em 320, 390, 768, 1024 e 1440 CSS px. Confirmar alinhamento, legibilidade e ausência de rolagem horizontal no corpo.
- [ ] Aumentar o texto a 200% e testar reflow na largura equivalente a 320 CSS px. Conferir que nomes longos, datas, ações e mensagens continuam legíveis e operáveis.
- [ ] Medir pelo menos 4,5:1 para texto comum, 3:1 para texto grande e 3:1 para componentes e estados visuais essenciais conforme WCAG 2.2 AA, incluindo vidro, foco e os estados de interação nos dois temas.
- [ ] Percorrer os fluxos por teclado, incluindo link de salto, menu móvel, controle de tema, carrosséis públicos, formulários e diálogos. Confirmar ordem de foco, retorno de foco, foco desobstruído, estados anunciados e comportamento com movimento reduzido.
- [ ] Revisar o movimento que ficou na interface quanto a propósito, tempo, interrupção, teclado e movimento reduzido. Registrar achados no walkthrough em tabela **Antes | Depois | Motivo**.
- [ ] Verificar a estabilidade visual com rede lenta e dados extremos. Incluir agenda vazia, nomes longos, logos ausentes e uma lista com mais de 15 inscritos. Testar entrada rápida, confirmação e cancelamento no modal.
- [ ] Rodar `npm test` e `npm run build`. Documentar os resultados, os fluxos efetivamente percorridos e quais verificações de toque, rolagem e teclado virtual foram feitas em aparelho físico.

## Technical Notes

Usar [emil-design-eng](../../../../.agents/skills/emil-design-eng/SKILL.md) para revisão de interface, [review-animations](../../../../.agents/skills/review-animations/SKILL.md) para o movimento existente e [animation-performance](../../../../.agents/skills/animation-performance/SKILL.md) para investigar travamentos ou quedas de quadros observados. Usar [fix-layout-shift](../../../../.agents/skills/fix-layout-shift/SKILL.md) para investigar saltos, [break-ui](../../../../.agents/skills/break-ui/SKILL.md) para preparar casos extremos em ambiente de teste e [mobile-native](../../../../.agents/skills/mobile-native/SKILL.md) para os testes de toque e teclado virtual.

Cobrir erros e retorno do tema após recarregar. Usar dados controlados para percorrer fluxos com escrita durante a validação. A lista completa de critérios está na [WCAG 2.2](https://www.w3.org/TR/WCAG22/).

## Dependencies

- [Agenda pública e páginas das lojas](agenda-publica-e-lojas.md).
- [Carrosséis no layout responsivo da agenda pública](carrosseis-da-agenda-publica.md).
- [Inscrições e acesso](inscricoes-e-acesso.md).
- [Layout do painel administrativo](painel-administrativo.md).
