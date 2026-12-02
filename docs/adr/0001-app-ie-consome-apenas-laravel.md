# 0001 — Consumir apenas a API do Laravel, via BFF

## Status

Proposto

## Contexto

O painel de Instituição de Ensino em uso hoje é o do Zend legado (`ciadeestagios`/`app-sgce-legacy`), no módulo `EscolasController` (ver `docs/FEATURES.md`). O `app-ie` nasce para substituir esse painel.

Houve uma tentativa anterior em Next.js (`instituicao-de-ensino`, antd e Keycloak, parada desde nov/2024), que já falava com o Laravel. Ela **nunca foi para produção**, e por isso não tem integração com o Zitadel. Ela **não será continuada**: exigiria atualizar Next, TypeScript, Node e antd, e ainda adaptar às features novas. Fica só como referência de telas e rotas, e o `app-ie` recomeça do zero.

Já existe um precedente arquitetural no ecossistema: os painéis externos mais recentes (`estudante`, `carreira`, `empresa`, todos Next.js) não chamam o Zend. Eles falam com a API do Laravel, o que se infere do domínio `adm.*` compartilhado entre o `APP_URL` do Laravel e o `API_URL` desses painéis (não verificado em configuração de produção). O `empresa` faz isso por meio de rotas do próprio Next que repassam o token (padrão BFF).

O Laravel já modela o domínio de escola: `College`, `Campus` e `Contract` (com `getContracts(..., $college_id)`, `scopeByCollege()` e `contractBelongsCollege()`). **Isso vale para o modelo, não para a API.** As rotas de escola que existem hoje são rascunhos do painel anterior: `GET /colleges/students` fixa `college_id = 4464` no controller, `GET /contracts/paginate` usa 2999 quando o cliente envia `is_college`, e ambas estão sob `protected:company-profile`, que só reconhece a role `empresa`. Servem de base para consulta, não de API pronta para escola.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Manter só o painel do Zend (status quo) | Congelado desde 2019–2022, baseado em Dojo, e não comporta as telas do Figma |
| `app-ie` chamar o Zend diretamente | Acopla o painel novo ao sistema que será aposentado e duplica autenticação |
| Continuar o painel Next.js anterior | Nunca foi a produção e a base (antd, Keycloak, dependências de 2024) teria de ser refeita |
| Navegador chamar o Laravel direto, com o token no cliente | Expõe o token ao navegador e foge do padrão do `empresa` |
| **`app-ie` falar só com o Laravel, por rotas do próprio `app-ie` (BFF)** | **Escolhida**: segue o precedente do ecossistema |

## Decisão

O `app-ie` nunca chama o Zend (`ciadeestagios`/`app-sgce-legacy`), nem para leitura nem para escrita. Toda a comunicação com o backend passa pela API do Laravel, seguindo o padrão do `empresa`: o navegador fala com rotas do próprio `app-ie` (BFF), que repassam o token ao Laravel. O navegador não chama o Laravel diretamente.

Qualquer funcionalidade que dependa de algo que o Laravel ainda não expõe para escola (ex. um perfil de acesso da escola, ver [0002](0002-autenticacao-zitadel-role-escola.md), ou as rotas de escola escopadas pelo token) é construída como rota nova ou adaptada no Laravel, nunca como chamada direta ao Zend a partir do `app-ie`.

## Consequências

- O Zend deixa de ganhar um painel dependente dele. Continua existindo para os fluxos ainda não migrados.
- Mantém consistência com `estudante`, `carreira` e `empresa`, facilitando reuso de padrões de auth, deploy e observabilidade.
- **Custo:** o front só avança no ritmo do back. As rotas de escola precisam ser adaptadas ou criadas antes das telas (ordem em `docs/PRIORIZACAO-FEATURES.md`). O trabalho de back ainda não tem dono nem estimativa.
- O BFF adiciona um salto de rede e uma camada de rotas a manter no `app-ie`.
- **Código fora da decisão:** o Zend e o painel antigo continuam funcionando até o corte ([0006](0006-corte-unico-para-o-app-ie.md)), mas nada novo passa a depender deles.
