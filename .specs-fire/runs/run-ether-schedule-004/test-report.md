---
run: run-ether-schedule-004
work_item: recorrencia
status: passed
---

# Testes da recorrência de eventos

| Verificação | Resultado |
| --- | --- |
| `npm test` e `npm run build` | Cinco testes e o build passaram. Foram exercitados data, frequência, horário e preços. |
| Postgres isolado | Passaram criação idempotente, geração semanal e quinzenal incluindo virada de ano, reposição, remarcação, preservação de UUIDs, imutabilidade do histórico, filtro de lojas e autorização de escrita por titularidade e conclusão do cadastro. |
| Chromium com API simulada | Passaram listagem global, filtro por loja, criação e edição de série, preço e remarcação. |
| Supabase remoto | As migrations foram aplicadas. O job está ativo e agendado no início de cada hora. A consulta confirmou que visitantes não podem chamar a listagem administrativa nem usuários autenticados escrever diretamente nas etapas. |

O fluxo autenticado foi exercitado no Postgres local e simulado no navegador. Nenhuma série real foi criada no projeto remoto para os testes.
