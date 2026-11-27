# 0003 — Reaproveitar o modelo de dados existente, sem mudança de schema

## Status

Proposto. Os pontos em aberto listados abaixo precisam ser resolvidos antes da aprovação.

## Contexto

O Laravel já modela boa parte do domínio necessário:

- `College` (`app/Models/College.php`): tabela `escolas`, com relações `country()` e `city()`.
- `Campus` (`app/Models/Campus.php`): estende `Mappers/Campi`.
- `Contract` (`app/Models/Contract.php`): já tem escopo por escola, com `college()`, `getContracts(..., $college_id)`, `scopeByCollege()` e `contractBelongsCollege()`.

Falta uma peça: o painel legado lista "estudantes cadastrados" considerando a escola **e suas escolas filhas** (hierarquia via coluna `parent`, hoje só usada no Zend). Nenhuma relação `parent`/`children` existe em `College.php` no Laravel, e nenhum código do Laravel referencia a coluna `parent` (a existência dela no banco veio do legado e **não foi verificada no schema**).

Foi levantada a possibilidade de mudar o modelo de dados (nova forma de representar a hierarquia e/ou uma tabela de vínculo Zitadel↔escola) em paralelo com outros desenvolvedores, mas a discussão está em andamento e seu impacto nos três consumidores do banco (Zend, Laravel e o SICE-2, que lê o mesmo Postgres via `postgres-contract.repository.ts`/`postgres-company.repository.ts`) não foi mapeado.

## Alternativas consideradas

| Alternativa | Por que não agora |
|---|---|
| Mudar o schema da hierarquia (nova tabela ou coluna) | Impacto em Zend e SICE-2 ainda não mapeado; discussão em andamento |
| Sem hierarquia (só a escola do login) | O legado lista escola e filhas, então seria regressão de funcionalidade |
| **Ler a coluna `parent` existente com relações Eloquent** | **Escolhida**: aditiva e sem mudança de dado |

## Decisão

Na primeira versão do `app-ie`, nenhuma alteração de schema é feita. O modelo existente (`escolas`, `campus`, `contratos`, incluindo a coluna `parent`) é reaproveitado.

A única adição é de código: criar em `College.php` as relações Eloquent `parent()` e `children()` lendo a coluna `parent`, para viabilizar a listagem hierárquica.

Se a discussão em andamento concluir que uma mudança de schema é necessária, esta ADR é revisitada antes de qualquer alteração, considerando o impacto no Zend e no SICE-2, não só no Laravel.

## Consequências

- Nenhum risco de quebrar Zend ou SICE-2 nesta versão, já que nenhuma tabela ou coluna muda.
- As relações novas são aditivas e de baixo risco.
- Mantém o `app-ie` v1 desacoplado de uma decisão arquitetural maior ainda em discussão.
- **Custo:** listar "escola e filhas" exige filtro por vários IDs ou consulta recursiva, com impacto em desempenho que não foi medido.

## Pontos em aberto

1. **Profundidade e ciclos.** Quantos níveis de hierarquia existem hoje em produção? Há risco de ciclo (escola que é filha de si mesma)? A consulta limita a profundidade?
2. **Escola filha × `Campus`.** O Figma filtra por campus, e o legado já tem `Campus` separado. Quando algo é escola filha e quando é campus?
3. **Coluna `parent`.** Confirmar no banco que ela existe e está preenchida de forma consistente.
4. **Responsável e prazo** da discussão paralela sobre o modelo. Hoje não há dono nem data, e sem isso a ressalva "se concluir que precisa mudar" não tem gatilho.
