# Freelas App

Aplicação Angular para conectar restaurantes a freelancers. O restaurante publica vagas e o freelancer se candidata.

## 🚀 Características

- Tela de login com entrada como freelancer ou restaurante
- Recuperação de senha
- Formulários reativos com validação
- Interface moderna com Tailwind CSS V4
- Componentes standalone (sem NgModules)

> O projeto está no início: hoje só a tela de login existe. Cadastro, dashboards e a integração com a API ainda serão criados.

## 📋 Pré-requisitos

- Node.js (v20.19 ou superior)
- Angular CLI v21.2.19
- NPM v11.5.2

## 🛠️ Instalação

1. Clone o repositório
2. Instale as dependências:

```bash
npm install
```

## 🏃‍♂️ Executando o Projeto

Para iniciar o servidor de desenvolvimento:

```bash
npm start
```

O aplicativo estará disponível em `http://localhost:4200`. O backend é o repositório [freelas-api](https://github.com/SilasBrattiBatista/freelas-api). Ainda não há configuração de proxy nem chamadas à API.

## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── login/              # Página de login
│   │   ├── login.ts/       # Formulários, validação e navegação
│   │   └── login.html/     # Renderização da tela (classes Tailwind)
│   ├── app.ts/             # Componente raiz (apenas o router-outlet)
│   ├── app.config.ts/      # Providers globais da aplicação
│   └── app.routes.ts/      # Rotas da aplicação
├── index.html
├── main.ts
└── styles.css              # Import do Tailwind CSS
```

## 🔧 Scripts Disponíveis

- `npm start` - Inicia o servidor de desenvolvimento
- `npm run build` - Compila o projeto para produção
- `npm test` - Executa os testes unitários
- `npm run watch` - Compila em modo watch

## 🎨 UI Components

O projeto utiliza:

- Tailwind CSS V4 para estilização
- Reactive Forms para os formulários

As cores, a tipografia e os componentes estão descritos em [design.md](design.md).

## 🔍 Convenções do Projeto

- Componentes standalone, uma pasta por tela
- Nomes, textos e mensagens em português
- Arquivos em kebab-case
- Formatação pelo Prettier (largura 100, aspas simples)
- Commits em português, no particípio (ex.: `Criado tela de login`)

O guia completo para quem altera o código está em [AGENTS.md](AGENTS.md).

## 🧪 Testes

Execute os testes unitários (Vitest) com:

```bash
npm test
```

## 📦 Build

Para gerar uma build de produção:

```bash
npm run build
```

Os arquivos serão gerados no diretório `dist/`.

## 📚 Recursos Adicionais

- [Documentação Angular](https://angular.dev)
- [Tailwind V4](https://tailwindcss.com/)
- [Vitest](https://vitest.dev/)
