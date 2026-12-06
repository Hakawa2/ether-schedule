---
run: run-ether-schedule-002
work_item: primeiro-acesso-por-codigo
intent: gestao-de-representantes
mode: validate
checkpoint: plan
---

# Plano de primeiro acesso por código

## Abordagem

- Gerar no servidor um código aleatório de seis caracteres e mostrá-lo uma vez no painel do master. Aproveitar os cadastros pendentes do fluxo anterior.
- Verificar e-mail, código e senha em uma submissão. Guardar HMAC do código com segredo do servidor, usar validade de 24 horas e limitar a cinco tentativas por cadastro e 30 por origem a cada 15 minutos.
- Reservar a ativação por dois minutos. Criar a conta ou definir a primeira senha pelo Supabase Auth. Vincular o perfil e consumir o código na mesma transação do Auth. Bloquear trocas concorrentes e deixar o código disponível para nova tentativa quando a operação falhar.
- Manter a exclusão de representantes no item dedicado.

## Arquivos e verificação

Adicionar a migration de ativação, atualizar a Edge Function e reaproveitar os formulários do painel e do login. Validar esquema, permissões, código inválido, reemissão, concorrência e primeiro acesso de ponta a ponta.
