---
id: acesso
title: Acesso dos representantes
intent: agenda-ether
complexity: high
mode: validate
status: pending
depends_on: [base]
created: 2026-12-05
---

# Work Item: Acesso dos representantes

## Description

Autenticar representantes por link de e-mail e limitar as alterações à loja autorizada.

## Acceptance Criteria

- [ ] Apenas representantes autorizados acessam o painel da loja correspondente.
- [ ] As políticas RLS impedem alterações por visitantes e entre lojas mesmo quando a API é chamada diretamente.
- [ ] A consulta pública das lojas continua disponível.

## Technical Notes

(none)

## Dependencies

- base
