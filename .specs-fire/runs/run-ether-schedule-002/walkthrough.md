# Primeiro acesso por código

Em **Representantes**, o master cadastra a pessoa e copia o código de seis caracteres para compartilhar diretamente. Cadastros pendentes, inclusive os do fluxo anterior, recebem outro código pela ação **Gerar novo código**.

O representante abre **Primeiro login**, envia e-mail, código e nova senha e volta ao login normal. A Edge Function verifica a emissão e o banco associa o código ao cadastro. O código vale por 24 horas e é consumido na transação que define a primeira senha. O banco limita cinco tentativas por cadastro e 30 por origem a cada 15 minutos. A origem usa o endereço fornecido pelo gateway. A reserva temporária dura dois minutos e permite retomar o fluxo após falhas.

Nenhuma dependência npm nova foi necessária. O frontend reaproveita as dependências de formulários existentes. A migration foi aplicada e a Edge Function publicada no Supabase. Veja o [relatório de testes](test-report.md) para consultar a cobertura local e as verificações remotas.
