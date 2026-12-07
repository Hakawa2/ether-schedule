---
run: run-ether-schedule-017
work_item: agenda-publica-e-perfis
intent: refatoracao-visual-stitch
generated: 2026-12-07
mode: confirm
---

# Agenda pública e perfis de loja

## Resumo

A home coloca o Circuito Aberto de Éther e as três cartas do Stitch em destaque. As etapas e as lojas têm seções separadas. No desktop, elas usam grades próprias. Em telas estreitas, os carrosséis continuam disponíveis. Cada loja tem uma página com capa, logo, informações e agenda, incluindo o histórico.

## Decisões

| Escolha | Motivo |
| --- | --- |
| Artes originais do Stitch em três JPEG locais | Preserva o leque de cartas da referência na composição pública. |
| Filtro por loja na consulta existente | Começa pela primeira página e mantém a paginação restrita à loja selecionada. |
| Composição responsiva pelo contêiner do perfil | A mesma estrutura acomoda a página pública e a prévia mais estreita no painel. |
| Exibição da agenda e de lojas publicadas com os contratos atuais | Preserva personalização, inscrição, contagem real e histórico. |

## Como verificar

1. Abra a home, siga **Ver etapas**, escolha uma loja e confira os eventos daquela seleção. Use **Todas as lojas** para voltar à agenda completa.
2. Use **Ver lojas** para chegar à seção de lojas. Em celular, percorra ambos os carrosséis por toque. Com teclado, use as setas ou os botões de navegação.
3. Abra uma loja publicada e compare capa, logo, contatos, horários e cores com a prévia no painel. Confira as próximas etapas e o histórico.
4. Em ambos os temas, simule uma conexão lenta e confira o shimmer. Faça uma consulta falhar e confirme o botão de nova tentativa.

Consulte o [relatório de testes](test-report.md) e a [revisão](review-report.md) para ver os casos verificados.
