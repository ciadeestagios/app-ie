# 0002 — Autenticação via Zitadel com role `escola`

## Status

Proposto. A direção está decidida (Zitadel, role `escola`, perfil de acesso próprio), mas os pontos listados em "Pontos em aberto" bloqueiam o corte. A ADR passa a `Aprovado` quando eles estiverem resolvidos.

## Contexto

O painel legado autentica a instituição de ensino via uma role própria (`escola`) no `AuthController` do Zend, usando o mecanismo genérico de crypt (`Traits_Auth`/`password_hash` via `crypt()`). O Laravel replica esse mecanismo em `Traits_Auth.php`, hoje só com entradas para `student` e `company`, sem entrada para `escola`.

O Laravel já tem um fluxo de SSO corporativo via Zitadel (`Api/AuthController.php` + Socialite), usado hoje para colaboradores internos e para o painel `empresa`:

- `SsoRoleMap` classifica a role recebida do Zitadel (`ADMIN_ROLES`, `COMPANY_ROLES = ['empresa']`, `SUPERVISOR_ROLES`) e decide o guard e se precisa de aprovação manual. Não há `escola`.
- `SsoJitProvisioning::handle()` faz o provisionamento just-in-time. Para `empresa`, resolve a `Company` por `companyId` ou, na falta dele, **por e-mail ou domínio** (`Company::findCompanyByEmailOrDomain`), cria ou atualiza o `Supervisor` e grava `companyId` como metadado do usuário no Zitadel (`SsoAssignMetadataOnProvider`).
- `ProtectedRoutes` autoriza o perfil `company-profile` apenas para a role `empresa`. As rotas de contratos tratam `profile->identity` como `company_id`.

As rotas de escola que existem hoje no Laravel são rascunhos do painel anterior, com a escola fixa no código ou escolhida pelo cliente:

| Rota | Onde | Problema |
|---|---|---|
| `GET /colleges/students` | `CollegeController::listStudents` | `college_id = 4464` fixo |
| `GET /colleges/agreements` | `CollegeController` (agreements) | `college_id = 2999` fixo |
| `GET /contracts/paginate` | `ContractController::listContracts` | `is_college` vindo do cliente escolhe 2999 |
| `GET /contracts/export` | `ContractController::exportContracts` | mesma flag `is_college` |
| `GET /contracts/{id}` | `ContractController::getDetails` | mesma flag `is_college` |
| recessos do contrato | `RecessController::listRecessesByContract` | mesma flag `is_college` |

Esse padrão (SSO + provisionamento + escopo por entidade) resolve o problema que o `app-ie` tem: autenticar alguém e garantir que só acesse os dados de uma entidade específica, no caso uma escola.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Entrada `college` em `Traits_Auth` com `crypt()`, como `student`/`company` | Mantém senha própria fora do SSO corporativo e não aproveita provisionamento nem escopo existentes |
| Reutilizar `company-profile` aceitando a role `escola` | O código de contratos trata a identidade do token como `company_id`: uma escola seria tratada como empresa, com risco de acesso a dados de outra entidade |
| Casar só por e-mail exato, sem domínio | Mais seguro, mas exige cadastrar o e-mail de cada pessoa de cada escola. O produto prefere o comportamento do painel de empresa |
| Keycloak, como no painel anterior | O ecossistema novo usa Zitadel; o painel anterior nunca foi à produção |
| **Zitadel + perfil de acesso próprio da escola + resolução pelo domínio do e-mail, como na empresa** | **Escolhida**, com a salvaguarda de ambiguidade descrita na Decisão |

## Decisão

O login do `app-ie` é feito via Zitadel SSO (mesmo fluxo OAuth/PKCE do `Api/AuthController.php`), com uma nova role `escola` reconhecida pelo `SsoRoleMap`.

O provisionamento segue o molde do `SsoJitProvisioning` usado para `empresa`. A escola é resolvida pelo metadado `collegeId` do Zitadel. Quando o metadado ainda não existe (primeiro acesso), o sistema resolve **pelo domínio do e-mail do usuário**, como o painel de empresa faz com `Company::findCompanyByEmailOrDomain`: extrai o domínio, ignora provedores públicos (`gmail.com`, `hotmail.com`, `yahoo.com`, `yahoo.com.br`, `outlook.com`, `icloud.com`, `live.com`, `msn.com`) e compara `@domínio` com os e-mails cadastrados na escola (`email` e `email_vagas`). Resolvida a escola, o sistema cria ou atualiza o registro de contato local e grava `collegeId` no Zitadel, e os próximos logins usam o metadado.

**Salvaguarda de ambiguidade (proposta, a confirmar).** O `empresa` escolhe a primeira correspondência (`orderBy id desc, first()`). Para escola isso é arriscado, porque universidades costumam ter várias escolas, filhas e campi no mesmo domínio. Quando o domínio corresponde a **mais de uma escola**, o sistema não escolhe: o usuário não entra em nenhuma escola e o acesso fica bloqueado até aprovação manual.

As rotas consumidas pelo `app-ie` usam um **perfil de acesso próprio da escola** (nome provisório `college-profile`), separado de `company-profile`. O `college_id` vem sempre do token, e nenhuma rota aceita `college_id` nem flags como `is_college` vindos do cliente. As rotas da tabela acima são substituídas por rotas escopadas pela escola do token.

Antes de alterar `SsoRoleMap` e `SsoJitProvisioning`, o fluxo atual de `empresa` ganha testes automatizados que o protejam. A generalização entra sem mudar o comportamento de `empresa`.

Trocar a senha é feito por uma tela do `app-ie` que chama um endpoint do Laravel, o qual altera a senha no Zitadel. O Laravel não guarda senha.

## Consequências

- Reaproveita a infraestrutura de SSO e provisionamento validada em produção para `empresa`.
- A escola não tem mais senha própria no Laravel nem no Zend. Convites, reset de senha e 2FA ficam no Zitadel.
- Não adiciona entrada em `Traits_Auth`, que fica reservado aos fluxos legados.
- **Custo:** exige generalizar `SsoRoleMap` e `SsoJitProvisioning`, código compartilhado com `empresa`, o que traz risco de regressão. Exige também um perfil novo em `ProtectedRoutes` e a troca das rotas da tabela acima.
- **Custo:** a resolução por domínio herda os limites do `empresa`. Usuário de escola com e-mail em provedor público (como `gmail.com`) não é associado e depende de aprovação manual. O domínio só vale se algum e-mail cadastrado da escola (`email`, `email_vagas`) usar esse domínio.
- **Risco aceito:** o domínio identifica a escola, não a pessoa. Qualquer conta Zitadel com a role `escola` e e-mail desse domínio passa a ver os dados da escola. A salvaguarda de ambiguidade reduz o risco de ligar à escola errada, mas não o elimina quando um único cadastro cobre o domínio inteiro.
- O login do `app-ie` passa a depender da disponibilidade do Zitadel.

## Pontos em aberto

Ainda não decididos. Precisam de resposta antes do corte:

1. **Migração das contas.** Como cada escola existente ganha conta no Zitadel antes do corte único: convite em massa, quem recebe e quando.
2. **Quem é o usuário.** Uma conta por escola ou várias pessoas por escola. Qual o registro de contato local, já que `Supervisor` é de empresa.
3. **Escola-pai e filhas.** Um usuário da escola-pai enxerga as filhas? Qual `collegeId` vale (ver [0003](0003-reaproveitar-modelo-de-dados-existente.md)).
4. **Rollback.** O que acontece se o provisionamento falhar no corte (ver [0006](0006-corte-unico-para-o-app-ie.md)).
5. **Quem concede a role `escola` e o `collegeId` no Zitadel**, e quem aprova o primeiro acesso quando o domínio é ambíguo ou público.
6. **Cobertura do domínio.** Quantas escolas têm e-mail cadastrado (`email`, `email_vagas`) em domínio próprio, e quantas só em provedor público? Isso mede quantos acessos cairão em aprovação manual no dia do corte.
