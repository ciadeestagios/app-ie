# 0007 — Migrar as contas das IEs no primeiro login

## Status

Proposto, aguardando a revisão do time em pull request.

## Contexto

As contas das IEs existem só no legado: o login do Zend (`AuthController::escolasAction`) autentica por `escolas.email` e confere `password_hash` com `crypt(?, password_hash)` do Postgres. O `app-ie` autentica pelo Zitadel ([0002](0002-autenticacao-zitadel-role-escola.md)), então essas contas precisam existir lá, com a senha que a IE já usa.

O `empresa` já resolve isso por **migração preguiçosa**: quando o Zitadel não conhece o usuário, chama o `SsoMigrationAction` do Laravel por Actions. O endpoint só aceita `Zitadel-Signature` válido (timestamp com no máximo 60 segundos de diferença, senão 401). Mas ele não serve para a escola como está:

- `SsoFindLegacyUser` consulta só `Admin`, `Student`, `UserKeycloak` e `Supervisor`, **não `College`**, e devolve o primeiro registro (`first()`).
- A role vem de `$user->role?->nome` (ou `visitante`) e o metadado gravado é `companyId`. `College` não tem nenhum dos dois, então a escola sairia `visitante` e sem vínculo.

Dados de produção (2026-12-01): 5.845 escolas ativas, 5.844 com e-mail e senha (**1 ativa sem e-mail não migra**). Os 6.873 hashes têm prefixo `$2a$`, bcrypt gerado por `crypt(..., gen_salt('bf'))`, o mesmo que o `Supervisor` usa. O `Hash::check` os aceita, porque o Laravel não define `hashing.bcrypt.verify` (padrão `false`) e o `password_verify` do PHP valida `$2a$`. Há **105 e-mails repetidos** entre as ativas.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Convite em massa por e-mail antes do corte | Trabalho de envio e acompanhamento no corte, e a IE teria de criar senha nova |
| `app-ie` autenticar direto na base do legado | Contraria a [0002](0002-autenticacao-zitadel-role-escola.md) e manteria senha fora do Zitadel |
| **Migração preguiçosa no primeiro login, como no `empresa`** | **Escolhida**: sem carga em massa e sem convite |

## Decisão

As contas migram **no primeiro login**. O Zitadel não conhece o usuário e chama o `SsoMigrationAction`, que procura a IE pelo e-mail, cria o usuário no Zitadel sem senha (e-mail verificado, metadados e role), confere a senha digitada com `escolas.password_hash` e, se bater, grava a senha no Zitadel. Se não bater, o login falha. Depois disso o Laravel não guarda mais a senha, e os próximos logins usam o metadado `collegeId`.

Para isso o Laravel muda:

- `SsoFindLegacyUser` passa a consultar `College`, comparar o e-mail sem diferenciar maiúsculas de minúsculas e **devolver todas as IEs correspondentes**, em vez de escolher a primeira.
- O `SsoMigrationAction` lê `password_hash` da escola, atribui a role `escola` e grava `collegeId` com a lista de ids das IEs (`collegeIds`, ver 0002).

**E-mail que não está na base** (inclui a IE ativa sem e-mail) não é migrado nem recebe a role `escola`. A IE entra em contato com a equipe da Companhia, que decide o que fazer. Não há autocadastro nem aprovação automática.

**Se o login novo falhar no corte,** o painel do Zend volta ([0006](0006-corte-unico-para-o-app-ie.md)). A senha do legado segue em `escolas.password_hash`, então o login do Zend continua funcionando. Uma senha trocada no Zitadel **não** volta para o Zend: quem trocar no `app-ie` e voltar ao painel antigo usa a senha antiga.

## Consequências

- Não há convite em massa nem trabalho de migração no dia do corte.
- Só migra quem entra. IE que nunca entrar não ganha conta.
- **Custo:** a senha do legado vale só na primeira entrada. Quem esqueceu a senha antiga depende do reset do Zitadel, que só funciona depois que o usuário existe lá.
- **Custo:** mexe em código compartilhado com `empresa` (`SsoFindLegacyUser`, `SsoMigrationAction`), por isso o fluxo de `empresa` precisa de testes antes (ver 0002).
- **Código fora da decisão:** o login por `crypt()` do Zend continua válido durante a janela de volta da [0006](0006-corte-unico-para-o-app-ie.md) e sai junto com o painel.
