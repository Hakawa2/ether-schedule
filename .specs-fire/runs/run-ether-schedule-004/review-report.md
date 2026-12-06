# Revisão da recorrência de eventos

- A criação, edição e remarcação derivam a loja da sessão. O banco exige um perfil elegível e uma loja concluída. A visibilidade global fica restrita ao master.
- Cada série tem um UUID estável e cada etapa tem um UUID e um número únicos na série. A criação repetida e a execução do job reutilizam as chaves existentes.
- Atualizações e remarcações serializam pelo bloqueio da série e verificam sua revisão. A edição atualiza as etapas futuras e preserva os dados históricos. A remarcação afeta a etapa escolhida e as seguintes.
- O calendário usa o fuso de São Paulo. A etapa passa ao histórico no horário de início. A janela de geração mantém pelo menos oito etapas futuras.
- O catálogo público e as inscrições continuam sendo tratados no item de inscrições da agenda.
