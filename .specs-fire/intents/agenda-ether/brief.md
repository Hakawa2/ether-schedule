---
id: agenda-ether
title: Agenda Éther
status: in_progress
created: 2026-12-05
---

# Intent: Agenda Éther

## Goal

Centralizar as inscrições para os eventos semanais e quinzenais de Éther de três lojas e gerar o texto de divulgação para WhatsApp a partir da lista atual de confirmados.

## Users

Jogadores de Éther e representantes das três lojas.

## Problem

Os representantes montam as mensagens e mantêm as listas de presença manualmente nos grupos de WhatsApp.

## Success Criteria

- A home exibe as etapas ativas e os cards das lojas com seus logos e links.
- A página de cada loja exibe as etapas ativas e passadas. Etapas passadas continuam visíveis com inscrições desabilitadas.
- Jogadores se inscrevem pelo modal com nick e e-mail, sem criar conta. Para cancelar, selecionam o próprio nick e informam o e-mail cadastrado.
- A lista pública exibe os nicks. Os e-mails ficam restritos à operação de inscrição e validação do cancelamento.
- Cada representante entra por link enviado ao e-mail autorizado e gerencia somente as etapas da própria loja.
- O representante configura título, frequência, data inicial, horário, descrição, preço e premiações. O sistema gera as etapas a cada 7 dias para séries semanais e a cada 14 dias para séries quinzenais.
- Quando o representante altera a data de uma etapa ativa, essa data vira a referência para as próximas etapas. O histórico e as inscrições existentes são preservados, sem duplicar etapas.
- Depois da oitava inscrição, a lista continua com 9, 10 e assim por diante.
- O painel oferece um botão para copiar o texto formatado para WhatsApp com os dados da etapa e todos os confirmados numerados. A mensagem inclui linhas em branco até o número 8 enquanto houver menos de oito confirmados.

## Constraints

- Aplicação em React com Vite, shadcn/ui e Tailwind CSS.
- Supabase com RLS para aplicar as permissões também no banco de dados.
- Os jogadores precisam apenas de nick e e-mail para participar.

## Notes

O plano adota link de acesso por e-mail para representantes. Exemplo de recorrência quinzenal: uma série que começa em 7 de dezembro tem etapas em 21 de dezembro e 4 de janeiro. Se a etapa ativa do dia 7 for remarcada para o dia 8, as próximas passam para 22 de dezembro e 5 de janeiro.
