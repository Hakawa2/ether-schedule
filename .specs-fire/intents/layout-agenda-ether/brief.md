---
id: layout-agenda-ether
title: Layout da Agenda Éther
status: in_progress
created: 2026-12-06
---

# Intent: Layout da Agenda Éther

## Goal

Dar à agenda de eventos de Éther uma identidade visual moderna, responsiva e acessível, da consulta pública à gestão de lojas e eventos.

## Users

Pessoas que consultam a agenda ou se inscrevem em etapas, representantes de lojas e superusuário. O layout deve permitir o uso por pessoas com baixa visão nos dois temas.

## Problem

A agenda pública e o painel compartilham identidade visual e preferências de tema. Em telas estreitas, os cards empilhados ainda exigem rolagem vertical para comparar etapas da semana e descobrir lojas.

## Success Criteria

- Mostrar as próximas etapas da semana em destaque na home, com título, loja, data, hora, preço e ação de inscrição. As páginas das lojas exibem agenda e histórico.
- Permitir navegar horizontalmente pelos cards de lojas e das próximas etapas em telas estreitas, por toque, botões e teclado.
- Usar os mesmos tokens na área pública, nos diálogos, no acesso e no painel, com verde primário, temas claro e escuro e preferência persistida.
- Aplicar Montserrat aos títulos, Geist à interface e escala de 4 px a espaçamentos, margens, grid e raios.
- Validar WCAG 2.2 AA nos fluxos redesenhados, com contraste, teclado, foco visível, texto ampliado a 200%, reflow em 320 CSS px e respeito a movimento reduzido.

## Constraints

Trabalhar no React, Vite, Tailwind e shadcn/ui do repositório, nas rotas e fluxos atuais. O redesign cobre a apresentação e as interações de interface. As regras de inscrição, autorização, recorrência e publicação seguem os contratos em uso. A personalização e a prévia de loja têm [item próprio](../experiencia-das-lojas/work-items/perfil-e-previa-da-loja.md).

## Notes

Direção visual aprovada em 2026-12-06. Usar a agenda real como conteúdo visual. Reservar vidro e glow discreto à apresentação da home. Usar superfícies sólidas em cards, formulários e diálogos. A exceção aprovada à escala de 4 px são as divisórias finas de 1 px.

[emil-design-eng](../../../.agents/skills/emil-design-eng/SKILL.md) orienta o acabamento e as interações do refator. Cada item indica as skills complementares aplicáveis. O movimento tem função perceptível, como confirmar um toque ou explicar a abertura de um painel. Ações de teclado e atualizações frequentes de dados respondem de imediato. Efeitos de hover ficam restritos a ponteiros compatíveis, e os fluxos permanecem plenamente utilizáveis com movimento reduzido.

| Token | Claro | Escuro |
| --- | --- | --- |
| Fundo | `#F3F5F3` | `#0B0E0C` |
| Card | `#FFFFFF` | `#151B17` |
| Texto | `#152019` | `#F0F6F1` |
| Texto secundário | `#4B5A50` | `#ADBEB1` |
| Primária | `#BCEFC7` | `#81E5A1` |
| Texto sobre primária | `#102F1A` | `#0D2516` |

As cores são o ponto de partida. Ajustar bordas, anéis de foco e estados sobre os fundos reais quando necessário para atingir os critérios de contraste.

A troca do seletor atual por um botão claro/escuro está planejada na intenção [Alternância de tema por botão](../alternancia-de-tema/brief.md).
