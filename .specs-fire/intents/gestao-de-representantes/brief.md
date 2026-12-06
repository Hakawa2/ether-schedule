---
id: gestao-de-representantes
title: Gestão de acesso de representantes
status: completed
created: 2026-12-05
completed_at: 2026-12-06T02:42:54.203Z
---

# Intent: Gestão de acesso de representantes

## Goal

Permitir que o superusuário habilite e encerre o acesso de representantes pelo painel. O primeiro acesso funciona enquanto o domínio `@ether.com.br` ainda não recebe e-mails.

## Users

- O superusuário (`master`) que cadastra e exclui representantes.
- O representante que define a própria senha no primeiro acesso.

## Problem

O fluxo anterior depende da entrega de um link por e-mail. O superusuário também precisa conseguir excluir um cadastro e revogar o acesso associado.

## Success Criteria

- Ao cadastrar um representante, o painel gera um código de uso único de até seis caracteres. O superusuário envia o código diretamente ao representante pelo canal que já usa com ele.
- Em **Primeiro login**, o representante envia e-mail, código e nova senha juntos. Depois de definir a senha, entra pelo login normal.
- O superusuário exclui representantes pela lista do painel. A exclusão encerra o acesso e preserva a loja e o histórico associado.

## Constraints

- O domínio `@ether.com.br` funciona como identificador de login. O fluxo dispensa envio automático de e-mail, links e SMTP.
- O código só autoriza a definição da primeira senha da conta para a qual foi emitido.
- A exclusão de representantes é uma operação exclusiva do `master`.

## Notes

O painel e o provisionamento de perfis vêm do [item acesso](../agenda-ether/work-items/acesso.md). Esta intenção detalha a substituição do fluxo por e-mail e a exclusão de representantes.
