---
run: run-ether-schedule-001
work_item: acesso
intent: agenda-ether
mode: validate
checkpoint: plan
---

# Plano de implementação do painel administrativo

## Abordagem

- Implementar os requisitos aprovados no item acesso e executar apenas esse item, conforme o escopo solicitado.
- Usar Supabase Auth e autorização pelo perfil no banco. Validar as operações do painel por papel e titularidade também no Postgres e no Storage.
- Criar a interface responsiva em preto e verde com tokens Tailwind, componentes shadcn e formulários React Hook Form com Zod.
- Registrar e reconciliar convites no servidor. Permitir definição de senha pelo link e recuperação pelo painel do superusuário.
- Preservar lojas legadas, publicar as novas após a conclusão e mostrar o estado da integração de eventos.

## Arquivos

- UI do painel, formulários e validação em `src/admin/`.
- Tokens de tema em `src/index.css` e entrada do painel em `src/main.tsx`.
- Migrations e Edge Function em `supabase/`.

## Verificação

- Executar typecheck, build e testes dos esquemas.
- Verificar autenticação e autorização no Supabase, incluindo catálogo público e isolamento de lojas.
