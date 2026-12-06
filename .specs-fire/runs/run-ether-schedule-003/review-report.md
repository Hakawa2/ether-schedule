# Revisão da exclusão de representantes

- A função valida a sessão, e o banco confirma o papel master do solicitante e o papel de representante do alvo antes de remover o perfil.
- O identificador do cadastro é estável. Uma repetição tardia não atinge outro cadastro criado com o mesmo e-mail.
- A revogação invalida código e reserva na mesma transação que remove o perfil. As verificações de perfil por operação bloqueiam tokens antigos e a chave estrangeira desvincula a loja.
- A confirmação identifica a pessoa e explica o efeito sobre a loja. Se a etapa do Auth falhar, a lista mostra uma pendência com nova tentativa disponível.
- A exclusão lógica do Auth revoga credenciais e sessões com a referência de propriedade dos objetos do Storage preservada. O cadastro sai da lista somente quando a etapa do Auth termina. Cadastros sem conta no Auth são excluídos em uma operação de banco.
