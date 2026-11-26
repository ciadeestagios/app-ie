# 0003 — Reaproveitar o modelo de dados existente, sem mudança de schema

## Status

Aceita

## Contexto

O Laravel já modela boa parte do domínio necessário para o painel de instituição de ensino:

- `College` (`app/Models/College.php`) — tabela `escolas`, com relações `country()`/`city()`.
- `Campus` (`app/Models/Campus.php`) — estende `Mappers/Campi`.
- `Contract` (`app/Models/Contract.php`) — já tem escopo por escola pronto: `college()`, `getContracts($college_id)`, `getContractInfos($college_id)`, `scopeByCollege()`, `contractBelongsCollege()`.

Falta, porém, uma peça: o painel legado lista "estudantes cadastrados" considerando a escola **e suas escolas filhas** (hierarquia via coluna `parent`, hoje só usada no Zend). Hoje nenhuma relação `parent`/`children` existe em `College.php` nem em `Mappers/Colleges.php` no Laravel — ela precisa ser adicionada.

Foi levantada a possibilidade de uma mudança maior no modelo de dados (nova forma de representar a hierarquia escola-pai/escola-filha, e/ou uma tabela de vínculo Zitadel↔escola) em paralelo com outros desenvolvedores, mas essa discussão ainda está em andamento e seu impacto nos três consumidores do banco (Zend, Laravel e o novo SICE-2, que lê o mesmo Postgres diretamente via `postgres-contract.repository.ts`/`postgres-company.repository.ts`) ainda não foi mapeado.

## Decisão

Para a primeira versão do `app-ie`, nenhuma alteração de schema é feita. O modelo de dados existente (`escolas`, `campus`, `contratos`, incluindo a coluna `parent` já existente em `escolas`) é reaproveitado como está.

A única adição necessária é de código, não de dado: criar em `College.php` as relações Eloquent `parent()`/`children()` lendo a coluna `parent` já existente, para viabilizar a listagem hierárquica de estudantes.

Se, durante o desenvolvimento, a discussão em andamento sobre o modelo de hierarquia concluir que uma mudança de schema é necessária, esta ADR é revisitada e atualizada antes de qualquer alteração — considerando explicitamente o impacto no Zend e no SICE-2, não só no Laravel.

## Consequências

- Nenhum risco de quebrar o Zend ou o SICE-2 nesta primeira versão, já que nenhuma tabela/coluna muda.
- A relação `parent()`/`children()` nova em `College.php` é aditiva e de baixo risco — não implica mudança de dado, só uma forma nova de lê-lo.
- Mantém o escopo do `app-ie` v1 pequeno e desacoplado de uma decisão arquitetural maior (hierarquia de escolas) que ainda está sendo discutida fora deste projeto.
