# Revisão de código

**Run** `run-ether-schedule-013`

| Antes | Depois | Motivo |
| --- | --- | --- |
| A operação trocava o texto do botão ou só o desabilitava. | Um ícone de progresso ocupa o espaço previsto, com rótulo estável e `aria-busy`. | Identifica a ação pendente e evita mudança de tamanho. |
| O formulário de loja tinha um estado comum de envio. | O botão que originou o envio recebe o indicador, e o estado comum continua protegendo os dois envios. | Mostra se a pessoa está salvando o rascunho ou concluindo o cadastro. |
| A geração de código já identificava a linha por e-mail. | Somente a linha que disparou a operação recebe o spinner. | Mantém a associação entre a espera e o representante. |
| A cópia já comunicava sucesso ou falha. | A cópia também indica espera até o resultado do clipboard. | A interface informa que recebeu a ação mesmo quando a cópia demora. |

A revisão confirmou que a desativação nativa dos botões e as mensagens de erro foram preservadas. A animação respeita `prefers-reduced-motion` e o ícone mantém contraste durante o envio. As esperas de consulta continuam ligadas ao conteúdo e pertencem ao item de shimmer.
