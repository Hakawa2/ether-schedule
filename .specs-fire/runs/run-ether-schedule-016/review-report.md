# Revisão de código

**Run** `run-ether-schedule-016`

| Antes | Depois | Motivo |
| --- | --- | --- |
| O acesso usava uma coluna de marca e uma coluna de formulário. | Uma coluna central reúne o título e o formulário. O cabeçalho mantém o tema e o retorno à agenda. | Aproxima o produto das telas do Stitch e reduz a altura necessária no celular. |
| Os formulários de acesso não tinham controle de visibilidade da senha. | O botão permite conferir ou ocultar o valor digitado. | A pessoa pode revisar o campo antes de enviar sem perder o que digitou. |
| A consulta e o cancelamento trocavam de conteúdo por um botão no corpo. | Abas Radix indicam o painel atual e podem ser acionadas por teclado. | Preserva a separação da inscrição e deixa a navegação entre lista e cancelamento explícita. |
| O carregamento do acesso podia ultrapassar a largura no teste com texto ampliado. | As colunas do skeleton aceitam encolher junto com a tela. | Mantém reflow a 320 CSS px durante a verificação de sessão. |

As operações existentes de acesso e inscrição foram preservadas. O módulo lazy dos diálogos passou de aproximadamente 5 para 22 kB minificados com a composição de abas e telas. Nenhuma dependência foi adicionada. O aviso de tamanho do bundle principal já existia.
