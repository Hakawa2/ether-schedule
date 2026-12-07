# Revisão de código

**Run** `run-ether-schedule-015`

| Antes | Depois | Motivo |
| --- | --- | --- |
| Paleta verde, fundo translúcido e tipografia Geist e Montserrat | Carvão e âmbar no escuro, pergaminho no claro e tipografia Obsidian Brasa | Aplica o sistema do Stitch e fornece um tema claro com contraste próprio. |
| Estilos de status distribuídos pelas telas | Tokens e variantes compartilhados de estado | Faz os fluxos públicos e administrativos usarem as mesmas combinações legíveis. |
| A animação do fundo do modal continuava em movimento reduzido | A entrada e a saída animadas só são ativadas quando a preferência permite | O navegador confirmou o estado estático tanto no painel do modal quanto no fundo. |
| As cores padrão da loja refletiam o sistema anterior | A validação e os valores iniciais usam os pares padrão dos novos temas | Preserva a validação de personalização e a compõe com a identidade atual. |

O carregamento da preferência continua no `index.html`, antes da montagem da aplicação. A troca trabalha com `data-theme` no documento e alcança os portais. Nenhum contrato de dados foi alterado. O aviso preexistente do Vite permanece.
