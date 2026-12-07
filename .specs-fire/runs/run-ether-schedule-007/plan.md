---
run: run-ether-schedule-007
work_item: base-visual-e-temas
intent: layout-agenda-ether
mode: confirm
checkpoint: plan
---

# Implementation Plan: Base visual e temas

## Approach

Aplicar a paleta aprovada e os tokens semânticos ao documento. Resolver a preferência salva no HTML antes da primeira pintura e usar o CSS para acompanhar o sistema. Expor um seletor nativo de tema na agenda, no acesso e no painel. Usar a Montserrat variável local nos títulos e manter Geist para leitura e dados.

## Files to Create

| File | Purpose |
| --- | --- |
| `src/components/theme-select.tsx` | Controle acessível Claro, Escuro, Sistema com persistência tolerante a falhas. |

## Files to Modify

| File | Changes |
| --- | --- |
| `index.html`, `src/main.tsx`, `src/index.css` | Inicialização do tema, famílias tipográficas e tokens compartilhados. |
| `src/app.tsx`, `src/admin/auth-forms.tsx`, `src/admin/admin.tsx` | Posicionar o seletor nas interfaces existentes. |
| `src/components/ui/`, `src/admin/`, `src/agenda/` | Alinhar variantes, tipografia, superfícies e controles afetados. |
| `package.json`, `package-lock.json` | Registrar a Montserrat variável para servir a fonte localmente. |

## Tests

Rodar os testes existentes e o build. Validar preferência, navegação, recarga, portais, armazenamento indisponível, foco, leitura e área de toque em Edge. Medir primeira pintura e estabilidade tipográfica em viewport móvel e desktop com cache frio e rede limitada.

## Technical Details

Execução individual do item indicado e aprovado pelo usuário. Usar a mesma resolução de tema para as rotas públicas e administrativas e manter o run de acesso existente separado.
