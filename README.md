# SAP B1 Login • Backend + Frontend

Este projeto reúne backend (Node/Express) e frontend (React) em um único repositório, com foco em integração ao SAP Business One Service Layer, criação e listagem de Pedidos de Vendas e utilitários de consulta. O servidor Node serve o build estático do React e expõe uma API simples para pedidos enquanto o banco de dados não é integrado.

## Visão Geral
- Backend em `server.js` com Express, compressão, proxy para o SAP B1 (`/b1s`) e API de pedidos (`/api/orders`).
- Frontend em React (Create React App) com React Router, páginas para criação de pedido, listagem de pedidos e visualização individual.
- Estilização com Tailwind CSS e utilitários em PostCSS.
- Build de produção servido pelo mesmo servidor Node.

## Estrutura do Projeto
- `server.js`: servidor Node/Express, proxy para SAP B1 e endpoints internos.
- `src/`: código do frontend React.
  - `src/App.js`: roteamento principal.
  - `src/pages/`: páginas da aplicação.
    - `Login.jsx`: autenticação e redirecionamento para o menu.
    - `Menu.jsx`: atalhos para buscas e listas.
    - `EntityList.jsx`: listagens genéricas do Service Layer (grupos, UOMs, etc.).
    - `PartnerSearch.jsx` e `ItemSearch.jsx`: buscas de parceiros/itens.
    - `SalesOrder.jsx`: criação de Pedido de Vendas (cabeçalho + itens) e salvamento.
    - `OrdersList.jsx`: listagem de todos os pedidos lançados com filtros, busca, ordenação e paginação.
    - `OrderView.jsx`: visualização individual do pedido via `/orders/:id`.
  - `src/components/`: componentes auxiliares (modais de busca, etc.).
- `public/`: HTML base, ícones e manifest do CRA.
- `tailwind.config.js` e `postcss.config.js`: configuração de Tailwind CSS.
- `craco.config.js`: ajustes de build quando necessário.
- `orders.json`: arquivo JSON (criado em tempo de execução) para persistência simples de pedidos no servidor.

## Backend (Node/Express)
- Servidor com gzip (`compression`) e `express.json()` para consumir payloads.
- Proxy para SAP B1 Service Layer:
  - Montado em `/b1s` usando `http-proxy-middleware`.
  - Log de requests/responses para auditoria básica.
  - Ajuste de cookies removendo `Domain=` para compatibilidade local.
- API de Pedidos (stub até integrar banco):
  - `GET /api/orders`: retorna todos os pedidos do arquivo `orders.json`.
  - `GET /api/orders/:id`: retorna um pedido específico por ID; 404 se não existir.
  - `POST /api/orders`: recebe `{ header, items }`, calcula total, gera `id`, `createdAt` e salva em `orders.json`.
  - Campos auxiliares como `seller`, `priority`, `paymentCondition` são suportados e exibidos na listagem.
- Servir build estático do React (pasta `build`) e fallback SPA para rotas do React Router.

### Variáveis de Ambiente (Backend)
- `PORT` (padrão `3003`): porta do servidor.
- `HOST` (padrão `0.0.0.0`): host de escuta.

## Frontend (React)
- Baseado em Create React App (CRA) com React Router para navegação.
- Estilos com Tailwind CSS; classes utilitárias aplicadas em toda a UI.
- Comunicação com backend via `axios` e `fetch`.
- Fluxo principal:
  - Criação de Pedido em `/sales-order` ou `/sales-order/new`.
  - Salvamento redireciona para `/orders` e limpa cabeçalho/itens.
  - Listagem de pedidos em `/orders` com filtros, busca, ordenação e paginação.
  - Visualização individual em `/orders/:id` com detalhes do cabeçalho e itens.

### Rotas Principais
- `/`: Login.
- `/menu`: Menu.
- `/sales-order` e `/sales-order/new`: criação de pedidos.
- `/orders`: listagem de pedidos.
- `/orders/:id`: visualização de pedido.
- Rotas de listagem e busca diversas em `/list/*` e `/search/*` (conformes `App.js`).

### Variáveis de Ambiente (Frontend)
- `REACT_APP_DEFAULT_PRICE_LIST_CODE`: define lista de preços padrão no `SalesOrder` quando carregadas via Service Layer.

## Tecnologias Utilizadas
- Backend:
  - `Node.js`, `Express`, `http-proxy-middleware`, `compression`.
- Frontend:
  - `React` (Create React App), `react-router-dom`, `axios`.
  - `Tailwind CSS`, `PostCSS`, `CRACO` (quando necessário para customizações de build).
- Ferramentas:
  - ESLint integrado ao CRA, Jest/Testing Library (setup padrão do CRA).

## Como Começar
1) Pré-requisitos
   - Node.js LTS (v16+ recomendado) e npm.

2) Instalação
   - `npm install`

3) Build de Produção
   - `npm run build`

4) Servir o Build
   - `npm run serve`
   - Acesse `http://127.0.0.1:3003/` (ou host/porta configurados via env).

5) Integração com SAP B1
   - Configure o Service Layer conforme necessário; o proxy está montado em `/b1s`.
   - As requisições ao Service Layer devem ser feitas para caminhos relativos iniciando em `/b1s/v1/...`.

## Comandos Disponíveis
- `npm run build`: gera o build otimizado de produção (CRA).
- `npm run serve`: inicia `server.js` para servir o build e a API local.

## Fluxo de Desenvolvimento
- Backend:
  - Adicionar endpoints em `server.js`.
  - Manter fallback SPA e exclusões para `/api` e `/b1s` conforme necessário.
- Frontend:
  - Criar novas páginas em `src/pages`.
  - Registrar rotas em `src/App.js`.
  - Preferir hooks (estado local) e comunicação via `axios`.

## Persistência e Dados
- `orders.json` é criado e mantido pelo servidor para armazenar pedidos.
- Em ambiente de produção real, substitua por persistência em banco (Postgres/SQL Server) e padronize o modelo de dados.

## Boas Práticas e Observações
- Evite acoplamento entre páginas; use rotas dedicadas (`/orders`, `/orders/:id`).
- Mantenha `useEffect` com dependências adequadas para evitar avisos do ESLint.
- Trate estados de carregamento e erro no frontend ao consultar `/api/*` e `/b1s/*`.
- O proxy remove `Domain` de cookies do Service Layer para compatibilidade local.

## Próximos Passos (Sugestões)
- Autenticação real integrada ao Service Layer ou identity provider.
- Persistência em banco com migrations e camada de repositório.
- Paginação/ordenção no backend para grandes volumes.
- Testes de integração para endpoints críticos e testes E2E do frontend.

---
Este README descreve a arquitetura e os principais fluxos do projeto, servindo como guia para evolução e manutenção do backend e frontend.

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
