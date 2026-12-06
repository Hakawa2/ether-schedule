# Revisão do primeiro acesso por código

- A emissão valida a sessão de quem solicita e consulta o papel master. Os RPCs de emissão, reserva e liberação são executáveis somente por `service_role`.
- O código é associado ao e-mail por HMAC e expira em 24 horas. O formulário não revela se uma conta já possui senha até que a credencial correta seja apresentada.
- O banco exige uma reserva válida para vincular o perfil e consumir o código na transação do Auth. Um gatilho protege senhas existentes se outro fluxo de Auth concluir o primeiro acesso durante a reserva.
- O código é mostrado uma vez a cada emissão. Quando um novo código é emitido, a interface substitui a exibição anterior.
- A confirmação de login com ativação válida no projeto remoto depende de um cadastro de teste autorizado pelo master. O servidor remoto foi verificado sem criar contas.
