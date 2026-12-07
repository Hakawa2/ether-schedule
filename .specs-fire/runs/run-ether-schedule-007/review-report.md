# Code Review Report

**Run** run-ether-schedule-007  
**Intent** layout-agenda-ether  
**Reviewed** 2026-12-06

## Summary

Revisão de inicialização, armazenamento, tokens, estados dos controles, tipografia, portais e regressão dos fluxos de acesso e inscrição.

## Findings and Verification

| Antes | Depois | Motivo |
| --- | --- | --- |
| Tema aplicado na entrada do React | Preferência lida no HTML e resolvida pelo CSS | A folha de estilos resolve a cor correta antes de a interface montar. |
| Paleta escura parcialmente duplicada no painel | Tokens definidos no documento e herdados por portais | Ao trocar de tema, agenda, painel e sobreposições usam as mesmas cores. |
| Controles pequenos com transições genéricas | Área de 44 px, foco sólido e estados por cor | O alvo é alcançável por toque e a ativação não espera movimento. |
| Linhas implícitas no grid do acesso | Cabeçalho de altura natural e conteúdo na linha restante | Elimina o deslocamento medido quando o login substitui o estado de carregamento no celular. |
| Montserrat ausente e Geist com troca tardia | Fontes locais pré-carregadas, com fallback estável para carregamentos lentos | Mantém a leitura disponível e evita salto tardio de tipografia. |

Build, testes existentes e cenários controlados no Edge aprovados. Ver detalhes e medidas no [relatório de testes](test-report.md).
