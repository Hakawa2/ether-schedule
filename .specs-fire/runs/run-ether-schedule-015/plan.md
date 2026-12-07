---
run: run-ether-schedule-015
work_item: base-obsidian-brasa-e-temas
intent: refatoracao-visual-stitch
mode: confirm
checkpoint: plan
---

# Plano da base Obsidian Brasa

## Abordagem

Aplicar carvão, âmbar e dourado do Stitch ao tema escuro. Derivar o claro com fundo pergaminho, superfícies marfim e âmbar mais profundo para texto e ações. Manter os tokens semânticos do Tailwind como ponto de integração dos componentes.

| Uso | Claro | Escuro |
| --- | --- | --- |
| Fundo e texto | `#F7F1E8` / `#2A211C` | `#141316` / `#E6E1E5` |
| Card | `#FFF9F0` | `#201F22` |
| Diálogo | `#FFFDF8` | `#2B292D` |
| Botão primário e texto | `#A64B00` / `#FFF9F0` | `#D97707` / `#141316` |
| Links | `#863A00` | `#FFB77D` |
| Foco | `#8F4000` | `#FFB77D` |

Servir Cinzel para títulos de destaque, Plus Jakarta Sans para a interface e JetBrains Mono para datas, preços e contagens. Usar 4 px nos botões e chips e 8 px nos cards, campos e diálogos. Manter a inicialização anterior à primeira pintura e a preferência do sistema. A personalização já salva das lojas precisa conservar seus pares legíveis quando aplicar os novos tokens por padrão.

## Verificação

Medir contraste de texto, controles e foco sobre superfícies renderizadas. Validar estados de botão, alertas, carrosséis, formulários, modais em portal, tema inicial, preferência persistida e movimento reduzido no navegador. Rodar testes e build.
