---
id: inscricoes-e-acesso
title: Inscrições e acesso
intent: layout-agenda-ether
complexity: medium
mode: confirm
status: completed
depends_on:
  - base-visual-e-temas
created: 2026-12-06
run_id: run-ether-schedule-006
completed_at: 2026-12-06T23:11:27.478Z
---

# Work Item: Inscrições e acesso

## Description

Aplicar o layout aos fluxos de inscrição, cancelamento, consulta de participantes, login e primeiro acesso. Separar o formulário da lista de confirmados para que ele abra pronto para uso no celular, mesmo em etapas com muitos inscritos.

## Acceptance Criteria

- [ ] Nos cards públicos, **Inscrever-se** fica disponível enquanto a etapa aceita inscrições. O botão ghost **Inscritos** aparece mesmo com zero confirmados e continua disponível no histórico.
- [ ] **Inscrever-se** abre um modal com o contexto da etapa, os campos **Nick** e **E-mail** e o botão **Confirmar inscrição**. Os campos aparecem de imediato, sem depender da consulta à lista.
- [ ] **Inscritos** abre a lista completa de nicks confirmados. O modal mostra estados de carregamento, lista vazia e erro com opção de tentar novamente. Com mais de 15 inscritos, a lista pode rolar no celular e o controle de fechar permanece alcançável.
- [ ] Após a confirmação, o modal mostra **Inscrição confirmada**, passa para a lista e busca os dados atualizados da etapa. O card também atualiza sua contagem quando ela for exibida. Se a consulta falhar, manter o sucesso visível e oferecer nova tentativa apenas para carregar a lista.
- [ ] O cancelamento continua acessível em **Inscritos** enquanto a etapa estiver aberta. Usa o nick selecionado e o e-mail da inscrição. Após cancelar, a lista e a contagem são atualizadas. O histórico e a consulta no painel continuam em modo de leitura.
- [ ] O diálogo pode ser operado por teclado, tem título acessível e devolve o foco ao controle apropriado ao fechar. Em tela curta ou com teclado virtual aberto, o conteúdo rola e as ações ficam alcançáveis.
- [ ] Campos têm rótulos visíveis. As mensagens de erro identificam o campo e ficam associadas a ele. Erro, carregamento e sucesso têm texto legível nos dois temas.
- [ ] Login, primeiro acesso por código e estados de acesso pendente ou negado funcionam com ampliação de texto e sem rolagem horizontal da página em 320 CSS px.

## Technical Notes

Reusar os diálogos Radix, os formulários e o tratamento de estado existentes. Dar ao diálogo um modo inicial conforme o botão acionado e carregar os participantes ao entrar no modo de lista. A consulta atual retorna todos os nicks confirmados da etapa e pode ser reutilizada. Manter os contratos e a validação atuais de nick, e-mail, senha e código. Verificar também falha de envio, etapa encerrada durante a inscrição e retorno de foco ao botão que abriu o diálogo.

Na [validação do refator](validacao-em-navegador.md), usar [emil-design-eng](../../../../.agents/skills/emil-design-eng/SKILL.md) e [mobile-native](../../../../.agents/skills/mobile-native/SKILL.md) para revisar abertura, fechamento, foco, rolagem interna e teclado virtual. Se a troca entre formulário, confirmação e lista usar movimento, revisar a transição com [choreograph](../../../../.agents/skills/choreograph/SKILL.md), mantendo a confirmação e o foco imediatos.

## Dependencies

- [Base visual e temas](base-visual-e-temas.md).
