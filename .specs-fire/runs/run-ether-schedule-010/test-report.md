---
run: run-ether-schedule-010
work_item: botao-claro-escuro
intent: alternancia-de-tema
generated: 2026-12-06
status: passed
---

# Test Report: Botão de alternância claro e escuro

## Summary

| Verificação | Resultado |
| --- | --- |
| `npm test` | 6 testes aprovados |
| `npm run build` | Aprovado. Permanece o aviso do Vite de tamanho do bundle principal. |
| Edge com Playwright | Cenários de tema, persistência e acessibilidade aprovados |
| `git diff --check` | Aprovado |

## Acceptance Criteria Validation

- [x] Clique, toque, Enter e Espaço trocaram o tema. O nome **Tema escuro** permaneceu estável e `aria-pressed` acompanhou o estado efetivo. O ícone indicou a ação disponível.
- [x] A área do botão mediu 44 × 44 CSS px na home a 320 px. A troca preservou a posição e o tamanho do botão e do cabeçalho. Foco visível e ícones foram verificados, inclusive em modo de cores forçadas.
- [x] A preferência anterior **Sistema** acompanhou alterações do dispositivo. O primeiro acionamento aplicou o tema oposto. Uma preferência explícita prevaleceu ao alterar o esquema do sistema.
- [x] A primeira pintura foi verificada com a entrada do React bloqueada. Escolhas explícitas persistiram na navegação e na recarga. A troca refletiu em outra aba. Com o armazenamento bloqueado, o botão funcionou na página atual.
- [x] O botão foi exercitado na home, na loja, no login e no painel. O esquema chegou aos diálogos renderizados por portal e ao seletor nativo do painel. O painel foi conferido a 320 px.

O navegador executou toque e cores forçadas por emulação e usou respostas locais controladas para os fluxos com Supabase.
