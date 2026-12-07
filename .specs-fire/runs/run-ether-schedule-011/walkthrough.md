---
run: run-ether-schedule-011
work_item: perfil-e-previa-da-loja
intent: experiencia-das-lojas
generated: 2026-12-06
mode: validate
---

# Prévia e personalização do perfil da loja

## Resumo

O perfil tem banner de ponta a ponta, logo quadrado sobreposto e informações da loja organizadas abaixo. A prévia do painel reflete as alterações do formulário. A página pública apresenta os dados salvos de lojas publicadas.

## Arquitetura

O formulário alimenta a prévia a partir dos campos observados e das URLs locais das imagens. Na página pública, a consulta de perfil fornece os dados ao mesmo componente. O cadastro continua a gravar pelo RPC existente com controle de revisão.

## Arquivos

| Arquivo | Mudança |
| --- | --- |
| `src/agenda/store-profile.tsx`, `src/agenda/store-profile-colors.ts` | Componente compartilhado e validação da paleta do perfil. |
| `src/admin/store-form.tsx`, `src/admin/schemas.ts`, `src/admin/types.ts` | Prévia, campos de cor, validação e integração com o cadastro. |
| `src/app.tsx`, `src/lib/supabase.ts`, `src/agenda/store-details.ts` | Integração com a rota pública, tipos, contatos e horários. |
| `supabase/migrations/20261207000045_store_public_profile.sql` | Persistência da paleta e leitura das colunas públicas sujeita à publicação. |
| `tests/admin-schemas.test.mjs`, `supabase/tests/store_public_profile.sql` | Cobertura de validação, persistência e permissões. |

## Decisões

| Escolha | Motivo |
| --- | --- |
| Compartilhar a apresentação | A prévia e o perfil público usam a mesma composição em ambas as larguras. |
| Usar URLs locais na prévia | O banner e o logo podem ser conferidos antes do envio. |
| Validar contraste nos temas claro e escuro | As cores opcionais precisam manter contraste mínimo de 4,5:1 para os textos que usam a paleta. |
| Estender o RPC de cadastro | A paleta é gravada na mesma operação que os outros dados do perfil. |

## Desvios e dependências

O plano aprovado foi seguido. Nenhuma dependência de produção foi adicionada.

## Como verificar

1. No painel, altere banner, logo, contatos e cores. Confira o resultado na prévia antes de salvar.
2. Salve como rascunho e abra a rota da loja em uma sessão de visitante. Publique e confira o perfil em temas claro e escuro e em larguras de celular e desktop.
3. Consulte o [relatório de testes](test-report.md) e a [revisão](review-report.md). Os testes de esquema, os cenários no Edge, a migração em PostgreSQL local e o build passaram.

## Observações de entrega

A ativação no Supabase remoto depende da aplicação da migração. O build mantém o aviso do Vite sobre o tamanho do bundle.
