---
id: painel-e-gerenciamento-de-etapas
title: Refatorar navegação administrativa e gerenciamento de etapas
intent: refatoracao-visual-stitch
complexity: medium
mode: confirm
status: pending
depends_on: [base-obsidian-brasa-e-temas]
created: 2026-12-07
---

# Work Item: Refatorar navegação administrativa e gerenciamento de etapas

## Description

Aplicar as telas Painel Administrativo e Gerenciamento de Etapas à estrutura do `/admin` e ao calendário de eventos.

## Acceptance Criteria

- [ ] A navegação comunica a seção atual e exibe as áreas permitidas para representantes e superusuário. É utilizável em celular e desktop e mantém acesso ao tema e à saída.
- [ ] Calendário, filtros, séries, remarcação e histórico usam o novo layout com dados reais. As permissões, recorrência e preservação de histórico seguem o comportamento existente.
- [ ] Os estados de espera, vazio, erro e sucesso ficam na seção pertinente, inclusive durante paginação e atualização do calendário.
- [ ] Verificar abertura, edição, cancelamento e salvamento de série e remarcação com teclado e toque nos dois temas.

## Technical Notes

Usar as duas telas administrativas do [mapa do Stitch](../brief.md#notes). O texto para WhatsApp continua no [item próprio](../../agenda-ether/work-items/whatsapp.md).

## Dependencies

- [Base visual e temas](base-obsidian-brasa-e-temas.md)
