---
id: replicar-horarios
title: Replicar horários de funcionamento
intent: experiencia-das-lojas
complexity: medium
mode: confirm
status: pending
depends_on: []
created: 2026-12-05
---

# Work Item: Replicar horários de funcionamento

## Description

Melhorar a edição semanal com uma ação para copiar a configuração de um dia para outros dias escolhidos.

## Acceptance Criteria

- [ ] A pessoa escolhe o dia de origem, seleciona os dias de destino e aplica a cópia em uma operação.
- [ ] A cópia inclui abertura, fechamento e indicação de dia fechado. Os dias fora da seleção são preservados.
- [ ] Cada dia pode ser ajustado depois da cópia. As alterações seguem as validações e o salvamento do formulário atual.
- [ ] Os horários registrados anteriormente podem ser editados e usados como origem da cópia.

## Technical Notes

Reaproveitar o formato semanal e o formulário de loja. Mostrar os dias afetados antes de aplicar a cópia no formulário.

## Dependencies

- [Cadastro de lojas](../../agenda-ether/work-items/acesso.md).
