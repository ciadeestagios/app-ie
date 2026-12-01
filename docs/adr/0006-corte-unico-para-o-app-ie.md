# 0006 — Corte único para o app-ie

## Status

Proposto. A decisão do corte único foi tomada, mas o plano de volta e os critérios de liberação ainda não foram definidos.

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

## Consequências

- Todo item do escopo bloqueia o corte, inclusive os de maior incerteza. A trilha paralela de descoberta deve começar cedo.
- Risco concentrado no dia do corte: todas as escolas dependem do login Zitadel (0002) funcionando para todas as contas.

## Pontos em aberto

1. **Gatilho e responsável pelo plano de volta.** Quais sinais acionam a volta (ex. percentual de IEs sem conseguir entrar, falha no endpoint de migração) e quem decide.
2. **Por quanto tempo o Zend continua restaurável.** O painel antigo precisa continuar publicável (código, deploy e rota de login das escolas) até quando? A volta só é rápida se ele não for desmontado logo após o corte.
3. **Critério de liberação.** Quais condições precisam ser verdadeiras para autorizar o corte (contas criadas, paridade validada, endpoints em produção).
4. **Comunicação às escolas.** Quem avisa as escolas, com que antecedência e com que instruções de acesso.
