---
run: run-ether-schedule-007
work_item: base-visual-e-temas
intent: layout-agenda-ether
generated: 2026-12-06
mode: confirm
---

# Implementation Walkthrough: Base visual e temas

## Summary

A agenda, as lojas, o acesso e o painel usam a mesma paleta verde, com Montserrat nos títulos, Geist no corpo e controles com foco sólido. O seletor **Tema** oferece **Claro**, **Escuro** e **Sistema**.

## Decisions Made

| Decisão | Implementação | Motivo |
| --- | --- | --- |
| Primeira pintura | O HTML lê a preferência persistida. O CSS resolve **Sistema** pela preferência do dispositivo. | O carregamento do React é independente da cor inicial. |
| Seletor | Campo nativo com rótulo visível e sincronização por evento de armazenamento. | Suporte a teclado e toque e preferência consistente entre rotas e abas. |
| Portais | Fundo, superfícies e esquema de cor no elemento raiz. | Diálogos Radix recebem o tema mesmo renderizados fora do contêiner da rota. |
| Tipografia | Fontes variáveis locais pré-carregadas. Em carregamento lento, a fonte de sistema permanece na primeira visita. | Reduz mudanças tardias de fonte e conserva a leitura. |
| Acesso no celular | Cabeçalho de altura natural sobre a região de login. | O carregamento e a troca do conteúdo de acesso não deslocam o cabeçalho. |

## Files Changed

| Arquivos | Mudança |
| --- | --- |
| `index.html`, `src/main.tsx`, `src/index.css` | Inicialização, tokens compartilhados e fontes. |
| `src/components/theme-select.tsx`, `src/app.tsx`, `src/admin/auth-forms.tsx`, `src/admin/admin.tsx` | Seletor integrado às rotas públicas e administrativas. |
| `src/components/ui/`, `src/agenda/`, `src/admin/` | Estados, contrastes, leitura, campos e herança nos diálogos. |

## Dependencies Added

| Pacote | Uso |
| --- | --- |
| `@fontsource-variable/montserrat@5.3.1` | Servir a fonte Montserrat variável junto ao aplicativo. |

## How to Verify

1. Alternar entre **Claro**, **Escuro** e **Sistema** na home. Navegar para uma loja e para a administração, recarregar e conferir o valor selecionado.
2. Abrir um diálogo de inscrição e conferir o mesmo esquema da página. Com **Sistema** selecionado, trocar o tema do dispositivo e conferir a resposta imediata.
3. Rodar `npm test` e `npm run build`. Consultar o [relatório de testes](test-report.md) e a [revisão](review-report.md) para os cenários de navegador, contraste e medições de layout.
