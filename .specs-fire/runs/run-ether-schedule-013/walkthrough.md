---
run: run-ether-schedule-013
work_item: spinner-em-acoes-de-botao
intent: estados-de-carregamento
generated: 2026-12-07
mode: confirm
---

# Spinner em ações de botão

## Resumo

Os botões de inscrição, acesso e administração mostram o spinner no espaço do ícone enquanto a operação está pendente. Botões de texto reservam a mesma largura para o indicador. O rótulo continua identificando a ação durante toda a operação.

## Decisões

| Escolha | Motivo |
| --- | --- |
| Ícone Lucide compartilhado em `src/components/ui/button-progress-icon.tsx` | Permite preservar o tamanho e a posição do ícone em todos os botões, inclusive com movimento reduzido. |
| `aria-busy` e desativação nativa | Expõe o estado do controle e preserva a proteção contra acionamentos repetidos. |
| Identificar o submitter da loja e o e-mail da linha de representante | O indicador aparece junto à ação que está em andamento, inclusive em envios por Enter. |

## Verificação

1. Com resposta lenta, acione inscrição ou login. Confira que o rótulo e as dimensões do botão permanecem estáveis e que um clique repetido não inicia outra operação.
2. Salve como rascunho e depois conclua o cadastro. Confira que o spinner aparece no botão usado em cada envio e desaparece ao receber o resultado.
3. Repita com movimento reduzido e confira o indicador estático. Force uma falha e confirme que a ação pode ser repetida.

Os cenários no Edge, os sete testes existentes e o build passaram. A saída local volta ao login assim que a sessão é removida. Nenhuma dependência foi adicionada. Consulte o [relatório de testes](test-report.md) e a [revisão](review-report.md).
