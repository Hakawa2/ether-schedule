---
run: run-ether-schedule-009
work_item: carrosseis-da-agenda-publica
intent: layout-agenda-ether
generated: 2026-12-06
status: passed
---

# Test Report: Carrosséis da agenda pública

## Summary

| Verificação | Resultado |
| --- | --- |
| `npm test` | 6 testes aprovados |
| `npm run build` | Aprovado, com aviso do Vite sobre o bundle principal de aproximadamente 524 kB minificados |
| Edge com Playwright | Cenários de interação aprovados |
| `git diff --check` | Aprovado |

## Acceptance Criteria Validation

- [x] Em 320 px no tema claro e com movimento reduzido, e em 390 px no tema escuro com movimento padrão, os carrosséis de lojas e etapas foram operados de forma independente.
- [x] A posição e os estados da primeira e última parada foram verificados. Setas, Enter e foco de teclado funcionaram. Cards fora de vista saíram da ordem de tabulação e da árvore acessível usada pelo teste.
- [x] Gestos horizontais avançaram os cards. Um gesto vertical sobre a agenda rolou a página sem mudar o card. Arrastar sobre o link da loja ou sobre o botão de inscrição não disparou a ação.
- [x] Foi possível confirmar inscrição e abrir **Inscritos** no segundo card. As setas digitadas dentro do formulário não navegaram no carrossel. Escape fechou os diálogos e devolveu o foco ao acionador.
- [x] A navegação local não fez nova consulta de etapas. Paginar no servidor manteve rótulos distintos, e voltar à página de múltiplos cards reiniciou no primeiro.
- [x] A página da loja reutilizou o carrossel nas próximas etapas. O histórico seguiu como lista em modo de leitura.
- [x] A passagem para 1440 px restaurou o grid e o acesso a todos os cards. Voltar a 320 px reativou o carrossel. Nenhuma largura testada gerou rolagem horizontal do documento.
- [x] Um card foi renderizado sem carrossel. Estados vazios, falhas e nova tentativa foram verificados.

## Scope of Verification

Os testes de gesto foram executados no Edge com toque emulado via CDP e respostas controladas do Supabase. A verificação de acessibilidade usou os papéis e estados expostos ao navegador e testes de teclado. Aparelho físico e leitor de tela externo ficam fora da cobertura desta execução.
