# 0005 — Exportações: legado mantido e ampliado conforme o Figma

## Status

Proposto, aguardando a revisão do time em pull request.

## Contexto

O painel legado exporta em duas telas: a grid de alunos, com registro de *followup*, e a grid de estagiários, com cache de 1h.

O layout do Figma do `app-ie` amplia isso na tela de Estagiários ativos. Além de **exportar planilha**, passa a ter **exportar todos os contratos**, **exportar todas as declarações de matrícula** (com confirmação quando algum estagiário não tem declaração anexada) e **baixar documentos** por linha da tabela. Essas três exportações novas não existem no legado.

O Laravel já tem `GET /contracts/export` e `GET /contracts/download/zip/{filename}`, além de `enrollment-certificate/{id}`, `fourth-copy/{id}` e as cartas de término e conclusão. Estão sob `protected:company-profile` e hoje atendem só a `empresa` (ver [0002](0002-autenticacao-zitadel-role-escola.md)).

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Manter só as exportações do legado | O Figma já desenha as três novas, e o corte único exige o que o Figma define |
| Fazer as exportações novas só no front | O front não tem acesso aos documentos nem ao escopo da escola (ADR 0001) |
| **Manter as do legado e adicionar as do Figma, via Laravel** | **Escolhida** |

## Decisão

- Mantêm-se as exportações do legado: grid de alunos com *followup* e grid de estagiários com cache de 1h.
- Entram as exportações novas do Figma: todos os contratos, todas as declarações de matrícula e download de documentos por estagiário.
- Tudo é consumido pela API do Laravel, conforme [0001](0001-app-ie-consome-apenas-laravel.md), com o escopo da escola vindo do token (0002).
- **Limite e modo de geração:** o limite é o mesmo do painel antigo. No legado ele é o parâmetro `grid_default_row_limit` (tabela `parametros`, valor inicial 20; o valor atual em produção deve ser confirmado), usado como tamanho do bloco: a exportação é gerada em blocos por requisição, e o legado acumula os blocos no cache até o download. O código legado lido não impõe um teto ao total. O mesmo limite vale para as exportações novas.
- **Quem baixa:** usuários com acesso ao painel (a própria IE) e usuários da Companhia de Estágios, que entram pela tela de login do Zitadel ([0002](0002-autenticacao-zitadel-role-escola.md)).
- **Cache:** o cache das exportações é escopado pela escola e invalidado quando um contrato muda (o legado já inclui o id da escola na chave do cache, com validade de 1h). Em **desenvolvimento o cache não é respeitado**: deve poder ser desligado por ambiente.

## Consequências

- As exportações novas exigem trabalho de back: adaptar as rotas existentes para o perfil da escola e criar o que faltar.
- O diálogo de declarações faltantes exige que o Laravel informe quantos estagiários não têm declaração anexada.
- Sem mudança de schema (ver [0003](0003-reaproveitar-modelo-de-dados-existente.md)).
- **Código fora da decisão:** as exportações do Zend seguem no painel antigo até o corte e saem com ele.
- **Custo:** gerar todas as declarações em lote tende a ser pesado e a estourar o tempo de uma requisição.
