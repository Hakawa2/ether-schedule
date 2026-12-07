# Code Review Report

**Run** run-ether-schedule-009  
**Intent** layout-agenda-ether  
**Reviewed** 2026-12-06

| Antes | Depois | Motivo |
| --- | --- | --- |
| Cards empilhados em telas estreitas | Carousel oficial do shadcn/ui com Embla abaixo de 64 rem | Permite consultar lojas e etapas com navegação horizontal por gesto ou controle. |
| Apenas paginação das etapas | Navegação entre cards e paginação do servidor com controles distintos | Mover entre cards reutiliza os dados da página. A resposta de uma nova página reinicia a posição. |
| Os controles de todos os cards estavam na sequência de Tab | Apenas o card visível recebe foco no modo carrossel | Previne foco em links ou botões fora do recorte. |
| O comportamento padrão do Carousel captura setas de toda a subárvore React | Setas tratadas apenas no grupo e nos botões do carrossel | Campos e diálogos por portal mantêm sua navegação por teclado. |

O Carousel foi instalado pelo registro do shadcn e integrado ao Button existente. Os testes e o build passaram. A nova dependência fez o bundle principal ultrapassar o limite de aviso do Vite.
