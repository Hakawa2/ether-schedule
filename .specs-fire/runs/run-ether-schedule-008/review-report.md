# Code Review Report

**Run** run-ether-schedule-008  
**Intent** layout-agenda-ether  
**Reviewed** 2026-12-06

| Antes | Depois | Motivo |
| --- | --- | --- |
| Diretório sempre depois da lista da semana | Lojas em coluna lateral quando há espaço e atalho na apresentação | A agenda fica em primeiro plano e o acesso às lojas continua direto no celular. |
| Lista some durante a paginação | Última página visível até a próxima resposta | Atrasos e falhas preservam a leitura. Ao concluir a navegação por teclado, o foco vai ao título da seção quando ainda está na paginação. |
| Cabeçalho só cria o espaço do logo depois de carregar os dados | Slot fixo com ícone durante carregamento, ausência ou erro | A imagem não altera as dimensões do cabeçalho quando chega. |
| Título longo esticava a linha junto com o card vizinho | Cards com alturas independentes no grid | A ação no card vizinho fica na mesma posição quando outro título precisa de mais linhas. |

Revisados `src/app.tsx`, `src/agenda/store-profile-header.tsx`, `src/agenda/event-list.tsx` e `src/index.css`. As consultas públicas, a janela semanal e os fluxos de inscrição e histórico foram conferidos no [relatório de testes](test-report.md).
