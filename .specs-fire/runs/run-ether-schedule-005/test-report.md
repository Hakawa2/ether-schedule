---
run: run-ether-schedule-005
work_item: inscricoes
status: passed
---

# Testes das inscrições públicas

| Verificação | Resultado |
| --- | --- |
| `npm test` e `npm run build` | Seis testes e o build passaram. O schema de inscrição validou nick e normalização do e-mail. |
| Postgres isolado | Passaram listagem pública e histórico, restrição de lojas rascunho, doze inscrições anônimas, unicidade de nick, privacidade do e-mail, cancelamento com e-mail correto, bloqueio após erros repetidos, preservação das inscrições na remarcação e bloqueio após o início. O teste de recorrência também passou. |
| Chromium com API simulada | Passaram a navegação da home para a loja, a nona inscrição, cancelamento após rejeitar e-mail incorreto, histórico sem formulário e foco devolvido ao botão ao fechar o modal. |
| Supabase remoto | Migration aplicada. A agenda respondeu com a chave pública e uma inscrição fictícia em etapa inexistente retornou bloqueio. O banco confirmou a leitura pública dos nicks e a ausência de leitura direta da tabela por visitantes ou usuários autenticados. |

A criação e o cancelamento positivos foram exercitados com dados fictícios nos testes locais. Nenhuma inscrição real foi criada no projeto remoto.

## Ajuste da agenda semanal e participantes

- O Postgres isolado confirmou inclusão de sábado à noite, exclusão de domingo à meia-noite da semana seguinte, preservação do histórico e retorno da contagem por etapa.
- O Chromium confirmou a ação **Ver participantes**, a atualização da contagem após inscrição e cancelamento e a leitura dos nicks no painel sem formulário de inscrição.
- O build e os seis testes passaram. A migration semanal foi aplicada ao Supabase e a página remota retornou somente etapas dentro do limite da semana, com a contagem pública.
