# 0003 — Reaproveitar o modelo de dados existente, sem mudar o schema

## Status

Proposto, aguardando a revisão do time em pull request.

## Contexto

O Laravel já modela boa parte do domínio necessário:

- `College` (`app/Models/College.php`): tabela `escolas`, com relações `country()` e `city()`.
- `Campus` (`app/Models/Campus.php`): estende `Mappers/Campi`.
- `Contract` (`app/Models/Contract.php`): já tem escopo por escola, com `college()`, `getContracts(..., $college_id)`, `scopeByCollege()` e `contractBelongsCollege()`.

Falta uma peça: o painel legado lista "estudantes cadastrados" considerando a escola **e suas escolas filhas** (hierarquia via coluna `parent`, hoje só usada no Zend). Nenhuma relação `parent`/`children` existe em `College.php` no Laravel, e nenhum código do Laravel referencia a coluna `parent` (a coluna existe em `escolas`, mas **nenhuma das 6.873 escolas tem `parent` preenchido em produção**, conforme consulta de 2026-12-01). Na prática não há escola filha nos dados: o legado, ao listar "escola e filhas", só devolve a própria escola.

A estrutura que existe é **IE → campus**: uma IE (linha de `escolas`) tem vários campus (`campus.escola` aponta para ela), e contratos e estudantes se ligam ao campus (`contratos.campus`, `estudantes.campus`). O filtro por campus do Figma usa essa relação, que o Laravel já lê (`Contract::campus()`, joins em `College`).

Foi levantada a possibilidade de mudar o modelo de dados (nova forma de representar a hierarquia e/ou uma tabela de vínculo Zitadel↔escola) em paralelo com outros desenvolvedores, mas a discussão está em andamento e seu impacto nos três consumidores do banco (Zend, Laravel e o SICE-2, que lê o mesmo Postgres via `postgres-contract.repository.ts`/`postgres-company.repository.ts`) não foi mapeado.

## Alternativas consideradas

| Alternativa | Por que não agora |
|---|---|
| Mudar o schema da hierarquia (nova tabela ou coluna) | Impacto em Zend e SICE-2 ainda não mapeado; discussão em andamento |
| Ler a coluna `parent` com relações Eloquent (`parent()`/`children()`) | Nenhuma escola tem `parent` preenchido em produção, então a relação não teria efeito agora |
| **Sem hierarquia: só as IEs do token, sem mudança de schema** | **Escolhida**: não há hierarquia nos dados, então não é regressão em relação ao legado |

## Decisão

Na primeira versão do `app-ie`, nenhuma alteração de schema é feita. O modelo existente (`escolas`, `campus`, `contratos`, incluindo a coluna `parent`) é reaproveitado.

Não se criam as relações `parent()` e `children()` em `College.php` agora: sem dado em `parent`, elas não teriam efeito. Se escolas passarem a ser ligadas por essa coluna, a relação entra junto com a feature que a usa.

Se a discussão em andamento concluir que uma mudança de schema é necessária, esta ADR é revisitada antes de qualquer alteração, considerando o impacto no Zend e no SICE-2, não só no Laravel.

## Consequências

- Nenhum risco de quebrar Zend ou SICE-2 nesta versão, já que nenhuma tabela ou coluna muda.
- Sem relações novas, o escopo do `app-ie` fica restrito às IEs do token (`collegeIds`, ver [0002](0002-autenticacao-zitadel-role-escola.md)), sem consulta recursiva.
- Mantém o `app-ie` v1 desacoplado de uma decisão arquitetural maior ainda em discussão.
- **Custo:** se a hierarquia vier a ser usada depois, o `app-ie` precisará de filtro por vários IDs ou consulta recursiva, o que fica fora desta versão. Grupos educacionais existem de fato (153 domínios com mais de uma escola), mas não estão ligados por `parent`.
