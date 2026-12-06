---
id: recorrencia
title: Cadastro e recorrência de eventos em /admin
intent: agenda-ether
complexity: high
mode: validate
status: pending
depends_on: [acesso]
created: 2026-12-05
---

# Work Item: Cadastro e recorrência de eventos em /admin

## Description

Permitir que o representante com cadastro de loja concluído configure séries de eventos em `/admin`, com geração automática das próximas etapas. Alimentar a visão de eventos do superusuário com as etapas cadastradas.

## Acceptance Criteria

- [ ] A criação e edição de séries e etapas exigem uma loja vinculada ao representante e com cadastro concluído, inclusive pela API.
- [ ] A seção administrativa de eventos lista as etapas de todas as lojas para o superusuário e permite filtrar por loja.
- [ ] Com a loja cadastrada, o representante pode criar e editar uma série quinzenal com título, frequência, data inicial, horário, descrição, preço e premiações.
- [ ] A recorrência semanal usa 7 dias e a quinzenal usa 14, inclusive nas viradas de mês e ano.
- [ ] Remarcar uma etapa ativa recalcula as futuras a partir da nova data, preserva o histórico e mantém a identidade das etapas para conservar suas inscrições.
- [ ] Repetir o processamento não duplica etapas.

## Technical Notes

(none)

## Dependencies

- acesso
