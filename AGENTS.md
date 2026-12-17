# Convenções de design de código

Instruções para agentes que leem, alteram ou revisam código neste repositório. Aplique-as
em toda proposta, implementação e revisão. São **orientações de um guia vivo**, não regras
imutáveis: quando uma delas não fizer sentido no caso concreto, siga a intenção e explique a
decisão.

## Contexto do projeto

App web do **Freelas**: plataforma que conecta **restaurantes** a **freelancers** (garçons,
cozinheiros, auxiliares…). O restaurante publica vagas e o freelancer se candidata. O projeto
está no início: hoje existe só a **tela de login** (entrar como freelancer ou restaurante e
recuperar senha). O app conversará com o `freelas-api` (Spring Boot, outro repositório), que
ainda não tem endpoints.

| Item | Valor |
|---|---|
| Framework | Angular **21**, componentes **standalone** (sem NgModules) |
| Linguagem | TypeScript 5.9 |
| Estilo | **Tailwind CSS 4** (`@import 'tailwindcss'` em [src/styles.css](src/styles.css), via PostCSS) |
| Formulários | Reactive Forms (`FormBuilder`, `Validators`) |
| Testes | Vitest + jsdom, pelo `ng test` |
| Formatação | Prettier (largura 100, aspas simples) |
| Gerenciador | npm 11.5.2 |

Comandos principais:

| Ação | Comando |
|---|---|
| Instalar dependências | `npm install` |
| Subir em `http://localhost:4200` | `npm start` |
| Build | `npm run build` |
| Testes | `npm test` |

O **build é a verificação mínima**: pega erro de template que o `ng serve` deixa passar. O
repositório fica no GitHub (`joao-vitor1007/freelas-app`), e a branch principal é `main`.
Entregas são **pull requests** para ela. Não há CI configurado.

## Intenção

Toda mudança deve:

1. Facilitar a leitura e a manutenção do código.
2. Reduzir complexidade desnecessária.
3. Melhorar a colaboração entre desenvolvedores.
4. Deixar espaço para a evolução contínua do design.

## Tamanho de PRs

1. **Mudança pequena e focada**: cada PR resolve um problema específico.
2. **Quebrar o que cresceu**: se a entrega ficou grande, divida em partes revisáveis antes de
   seguir.
3. **Revisão como critério**: prefira o recorte que for mais fácil de revisar, entender e corrigir.
4. **A API vai antes**: a tela que depende de endpoint novo só entra depois que o endpoint existir
   no `freelas-api`.

| Evitar | Preferir |
|---|---|
| Um PR que mistura feature, refatoração e correção | Um PR por problema |
| Acumular etapas até "terminar tudo" | Entregar cada etapa funcional separadamente |
| Reformatar o arquivo inteiro junto com a mudança | Tocar só nas linhas da mudança |

## Trabalho iterativo

1. **Incremental**: avance em passos pequenos e verificáveis.
2. **Quando a mudança ficar complexa**:
   1. Extraia a **menor parte funcional possível**.
   2. Faça um commit.
   3. Se fizer sentido, abra um PR.
   4. Continue a partir daí.
3. **Objetivo**: reduzir risco, antecipar feedback e evitar grandes reescritas.

## Arquitetura

Estrutura atual em `src/app`:

| Arquivo ou pasta | Conteúdo |
|---|---|
| [app.ts](src/app/app.ts) | Componente raiz (`app-root`), só com o `<router-outlet>` |
| [app.config.ts](src/app/app.config.ts) | `ApplicationConfig`: providers globais (`provideRouter`, `provideBrowserGlobalErrorListeners`) |
| [app.routes.ts](src/app/app.routes.ts) | Rotas da aplicação |
| `login/` | Tela de login: `login.ts` e `login.html`, sem CSS próprio |
| `shell/` | Moldura das telas logadas: menu lateral por perfil e `<router-outlet>` |
| `criar-freela/` | Restaurante: formulário para publicar um freela (`POST /freelas`) |
| `freelas-publicados/` | Restaurante: freelas que ele publicou (`GET /freelas/publicados`) |
| `freelas/` | Freelancer: freelas disponíveis (`GET /freelas`) |
| `freela-card/` | Cartão de um freela, usado pelas duas listas |
| `freela/` | `freela.service.ts`, `freela.types.ts`, rótulos e formatação do recurso |
| `auth/perfil.guard.ts` | Guard que barra a rota quando o perfil da sessão não é o esperado |

1. **Uma pasta por tela**, em kebab-case, com o componente e o template
   (`login/login.ts`, `login/login.html`). Tela nova entra em `src/app/<tela>/`.
2. **Componente standalone**, com as dependências em `imports`. Os componentes de tela têm o
   nome da tela, sem sufixo (`Login`, não `LoginComponent`), e seletor com prefixo `app-`.
   O `standalone: true` do `Login` é redundante no Angular 21; não o repita em código novo.
3. **Rotas** em `app.routes.ts`, uma entrada por tela. Tela grande ou de um perfil só usa
   `loadComponent` para carregar sob demanda.
4. **Injeção com `inject()`**, em campo `private readonly`, como no `Login`; não use construtor
   só para injetar.
5. **Template com o controle de fluxo novo** (`@if`, `@for`), não `*ngIf` e `*ngFor`. Só importe
   `CommonModule` se precisar de um pipe ou diretiva dele.
6. **Chamada HTTP só em um serviço** (`<recurso>.service.ts`, `providedIn: 'root'`), com
   `HttpClient` e retorno tipado. Componente não monta URL. A URL base fica num único lugar
   (um arquivo de ambiente), nunca escrita nos serviços.
7. **Tipos em `<recurso>.types.ts`** (ou `types.ts` da pasta): o recurso, o que se envia e o que
   se recebe. Evite `any`.
8. **Estado de tela com `signal`**, como em `App`. O `Login` ainda usa campos simples
   (`showForgot`, `forgotSent`); ao mexer nele, migre só se fizer parte da mudança.

### Rotas e perfis

O app tem dois perfis: **freelancer** e **restaurante**. O login navega para
`/restaurante/criar-freela` e `/freelancer/freelas`, protegidas por `perfilGuard`, e as telas
de cada perfil ficam dentro do `Shell` (menu lateral). Crie a rota junto com a tela que usa o
destino.

1. **Rota protegida** por um guard funcional (`CanActivateFn`) quando houver sessão; o guard
   confere o perfil e redireciona para `/login`.
2. **Esconder na tela não é segurança**: a API também precisa proteger.

### Sessão e dados sensíveis

1. **Sessão num único serviço** (`AuthService`), que guarda e lê o token; nenhum componente
   mexe em `localStorage` direto.
2. **O envio do `Authorization: Bearer`** é feito por um interceptor (`HttpInterceptorFn`);
   não monte o cabeçalho à mão.
3. **Nunca exponha segredo**: token e senha não vão para `console`, mensagem de erro nem URL.
   O `Login` hoje faz `console.log(this.loginForm.value)`, que imprime a **senha digitada**.
   É um resto de desenvolvimento: remova ao ligar o login à API e não replique.

### Formulários

1. **Reactive Forms** com `FormBuilder` e `Validators`, como no `Login`; não use
   `ngModel` em formulário novo.
2. **Todo campo tem `<label>`** e o `formControlName`.
3. **Mostre o erro de validação** perto do campo, em português. O `Login` ainda não mostra:
   corrija ao ligar o formulário à API.
4. **O botão de enviar** fica desabilitado, ou o envio é barrado, quando o formulário é
   inválido.

### Erros e mensagens

1. **Mensagem ao usuário em português**, dizendo o que aconteceu e o que fazer. Use a mensagem
   que a API devolve (`error.error?.message`) e, sem ela, um texto que diga qual ação falhou.
2. **`catch` ou `subscribe` com erro que só faz `console.error`** deixa o usuário sem retorno:
   em código novo, exiba a mensagem.
3. **Indique carregamento** durante a chamada e desligue-o também no caminho de erro, para a
   tela não travar.
4. **Exclusão pede confirmação.**

### Interface e estilo

**Antes de criar ou alterar a aparência de uma tela, leia [design.md](design.md)**: cores,
tipografia, forma e componentes, tirados do login.

1. **Tailwind no template**, com classes utilitárias. Não há SCSS. O `.css` do componente fica
   vazio ou nem existe (o `Login` não tem `styleUrl`); só crie CSS próprio quando a utilidade
   não resolver.
2. **Cor do projeto por valor arbitrário** do Tailwind (`bg-[#22C55E]`) enquanto não houver
   tokens no tema. Não use outro hexadecimal fora da paleta do `design.md`.
3. **Responsivo mobile-first**: a base vale para celular, e `lg:` acrescenta o desktop.

## Nomenclatura

**Identificadores e textos da interface em português.** O vocabulário é o do domínio: restaurante,
freelancer, vaga, candidatura. O código atual mistura inglês (`loginFreelancer`, `showForgot`,
`forgotSent`); em código novo, use português (`entrarComoFreelancer`, `mostrarRecuperacao`),
sem renomear o que já existe fora da mudança.

1. **Expressar intenção, não implementação**: o nome diz o que o elemento faz e por que existe.
2. **Nunca genérico ou ambíguo**: evite `obj`, `lista`, `dados`, `aux` quando existe um nome do
   domínio.
3. **Nunca abreviar**, exceto siglas conhecidas (`CNPJ`, `CPF`).
4. **Vocabulário fixo**: um termo por conceito. Não alterne `vaga` com `oferta` nem `freelancer`
   com `profissional`.
5. **Arquivos em kebab-case**: `login.ts`, `lista-vagas.ts`, `vaga.service.ts`, `vaga.types.ts`.
6. **Métodos de ação com verbo**: `entrar`, `enviarInstrucoes`, `voltarAoLogin`, `candidatar`.

| Evitar | Preferir |
|---|---|
| `getData()`, `processar()` | `consultarVagas()`, `candidatar()` |
| `lista: any` | `vagas: Vaga[]` |
| `"http://localhost:8080/vagas"` no serviço | URL base do arquivo de ambiente + `/vagas` |

## Testes

Existe o teste do `Login` ([login.spec.ts](src/app/login/login.spec.ts)), gerado pelo CLI, em
Vitest. Rode com `npm test`.

1. **Teste o que foi alterado**: regra de tela, validação e serviço novo vêm com teste.
2. **Confira rodando o app**: `npm start` e use a tela no navegador, no tamanho de celular e de
   desktop. Teste de componente não prova o visual.
3. **`npm run build` precisa passar.**
4. **Diga o que não foi verificado**: descreva no PR o que foi conferido à mão ou diga que não
   foi.
5. **Dados fictícios**, nunca de pessoa ou restaurante real.

## Comentários

1. **Código autoexplicativo primeiro**: nomes e estrutura devem dispensar comentários sempre que
   possível.
2. **Comente o que não for imediatamente claro**, explicando o porquê, não o quê.
3. **Registre decisões importantes**: regra de negócio não óbvia, contorno de biblioteca.
4. **Comentário em português.** Em template, use `<!-- -->` só para dividir blocos grandes
   (como `Left` e `Right` no login).

## Design e melhorias

1. **Atenção ao design**: identifique melhorias possíveis no código que está sendo alterado.
2. **Só no escopo**: aplique apenas melhorias **diretamente relacionadas** à mudança em andamento.
3. **Sem refatoração ampla no meio de uma entrega.**
4. **Dependência nova é decisão**: antes de instalar, veja se o Angular ou o Tailwind já
   resolvem. Não atualize Angular ou bibliotecas dentro de outra entrega.
5. **Fora do escopo, sinalize ao usuário** o problema e a proposta, sem aplicar sem pedido.

## Formatação de código

O formato vem do [.prettierrc](.prettierrc) e do [.editorconfig](.editorconfig). Rode
`npx prettier --write <arquivo>` nos arquivos que você criou; em arquivo antigo, formate só as
linhas que alterou.

1. **Indentação de 2 espaços**, linha de até 100 colunas.
2. **Aspas simples** em TypeScript; HTML com o parser `angular`.
3. **Ponto e vírgula** no fim das instruções; `const` por padrão.
4. **Tipe o que é novo**; evite `any`.
5. **Linha em branco entre blocos**: separe declarações, condicionais, o passo principal e o
   `return`.
6. **Arquivo termina com uma quebra de linha.**

## Commits e branches

1. **Mensagem em português, no particípio**, dizendo o que mudou (`Criado tela de login`).
2. **Branch a partir de `main`**: `feat/<descricao_em_snake_case>`, `fix/<descricao>` ou
   `docs/<descricao>`.
3. **Nunca faça commit direto em `main`** nem force push.
4. **Não versione** `dist/`, `node_modules/`, `.angular/` nem arquivo com credencial.

## Evolução deste documento

1. Este guia pode (e deve) ser questionado e será revisado com o tempo.
2. Ao encontrar uma orientação que conflite com o caso real, **aponte o conflito** e sugira o
   ajuste em vez de ignorá-lo em silêncio.
3. Quando um item descrito como "adotar" ganhar código de exemplo, troque a descrição por um link
   para ele.

## Checklist rápido

Antes de propor ou concluir uma mudança, verifique:

1. A mudança resolve um problema específico e cabe num PR pequeno? O endpoint que ela usa já
   existe na API?
2. A tela é standalone, em pasta própria, com rota em `app.routes.ts` e `inject()` em vez de
   construtor?
3. O template usa `@if`/`@for` e as classes e cores do `design.md`?
4. Chamada HTTP só em serviço, com tipos, sem URL escrita à mão? Sessão só pelo `AuthService`?
5. Nenhum segredo (senha, token) vai para `console`, URL ou mensagem?
6. Formulário reativo, com rótulo, erro de validação visível e envio barrado quando inválido?
7. Os nomes estão em português, com o vocabulário do domínio e arquivos em kebab-case?
8. `npm run build` e `npm test` passam? O que foi conferido à mão (e o que não foi) está no PR?
9. Alguma melhoria ou dependência nova saiu do escopo? Sinalize em vez de aplicar.
