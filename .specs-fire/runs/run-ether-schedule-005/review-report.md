# Revisão das inscrições públicas

- A agenda e a lista de participantes filtram por loja publicada. A API pública de participantes devolve somente nicks e a informação de abertura.
- O banco guarda e-mails em um esquema privado. A resposta de inscrição duplicada é a mesma para qualquer e-mail. Para cancelar, é necessário apresentar o e-mail normalizado que corresponde ao nick. Oito erros por nick e etapa acionam o limite de 15 minutos.
- Tanto a inscrição quanto o cancelamento verificam a data de início no banco. As inscrições têm vínculo com o UUID da etapa, preservado na remarcação.
- O modal de inscrição é carregado sob demanda, contém a lista ordenada de confirmados e devolve o foco ao botão que o abriu.
