---
id: inscricoes
title: Home, páginas das lojas e inscrições
intent: agenda-ether
complexity: high
mode: validate
status: completed
depends_on:
  - recorrencia
created: 2026-12-05
run_id: run-ether-schedule-005
completed_at: 2026-12-06T03:01:35.170Z
---

# Work Item: Home, páginas das lojas e inscrições

## Description

Publicar as etapas e permitir que jogadores confirmem ou cancelem pelo site.

## Acceptance Criteria

- [ ] A Home lista etapas ativas e cards das três lojas. Cada página de loja inclui o histórico e bloqueia inscrições em etapas encerradas.
- [ ] A inscrição pede nick e e-mail, dispensa conta e aceita participantes acima da oitava posição.
- [ ] Para cancelar, o jogador seleciona o nick e informa o e-mail cadastrado.
- [ ] Somente os nicks ficam públicos. O banco restringe leitura de e-mails e alterações fora das operações autorizadas.

## Technical Notes

(none)

## Dependencies

- recorrencia
