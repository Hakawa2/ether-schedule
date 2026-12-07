---
id: spinner-em-acoes-de-botao
title: Spinner em ações de botão
intent: estados-de-carregamento
complexity: medium
mode: confirm
status: completed
depends_on: []
created: 2026-12-06
run_id: run-ether-schedule-013
completed_at: 2026-12-07T03:06:40.713Z
---

# Work Item: Spinner em ações de botão

## Description

Padronizar o feedback de ações assíncronas iniciadas por botão usando o spinner no lugar do ícone e mantendo o rótulo da ação. Reservar um espaço para o indicador junto ao texto nos botões que hoje não têm ícone.

## Acceptance Criteria

- [ ] Login, definição de senha, saída, inscrição e cancelamento, salvamento de loja e rascunho, cadastro e remarcação de eventos, cadastro e exclusão de representantes e geração de códigos exibem o indicador enquanto a operação correspondente estiver pendente. O inventário inclui outros botões com espera visível encontrados no código.
- [ ] O spinner aparece apenas no botão que iniciou a ação. Verificar envio por teclado, os botões de salvar rascunho e concluir cadastro, as ações por linha de representante e a confirmação de exclusão.
- [ ] O indicador ocupa o espaço do ícone existente ou o espaço reservado ao lado do texto. Largura, altura, alinhamento e nome acessível do botão permanecem estáveis. O estado pendente é comunicado de forma acessível, inclusive em botões somente com ícone.
- [ ] Cliques repetidos e acionamentos via teclado durante a espera seguem a proteção contra envio duplicado. Após sucesso ou falha, o controle deixa de indicar espera e o feedback da operação continua disponível.
- [ ] Em preferência por movimento reduzido o indicador fica estático. Verificar espera, falha e nova tentativa em temas claro e escuro, com teclado e toque.

## Technical Notes

Reutilizar a composição dos botões shadcn, os ícones do projeto e os estados assíncronos existentes. No cadastro de loja e nas ações por linha, identificar o botão ou a linha que disparou o pedido. Consultar as skills locais [shadcn](../../../../.agents/skills/shadcn/SKILL.md) e [emil-design-eng](../../../../.agents/skills/emil-design-eng/SKILL.md) na implementação.

## Dependencies

Nenhuma.
