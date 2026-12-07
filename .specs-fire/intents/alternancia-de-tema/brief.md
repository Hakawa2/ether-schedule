---
id: alternancia-de-tema
title: Alternância de tema por botão
status: completed
created: 2026-12-06
completed_at: 2026-12-06T23:55:56.007Z
---

# Intent: Alternância de tema por botão

## Goal

Permitir trocar entre os temas claro e escuro com um único botão compacto na Agenda Éther.

## Users

Pessoas que visitam a agenda e as lojas, acessam uma conta ou operam o painel administrativo em telas pequenas ou grandes.

## Problem

O seletor de três opções ocupa espaço no cabeçalho e exige abrir um menu para alternar entre os dois temas usados no dia a dia.

## Success Criteria

- Trocar entre claro e escuro com uma ação em cada rota que hoje apresenta o seletor de tema.
- Reconhecer o propósito e o estado do botão com ícones, foco visível e nome acessível, inclusive em temas de alto contraste e com teclado.
- Carregar o tema correto na primeira pintura e lembrar a escolha explícita após recarregar ou navegar.

## Constraints

Reutilizar o sistema de tema do documento, a paleta, os componentes shadcn/ui e os ícones Lucide existentes. A primeira visita segue o sistema. Acionar o botão escolhe explicitamente o tema oposto ao que estiver aplicado.

## Notes

A [base visual e temas](../layout-agenda-ether/work-items/base-visual-e-temas.md) já entrega a inicialização e a persistência. Esta intenção troca o controle nas interfaces públicas e administrativas.
