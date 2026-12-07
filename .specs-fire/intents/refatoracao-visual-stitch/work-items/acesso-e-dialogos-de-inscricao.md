---
id: acesso-e-dialogos-de-inscricao
title: Refatorar acesso e diálogos de inscrição
intent: refatoracao-visual-stitch
complexity: medium
mode: confirm
status: completed
depends_on:
  - base-obsidian-brasa-e-temas
created: 2026-12-07
run_id: run-ether-schedule-016
completed_at: 2026-12-07T03:46:52.410Z
---

# Work Item: Refatorar acesso e diálogos de inscrição

## Description

Aplicar as referências de Login Admin, Primeiro Login, Inscrever-se na Etapa e Ver Lista de Confirmados aos fluxos atuais.

## Acceptance Criteria

- [ ] Login, primeiro acesso por código e definição de senha compartilham o layout visual e preservam as validações e mensagens existentes.
- [ ] A inscrição mostra os dois campos e as ações do formulário. A lista de confirmados abre por controle próprio, e o cancelamento mantém a validação existente e atualiza a lista após concluir.
- [ ] Os diálogos ocupam a área disponível em celular, mantêm título e fechamento disponíveis e devolvem o foco ao controle que abriu o diálogo. Uma lista longa pode ser percorrida dentro do diálogo.
- [ ] Verificar leitura, teclado, foco, estados de espera e recuperação de erro nos dois temas. Shimmer e spinner preservam a alternativa estática de movimento reduzido.

## Technical Notes

Usar as quatro telas do [mapa do Stitch](../brief.md#notes). Reutilizar os componentes de formulário e diálogo e manter as ações existentes de inscrição, confirmados e cancelamento.

## Dependencies

- [Base visual e temas](base-obsidian-brasa-e-temas.md)
