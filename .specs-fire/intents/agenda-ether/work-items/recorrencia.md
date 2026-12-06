---
id: recorrencia
title: Cadastro da loja e das etapas em /admin
intent: agenda-ether
complexity: high
mode: validate
status: pending
depends_on: [acesso]
created: 2026-12-05
---

# Work Item: Cadastro da loja e das etapas em /admin

## Description

Permitir que o representante cadastre sua loja e configure as séries de eventos em `/admin`, com geração automática das próximas etapas.

## Acceptance Criteria

- [ ] No primeiro acesso, o representante sem loja cadastrada informa nome, identificador e logo. A loja fica vinculada ao representante e disponível para consulta pública.
- [ ] O representante pode atualizar os dados da própria loja. O vínculo também é verificado nas operações diretas pela API para impedir que outro representante altere a loja ou cadastre etapas nela.
- [ ] Com a loja cadastrada, o representante pode criar e editar uma série quinzenal com título, frequência, data inicial, horário, descrição, preço e premiações.
- [ ] A recorrência semanal usa 7 dias e a quinzenal usa 14, inclusive nas viradas de mês e ano.
- [ ] Remarcar uma etapa ativa recalcula as futuras a partir da nova data, preserva o histórico e mantém a identidade das etapas para conservar suas inscrições.
- [ ] Repetir o processamento não duplica etapas.

## Technical Notes

(none)

## Dependencies

- acesso
