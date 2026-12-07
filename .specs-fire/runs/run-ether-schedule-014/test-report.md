---
run: run-ether-schedule-014
work_item: shimmer-de-paginas-e-componentes
intent: estados-de-carregamento
generated: 2026-12-07
status: passed
---

# Relatório de testes

- Os sete testes existentes de `npm test` e o build de produção passaram.
- Edge a 320 CSS px, em tema escuro e movimento reduzido. Validados os placeholders estáticos, ausência de transbordamento horizontal, home, perfil e carrosséis, paginação com falha e recuperação, estado vazio, abertura e fechamento do modal pelo teclado durante o carregamento e lista de inscritos com sucesso, falha e nova tentativa.
- Edge a 1440 CSS px, em tema claro com animação. Validados o carregamento do módulo do painel, a verificação de sessão, os diretórios, a paginação do calendário e a preservação da lista administrativa durante uma atualização que falhou.
- Com o download dos módulos interrompido, ambas as áreas exibiram erro no lugar dos placeholders. O painel pôde ser recuperado ao recarregar e o modal ainda pôde ser fechado com devolução de foco.
- A verificação de acessibilidade conferiu as regiões de status, os placeholders decorativos e o foco no navegador. Não houve teste com leitor de tela externo ou dispositivo físico.
