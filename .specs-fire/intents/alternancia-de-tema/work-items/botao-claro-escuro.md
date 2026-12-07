---
id: botao-claro-escuro
title: Botão de alternância claro e escuro
intent: alternancia-de-tema
complexity: medium
mode: confirm
status: completed
depends_on: []
created: 2026-12-06
run_id: run-ether-schedule-010
completed_at: 2026-12-06T23:55:55.995Z
---

# Work Item: Botão de alternância claro e escuro

## Description

Substituir o seletor atual por um botão de sol e lua com alternância imediata, reutilizado na home, na página de loja, no acesso e no painel.

## Acceptance Criteria

- [ ] Um clique, toque, Enter ou Espaço troca o tema claro pelo escuro ou o escuro pelo claro. O estado visual acompanha o tema aplicado.
- [ ] O botão tem área de interação de pelo menos 44 × 44 CSS px, foco visível e um nome acessível estável com estado anunciado. Os ícones têm contraste e são reconhecíveis nos dois temas.
- [ ] Sem preferência explícita ou com a preferência anterior `system`, a interface acompanha o dispositivo até que o usuário acione o botão. Esse primeiro acionamento seleciona o oposto do esquema aplicado.
- [ ] Preferências explícitas existentes são respeitadas na primeira pintura. Novas escolhas continuam válidas ao navegar e recarregar e são sincronizadas entre abas. Se o armazenamento estiver indisponível, o botão continua operável na página.
- [ ] Diálogos por portal e controles nativos acompanham o tema global. Verificar estabilidade do cabeçalho ao alternar e funcionamento a 320 CSS px.

## Technical Notes

Reusar o botão do [shadcn](../../../../.agents/skills/shadcn/SKILL.md) e os ícones Lucide. Aplicar [emil-design-eng](../../../../.agents/skills/emil-design-eng/SKILL.md) e [better-ui](../../../../.agents/skills/better-ui/SKILL.md) ao tamanho, aos estados e ao alinhamento óptico. Considerar um botão com nome fixo **Tema escuro** e `aria-pressed` de acordo com o esquema efetivo. A inicialização do tema e a chave de armazenamento existentes fazem parte da [base visual já concluída](../../layout-agenda-ether/work-items/base-visual-e-temas.md).

## Dependencies

(none)
