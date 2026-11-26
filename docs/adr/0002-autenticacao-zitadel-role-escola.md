# 0002 — Autenticação via Zitadel com role `escola`

## Status

Aceita

## Contexto

O painel legado autentica a instituição de ensino via uma role própria (`escola`) no `AuthController` do Zend, usando o mecanismo genérico de crypt (`Traits_Auth`/`password_hash` via `crypt()`). O Laravel replica esse mesmo tipo de mecanismo legado em `Traits_Auth.php`, hoje só com entradas para `student` e `company`/`empresa` — sem entrada para `escola`.

Por outro lado, o Laravel já tem um fluxo de SSO corporativo maduro via Zitadel (`Api/AuthController.php` + Socialite), usado hoje para colaboradores internos e para o painel `empresa`:

- `SsoRoleMap` classifica a role recebida do Zitadel (`COMPANY_ROLES`, `ADMIN_ROLES`, etc.) e decide o guard e se precisa de aprovação manual.
- `SsoJitProvisioning::handle()` é o provisionamento just-in-time: resolve a entidade (hoje, a `Company`, por `companyId` ou por e-mail/domínio), cria/atualiza o registro de contato local (`Supervisor`, N:N com `companies`), e grava o id resolvido de volta como metadado do usuário no Zitadel (`companyId`), acelerando logins futuros.

Esse padrão já resolve exatamente o problema que o `app-ie` tem: autenticar alguém e garantir que ele só acesse os dados de uma entidade específica (no caso, uma escola).

A alternativa óbvia — estender `Traits_Auth` com uma entrada `college`/`crypt()` igual a `student`/`company` — foi considerada, mas rejeitada: mantém senha própria fora do SSO corporativo e não aproveita o provisionamento/escopo já existente.

## Decisão

O login do `app-ie` é feito via Zitadel SSO (mesmo fluxo OAuth/PKCE do `Api/AuthController.php`), com uma nova role `escola` reconhecida pelo `SsoRoleMap`.

O provisionamento segue o mesmo molde do `SsoJitProvisioning` usado para `company`: ao autenticar, resolve o `College` correspondente (por metadado `collegeId` no Zitadel, com fallback por e-mail/domínio), cria/atualiza o registro de contato local vinculado à escola, e grava `collegeId` como metadado do usuário no Zitadel para acelerar os próximos logins.

Todas as rotas da API do Laravel consumidas pelo `app-ie` são escopadas por esse `college_id` resolvido no login — nunca aceitam um `college_id` arbitrário vindo do cliente.

## Consequências

- Reaproveita 100% a infraestrutura de SSO, provisionamento e escopo já validada em produção para `empresa`, só generalizando os pontos (`SsoRoleMap`, `SsoJitProvisioning`) que hoje são específicos de `company`.
- A instituição de ensino não tem mais senha própria dentro do Laravel/Zend — login passa a ser 100% gerenciado no Zitadel (convites, reset de senha, 2FA, etc. ficam de graça).
- Não adiciona nenhuma entrada nova em `Traits_Auth` — esse trait fica reservado para os fluxos legados (`student`/`company`) que ainda não migraram para Zitadel.
- Depende de generalizar `SsoRoleMap`/`SsoJitProvisioning` para suportar `College` além de `Company` — é trabalho de backend no Laravel, não no `app-ie`.
