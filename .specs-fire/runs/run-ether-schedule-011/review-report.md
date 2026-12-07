# Code Review Report

**Run** run-ether-schedule-011  
**Intent** experiencia-das-lojas

| Antes | Depois | Motivo |
| --- | --- | --- |
| Perfil público com nome e logo | Capa em largura total, logo quadrado e dados de contato e horários | A loja tem identidade própria e os visitantes encontram as informações do perfil. |
| Imagens escolhidas sem a composição pública | Prévia usa a mesma apresentação e URLs locais descartadas no cleanup | A pessoa pode conferir as imagens com a composição final antes de salvar. |
| Paleta global | Três cores opcionais, com validação de contraste e fallback nos dois temas | Mantém a legibilidade da apresentação, inclusive com dados parciais. |
| Consulta pública limitada aos campos do catálogo | A rota da loja pede apenas as colunas públicas do perfil, sob a RLS de publicação | Preserva a proteção de rascunhos e campos administrativos. |

A migração mantém a autorização, a revisão concorrente e o fluxo de imagens do RPC existente. O teste SQL passou em banco descartável.
