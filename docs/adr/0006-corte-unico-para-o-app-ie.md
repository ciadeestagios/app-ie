# 0006 — Fazer o corte único para o app-ie

## Status

Proposto, aguardando a revisão do time em pull request.

## Contexto

As escolas vão migrar do painel do Zend para o `app-ie` **de uma vez**, sem período de convivência dos dois painéis em uso. Essa decisão foi tomada em 2026-11-26.

Isso faz toda feature do escopo ser exigida antes do corte, inclusive as que não têm equivalente no legado (Perfil dos estagiários, Solicitar rescisão, Editar informações de contrato, Compartilhar vaga e Editar cadastro da escola). A ordem de entrega está em `docs/PRIORIZACAO-FEATURES.md`.

## Alternativas consideradas

| Alternativa | Trade-off |
|---|---|
| Migração gradual por escola ou por feature | Reduz o risco do corte, mas mantém os dois painéis e exige convivência de login |
| **Corte único** | **Escolhida pelo produto.** Evita manter dois painéis, ao custo de risco concentrado no dia do corte |

## Decisão

As escolas passam do painel do Zend para o `app-ie` em uma única data. O `app-ie` precisa ter paridade com o legado e entregar o que o Figma define antes dessa data.

**Plano de volta:** se necessário, o painel antigo do Zend é trazido de volta. Como o banco é compartilhado e o `app-ie` não muda o schema (ver [0003](0003-reaproveitar-modelo-de-dados-existente.md)), os dados criados no painel novo continuam visíveis no antigo.

- **Gatilho da volta:** ao menos **10 chamados** relacionados a problemas no painel novo. Quem acompanha a contagem é a **equipe de suporte em conjunto com a equipe de IEs**.
- **Por quanto tempo o Zend fica restaurável:** **3 meses** após o lançamento do `app-ie`. O código, o deploy e a rota de login das escolas do Zend não são desmontados nesse período.
- **Critério de liberação do corte:** o `app-ie` funcionando em ambiente de homologação.
- **Comunicação às escolas:** a equipe de IEs avisa as escolas.

## Consequências

- Todo item do escopo bloqueia o corte, inclusive os de maior incerteza. A trilha paralela de descoberta deve começar cedo.
- Risco concentrado no dia do corte: todas as escolas dependem do login Zitadel ([0002](0002-autenticacao-zitadel-role-escola.md)) e a migração das contas ([0007](0007-migrar-contas-das-ies-no-primeiro-login.md)) funcionando para todas as contas.
