---
id: alinhar-tokens-obsidian-brasa
title: Alinhar os tokens Obsidian Brasa e as superfícies da home ao Stitch
intent: refatoracao-visual-stitch
complexity: medium
mode: confirm
status: pending
depends_on: [base-obsidian-brasa-e-temas, agenda-publica-e-perfis, acesso-e-dialogos-de-inscricao]
created: 2026-12-07
---

# Work Item: Alinhar os tokens Obsidian Brasa e as superfícies da home ao Stitch

## Description

Corrigir a aplicação dos tokens do Design System atual do Stitch na Agenda Éther. A home é o primeiro ponto de conferência visual. Aplicar `Surface #141316` ao fundo do bloco de cards indicado, e usar os papéis de cor do manifesto para as superfícies internas, títulos, controles e estados.

## Acceptance Criteria

- [ ] O fundo do bloco de cards da home resolve a `Surface #141316` no tema escuro. Verificar o contêiner e os cards individualmente no navegador. Reservar `#201F22` a `Surface Container` conforme o componente da referência e explicitar as camadas restantes no código, inclusive no hero, no catálogo, nos cards de etapa e nas lojas.
- [ ] Os tokens escuros e seus pares de texto correspondem à tabela de cores verificada. Botões e links distinguem `Primary` de `Primary Container`. Bordas, foco, estados de erro, sucesso e aviso e sobreposições usam o papel apropriado.
- [ ] As três famílias já instaladas aplicam os estilos tipográficos completos, com tamanho, altura de linha, peso e espaçamento entre letras. Na home, o título de etapa usa `Title LG`, os títulos de seção usam `Headline LG` e o hero usa `Display LG` e `Display LG Mobile` nos pontos de quebra correspondentes.
- [ ] A base e a home usam a escala do Stitch para calhas, espaçamentos de seção, margens e preenchimentos. Aplicar raios de 4 px em botões e chips, 6 px em cards e campos e 8 px em diálogos, preservando divisórias de 1 px.
- [ ] Os mesmos papéis existem no tema claro, com suas cores próprias e contraste validado. Diferenças decorrentes da ausência de uma paleta clara no Stitch ficam registradas com os pares de contraste utilizados.
- [ ] Conferir estilos computados e capturas a 320, 390 e 1280 CSS px, em ambos os temas. Cobrir home, componentes compartilhados, perfil, acesso, diálogos, shimmer e spinner. Validar foco, leitura e contraste em estados padrão e interativos, além de executar build e testes.

## Technical Notes

Escopo da correção e mapeamento de tokens aprovados em 2026-12-07.

Fonte consultada é o [projeto Agenda Éther Hub](https://stitch.google.com/projects/13416881500126186517), sistema `assets/canvas_node_node_165965224961029669` e exportação da Home `node_18188041490258471355`. Para cores, usar os papéis de `tokens.colors` e o `designMd`. O resumo `tokens.surface` usa o campo `surface` com valor de container. A correspondência do nome canônico **Surface** está no manifesto e na definição exportada da página.

### Divergências verificadas no Edge

| Local | Hoje | Referência ou correção |
| --- | --- | --- |
| Fundo da área de etapas | Transparente sobre a página `#141316` | Expor o papel `Surface #141316` explicitamente para o bloco público. |
| Faixas da home e cards de etapa | `bg-card` resolve a `#201F22` no hero, na faixa de lojas e nos cards de etapa | O HTML do Stitch distingue hero/faixa de lojas `Surface Container Lowest` e card de etapa `Surface Container Low`. Aplicar `Surface #141316` no fundo do bloco citado e mapear as superfícies internas conforme o papel. |
| Card individual de loja | `bg-background` resolve a `#141316` | O card de loja da referência usa `Surface Container`. Conferir a separação entre faixa, grade e superfície do card. |
| Título do hero desktop | Cinzel, 44 px, linha de 50,16 px e tracking normal | `Display LG` de 44/50 px, peso 700 e tracking de 0,5 px. |
| Título de seção desktop | Cinzel 24/32 px | `Headline LG` de 28/34 px e tracking de 0,25 px. |
| Título de card de etapa | Cinzel 20/28 px | `Title LG`, Plus Jakarta Sans 18/24 px e peso 600 no canvas da home. |
| Formas | Cards e campos com raio de 8 px | Raio de 6 px nessas superfícies, 8 px nos modais. |
| Espaçamento do hero | Padding vertical de 32 px no celular e 48 px no desktop | A composição exportada usa 40 e 56 px. Conferir a grade de 1200 px com 12 colunas, margem móvel de 16 px e calha/margem desktop de 24 px. |

### Papéis de cor no tema escuro

| Papel | Fundo ou cor | Texto associado |
| --- | --- | --- |
| Background e Surface | `#141316` | `#E6E1E5` |
| Surface Container Lowest | `#0F0E11` | — |
| Surface Container Low | `#1C1B1E` | — |
| Surface Container | `#201F22` | — |
| Surface Container High | `#2B292D` | — |
| Surface Container Highest | `#363437` | — |
| On Surface Variant | `#DBC2B0` | — |
| Primary | `#FFB77D` | `#4D2600` |
| Primary Container | `#D97707` | `#141316` |
| Secondary | `#EDBF70` | `#422C00` |
| Secondary Container | `#3D2D21` | `#EDBF70` |
| Tertiary | `#E5B869` | `#271900` |
| Error | `#FFB4AB` | `#690005` |
| Error Container | `#93000A` | `#FFDAD6` |
| Success | `#6EE7B7` | `#022C22` |
| Success Container | `#064E3B` | `#A7F3D0` |
| Warning | `#FCD34D` | `#451A03` |
| Outline, Outline Variant e Scrim | `#A38C7C`, `#554336` e `#000000` | — |

A base dark atual usa `#D97707` em `--primary`, deixa `#FFB77D` em `--link`, usa `#402425` no fundo de erro e já combina corretamente `#064E3B` e `#A7F3D0` no estado de sucesso. Expor papéis nomeados e revisar os aliases do shadcn junto aos consumidores evita trocar o significado dos tokens ao atualizar os hexadecimais. O foco e as bordas de controle precisam de contraste visível nos dois temas.

### Estilos de texto e escala

| Tokens | Família | Tamanho / linha | Peso e tracking |
| --- | --- | --- | --- |
| Display LG / Display LG Mobile | Cinzel | 44/50 e 30/36 px | 700, 0,5 e 0,25 px |
| Headline LG / Headline MD | Cinzel | 28/34 e 22/28 px | 600, 0,25 e 0,15 px |
| Title LG / Title MD | Plus Jakarta Sans | 18/24 e 16/22 px | 600, 0 px |
| Body LG / Body MD | Plus Jakarta Sans | 16/24 e 14/20 px | 400, 0 px |
| Label LG / Label SM | Plus Jakarta Sans | 14/20 e 12/16 px | 600, 0,1 e 0,25 px |
| Mono MD / Mono SM | JetBrains Mono | 14/20 e 12/16 px | 500, 0 px |

Calhas `gutter-xs` a `gutter-xl` de 4, 8, 16, 24 e 32 px, `section` de 48 px e `page-margin` desktop de 24 px. Usar 16 a 24 px de preenchimento interno nos cards, conforme a composição. Começar por `src/index.css`, `src/app.tsx`, `src/agenda/public-hero.tsx`, `src/agenda/event-list.tsx`, `src/agenda/public-skeletons.tsx` e os componentes compartilhados em `src/components/ui`.

## Dependencies

- [Base visual e temas](base-obsidian-brasa-e-temas.md)
- [Agenda pública e perfis de loja](agenda-publica-e-perfis.md)
- [Acesso e diálogos de inscrição](acesso-e-dialogos-de-inscricao.md)
