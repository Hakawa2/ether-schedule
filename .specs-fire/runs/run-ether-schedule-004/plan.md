---
run: run-ether-schedule-004
work_item: recorrencia
intent: agenda-ether
mode: validate
checkpoint: plan
---

# Plano de recorrência de eventos

## Abordagem

- Criar séries semanais ou quinzenais e materializar oito etapas futuras. A criação e a edição sincronizam as etapas, e um job do Supabase Cron recompõe a janela a cada hora.
- Usar datas e horários locais de São Paulo. Uma etapa fica no histórico a partir do horário de início.
- Autorizar operações de escrita apenas para a própria loja concluída. O master consulta todas as lojas com filtro e pode editar apenas eventos da sua loja.
- Vincular cada etapa à série por número sequencial e UUID estável. Uma remarcação muda a etapa selecionada e as posteriores, preservando as anteriores e todas as identidades.
- A mudança de data inicial na edição reagenda a primeira etapa futura. Mudanças de frequência ou horário usam a data da primeira etapa futura como referência quando a data inicial não foi alterada. Título, valores e demais campos ficam preservados em etapas históricas.

## Verificação

Testar cadências, viradas de ano, reprocessamento, permissões, remarcação, preservação de IDs e o agendamento do job.
