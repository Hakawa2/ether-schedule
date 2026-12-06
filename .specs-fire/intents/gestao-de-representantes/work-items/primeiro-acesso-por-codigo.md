---
id: primeiro-acesso-por-codigo
title: Primeiro acesso de representante por código
intent: gestao-de-representantes
complexity: high
mode: validate
status: completed
depends_on: []
created: 2026-12-05
run_id: run-ether-schedule-002
completed_at: 2026-12-06T02:37:04.937Z
---

# Work Item: Primeiro acesso de representante por código

## Description

Gerar um código no cadastro do representante para que o superusuário o compartilhe diretamente. No primeiro acesso, o representante informa e-mail, código e nova senha no mesmo formulário.

## Acceptance Criteria

- [ ] Ao cadastrar o representante, o `master` recebe um código aleatório de até seis caracteres que pode copiar e encaminhar. A operação funciona sem envio de e-mail pelo sistema.
- [ ] A opção **Primeiro login** exibe os campos de e-mail, código e nova senha. O formulário envia os três valores juntos ao servidor.
- [ ] Um código válido para uma conta pendente permite definir a primeira senha. O código fica inutilizável após a conclusão e o representante pode entrar com a senha escolhida.
- [ ] Códigos incorretos, expirados, usados ou vinculados a outro cadastro impedem a gravação. Tentativas repetidas são limitadas. O `master` pode gerar um novo código para um cadastro pendente, invalidando o anterior.
- [ ] Com um código válido para o cadastro, se já houver senha definida, o painel avisa que o login já pode ser feito. O fluxo preserva a senha atual e protege o estado de contas contra consultas sem uma credencial válida.
- [ ] Representantes pendentes do fluxo antigo podem receber um código pelo painel. Contas que já têm senha mantêm o login normal.

## Technical Notes

Armazenar apenas a representação protegida do código e manter a chave no servidor. Usar validade limitada e controles de tentativas por cadastro e origem. Validar o estado da conta, o consumo do código e a gravação da senha de modo que repetições, falhas transitórias e solicitações simultâneas não sobrescrevam uma senha já definida. Definir em design os limites de validade e tentativas. Evitar senhas e códigos em logs.

## Dependencies

- O painel e o provisionamento já implementados no [item acesso](../../agenda-ether/work-items/acesso.md).
