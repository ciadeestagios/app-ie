# 0005 — Exportações: legado mantido e ampliado conforme o Figma

## Status

Proposto. Os pontos em aberto listados abaixo precisam ser resolvidos antes da aprovação. Substitui a [0004](0004-exportacao-mantida-como-esta.md).

## Contexto

A 0004 decidiu manter as exportações do legado: a grid de alunos, com registro de *followup*, e a grid de estagiários, com cache de 1h.

O layout do Figma do `app-ie` amplia isso na tela de Estagiários ativos. Além de **exportar planilha**, passa a ter **exportar todos os contratos**, **exportar todas as declarações de matrícula** (com confirmação quando algum estagiário não tem declaração anexada) e **baixar documentos** por linha da tabela. Essas três exportações novas não existem no legado.

O Laravel já tem `GET /contracts/export` e `GET /contracts/download/zip/{filename}`, além de `enrollment-certificate/{id}`, `fourth-copy/{id}` e as cartas de término e conclusão. Estão sob `protected:company-profile` e hoje atendem só a `empresa` (ver [0002](0002-autenticacao-zitadel-role-escola.md)).

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Manter só as exportações do legado (0004) | O Figma já desenha as três novas, e o corte único exige o que o Figma define |
| Fazer as exportações novas só no front | O front não tem acesso aos documentos nem ao escopo da escola (ADR 0001) |
| **Manter as do legado e adicionar as do Figma, via Laravel** | **Escolhida** |

## Decisão

- Mantêm-se as exportações do legado: grid de alunos com *followup* e grid de estagiários com cache de 1h.
- Entram as exportações novas do Figma: todos os contratos, todas as declarações de matrícula e download de documentos por estagiário.
- Tudo é consumido pela API do Laravel, conforme [0001](0001-app-ie-consome-apenas-laravel.md), com o escopo da escola vindo do token (0002).

## Consequências

- As exportações novas exigem trabalho de back: adaptar as rotas existentes para o perfil da escola e criar o que faltar.
- O diálogo de declarações faltantes exige que o Laravel informe quantos estagiários não têm declaração anexada.
- Sem mudança de schema (ver [0003](0003-reaproveitar-modelo-de-dados-existente.md)).
- **Custo:** gerar todas as declarações em lote tende a ser pesado e a estourar o tempo de uma requisição.

## Pontos em aberto

1. **Volume e modo de geração.** Qual o limite de contratos por exportação? A geração em lote é síncrona ou por job com notificação e download posterior?
2. **Acesso aos arquivos gerados.** Quem pode baixar o arquivo, por quanto tempo ele fica disponível e como se garante que uma escola não acesse o arquivo de outra? Há dados pessoais de alunos (LGPD).
3. **Cache de 1h.** O cache da exportação de estagiários respeita o escopo da escola e é invalidado quando um contrato muda? Do contrário, a escola vê dados defasados.
