# 0004 — Exportações: legado mantido e ampliado conforme o Figma

## Status

Aceita — revisada em 2026-11-26 (a versão original dizia "mantida como está")

## Contexto

O painel legado exporta dados em duas telas: "Estudantes cadastrados" (exporta a grid de alunos, com registro de *followup* da exportação) e "Estagiários ativos" (exporta a grid de contratos, com cache de 1h).

O layout do Figma do `app-ie` amplia isso na tela de Estagiários ativos. Além de **exportar planilha**, passa a ter **exportar todos os contratos**, **exportar todas as declarações de matrícula** (com confirmação quando algum estagiário não tem declaração anexada) e **baixar documentos** por linha da tabela.

## Decisão

- Mantêm-se as exportações do legado: grid de alunos com registro de *followup*, e grid de estagiários com cache de 1h.
- Entram também as exportações novas do Figma: todos os contratos, todas as declarações de matrícula e download de documentos por estagiário.
- Tudo é consumido pela API do Laravel, conforme [0001](0001-app-ie-consome-apenas-laravel.md).

## Consequências

- As exportações novas não existem no legado. Exigem endpoints novos no Laravel e uma definição do back sobre volume e tempo de geração. Pode ser necessário gerar de forma assíncrona.
- O diálogo de declarações faltantes exige que o Laravel informe quantos estagiários não têm declaração anexada.
- Sem mudança de schema (ver [0003](0003-reaproveitar-modelo-de-dados-existente.md)).
