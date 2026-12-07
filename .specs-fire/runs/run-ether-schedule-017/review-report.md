# Revisão de código

**Run** `run-ether-schedule-017`

| Antes | Depois | Motivo |
| --- | --- | --- |
| A introdução era um card e as lojas ficavam numa coluna lateral. | A home usa o leque do Stitch e seções completas para etapas e lojas. | Aproxima a hierarquia da referência e oferece atalhos para cada seção. |
| Toda a agenda pública abria sem filtro. | O filtro usa as lojas publicadas e o parâmetro existente de `public_event_page`. | Aplica o filtro ao conjunto de etapas antes de paginar. |
| A distribuição do perfil dependia dos pontos de quebra da janela. | O mesmo perfil reage à largura do próprio componente. | A página pública e a prévia compartilham a composição dentro de suas áreas disponíveis. |
| As artes vinham incorporadas ao HTML do protótipo. | Três imagens locais totalizam cerca de 274 kB. | Mantém o desenho autorizado do Stitch e evita incluir as imagens dentro do JavaScript. |

A revisão confirmou o descarte de consultas obsoletas, a manutenção dos contratos públicos e do fluxo de publicação e a continuidade da navegação nos carrosséis. Os nomes e preços vêm da agenda real. A contagem exibida é a de inscritos retornada pelo produto.
