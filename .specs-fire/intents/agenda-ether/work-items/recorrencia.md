---
id: recorrencia
title: Painel e recorrência das etapas
intent: agenda-ether
complexity: high
mode: validate
status: pending
depends_on: [acesso]
created: 2026-12-05
---

# Work Item: Painel e recorrência das etapas

## Description

Permitir a edição das etapas no painel e gerar as próximas datas automaticamente.

## Acceptance Criteria

- [ ] O representante configura título, frequência, data, horário, descrição, preço e premiações.
- [ ] A recorrência semanal usa 7 dias e a quinzenal usa 14, inclusive nas viradas de mês e ano.
- [ ] Remarcar uma etapa ativa recalcula as futuras a partir da nova data, preserva o histórico e mantém a identidade das etapas para conservar suas inscrições.
- [ ] Repetir o processamento não duplica etapas.

## Technical Notes

(none)

## Dependencies

- acesso
