---
id: whatsapp
title: Texto para WhatsApp
intent: agenda-ether
complexity: medium
mode: confirm
status: pending
depends_on: [inscricoes]
created: 2026-12-05
---

# Work Item: Texto para WhatsApp

## Description

Gerar e copiar a mensagem da etapa usando a lista atual de confirmados.

## Acceptance Criteria

- [ ] A mensagem inclui dados da etapa e premiações.
- [ ] A lista numera todos os confirmados e completa linhas em branco até 8 quando necessário.
- [ ] Com 10 inscritos, o texto inclui os 10 nicks. Após um cancelamento, uma nova cópia reflete a lista atual.

## Technical Notes

(none)

## Dependencies

- inscricoes
