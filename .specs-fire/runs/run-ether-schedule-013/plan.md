---
run: run-ether-schedule-013
work_item: spinner-em-acoes-de-botao
intent: estados-de-carregamento
mode: confirm
checkpoint: plan
---

# Plano de implementação do spinner em ações de botão

## Abordagem

Compor o indicador com o botão shadcn existente. O spinner e o ícone habitual ocupam a mesma posição. Nos botões de texto, reservar o espaço em repouso para preservar as dimensões durante a espera. Manter o rótulo, comunicar o estado pendente e respeitar a preferência por movimento reduzido.

## Arquivos

| Local | Mudança |
| --- | --- |
| `src/components/ui` | Indicador compartilhado para ícone, espaço reservado e estado pendente. |
| `src/admin` | Integrar aos estados existentes de login, saída, cadastro, eventos e representantes. Identificar o submitter no formulário de loja. |
| `src/agenda/participants-content.tsx` | Integrar às ações de inscrição e cancelamento. |

## Verificação

Rodar os testes e o build. No navegador, simular espera e falha para verificar estabilidade das dimensões, envio por teclado, ação por linha, proteção contra duplicação, tema escuro e movimento reduzido. O item de shimmer continua como uma execução independente.
