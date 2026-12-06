---
id: excluir-representante
title: Exclusão de representante pelo superusuário
intent: gestao-de-representantes
complexity: high
mode: validate
status: completed
depends_on:
  - primeiro-acesso-por-codigo
created: 2026-12-05
run_id: run-ether-schedule-003
completed_at: 2026-12-06T02:42:54.190Z
---

# Work Item: Exclusão de representante pelo superusuário

## Description

Adicionar à lista de representantes uma ação de exclusão para cadastros pendentes e contas ativas. O superusuário confirma a exclusão do cadastro e o acesso associado é revogado.

## Acceptance Criteria

- [ ] Na lista de representantes, o `master` pode iniciar a exclusão de um cadastro pendente ou ativo. A confirmação identifica a pessoa e informa o efeito sobre o acesso e a loja vinculada.
- [ ] Após a confirmação, o representante sai da lista e perde acesso ao painel e às operações da API. Sessões anteriores perdem a autorização assim que o perfil é revogado. Códigos de primeiro acesso pendentes deixam de funcionar.
- [ ] Lojas vinculadas ficam sem representante. O catálogo continua mostrando as lojas já publicadas, com os mesmos identificadores, imagens, eventos e histórico.
- [ ] O servidor valida a sessão, o papel `master` do solicitante e o papel `representatives` da conta-alvo. O fluxo também pode excluir um cadastro pendente que ainda não tenha conta no Auth.
- [ ] Se a operação falhar parcialmente, o painel informa a situação e permite nova tentativa. Repetir a exclusão mantém o acesso revogado e preserva os dados das lojas.

## Technical Notes

Revogar o perfil e a credencial de primeiro acesso antes de concluir a remoção da conta no Supabase Auth. Integrar o fluxo com a autorização no banco para que tokens emitidos anteriormente percam acesso a dados administrativos e escritas. O fluxo de exclusão deve tratar apenas a pessoa cadastrada, inclusive quando houver gravações em andamento do primeiro acesso.

## Dependencies

- [Primeiro acesso por código](primeiro-acesso-por-codigo.md), para invalidar credenciais pendentes durante a exclusão.
