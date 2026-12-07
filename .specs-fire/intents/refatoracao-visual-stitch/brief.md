---
id: refatoracao-visual-stitch
title: Refatoração visual da Agenda Éther a partir do Stitch
status: in_progress
created: 2026-12-07
---

# Intent: Refatoração visual da Agenda Éther a partir do Stitch

## Goal

Aplicar a direção visual do [projeto da Agenda Éther no Stitch](https://stitch.google.com/projects/13416881500126186517) a toda a interface. Traduzir a composição, a hierarquia, a tipografia, as superfícies e os estados dos componentes em um sistema visual compartilhado pelos temas claro e escuro.

## Users

Visitantes da agenda e das lojas, participantes de eventos, representantes e administradores, incluindo pessoas com baixa visão e quem usa teclado ou tecnologia assistiva.

## Problem

A Agenda Éther já tem uma base visual, temas e componentes distribuídos por fluxos públicos e administrativos. Para adotar a nova referência em todo o produto, é preciso identificar quais telas e variantes estão no Stitch e estender a mesma linguagem às áreas que o projeto não representar.

## Success Criteria

- Mapear as telas e variantes do Stitch às rotas e aos estados da Agenda Éther. Registrar a correspondência e as decisões para telas, tamanhos ou temas ausentes da referência.
- Aplicar a direção visual na home, na agenda de etapas, nos carrosséis, nas páginas e na prévia de loja, nos fluxos de inscrição e inscritos, no login e primeiro acesso, e no painel de lojas, representantes e eventos. Incluir navegação, formulários, diálogos e estados de carregamento, vazio, erro e sucesso.
- Definir tokens semânticos de cor, tipografia, espaçamento, borda, raio e elevação. Os temas claro e escuro compartilham a mesma hierarquia e trocam fundo, superfícies, texto, ações e estados pelos tokens de cada tema. Se o Stitch trouxer um único tema, derivar o outro a partir do mesmo sistema e validar o contraste em ambos.
- O botão claro/escuro aplica o tema ao documento inteiro, incluindo componentes em portal. A escolha persiste entre rotas e recargas. A primeira visita segue a preferência do sistema.
- Validar a adaptação em celular e desktop e a WCAG 2.2 AA nos fluxos refatorados, incluindo contraste nos dois temas, foco visível, navegação por teclado, ampliação de texto a 200%, reflow em 320 CSS px e redução de movimento.
- Conferir os fluxos existentes de inscrição, cancelamento, publicação, prévia, horários, acesso e gestão após aplicar o novo layout. Testar também a personalização de lojas, os carrosséis e os indicadores de espera nos dois temas.

## Constraints

Reutilizar React, Vite, Tailwind e shadcn/ui do repositório. Preservar as rotas, as regras de cadastro, autorização, inscrições e recorrência e os contratos de dados. Manter a escala de 4 px em espaçamentos e grid, as divisórias de 1 px e os raios definidos por componente no Stitch. Usar os componentes e padrões de interação já aprovados como base funcional da refatoração.

## Notes

Escopo e decomposição em seis itens aprovados em 2026-12-07.

O projeto **Agenda Éther Hub** contém nove telas e o sistema **Agenda Éther — Obsidian Brasa**. O manifesto define carvão `#141316`, superfícies `#201F22` e `#2B292D`, âmbar `#D97707` para ações, dourado `#EDBF70` para destaques e marfim `#E6E1E5` para texto. Usa Cinzel nos títulos de destaque, Plus Jakarta Sans na interface e JetBrains Mono para dados numéricos. A referência de profundidade usa camadas tonais e divisórias finas. O tom escuro é o mesmo nas entradas `light` e `dark` do manifesto. A versão clara terá uma paleta própria, derivada e validada durante a base visual.

O Stitch descreve grade editorial com largura máxima de 1200 px e 12 colunas, com orientação de coluna única a 390 px. As sete telas de página do canvas foram desenhadas em desktop. A adaptação móvel e o perfil público da loja são extensões do sistema visual, validadas contra os comportamentos já entregues.

A auditoria de 2026-12-07 identificou divergências entre os tokens renderizados e o Stitch. O [ajuste de fidelidade](work-items/alinhar-tokens-obsidian-brasa.md) registra os valores, a correção para `Surface #141316` na área dos cards e a revisão dos raios de cards e campos para 6 px, conforme o Design System.

| Tela no Stitch | Aplicação na Agenda Éther | ID no projeto |
| --- | --- | --- |
| Home | `/`, catálogo público e base visual do perfil de loja | `node_18188041490258471355` |
| Painel Administrativo | Estrutura do painel e entradas de navegação no `/admin` | `node_1867542108767526883` |
| Gerenciamento de Etapas | Calendário, séries e remarcação em `/admin/eventos` | `node_7566298635036875031` |
| Cadastro de Lojas | Cadastro, edição e prévia em `/admin/minha-loja` e na área da própria loja | `node_16775414892721628540` |
| Cadastro de Representantes | Diretório, cadastro e gestão de acesso em `/admin/representantes` | `node_9306909671876940895` |
| Login Admin | Entrada em `/admin` | `node_14582758299816695967` |
| Primeiro Login | Ativação por código e definição de senha | `node_917190171607771793` |
| Inscrever-se na Etapa | Formulário de inscrição | `node_16997081521988487492` |
| Ver Lista de Confirmados | Lista de inscritos e fluxo de cancelamento | `node_8824441263507881416` |

Os exemplos de lojas, capacidade, campos e ações do protótipo servem como referência de composição. O texto para WhatsApp continua no [item próprio](../agenda-ether/work-items/whatsapp.md). O refator usa os dados e permissões atuais para montar essas telas.

O escopo foi levantado a partir do produto atual e da [intenção de layout anterior](../layout-agenda-ether/brief.md), do [perfil e prévia da loja](../experiencia-das-lojas/work-items/perfil-e-previa-da-loja.md), da [alternância de tema](../alternancia-de-tema/brief.md) e dos [estados de carregamento](../estados-de-carregamento/brief.md).
