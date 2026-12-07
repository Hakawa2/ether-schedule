---
run: run-ether-schedule-016
work_item: acesso-e-dialogos-de-inscricao
intent: refatoracao-visual-stitch
generated: 2026-12-07
mode: confirm
---

# Acesso e diálogos de inscrição

## Resumo

Login e primeiro acesso usam a coluna central da referência e compartilham o cabeçalho, a navegação e os tokens da Agenda Éther. A inscrição abre em um formulário próprio. Em **Inscritos**, a lista numerada e a opção **Cancelar vaga** ocupam painéis distintos quando a etapa permite cancelamento.

## Decisões

| Escolha | Motivo |
| --- | --- |
| Ícones e controle de visibilidade no campo de senha | Mantém a leitura do rótulo e permite revisar a senha sem reenviar o formulário. |
| Cabeçalho fixo, área de conteúdo rolável e dois campos na inscrição | Mantém o fechamento à mão e o formulário independente do tamanho da lista. |
| Abas Radix com ativação manual | Setas movem o foco. Enter ou Espaço escolhem a aba e a operação pendente conserva o painel enquanto envia. |
| Carregamento do conteúdo sob demanda | O diálogo abre com contexto e fechamento disponíveis enquanto o formulário ou a lista são carregados. |

## Como verificar

1. Em `/admin`, confira a visibilidade da senha, navegue ao primeiro acesso e volte pelo controle do formulário. Verifique o foco no título e o retorno à agenda.
2. Em uma etapa aberta, acione **Inscrever-se** e confira o formulário de dois campos. Depois abra **Inscritos**, percorra a lista longa, acione **Cancelar vaga** pelo teclado e confira a nova contagem.
3. Reduza a altura da janela, feche o diálogo e verifique se o foco retorna ao controle que o abriu. Em temas claro e escuro, repita com movimento reduzido e uma resposta lenta.

Os sete testes existentes, o build e as verificações no Edge passaram. Consulte o [relatório de testes](test-report.md) e a [revisão](review-report.md).
