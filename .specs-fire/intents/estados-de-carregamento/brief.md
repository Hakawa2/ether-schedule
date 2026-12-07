---
id: estados-de-carregamento
title: Estados de carregamento da Agenda Éther
status: completed
created: 2026-12-06
completed_at: 2026-12-07T03:15:35.678Z
---

# Intent: Estados de carregamento da Agenda Éther

## Goal

Padronizar o carregamento em toda a Agenda Éther. Páginas e componentes exibem skeletons com shimmer enquanto o conteúdo chega. Botões exibem um spinner no espaço do ícone enquanto a ação correspondente está em andamento. Botões sem ícone usam um espaço reservado ao lado do texto.

## Users

Visitantes da agenda e dos perfis de loja, participantes, representantes e administradores, em celular e desktop.

## Problem

As telas usam mensagens de espera diferentes, e alguns botões só mudam o texto ou ficam desabilitados. Isso dificulta identificar qual parte da interface está carregando e qual ação foi recebida.

## Success Criteria

- Todo carregamento de página ou de conteúdo em uma seção, lista, card ou modal usa um skeleton com shimmer que acompanha a estrutura e as dimensões do conteúdo esperado. Quando só uma parte carrega, a indicação fica naquela região.
- Toda ação assíncrona com espera visível mostra o spinner apenas no botão acionado. O espaço do ícone e as dimensões do botão permanecem estáveis. O texto continua identificando a ação, e a operação fica protegida contra envios duplicados.
- Ao concluir ou falhar, o indicador dá lugar ao resultado correspondente. Estados de erro e de lista vazia são distinguíveis do carregamento, e as tentativas permitidas voltam a ficar disponíveis.
- As regiões em carregamento comunicam seu estado a leitores de tela sem expor os elementos decorativos. Com preferência por movimento reduzido, skeletons e indicadores de botão têm uma alternativa estática com o mesmo significado.
- Verificar conexões lentas, sucesso, erro e repetição de uma ação nos temas claro e escuro, com teclado e em larguras de celular e desktop.

## Constraints

Reutilizar os componentes e tokens da base visual, respeitar a grade de 4 px e preservar foco visível e contraste. Aplicar a mudança à apresentação e ao feedback dos carregamentos existentes, mantendo as regras das operações.

## Notes

- Páginas e componentes identificados na leitura inicial do código incluem a agenda pública, lista de lojas e etapas, perfil da loja, diálogos de inscrições e inscritos, entrada e verificação de sessão no painel, calendários e listagens administrativas. Incluir no inventário de implementação os fallbacks de `Suspense` e os carregamentos condicionais que hoje aparecem sem indicador visual.
- Ações de botão identificadas incluem login, definição de senha, saída, inscrição e cancelamento, salvamento de perfil e rascunho, cadastro e remarcação de eventos, cadastro e exclusão de representantes e geração de códigos. Em formulários com múltiplos botões ou ações por linha, distinguir a ação acionada dos demais controles temporariamente indisponíveis.
