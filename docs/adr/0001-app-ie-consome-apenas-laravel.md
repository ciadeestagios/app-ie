# 0001 — app-ie consome apenas a API do Laravel

## Status

Aceita

## Contexto

O painel de Instituição de Ensino hoje existe apenas no Zend legado (`ciadeestagios`/`app-sgce-legacy`), no módulo `EscolasController` (ver `docs/FEATURES.md`). O `app-ie` nasce para substituir esse painel.

Já existe um precedente arquitetural claro no ecossistema: os painéis externos mais recentes (`estudante`, `carreira`, `empresa` — todos Next.js) não chamam o Zend. Eles falam exclusivamente com a API do Laravel (confirmado pelo domínio `adm.*` compartilhado entre o `APP_URL` do Laravel e o `API_URL` desses painéis). O Laravel, por sua vez, já tem boa parte do domínio de "escola" modelado (`College`, `Campus`, `Contract` com `college_id`/`scopeByCollege`).

O Zend segue recebendo correções pontuais (ex. validação de CNPJ em `Escola.php`), mas o próprio painel dedicado à instituição está congelado desde 2019–2022 — sinal de que é o alvo certo para aposentar, não para integrar.

## Decisão

O `app-ie` nunca chama o Zend (`ciadeestagios`/`app-sgce-legacy`) diretamente, nem para leitura nem para escrita. Toda a comunicação com o backend passa pela API do Laravel, seguindo o mesmo padrão já usado por `estudante`, `carreira` e `empresa`.

Qualquer funcionalidade do painel legado que dependa de algo que o Laravel ainda não expõe (ex. hierarquia pai/filha de escolas — ver [0003](0003-reaproveitar-modelo-de-dados-existente.md)) é construída como uma nova rota/endpoint no Laravel, nunca como uma chamada direta ao Zend a partir do `app-ie`.

## Consequências

- Reduz o Zend a um único consumidor de dados compartilhados a menos (ele continua existindo para os fluxos que ainda não foram migrados, mas não ganha mais um painel dependente dele).
- Features do painel legado sem equivalente hoje no Laravel exigem trabalho de backend no Laravel antes do frontend do `app-ie` poder implementá-las.
- Mantém consistência com o restante do ecossistema de painéis externos, facilitando reuso de padrões (auth, deploy, observabilidade) entre `app-ie`, `estudante`, `carreira` e `empresa`.
