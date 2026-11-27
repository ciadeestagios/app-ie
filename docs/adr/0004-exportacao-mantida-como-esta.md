# 0004 — Exportação mantida como está

## Status

Obsoleto, substituído pelo ADR-0005 (ver [0005](0005-exportacoes-ampliadas-conforme-figma.md)), em 2026-11-26. O texto abaixo é o original, preservado como histórico.

## Contexto

O painel legado exporta dados em duas telas: "Estudantes cadastrados" (exporta a grid de alunos, com registro de *followup* da exportação) e "Estagiários ativos" (exporta a grid de contratos, com cache de 1h). Essa mecânica de exportação não foi identificada como um problema a resolver nesta rodada — ao contrário de autenticação e dados, que tinham decisões arquiteturais reais em aberto.

## Decisão

O comportamento de exportação do painel legado é mantido como está: mesmas telas exportáveis, mesmo registro de *followup* para a exportação de estudantes, mesma política de cache de 1h para a exportação de estagiários. O `app-ie` reimplementa essas exportações consumindo a API do Laravel (conforme [0001](0001-app-ie-consome-apenas-laravel.md)), sem alterar o que é exportado ou as regras de cache/registro associadas.

## Consequências

- Nenhum levantamento adicional de requisitos é necessário para a exportação nesta fase — ela é tratada como um requisito já fechado, herdado do legado.
- Se a Laravel API ainda não expuser essas exportações, isso é trabalho de backend a ser adicionado (seguindo 0001), não uma mudança de comportamento.
