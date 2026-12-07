---
run: run-ether-schedule-008
work_item: agenda-publica-e-lojas
intent: layout-agenda-ether
generated: 2026-12-06
status: passed
---

# Test Report: Agenda pública e páginas das lojas

## Summary

| Verificação | Resultado |
| --- | --- |
| `npm test` | 6 testes aprovados |
| `npm run build` | TypeScript e build de produção aprovados |
| Edge com Playwright | Cenários públicos aprovados em claro e escuro |
| `git diff --check` | Aprovado |

## Acceptance Criteria Validation

- [x] A home exibe a marca, as próximas etapas como conteúdo principal e o atalho **Ver lojas**. Inscrever-se confirma e atualiza os inscritos.
- [x] Cards mostram título, loja quando necessário, data, horário brasileiro, preço e estado encerrado. Descrição e premiação aparecem ao abrir **Detalhes da etapa**.
- [x] A página de loja reutiliza os cards. Foram exercitados logo carregado, logo ausente, imagem com erro, histórico em modo de leitura e loja não encontrada.
- [x] O vidro aparece na faixa de apresentação da home. A regra de desfoque foi removida em uma execução de teste para confirmar o fundo sólido equivalente. Os fluxos passaram com movimento reduzido.
- [x] Foram verificados 320, 390, 768, 1024 e 1440 CSS px. A agenda aparece em uma coluna quando o espaço é insuficiente. A 1440 px, dois cards cabem lado a lado. Títulos e nomes extensos quebram sem rolagem horizontal, inclusive em loja a 320 px com texto a 200%.
- [x] Paginação bem-sucedida, retomada após erro, foco de teclado, carregamento, vazios e tentativas de recuperação foram testados. A página anterior permaneceu visível durante a tentativa seguinte.

## Layout Stability

| Rota | CLS a 390 px | CLS a 1440 px |
| --- | --- | --- |
| `/` | 0 | 0 |
| `/lojas/loja-teste` | 0 | 0 |

As medições usam cache desabilitado, rede limitada, logo tardio, uma etapa por seção e CPU limitada na viewport móvel. Antes do ajuste final da reserva de altura, a chegada da agenda deslocava o diretório móvel, com CLS de 0,0057 na mesma prova. Também foram revisadas capturas de um grid com um título curto e outro excepcionalmente longo. O card curto passou a preservar sua altura e a posição da ação.

Os testes de navegador usaram respostas locais controladas e emulação móvel no Edge. O CLS acima é do cenário medido. Páginas com quantidade ou extensão diferente de conteúdo podem crescer após o carregamento.
