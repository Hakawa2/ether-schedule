# Code Review Report

**Run** run-ether-schedule-012  
**Intent** experiencia-das-lojas

| Antes | Depois | Motivo |
| --- | --- | --- |
| Campo de hora usa o formato do dispositivo | Entrada numérica de 24 horas, normalizada para `HH:mm` | Evita AM/PM e permite digitar sem os dois pontos. |
| Preenchimento repetido dia a dia | Origem e destinos selecionados explicitamente | Permite copiar horários e o estado fechado sem tocar em outros dias. |

A cópia altera o formulário local. O salvamento e a validação passam pelo fluxo existente.
