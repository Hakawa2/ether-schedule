---
run: run-ether-schedule-002
work_item: primeiro-acesso-por-codigo
status: passed
---

# Testes do primeiro acesso por código

| Verificação | Resultado |
| --- | --- |
| `npm test` | Quatro testes passaram, incluindo a validação do e-mail, código e senha na mesma submissão. |
| `npm run build` | TypeScript e build passaram. |
| Postgres local com transações representativas do Auth | Passaram a emissão, reemissão, expiração, limites por cadastro e origem, reserva concorrente, rejeição de reserva inválida, consumo do código, preservação de senha existente e ativação de cadastro legado. |
| Chromium com API simulada | Passaram cadastro, exibição do código, reemissão, envio dos três campos, código inválido, ativação, repetição de código usado e retorno ao login. |
| Supabase remoto | A migration e a função foram publicadas. A função rejeitou uma emissão sem sessão e uma tentativa de ativação fictícia com código inválido. |

A ativação bem-sucedida foi exercitada em teste local e simulado. Nenhum representante foi cadastrado no projeto remoto durante a validação.
