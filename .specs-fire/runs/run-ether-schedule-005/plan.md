---
run: run-ether-schedule-005
work_item: inscricoes
intent: agenda-ether
mode: validate
checkpoint: plan
---

# Plano de inscrições públicas

## Abordagem

- Exibir as próximas etapas na home e separar próximas etapas e histórico em `/lojas/:slug`.
- Abrir um diálogo por etapa com a lista de nicks e os formulários de inscrição e cancelamento. A inscrição usa nick e e-mail. Para cancelar, o jogador escolhe o nick e apresenta o mesmo e-mail.
- Guardar nicks e e-mails em tabela privada. As rotas públicas retornam somente nicks. Validar publicação e horário de início no servidor, impedir duplicação de nick dentro da etapa e limitar erros na confirmação de cancelamento.
- Usar o UUID da etapa como vínculo. A mudança de data mantém as inscrições existentes.

## Verificação

Validar cadastro anônimo acima da oitava posição, repetição, cancelamento, bloqueio após o começo da etapa, privacidade, filtro por loja e histórico.

## Ajuste da agenda semanal e participantes

Limitar as próximas etapas ao sábado da semana corrente no fuso de São Paulo, mantendo o histórico. Usar a contagem pública por etapa para identificar cards com participantes e reutilizar o modal de nicks no site e em modo de consulta no painel.
