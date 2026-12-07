---
run: run-ether-schedule-012
work_item: replicar-horarios
intent: experiencia-das-lojas
generated: 2026-12-06
mode: confirm
---

# Replicar horários de funcionamento

## Resumo

O cadastro mostra os dias da semana e usa `HH:mm` em formato de 24 horas. É possível copiar a abertura, o fechamento ou o estado fechado de um dia para os destinos selecionados.

## Arquivos

| Arquivo | Mudança |
| --- | --- |
| `src/admin/store-hours-fields.tsx` | Campos de hora e seleção dos dias para cópia. |
| `src/admin/store-form.tsx`, `src/admin/schemas.ts` | Integração com o formulário e validação semanal. |
| `src/agenda/store-details.ts` | Definição dos dias e normalização de horários. |
| `tests/admin-schemas.test.mjs` | Cobertura de formato, rascunho e validação de publicação. |

## Decisões

| Escolha | Motivo |
| --- | --- |
| Campo com teclado numérico e formato explícito de 24 horas | Garante a mesma entrada no celular e no desktop, independentemente do idioma configurado no navegador. |
| Copiar para dias selecionados | Os outros dias conservam seus horários e cada destino pode ser ajustado depois da cópia. |

## Desvios e dependências

O plano aprovado foi seguido e a implementação reaproveita os controles e o formulário existentes.

## Como verificar

1. Digite `0830` na abertura e `18:00` no fechamento. Ao sair do campo, confira `08:30` e `18:00`.
2. Copie o dia para dois destinos. Confira os horários em ambos, edite um deles e confirme que os outros dias conservam seus valores.
3. Repita com um dia fechado. Salve e reabra o cadastro para conferir os valores persistidos.

Os testes de esquema e os cenários no Edge passaram. Veja o [relatório de testes](test-report.md) e a [revisão](review-report.md).
