---
id: cadastros-de-lojas-e-representantes
title: Refatorar cadastros de lojas e representantes
intent: refatoracao-visual-stitch
complexity: medium
mode: confirm
status: pending
depends_on: [painel-e-gerenciamento-de-etapas, agenda-publica-e-perfis]
created: 2026-12-07
---

# Work Item: Refatorar cadastros de lojas e representantes

## Description

Aplicar as telas Cadastro de Lojas e Cadastro de Representantes às áreas correspondentes do painel, usando o perfil compartilhado para a prévia.

## Acceptance Criteria

- [ ] O formulário de loja organiza identidade, contatos, horários de 24 horas, arquivos e prévia ao vivo. Rascunho, publicação e cópia de horários continuam disponíveis.
- [ ] O diretório de representantes mantém cadastro, geração e cópia de código, estados de acesso e confirmação de exclusão com o novo layout.
- [ ] Campos e controles funcionam com teclado e toque. Erros são associados aos campos e os indicadores de espera aparecem na área ou no botão correspondente.
- [ ] Os formulários e listas mantêm a legibilidade em tela estreita, com nomes longos, dados ausentes e conteúdo volumoso nos dois temas.

## Technical Notes

Usar os cadastros do [mapa do Stitch](../brief.md#notes). Compor os campos e ações sobre os contratos atuais de cadastro, autorização e publicação.

## Dependencies

- [Estrutura do painel](painel-e-gerenciamento-de-etapas.md)
- [Agenda pública e perfis](agenda-publica-e-perfis.md)
