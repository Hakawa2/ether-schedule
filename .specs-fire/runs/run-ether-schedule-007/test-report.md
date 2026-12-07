---
run: run-ether-schedule-007
work_item: base-visual-e-temas
intent: layout-agenda-ether
generated: 2026-12-06
status: passed
---

# Test Report: Base visual e temas

## Summary

| Verificação | Resultado |
| --- | --- |
| `npm test` | 6 testes aprovados |
| `npm run build` | TypeScript e build de produção aprovados |
| Edge com Playwright | Tema, navegação, foco, portais e regressão de inscrição e acesso aprovados |
| `git diff --check` | Aprovado |

## Acceptance Criteria Validation

- [x] As fontes locais foram carregadas no navegador. Montserrat aparece nos títulos, Geist no corpo, e campos e texto corrido usam 16 px no tamanho padrão.
- [x] Os tokens estão no documento e são compartilhados entre agenda, lojas, acesso, painel e diálogos. Os raios e espaçamentos dos controles compartilhados usam a escala aprovada.
- [x] Preferência do sistema, escolha explícita, recarga, mudança de rota, sincronização entre abas e erro de armazenamento foram verificados.
- [x] Teste com a entrada do React bloqueada verificou quatro combinações de tema salvo e preferência do sistema. Portais público e administrativo e seletor nativo usaram o esquema correspondente.
- [x] O seletor tem rótulo **Tema** e expõe a opção selecionada. Testes de teclado, foco e área mínima de 44 px passaram a 320 px. Login e primeiro acesso passaram com texto a 200%.
- [x] Os estados visuais foram revisados em ambos os temas. O contraste do texto do botão primário em repouso foi 11,30:1 no claro e 10,56:1 no escuro. O contraste da borda do campo sobre o card foi 4,52:1 no claro e 5,71:1 no escuro.

## Layout Stability

Edge com cache desabilitado, rede limitada e CPU móvel limitada. O navegador registrou o deslocamento do contêiner de acesso a 390 px antes de explicitar as linhas do grid. A correção manteve o cabeçalho em uma linha de altura natural durante a troca do conteúdo.

| Rota | CLS a 390 px | CLS a 1440 px |
| --- | --- | --- |
| `/admin` | 0,1400 → 0 | 0 |
| `/` | 0,0408 | 0,0128 |
| `/lojas/loja-teste` | 0,0226 | 0,0157 |

Os deslocamentos públicos observados vieram da troca do conteúdo de carregamento pelas respostas simuladas. A estabilidade na chegada de dados fica coberta pelo item de agenda pública. A revisão usou os registros de layout e capturas estáticas. A validação de navegador usou respostas locais controladas e não incluiu aparelho físico.
