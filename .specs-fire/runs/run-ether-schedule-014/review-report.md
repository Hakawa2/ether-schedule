# Revisão de código

**Run** `run-ether-schedule-014`

| Antes | Depois | Motivo |
| --- | --- | --- |
| Texto de espera ou espaço vazio | Placeholders próprios para cada região, com cores semânticas | A interface antecipa a estrutura do conteúdo. |
| O diálogo inteiro carregava fora de sua área visual | Estrutura do diálogo disponível de imediato e conteúdo interno carregado sob demanda | Título, foco e fechamento ficam disponíveis desde a abertura. |
| A atualização do calendário descartava os dados durante a espera | Dados da página atual são mantidos em uma atualização da mesma seleção | Preserva o contexto e limita o indicador à área que está atualizando. |
| Um erro ao importar um módulo desmontava a tela | Mensagem local com ação de recarregar | Permite recuperação e preserva a navegação ao redor. |

A animação modifica apenas `transform`, sem atualização por quadro no React. As formas são decorativas e ficam estáticas com movimento reduzido. A estrutura síncrona do diálogo trouxe o Radix Dialog para o carregamento inicial. O build principal passou de cerca de 531 para 576 kB minificados, com o aviso de tamanho já existente no Vite.
