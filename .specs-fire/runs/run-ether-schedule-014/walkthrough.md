---
run: run-ether-schedule-014
work_item: shimmer-de-paginas-e-componentes
intent: estados-de-carregamento
generated: 2026-12-07
mode: confirm
---

# Shimmer em páginas e componentes

## Resumo

A Agenda Éther exibe skeletons durante o carregamento dos perfis, cards, listas, modais e telas do painel. O shimmer acompanha os temas existentes e cede lugar a formas estáticas para quem prefere movimento reduzido.

## Decisões

| Escolha | Motivo |
| --- | --- |
| Base única de skeleton e anúncios por região | Placeholders seguem o tema e as dimensões do conteúdo, com uma mensagem acessível por região. |
| Abrir o modal antes de carregar seu conteúdo | Título, controle de fechar e navegação por teclado ficam disponíveis enquanto o módulo chega. |
| Usar um indicador discreto quando já existem dados utilizáveis | Uma atualização pode ocorrer mantendo a lista atual disponível. |
| Recuperar falhas de carregamento de código dentro da área afetada | Um download interrompido dá lugar a uma mensagem com ação de recarregar. |

## Como verificar

1. Com a rede lenta, abra a home e um perfil. Verifique os espaços do banner, logo, carrosséis e cards enquanto os dados chegam.
2. Pagine a lista de etapas e confirme que os controles continuam no lugar. Abra os inscritos e feche o modal antes de terminar o carregamento. Confira o retorno do foco ao botão.
3. No painel, acompanhe a verificação de sessão e o carregamento de eventos, lojas e representantes. Em uma atualização de representantes, a lista já disponível deve continuar visível.
4. Emule movimento reduzido e confirme que os placeholders ficam estáticos. Simule uma falha de rede e confira a mensagem e a recuperação.

O [relatório de testes](test-report.md) registra a validação no Edge, os sete testes existentes e o build. A [revisão](review-report.md) registra o impacto no bundle. Nenhuma dependência foi adicionada.
