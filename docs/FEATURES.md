# Painel de Instituição de Ensino — Mapeamento do sistema legado

Levantamento das features do painel de Instituição de Ensino (IE) hoje existente no Zend legado (`ciadeestagios`, repo `app-sgce-legacy`), para servir de referência na reconstrução deste projeto (`app-ie`).

Role de login: `escola`. Módulo 100% baseado em Dojo (`Zend_Dojo_Data`, grids via `autoCompleteDojo`).

## Módulo: Painel da Instituição de Ensino (Escola)

**Objetivo do módulo:** Permitir que uma instituição de ensino (escola/universidade) parceira acompanhe seus alunos estagiários, veja vagas disponíveis e gerencie seu próprio acesso, sem precisar do painel admin interno.

| Feature | O que faz | Onde está (legado) | Status |
|---|---|---|---|
| **Login da instituição** | Autentica com a role `escola`; reenvio de senha dedicado | `GET/POST /auth/escolas` (`application/default/controllers/AuthController.php:389`) | Completa |
| **Painel inicial (dashboard)** | Tela de boas-vindas com atalhos do menu; o atalho "Convênios" abre um diálogo com os documentos da escola e dos campi (PDF/imagem em até 5 slots no S3). Não há mensagem de aviso: a checagem de convênio usa `isset()` numa variável sempre definida, então o atalho aparece sempre | `GET /escolas/painel` (`application/default/controllers/EscolasController.php:26`) | Completa — **mas** há um bug latente: se o visitante não tem identidade nenhuma, o código tenta ler `->role` antes de checar `hasIdentity()`, o que quebraria em vez de redirecionar |
| **Editar cadastro da escola** | Abre formulário (`Form_Escola`) pra editar dados cadastrais | `GET /escolas/editar` | Parcial — a action só monta o form; não foi encontrado o `salvar`/POST correspondente neste controller |
| **Alterar senha** | Troca a senha da própria escola via `Form_Senha` | `POST /escolas/alterar.senha` + ajax do form (`EscolasController.php:129`) | Completa |
| **Vagas disponíveis** | Lista (grid Dojo) as vagas abertas no sistema, com empresa, cidade, área, bolsa, carga horária, cursos aceitos | `GET /escolas/vagas` + `listar.vagas.ajax` (`EscolasController.php:148`), via `Vaga::listarVagasDisponiveis()` | Completa |
| **Estudantes cadastrados** | Lista os alunos da escola (e das escolas "filhas", hierarquia por `parent`) com curso, campus e previsão de formação; exporta em grid; gera *followup* da exportação | `GET /escolas/estudantes.cadastrados` + ajax (`EscolasController.php:213`) | Completa |
| **Estagiários ativos** | Lista contratos de estágio ativos (`status IN ('A','P')`) dos alunos da escola, com TreeGrid pra prorrogações, status da 4ª via e relatórios disponíveis/respondidos; exporta em grid com cache de 1h | `GET /escolas/estagiarios.ativos` + `listar.estagiarios.ajax` (`EscolasController.php:331`) | Completa |
| **Estagiários inativos** | Mesma grid, mas pra contratos finalizados/rescindidos (`status IN ('F','R','C')`) | `GET /escolas/estagiarios.inativos` + `listar.estagiarios.inativos.ajax` (`EscolasController.php:348`) | Completa |
| **Autocomplete de escolas** | Busca por nome fantasia (ignorando acentos), usado em outros formulários do sistema que referenciam uma escola | `GET /escolas/auto.complete.ajax` (`EscolasController.php:813`) | Completa |

### Tentativa anterior em Next.js

Existe um painel de IE anterior em Next.js (`instituicao-de-ensino`, Bitbucket, antd e Keycloak), parado desde nov/2024 e nunca publicado em produção. Ele não faz parte deste mapeamento do legado e não será continuado (ver ADR 0001). Já tinha telas e rotas para alunos, contratos, rescisão, edição de contrato, exportações e vagas, que servem de referência.

### Código morto identificado

`listarEstagiariosAjaxAction2` e `listarEstagiariosInativosAjaxAction2` (~190 linhas comentadas, marcadas "OLD - Remover após a validação do ticket 237") — seguem no arquivo desde pelo menos 2022. Não precisam ser portadas.

### Sinal de manutenção no legado

O controller e as views Dojo não mudam desde **2022** e **2019** respectivamente — congelados, mas não removidos. Já o model `Escola.php` por trás continua recebendo correções recentes (ex. validação de CNPJ), usado por outros fluxos (admin, contratos). Ou seja: a entidade "escola" está viva no sistema; o painel dedicado a ela é que está legado/parado — exatamente o que este projeto (`app-ie`) deve substituir.
