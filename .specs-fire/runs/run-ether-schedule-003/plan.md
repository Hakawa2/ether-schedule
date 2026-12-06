---
run: run-ether-schedule-003
work_item: excluir-representante
intent: gestao-de-representantes
mode: validate
checkpoint: plan
---

# Plano de exclusão de representante

## Abordagem

- Adicionar uma ação de exclusão com confirmação acessível na lista de representantes.
- Usar um identificador estável do cadastro. Validar o master e o perfil-alvo, revogar perfil e código em uma transação e manter a loja e seus vínculos históricos.
- Concluir a exclusão pelo Supabase Auth. Usar exclusão lógica do Auth para preservar objetos do Storage. Manter a operação visível e repetível quando a limpeza do Auth falhar.
- Verificar exclusão de cadastros pendentes e ativos, permissões de sessões antigas, integridade da loja e repetição após falha.

## Arquivos e testes

Atualizar o painel, seus tipos, a função de representantes e o banco. Validar com testes SQL e Chromium, build e consulta às permissões no Supabase.
