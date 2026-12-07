---
run: run-ether-schedule-015
work_item: base-obsidian-brasa-e-temas
intent: refatoracao-visual-stitch
generated: 2026-12-07
status: passed
---

# Relatório de testes

- `npm test` passou com os sete testes existentes. `npm run build` passou e mantém o aviso do Vite sobre o tamanho do bundle principal.
- No Edge, a primeira pintura foi verificada com o JavaScript da aplicação bloqueado para as preferências clara, escura, automática e inválida. A troca acompanhou teclado, toque, mudança do sistema, recarga, sincronia em abas e indisponibilidade do armazenamento. Ícones do botão continuaram visíveis com cores forçadas.
- Em 320 e 1440 CSS px, as fontes carregaram no navegador, e as medições confirmaram limite de 1200 px, botões de 4 px e cards e campos de 8 px. O modal herdou os tokens, aceitou teclado e devolveu o foco ao fechar. Diálogo, fundo do diálogo, shimmer e spinner foram verificados com movimento reduzido.
- Fluxos com respostas locais controladas confirmaram estados pendentes, erros, tentativas repetidas, lista de inscritos, entrada administrativa, prévia e publicação de loja com cores próprias, cadastro de eventos e gestão de representantes.

## Contraste

Os valores abaixo são os menores entre os pares verificados em cada grupo. A medição usou as cores dos tokens e, no Edge, os estilos computados de botão, chip e campo.

| Grupo | Claro | Escuro |
| --- | --- | --- |
| Texto e superfícies principais | 12,02:1 | 9,55:1 |
| Texto secundário e superfícies | 5,94:1 | 7,25:1 |
| Botão primário e texto nos estados padrão, hover e pressionado | 5,53:1 | 5,23:1 |
| Links e superfícies | 6,11:1 | 7,72:1 |
| Mensagens semânticas de sucesso, aviso e erro | 6,46:1 | 7,58:1 |
| Bordas de campo contra superfícies | 4,25:1 | 4,53:1 |
| Anel de foco contra superfícies | 5,52:1 | 7,72:1 |
