---
run: run-ether-schedule-012
work_item: replicar-horarios
intent: experiencia-das-lojas
generated: 2026-12-06
status: passed
---

# Test Report: Replicar horários de funcionamento

- Edge a 320 px verificou abertura e fechamento em 24 horas, normalização de entrada, cópia para dias selecionados, preservação de dias fora da seleção, edição posterior e cópia de um dia fechado.
- O teste de navegador confirmou a persistência de horários e o resultado no perfil publicado com respostas locais controladas.
- `npm test` passou com sete testes, incluindo normalização em `HH:mm` e rejeição de hora fora do intervalo. `npm run build` passou.
