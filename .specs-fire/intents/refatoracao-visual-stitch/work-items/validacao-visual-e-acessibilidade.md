---
id: validacao-visual-e-acessibilidade
title: Validar a refatoração visual e a acessibilidade
intent: refatoracao-visual-stitch
complexity: medium
mode: confirm
status: pending
depends_on: [agenda-publica-e-perfis, acesso-e-dialogos-de-inscricao, alinhar-tokens-obsidian-brasa, painel-e-gerenciamento-de-etapas, cadastros-de-lojas-e-representantes]
created: 2026-12-07
---

# Work Item: Validar a refatoração visual e a acessibilidade

## Description

Comparar o produto refatorado à referência e validar os fluxos públicos e administrativos em navegador, nos dois temas.

## Acceptance Criteria

- [ ] Registrar capturas comparáveis das rotas e dos diálogos representados no Stitch e das extensões de tema claro, mobile e perfil de loja.
- [ ] Validar contraste, teclado, foco, ordem de leitura, zoom de texto a 200%, reflow a 320 CSS px e movimento reduzido. Corrigir problemas identificados nos fluxos refatorados.
- [ ] Verificar login, ativação, inscrição, cancelamento, publicação, prévia, carrosséis, recorrência, remarcação e gestão de representantes. Cobrir vazio, erro, sucesso e rede lenta quando aplicáveis.
- [ ] Confirmar a alternância e a persistência do tema em navegação e recarga. Rodar testes e build e registrar o que foi verificado.

## Technical Notes

Comparar as telas de página a 1280 px com o canvas e validar as adaptações a 320 e 390 CSS px. Conferir a ancoragem de foco em diálogos, carrosséis e paginação. Usar dados de teste nos fluxos administrativos.

## Dependencies

- [Agenda pública e perfis](agenda-publica-e-perfis.md)
- [Acesso e diálogos de inscrição](acesso-e-dialogos-de-inscricao.md)
- [Fidelidade dos tokens ao Stitch](alinhar-tokens-obsidian-brasa.md)
- [Painel e gerenciamento de etapas](painel-e-gerenciamento-de-etapas.md)
- [Cadastros de lojas e representantes](cadastros-de-lojas-e-representantes.md)
