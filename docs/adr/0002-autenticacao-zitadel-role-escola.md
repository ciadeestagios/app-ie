# 0002 — Autenticar a IE via Zitadel com a role `escola`

## Status

Proposto, aguardando a revisão do time em pull request.

## Contexto

O painel legado autentica a instituição de ensino (IE) por uma role própria (`escola`) no `AuthController` do Zend, com o mecanismo genérico de crypt (`Traits_Auth`). O Laravel replica esse mecanismo em `Traits_Auth.php`, só com entradas para `student` e `company`, sem `escola`.

O Laravel já tem um fluxo de SSO corporativo via Zitadel (`Api/AuthController.php` + Socialite), usado hoje por colaboradores internos e pelo painel `empresa`:

- `SsoRoleMap` classifica a role recebida do Zitadel (`ADMIN_ROLES`, `COMPANY_ROLES = ['empresa']`, `SUPERVISOR_ROLES`) e decide o guard. Não há `escola`.
- `SsoJitProvisioning::handle()` faz o provisionamento just-in-time e grava o `companyId` como metadado do usuário no Zitadel (`SsoAssignMetadataOnProvider`).
- `ProtectedRoutes` autoriza o perfil `company-profile` só para a role `empresa`. As rotas de contratos tratam `profile->identity` como `company_id`.

As rotas de escola que existem hoje no Laravel são rascunhos do painel anterior, com a escola fixa no código ou escolhida pelo cliente:

| Rota | Onde | Problema |
|---|---|---|
| `GET /colleges/students` | `CollegeController::listStudents` | `college_id = 4464` fixo |
| `GET /colleges/agreements` | `CollegeController` (agreements) | `college_id = 2999` fixo |
| `GET /contracts/paginate`, `GET /contracts/export`, `GET /contracts/{id}` | `ContractController` | `is_college` vindo do cliente escolhe 2999 |
| recessos do contrato | `RecessController::listRecessesByContract` | mesma flag `is_college` |

O problema do `app-ie` é autenticar alguém e garantir que só acesse os dados da(s) sua(s) IE(s). O SSO e o escopo por entidade que o `empresa` já usa resolvem isso.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Entrada `college` em `Traits_Auth` com `crypt()`, como `student`/`company` | Mantém senha própria fora do SSO corporativo e não aproveita provisionamento nem escopo existentes |
| Reutilizar `company-profile` aceitando a role `escola` | O código de contratos trata a identidade do token como `company_id`: uma escola seria tratada como empresa, com risco de acesso a dados de outra entidade |
| Resolver a IE pelo domínio do e-mail do usuário (depois do `@`), como o `empresa` | 4.127 das 5.527 IEs com e-mail em domínio próprio dividem esse domínio com outras. A regra decidiria sozinha para ~1.400 e ligaria a pessoa a uma IE qualquer. Com uma pessoa por IE não é necessária |
| Keycloak, como no painel anterior | O ecossistema novo usa Zitadel; o painel anterior nunca foi à produção |
| **Zitadel + perfil de acesso próprio da escola + acesso pelo e-mail cadastrado da IE (`escolas.email`)** | **Escolhida**: é o mesmo vínculo do legado e dispensa resolver por domínio |

## Decisão

O login do `app-ie` é feito via Zitadel SSO (mesmo fluxo OAuth/PKCE do `Api/AuthController.php`), com uma nova role `escola` reconhecida pelo `SsoRoleMap`. Usuários da Companhia de Estágios entram pela mesma tela de login do Zitadel, com as roles internas que já existem.

**Quem entra.** Por enquanto, uma pessoa por IE: o responsável pelos contratos de estágio, identificado pelo e-mail em `escolas.email`, como no legado. Ela vê **todos os campus da IE** (`campus.escola`); o filtro por campus é só uma opção de tela. Mais de uma pessoa por IE fica para uma decisão futura. Como a conta nasce da migração, ver [0007](0007-migrar-contas-das-ies-no-primeiro-login.md).

**E-mail repetido.** O mesmo funcionário pode estar cadastrado em mais de uma IE (105 e-mails se repetem entre as ativas). Ele vê as IEs em que está cadastrado: o metadado do token carrega a lista de ids (`collegeIds`) e o Laravel escopa todas as rotas por essa lista, nunca por id vindo do cliente.

**Perfil de acesso e escopo.** As rotas do `app-ie` usam um perfil próprio da escola (nome provisório `college-profile`), separado de `company-profile`. O escopo vem sempre do token, e nenhuma rota aceita `college_id` nem `is_college` do cliente. As rotas da tabela acima são substituídas por rotas escopadas pelo token.

**Sem domínio de e-mail.** O sistema não resolve a IE pelo domínio do e-mail, ao contrário do `empresa` (`Company::findCompanyByEmailOrDomain`). O endereço do site do `app-ie` (algo como `ies.ciadeestagios.com.br`) nada tem a ver com isso.

**Senha.** A troca de senha é uma tela do `app-ie` que chama um endpoint do Laravel, o qual altera a senha no Zitadel. O Laravel não guarda senha.

**Proteção do fluxo atual.** Antes de alterar `SsoRoleMap` e `SsoJitProvisioning`, o fluxo de `empresa` ganha testes automatizados. A generalização entra sem mudar o comportamento de `empresa`.

## Consequências

- Reaproveita a infraestrutura de SSO validada em produção para `empresa`.
- A escola não tem mais senha própria no Laravel nem no Zend. Convites, reset de senha e 2FA ficam no Zitadel.
- Não adiciona entrada em `Traits_Auth`, que fica reservado aos fluxos legados.
- **Custo:** generalizar `SsoRoleMap` e `SsoJitProvisioning`, código compartilhado com `empresa`, traz risco de regressão. Exige também um perfil novo em `ProtectedRoutes` e a troca das rotas da tabela.
- **Custo:** só entra quem tem e-mail em `escolas.email`. Outra pessoa da mesma IE não é reconhecida até haver decisão sobre mais de uma pessoa por IE.
- **Risco aceito:** quem controla a caixa de e-mail cadastrada acessa os dados da IE e de todos os campus dela. Trocar o e-mail da IE troca quem tem acesso.
- O login do `app-ie` passa a depender da disponibilidade do Zitadel.
- **Código fora da decisão:** `company-profile` e as rotas com `college_id` ou `is_college` do cliente continuam no Laravel até serem substituídas. O `app-ie` não as usa, e elas saem quando o painel do Zend for desligado.
