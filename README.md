# app-ie

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)

O **Painel das IEs** é a interface onde as instituições de ensino acompanham seus estudantes e estagiários na Companhia de Estágios. É um front-end Next.js (App Router), sem banco de dados próprio, que consome apenas a API do Laravel por rotas do próprio `app-ie` (BFF). Ele nunca chama o Zend (ver [ADR 0001](docs/adr/0001-app-ie-consome-apenas-laravel.md) e a [constituição](docs/constitution/regras.md)).

## Estrutura

```
app-ie/
├── src/
│   ├── app/              # rotas (App Router); só compõem templates e organisms
│   ├── components/       # Atomic Design: atoms, molecules, organisms e templates
│   ├── i18n/             # next-intl: locales.ts, request.ts e messages/{pt,en,es}.json
│   ├── lib/              # módulos utilitários
│   ├── architecture/     # regra de importação entre as camadas, usada pelo teste
│   ├── __tests__/        # testes de arquitetura e do proxy
│   └── proxy.ts          # lê ?lang= e repassa o idioma no cabeçalho x-locale
├── docs/                 # ADRs (adr/) e constituição do projeto (constitution/)
└── .jest/                # setup do Jest
```

## Desenvolvimento

### Instalação e execução

- Clone o repositório;
- Use o Node na versão do `.nvmrc`, com `nvm use` (o `.npmrc` recusa outra versão);
- Execute `npm ci` para instalar o projeto;
- Execute `npm run dev` para iniciar em modo de desenvolvimento;
- Acesse o endereço http://localhost:3000.

Por enquanto o projeto não precisa de variáveis de ambiente.

### Scripts

| Script                  | O que faz                                 |
| ----------------------- | ----------------------------------------- |
| `npm run dev`           | Servidor de desenvolvimento               |
| `npm run build`         | Build de produção (gera a pasta `build/`) |
| `npm start`             | Sobe o build de produção                  |
| `npm run lint`          | ESLint                                    |
| `npm run typecheck`     | Checagem de tipos com `tsc`               |
| `npm run fix`           | Corrige o que o ESLint consegue           |
| `npm test`              | Testes com Jest e cobertura               |
| `npm run test:coverage` | Testes com cobertura                      |
| `npm run test:watch`    | Testes em modo observação                 |

### Atomic Design

Os componentes ficam em `src/components`, em quatro camadas, da mais baixa para a mais alta: `atoms`, `molecules`, `organisms` e `templates`. **A importação só desce**: uma camada importa apenas de camadas abaixo dela, nunca da mesma camada nem de uma superior. Os componentes do shadcn são atoms (`components.json` aponta `ui` para `@/components/atoms`).

A regra é imposta de duas formas: pelo teste `src/__tests__/architecture.test.ts` e pelo `no-restricted-imports` do `eslint.config.mjs`.

### Idiomas

O painel tem `pt` (padrão), `en` e `es`. O idioma vem do parâmetro da URL, não da rota: `?lang=en` ou `?lang=es`. Sem o parâmetro, ou com valor inválido (ex. `?lang=fr`), o idioma é `pt`. Não há cookie nem prefixo no caminho.

- Nenhum texto visível fica escrito direto no componente: tudo vem de `src/i18n/messages/{pt,en,es}.json`;
- Toda chave nova entra nos três arquivos. O teste `src/i18n/__tests__/messages.test.ts` falha se uma chave existir em um idioma e faltar em outro.

### Commits

A mensagem começa com a chave do card, em Conventional Commits em português, e o `commitlint` valida o formato: `C24-XXXX: tipo(escopo): descrição`. A branch é só a chave do card.

### Principais tecnologias

- [TypeScript](https://www.typescriptlang.org/) em modo estrito
- [Next.js](https://nextjs.org/docs/getting-started) 16 e React 19
- [Tailwind CSS](https://tailwindcss.com/) e [shadcn/ui](https://ui.shadcn.com/)
- [next-intl](https://next-intl.dev/)
- [Jest](https://jestjs.io/) e [Testing Library](https://testing-library.com/)
- ESLint, Prettier e commitlint

## Decisões

As decisões de arquitetura ficam em [`docs/adr/`](docs/adr) e as regras que valem para todas as entregas em [`docs/constitution/`](docs/constitution).
