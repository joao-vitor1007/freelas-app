# Design system do Freelas

Referência visual para quem cria ou altera telas neste app. Descreve o padrão da **tela de
login**, a única pronta hoje. Os valores vêm das classes Tailwind de
[login.html](src/app/login/login.html). Se um valor daqui divergir do código, confira o código
e corrija este documento.

O estilo é feito com **Tailwind CSS 4** direto no template. Ainda não há tokens no tema
([src/styles.css](src/styles.css) só importa o Tailwind), então as cores entram como valor
arbitrário (`bg-[#22C55E]`). Quando a paleta for usada em mais telas, mova-a para variáveis do
tema e atualize este arquivo.

## Princípios

1. **Limpo e direto.** Fundo branco, muito espaço, um texto de apoio por título. Sem efeito que
   chame atenção por si.
2. **Uma cor de identidade.** O verde `#22C55E` marca a ação principal e os links. O quase preto
   `#0F0F0F` marca a segunda ação e os blocos de contraste.
3. **Hierarquia por tamanho e peso.** Título grande e negrito; apoio menor e em cinza.
4. **Cantos arredondados.** Campos e botões usam `rounded-xl`.
5. **Só o visual muda.** Redesenhar uma tela não altera rotas, regras nem chamadas à API.

## Cores

| Papel | Valor | Classe usada | Onde |
|---|---|---|---|
| Identidade (ação principal) | `#22C55E` | `bg-[#22C55E]`, `text-[#22C55E]` | Botão principal, links, anel de foco, marca |
| Identidade, hover | `#16A34A` | `hover:bg-[#16A34A]` | Botão principal sob o mouse; também o degradê do painel escuro |
| Escuro | `#0F0F0F` | `bg-[#0F0F0F]`, `text-[#0F0F0F]` | Painel lateral, botão secundário, títulos |
| Escuro, hover | `#1F1F1F` | `hover:bg-[#1F1F1F]` | Botão secundário sob o mouse |
| Texto de apoio | `#71717A` | `text-[#71717A]` | Subtítulos e descrições |
| Borda | `#E4E4E7` | `border-[#E4E4E7]` | Campos de formulário |
| Fundo de sucesso | `#DCFCE7` | `bg-[#DCFCE7]` | Quadro do ícone de confirmação |
| Sucesso: borda | `#BBF7D0` | `border-[#BBF7D0]` | Aviso de sucesso |
| Sucesso: texto | `#15803D` | `text-[#15803D]` | Aviso de sucesso (ex.: "Conta criada!") |
| Erro: fundo | `#FEE2E2` | `bg-[#FEE2E2]` | Aviso de erro acima das ações |
| Erro: borda | `#FECACA` | `border-[#FECACA]` | Aviso de erro |
| Erro: texto | `#B91C1C` | `text-[#B91C1C]` | Aviso de erro e mensagem de validação sob o campo |
| Superfície | branco | `bg-white` | Fundo da página |

Sobre o painel escuro, o texto é `text-white` (títulos e números) e `text-gray-400` /
`text-gray-500` (apoio e legendas).

Verde marca **ação e confirmação**. Não use verde como decoração. Erro usa o trio
vermelho acima: aviso da tela com `role="alert"`, `rounded-xl`, `px-4 py-3` e `text-sm`; validação
de campo só com o texto (`mt-1.5 text-sm`). Alerta ainda não tem cor definida: ao criá-lo, defina
o trio (fundo, borda, texto) aqui antes de usar.

## Tipografia

O app usa a fonte padrão do Tailwind (`font-sans`, a pilha de fontes do sistema). Não há fonte
própria carregada.

| Papel | Classes | Cor |
|---|---|---|
| Título de tela | `text-3xl font-bold` | `#0F0F0F` |
| Título do painel escuro | `text-4xl font-bold leading-tight` | branco |
| Número de destaque | `text-3xl font-bold` | branco |
| Título de confirmação | `text-2xl font-bold` | padrão |
| Subtítulo | `text-[#71717A]` (ou `text-lg` no painel escuro) | `#71717A` / `text-gray-400` |
| Rótulo de campo | `text-sm font-medium` | padrão |
| Link e texto de ação | `text-sm text-[#22C55E]` | `#22C55E` |
| Legenda do número | `text-sm` | `text-gray-500` |
| Nome da marca | `text-xl font-semibold` | branco |

## Forma, espaço e movimento

| Item | Valor |
|---|---|
| Raio de campo e botão | `rounded-xl` |
| Raio da marca (ícone) | `rounded-lg` |
| Raio do quadro de confirmação | `rounded-2xl` |
| Campo | `px-4 py-3`, borda de 1px `#E4E4E7`, largura total |
| Botão | `py-3.5`, largura total, `font-semibold` |
| Espaço entre campos | `space-y-4` |
| Espaço entre botões | `space-y-3`, com `mt-6` acima do grupo |
| Espaço entre rótulo e campo | `mb-1.5` |
| Largura do formulário | `max-w-md` |
| Espaço interno da tela | `p-6`, e `lg:p-12` no desktop |

O foco de campo usa o anel `focus:ring-2 focus:ring-[#22C55E]`. Hover só muda a **cor de fundo**
do botão; não desloca nem aumenta o elemento.

## Layout

A tela de login se divide em duas metades a partir de `lg` (1024px):

| Largura | Comportamento |
|---|---|
| Abaixo de `lg` | Só o formulário, centralizado. O painel escuro fica oculto (`hidden lg:flex`) |
| `lg` e acima | Painel escuro à esquerda (`w-1/2`) e formulário à direita (`flex-1`), com altura mínima da tela (`min-h-screen`) |

O painel escuro tem três blocos na vertical (marca no topo, mensagem no meio, números embaixo),
`p-12` e um brilho verde de fundo feito com dois `radial-gradient` a 20% de opacidade. O
conteúdo vai em camada acima (`relative z-10`).

## Componentes

### Campo de texto

`<label>` acima, em `text-sm font-medium` com `mb-1.5`, e `<input>` com
`w-full px-4 py-3 rounded-xl border border-[#E4E4E7] focus:ring-2 focus:ring-[#22C55E]`. O
`placeholder` mostra um exemplo (`seu@email.com`). Todo campo tem rótulo.

### Botão principal

Fundo `#22C55E`, hover `#16A34A`, texto branco, `font-semibold`, `py-3.5`, `rounded-xl`, largura
total. **Um por bloco de ações.**

### Botão secundário

Igual ao principal, com fundo `#0F0F0F` e hover `#1F1F1F`. No login, serve à segunda opção de
perfil ("Entrar como Restaurante"), de mesmo peso que a primeira.

### Link de ação

Botão sem fundo, `text-sm text-[#22C55E]` ("Esqueci minha senha", "Criar conta"). Quando volta
uma etapa, o texto é neutro e começa com a ação ("Voltar ao login").

### Marca

Quadrado de `w-8 h-8`, fundo `#22C55E`, `rounded-lg`, com um ícone de estrela branco em SVG,
seguido do nome "Freelas" em `text-xl font-semibold`.

### Bloco de número

Número em `text-3xl font-bold` branco e legenda em `text-sm text-gray-500`, em linha com
`gap-8`. Hoje usa **valores de exemplo** (2.400+, 850+, 98%): troque por dados reais antes de
publicar.

### Seletor de perfil

Dois botões lado a lado (`grid grid-cols-2 gap-3`), cada um com `px-4 py-3 rounded-xl border
text-sm font-semibold`. Selecionado: `border-[#22C55E] bg-[#DCFCE7]` com texto `#0F0F0F`; os
demais: `border-[#E4E4E7]` com texto `#71717A`. Leva `aria-pressed` e fica dentro de um
`role="group"` com `aria-label`. Usado na tela de criar conta ("Sou freelancer" / "Sou
restaurante").

### Lista de seleção

`<select>` com as mesmas classes do campo de texto mais `bg-white`, rótulo acima e a primeira opção
"Selecione" desabilitada. Usada em "Função" e "Tipo de restaurante" na tela de criar conta.

### Menu lateral

Usado nas telas logadas (`Shell`). A partir de `lg`, coluna de `w-64` à esquerda com marca no
topo, itens no meio e usuário (inicial em círculo `#22C55E`, nome e perfil) com "Sair" embaixo,
separados por borda `#E4E4E7`. Abaixo de `lg`, vira uma faixa no topo com os itens em linha
rolável. Item: `px-4 py-3 rounded-xl text-sm font-medium`, com ícone SVG de 18px. Ativo:
`bg-[#22C55E] text-white` e `aria-current="page"`; os demais: `text-[#71717A]`, e no hover fundo
`#DCFCE7`.

### Chip de seleção

Botão `px-4 py-2 rounded-xl border text-sm font-semibold` para escolher uma opção entre poucas
(cargo, em "Criar Freela"), em `flex flex-wrap gap-2`. Mesmas cores do seletor de perfil
(selecionado `border-[#22C55E] bg-[#DCFCE7]`), `aria-pressed` e grupo com `role="group"` e
`aria-labelledby`.

### Cartão de freela

`rounded-2xl border border-[#E4E4E7] bg-white p-5`. Cargo em `text-lg font-bold`, valor em
`font-bold text-[#22C55E]` à direita, e as demais linhas em `text-sm` (`#0F0F0F` para o que
identifica, `#71717A` para apoio).

### Prévia da vaga

Quadro `rounded-xl border border-[#E4E4E7] p-4` no fim do formulário de "Criar Freela": título
em caixa alta pequena (`text-xs`), inicial do restaurante em círculo verde, resumo em uma linha e
valor em verde à direita.

### Aviso de sucesso

Mesmo formato do aviso de erro, com `bg-[#DCFCE7]`, `border-[#BBF7D0]` e `text-[#15803D]`, e
`role="status"`. Aparece acima dos campos do login depois de criar a conta.

### Confirmação

Quadro de `w-16 h-16`, fundo `#DCFCE7`, `rounded-2xl`, centralizado, com o símbolo de sucesso;
abaixo, título em `text-2xl font-bold`, texto de apoio em `#71717A` e um link de ação para
voltar. O símbolo hoje é um emoji (✅); em tela nova, use um ícone SVG no traço da marca.

## Ícones

Não há biblioteca de ícones. O único ícone é a estrela da marca, em SVG inline
(`viewBox 0 0 18 18`, preenchimento branco). Ícone novo vai em SVG inline, com tamanho e cor
herdados do elemento pai (`fill="currentColor"`), e leva `title` quando está sozinho, sem texto.

## Acessibilidade

1. Elemento clicável é `<button type="button">` ou `<a>`, nunca `<div>` com `(click)`. O foco por
   teclado precisa ficar visível: não remova o anel de foco sem trocar por outro.
2. Todo campo tem `<label>` ligado a ele (`for` e `id`).
3. Situação nunca depende só da cor: acompanha texto ou ícone.
4. Contraste: texto de apoio `#71717A` sobre branco serve para subtítulo e legenda, não para
   texto longo. Sobre o painel escuro, não use cinza mais escuro que `text-gray-500`.
5. Imagem decorativa ou SVG sem significado leva `aria-hidden="true"`.

## Checklist de uma tela nova

1. Cores só da paleta acima? Nenhum hexadecimal novo no template?
2. Campos e botões com `rounded-xl`, e os espaços da tabela de forma?
3. Um botão principal por bloco? Verde só em ação ou confirmação?
4. Todo campo com rótulo e `placeholder` de exemplo? Erro de validação visível, em português?
5. Hover só troca cor de fundo? Foco visível no teclado?
6. Funciona abaixo de `lg` (celular) e em desktop?
7. Links, rotas, regras e chamadas à API continuam os mesmos?
8. Alguma cor, fonte ou componente novo foi acrescentado a este arquivo?
