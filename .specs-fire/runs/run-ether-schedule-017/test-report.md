---
run: run-ether-schedule-017
work_item: agenda-publica-e-perfis
intent: refatoracao-visual-stitch
generated: 2026-12-07
status: passed
---

# Relatório de testes

- `npm test` passou com os sete testes existentes. `npm run build` e `git diff --check` passaram. O Vite mantém o aviso do tamanho do bundle principal.
- No Edge, a home e o perfil foram verificados em 320, 390 e 1440 CSS px nos temas claro e escuro. Conferidos as três artes, as âncoras, a largura de 1200 px, duas colunas de etapas, três colunas de lojas e a ausência de rolagem horizontal no documento.
- O filtro consultou a loja selecionada desde a primeira página. A troca rápida de loja descartou respostas atrasadas. Foram conferidos o preço retornado, a página de resultados vazia, a recuperação de erro e a preservação da última página já exibida em caso de falha de paginação.
- Os carrosséis de etapas e lojas responderam ao teclado e ao gesto horizontal simulado. O gesto vertical continuou rolando a página. A inscrição retornou o foco e atualizou os inscritos. No desktop, as coleções voltaram à grade.
- A prévia e o perfil exibiram capa, logo quadrado, dados, horários em 24 h e cores salvas. Os cenários verificaram que visitantes não veem a loja em rascunho e que a publicação passa a exibir o perfil. O histórico permaneceu disponível para consulta.
- Shimmer, tentativas após erro, conteúdo vazio e carregamento de módulos foram exercitados com respostas locais controladas. O toque foi emulado no navegador.
