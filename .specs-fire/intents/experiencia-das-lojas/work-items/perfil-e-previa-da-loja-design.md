---
work_item: perfil-e-previa-da-loja
intent: experiencia-das-lojas
created: 2026-12-06
mode: validate
checkpoint_1: approved
---

# Design: Prévia e personalização do perfil da loja

## Summary

Compor o perfil público e a prévia com a mesma apresentação. O banner cobre toda a faixa superior e o logo quadrado cruza sua borda inferior. O formulário usa horários semanais de 24 horas.

## Scope

- Perfil público da loja com imagens, identificação, contatos, horário semanal e três cores opcionais.
- Prévia dentro do cadastro, com valores ainda não salvos e imagens selecionadas no dispositivo.
- Campos de abertura e fechamento em `HH:mm` e a cópia de um dia para outros no item de horários.

## Key Decisions

| Decisão | Escolha | Motivo |
| --- | --- | --- |
| Imagens | Banner com corte central na largura disponível e logo encaixado em um quadrado | Mantém a composição de um perfil e preserva a proporção da marca. |
| Horários | Entrada de hora e minuto em 24 horas, com aceitação de quatro dígitos e normalização | Um calendário seleciona datas, enquanto este cadastro define horários semanais. |
| Cores | Cor primária para links e destaque, secundária para a superfície e texto para o conteúdo | Substituições ficam restritas ao perfil. Campos vazios usam os tokens do tema ativo. |
| Validação | Hexadecimal com seis dígitos e contraste de 4,5:1 para texto e links nos dois temas | Evita salvar combinações ilegíveis e mantém a prévia utilizável durante a edição. |
| Publicação | Seleção por coluna sujeita à política existente de lojas publicadas | Permite ler os dados do perfil sem conceder acesso aos campos administrativos. |

## Data Models Affected

Três colunas opcionais de cor em `public.stores`. O formato de horários semanal e os caminhos de imagem existentes são reutilizados.

## Technical Approach

```text
Cadastro autorizado → StoreProfile com dados locais e imagens de prévia
Rota pública → SELECT de colunas do perfil com RLS → StoreProfile
Salvar → admin_save_store existente → validação, revisão e persistência
```

## Risks & Mitigations

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| Publicação de campos internos | Exposição de dados | Gravar somente via RPC autorizado e testar privilégios das colunas e visibilidade de rascunhos. |
| Assets locais ou seleções antigas | Vazamento de memória ou prévia incorreta | Liberar URLs temporárias ao trocar o arquivo e após desmontar. |
| Dados legados e clientes antigos | Atributos vazios ou perda de personalização | Cores nulas, apresentação padrão e manutenção de cores omitidas pelo cliente antigo. |

## Implementation Checklist

- [ ] Criar e testar a migração e a política de leitura por coluna.
- [ ] Compartilhar banner, logo e dados do perfil entre prévia e rota pública.
- [ ] Validar cores e horários e persistir pelo fluxo de salvamento existente.
- [ ] Verificar responsividade, autorização, foco e equivalência da prévia e da publicação.
