# Priorização de features do `app-ie` (front + Laravel)

Data: 2026-11-26 · Status: proposta revisada após leitura do Figma e decisões do produto, para aprovação

Base: [FEATURES.md](FEATURES.md) (mapeamento do legado), ADRs [0001](adr/0001-app-ie-consome-apenas-laravel.md) a [0004](adr/0004-exportacao-mantida-como-esta.md) e o arquivo do Figma "Painel de Instituições" (página "Painel de Instituições").

## Intenção

Definir **em que ordem** front (Next.js + shadcn, layout do Figma) e back (API Laravel) entregam as features do painel de Instituição de Ensino, de modo que os dois times andem em paralelo e o front nunca fique bloqueado esperando endpoint.

## Premissas já decididas

- **Migração de uma vez (corte único).** Toda feature que entra no escopo precisa estar pronta antes do corte. A ordem define sequenciamento e risco.
- **Só o Laravel** é consumido pelo front (ADR 0001). Tudo que falta vira endpoint novo no Laravel.
- **Login via Zitadel** com role `escola` (ADR 0002). **A tela de login do Figma é ignorada** (inclui "Esqueci a senha" e "Campo de e-mail vazio").
- **Sem mudança de schema** na v1 (ADR 0003).

## O que o Figma mostra (e o legado não tinha)

O Figma é **maior que o legado**. Comparação:

| Tela no Figma | Existe no legado? | Observação |
|---|---|---|
| Menu: Estagiários (Ativos/eSocial, Inativos, Perfil dos estagiários), Alunos, Vagas abertas, Convênios, Alterar senha, Sair | Parcial | Não há "Painel inicial" separado: a home é **Estagiários ativos** |
| **Estagiários ativos**: 4 números (Total, Pendentes, Ativos, Aguardando início), filtros (nome, datas, status do contrato), tabela paginada, ações "Ver detalhes" e "Baixar documentos" | Parcial | Legado só tinha a grid. Os números e os filtros são novos |
| **Detalhes do estágio**: contrato, supervisor, vaga, datas, e blocos Relatórios, Declaração de estágio e Contrato | Não | Tela nova |
| Ações **Solicitar rescisão** e **Editar informações de contrato** | Não | **Escrita**: o legado não tinha |
| Exportar: **planilha**, **todos os contratos**, **todas as declarações de matrícula** (com confirmação se faltar declaração anexada) | Parcial | Legado só exportava a grid. Contratos e declarações são novos |
| **Estagiários inativos** | Sim | Equivale à grid de inativos |
| **Perfil dos estagiários** | Não | Painel de gráficos (contratos por semana, entradas/saídas, etnia, sexo, PCD, UF, empresa, IE, cursos, motivos de término, histórico mensal) com filtros. Parece ferramenta de BI |
| **Alunos** | Sim | Só vi o estado de menu, não a tela completa |
| **Vagas abertas** com botão **Compartilhar vaga** | Parcial | Colunas: vaga, empresa, cidade, cursos, bolsa, período, duração, carga semanal. "Compartilhar" é novo |
| **Convênios**: lista de documentos expansíveis (PDF) | Sim | No legado é um atalho do menu que abre um diálogo com os documentos da escola e dos campi. Não existe "aviso": o FEATURES.md descreveu isso de forma imprecisa. O único texto é a dica "Para salvar, clique com o botão direito no link e depois em 'Salvar destino como...'", que não faz sentido na página do Figma. Sem convênios, o diálogo do legado aparece vazio, então o Figma precisa de um estado vazio |
| Alterar senha (item de menu) | Sim | Vira tela própria, ver decisões tomadas |
| **Editar cadastro da escola** | Parcial | **Não existe no Figma.** Entra na v1 mesmo assim, ver trilha paralela |

A seção "TAREFAS" do próprio Figma pede big numbers na aba de Estagiários ativos e "Remover minha conta" do menu lateral. A parte de login está marcada como feita.

## Goals, non-goals, anti-goals

- **Goals:** entregar o que o Figma desenha (que inclui a paridade com o legado); back e front destravados em paralelo; riscos técnicos aparecendo cedo.
- **Non-goals:** mudança de modelo de dados; portar código morto ou o bug do dashboard; a tela de login.
- **Anti-goal:** chegar perto do corte e descobrir que uma feature nova do Figma (escrita, gráficos) nunca teve endpoint ou decisão de produto.

## Abordagens consideradas

| Abordagem | Trade-off | Resultado |
|---|---|---|
| A. Ondas por dependência de backend | Paraleliza bem, mas não destaca o risco | **Escolhida, combinada com C** |
| B. Fatias verticais por uso | Valor cedo, pouco útil com corte único | Descartada |
| C. Risco primeiro | Expõe incertezas cedo | **Escolhida dentro das ondas e na trilha paralela** |

## Ondas

### Onda 0 — Fundação (bloqueia todo o resto)

| Item | Laravel entrega | Front faz | Risco |
|---|---|---|---|
| **Login Zitadel (`escola`)** | Generalizar `SsoRoleMap` e `SsoJitProvisioning` para `College`; resolver escola por `collegeId` e gravar no Zitadel | OAuth/PKCE, sessão, proteção de rotas | **Alto**: mexe em código usado por `empresa` |
| **Escopo por `college_id`** | Todas as rotas escopadas pela escola do login | Cliente HTTP único | Médio |
| **Hierarquia pai/filha** | `parent()/children()` em `College.php` | n/a | Médio |
| **Casca do app** | n/a | Next.js + shadcn, header, menu lateral do Figma, estados de loading/erro/vazio | Baixo |

### Trilha paralela — Descoberta do que é novo (começa junto com a Onda 0)

São itens sem equivalente no legado. Não dá para estimar nem construir sem decisão de produto, e como o corte é único, **atrasam o corte se descobertos tarde**. Back e produto começam já; o front só entra quando houver contrato de API.

| Item | Pergunta que precisa de resposta | Risco |
|---|---|---|
| **Perfil dos estagiários** | Os gráficos vêm de agregações no Laravel, ou é um BI embutido? Se agregações, são ~15 consultas novas sobre contratos | **Alto** |
| **Solicitar rescisão** | Qual o fluxo e quem aprova? Hoje a escola não escreve nada | **Alto** |
| **Editar informações de contrato** | Quais campos? Há regra e auditoria? | **Alto** |
| **Compartilhar vaga** | Compartilha como: link, e-mail, WhatsApp? | Baixo |
| **Editar cadastro da escola** | **Sem tela no Figma**: design precisa desenhar e dizer onde fica no menu. Quais campos a escola pode editar? Há validação (ex. CNPJ) e quem aprova a mudança? No legado só existe o formulário (`Form_Escola`), sem salvamento localizado. Escrita sobre `escolas`, sem mudança de schema (ADR 0003) | Médio |

### Onda 1 — Leituras simples

| Item | Laravel entrega | Front faz | Risco |
|---|---|---|---|
| **Vagas abertas** | Endpoint equivalente a `Vaga::listarVagasDisponiveis()` + campos período, duração e carga semanal | Tabela com busca, filtros e paginação | Baixo |
| **Convênios** | Lista de documentos da escola e dos campi (até 5 anexos no S3) com URL de acesso | Lista expansível com visualizador de PDF/imagem | Médio: acesso ao S3 |
| **Alterar senha** | Endpoint escopado ao usuário logado que troca a senha no Zitadel (sem guardar senha no Laravel) | Tela com senha atual, nova e confirmação, com validação ao sair do campo | Médio: integração nova com o Zitadel |

### Onda 2 — Telas pesadas (ordem interna por risco)

| Item | Laravel entrega | Front faz | Risco |
|---|---|---|---|
| **Estagiários ativos** | Contratos da escola e das filhas com filtros e paginação; **totais** (total, pendentes, ativos, aguardando início); status do contrato | 4 cards, filtros, tabela paginada, status coloridos | **Alto**: performance e regras de status (`A,P`) |
| **Detalhes do estágio** (leitura) | Contrato, supervisor, vaga, relatórios, declaração e documentos do contrato | Página com blocos expansíveis | Médio/alto: junta várias fontes |
| **Estagiários inativos** (`F,R,C`) | Mesmo endpoint com outro filtro | Reaproveita a tela de ativos | Baixo |
| **Alunos** | Alunos da escola e das filhas (curso, campus, previsão de formação) | Tabela com paginação | Médio: depende da hierarquia |

### Onda 3 — Exportações e downloads

| Item | Laravel entrega | Front faz | Risco |
|---|---|---|---|
| **Exportar planilha** (estagiários e alunos) | Exportação + *followup* da exportação de alunos; cache de 1h dos estagiários | Botão, feedback | Médio |
| **Baixar documentos** (por estagiário) | Endpoint de documentos do estágio | Ação na linha da tabela | Médio |
| **Exportar todos os contratos** e **todas as declarações de matrícula** | Geração em lote, com aviso de declarações faltantes | Botões e diálogo de confirmação | **Alto**: volume e tempo de geração (pode precisar ser assíncrono) |

### Onda 4 — Itens da trilha paralela (confirmados na v1)

Perfil dos estagiários, Solicitar rescisão, Editar informações de contrato, Compartilhar vaga e Editar cadastro da escola entram aqui, assim que tiverem decisão e contrato de API. Bloqueiam o corte.

## Fora do escopo (a confirmar)

- Tela de login do Figma e o fluxo "Esqueci a senha": é o Zitadel.
- **Autocomplete de escolas:** serve a formulários de outros sistemas, não ao painel.
- **Código morto** (`...Action2`) e **bug latente do dashboard:** não portar.

## Decisões tomadas em 2026-11-26

1. **Perfil dos estagiários, Solicitar rescisão, Editar informações de contrato e Compartilhar vaga entram na v1.** Como o corte é único, o corte só acontece com esses itens prontos. A trilha paralela de descoberta deixa de ser opcional.
2. **ADR 0004 atualizada:** as exportações novas do Figma (contratos, declarações de matrícula, baixar documentos) entram no escopo.
3. **Alterar senha vira uma tela própria do `app-ie`** (item de menu do Figma). A tela chama um endpoint do Laravel, que altera a senha no Zitadel. O Laravel não guarda senha (ADR 0002). Ver Onda 1.
4. **Editar cadastro da escola entra na v1**, mesmo sem tela no Figma. Depende de design (tela e lugar no menu) e de decisão de produto sobre os campos editáveis. Ver trilha paralela.
5. **Convênios sem a dica de download.** O texto "Para salvar, clique com o botão direito..." do legado não é portado, porque a página do Figma já exibe o arquivo. Não há aviso de convênio a portar. **Minha decisão, a confirmar:** incluir um estado vazio ("nenhum convênio disponível"), que o legado não tinha, a ser desenhado pelo design.

## Decisões de produto em aberto

1. **Editar cadastro da escola:** quais campos são editáveis, qual a validação e se há aprovação. Design precisa entregar a tela. No legado a tela é órfã (nenhum link do painel leva a ela) e só tem o formulário, então não há regra a copiar.
2. **Tela de Alunos:** ainda não vi o conteúdo completo. Conferir antes da Onda 2.
3. **Alterar senha:** o Zitadel permite trocar senha exigindo a senha atual? Se a política da empresa exigir 2FA ou outra regra, a tela precisa respeitá-la. Back confirma.
4. **Impacto da hierarquia:** se a discussão paralela mudar o schema, revisar a ADR 0003 e as Ondas 0 e 2.

## Fica para quem for planejar

Estimativas, divisão de tarefas por pessoa, contratos de API (formato JSON) e critérios de aceite por tela.
