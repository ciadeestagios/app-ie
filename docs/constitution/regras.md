# Constituição do app-ie

Regras que valem para todas as entregas do projeto. Cada regra é curta e verificável, com uma linha de motivo e o ADR de origem.

Uma regra que vem de um ADR `Proposto` entra junto com ele e só passa a valer quando o ADR for `Aprovado`. Se o ADR for `Rejeitado`, a regra é removida. Toda mudança nesta pasta é feita por pull request revisada pelo time.

## Integração com o back-end

1. O `app-ie` não deve chamar o Zend (`ciadeestagios`/`app-sgce-legacy`), nem para leitura nem para escrita.
   Motivo: o painel novo não pode depender do sistema que será aposentado. ADR: [0001](../adr/0001-app-ie-consome-apenas-laravel.md).
2. O navegador não deve chamar o Laravel diretamente. Toda chamada passa pelas rotas do próprio `app-ie` (`/api/bff/*`), que repassam o token da sessão.
   Motivo: o token não fica exposto ao navegador e o padrão é o mesmo do `empresa`. ADR: [0001](../adr/0001-app-ie-consome-apenas-laravel.md). *Depende da confirmação do BFF nessa ADR.*

## Escopo por escola

3. O `app-ie` não deve enviar `college_id` nem `is_college` em nenhuma requisição, e o BFF deve descartar esses parâmetros se vierem do navegador.
   Motivo: a escola vem do token, e um valor escolhido pelo cliente permite ver dados de outra escola. ADR: [0002](../adr/0002-autenticacao-zitadel-role-escola.md).

## Como verificar

- Regras 1 e 2: teste que falha se algum arquivo em `src/` (fora do BFF) usar `API_URL` ou uma URL do Zend.
- Regra 3: teste do BFF que envia `college_id` e `is_college` e confirma que não chegam ao Laravel (Task 4 do plano da Fase 0).
