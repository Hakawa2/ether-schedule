---
id: base
title: Base do app e das lojas
intent: agenda-ether
complexity: medium
mode: confirm
status: completed
depends_on: []
created: 2026-12-05
---

# Work Item: Base do app e das lojas

## Description

Preparar o app React com Vite, shadcn/ui e Tailwind e a integração com Supabase.

## Acceptance Criteria

- [x] O app inicia e compila.
- [x] A configuração do Supabase fica separada por ambiente e o navegador usa apenas a chave pública.
- [x] O app consegue consultar os dados públicos das três lojas, incluindo nome, identificador e logo.

## Technical Notes

Migração validada em Postgres local via PGlite com três registros de teste. A consulta ao projeto Supabase hospedado depende da configuração do ambiente, da migração e do cadastro das lojas reais.

## Dependencies

(none)
