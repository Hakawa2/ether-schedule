---
id: painel-administrativo
title: Layout do painel administrativo
intent: layout-agenda-ether
complexity: medium
mode: confirm
status: pending
depends_on: [base-visual-e-temas]
created: 2026-12-06
---

# Work Item: Layout do painel administrativo

## Description

Aplicar o sistema visual a Lojas, Minha loja, Representantes e Eventos, com navegação e formulários adequados a cada largura.

## Acceptance Criteria

- [ ] O painel tem menu lateral no desktop e navegação recolhível no celular, com rota ativa e estado de expansão acessíveis. Links diretos, voltar e avançar continuam levando à seção esperada.
- [ ] Listas de lojas e representantes, cadastro da loja, calendário de eventos, editores de série e etapa e confirmações usam os mesmos padrões de superfícies, texto e controles.
- [ ] Em telas estreitas, ações e campos continuam alcançáveis. A grade de eventos tem apresentação que permite ler as informações e operar cada etapa sem rolagem horizontal da página.
- [ ] Os dois temas cobrem alertas, estados vazios, erros, carregamento, confirmações e operações em andamento.
- [ ] Verificar a interface como representante antes e depois de concluir a loja e como superusuário, incluindo navegação e disponibilidade das ações esperadas para cada perfil.
- [ ] O menu móvel pode ser aberto e fechado em sequência, com foco e estado de expansão corretos. A navegação por teclado e as ações frequentes em listas, filtros e formulários respondem de imediato.

## Technical Notes

Compor sobre o painel que já existe em `src/admin`. Coordenar mudanças em arquivos compartilhados com o run de acesso registrado no FIRE. A interface de login e primeiro acesso pertence ao item de inscrições e acesso.

Usar [emil-design-eng](../../../../.agents/skills/emil-design-eng/SKILL.md) e [better-ui](../../../../.agents/skills/better-ui/SKILL.md) para estados, ícones e superfícies, e [mobile-native](../../../../.agents/skills/mobile-native/SKILL.md) para navegação por toque e formulários com teclado virtual. Se a navegação recolhível tiver uma transição, usar [animate](../../../../.agents/skills/animate/SKILL.md) para garantir que ela responda a reaberturas rápidas e respeite movimento reduzido.

## Dependencies

- [Base visual e temas](base-visual-e-temas.md).
