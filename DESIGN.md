# DESIGN.md — SEDEC.NEWS (novo layout)

> **Atualizado em 2026-11-30**, após a revisão com Impeccable (critique + audit) e as correções das partes 1–7. As seções abaixo descrevem o que o código faz hoje; onde ele se afasta do mockup original, a diferença está marcada como decisão deliberada.

Este documento descreve o sistema de design que vai substituir o layout "brutalista" atual do frontend. Foi extraído a partir do mockup `SEDEC NEWS Portal.html` (export de um Artifact/Claude Design) e serve como referência única de estilo, componentes e páginas para a refatoração do `frontend-nextjs`.

Tom geral: editorial, institucional e calmo — tipografia forte para títulos, muito uso de `IBM Plex Mono` em maiúsculas para metadados (categoria, data, labels), fundo levemente bege (não branco puro), acentos em laranja queimado e um bloco escuro (navy) para o mural de aniversariantes e o rodapé. Sem modo escuro — tema único.

## 1. Tipografia

Três famílias, carregadas via `next/font/google` (self-hosted pelo Next, sem depender de `fonts.googleapis.com` em runtime):

| Família | Uso | Pesos usados |
|---|---|---|
| **Archivo** | Títulos (`h1`–`h3`), logo, números de destaque | 600, 700, 800 |
| **IBM Plex Sans** | Corpo de texto, navegação, parágrafos | 400, 500, 600 |
| **IBM Plex Mono** | Metadados: categoria, data, tempo de leitura, labels de UI, botões secundários — sempre uppercase com `letter-spacing` positivo. **Mínimo 11px** | 500, 600 |

Escala aproximada (usar `clamp()` nos títulos de página para responsividade):

- H1 de página: `clamp(30px, 4.4vw, 52px)` / peso 800 / `letter-spacing: -1.4px` / `line-height: 1`
- H1 de artigo (detalhe): `clamp(30px, 4.6vw, 54px)` / peso 800 / `line-height: 1.04`
- H2 de seção: 26px / peso 800
- H2 destaque (hero): `clamp(24px, 3vw, 38px)` / peso 700
- H3 de card: 18–19px / peso 600–700
- Corpo: 14–17px / `line-height: 1.5–1.68`. Texto corrido de artigo/tutorial: 18px (`prose-lg`) numa coluna de `60ch` (≈70 caracteres por linha)
- Metadado mono: **11–12px** / uppercase / `letter-spacing: 0.08em–0.14em` (nada abaixo de 11px)
- Quebra de linha (global, em `globals.css`): `text-wrap: balance` em `h1`–`h3`; `text-wrap: pretty` em `p`, `li` e `figcaption`

Regra de ouro: **nenhum título ou parágrafo em uppercase** (isso pertence só aos elementos mono de metadado/UI). Isso inverte o padrão brutalista atual, que usa uppercase agressivo em tudo.

**Kickers (rótulo mono acima do título):** só existem quando dizem algo que o título não diz — a categoria de um artigo ("Aviso", "Eventos") e o grupo de um tutorial. A categoria padrão **"Notícias" não vira kicker** (nem nos cards, nem no detalhe, nem em "Leia também"), e nunca se inventa categoria quando ela falta (`categoryKicker` em `format.ts`). Páginas de listagem e ferramentas **não** têm kicker; o `h1` carrega o peso sozinho. Hierarquia de títulos: um `h1` por página, cards de listagem em `h2` quando vêm logo abaixo do `h1` (`ArticleCard` aceita `headingLevel`), `h3` dentro de seções com `h2`.

## 2. Cores

Paleta única (não há variante dark). Definir como tokens Tailwind v4 em `@theme`.

| Token | Valor | Uso |
|---|---|---|
| `--color-bg` | `#f6f4f0` | fundo geral da página |
| `--color-surface` | `#ffffff` | cards, painéis |
| `--color-surface-alt` | `#fbfaf7` | hover de linha em listas |
| `--color-ink` | `#171b26` | texto principal, header/footer escuros, botão primário |
| `--color-ink-soft` | `#454b5a` | subtítulos, dek |
| `--color-body` | `#2b3040` | corpo de texto longo (artigo) |
| `--color-muted` | `#5c6270` | texto secundário |
| `--color-faint` | `#62677a` | metadado mono (≥ 4,5:1 sobre o bege e o branco) |
| `--color-faint-2` | `#686d7c` | metadado mono mais apagado / placeholders de imagem (≥ 4,5:1) |
| `--color-border` | `#e3ded4` | bordas padrão |
| `--color-border-strong` | `#d9d4c9` / `#c9c3b6` | divisores, bordas de botão outline |
| `--color-accent` | `oklch(0.62 0.17 45)` (~`#d55c13`) | laranja da marca — **preenchimentos decorativos, filetes, sublinhado do menu, logo, textos grandes**. Contraste sobre o bege ≈ 3,6:1: não usar para texto pequeno |
| `--color-accent-strong` | `oklch(0.55 0.17 45)` (~`#bb4800`) | **texto laranja sobre fundo claro** (categoria, item ativo do menu, hover de link) e **fundo de qualquer elemento com texto branco** (card laranja da home, etiqueta "hoje"). ≥ 4,5:1 |
| `--color-accent-soft` | `oklch(0.75 0.14 45)` (~`#e8925c`) | acento sobre fundo escuro (mural) |
| `--color-link` | `oklch(0.52 0.12 250)` (~`#3f5aa8`) | links azuis (ex.: "todos os links") |
| `--color-navy-panel` | `#1f2431` | cards dentro do bloco escuro (mural) |
| `--color-navy-border` | `#2c3242` | bordas dentro do bloco escuro |

Tailwind v4 aceita `oklch()` nativamente — manter os valores em oklch no `@theme` (não converter para hex) para ficar fiel ao mockup.

**Contraste:** corpo e metadados ≥ 4,5:1; texto grande ≥ 3:1. Placeholder de formulário usa `--color-faint` (regra global `::placeholder`). **Exceção conhecida:** o "S.N" branco sobre o tile laranja do logo (3,9:1) — logotipo é isento da regra do WCAG 1.4.3 e o laranja é a marca. Trocar o fundo do tile para `accent-strong` elimina o último achado do detector, se a marca permitir.

## 3. Espaçamento, grid, bordas, sombras

- Largura máxima de conteúdo: `max-width: 1280px`, `margin: 0 auto`, padding lateral `24px`.
- Regra do mockup: sem sombras (`box-shadow`) — só bordas de 1px e mudança de cor de borda no hover. **Isso substitui o `brutalist-shadow` atual.** Dropdowns e painéis usam borda inteira, sem filete de acento no topo.
- **Exceções deliberadas (decisão do time, mantidas na revisão):** sombra suave no hover do card de destaque e do card laranja da home; brilho (`GlareHover`) nas capas; `SpotlightSurface` nos cards de links/painéis/aniversariantes; neve de Natal em WebGL (20/nov–06/jan) no rodapé e no mural. Cada um foi otimizado (ver §9), mas não removido.
- `border-radius`: 3–6px nos cards/botões, `100px` (pill) nos filtros de categoria, `50%` nos avatares.
- Bordas de 1px (`#e3ded4`) como padrão; nunca `2px` preto como no brutalista.
- Placeholder de imagem (enquanto não há capa real): `repeating-linear-gradient(135deg, #e8e4db 0 12px, #f1eee7 12px 24px)` com label mono centralizada — usar como fallback visual quando `cover`/`file` vier nulo, no lugar do espaço vazio atual.

## 4. Componentes

### 4.1 Header
- Sticky (`top: 0`), fundo igual ao body (`--color-bg`), borda inferior 1px.
- Logo: quadrado 40×40 laranja com "S.N" em mono + wordmark "SEDEC" + ".NEWS" (o ".NEWS" na cor de acento) + linha pequena mono com o nome completo da secretaria.
- Nav plana (o logo já leva à home, **sem item "Home"**): Notícias, Tutoriais, Painéis, Links úteis e, só quando liberada, Sobre; depois **Ferramentas ▾** (Gerador de QR Code, Assinatura de e-mail). Hover com fundo cinza claro (`#ebe7df`); item ativo em `accent-strong` com sublinho deslizante e `aria-current="page"`. Uma notícia aberta mantém "Notícias" ativo.
- **Busca global** (`SiteSearch`): botão "Buscar" com atalho `/` (ou Ctrl/⌘+K); painel sob a barra; busca sem acento em notícias, tutoriais, painéis e links úteis (índice em `fetchSearchIndex`, ranking em `searchSite`). Casa no **título**, no **setor/grupo**, na **descrição/resumo** e no **nome da seção** ("painel", "tutorial"…); título vem primeiro. Até 5 resultados por seção, com linha "Ver todos os N resultados em …" quando há mais. Setas navegam, Enter abre, Esc fecha. Painéis e links úteis abrem em nova aba.
- CTA **"Agenda"** à direita (a página `/eventos` chama-se Agenda em todo o portal: menu, título, rodapé), botão sólido `--color-ink`, hover vira `accent-strong`; na página ativa fica em `accent-strong` com `aria-current="page"`. No menu móvel é o **primeiro** item, em destaque.
- O botão de busca mostra o rótulo "Buscar" a partir de `lg`; o atalho `/` aparece a partir de `xl`. Em 1024–1279px o subtítulo do logo some para o menu caber; abaixo de 1024px o menu vira hambúrguer (e abrir a busca fecha o menu, e vice-versa).
- Skip link "Pular para o conteúdo" é o primeiro elemento focável da página.
- Filete decorativo de 2px abaixo do header: gradiente segmentado laranja/navy/borda (puramente decorativo, pode ser um `<div>` com `linear-gradient` fixo).

### 4.2 Home — Boletim (hero)
- Título de página "Boletim interno" + data por extenso em mono, na mesma linha (baseline).
- Grid: card do artigo mais recente (2/3) + lista "Em destaque" com 3 itens secundários (1/3).
- Card principal: imagem 16:8, kicker de categoria em accent, H2, dek (1 parágrafo, `max-width: 62ch`), rodapé com autor · data · tempo de leitura em mono.
- Itens secundários: sem imagem, só kicker + H3 + dek curto, separados por borda inferior.

### 4.3 Mural de aniversariantes (seção escura)
- Fundo `--color-ink`, texto branco, `padding: 48px 0`.
- H2 "Aniversariantes de {mês}" (sem kicker) + texto de apoio à direita.
- Grid `repeat(auto-fill, minmax(168px,1fr))` de cards escuros (`--color-navy-panel`), cada um com: avatar circular com iniciais, dia do mês em mono grande (accent-soft), badge "hoje" (accent) quando aplicável, nome e unidade/setor.
- Seção sempre visível, mas **sem aniversariantes ela encolhe para uma faixa de uma linha** (~68px: título + "Nenhum aniversariante neste mês."), em vez de uma banda escura inteira.

### 4.4 Últimas notícias + sidebar
- Duas colunas: lista de notícias em grid (2/3) + aside (1/3).
- Cards de notícia: imagem 16:10, kicker, H3, dek, rodapé data · tempo de leitura.
- Aside: bloco "Acesso rápido" (até 5 links úteis com índice `01`, `02`…) + CTA laranja sólido para a central de tutoriais.

### 4.5 Arquivo de notícias (`/noticias`)
- H1 "Notícias e comunicados" + filtros de categoria em pills (`100px` radius): pill ativa = fundo `--color-ink`; inativas = outline, hover escurece a borda.
- Lista vertical (não grid); cada item é `grid-template-columns: minmax(0,320px) minmax(0,1fr)`: miniatura à esquerda, texto à direita (categoria, **H2**, dek, autor · data · leitura). Hover: fundo `--color-surface-alt`. Os dois primeiros itens carregam a imagem com prioridade.

### 4.6 Tutoriais (`/tutoriais`)
- H1 "Tutoriais" + grid de cards (`minmax(300px,1fr)`).
- Card: badge numérico (`01`, `02`…) + grupo (mono uppercase) + H3 + dek + rodapé "N etapas · leitura".

### 4.7 Links úteis (`/links-uteis`)
- H1 "Links úteis" + grid de cards (`minmax(290px,1fr)`).
- Card: grupo (mono) + ícone `↗` à direita + H3 + dek + host da URL em azul (`--color-link`), sem o `https://`.

### 4.7b Painéis (`/paineis`)
- H1 "Painéis" + filtro local **"Filtrar por setor, tema ou resumo…"** (rótulo diferente da busca global do cabeçalho, que procura no portal inteiro) + seletor **Setor** (com contagem por setor). Estado na URL: `?q=`, `?setor=`, `?page=`. Sem resultado: "Nenhum painel encontrado com esses filtros." + botão "Limpar filtros".
- Card: setor (mono) + H2 com o tema + resumo + botão "Abrir painel ↗" com `aria-label="Abrir painel {tema} (abre em nova aba)"`, para que os links não tenham todos o mesmo nome.
- Filtros por categoria em `/noticias` são botões com `aria-pressed` dentro de um grupo rotulado.

### 4.8 Página de detalhe (artigo / tutorial / sobre)
- Botão "← Voltar" em mono acima do título.
- Kicker **só quando informa** (categoria do artigo ou "Tutorial · {grupo}"; Sobre não tem) + H1 + dek + linha de meta (avatar iniciais + autor + data · leitura) — a linha de meta só aparece para artigos.
- Capa 16:7 abaixo do header (só quando existe).
- Corpo em duas colunas quando há índice (só em tutorial): `grid` de **240px (índice) + 720px (leitura)** dentro do container de 1280px. O índice "Neste tutorial" é uma lista de **âncoras** para os passos (os títulos do texto recebem `id` por `headingId`) e fica sticky a partir de `lg`; abaixo disso empilha acima do texto.
- Blocos de conteúdo (dynamic zone), na ordem em que vierem do Strapi:
  - **rich-text**: heading opcional (H2) + parágrafos, `font-size: 17px`, `line-height: 1.68`.
  - **quote**: card com borda esquerda de 4px laranja, título (H-ish, peso 700), corpo, e **atribuição** (`who`) em mono uppercase.
  - **media**: figura com imagem 16:9 + legenda abaixo.
  - **slider**: carrossel (Swiper, carregado só quando o artigo tem galeria) com setas e contador em controles escuros de 44px, rótulos em português e **botão de pausar/retomar** a troca automática (desligada para quem prefere menos movimento).
- "Leia também" no fim (até 3 artigos da mesma categoria) — só para artigos, e **o bloco some quando não há relacionados** (a lateral "Em destaque" já oferece outras leituras e não repete o que está em "Leia também").
- **Sobre** só existe quando o campo **"Exibir no portal"** do tipo Sobre, no Strapi, está marcado (padrão: desligado). Desligado, `/sobre` mostra o 404 e o link some do menu e do rodapé.

### 4.9 Footer
- Fundo `--color-ink`, 3 colunas: identidade (logo + descrição), navegação, institucional (link da agenda, ramal, e-mail).
- Navegar: Notícias, Tutoriais, Painéis, Links úteis, Agenda e (se liberada) Sobre. Institucional: login da área restrita (link externo comum), ramal e e-mail.
- Barra inferior fina com copyright + "Desenvolvido pela TI SEDEC". Links de navegação com alvo de toque ≥ 40px.

## 5. Interações e responsividade

- Hover em cards de clique: muda a cor da borda (`border-color: --color-ink` ou accent). Sombras e brilho só nas exceções listadas em §3.
- Botões: fundo sólido (`--color-ink` ou accent) para ações primárias; outline para secundárias; hover inverte para preenchido.
- Grids usam `auto-fill`/`auto-fit` com `minmax()` — sem breakpoints manuais por página; o próprio grid resolve 1/2/3 colunas.
- Quebra de linha: ver §1 (`balance` nos títulos, `pretty` no texto corrido).
- Sidebar sticky no detalhe de tutorial (`top: 110px`) só a partir de `lg`.
- Entrada de cards ao rolar (`Reveal`): **só CSS** (`animation-timeline: view()`), conteúdo visível por padrão no HTML; sem suporte ou com `prefers-reduced-motion`, não anima. Transição de rota e dropdowns usam framer-motion, que respeita `prefers-reduced-motion` (`MotionProvider`).

## 6. Mapeamento para o conteúdo do Strapi

| Elemento do mockup | Origem de dados hoje | Gap |
|---|---|---|
| `featured`, `secondary`, `latest`, `feed` | `Article` (title, description→dek, cover, category, author, publishedAt) | falta **tempo de leitura** — calcular no frontend a partir do texto dos blocks, não precisa de campo novo |
| `cats` (pills) | `Category` | nenhum |
| `birthdays` (nome, dia, **unidade**, hoje) | `Aniversariante` (nome, dataAniversario) | falta campo **unidade/setor** — novo atributo no content-type |
| `tutorials` (grupo, **etapas**, leitura) | `Tutorial` (titulo, descricao, conteudo) | falta **grupo** (categoria do tutorial) — novo atributo; "etapas" pode ser a contagem de blocos `rich-text` com heading, sem campo novo |
| `links` (grupo, host) | `LinkUtil` (titulo, descricao, url) | falta **grupo** — novo atributo; host é derivado da URL no frontend |
| `quote.who` (atribuição) | `shared.quote` (title, body) | falta **atribuição** — novo atributo no componente |
| `media.caption` / `slider` legendas | `shared.media`/`shared.slider` → arquivo Strapi | **sem gap**: usar `caption`/`alternativeText` já existentes no media da Strapi, não precisa de campo novo |
| Nav "Sobre" | `About` (title, blocks) | nenhum — já tem dynamiczone compatível |
| CTA "Agenda" | `Global.agendaUrl` | nenhum |
| Rodapé (ramal, e-mail) | — | não existe hoje; propor novos campos em `Global` (`contactPhone`, `contactEmail`) |

## 7. Decisões em aberto (não assumidas neste documento)

1. **Comunicados**: no mockup, "Comunicados" é só mais uma categoria dentro do arquivo único de notícias. Hoje é um content-type separado (`Comunicado`, sem capa/categoria/autor). Precisa decidir: unificar em `Article` (com uma categoria "Comunicados") ou manter separado e mesclar só na consulta do frontend.
2. **Agenda**: o mockup trata "Agenda" como link externo (`↗`, nova aba). O site atual tem uma página `/eventos` com o Google Calendar embutido — melhor experiência, mas diferente do mockup. Recomendação: manter `/eventos` embutido e só restilizar.
3. ~~**Toggles de seção**~~ — resolvido: ver §8 (estados vazios). Não existem flags no Strapi; toda seção é sempre renderizada e trata a ausência de registros com uma mensagem de estado vazio.
4. **Dark mode**: o `globals.css` atual tem um bloco `prefers-color-scheme: dark`. O novo design é single-theme; proposta é remover esse bloco.

## 8. Estados vazios (regra geral)

Nenhuma seção de conteúdo desaparece por falta de registros — ela sempre é renderizada (título, moldura, layout), e quando não há dados mostra uma frase curta e discreta no lugar da lista/grid (ex.: "Nenhum aniversariante neste mês.", "Nenhuma outra notícia publicada no momento."). Isso vale hoje para: "Em destaque" (home) e "Acesso rápido" (home). Objetivo: o editor de conteúdo nunca vê uma seção "sumir" do site sem explicação — ele vê a seção vazia e sabe que falta cadastrar algo.

**Exceções deliberadas** (aprovadas na revisão de 2026-11): o mural de aniversariantes vazio **encolhe** para uma faixa de uma linha (continua visível); "Leia também" **some** quando não há artigos da mesma categoria; a página Sobre **fica escondida** até alguém marcar "Exibir no portal" no Strapi.

## 9. Acessibilidade, resiliência e desempenho

**Foco e teclado**
- `:focus-visible` global em duas camadas (traço `--focus-ring` + halo `--focus-halo`), definido em `globals.css`. Superfícies escuras (`data-surface="dark"`: rodapé, mural, aniversariantes laterais) invertem as cores. Nenhum componente deve usar `outline-none` sem substituir o indicador.
- Skip link para `#conteudo` (o wrapper do `template.tsx`). Toda página tem um único `<main>`.
- Alvos de toque ≥ 40–44px nos links de texto (voltar, "Ver todas", rodapé). Controles que alternam estado usam `aria-pressed` (QR) e `aria-current` (menu).

**Estados de erro e carregamento** (todos em português, dentro do layout)
- `app/not-found.tsx` — 404 com atalhos para as seções principais e dica da busca (`/`).
- `app/error.tsx` — "Não foi possível carregar esta página", botão "Tentar de novo" (refaz a busca no servidor), e-mail da TI e código do erro. `app/global-error.tsx` é o último recurso.
- `app/loading.tsx` — esqueleto de cards; o pulso só roda sem `prefers-reduced-motion`.
- Dados: toda chamada ao Strapi tem timeout de 8s (`strapiFetch`). Conteúdo secundário (rodapé, mural, laterais, atalhos) usa `orFallback`/try-catch e nunca derruba a página. Listas principais (tutoriais, painéis, links úteis) **falham de verdade** em vez de mostrar "nenhum item", o que daria a falsa impressão de lista vazia.
- Consequência conhecida: com `loading.tsx`, páginas que chamam `notFound()` mostram a tela 404 mas respondem HTTP 200 (streaming).

**Conteúdo e fuso**
- Datas "de hoje" (data do Boletim, aniversariantes, mês do mural, temporada de Natal, ano do rodapé) usam `portalToday()` (`src/lib/date.ts`), fuso `America/Cuiaba` (configurável por `PORTAL_TIMEZONE`). O servidor roda em UTC; sem isso, das 20h às 23h59 locais a home mostrava o dia seguinte.
- Imagens de capa em cards são decorativas (`alt=""`): o título do link já nomeia o cartão e repetir faria o leitor de tela ler duas vezes. No topo do artigo o `alt` é só o `alternativeText` cadastrado no Strapi; quando a capa traz informação própria, preencha esse campo na biblioteca de mídia.
- Agenda (`/eventos`): o embed do Google recebe `hl=pt_BR` e há um link "Abrir a agenda em nova aba" abaixo, para redes que bloqueiam conteúdo do Google. O link "Login (área restrita)" do rodapé só aparece se `NEXT_PUBLIC_STRAPI_URL` estiver definida.

**Desempenho**
- Cards usam o formato `small` do Strapi (500px); só o destaque da home usa `medium`; a capa do artigo usa `large`. `images.unoptimized` continua ligado porque o Strapi já gera os formatos.
- Neve (WebGL) e Swiper são chunks carregados sob demanda; a neve desenha em 1x com 500 (rodapé) e 700 (mural) partículas e pausa fora da tela.
- `force-dynamic` continua nas rotas que leem o Strapi: sem ele o `next build` do Docker tentaria buscar dados que não existem na hora do build.

**Strapi**
- `About.exibirNoPortal` (boolean, padrão `false`): libera a página Sobre. A alteração leva até ~1–2 min para aparecer, por causa do cache.
- Em desenvolvimento, `backend-strapi/config/database.ts` usa a porta `DATABASE_ETERNAL_PORT` (padrão 5433), não `DATABASE_PORT`; o compose de dev publica o Postgres em 5505.
