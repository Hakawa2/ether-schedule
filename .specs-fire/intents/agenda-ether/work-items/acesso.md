---
id: acesso
title: Login dos representantes em /admin
intent: agenda-ether
complexity: high
mode: validate
status: pending
depends_on: [base]
created: 2026-12-05
---

# Work Item: Login dos representantes em /admin

## Description

Criar a rota `/admin` com login por e-mail e senha e proteger o acesso às funções administrativas.

## Acceptance Criteria

- [ ] Um visitante que abre `/admin` vê o formulário de e-mail e senha.
- [ ] Um representante autorizado entra com credenciais válidas, inclusive no primeiro acesso, quando ainda precisa cadastrar sua loja.
- [ ] Credenciais inválidas e contas sem autorização não liberam acesso ao painel.
- [ ] As políticas RLS impedem alterações por visitantes e entre lojas mesmo quando a API é chamada diretamente.
- [ ] A consulta pública das lojas continua disponível.

## Technical Notes

Definir no desenho do item como as contas dos representantes serão criadas e autorizadas para o primeiro acesso.

## Dependencies

- base
