---
id: agenda-publica-e-perfis
title: Refatorar agenda pública e perfis de loja
intent: refatoracao-visual-stitch
complexity: medium
mode: confirm
status: completed
depends_on:
  - base-obsidian-brasa-e-temas
created: 2026-12-07
run_id: run-ether-schedule-017
completed_at: 2026-12-07T03:59:07.315Z
---

# Work Item: Refatorar agenda pública e perfis de loja

## Description

Aplicar a hierarquia editorial da Home do Stitch a etapas, lojas e navegação pública. Estender o sistema visual à página pública e à prévia de loja.

## Acceptance Criteria

- [ ] A home mantém as próximas etapas e lojas em destaque com dados reais. Os cards preservam data, horário, loja, preço e ações de inscrição e inscritos.
- [ ] A grade desktop e os carrosséis no celular usam a nova identidade e podem ser navegados por toque e teclado. Paginação, histórico, lista vazia, erro e shimmer seguem o mesmo sistema.
- [ ] Página pública e prévia usam a mesma composição de capa, logo quadrado, contatos e horários. Os dados exibidos ao visitante seguem a publicação da loja e a personalização disponível no cadastro.
- [ ] A home e o perfil passam em 320 CSS px, 390 CSS px e desktop nos dois temas.

## Technical Notes

Usar a tela Home como referência direta. O perfil e a prévia partem do componente compartilhado existente e dos tokens do Stitch. Usar a grade de 1200 px do manifesto onde ela se aplicar. Os números de vagas do protótipo são exemplos, e o card deve refletir os dados disponíveis.

## Dependencies

- [Base visual e temas](base-obsidian-brasa-e-temas.md)
