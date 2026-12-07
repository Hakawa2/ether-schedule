---
run: run-ether-schedule-011
work_item: perfil-e-previa-da-loja
intent: experiencia-das-lojas
generated: 2026-12-06
status: passed
---

# Test Report: Prévia e personalização do perfil da loja

- `npm test` passou com sete testes, incluindo formato de hora e validação de paleta.
- `npm run build` e `git diff --check` passaram. O Vite manteve o aviso de tamanho do bundle principal.
- Edge com respostas locais controladas verificou prévia a 320 px, imagens selecionadas localmente, erro de contraste, salvamento, rascunho invisível na rota pública e publicação. O perfil público foi conferido a 320 e 1440 px com a paleta gravada, logo quadrado e banner em `object-fit: cover`.
- As migrações relevantes e `supabase/tests/store_public_profile.sql` passaram em Postgres local descartável (PGlite). O teste verificou as funções e privilégios de `anon` e `authenticated`, a persistência das cores e a preservação de cores quando um cliente anterior omite os campos.

A migração faz parte do repositório. Esta execução não alterou o projeto Supabase remoto.
