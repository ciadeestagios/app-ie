# 0006 — Corte único para o app-ie

## Status

Proposta. A decisão do corte único foi tomada, mas o plano de volta e os critérios de liberação ainda não foram definidos.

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

## Consequências

- Todo item do escopo bloqueia o corte, inclusive os de maior incerteza. A trilha paralela de descoberta deve começar cedo.
- Risco concentrado no dia do corte: todas as escolas dependem do login Zitadel (0002) funcionando para todas as contas.

## Pontos em aberto

1. **Plano de volta.** Se o corte falhar, as escolas voltam ao painel do Zend? Isso exige o Zend no ar e com acesso por senha própria durante algum período.
2. **Período do Zend.** Por quanto tempo o painel de escola do Zend continua disponível depois do corte, e quando é desligado.
3. **Critério de liberação.** Quais condições precisam ser verdadeiras para autorizar o corte (contas criadas, paridade validada, endpoints em produção).
4. **Comunicação às escolas.** Quem avisa as escolas, com que antecedência e com que instruções de acesso.
