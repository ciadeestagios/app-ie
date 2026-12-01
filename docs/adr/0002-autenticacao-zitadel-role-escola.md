# 0002 — Autenticação via Zitadel com role `escola`

## Status

Proposto, aguardando a revisão do time em pull request. Não há mais ponto de decisão em aberto.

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
| Resolver a IE pelo domínio do e-mail do usuário (a parte depois do `@`), como o painel de empresa | 4.127 das 5.527 IEs com e-mail em domínio próprio dividem esse domínio com outras. A regra decidiria sozinha para ~1.400 e, sem salvaguarda, ligaria a pessoa a uma IE qualquer entre dezenas. Com uma pessoa por IE ela não é necessária |
| Keycloak, como no painel anterior | O ecossistema novo usa Zitadel; o painel anterior nunca foi à produção |
| **Zitadel + perfil de acesso próprio da escola + acesso pelo e-mail cadastrado da IE (`escolas.email`)** | **Escolhida**: é o mesmo vínculo do legado e dispensa resolver por domínio |

## Decisão

O login do `app-ie` é feito via Zitadel SSO (mesmo fluxo OAuth/PKCE do `Api/AuthController.php`), com uma nova role `escola` reconhecida pelo `SsoRoleMap`.

**Por enquanto, há uma pessoa por IE**: o responsável pelos contratos de estágio, identificado pelo e-mail cadastrado em `escolas.email`, como no legado. Ela vê **todos os campus da IE** (`campus.escola`); o `collegeId` do token é o da IE, e o filtro por campus é só uma opção de tela. Mais de uma pessoa por IE fica para uma decisão futura.

**E-mail repetido.** O mesmo funcionário pode estar cadastrado em mais de uma IE (105 e-mails se repetem hoje entre as ativas). Nesse caso ele vê as informações **das IEs em que está cadastrado**, ou seja, as que têm o e-mail dele. O metadado do token passa a carregar a lista de ids (`collegeIds`), e o Laravel escopa todas as rotas por essa lista, nunca por id vindo do cliente. Para isso, a busca por e-mail do legado devolve todas as IEs correspondentes (hoje `SsoFindLegacyUser` usa `first()`) e compara o e-mail sem diferenciar maiúsculas de minúsculas.

O provisionamento segue o molde do `SsoJitProvisioning` usado para `empresa`, mas a IE é identificada **pelo e-mail cadastrado em `escolas.email`**, o mesmo do legado. No primeiro login, a migração preguiçosa (abaixo) acha a IE por esse e-mail, cria o usuário no Zitadel e grava o `collegeId` dela. Os próximos logins usam o metadado `collegeId`. O sistema **não** resolve a IE pelo domínio do e-mail do usuário (a parte depois do `@`), como o `empresa` faz com `Company::findCompanyByEmailOrDomain`. Esse domínio nada tem a ver com o endereço do site do `app-ie`, que ainda será definido (algo como `ies.ciadeestagios.com.br`).

As rotas consumidas pelo `app-ie` usam um **perfil de acesso próprio da escola** (nome provisório `college-profile`), separado de `company-profile`. O `college_id` vem sempre do token, e nenhuma rota aceita `college_id` nem flags como `is_college` vindos do cliente. As rotas da tabela acima são substituídas por rotas escopadas pela escola do token.

Antes de alterar `SsoRoleMap` e `SsoJitProvisioning`, o fluxo atual de `empresa` ganha testes automatizados que o protejam. A generalização entra sem mudar o comportamento de `empresa`.

**Migração das contas.** As contas das escolas migram do mesmo jeito que as da empresa: **de forma preguiçosa, no primeiro login**, sem carga em massa nem convite. Quando o usuário tenta entrar e o Zitadel não o conhece, o Zitadel chama o `SsoMigrationAction` do Laravel por Actions. Esse endpoint só aceita chamadas com `Zitadel-Signature` válido (timestamp com no máximo 60 segundos de diferença, senão 401). Ele procura o usuário no legado pelo e-mail, cria o usuário no Zitadel sem senha (e-mail verificado, metadados e role do legado), confere a senha digitada com o hash do legado e, se bater, grava a senha no Zitadel. Se não bater, o login falha. A role e o vínculo com a IE também vêm da migração: ao reconhecer o e-mail da base, o Zitadel passa a tratar o usuário como `escola` e grava o `collegeId` dele. Hoje o `SsoMigrationAction` atribui a role de `$user->role?->nome` (ou `visitante`) e grava `companyId`, e `College` não tem nenhum dos dois, então a escola sairia como `visitante` e sem `collegeId`. O Laravel precisa atribuir `escola` e gravar `collegeId` (o id da IE) quando o usuário vier de `escolas`. Depois disso o Laravel não guarda mais a senha. Hoje essa busca (`SsoFindLegacyUser`) consulta só `Admin`, `Student`, `UserKeycloak` e `Supervisor`, **não consulta escola**. A fonte do usuário da escola é a **própria tabela `escolas`** do nosso banco: o login do painel Zend (`AuthController::escolasAction`) autentica por `escolas.email` e confere `password_hash` com `crypt(?, password_hash)` do Postgres. Para a escola entrar no fluxo, o Laravel acrescenta `College` à busca por e-mail e o `SsoMigrationAction` passa a ler `password_hash` dela. O hash é bcrypt gerado por `crypt(..., gen_salt('bf'))`, o mesmo que o `Supervisor` já usa. Na consulta de produção (2026-12-01), os 6.873 hashes têm prefixo `$2a$`. O `Hash::check` os aceita, porque o Laravel não define `hashing.bcrypt.verify` e o padrão é `false`, e o `password_verify` do PHP valida `$2a$`.

Dados de produção (2026-12-01): 5.845 escolas ativas, 5.844 com e-mail e senha, ou seja, **1 ativa sem e-mail não migra**. Há **105 e-mails repetidos** entre escolas ativas, e o `SsoFindLegacyUser` pega o primeiro registro (`first()`). Para esses e-mails o login poderia ligar o usuário à escola errada, então, quando o e-mail corresponder a mais de uma IE, a busca não deve escolher uma (ver ponto em aberto 1).

**E-mail que não está na base.** Quem tenta entrar com um e-mail que não existe em `escolas.email` (inclui a IE que hoje não tem e-mail cadastrado) não é migrado nem recebe a role `escola`. A IE entra em contato com a equipe da Companhia para fazer o cadastro, e a partir daí a equipe decide o que fazer. Não há autocadastro nem aprovação automática no `app-ie`.

**Plano B.** Se o login novo falhar no corte, o painel antigo do Zend é trazido de volta (ver [0006](0006-corte-unico-para-o-app-ie.md)). A senha do legado continua em `escolas.password_hash`, então o login do Zend segue funcionando. Uma senha trocada no Zitadel **não** volta para o Zend: quem trocar no `app-ie` e voltar ao painel antigo usa a senha antiga.

Trocar a senha é feito por uma tela do `app-ie` que chama um endpoint do Laravel, o qual altera a senha no Zitadel. O Laravel não guarda senha.

## Consequências

- Reaproveita a infraestrutura de SSO e provisionamento validada em produção para `empresa`.
- A escola não tem mais senha própria no Laravel nem no Zend. Convites, reset de senha e 2FA ficam no Zitadel.
- Não adiciona entrada em `Traits_Auth`, que fica reservado aos fluxos legados.
- **Custo:** exige generalizar `SsoRoleMap` e `SsoJitProvisioning`, código compartilhado com `empresa`, o que traz risco de regressão. Exige também um perfil novo em `ProtectedRoutes` e a troca das rotas da tabela acima.
- **Custo:** só a pessoa cujo e-mail está cadastrado em `escolas.email` entra. Outra pessoa da mesma IE não é reconhecida até haver decisão sobre mais de uma pessoa por IE.
- **Risco aceito:** quem controla a caixa de e-mail cadastrada acessa os dados da IE e de todos os campus dela. Trocar o e-mail da IE passa a trocar quem tem acesso.
- **Migração preguiçosa:** não há convite em massa nem trabalho no dia do corte. Em troca, só migra quem entra. Escola que nunca entrar não ganha conta, e **a senha do legado vale na primeira entrada**, então quem esqueceu a senha antiga depende do reset do Zitadel (que só funciona depois que o usuário existe lá).
- O login do `app-ie` passa a depender da disponibilidade do Zitadel.
