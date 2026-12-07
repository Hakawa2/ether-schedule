---
run: run-ether-schedule-014
work_item: shimmer-de-paginas-e-componentes
intent: estados-de-carregamento
mode: confirm
checkpoint: plan
---

# Plano de implementação do shimmer

## Abordagem

Criar uma base de skeleton com cores semânticas e animação CSS por `transform`. Os placeholders serão decorativos e cada região terá um único anúncio textual. No modal, manter a estrutura, o título, o foco e o botão de fechar disponíveis enquanto o conteúdo é carregado.

## Arquivos

| Local | Mudança |
| --- | --- |
| `src/components/ui/skeleton.tsx` e `src/index.css` | Base compartilhada e alternativa estática para movimento reduzido. |
| `src/app.tsx` e `src/agenda` | Placeholders para cards, perfil, paginação e modais. |
| `src/main.tsx` e `src/admin` | Placeholders para acesso, calendário e diretório do painel. |

## Verificação

Rodar testes e build. Simular respostas lentas, vazias e com falha no navegador, incluindo carregamento de módulo, atualização regional, 320 CSS px e desktop nos temas claro e escuro.
