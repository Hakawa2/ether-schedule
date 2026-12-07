---
run: run-ether-schedule-015
work_item: base-obsidian-brasa-e-temas
intent: refatoracao-visual-stitch
generated: 2026-12-07
mode: confirm
---

# Base Obsidian Brasa e temas

## Resumo

O tema escuro usa carvão, âmbar e dourado do Stitch. O tema claro deriva a mesma identidade em pergaminho, marfim e âmbar profundo. A mesma base atende a agenda, os perfis, o painel e os modais.

## Decisões

| Escolha | Motivo |
| --- | --- |
| Cinzel nos títulos, Plus Jakarta Sans na interface e JetBrains Mono nos dados numéricos | Preserva os papéis tipográficos da referência e facilita a leitura de horários e valores. |
| Tokens de superfície, ação, erro, sucesso, aviso e foco | Permite que componentes compartilhados adaptem a aparência aos dois temas. |
| Raios de 4 px nos botões e chips e de 8 px nos cards, campos e diálogos | Adapta o raio de 6 px do Stitch à escala de 4 px adotada pelo produto. |
| Estrutura de tema preservada na primeira pintura | Respeita a preferência do sistema e as escolhas já salvas. |

## Como verificar

1. Abra a agenda e alterne o tema. Recarregue, navegue a uma loja e abra o painel para conferir a preferência persistida.
2. Abra um diálogo e percorra os controles com Tab. Confira a superfície, os campos, o foco visível e a devolução de foco ao fechar.
3. Repita em 320 CSS px e com movimento reduzido. Confira os indicadores estáticos durante operações de espera.
4. Abra uma loja personalizada e compare o perfil público com a prévia. A personalização segue os dados da loja e as cores padrão acompanham o novo tema.

As três famílias são servidas pelo próprio app por meio de Fontsource. Consulte o [relatório de testes](test-report.md) para as medições de contraste e a [revisão](review-report.md) para as decisões da implementação.
