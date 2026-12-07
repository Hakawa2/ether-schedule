---
id: perfil-e-previa-da-loja
title: Prévia e personalização do perfil da loja
intent: experiencia-das-lojas
complexity: high
mode: validate
status: completed
depends_on: []
created: 2026-12-05
---

# Work Item: Prévia e personalização do perfil da loja

## Description

Permitir que a pessoa confira o perfil antes de publicar e personalize suas três cores no cadastro da loja.

## Acceptance Criteria

- [ ] O perfil exibe banner, logo e dados cadastrados da loja, incluindo horários e informações de contato quando disponíveis.
- [ ] O banner cobre a largura da faixa superior. O logo tem área quadrada e fica sobre a borda inferior do banner no celular e no desktop.
- [ ] No cadastro, uma prévia mostra os dados atuais do formulário, incluindo imagens selecionadas localmente e alterações ainda não salvas.
- [ ] O formulário permite definir as cores principal, secundária e do texto. A prévia reage às alterações e a página pública aplica a mesma paleta salva.
- [ ] A paleta se aplica ao perfil da loja. Campos vazios usam os valores padrão. Cores inválidas ou combinações sem contraste suficiente têm indicação clara antes de salvar.
- [ ] Visitantes veem apenas o perfil publicado. A prévia de rascunho permanece acessível à pessoa autorizada a editar a loja.

## Technical Notes

Compartilhar o componente de apresentação entre a prévia e a rota pública. Decidir no design o uso de cada cor, o comportamento de valores parciais e o layout de banner e logo em tamanhos diferentes de tela. Integrar os dados da loja à rota pública prevista em [inscrições](../../agenda-ether/work-items/inscricoes.md).

## Dependencies

- [Cadastro de lojas](../../agenda-ether/work-items/acesso.md).
