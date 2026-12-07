---
run: run-ether-schedule-013
work_item: spinner-em-acoes-de-botao
intent: estados-de-carregamento
generated: 2026-12-07
status: passed
---

# Relatório de testes

- `npm test` passou com os sete testes existentes. `npm run build` passou, com o aviso conhecido do Vite sobre o tamanho do bundle principal.
- No Edge, uma sessão móvel de 320 px, em tema escuro e com redução de movimento, verificou inscrição e cancelamento com toque, falha provocada, nova tentativa e spinner estático. Durante a espera, o rótulo e as dimensões do botão ficaram estáveis, e o clique repetido não disparou outro cadastro.
- No Edge desktop em tema claro, as respostas simuladas verificaram primeiro acesso, login por Enter, salvamento de rascunho, publicação por Enter, criação e remarcação de evento, geração de código por linha, cadastro e exclusão de representantes e cópia de código.
- Os testes de navegador verificaram `aria-busy`, o ícone decorativo, a animação normal, a opacidade e o isolamento entre os botões de publicação e rascunho e entre as linhas de representantes. A saída confirmou o retorno imediato ao login enquanto a revogação remota estava pendente, conforme o comportamento local do cliente Supabase.
