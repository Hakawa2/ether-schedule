---
run: run-ether-schedule-016
work_item: acesso-e-dialogos-de-inscricao
intent: refatoracao-visual-stitch
generated: 2026-12-07
status: passed
---

# Relatório de testes

- `npm test` passou com sete testes. `npm run build` e `git diff --check` passaram.
- No Edge a 320 CSS px, em ambos os temas, os cenários verificaram login, exibição e ocultação de senha, primeiro acesso, foco no título ao mudar de formulário, verificação de sessão e acesso negado. O layout passou com texto a 200%.
- A inscrição abriu com dois campos. A lista rolável exibiu 21 confirmados, e o botão de fechar permaneceu acessível em uma janela de 260 CSS px de altura. As abas responderam às setas e ao Enter. O cancelamento atualizou a lista. O histórico e a lista administrativa permaneceram disponíveis apenas para consulta.
- A simulação de rede conferiu tentativas após erro, mensagens de estado, proteção contra envios repetidos e o spinner estático com movimento reduzido. O controle de troca de aba ficou indisponível durante o envio do cancelamento. A abertura com módulo lento ou indisponível preservou o cabeçalho e a recuperação.
- No Edge desktop, o fluxo de acesso preservou teclado e estado pendente. A validação móvel usou emulação de toque e de altura de janela.

| Mensagem | Claro | Escuro |
| --- | --- | --- |
| Erro | 7,09:1 | 8,26:1 |
| Carregamento | 15,50:1 | 11,16:1 |
| Sucesso | 6,46:1 | 7,58:1 |
