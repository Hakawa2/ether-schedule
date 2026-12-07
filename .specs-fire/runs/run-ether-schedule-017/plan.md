---
run: run-ether-schedule-017
work_item: agenda-publica-e-perfis
intent: refatoracao-visual-stitch
mode: confirm
checkpoint: plan
---

# Plano da agenda pública e dos perfis

## Abordagem

Aplicar a navegação e a composição editorial da Home do Stitch. Reusar as três artes originais do leque em arquivos locais otimizados. Separar a grade de etapas da seção de lojas e filtrar etapas por lojas publicadas, usando o parâmetro existente da consulta antes da paginação.

Manter dois cards por linha no desktop para as etapas e uma grade de até três para as lojas. Preservar os carrosséis com toque e teclado em telas estreitas. Organizar os cards com título, loja, data, preço e as ações já existentes.

Usar o mesmo perfil no catálogo público e na prévia do painel. Reorganizar capa, logo, contato e horários usando o tamanho do próprio componente, a paleta salva e os estados de carregamento correspondentes.

## Verificação

Validar 320, 390 e 1440 CSS px em dois temas com dados de teste. Cobrir carrosséis, filtro, paginação, erro e estados vazios, publicação, perfil e prévia, além dos testes e do build.
